import { useEffect, useState } from "react";
import type { Project } from "@science-innovation-tracker/shared";
import { fetchProjectById, fetchProjects } from "./api/projects";
import { ProjectDetails } from "./components/ProjectDetails";
import { ProjectList } from "./components/ProjectList";

type Route =
  | { type: "list" }
  | { type: "project"; id: string }
  | { type: "not-found" };

type PageState =
  | { type: "loading" }
  | { type: "error"; message: string }
  | { type: "not-found" }
  | { type: "list"; projects: Project[] }
  | { type: "project"; project: Project };

function resolveRoute(): Route {
  const path = window.location.pathname;

  if (path === "/") {
    return { type: "list" };
  }

  const match = path.match(/^\/projects\/([^/]+)\/?$/);
  if (!match) {
    return { type: "not-found" };
  }

  try {
    return { type: "project", id: decodeURIComponent(match[1]) };
  } catch {
    return { type: "not-found" };
  }
}

export default function App() {
  const route = resolveRoute();
  const projectId = route.type === "project" ? route.id : null;
  const [state, setState] = useState<PageState>({ type: "loading" });

  useEffect(() => {
    let active = true;

    if (route.type === "not-found") {
      setState({ type: "not-found" });
    } else {
      const load = projectId
        ? fetchProjectById(projectId).then((project) =>
          project ? ({ type: "project", project } as const) : ({ type: "not-found" } as const),
        )
        : fetchProjects().then((projects) => ({ type: "list", projects }) as const);

      load
        .then((result) => {
          if (active) setState(result);
        })
        .catch((reason: unknown) => {
          if (active) {
            setState({
              type: "error",
              message:
                reason instanceof Error ? reason.message : "An unexpected error occurred.",
            });
          }
        });
    }

    return () => {
      active = false;
    };
  }, [route.type, projectId]);

  return (
    <main>
      <h1>Science &amp; Innovation Tracker</h1>
      <p>Explore science and innovation projects.</p>

      {state.type === "loading" && <p>Loading...</p>}
      {state.type === "error" && <p role="alert">{state.message}</p>}
      {state.type === "not-found" && (
        <>
          <p>Project not found.</p>
          <a href="/">Back to projects</a>
        </>
      )}

      {state.type === "list" && <ProjectList projects={state.projects} />}
      {state.type === "project" && <ProjectDetails project={state.project} />}
    </main>
  );
}