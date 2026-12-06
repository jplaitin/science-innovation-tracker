import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const infrastructureDirectory = join(repositoryRoot, "infra", "kubernetes");
const clusterName = "science-tracker";
const kubernetesContext = `kind-${clusterName}`;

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

function removeLeftoverTestContainers() {
  const containerRows = getOutput("docker", [
    "ps",
    "--all",
    "--format",
    "{{.ID}}\t{{.Names}}",
  ]);

  for (const row of containerRows.split(/\r?\n/)) {
    const [containerId, containerName] = row.split("\t");

    if (
      containerId &&
      (containerName?.startsWith("science-tracker-frontend-check-") ||
        containerName?.startsWith("science-tracker-backend-check-"))
    ) {
      run("docker", ["container", "rm", "--force", containerId]);
    }
  }
}

if (!process.argv.includes("--confirm")) {
  console.error(
    "This will destroy the Pulumi app and delete the entire Kind cluster. " +
      "Docker images will be kept. Rerun with --confirm to proceed.",
  );
  process.exitCode = 1;
} else {
  try {
    const clusters = getOutput("kind", ["get", "clusters"])
      .split(/\r?\n/)
      .map((name) => name.trim());

    if (!clusters.includes(clusterName)) {
      throw new Error(
        `Kind cluster '${clusterName}' was not found; no resources were removed.`,
      );
    }

    run("kubectl", ["--context", kubernetesContext, "get", "nodes"]);

    run("pulumi", ["destroy", "--stack", "local", "--yes"], infrastructureDirectory);
    run("kind", ["delete", "cluster", "--name", clusterName]);
    removeLeftoverTestContainers();

    console.log("Kind resources and containers removed. Docker images were kept.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}