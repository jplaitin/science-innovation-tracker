import { useEffect, useState } from "react";
import type { Project } from "@science-innovation-tracker/shared";
import { fetchProjects } from "./api/projects";

export default function App() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchProjects()
      .then((items) => {
        if (active) setProjects(items);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error ? reason.message : "An unexpected error occurred.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <h1>Science &amp; Innovation Tracker</h1>
      <p>Explore science and innovation projects.</p>

      {error && <p role="alert">{error}</p>}
      {!error && projects === null && <p>Loading projects...</p>}
      {!error && projects?.length === 0 && <p>No projects found.</p>}

      {projects && projects.length > 0 && (
        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              <h2>{project.title}</h2>
              <p>{project.summary}</p>
              <p>
                {project.category} · {project.status} · {project.leadOrganization}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}