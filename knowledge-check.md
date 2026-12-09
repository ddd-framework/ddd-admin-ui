# Knowledge check 0.16.0

Version: 0.16.0
Since: v0.15.3

## Changelog entries

- **Added: side menu override points** (`./shell`). `collapseShortcut` takes a combination with the platform's
  command key (`{ key: 'b', mod: true }`: ⌘B on Apple systems, Ctrl+B elsewhere; `shift`, `alt` optional), shown as
  key caps on the collapse row and in `aria-keyshortcuts`; `sidebarToggleClassName` / `sidebarToggleLabels`,
  `railTooltipClassName`, `railFlyoutHeadingClassName`, `railFlyoutHeadingSeparator` +
  `railFlyoutHeadingSeparatorClassName`, `navGroupCaretClassName` (`groupCaretClassName` on
  `ShellNavDisplayProvider`). Tests `src/shell/shellShortcut.test.ts`, `src/shell/navDisplayClasses.test.ts`,
  `test/consumer/fixtures/plain/shell-side-menu-render.mjs`, `browser-shell.mjs` — README › Shell and navigation
  ("Side menu override points"), SKILL.md (block table, shell gotchas).
- **Added: phone menu as a bottom sheet** (`./shell`). `mobileMenuSide="bottom"`, `mobileMenuHandleClassName`,
  `mobileMenuButton` (a node or `({ open, toggle, triggerProps }) => …`) rendered at the frame's root. Tests
  `src/shell/bottomSheetDrag.test.ts`, `browser-shell.mjs` (bottom section) — README › Shell and navigation ("Phone
  menu as a bottom sheet"), SKILL.md (block table, shell gotchas).
- **Added: three text keys** `Ctrl__keyboard`, `Shift__keyboard`, `Alt__keyboard` with hints in `i18n/hints.json`;
  `i18n-keys.json` regenerated.
- **Fixed: the focus returns to the menu button after the phone menu closes** (`returnFocusRef`, `ShellMenuButton`
  `ref`).
- **Fixed: no slide of the phone menu with reduced motion, `aria-modal` on its dialog** (found in this pass).

## New symbols

- Functions exported from `./shell`: `createShellShortcutHandler`, `useApplePlatform` (`useShellShortcut.ts`);
  `matchesShellShortcut`, `shellShortcutKeyCaps`, `shellShortcutAriaKeys`, `isApplePlatformName`,
  `detectApplePlatform` (`shellShortcut.ts`) — named in the CHANGELOG, README and SKILL.md.
- Types exported from `./shell`: `ShellShortcut`, `ShellShortcutCombination`, `ShellShortcutKeyEvent`,
  `ShellShortcutModifierLabels`, `ShellShortcutHandlerOptions`, `SidebarToggleLabels`, `ShellMobileMenuSide`,
  `ShellMobileMenuButton`, `ShellMenuButtonRenderProps`, `ShellMenuTriggerProps` — named in the CHANGELOG, README and
  SKILL.md.
- New props: `AppShell` `sidebarToggleClassName`, `sidebarToggleLabels`, `railTooltipClassName`,
  `railFlyoutHeadingClassName`, `railFlyoutHeadingSeparator`, `railFlyoutHeadingSeparatorClassName`,
  `navGroupCaretClassName`, `mobileMenuSide`, `mobileMenuHandleClassName`, `mobileMenuButton`; `collapseShortcut`
  widened to `ShellShortcut | null`; `ShellSidebar` `toggleClassName`, `toggleLabels`, `shortcut` widened;
  `ShellMobileMenu` `side`, `handleClassName`, `returnFocusRef`; `ShellMenuButton` `ref`; `ShellNavDisplayProvider`
  the five display options; `useShellShortcut` takes a `ShellShortcut`.
- Internal (not exported from the entry): `src/shell/navDisplayClasses.ts` (`navGroupCaretClassOf`,
  `railTooltipClassOf`, `railFlyoutHeadingClassOf`, …), `src/shell/bottomSheetDrag.ts` (`bottomSheetDragOffset`,
  `shouldCloseBottomSheetAfterDrag`).

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.15.3..HEAD` (AppShell, ShellSidebar, ShellNavRail,
ShellNavList, ShellNavDisplayProvider, ShellMobileMenu, shellShortcut, useShellShortcut, navDisplayClasses,
bottomSheetDrag, shell/index.ts, their tests, the consumer fixtures, i18n, CHANGELOG, README, SKILL.md) against the
skill `ddd-admin-ui-specialist` and README.md.

- Server HTML without the new props: the built `v0.15.3` and the current `dist` render `AppShell` (default, without a
  shortcut, with a single key, a menu button class and breadcrumbs) to the same HTML apart from the generated `useId`
  values (same length, identical once the ids are normalised). The CHANGELOG said "unchanged"; it now names the id
  difference, which only a byte-for-byte HTML snapshot of a host sees (no hydration effect: server and client run the
  same version).
- Mac detection: `useApplePlatform` is `useSyncExternalStore` with a server snapshot `false`, so hydration renders
  Ctrl and `Control+B` like the server and switches to ⌘ / `Meta+B` afterwards; the browser check reports no
  hydration warning.
- Bottom sheet: Radix `Dialog` (role `dialog`, labelled by the hidden title "Navigation", focus trap, Escape, scrim),
  focus back to the trigger (browser checks). Findings fixed before the tag: no `aria-modal` (Radix hides the rest
  of the page but sets none) — the menu's content now carries `aria-modal="true"`; the slide ran under
  `prefers-reduced-motion: reduce` (drawer and sheet) — now `animate-none` per state (a plain `motion-reduce:animate-none`
  loses against the more specific `data-[state=open]:animate-in`); both covered by a new section of
  `browser-shell.mjs`.
- Finding fixed before the tag: the physical-key fallback of `matchesShellShortcut` (`event.code`) matched any key on
  the B position, so Ctrl+X on Dvorak (physical B types X) collapsed the sidebar and swallowed Cut. The fallback now
  applies only when the layout typed no Latin letter or digit (⌥ on Apple systems, Cyrillic); tests in
  `shellShortcut.test.ts`, README and CHANGELOG reworded.
- Text keys: `Ctrl__keyboard`, `Shift__keyboard`, `Alt__keyboard` have hints; `build-i18n-manifest --check` reports 0
  keys without a hint.
- Skills new or updated, their `description` triggers: SKILL.md gains two block-table rows (side menu override points,
  bottom-sheet phone menu) and shell gotchas (server Ctrl then ⌘, `mobileMenuButton` at the frame's root, spread
  `triggerProps`). The description names "the shell" and sits at the length limit; no new trigger.
- References and READMEs updated: README › Shell and navigation (side menu override points, phone menu as a bottom
  sheet), CHANGELOG under `## Unreleased`. They agree with the code (defaults `'start'`, separator `true`, labels
  "Collapse sidebar" / "Expand sidebar", 85 % height, close at a third of the height capped at 96 px).
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): none renamed or
  removed; `collapseShortcut`, `ShellSidebar shortcut` and `useShellShortcut` widen from `string` to `ShellShortcut`
  (every string still fits). The `ShellMobileMenu` doc comment no longer promises focus return without
  `returnFocusRef`. Pre-existing and left as is: other package sheets and dialogs still slide under reduced motion and
  carry no `aria-modal` (not part of this change).
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Can the admin sidebar collapse with ⌘B instead of `[`, and show the shortcut on the button?" →
    `ddd-admin-ui-specialist` (block table "restyle the side menu"; README › Side menu override points:
    `collapseShortcut={{ key: 'b', mod: true }}`).
  - "Our design wants no line under the rail flyout headings and a different caret colour in the sidebar." →
    `ddd-admin-ui-specialist` (`railFlyoutHeadingSeparator={false}`, `navGroupCaretClassName`).
  - "On phones the admin menu should come up from the bottom, opened from our own bottom tab bar." →
    `ddd-admin-ui-specialist` (`mobileMenuSide="bottom"`, `mobileMenuButton` with `triggerProps`).
  - "After closing the phone menu the focus lands on the page body — how do we get it back on our button?" →
    `ddd-admin-ui-specialist` (shell gotchas: spread `triggerProps`; `returnFocusRef` on a standalone
    `ShellMobileMenu`).
