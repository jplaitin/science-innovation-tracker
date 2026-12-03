import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { NewsItem } from "@science-innovation-tracker/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchNews } from "../src/api/news";
import App from "../src/App";

vi.mock("../src/api/news", () => ({
  fetchNews: vi.fn(),
}));

const item: NewsItem = {
  id: "story-1",
  title: "A science story",
  articleUrl: "https://example.com/story",
  discussionUrl: "https://news.ycombinator.com/item?id=1",
  publishedAt: "2026-01-15T12:00:00.000Z",
};

beforeEach(() => {
  vi.mocked(fetchNews).mockReset();
  window.history.replaceState({}, "", "/");
});

afterEach(cleanup);

describe("App news page", () => {
  it("shows a loading state while news is being fetched", () => {
    vi.mocked(fetchNews).mockReturnValue(new Promise<never>(() => {}));

    render(<App />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("shows an error when fetching news fails", async () => {
    vi.mocked(fetchNews).mockRejectedValue(new Error("News request failed"));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent("News request failed");
  });

  it("renders fetched news items", async () => {
    vi.mocked(fetchNews).mockResolvedValue([item]);

    render(<App />);

    expect(await screen.findByRole("link", { name: item.title })).toHaveAttribute(
      "href",
      item.articleUrl,
    );
    expect(screen.getByRole("link", { name: "HN discussion" })).toHaveAttribute(
      "href",
      item.discussionUrl,
    );
  });
});
