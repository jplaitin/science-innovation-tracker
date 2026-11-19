import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

const testProject = {
  id: "demo-low-carbon-cement",
  title: "Demo: Low-carbon cement research",
  summary: "Placeholder demo record. Replace with a verified, cited science story.",
  category: "materials",
  status: "proposed",
  leadOrganization: "Example research organization",
  createdAt: "2026-11-18T00:00:00.000Z",
  updatedAt: "2026-11-18T00:00:00.000Z",
};

describe("GET /api/projects", () => {
  it("returns the configured project list", async () => {
    const response = await request(app).get("/api/projects");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([testProject]);
  });
});
