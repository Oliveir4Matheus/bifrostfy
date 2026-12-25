# 004 — Fix Android launcher icon not updating

Status: In progress.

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

- Verify resource names in built APK via `aapt dump badging/resources` and confirm manifest
  icon/roundIcon point to the new resources.
- Verify adaptive XML references the new color/foreground/monochrome resources and that the
  legacy PNGs are the Bifrost mark.
- Run unit tests, assemble signed F-Droid release, verify signature and badging, publish
  release, and confirm asset URL/hash.
