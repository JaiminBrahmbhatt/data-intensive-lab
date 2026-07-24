"use client";

// `defineTheme` (invoked at module scope inside `themes/ddia.theme.ts`) is
// only reachable through `@astryxdesign/core` entry points that are marked
// "use client" (the top-level package and the `/theme` subpath both are, in
// @astryxdesign/core@0.1.7). Importing `ddiaTheme` directly in the Server
// Component root layout crashes with "Attempted to call defineTheme() from
// the server". Isolating the import + <Theme> usage in this client
// component keeps that evaluation inside the client module graph.
import { createContext, useCallback, useContext, useLayoutEffect, useState } from "react";
import { Theme, type ThemeMode } from "@astryxdesign/core";
import { ddiaTheme } from "@/themes/ddia.theme";

// localStorage key for an explicit user theme choice. Its absence means "no
// manual preference — follow the OS", matching the design handoff's spec
// for the nav bar's sun/moon toggle (Nav.tsx consumes `useThemeMode` below;
// the toggle button itself lands in a later task).
const STORAGE_KEY = "theme-preference";

function readStoredPreference(): "light" | "dark" | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    // Storage inaccessible (e.g. disabled in this browser context) — treat
    // as "no manual preference".
    return null;
  }
}

function writeStoredPreference(value: "light" | "dark") {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Ignore write failures — the in-memory mode still updates for the
    // current session, it just won't survive a reload.
  }
}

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

interface ThemeModeContextValue {
  mode: "light" | "dark";
  toggle: () => void;
}

const ThemeModeContext = createContext<ThemeModeContextValue | null>(null);

/**
 * Consumed by Nav.tsx's (future) sun/moon toggle button.
 *
 * `mode` is the theme currently in effect. `toggle()` flips it, persists
 * the choice to localStorage as an explicit user preference, and — from
 * that point on — the OS `prefers-color-scheme` is ignored for the rest of
 * the session (see AppTheme's layout effect for how that's enforced).
 */
export function useThemeMode(): ThemeModeContextValue {
  const context = useContext(ThemeModeContext);
  if (!context) {
    throw new Error("useThemeMode must be used within AppTheme");
  }
  return context;
}

export function AppTheme({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("system");

  useLayoutEffect(() => {
    // A stored preference wins outright: resolve to it and skip the
    // matchMedia listener entirely, so OS changes can't override an
    // explicit user choice.
    const stored = readStoredPreference();
    if (stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMode(stored);
      return;
    }

    const query = window.matchMedia("(prefers-color-scheme: dark)");
    // Must run synchronously before paint, in the same commit as <Theme>'s
    // own layout effect, to avoid a dark/light flash on mount (see comment
    // above).
    setMode(resolveMode(query));

    // Keep following the OS preference live, matching the previous
    // CSS `@media (prefers-color-scheme: dark)` behavior this replaced.
    // If `toggle()` stores a preference later in the same session, this
    // listener is left attached (removing it mid-session would need extra
    // teardown plumbing) — it just re-checks localStorage on every event
    // and no-ops once a preference exists, which is simpler and just as
    // correct.
    const handleChange = (event: MediaQueryListEvent) => {
      if (readStoredPreference()) return;
      setMode(resolveMode(event));
    };
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  const toggle = useCallback(() => {
    setMode((prev) => {
      const next: "light" | "dark" = prev === "dark" ? "light" : "dark";
      writeStoredPreference(next);
      return next;
    });
  }, []);

  // `mode` is "system" only for the initial (pre-layout-effect) render;
  // narrow it for consumers of useThemeMode, which only ever want an
  // already-resolved value.
  const resolvedMode: "light" | "dark" = mode === "dark" ? "dark" : "light";

  return (
    <ThemeModeContext.Provider value={{ mode: resolvedMode, toggle }}>
      <Theme theme={ddiaTheme} mode={mode}>
        {children}
      </Theme>
    </ThemeModeContext.Provider>
  );
}
