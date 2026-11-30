import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("frontend test setup", () => {
  it("renders a component in jsdom", () => {
    render(<h1>Frontend test setup</h1>);

    expect(screen.getByRole("heading", { name: "Frontend test setup" })).toBeInTheDocument();
  });
});
