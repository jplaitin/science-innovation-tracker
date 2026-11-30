import { expect, test } from "@playwright/test";

test("shows a story from the news API", async ({ page }) => {
  const title = "A new discovery in space science";
  const articleUrl = "https://example.com/space-discovery";
  const discussionUrl = "https://news.ycombinator.com/item?id=123";

  await page.route("**/api/news", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          id: "story-123",
          title,
          articleUrl,
          discussionUrl,
          publishedAt: "2026-01-15T12:00:00.000Z",
        },
      ]),
    }),
  );

  await page.goto("/");

  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByRole("link", { name: title })).toHaveAttribute("href", articleUrl);
  await expect(page.getByRole("link", { name: "HN discussion" })).toHaveAttribute(
    "href",
    discussionUrl,
  );
});
