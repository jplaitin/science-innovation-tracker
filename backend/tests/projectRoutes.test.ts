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

describe("GET /api/projects/:id", () => {
  it("returns the project with the specified ID", async () => {
    const response = await request(app).get(`/api/projects/${testProject.id}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(testProject);
  });
  
  it("returns a 404 error for a non-existent project ID", async () => {
    const response = await request(app).get("/api/projects/non-existent-id");
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Project not found" });
  });
});
