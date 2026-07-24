// themes/ddia.theme.ts
import { defineTheme } from "@astryxdesign/core/theme";

/**
 * Token values are [light, dark] tuples sourced directly from the
 * "Modernist" design system handoff (~/Downloads/design_handoff_data_intensive_lab/
 * styles.css and README.md): flat, architectural, single Archivo typeface,
 * zero border-radius everywhere, 2px rules as the primary structural device.
 * Unlike the previous dual-mood system, the accent color and ramp are
 * IDENTICAL across light and dark — only the base surface tokens
 * (bg/surface/text/divider) change between modes.
 */
export const ddiaTheme = defineTheme({
  name: "ddia",

  typography: {
    scale: { base: 16, ratio: 1.2 },
    body: {
      family: "Archivo",
      fallbacks:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      weight: "normal",
    },
    heading: {
      family: "Archivo",
      fallbacks:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      // The handoff calls for weight 800 (Archivo ExtraBold). Astryx's named
      // `FontWeight` union only has 'normal' | 'medium' | 'semibold' | 'bold'
      // (400/500/600/700 — see types.d.ts and tokens.stylex.d.ts
      // fontWeightDefaults), none of which is 800, and unrecognized names
      // like 'extrabold' fall through defineTheme's resolveFontWeight()
      // unresolved, producing an invalid `font-weight: extrabold` (not a
      // real CSS keyword). FontWeight's type is 'normal' | 'medium' |
      // 'semibold' | 'bold' | (string & {}) — a documented raw-value escape
      // hatch — so "800" is passed straight through as a valid numeric
      // font-weight instead.
      weight: "800",
    },
    // Kept as a distinct monospace face rather than following the handoff's
    // "Archivo throughout, no separate mono face" literally. The handoff
    // only specifies Home/Chapter-5/Quiz, none of which use monospace type.
    // Outside that scope, `font-mono` is used across the chapter
    // visualizations (grep components/visualizations/*.tsx) for genuinely
    // tabular/code-like content: hash-ring node/key labels
    // (PartitioningRing), WAL/SSTable segment keys (StorageEngineSimulator),
    // schema field names and migration log entries (SchemaEvolutionSandbox),
    // transaction log lines (NetworkFaultInjector, IsolationPlayground). A
    // proportional face would misalign these value columns and read as a
    // regression. JetBrains Mono is retained for --font-family-code only —
    // body and heading are 100% Archivo per the handoff.
    code: {
      family: "JetBrains Mono",
      fallbacks: "'SF Mono', Monaco, Consolas, 'Liberation Mono', monospace",
    },
  },

  // Modernist is a flat, zero-radius system ("never round a corner" per the
  // handoff). base=0/multiplier=0 zeroes every *generated* radius token
  // (--radius-inner..--radius-page/-chat all become "0px" — see
  // expandRadiusScale.js). --radius-none is already a fixed 0px constant.
  // --radius-full, however, is ALSO a fixed constant (hardcoded "9999px",
  // pill shapes) that base/multiplier never touch — confirmed in
  // expandRadiusScale.js: `'--radius-full': '9999px'` is returned
  // unconditionally regardless of config. Unlike the custom tokens below,
  // `--radius-full` IS one of Astryx's typed built-in token names (it's a
  // key of `radiusDefaults` in tokens.stylex.d.ts, part of `CoreTokenName`),
  // so it doesn't need the setCustomToken escape hatch — it's overridden
  // directly in `tokens` below, where explicit overrides take precedence
  // over radius-generated values (defineTheme.js, step 1b vs step 2).
  radius: { base: 0, multiplier: 0 },

  tokens: {
    // --- Text ---
    "--color-text-primary": ["#201e1d", "#f0efee"],
    // The handoff has no separate "secondary text" token, but its
    // `.text-muted` utility (styles.css) — the canonical muted/secondary
    // text treatment used for kickers, hints, captions, and counters
    // throughout the prototype — is `color-mix(in srgb, var(--color-text)
    // 55%, transparent)`. Referencing --color-text-primary (rather than a
    // hardcoded hex pair) means this single string is correct in BOTH
    // modes without a [light, dark] tuple, since --color-text-primary
    // itself already resolves to the right ink color per mode. This also
    // sidesteps nesting color-mix() inside light-dark() — untested by this
    // codebase — entirely; it's the same derived-token pattern Astryx's own
    // resolver documents supporting (tokens.d.ts: "Derived tokens can
    // reference other tokens ... and use CSS color functions").
    "--color-text-secondary": "color-mix(in srgb, var(--color-text-primary) 55%, transparent)",
    // Small accent-colored text (kickers/labels) must use accent-700, not
    // the base accent — the handoff's own usage rule notes base accent is
    // only ~3-4:1 contrast, insufficient for small text. Constant across
    // modes, like the rest of the accent ramp.
    "--color-text-accent": ["#2f4a70", "#2f4a70"],

    // --- Backgrounds ---
    "--color-background-body": ["#f3f2f2", "#17181a"],
    // The handoff defines exactly one non-body surface color (--color-surface),
    // not three tiers — card and popover map to the same value as surface.
    "--color-background-surface": ["#eae9e9", "#232527"],
    "--color-background-card": ["#eae9e9", "#232527"],
    "--color-background-popover": ["#eae9e9", "#232527"],
    // No separate "muted" tint is specified in the handoff either. Rather
    // than fabricate an unsourced near-surface hex (risking visual noise
    // the flat/rules-only design language doesn't call for — hierarchy here
    // comes from 2px dividers, not background layering), this maps to the
    // same surface value.
    "--color-background-muted": ["#eae9e9", "#232527"],

    // --- Accent (primary interactive) — constant across light/dark ---
    "--color-accent": ["#4a6fa5", "#4a6fa5"],
    // Accent-100 (light) / accent-900 (dark) — the ramp's own stated usage
    // rule: "Ramp steps 100-300 are for tinted fills/hovers/borders."
    "--color-accent-muted": ["#eef2f8", "#18263c"],
    // The handoff's .btn-primary is `background: var(--color-accent);
    // color: var(--color-bg);` — text on an accent-filled surface uses the
    // page's base background color, not a fixed white, so this tracks
    // --color-background-body rather than #FFFFFF.
    "--color-on-accent": ["#f3f2f2", "#17181a"],

    // --- Success / error / warning: intentionally omitted ---
    // The handoff doesn't redefine these, and Astryx ships real built-in
    // defaults for them (colorDefaults in tokens.stylex.d.ts has concrete
    // --color-success/-error/-warning + their -muted/on- pairs). Per
    // defineTheme.js, `tokens` only ever contains keys the theme explicitly
    // sets (step 2: `for (const [key, value] of Object.entries(input.tokens))`)
    // — nothing is pre-seeded from tokenDefaults — so omitting a key here
    // means no override rule is generated and Astryx's default CSS value
    // applies untouched. Inventing new hex values with no source in the
    // handoff would be worse than inheriting the vetted defaults.
    // "--radius-full" override — see the radius config comment above.
    "--radius-full": "0px",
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

// The handoff is explicit: "There's no second accent hue — accent-2 mirrors
// accent; treat as one role." So this is no longer a distinct hue — it's
// set to the exact same value as --color-accent.
setCustomToken(ddiaTheme, "--color-accent-secondary", "light-dark(#4a6fa5, #4a6fa5)");

// The handoff has exactly ONE divider concept (--color-divider), used for
// every rule in the design — nav bottom rule, row rules, section .hr,
// simulator panel borders. Both -default and -strong map to it: the
// handoff differentiates rule "strength" via width (1px vs 2px), not via a
// second border color, so this stays minimal rather than inventing an
// unsourced second value. Note this does remove real color contrast from
// the two spots that previously relied on -strong being a solid, opaque,
// darker gray against -default's translucent one — DataModelToggle.tsx's
// graph edges and UnbundlingDiagram.tsx's emphasized node stroke — worth a
// legibility check once those visualizations render under this theme.
// Unlike setCustomToken's `[light, dark]` tuple sibling in `tokens` above,
// values passed here are raw, pre-formatted CSS strings (setCustomToken
// assigns directly to `theme.tokens[name]`, bypassing defineTheme's
// tuple-to-light-dark() conversion) — so light-dark() must be written out
// by hand, which means the divider's color-mix() calls end up nested
// inside it. This nesting is valid CSS (light-dark()'s grammar accepts any
// <color>, and color-mix() produces one — both functions are independently
// well-supported in evergreen engines), and it's the only faithful way to
// reproduce the handoff's divider, which uses genuinely different opacities
// per mode (40% light / 28% dark) rather than one opacity that would work
// via a single mode-invariant color-mix(var(--color-text-primary), N%)
// expression like --color-text-secondary above.
const dividerValue =
  "light-dark(color-mix(in srgb, #201e1d 40%, transparent), color-mix(in srgb, #f0efee 28%, transparent))";
setCustomToken(ddiaTheme, "--color-border-default", dividerValue);
setCustomToken(ddiaTheme, "--color-border-strong", dividerValue);
