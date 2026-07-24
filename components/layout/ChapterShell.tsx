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

  useEffect(() => {
    let frame: number | null = null;
    const updateProgress = () => {
      frame = null;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      setProgress(Math.min(100, Math.max(0, pct)));
    };
    const onScrollOrResize = () => {
      if (frame === null) frame = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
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
