# 009 — Account inside Settings and sidebar quick-action order

Status: Done.

## Goal

Move the Account screen into Settings as a submenu and simplify the sidebar so the Publish
notification and Subscribe to topic actions sit directly below All notifications.

## Scope

- Remove the standalone Account item from the sidebar (logged-in users access Account through
  Settings).
- Add an Account tab/section inside Settings, available when a session exists, rendering the
  existing Account content (Basics, Usage, Access tokens, Delete account) without its own
  outer page container.
- Keep `/account` as a compatibility URL that redirects to the Settings Account section so
  existing links, email verification redirects and profile-menu navigation keep working.
- Sidebar order:
  - All notifications;
  - Publish notification;
  - Subscribe to topic;
  - (when present) Subscribed topics list;
  - divider;
  - Settings;
  - Documentation.
- Preserve existing labels, icons, tab/tabpanel accessibility, dialogs, routes, and behavior.

## Implementation summary

- `Account.jsx` exports `AccountContent` (existing Basics, Usage, Access tokens and Delete
  cards without the page container); the legacy `Account` route component remains available.
- `Preferences.jsx` adds an Auth-gated Account tab at the end of the Settings submenu and
  renders `AccountContent` in the tab panel; `?section=account` opens it directly.
- `/account` redirects to `/settings?section=account`; profile-menu navigation also points
  to the Settings Account section while existing account links continue to work.
- Sidebar now renders All notifications, Publish notification, Subscribe to topic, the
  subscribed topics list when present, divider, Settings and Documentation; the standalone
  Account item was removed.

## Verification

- Web unit tests: 146 passed in 11 files; ESLint 0 errors (8 pre-existing warnings); Prettier
  check passed; production/PWA build passed.
- Rebuilt server binary and restarted the local instance (`/v1/health` healthy).
- Playwright against `http://127.0.0.1:2586` confirmed:
  - sidebar buttons are `All notifications`, `Publish notification`, `Subscribe to topic`,
    `Settings`, `Documentation` with no Account entry;
  - Settings tabs include `Account` and the Account cards render inside the tab panel;
  - `/account` resolves to `/settings?section=account`, shows the Account content, and the
    profile-menu account item selects the Account tab.
- Screenshot: `/tmp/bifrost-settings-account.png`. No commit/push/tag/release performed.
