# 002 — Bifrostfy command-facing deep links

Status: Done.

## Context

The Bifrostfy Android fork already renamed the visible app identity to `bifrostfy` while
preserving `applicationId`, package names, database/backup keys, and notification
contracts. This change aligns the remaining user-facing command/link surface with the
requested `bifrostfy` naming.

## Scope

- Replace the `ntfy://` topic deep-link scheme with `bifrostfy://` in
  `AndroidManifest.xml`.
- Update source comments that describe the deep-link scheme.
- Keep all internal identifiers unchanged:
  - `applicationId` / namespace `io.heckel.ntfy` (and debug suffix);
  - Room database schema, backup/restore keys, and SharedPreferences keys;
  - UnifiedPush and notification broadcast contracts;
  - `io.heckel.ntfy.SEND_MESSAGE` / `io.heckel.ntfy.MESSAGE_RECEIVED` package-qualified
    broadcast actions;
  - documentation/attribution URLs.
- Update the Android specification notes to record the intentional `ntfy://` retirement.

## Verification

- `xmllint --noout app/src/main/AndroidManifest.xml` passed.
- Manifest advertises `android:scheme="bifrostfy"`; source/manifest command handling no
  longer references `ntfy://` (historical fastlane changelogs are untouched).
- `./gradlew :app:testFdroidDebugUnitTest :app:assembleFdroidDebug --no-daemon` passed
  with the temporary SDK in `/tmp/android-sdk`.
