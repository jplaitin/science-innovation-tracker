import { useEffect, useState } from "react";
import type { NewsItem } from "@science-innovation-tracker/shared";
import { fetchNews } from "./api/news";
import { NewsFeed } from "./components/NewsFeed";

type PageState =
  | { type: "loading" }
  | { type: "error"; message: string }
  | { type: "not-found" }
  | { type: "news"; items: NewsItem[] };

export default function App() {
  const isNewsRoute = window.location.pathname === "/";
  const [state, setState] = useState<PageState>({ type: "loading" });

  useEffect(() => {
    let active = true;

    if (!isNewsRoute) {
      setState({ type: "not-found" });
    } else {
      fetchNews()
        .then((items) => {
          if (active) setState({ type: "news", items });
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
  }, [isNewsRoute]);

  return (
    <main>
      <h1>Science &amp; Innovation Tracker</h1>
      <nav aria-label="Primary">
        <a href="/">Science news</a>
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
    </main>
  );
}
