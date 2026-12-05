import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

describe("GET /healthz", () => {
  it("returns a successful health check response", async () => {
    const response = await request(app).get("/healthz");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});

describe("GET /", () => {
  it("returns the built frontend HTML", async () => {
    const response = await request(app).get("/").set("Accept", "text/html");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("text/html");
    expect(response.text).toContain('<div id="root"></div>');
  });
});

describe("unknown API routes", () => {
  it("returns a JSON 404 instead of frontend HTML", async () => {
    const response = await request(app).get("/api/unknown");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "API route not found" });
    expect(response.headers["content-type"]).toContain("application/json");
  });

  it("does not expose the frontend fallback for /api", async () => {
    const response = await request(app).get("/api").set("Accept", "text/html");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "API route not found" });
  });
});
