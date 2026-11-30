import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchNews } from "../src/api/news";
import App from "../src/App";

vi.mock("../src/api/news", () => ({
  fetchNews: vi.fn(),
}));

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
});
