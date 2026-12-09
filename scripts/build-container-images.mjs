import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const images = [
  {
    name: "frontend",
    dockerfile: join("frontend", "Dockerfile"),
    tag: "science-innovation-tracker-frontend:local",
  },
  {
    name: "backend",
    dockerfile: join("backend", "Dockerfile"),
    tag: "science-innovation-tracker-backend:local",
  },
];

for (const image of images) {
  console.log(`Building ${image.name} image: ${image.tag}`);

  const result = spawnSync(
    "docker",
    ["build", "--file", image.dockerfile, "--tag", image.tag, "."],
    { cwd: repositoryRoot, stdio: "inherit" },
  );

  if (result.error) {
    console.error(`Could not start Docker: ${result.error.message}`);
    process.exitCode = 1;
    break;
  }

  if (result.status !== 0) {
    const reason =
      result.status === null
        ? `signal ${result.signal ?? "unknown"}`
        : `exit code ${result.status}`;

    console.error(`Building the ${image.name} image failed with ${reason}.`);
    process.exitCode = result.status ?? 1;
    break;
  }
}
