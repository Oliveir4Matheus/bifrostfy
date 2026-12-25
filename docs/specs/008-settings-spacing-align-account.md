# 008 — Align Settings spacing and card geometry with Account

Status: Done.

## Goal

Remove the extra horizontal space created by the Settings side-column layout so the Settings
screen uses the same page margins, card width and vertical rhythm as the Account screen, with
the settings submenu contained inside the Settings page flow.

## Scope

- Keep the Settings `Container(maxWidth="md")` outer margins the same as Account
  (`marginTop: 3`, `marginBottom: 3`).
- Replace the desktop left-side tabs card + right panel split with a full-width submenu card
  above the active section card, both inside a `Stack spacing={3}` matching Account's card
  spacing and width.
- Keep the existing four submenu tabs, tab/tabpanel semantics, default section, translation
  keys, dialogs and preference behavior unchanged.
- Keep the tab bar scrollable on narrow screens.
- No changes to themes, sidebar, notifications, or Android.

## Implementation summary

- `Preferences` now uses the same `Container maxWidth="md"` with `marginTop/MarginBottom: 3`
  and a `Stack spacing={3}` as `Account`.
- Submenu navigation moved from the separate desktop side column into a full-width tabs card
  at the top of the Settings flow; scrollable horizontal tabs remain for narrow screens.
- The active section remains in a full-width card below the tabs with no extra horizontal
  offset from a side column.

## Verification

- Web unit tests: 146 passed in 11 files; ESLint 0 errors (8 pre-existing warnings); Prettier
  check passed.
- Rebuilt the web app and embedded server binary and restarted the local instance.
- Playwright against `http://127.0.0.1:2586` confirmed Settings and Account containers match
  (`x=410`, `w=900`, `margin=24px 106px`) and all Settings cards align with Account cards
  (`x=434`, `w=852`); all four tabs switched panels without errors.
- Screenshot: `/tmp/bifrost-settings.png`. No commit/push/tag/release performed.
