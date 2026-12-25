# 005 — Bifrostfy Android fork and branch

Status: Done.

## Fork and branch

- Upstream Android app: `binwiederhier/ntfy-android`.
- Fork created under the owner account: `https://github.com/Oliveir4Matheus/ntfy-android`.
- Local clone: `/home/matheus/workspace/ntfy-android`.
- Working branch: `bifrostfy-android`.
- Android-specific specification and implementation notes live in
  `ntfy-android/docs/specs/001-bifrostfy-branding-and-themes.md`.
- No commit, push, tag, or release was performed without further authorization.

## What was ported to Android

- Display name `bifrostfy`, localized copy updated while preserving `ntfy.sh` docs links,
  `ntfy://` scheme, package ID and backup/preference keys.
- `app_base_url` changed from official `https://ntfy.sh` to the
  `https://bifrostfy.example.com` placeholder.
- Bifrost logo used for adaptive launcher icons (foreground + monochrome), legacy mipmap
  densities, Play Store icon, notification icons, fastlane titles/icon, and README heading.
- All 11 MobiusBot skins (Midnight, Atelier, Foundry, Lagoon, Graphite, Linen, Dusk,
  Daylight, Meadow, Pop, Halloween) ported to Android theme styles and selectable in
  Settings → Appearance → Theme; System default maps to Meadow/Meadow-light and
  Midnight/dark; legacy `DarkMode` preference values are still honoured.
- Settings split into submenu screens (Notifications, General, Appearance, Backup &
  restore, Advanced, About) with nested PreferenceScreen navigation.
- Collapsible desktop sidebar is web-only; Android keeps its top app bar/back stack.

## Verification

- Android XML resources validated with `xmllint`; static resource/style/reference checks
  passed.
- Android SDK 37.0 + build-tools 37.0.0 installed temporarily in `/tmp/android-sdk`:
  - `./gradlew :app:testFdroidDebugUnitTest --no-daemon` passed (10 tests, including 4 new
    `BifrostThemeTest` cases);
  - `./gradlew :app:assembleFdroidDebug --no-daemon` succeeded;
  - APK badging reports application label `bifrostfy (debug)` and package `io.heckel.ntfy.debug` (release label is `bifrostfy`).
- Fastlane long descriptions and screenshots were not regenerated; titles and icon are
  updated. The desktop collapsible sidebar has no native Android counterpart.
