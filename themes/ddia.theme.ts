// themes/ddia.theme.ts
import { defineTheme } from "@astryxdesign/core/theme";

/**
 * Token values are [light, dark] tuples sourced directly from the two
 * reference design systems:
 *   light = "Modern Academic"  (docs/superpowers/specs/.../DESIGN.md light table)
 *   dark  = "Corporate Modern" (same spec, dark table)
 */
export const ddiaTheme = defineTheme({
  name: "ddia",

  typography: {
    scale: { base: 16, ratio: 1.2 },
    body: {
      family: "Hanken Grotesk",
      fallbacks:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    },
    heading: {
      family: "Hanken Grotesk",
      fallbacks:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      weight: "semibold",
    },
    code: {
      family: "JetBrains Mono",
      fallbacks: "'SF Mono', Monaco, Consolas, 'Liberation Mono', monospace",
    },
  },

  radius: { base: 4, multiplier: 1 },

  tokens: {
    // --- Text ---
    "--color-text-primary": ["#0B1C30", "#E5E2E1"],
    "--color-text-secondary": ["#45464D", "#C2C6D8"],
    "--color-text-accent": ["#0F172A", "#B0C6FF"],

    // --- Backgrounds ---
    "--color-background-body": ["#F8F9FF", "#131313"],
    "--color-background-surface": ["#FFFFFF", "#1C1B1B"],
    "--color-background-card": ["#F8FAFC", "#201F1F"],
    "--color-background-popover": ["#FFFFFF", "#2A2A2A"],
    "--color-background-muted": ["#EFF4FF", "#0E0E0E"],

    // --- Accent (primary interactive) ---
    "--color-accent": ["#0F172A", "#B0C6FF"],
    "--color-accent-muted": ["#E5EEFF", "#00429C"],
    "--color-on-accent": ["#FFFFFF", "#002D6F"],

    // --- Secondary / status ---
    "--color-success": ["#006A61", "#BDF4FF"],
    "--color-success-muted": ["#86F2E4", "#00363D"],
    "--color-on-success": ["#FFFFFF", "#00363D"],
    "--color-error": ["#BA1A1A", "#FFB4AB"],
    "--color-error-muted": ["#FFDAD6", "#690005"],
    "--color-on-error": ["#FFFFFF", "#690005"],
  },
});

/**
 * Custom tokens with no equivalent in Astryx's built-in vocabulary.
 *
 * `defineTheme`'s `tokens` input is typed as `Partial<Record<TokenName,
 * TokenValue>>` — a closed union of the token names Astryx ships (verified
 * against node_modules/@astryxdesign/core/dist/theme/tokens.stylex.d.ts and
 * domainTokens/*.d.ts). `--color-accent-secondary`, `--color-border-default`,
 * and `--color-border-strong` aren't among them, and that input has no
 * "custom token" extension point. The *output* `DefinedTheme.tokens`,
 * however, is an open `Record<string, string>`, and defineTheme's runtime
 * doesn't validate keys — it just spreads whatever is passed into the CSS
 * custom-property map (see defineTheme.js, "Apply explicit token
 * overrides"). Setting these post-construction produces the exact same
 * result the design spec calls for without forcing an invalid shape
 * through the typed input.
 *
 * `setCustomToken` constrains the name to `CustomTokenName` so a typo
 * (e.g. `--color-border-defaut`) is a compile error instead of silently
 * creating a dead, never-referenced CSS custom property. Later tasks
 * adding their own custom tokens should extend `CustomTokenName` and call
 * `setCustomToken` rather than assigning to `ddiaTheme.tokens[...]`
 * directly.
 */
type CustomTokenName =
  | "--color-accent-secondary"
  | "--color-border-default"
  | "--color-border-strong";

function setCustomToken(
  theme: typeof ddiaTheme,
  name: CustomTokenName,
  value: string,
): void {
  theme.tokens[name] = value;
}

setCustomToken(ddiaTheme, "--color-accent-secondary", "light-dark(#E45405, #D1BCFF)");
setCustomToken(ddiaTheme, "--color-border-default", "light-dark(#E2E8F0, #424655)");
setCustomToken(ddiaTheme, "--color-border-strong", "light-dark(#76777D, #8C90A1)");
