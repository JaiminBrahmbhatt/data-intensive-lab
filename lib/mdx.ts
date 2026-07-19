import fs from "fs";
import matter from "gray-matter";

export type ChapterFrontmatter = {
  title: string;
};

export function loadChapterSource(filePath: string): {
  frontmatter: ChapterFrontmatter;
  content: string;
} {
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  return { frontmatter: data as ChapterFrontmatter, content };
}
