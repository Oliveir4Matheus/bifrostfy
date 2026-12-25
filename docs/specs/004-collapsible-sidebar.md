# 004 — Collapsible desktop sidebar (MimirBot rail pattern)

Status: Done.

## Goal

Make the desktop left sidebar collapsible to an icon rail inspired by MimirBot's rail,
without changing the mobile drawer behavior.

## Requirements

- Expanded width: 280px (current behavior). Collapsed width: 72px.
- Collapse/expand control on the desktop sidebar's right edge, centered vertically, shaped
  like MimirBot's rail handle (14×72px tab with rounded right corners and chevron).
  - Chevron points left while expanded, right while collapsed.
  - Accessible `button` with translated expand/collapse label, `title`, and
    `aria-expanded`; keyboard focus ring visible.
- Collapsed state shows icon-only navigation items with tooltips placed to the right.
  - Existing icons, selected state, unread badges, connection progress, and actions remain.
  - Section subheaders, subscription action menu, legal links, and upgrade banner are hidden
    in the rail; expand the sidebar to manage/see them.
  - Active sidebar alerts collapse into one warning icon button; clicking it expands the
    sidebar.
- Mobile (`xs` / temporary drawer) always opens in expanded form.
- Persist collapsed/expanded choice in `localStorage` under
  `bifrostfy-sidebar-collapsed`; default is expanded.
- Layout (main content and fixed message bar) resizes smoothly with the sidebar; respect the
  chosen width in App/ActionBar/Messaging calculations.
- Keep existing navigation behavior, routes, dialogs, and translations intact.
- Add new English strings for expand/collapse (Portuguese translations included; other
  locales fall back to English).

## Design alignment

- Use the MobiusBot rail/panel tokens already mapped in `theme.js`:
  - rail background = `theme.palette.bifrost.panel`;
  - selected icon item = `action.selected` (`raisedHover`), hover = `action.hover` (`raised`);
  - border/hairline and focus colors from tokens;
  - handle uses hairline border, subtle shadow, and an accent-tinted state when collapsed.
- Rail items use 44px square hit targets with rounded corners and centered icons, matching
  MimirBot's rail rhythm while remaining consistent with the current Bifrostfy themes.

## Implementation

- `App.jsx` owns `sidebarCollapsed` state, persists `bifrostfy-sidebar-collapsed` in
  `localStorage`, and feeds the dynamic width to the main pane and fixed message bar.
- `Navigation.jsx` exports `width` (280) and `collapsedWidth` (72):
  - permanent desktop Drawer animates between both widths with the same 220ms transition;
  - fixed edge handle follows the current width, shows a chevron and translated
    expand/collapse label/title/`aria-expanded`;
  - desktop rail renders icon-only `NavButton` items and subscription items with right-side
    tooltips, selected states, unread badges, and connect progress;
  - full alerts collapse into a single warning icon that expands the rail when clicked;
  - subheaders, subscription menus, legal links, and upgrade banner are hidden while
    collapsed;
  - mobile temporary Drawer always renders the expanded `NavList`.
- Added `nav_sidebar_collapse` / `nav_sidebar_expand` strings (English, Portuguese, and
  Brazilian Portuguese).
- Added e2e coverage in `navigation.spec.js` for rail collapse, reload persistence, and the
  mobile drawer staying expanded.

## Verification

- Prettier, web unit tests (146 passed), lint (0 errors, 8 pre-existing warnings), and
  production/PWA build passed; Go server/cmd tests passed.
- Browser check (logged-in local instance, Playwright):
  - expanded nav = 280px, main = 1000px at 1280px viewport;
  - collapsed nav = 72px, main grows to 1208px;
  - handle labels switch between Collapse sidebar / Expand sidebar;
  - hovering the collapsed Settings icon shows the Settings tooltip;
  - collapsed state persists across reload via `bifrostfy-sidebar-collapsed=1`;
  - collapsed Settings icon still navigates and opens the Settings submenus;
  - 390px mobile viewport hides the desktop handle and opens the full temporary drawer;
  - no page errors.
