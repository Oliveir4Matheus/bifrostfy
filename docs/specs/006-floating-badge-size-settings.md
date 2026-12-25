# 006 — Floating badge size and visibility settings

Status: Done.

## Goal

Expose the floating overlay controls directly in Android Settings so the user can choose
whether the small floating icon appears and select its size.

## Scope

- Repository preference `OverlayBadgeEnabled` (existing, default `true`) controls whether
  the floating badge appears at all.
- Add `OverlayBadgeSizeDp` preference (default `30` dp) with presets:
  - 24 dp (very small)
  - 30 dp (small, default)
  - 38 dp (medium)
  - 46 dp (large)
- Settings → General:
  - clarify switch title/summary as floating icon visibility;
  - add a size `ListPreference` with localized entries and summary;
  - applying size updates any visible overlay immediately via
    `OverlayBadgeController.refresh`.
- Overlay controller scales the Bifrost bubble, inner padding, count chip and count text
  from the saved dp size; count remains `0` hidden, `1..99`, or `99+`.
- Preserve all existing overlay behavior (tap opens latest unread notification/badge drag,
  permission prompts, unread queries).

## Verification

- XML resources validated with `xmllint`; unit tests and
  `:app:assembleFdroidRelease` passed with `/tmp/android-sdk`.
- New `RepositoryTest` checks verify default size 30 dp, persistence, and clamping to 24–46
  dp; existing unread-count/latest-notification and badge-format tests pass.
- Signed release v1.27.1-bifrostfy (versionCode 68) verified with `aapt`/`apksigner`:
  package `io.heckel.ntfy`, label `bifrostfy`, `SYSTEM_ALERT_WINDOW` present, fork signing
  certificate valid.
- Release APK: `bifrostfy-1.27.1-bifrostfy-fdroid.apk` (SHA-256
  `e4cdd6daf5a5eb86563d78c76523151f901c0a17e3af8fefb97c846e1e5bb228`) published under
  `Oliveir4Matheus/bifrostfy`.
- On-device visual/touch verification of changing size and visibility remains unverified
  in this environment.
