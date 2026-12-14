import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const frontendPort = readPort("FRONTEND_CONTAINER_PORT", "8080");
const backendPort = readPort("BACKEND_CONTAINER_PORT", "3000");
const runId = process.pid;
const containers = [
  {
    name: `science-tracker-backend-check-${runId}`,
    image: "science-innovation-tracker-backend:local",
    hostPort: backendPort,
    containerPort: "3000",
  },
  {
    name: `science-tracker-frontend-check-${runId}`,
    image: "science-innovation-tracker-frontend:local",
    hostPort: frontendPort,
    containerPort: "8080",
  },
];

const startedContainers = [];
let failed = false;

function readPort(variable, defaultValue) {
  const value = process.env[variable] ?? defaultValue;

  if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
    throw new Error(`${variable} must be a port number from 1 to 65535.`);
  }

  return value;
}

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: repositoryRoot,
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

async function waitForHealth(url, name) {
  const deadline = Date.now() + 30_000;
  let lastError = "No successful response.";

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(2_000),
      });

      await response.body?.cancel();

      if (response.status === 200) {
        console.log(`PASS: ${name} is ready`);
        return;
      }

      lastError = `Expected HTTP 200; got ${response.status}.`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }

    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }

  throw new Error(`${name} did not become ready: ${lastError}`);
}

async function readJson(response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    throw new Error(`Expected JSON content type; got '${contentType}'.`);
  }

  return response.json();
}

async function check(name, url, expectedStatus, validate) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(5_000),
  });

  if (response.status !== expectedStatus) {
    throw new Error(`Expected HTTP ${expectedStatus}; got ${response.status}.`);
  }

  await validate(response);
  console.log(`PASS: ${name}`);
}

function isHttpUrl(value) {
  if (typeof value !== "string") {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isNewsItem(item) {
  return (
    typeof item === "object" &&
    item !== null &&
    !Array.isArray(item) &&
    typeof item.id === "string" &&
    item.id.trim().length > 0 &&
    typeof item.title === "string" &&
    item.title.trim().length > 0 &&
    isHttpUrl(item.articleUrl) &&
    isHttpUrl(item.discussionUrl) &&
    typeof item.publishedAt === "string" &&
    Number.isFinite(Date.parse(item.publishedAt))
  );
}

async function checkNewsApi(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(5_000),
  });

  if (response.status === 502) {
    const errorResponse = await readJson(response);
    if (errorResponse.error !== "News provider unavailable") {
      throw new Error(`Unexpected provider error: ${JSON.stringify(errorResponse)}`);
    }

    console.log("PASS: Backend reports news provider failure explicitly");
    return;
  }

  if (response.status !== 200) {
    throw new Error(`Expected HTTP 200 or 502; got ${response.status}.`);
  }

  const newsItems = await readJson(response);
  if (!Array.isArray(newsItems) || !newsItems.every(isNewsItem)) {
    throw new Error("Expected an array of valid news items.");
  }

  console.log("PASS: Backend serves valid news data");
}

function showLogs(containerName) {
  console.error(`Logs from ${containerName}:`);
  const result = spawnSync("docker", ["logs", "--tail", "100", containerName], {
    cwd: repositoryRoot,
    stdio: "inherit",
  });

  if (result.error) {
    console.error(`Could not read container logs: ${result.error.message}`);
  }
}

try {
  run(process.execPath, [join(repositoryRoot, "scripts", "build-container-images.mjs")]);

  for (const container of containers) {
    run("docker", [
      "run",
      "--detach",
      "--rm",
      "--name",
      container.name,
      "--publish",
      `127.0.0.1:${container.hostPort}:${container.containerPort}`,
      container.image,
    ]);

    startedContainers.push(container.name);
  }

  const frontendUrl = `http://127.0.0.1:${frontendPort}`;
  const backendUrl = `http://127.0.0.1:${backendPort}`;

  await waitForHealth(`${frontendUrl}/healthz`, "Frontend");
  await waitForHealth(`${backendUrl}/healthz`, "Backend");

  await check("Frontend serves its app at /", `${frontendUrl}/`, 200, async (response) => {
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) {
      throw new Error(`Expected HTML content type; got '${contentType}'.`);
    }

    const html = await response.text();
    if (!html.includes('<div id="root"></div>')) {
      throw new Error("Frontend root element was not found.");
    }
  });

  await checkNewsApi(`${backendUrl}/api/news`);

  await check(
    "Backend returns JSON 404 for an unknown API route",
    `${backendUrl}/api/unknown`,
    404,
    async (response) => {
      const errorResponse = await readJson(response);
      if (errorResponse.error !== "API route not found") {
        throw new Error(`Unexpected error: ${JSON.stringify(errorResponse)}`);
      }
    },
  );
} catch (error) {
  failed = true;
  console.error(error instanceof Error ? error.message : String(error));

  for (const containerName of startedContainers) {
    showLogs(containerName);
  }
} finally {
  for (const containerName of startedContainers.reverse()) {
    const result = spawnSync("docker", ["stop", containerName], {
      cwd: repositoryRoot,
      stdio: "inherit",
    });

    if (result.error || result.status !== 0) {
      failed = true;
      console.error(
        `Could not stop ${containerName}: ${result.error?.message ?? `exit code ${result.status}`}`,
      );
    }
  }
}

if (failed) {
  process.exitCode = 1;
} else {
  console.log("All container image checks passed.");
}
