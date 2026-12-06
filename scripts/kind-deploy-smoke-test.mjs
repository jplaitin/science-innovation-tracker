import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const clusterName = "science-tracker";
const kubernetesContext = `kind-${clusterName}`;
const ingressManifest =
  "https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.15.1/deploy/static/provider/kind/deploy.yaml";

function run(command, args, cwd = repositoryRoot) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
  });

  if (result.error) {
    throw new Error(`Could not start ${command}: ${result.error.message}`);
  }

  if (result.status !== 0) {
    const reason =
      result.status === null
        ? `signal ${result.signal ?? "unknown"}`
        : `exit code ${result.status}`;

    throw new Error(`${command} failed with ${reason}.`);
  }
}

function getOutput(command, args) {
  const result = spawnSync(command, args, {
    cwd: repositoryRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });

  if (result.error) {
    throw new Error(`Could not start ${command}: ${result.error.message}`);
  }

  if (result.status !== 0) {
    const reason =
      result.status === null
        ? `signal ${result.signal ?? "unknown"}`
        : `exit code ${result.status}`;

    throw new Error(
      `${command} failed with ${reason}: ${result.stderr?.trim() ?? ""}`,
    );
  }

  return result.stdout ?? "";
}

function ensureClusterExists() {
  const clusters = getOutput("kind", ["get", "clusters"])
    .split(/\r?\n/)
    .map((cluster) => cluster.trim());

  if (!clusters.includes(clusterName)) {
    throw new Error(
      `Kind cluster '${clusterName}' was not found. Create it before running this script.`,
    );
  }

  run("kubectl", ["--context", kubernetesContext, "get", "nodes"]);
}

try {
  ensureClusterExists();

  run(process.execPath, [
    join(repositoryRoot, "scripts", "container-image-check.mjs"),
  ]);

  run("kind", [
    "load",
    "docker-image",
    "science-innovation-tracker-frontend:local",
    "--name",
    clusterName,
  ]);
  run("kind", [
    "load",
    "docker-image",
    "science-innovation-tracker-backend:local",
    "--name",
    clusterName,
  ]);

  run("kubectl", [
    "--context",
    kubernetesContext,
    "apply",
    "-f",
    ingressManifest,
  ]);
  run("kubectl", [
    "--context",
    kubernetesContext,
    "wait",
    "--namespace",
    "ingress-nginx",
    "--for=condition=ready",
    "pod",
    "--selector=app.kubernetes.io/component=controller",
    "--timeout=120s",
  ]);

  run(
    "pulumi",
    ["up", "--stack", "local", "--yes"],
    join(repositoryRoot, "infra", "kubernetes"),
  );

  for (const deployment of [
    "science-tracker-frontend",
    "science-tracker-backend",
  ]) {
    run("kubectl", [
      "--context",
      kubernetesContext,
      "rollout",
      "status",
      `deployment/${deployment}`,
      "--namespace",
      "science-tracker",
      "--timeout=120s",
    ]);
  }

  run(process.execPath, [
    join(repositoryRoot, "scripts", "production-smoke-test.mjs"),
    "http://localhost:8081",
  ]);

  console.log("Local Kind deployment and smoke checks passed.");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}