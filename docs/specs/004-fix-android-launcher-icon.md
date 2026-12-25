# 004 — Fix Android launcher icon not updating

Status: Done.

## Problem

After installing release v1.26.1, the launcher can keep showing the old ntfy icon even though
the APK contains the Bifrost adaptive icon resources. The existing launcher resource IDs
(`mipmap/ic_launcher`, `mipmap/ic_launcher_round`) were reused from upstream, allowing
launcher/icon-cache reuse and stale round-icon behavior (`roundIcon` still pointed at
`@mipmap/ic_launcher` instead of the round resource).

## Scope

- Move the launcher resources to dedicated fork resource names:
  - `mipmap/bifrostfy_launcher` and `mipmap/bifrostfy_launcher_round`;
  - `drawable/bifrostfy_launcher_foreground` / `bifrostfy_launcher_monochrome`;
  - `color/bifrostfy_launcher_background`.
- Point manifest `android:icon` to `@mipmap/bifrostfy_launcher` and `android:roundIcon` to
  `@mipmap/bifrostfy_launcher_round`.
- Rename legacy-density launcher PNGs to `bifrostfy_launcher.png` so all launcher paths are
  new and no stale upstream `ic_launcher` resource remains.
- Bump release to versionCode 66 / versionName `1.26.2-bifrostfy`, add changelog 66, rebuild
  and sign the F-Droid release APK, push branch/tag, and publish a replacement release.
- Preserve package ID, backup keys and all non-icon behavior.

## Verification

- Built signed F-Droid release v1.26.2-bifrostfy (versionCode 66, versionName
  `1.26.2-bifrostfy`) with `Android_SDK=/tmp/android-sdk` and ignored `.signing/` keystore.
- `aapt dump badging`: package `io.heckel.ntfy`, label `bifrostfy`, versionCode `66`,
  versionName `1.26.2-bifrostfy`.
- APK resource table contains only new launcher resources
  (`mipmap/bifrostfy_launcher`, `mipmap/bifrostfy_launcher_round`,
  `drawable/bifrostfy_launcher_foreground`, `drawable/bifrostfy_launcher_monochrome`,
  `color/bifrostfy_launcher_background`); manifest `icon` resolves to the new launcher and
  `roundIcon` to the new round launcher.
- APK signature verified with the existing ignored key (SHA-256
  `3c6c273b80394230bb1f8f1203f37bd87f4de24a2f442452f83c3ed173ad7e2d`).
- Unit tests and `assembleFdroidRelease` passed.
- Published new release and binary to `Oliveir4Matheus/bifrostfy` on branch
  `bifrostfy-android`; asset `bifrostfy-1.26.2-bifrostfy-fdroid.apk` (SHA-256
  `eeaef24b2356c86ed27c1a92e245caa8ecd9e9c7643413316869b65a30a8495c`).
- To guarantee launcher refresh on an existing phone, update to v1.26.2; if the old icon
  remains cached by the launcher, uninstall the previous Bifrostfy/ntfy app first and
  reinstall.
