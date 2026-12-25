# 005 — Floating overlay badge over other apps

Status: Done.

## Goal

Show a very small always-on Bifrostfy floating icon over other apps. When unread
notifications arrive, display the unread count next to the icon; tapping the badge opens the
app directly at the topic/notification with the latest unread message. The badge should stay
visible while the user uses other apps and be configurable/disableable in Settings.

## Android constraints

- `SYSTEM_ALERT_WINDOW` is a special permission; the user must grant "Display over other apps"
  in system settings. The app requests it via `Settings.ACTION_MANAGE_OVERLAY_PERMISSION`
  with the package URI and never assumes it is granted.
- Overlay window uses `WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY` with
  `FLAG_NOT_FOCUSABLE`; only the small badge area is touchable.
- A foreground service keeps the app process alive for the overlay. Reuse the existing
  `SubscriberService` foreground host so no second persistent notification is introduced.
- No notification popup/overlay replacement; existing system notifications stay unchanged.

## Scope

- Add `SYSTEM_ALERT_WINDOW` permission to `AndroidManifest.xml`.
- Add `OverlayBadgeController` (`io.heckel.ntfy.ui`):
  - inflates a compact horizontal badge: 30dp dark circular Bifrost mark + 18dp count chip;
  - count chip hidden at 0, shows `1..99` or `99+` when unread notifications exist;
  - draggable with touch slop; tap opens `DetailActivity` for the latest unread
    notification's subscription, or `MainActivity` when no unread notification remains;
  - checks `Settings.canDrawOverlays` and removes the window if revoked/disabled.
- Add `Repository` overlay preference (`OverlayBadgeEnabled`, default `true`) and DAO queries
  for unread count and latest unread notification.
- Add Settings → General switch with summary states (enabled, permission needed, disabled);
  toggling on prompts the system overlay permission screen. Add first-launch permission
  dialog in `MainActivity` once per process when permission is missing.
- Start/keep `SubscriberService` when overlay is enabled and permitted (even without instant
  subscriptions); observe subscription/unread changes and refresh badge; hide badge in
  `onDestroy`. Refresh from `NotificationDispatcher`, `MainActivity.onResume`,
  `DetailActivity.onPause`, and Settings changes.
- Preserve existing auth, databases, package ID, themes and notification behavior.
- Bump release version to versionCode 67 / versionName `1.27.0-bifrostfy`, build/sign
  F-Droid release, push branch/tag and publish APK in `Oliveir4Matheus/bifrostfy`.

## Verification

- Validated XML resources with `xmllint` and Kotlin compilation via
  `./gradlew :app:testFdroidDebugUnitTest :app:assembleFdroidRelease --no-daemon`
  (including new `RepositoryTest` unread/latest checks and `OverlayBadgeControllerTest`).
- Signed F-Droid release v1.27.0-bifrostfy (versionCode 67) built with ignored `.signing/`
  keystore; `aapt dump badging` confirms package `io.heckel.ntfy` and label `bifrostfy`;
  `aapt dump permissions` includes `android.permission.SYSTEM_ALERT_WINDOW`.
- APK signature verified with the fork's existing release certificate (SHA-256
  `3c6c273b80394230bb1f8f1203f37bd87f4de24a2f442452f83c3ed173ad7e2d`).
- Overlay drawing, touch/drag, tap-to-open and per-OEM permission behavior could not be
  exercised without an Android device/emulator; those remain for on-device verification.
- Published branch/tag and APK release in `Oliveir4Matheus/bifrostfy`: asset
  `bifrostfy-1.27.0-bifrostfy-fdroid.apk` (SHA-256
  `c477a5e28b770db108e180801d58c979e19b3836b1ce9c4dd19ead174457db45`).
