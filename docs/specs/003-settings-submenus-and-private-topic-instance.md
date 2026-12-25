# 003 — Settings submenus and private-topic-ready local instance

Status: Done.

## Goal

1. Replace the single long Settings page with a submenu navigation that shows one settings
   section at a time.
2. Start the local Bifrostfy instance with authentication, login, and topic reservations
   enabled so private topic creation is available.

## Settings submenu requirements

- Sections:
  - Notifications (`prefs_notifications_title`)
  - Reserved topics (`prefs_reservations_title`, shown only when reservations are enabled,
    the user is logged in, and the account is available)
  - Manage users (`prefs_users_title`)
  - Appearance (`prefs_appearance_title`)
- Submenu navigation must be accessible (`tablist` / `tab` / `tabpanel` semantics) and
  responsive: vertical navigation on desktop, scrollable horizontal tabs on narrow screens.
- Only the selected section is rendered. Existing preference controls, dialogs, and save
  behavior remain unchanged.
- Default section: Notifications.
- Keep all existing translation keys and reuse section titles; no new strings are required
  unless missing.

## Local instance requirements

- Keep existing cache/attachments under `~/.local/share/ntfy-bifrost/`.
- Restart the local server on `127.0.0.1:2586` with:
  - `auth-file` in the local data directory;
  - `auth-default-access: deny-all`;
  - `enable-login: true`;
  - `require-login: true`;
  - `enable-reservations: true`;
  - `enable-signup: false` (private instance).
- Create an admin user `matheus` with a generated password stored only in a local file with
  `0600` permissions; never commit or log the secret.
- The logged-in admin can open Subscribe to topic and see the Reserve topic switch; reserving
  a topic exposes the everyone-permission selector (default private/deny-all).

## Implementation

- `web/src/components/Preferences.jsx` now wraps Settings in an accessible `Tabs` /
  `tabpanel` layout:
  - desktop: initially a 220px sticky vertical submenu card; layout later replaced by
    full-width horizontal submenu tabs inside the standard container in spec 008 to match
    the Account screen spacing/margins;
  - mobile: scrollable horizontal tabs above the selected panel;
  - sections: Notifications, Reserved topics (only when available), Manage users, Appearance;
  - default section: Notifications; existing section cards/components are reused unchanged.
- Updated e2e navigation expectations for the submenu tabs in `settings.spec.js`,
  `reservations.spec.js`, and `subscribe.spec.js`.
- Local instance `~/.local/share/ntfy-bifrost/server.yml` enables:
  `auth-file`, `auth-default-access: deny-all`, `enable-login`, `require-login`,
  `enable-reservations`; signup stays disabled. Cache/attachments and the local auth DB are
  preserved between restarts.
- Admin user `matheus` was provisioned; the owner manages its password locally. A local
  copy for convenience is kept in `~/.local/share/ntfy-bifrost/admin-password.txt` (mode
  `0600`) and is never committed or documented.

## Verification

- Web unit tests: 146 passed; lint: 0 errors (8 pre-existing hook warnings); Prettier and
  production/PWA build passed.
- Go tests for `server` and `cmd`: passed.
- Browser check with Playwright against `http://localhost:2586`:
  - anonymous `/settings` redirects to `/login`;
  - admin login works and reaches the app;
  - all four Settings submenu tabs switch the rendered heading;
  - logged-in admin sees an enabled `Reserve topic and configure access` switch in the
    Subscribe dialog with default access `Only I can publish and subscribe`;
  - reserving a synthetic topic creates a private reservation in Settings;
  - test reservation/subscription were removed afterwards; no page errors.
