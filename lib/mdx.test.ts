import { describe, it, expect } from "vitest";
import path from "path";
import { loadChapterSource } from "./mdx";

describe("loadChapterSource", () => {
  it("reads frontmatter and raw MDX body from a fixture file", () => {
    const fixturePath = path.join(
      process.cwd(),
      "content/chapters/__fixtures__/test-chapter.mdx"
    );
    const { frontmatter, content } = loadChapterSource(fixturePath);
    expect(frontmatter.title).toBe("Test Chapter");
    expect(content).toContain("## First Section");
  });

  it("throws a clear error when the file does not exist", () => {
    expect(() => loadChapterSource("/nonexistent/path.mdx")).toThrow(
      /ENOENT/
    );
  });
});
