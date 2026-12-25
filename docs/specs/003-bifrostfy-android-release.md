# 003 — Bifrostfy Android release preparation

Status: Done.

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

- `./gradlew :app:testFdroidDebugUnitTest :app:assembleFdroidRelease --no-daemon`
  passed with the temporary SDK in `/tmp/android-sdk`.
- APK badging: package `io.heckel.ntfy`, versionCode `65`, versionName
  `1.26.1-bifrostfy`, label `bifrostfy`; manifest scheme is `bifrostfy`.
- APK signed with the local ignored `.signing/bifrostfy-release.jks` (V2 signature
  verified); certificate SHA-256 `3c6c273b80394230bb1f8f1203f37bd87f4de24a2f442452f83c3ed173ad7e2d`.
- Android source lives as the separate branch `bifrostfy-android` inside the
  `Oliveir4Matheus/bifrostfy` repository (pushed alongside the PC branch `bifrost`);
  tag `v1.26.1-bifrostfy` and the GitHub release live in that same repository:
  https://github.com/Oliveir4Matheus/bifrostfy/releases/tag/v1.26.1-bifrostfy
  with `bifrostfy-1.26.1-bifrostfy-fdroid.apk` (sha256
  `4929bdd7a23de0e1fab0a90ebad3068d5cb960c3499d6258b13d6833714cd1fe`).
- Keystore and password remain local under ignored `.signing/`; never committed.
