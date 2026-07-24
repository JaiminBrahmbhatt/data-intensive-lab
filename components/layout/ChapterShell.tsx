"use client";

import { useEffect, useState, type ReactNode } from "react";

interface Heading {
  id: string;
  text: string;
}

export function ChapterShell({ children }: { children: ReactNode }) {
  const [headings, setHeadings] = useState<Heading[]>([]);

  useEffect(() => {
    // Headings only exist client-side after mount; see AppTheme.tsx for the
    // same unavoidable synchronous-setState-in-effect pattern.
    const elements = Array.from(document.querySelectorAll("article h2"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHeadings(
      elements
        .filter((el): el is HTMLElement => el.id.length > 0)
        .map((el) => ({ id: el.id, text: el.textContent ?? "" }))
    );
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 md:grid-cols-[1fr_200px] gap-16 items-start">
      <div className="min-w-0">{children}</div>
      {headings.length > 0 && (
        <aside className="sticky top-6 hidden md:block">
          <p className="text-xs uppercase tracking-[0.08em] text-secondary mb-3">
            On this page
          </p>
          <nav className="flex flex-col gap-2.5 text-[13px]">
            {headings.map((heading) => (
              <a key={heading.id} href={`#${heading.id}`} className="text-primary">
                {heading.text}
              </a>
            ))}
          </nav>
        </aside>
      )}
    </div>
  );
}
