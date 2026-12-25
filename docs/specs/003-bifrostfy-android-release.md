# 003 — Bifrostfy Android release preparation

Status: In progress.

## Goal

Prepare and publish the Bifrostfy Android fork release with the branded app, themes,
settings submenus and `bifrostfy://` deep links on branch `bifrostfy-android`.

## Scope

- Bump the Android version for the fork release (`versionCode` 65,
  `versionName` `1.26.1-bifrostfy`).
- Update the fork README with the Bifrostfy GitHub releases page and signing fingerprint.
- Add the release changelog entry.
- Generate a release signing keystore in ignored `.signing/` and sign the F-Droid release
  APK; never commit the keystore or passwords.
- Build and verify the signed F-Droid release APK, commit and push
  `bifrostfy-android`, tag the release, and publish the APK via GitHub Releases.
- Preserve package ID, database, backup, preference keys, UnifiedPush and broadcast
  contracts; Play flavor is not published because Firebase config/signing for Play is not
  present in this fork.

## Verification

- Run Android unit tests and assemble the F-Droid release APK with the temporary SDK.
- Verify APK badging (label `bifrostfy`, package `io.heckel.ntfy`, version) and signature.
- Verify manifest deep-link scheme is `bifrostfy`.
- Confirm branch, tag and GitHub release assets with `git ls-remote` and `gh release view`.
