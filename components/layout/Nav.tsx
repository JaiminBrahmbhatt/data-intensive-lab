"use client";

import Link from "next/link";
import { Badge, Button, IconButton } from "@astryxdesign/core";
import { chapters } from "@/content/chapters";
import { SignInButton } from "@/components/auth/SignInButton";
import { useAuth } from "@/components/auth/AuthProvider";
import { useThemeMode } from "@/components/layout/AppTheme";

// Minimal inline icons (no Lucide in this app) — 20x20 viewBox, currentColor
// stroke so they inherit the IconButton's text color in both themes.
function SunIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 1.5v2M10 16.5v2M3.5 10h-2M18.5 10h-2M5.4 5.4L4 4M16 16l-1.4-1.4M14.6 5.4L16 4M4 16l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M17 11.3A7 7 0 1 1 8.7 3a5.5 5.5 0 0 0 8.3 8.3Z" />
    </svg>
  );
}

export function Nav() {
  const { user } = useAuth();
  const { mode, toggle } = useThemeMode();

  return (
    <nav className="border-b-2 border-[color:var(--color-border-default)] bg-surface py-4">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
        <Link href="/" className="font-semibold text-primary">
          data-intensive-lab
        </Link>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" label="Chapters" href="/#chapters" as={Link} />
          <Badge variant="neutral" label={`${chapters.length} chapters`} />
          {user && <Badge variant="success" label="Synced" />}
          <SignInButton />
          <IconButton
            variant="secondary"
            size="sm"
            icon={mode === "dark" ? <SunIcon /> : <MoonIcon />}
            label={mode === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            onClick={toggle}
          />
        </div>
      </div>
    </nav>
  );
}
