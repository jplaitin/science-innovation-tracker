import { useEffect, useState } from "react";
import type { NewsItem, Project } from "@science-innovation-tracker/shared";
import { fetchNews } from "./api/news";
import { fetchProjectById, fetchProjects } from "./api/projects";
import { NewsFeed } from "./components/NewsFeed";
import { ProjectDetails } from "./components/ProjectDetails";
import { ProjectList } from "./components/ProjectList";

type Route =
  { type: "news" } | { type: "projects" } | { type: "project"; id: string } | { type: "not-found" };

type PageState =
  | { type: "loading" }
  | { type: "error"; message: string }
  | { type: "not-found" }
  | { type: "news"; items: NewsItem[] }
  | { type: "projects"; projects: Project[] }
  | { type: "project"; project: Project };

function resolveRoute(): Route {
  const path = window.location.pathname;

  if (path === "/") {
    return { type: "news" };
  }

  if (path === "/projects" || path === "/projects/") {
    return { type: "projects" };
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
      const load =
        route.type === "news"
          ? fetchNews().then((items) => ({ type: "news", items }) as const)
          : route.type === "projects"
            ? fetchProjects().then((projects) => ({ type: "projects", projects }) as const)
            : fetchProjectById(route.id).then((project) =>
                project
                  ? ({ type: "project", project } as const)
                  : ({ type: "not-found" } as const),
              );

      load
        .then((result) => {
          if (active) setState(result);
        })
        .catch((reason: unknown) => {
          if (active) {
            setState({
              type: "error",
              message: reason instanceof Error ? reason.message : "An unexpected error occurred.",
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
      <nav aria-label="Primary">
        <a href="/">Science news</a>
        {" | "}
        <a href="/projects">Project demo</a>
      </nav>

      <p>Discover published science stories and their original sources.</p>

      {state.type === "loading" && <p>Loading...</p>}
      {state.type === "error" && <p role="alert">{state.message}</p>}
      {state.type === "not-found" && (
        <>
          <p>Page not found.</p>
          <a href="/">Back to news</a>
        </>
      )}

      {state.type === "news" && <NewsFeed items={state.items} />}
      {state.type === "projects" && <ProjectList projects={state.projects} />}
      {state.type === "project" && <ProjectDetails project={state.project} />}
    </main>
  );
}
