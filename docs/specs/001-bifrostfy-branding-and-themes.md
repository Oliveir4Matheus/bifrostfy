# 001 — Bifrostfy Android branding and MobiusBot themes

Status: Done (deep-link scheme updated later by spec 002).

Repository: `Oliveir4Matheus/ntfy-android` (fork of `binwiederhier/ntfy-android`)
Branch: `bifrostfy-android`

## Goal

Bring the Bifrostfy identity and the MobiusBot skin system to the native Android app,
matching the web fork without breaking existing installs, data, or menu identifiers.

## Scope

### Name and copy

- Change the display name (`app_name`) to `bifrostfy`.
- Replace user-visible `ntfy` brand references in localized string values with
  `bifrostfy`, preserving URLs (`ntfy.sh`, docs links), the `ntfy://` deep-link scheme,
  package identifiers (`io.heckel.ntfy`), preference/backup keys, and internal names.
- Keep `applicationId` / package names unchanged so upgrades, databases, backup
  restores, and notification channels continue to work. The deep-link scheme was later
  changed from `ntfy://` to `bifrostfy://` by spec 002.

### Bifrost logo and icons

- Use the Bifrost rune mark (`bifrost-norse.svg`) in monochrome black/white variants.
- Replace launcher assets:
  - adaptive icon background `#070707`, foreground/white Bifrost mark, monochrome Bifrost mark;
  - legacy mipmap PNGs and Play Store icon (dark tile + white mark);
  - notification small icons use the white Bifrost silhouette.

### MobiusBot themes (11 skins)

Port the same skin tokens as the web fork from `mobiusbot/src/styles.css`:

| Skin | Mode | Parent theme |
| --- | --- | --- |
| Midnight | dark | Material3 Dark |
| Atelier | light | Material3 Light |
| Foundry | dark | Material3 Dark |
| Lagoon | light | Material3 Light |
| Graphite | dark | Material3 Dark |
| Linen | light | Material3 Light |
| Dusk | dark | Material3 Dark |
| Daylight | light | Material3 Light |
| Meadow | light | Material3 Light |
| Pop | light | Material3 Light |
| Halloween | dark | Material3 Dark |

- Generate explicit `<style>` resources per skin overriding Material3 color attributes
  (`colorPrimary`, surfaces, containers, outline, error, etc.) plus custom app attributes
  for the toolbar/panel, detail background, and chip colors.
- Add a `Theme` list preference in Settings → Appearance:
  - values: `system`, `midnight`, `atelier`, `foundry`, `lagoon`, `graphite`, `linen`,
    `dusk`, `daylight`, `meadow`, `pop`, `halloween`.
  - `system` resolves to Meadow in light mode and Midnight in dark mode.
  - Existing stored `DarkMode` preference values remain honoured when `ThemeSkin` is unset:
    light -> Meadow, dark -> Midnight, system -> follow OS.
- Apply the selected skin before every activity inflates (`MainActivity`, `DetailActivity`,
  `SettingsActivity`, `DetailSettingsActivity`, `ShareActivity`) through a shared
  `BifrostTheme`/`ThemeManager` helper; update night mode and recreate/restart on change.
- Keep dynamic colors as an existing opt-in setting; default colors come from the selected
  skin. Map app toolbar/panel to the skin panel color with hairline border and ink text,
  following the web/MobiusBot layout.
- Add pure theme-resolution tests for legacy dark-mode mapping and effective skin selection.

### Settings submenus

- Convert the flat Settings page into top-level submenu rows:
  Notifications, General, Appearance, Backup & restore, Advanced, About.
- Use nested `PreferenceScreen` entries with `PreferencesFragmentCompat` root keys and
  `OnPreferenceStartScreenCallback`, preserving existing preference keys, dialogs, and
  sub-fragments (Manage users, Custom headers, Certificates).
- Refactor SettingsFragment preference wiring so missing keys in one submenu do not abort
  initialization for later preferences.

