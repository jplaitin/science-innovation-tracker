import { projectSchema } from "@science-innovation-tracker/shared";

export async function fetchProjects() {
  const response = await fetch("/api/projects");

  if (!response.ok) {
    throw new Error(`Could not load projects (HTTP ${response.status}).`);
  }

  const body: unknown = await response.json();
  return projectSchema.array().parse(body);
}

export async function fetchProjectById(id: string) {
  const response = await fetch(`/api/projects/${encodeURIComponent(id)}`);
  
  if (response.status === 404) {
    return null;
  } else if (!response.ok) {
    throw new Error(`Could not load project (HTTP ${response.status}).`);
  }

  const body: unknown = await response.json();
  return projectSchema.parse(body);
} 
