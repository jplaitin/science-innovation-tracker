import {
  newsItemSchema,
  type NewsItem,
} from "@science-innovation-tracker/shared";
import { z } from "zod";

const ALGOLIA_ENDPOINT =
  "https://hn.algolia.com/api/v1/search_by_date";
const SEARCH_TERMS = [
  "climate science",
  "genomics",
  "astronomy",
  "neuroscience",
  "materials science",
];
const HITS_PER_PAGE = 10;
const REQUEST_TIMEOUT_MS = 8_000;

const algoliaHitSchema = z.object({
  objectID: z.string().min(1),
  title: z.string().trim().min(1),
  url: z.string().nullable().optional(),
  created_at: z.iso.datetime(),
});

const algoliaResponseSchema = z.object({
  hits: z.array(algoliaHitSchema),
});

type AlgoliaHit = z.infer<typeof algoliaHitSchema>;

export class NewsProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NewsProviderError";
  }
}

async function fetchStories(query: string): Promise<AlgoliaHit[]> {
  const url = new URL(ALGOLIA_ENDPOINT);
  url.searchParams.set("query", query);
  url.searchParams.set("tags", "story");
  url.searchParams.set("hitsPerPage", String(HITS_PER_PAGE));

  let response: Response;

  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new NewsProviderError(
      `Algolia request failed or timed out for query "${query}".`,
    );
  }

  if (!response.ok) {
    throw new NewsProviderError(
      `Algolia returned HTTP ${response.status} for query "${query}".`,
    );
  }

  let body: unknown;

  try {
    body = await response.json();
  } catch {
    throw new NewsProviderError(
      `Algolia returned invalid JSON for query "${query}".`,
    );
  }

  const result = algoliaResponseSchema.safeParse(body);

  if (!result.success) {
    throw new NewsProviderError(
      `Algolia returned an invalid response for query "${query}".`,
    );
  }

  return result.data.hits;
}

function mapHit(hit: AlgoliaHit): NewsItem | null {
  const articleUrl = hit.url?.trim();

  if (!articleUrl) {
    return null;
  }

  const discussionUrl = new URL("https://news.ycombinator.com/item");
  discussionUrl.searchParams.set("id", hit.objectID);

  const result = newsItemSchema.safeParse({
    id: hit.objectID,
    title: hit.title,
    articleUrl,
    discussionUrl: discussionUrl.toString(),
    publishedAt: hit.created_at,
  });

  if (!result.success) {
    throw new NewsProviderError(
      `Algolia returned an invalid story with ID "${hit.objectID}".`,
    );
  }

  return result.data;
}

export async function fetchScienceNews(): Promise<NewsItem[]> {
  const results = await Promise.all(SEARCH_TERMS.map(fetchStories));
  const itemsById = new Map<string, NewsItem>();

  for (const hit of results.flat()) {
    const item = mapHit(hit);

    if (item && !itemsById.has(item.id)) {
      itemsById.set(item.id, item);
    }
  }

  return [...itemsById.values()].sort(
    (a, b) =>
      Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
  );
}