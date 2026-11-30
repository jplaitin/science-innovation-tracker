import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import type { NewsItem } from "@science-innovation-tracker/shared";
import { describe, expect, it } from "vitest";
import { NewsFeed } from "../src/components/NewsFeed";

const item: NewsItem = {
  id: "story-1",
  title: "A science story",
  articleUrl: "https://example.com/story",
  discussionUrl: "https://news.ycombinator.com/item?id=1",
  publishedAt: "2026-01-15T12:00:00.000Z",
};

describe("NewsFeed", () => {
  it("shows a message when there are no stories", () => {
    render(<NewsFeed items={[]} />);

    expect(screen.getByText("No science stories found.")).toBeInTheDocument();
  });

  it("renders the article and discussion links for a story", () => {
    render(<NewsFeed items={[item]} />);

    expect(screen.getByRole("link", { name: item.title })).toHaveAttribute("href", item.articleUrl);
    expect(screen.getByRole("link", { name: "HN discussion" })).toHaveAttribute(
      "href",
      item.discussionUrl,
    );
  });
});
