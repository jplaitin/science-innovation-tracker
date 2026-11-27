import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchScienceNews,
  NewsProviderError,
} from "../src/services/newsService.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("fetchScienceNews", () => {
  it("requests stories and maps, skips, deduplicates, and sorts results", async () => {
    const olderStory = {
      objectID: "older",
      title: "Older science story",
      url: "https://example.com/older",
      created_at: "2026-11-20T12:00:00Z",
    };
    const newerStory = {
      objectID: "newer",
      title: "Newer science story",
      url: "https://example.com/newer",
      created_at: "2026-11-24T12:00:00Z",
    };
    const storyWithoutArticleUrl = {
      objectID: "no-article",
      title: "Ask HN: a story without an article",
      url: null,
      created_at: "2026-11-25T12:00:00Z",
    };

    let responseIndex = 0;
    const fetchMock = vi.fn((_url: URL) => {
      const currentIndex = responseIndex++;
      const hits =
        currentIndex === 0
          ? [olderStory, storyWithoutArticleUrl]
          : currentIndex === 1
            ? [newerStory, olderStory]
            : [];

      return Promise.resolve(jsonResponse({ hits }));
    });
    vi.stubGlobal("fetch", fetchMock);

    const news = await fetchScienceNews();

    expect(fetchMock).toHaveBeenCalledTimes(5);
    for (const [url] of fetchMock.mock.calls) {
      expect(url.pathname).toBe("/api/v1/search_by_date");
      expect(url.searchParams.get("query")).toBeTruthy();
      expect(url.searchParams.get("tags")).toBe("story");
      expect(url.searchParams.get("hitsPerPage")).toBe("10");
    }

    expect(news).toEqual([
      {
        id: "newer",
        title: "Newer science story",
        articleUrl: "https://example.com/newer",
        discussionUrl: "https://news.ycombinator.com/item?id=newer",
        publishedAt: "2026-11-24T12:00:00Z",
      },
      {
        id: "older",
        title: "Older science story",
        articleUrl: "https://example.com/older",
        discussionUrl: "https://news.ycombinator.com/item?id=older",
        publishedAt: "2026-11-20T12:00:00Z",
      },
    ]);
  });

  it("rejects an invalid provider response", async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(jsonResponse({ hits: [{ objectID: "invalid" }] })),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchScienceNews()).rejects.toBeInstanceOf(NewsProviderError);
  });

  it("rejects an unsuccessful provider HTTP response", async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(new Response(null, { status: 503 })),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchScienceNews()).rejects.toBeInstanceOf(NewsProviderError);
  });

  it("rejects a network failure", async () => {
    const fetchMock = vi.fn(() =>
      Promise.reject(new Error("Network unavailable")),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchScienceNews()).rejects.toBeInstanceOf(NewsProviderError);
  });
});