### Platform notes

- The collapsible desktop sidebar from the web app has no Android equivalent (Android uses
  the top app bar / activity back stack); it is intentionally not ported.
- `app_base_url` must not default users to the official `ntfy.sh` service; use the local
  Bifrostfy example host placeholder where a default example is needed and keep configured
  servers/Default server explicit. (If the app needs a fallback URL, document it clearly.)

## Verification plan

- Validate all XML resources parse and Kotlin references match resource names.
- Run unit tests / Gradle build if Android SDK is available; otherwise document the missing
  SDK and validate statically (`xmllint`/Python XML parse, Kotlin/XML cross-check).
- Verify generated skin style attrs and icon dimensions.
- Do not commit, push, or publish without explicit authorization.


## Implementation summary

- App name is `bifrostfy` (`values/values.xml`) and 43 localized string files were updated
  from their upstream versions, preserving `ntfy.sh` documentation links, `ntfy://` deep
  links, package identifiers, and upstream attribution in the log-export description.
- `app_base_url` no longer points at the official `https://ntfy.sh`; it uses the
  `https://bifrostfy.example.com` placeholder so users configure their own server.
- Bifrost adaptive foreground/monochrome vectors and notification icons were added; launcher
  mipmaps (all densities), Play Store icon, and fastlane store icon/titles were regenerated.
- `values/themes_skins.xml` defines the 11 `AppTheme_<Skin>` styles from MobiusBot tokens;
  `values/attrs.xml` defines toolbar/detail/chip attributes; `values/themes.xml` defines
  light/dark base themes and the Meadow default; `values-night/themes.xml` only aliases the
  splash theme to Midnight.
- `BifrostTheme.kt` resolves stored `ThemeSkin` (or legacy `DarkMode`), applies the skin in
  every Activity before `enableEdgeToEdge()`, updates AppCompat night mode, provides the
  full-screen dialog factory, and restarts the app when the user changes the theme.
- `Repository` stores `ThemeSkin`; `Colors` and `Util.isDarkThemeOn` read themed attributes
  and effective skin state; layouts/color state use theme attributes instead of static
  colors.
- `SettingsActivity` implements nested Preferences submenus (`Notifications`, `General`,
  `Appearance`, `Backup & restore`, `Advanced`, `About`), registers
  `OnPreferenceStartScreenCallback`, and wires the new Theme list preference with all 11
  skins plus System default (Meadow light / Midnight dark).
- Added `app/src/test/java/io/heckel/ntfy/ui/BifrostThemeTest.kt` covering legacy mapping,
  explicit overrides, system resolution, and style uniqueness.

## Verification

- All Android resource XML files parsed successfully with `xmllint --noout` and Python
  `ElementTree`.
- Static cross-checks confirmed every `R.style.AppTheme_*` reference exists, all 11 skins
  have distinct style resources, and no old `Theme.App.FullScreenDialog` call sites remain.
- Kotlin delimiter/reference sanity checks passed for modified files.
- Android SDK 37.0 + build-tools 37.0.0 installed temporarily in `/tmp/android-sdk` and used
  to run `./gradlew :app:testFdroidDebugUnitTest --no-daemon`:
  - `BifrostThemeTest` (4 tests), `RepositoryTest` (3 tests), `PollerTest` (3 tests) passed;
  - `./gradlew :app:assembleFdroidDebug --no-daemon` succeeded;
  - `aapt dump badging` reports package `io.heckel.ntfy.debug` and application label
    `bifrostfy (debug)` (release uses `bifrostfy`);
  - APK artifact: `app/build/outputs/apk/fdroid/debug/app-fdroid-debug.apk` (ignored by git).

## Known follow-ups

- Regenerate fastlane store screenshots/descriptions on a release machine; titles and icon
  are updated, while localized long descriptions/changelogs still contain upstream copy.
- Native Android has no desktop collapsible sidebar; it uses the top app bar/back stack.
