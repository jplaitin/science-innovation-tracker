import type { NewsItem } from "@science-innovation-tracker/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchNews } from "../src/api/news";

const item: NewsItem = {
  id: "story-1",
  title: "A science story",
  articleUrl: "https://example.com/story",
  discussionUrl: "https://news.ycombinator.com/item?id=1",
  publishedAt: "2026-01-15T12:00:00.000Z",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchNews", () => {
  it("returns a validated news-item array", async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify([item]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchNews()).resolves.toEqual([item]);
    expect(fetchMock).toHaveBeenCalledWith("/api/news");
  });

  it("throws an error for a non-2xx response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response(null, { status: 503 }))),
    );

    await expect(fetchNews()).rejects.toThrow("Could not load news (HTTP 503).");
  });

  it("rejects invalid JSON response data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify([{ id: "invalid", title: "Missing required fields" }]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        ),
      ),
    );

    await expect(fetchNews()).rejects.toMatchObject({ name: "ZodError" });
  });
});
