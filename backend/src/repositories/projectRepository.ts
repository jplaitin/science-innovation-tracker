import type { Project } from "@science-innovation-tracker/shared";

const projects: Project[] = [
  {
    id: "demo-low-carbon-cement",
    title: "Demo: Low-carbon cement research",
    summary: "Placeholder demo record. Replace with a verified, cited science story.",
    category: "materials",
    status: "proposed",
    leadOrganization: "Example research organization",
    createdAt: "2026-11-18T00:00:00.000Z",
    updatedAt: "2026-11-18T00:00:00.000Z",
  },
];

export function listProjects(): Project[] {
  return projects;
}

export function getProjectById(id: string): Project | undefined {
  return projects.find((project) => project.id === id);
}
