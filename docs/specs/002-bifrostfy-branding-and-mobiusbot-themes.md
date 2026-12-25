# 002 — Bifrostfy branding, Bifrost logo, and MobiusBot themes

Status: Done.

## Goal

Replace the ntfy visual identity with the Bifrostfy identity and align the app's theme
system with the MobiusBot design language, while preserving stored user preferences and
local data.

## Brand assets

- Source mark: `/home/matheus/Downloads/bifrost-norse.svg` (Bifrost rune).
- Added monochrome SVG variants:
  - `web/src/img/bifrost-norse-black.svg`
  - `web/src/img/bifrost-norse-white.svg`
  - public copies under `web/public/static/images/` for splash, favicon, notifications, and PWA.
- Light surfaces use the black mark; dark surfaces use the white mark.
- Generated PWA/apple-touch/notification icons from the mark:
  - `bifrost-192x192.png`, `bifrost-512x512.png`
  - `bifrost-apple-touch-icon.png`, `bifrost-icon.png`
  - `bifrost-mask.svg`
- Removed the old ntfy logo/icon assets and updated the PWA manifest, `index.html`,
  notifications, splash, and the README header image.

## App name

- Display name changed to `bifrostfy` in the web title/document title, ActionBar, splash,
  HTML metadata, PWA manifest, package metadata, test-message copy, and translation values.
- Translation keys were preserved; translation example service URLs were changed to
  `https://bifrostfy.example.com`.
- Persisted identifiers and upstream integration names were intentionally preserved
  (browser IndexedDB database `ntfy`/`ntfy-<user>`, Go module, CLI binary/config paths) to
  avoid breaking local data, configuration, and tests.

## Theme architecture

- `web/src/components/themeTokens.js` mirrors all 11 MobiusBot skins from
  `mobiusbot/src/styles.css`:
  - dark: Midnight, Foundry, Graphite, Dusk, Halloween
  - light: Atelier, Lagoon, Linen, Daylight, Meadow, Pop
- Each skin carries its surface palette, ink, accent/focus, semantic colors, radii, and
  font stack. `theme.js` maps those tokens to MUI palette/components and exports the
  resolved skins, CSS variables, and system/legacy preference resolution.
- `System default` resolves to Meadow in light mode and Midnight in dark mode.
- Legacy stored preferences `light`/`dark` map to `meadow`/`midnight` without rewriting the
  stored value; `Prefs.theme()` and the synchronous pref cache normalize them for the UI.
- The Appearance theme selector lists System default plus all 11 skins with color swatches.
- Per-skin traits implemented:
  - layered surfaces, hairline borders, radii 4–18px depending on skin;
  - skin-specific font stack (Inter/system/Plus Jakarta fallback, matching MobiusBot);
  - alerts, cards, dialogs, menus, inputs, chips, tooltips, links, and focus/selection colors;
  - Pop gets ink outlines, hard offset shadows, and the dot-grid page background;
  - Halloween gets the subtle orange bottom glow.
- Before first paint, `index.html` resolves the cached skin to avoid a splash flash; the
  React effect keeps `html.dark`, `data-skin`, CSS variables, and `theme-color` in sync.

## Verification

- Web unit tests: 146 passed (including new theme/Prefs tests).
- Web lint: 0 errors (8 pre-existing hook warnings).
- Prettier and production/PWA build: passed.
- Browser checks: all 11 skins switch correctly via the Theme selector, persist across a
  reload, resolve `data-skin`/dark mode, and render without page errors.
- Go tests for `server` and `cmd`: passed.
