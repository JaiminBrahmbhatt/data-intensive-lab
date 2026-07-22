"use client";

// `defineTheme` (invoked at module scope inside `themes/ddia.theme.ts`) is
// only reachable through `@astryxdesign/core` entry points that are marked
// "use client" (the top-level package and the `/theme` subpath both are, in
// @astryxdesign/core@0.1.7). Importing `ddiaTheme` directly in the Server
// Component root layout crashes with "Attempted to call defineTheme() from
// the server". Isolating the import + <Theme> usage in this client
// component keeps that evaluation inside the client module graph.
import { useLayoutEffect, useState } from "react";
import { Theme, type ThemeMode } from "@astryxdesign/core";
import { ddiaTheme } from "@/themes/ddia.theme";

// Astryx's <Theme> syncs `data-theme` on <html> itself, but for
// mode="system" (its default) it deliberately *removes* the attribute
// rather than setting it, so it can fall back to the CSS-only
// `color-scheme: light dark` mechanism. That removal happens in a layout
// effect on mount, which would wipe out the `data-theme` the root layout's
// inline FOUC-avoidance script already set on <html> before hydration.
// Tailwind's `dark:` variant (see globals.css `@custom-variant`) depends on
// that attribute staying present, so this component resolves an explicit
// "light" | "dark" mode and passes it to <Theme>, instead of leaving mode
// at its "system" default.
//
// This can't read the `data-theme` attribute the inline script set: <Theme>
// is a child of this component, so its own layout effect (which deletes the
// attribute for mode="system") fires before this component's layout effect
// does (child effects run before parent effects on mount). By the time this
// runs, the attribute is already gone. Recomputing from matchMedia directly
// — the same check the inline script uses — sidesteps that race.
function resolveMode(query: MediaQueryList | MediaQueryListEvent): ThemeMode {
  return query.matches ? "dark" : "light";
}

export function AppTheme({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("system");

  useLayoutEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    // Must run synchronously before paint, in the same commit as <Theme>'s
    // own layout effect, to avoid a dark/light flash on mount (see comment
    // above).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(resolveMode(query));

    // Keep following the OS preference live, matching the previous
    // CSS `@media (prefers-color-scheme: dark)` behavior this replaced.
    const handleChange = (event: MediaQueryListEvent) => setMode(resolveMode(event));
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  return (
    <Theme theme={ddiaTheme} mode={mode}>
      {children}
    </Theme>
  );
}
