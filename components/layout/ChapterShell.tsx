"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  AppShell,
  ProgressBar,
  SideNav,
  SideNavItem,
  SideNavSection,
} from "@astryxdesign/core";

interface Heading {
  id: string;
  text: string;
}

export function ChapterShell({ children }: { children: ReactNode }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Reading the rendered headings and the initial scroll position is the
    // whole point of this effect — both only exist client-side after mount,
    // so the synchronous setState here can't be expressed as a subscription.
    // Same unavoidable pattern as AppTheme.tsx's mode resolution.
    const elements = Array.from(document.querySelectorAll("article h2"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHeadings(
      elements
        .filter((el): el is HTMLElement => el.id.length > 0)
        .map((el) => ({ id: el.id, text: el.textContent ?? "" }))
    );

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      setProgress(Math.min(100, Math.max(0, pct)));
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  return (
    <AppShell
      height="auto"
      contentPadding={0}
      sideNav={
        <SideNav
          topContent={
            <ProgressBar value={progress} label="Reading progress" isLabelHidden />
          }
        >
          <SideNavSection title="On this page">
            {headings.map((heading) => (
              <SideNavItem key={heading.id} label={heading.text} href={`#${heading.id}`} />
            ))}
          </SideNavSection>
        </SideNav>
      }
    >
      {children}
    </AppShell>
  );
}
