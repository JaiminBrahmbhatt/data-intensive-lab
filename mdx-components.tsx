import type { MDXComponents } from "mdx/types";
import { isValidElement, type ReactNode } from "react";

// ChapterShell reads `h2` headings from the rendered article to build the
// sidebar's section links (`document.querySelectorAll("article h2")`).
// MDX's default `h2` rendering has no `id`, so anchor links / scroll-to
// wouldn't work without this override.
function slugify(node: ReactNode): string {
  return textOf(node)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) return textOf((node.props as { children?: ReactNode }).children);
  return "";
}

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    h2: ({ children, ...props }) => (
      <h2 id={slugify(children)} {...props}>
        {children}
      </h2>
    ),
  };
}
