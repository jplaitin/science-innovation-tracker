import { newsItemSchema } from "@science-innovation-tracker/shared";

export async function fetchNews() {
  const response = await fetch("/api/news");

  if (!response.ok) {
    throw new Error(`Could not load news (HTTP ${response.status}).`);
  }

  const body: unknown = await response.json();
  return newsItemSchema.array().parse(body);
}
