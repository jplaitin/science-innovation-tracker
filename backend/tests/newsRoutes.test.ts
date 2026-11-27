import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  newsItemSchema,
  type NewsItem,
} from "@science-innovation-tracker/shared";
import { NewsProviderError } from "../src/services/newsService.js";
import { app } from "../src/app.js";

const { fetchScienceNews } = vi.hoisted(() => ({
  fetchScienceNews: vi.fn(),
}));

vi.mock("../src/services/newsService.js", () => ({
  fetchScienceNews,
  NewsProviderError: class NewsProviderError extends Error {},
}));

const testNewsItem: NewsItem = {
  id: "50625293",
  title: "Will AI Solve Biology?",
  articleUrl: "https://example.com/biology",
  discussionUrl: "https://news.ycombinator.com/item?id=50625293",
  publishedAt: "2026-11-24T08:20:16Z",
};

describe("GET /api/news", () => {
  beforeEach(() => {
    fetchScienceNews.mockReset();
  });

  it("returns the news list", async () => {
    fetchScienceNews.mockResolvedValue([testNewsItem]);

    const response = await request(app).get("/api/news");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([testNewsItem]);
    expect(newsItemSchema.array().safeParse(response.body).success).toBe(true);
  });

  it("returns 502 when the news provider fails", async () => {
    fetchScienceNews.mockRejectedValue(
      new NewsProviderError("Algolia is unavailable."),
    );

    const response = await request(app).get("/api/news");

    expect(response.status).toBe(502);
    expect(response.body).toEqual({
      error: "News provider unavailable",
    });
  });
});