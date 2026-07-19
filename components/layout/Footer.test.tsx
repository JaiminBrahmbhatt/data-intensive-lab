import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

const BOOK_PDF_URL =
  "https://0-lucas.github.io/digital-garden/99.-Books/Martin-Kleppmann---Designing-Data-Intensive-Applications_-O%E2%80%99Reilly-Media-(2017).pdf";

describe("Footer", () => {
  it("links to the external book PDF, opened in a new tab", () => {
    render(<Footer />);
    const link = screen.getByRole("link", { name: /read the book/i });
    expect(link).toHaveAttribute("href", BOOK_PDF_URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });
});
