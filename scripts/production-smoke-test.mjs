const baseUrl = new URL(process.argv[2] ?? "http://localhost:3000");

if (!["http:", "https:"].includes(baseUrl.protocol)) {
  throw new Error("Base URL must use HTTP or HTTPS.");
}

async function check(name, path, validate) {
  try {
    const response = await fetch(new URL(path, baseUrl), {
      signal: AbortSignal.timeout(15000),
    });

    await validate(response);
    console.log(`PASS: ${name}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    failures.push(`${name} — ${message}`);
    console.error(`FAIL: ${name} — ${message}`);
  }
}

function assertStatus(response, expected) {
  if (response.status !== expected) {
    throw new Error(`Expected HTTP ${expected}; got ${response.status}.`);
  }
}

async function readJson(response) {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error(`Expected JSON content type; got '${contentType}'.`);
  }

  return response.json();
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

const failures = [];

await check("GET / serves the frontend", "/", async (response) => {
  assertStatus(response, 200);

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) {
    throw new Error(`Expected HTML content type; got '${contentType}'.`);
  }

  const html = await response.text();
  if (!html.includes('<div id="root"></div>')) {
    throw new Error("Frontend root element was not found in the response.");
  }
});

await check("GET /api/news returns valid news data", "/api/news", async (response) => {
  assertStatus(response, 200);

  const newsItems = await readJson(response);
  if (!Array.isArray(newsItems) || !newsItems.every(isNewsItem)) {
    throw new Error("Expected an array of valid news items.");
  }
});

await check(
  "GET /api/unknown returns a JSON 404, not frontend HTML",
  "/api/unknown",
  async (response) => {
    assertStatus(response, 404);

    const errorResponse = await readJson(response);
    if (errorResponse.error !== "API route not found") {
      throw new Error(`Unexpected error response: ${JSON.stringify(errorResponse)}`);
    }
  },
);

if (failures.length > 0) {
  console.error(`\n${failures.length} smoke check(s) failed.`);
  process.exitCode = 1;
} else {
  console.log("\nAll production smoke checks passed.");
}
