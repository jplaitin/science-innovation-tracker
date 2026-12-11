const [baseAddress, durationArg = "60", concurrencyArg = "10"] = process.argv.slice(2);

if (!baseAddress) {
  throw new Error(
    "Usage: node scripts/backend-autoscale-load.mjs <loopback-base-url> [duration-seconds] [concurrency]",
  );
}

const baseUrl = new URL(baseAddress);
const hostname = baseUrl.hostname.replace(/^\[|\]$/g, "");

if (!["http:", "https:"].includes(baseUrl.protocol)) {
  throw new Error("Base URL must use HTTP or HTTPS.");
}

// Keep the load generator on loopback; use a local port-forward to reach the backend.
if (!["127.0.0.1", "localhost", "::1"].includes(hostname)) {
  throw new Error("Base URL must be localhost or a loopback IP.");
}

if (baseUrl.username || baseUrl.password) {
  throw new Error("Base URL must not contain credentials.");
}

const durationSeconds = Number(durationArg);
const concurrency = Number(concurrencyArg);

if (!Number.isInteger(durationSeconds) || durationSeconds < 1 || durationSeconds > 120) {
  throw new Error("Duration must be an integer between 1 and 120 seconds.");
}

if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 20) {
  throw new Error("Concurrency must be an integer between 1 and 20.");
}

const targetUrl = new URL("/api/projects", baseUrl.origin);
const stopAt = Date.now() + durationSeconds * 1000;
let successfulRequests = 0;
let failedRequests = 0;
const failureMessages = [];

async function sendRequests() {
  while (Date.now() < stopAt) {
    try {
      const response = await fetch(targetUrl, {
        signal: AbortSignal.timeout(5_000),
      });

      await response.arrayBuffer();

      if (!response.ok) {
        throw new Error(`GET /api/projects returned HTTP ${response.status}.`);
      }

      successfulRequests += 1;
    } catch (error) {
      failedRequests += 1;

      if (failureMessages.length < 5) {
        failureMessages.push(error instanceof Error ? error.message : String(error));
      }
    }
  }
}

console.log(
  `Sending GET /api/projects for up to ${durationSeconds}s with concurrency ${concurrency}.`,
);

await Promise.all(Array.from({ length: concurrency }, () => sendRequests()));

console.log(
  `Load test finished: ${successfulRequests} successful request(s), ${failedRequests} failed.`,
);

for (const message of failureMessages) {
  console.error(`Request error: ${message}`);
}

if (failedRequests > 0) {
  process.exitCode = 1;
}
