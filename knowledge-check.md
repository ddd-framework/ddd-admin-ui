# Knowledge check 0.17.0

Version: 0.17.0
Since: v0.16.1

## Changelog entries

- **The adaptive menu shell** (`./shell`). All optional; a host that sets none renders as before (the server HTML of the shell gains only the row marks `data-nav-row`, `data-nav-depth`, `data-nav-group-toggle` and `data-nav-child-list`, and `--ddd-content-inset-left` is published on `<body>`). - `navLayout="adaptive"` (`ShellNavLayout`): desktop from 1025 px (the column or the rail, remembered), tablet from 768 to 1024 px (the rail always; its control and the shortcut open the whole menu as a panel over the page, the focus returns to the rail's control), phone up to 767 px (no sidebar); no menu button from 768 px. Breakpoints `SHELL_PHONE_QUERY`, `SHELL_TABLET_QUERY`, `SHELL_TABLET_UP_QUERY`, `SHELL_ADAPTIVE_DESKTOP_QUERY`, `useShellMediaQuery`; `ShellSidebar` `layout`, `rail`, `toggleControls`, `ref`. - `collapseShortcut` takes a list (`ShellShortcuts`, `shellShortcutList`): each works, the first is shown, `aria-keyshortcuts` names all. The adaptive layout defaults to `ADAPTIVE_SHELL_SHORTCUTS` (`[` and ⌘B / Ctrl+B). - `defaultSidebarCollapsed`: the state while the browser has stored no choice (`useSidebarCollapsed` `defaultCollapsed`). - `navDepth`: the menus draw that many levels (`limitNavigationDepth`, `menuActiveOf`, `ShellMenuActive`); a deeper page keeps its drawn entry current with `aria-current="true"`; exactly one visible row is filled (a group closed by hand holding the current page). - `navArrowKeys` (default on with the adaptive layout): ↓ ↑ Home End, → opens or enters a group, ← closes or leaves it (`moveShellNavFocus`, `shellNavKeyAction`; `arrowKeys` / `oneFilledRow` on `ShellNavDisplayProvider`). - `look="design-language"` (`ShellLook`): the design language's role defaults on the shell's root and `<body>` (cards, rows, active row, counters, guide line, page ground `--page-ground`). — `ddd-admin-ui-specialist` › SKILL.md (task table rows "the adaptive menu shell" / "the phone's bottom bar", Rules); README › Shell and navigation › Adaptive layout, Collapse default, Two-level menu, Arrow keys, Design-language look.
- **The phone's bottom bar and menu sheet** (`./shell`): `bottomBar` draws a fixed, click-through bar below 768 px with a "Menu" pill at the bottom right (`ShellBottomBar`, `ShellMenuPill`; count slot `bottomBarMenuCount` / `bottomBarMenuCountLabel`, `bottomBarMenuLabel`, `bottomBarClassName`, `menuPillClassName`); the menu opens as a bottom sheet. `mobileMenuLevels` shows it one level at a time with the host's own levels (`mobileMenuHostLevels`, `ShellMenuSheetLevels`, `ShellMenuSheetHostLevel`, `ShellMenuSheetLevelControls`, `ShellMenuSheetLevel`, `shellMenuSheetStartLevel`; `levels` / `hostLevels` on `ShellMobileMenu`). — `ddd-admin-ui-specialist` › SKILL.md (task table rows "the adaptive menu shell" / "the phone's bottom bar", Rules); README › Shell and navigation › Phone bottom bar and menu sheet.
- **The bottom bar contract**, public and exported from `./shell` (README › Bottom bar contract): `body[data-ddd-bottom-bar]` `rest` | `composer` | `other` (`BOTTOM_BAR_ATTRIBUTE`, `BOTTOM_BAR_STATES`, `BottomBarState`), the properties `--ddd-bottom-bar-menu-width`, `--ddd-content-inset-left`, `--ddd-keyboard-inset`, `--ddd-bottom-bar-lift`, `--ddd-composer-band-height` (`BOTTOM_BAR_CSS_VARIABLES`; written by the composer, kept free at the end of the content frame in every layout), `other` also while the menu sheet is open, the hiding class `agent-modal-open` (`BOTTOM_BAR_HIDING_BODY_CLASS`), and `setBottomBarComposerFocused` (with `isBottomBarComposerFocused`, `BOTTOM_BAR_COMPOSER_FOCUS_EVENT`) for a composer band such as the one of `@mgamadeus/ddd-agents`. — `ddd-admin-ui-specialist` › SKILL.md (task table rows "the adaptive menu shell" / "the phone's bottom bar", Rules); README › Shell and navigation › Bottom bar contract (table aligned with the web README of `@mgamadeus/ddd-agents` by this pass), › Host adoption of the adaptive shell.
- New texts: `Menu` (context `menu-button`), `Back` (context `menu-sheet`), `Overview` (context `menu-sheet`) and `{count, plural, one {# item waiting} other {# items waiting}}`. Host steps: re-run the text export (until translated they show in English). — README › Shell and navigation › Phone bottom bar and menu sheet (`Menu`), Host adoption (text export); `i18n-keys.json`, `i18n/hints.json`.
- `tokens.json`: the optional properties `--page-ground`, `--ddd-bottom-bar-lift`, `--ddd-keyboard-inset`, `--ddd-bottom-bar-menu-width`, `--ddd-content-inset-left`, `--ddd-composer-band-height` and the data attributes the new CSS reads. — `tokens.json` (the entries themselves); README › Bottom bar contract (`--ddd-composer-band-height` added to the entry by this pass).
- Host steps: README › Shell and navigation › Host adoption of the adaptive shell (options, the composer band of `@mgamadeus/ddd-agents`, texts; no peer range changes). — README › Shell and navigation › Two-level menu (`aria-current="true"`).
- `ShellNavLink` takes `aria-current="true"` as well (a sub-page of the entry); `PageLinkProps` is unchanged, the value reaches the host's link as a plain prop. — README › Shell and navigation › Host adoption of the adaptive shell; `ddd-admin-ui-specialist` › SKILL.md task table (bottom-bar row).

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `ADAPTIVE_SHELL_SHORTCUTS` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `BOTTOM_BAR_ATTRIBUTE` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `BOTTOM_BAR_COMPOSER_FOCUS_EVENT` | src/shell/index.ts | README.md |
| `BOTTOM_BAR_CSS_VARIABLES` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `BOTTOM_BAR_HIDING_BODY_CLASS` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `BOTTOM_BAR_STATES` | src/shell/index.ts | README.md |
| `BottomBarState` | src/shell/index.ts | README.md |
| `SHELL_ADAPTIVE_DESKTOP_QUERY` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `SHELL_PHONE_QUERY` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `SHELL_TABLET_QUERY` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `SHELL_TABLET_UP_QUERY` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `ShellBottomBar` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `ShellBottomBarProps` | src/shell/index.ts | README.md |
| `ShellLook` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `ShellMenuActive` | src/shell/index.ts | README.md |
| `ShellMenuPill` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `ShellMenuPillProps` | src/shell/index.ts | README.md |
| `ShellMenuSheetHostLevel` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `ShellMenuSheetLevel` | src/shell/index.ts | README.md |
| `ShellMenuSheetLevelControls` | src/shell/index.ts | README.md |
| `ShellMenuSheetLevels` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `ShellMenuSheetLevelsProps` | src/shell/index.ts | README.md |
| `ShellNavKeyAction` | src/shell/index.ts | README.md |
| `ShellNavKeyRow` | src/shell/index.ts | README.md |
| `ShellNavLayout` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `ShellShortcuts` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `isBottomBarComposerFocused` | src/shell/index.ts | README.md |
| `limitNavigationDepth` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `menuActiveOf` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `moveShellNavFocus` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `setBottomBarComposerFocused` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `shellMenuSheetStartLevel` | src/shell/index.ts | README.md |
| `shellNavKeyAction` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `shellShortcutList` | src/shell/index.ts | README.md |
| `useShellMediaQuery` | src/shell/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |

## Knowledge pass (a fresh session, not the one that built the change)

- Skills new or updated, their `description` triggers: no new skill. `ddd-admin-ui-specialist` description rewritten by
  this pass (1018 characters, no `#`): the shell now names the adaptive desktop/tablet/phone menu, two levels, the phone
  bottom bar, menu sheet and bottom bar contract; new triggers "a phone menu button next to the agent input", "the
  sidebar collapse remembered or ⌘B". Shortened to fit: the `./files` list (no ZIP, area head, compact list, menus,
  columns, filters, paste/folder upload, file origin, viewer head) and the trigger "delete an old version"; the task
  table still routes all of them.
- References and READMEs updated: README › Shell and navigation (Adaptive layout, Collapse default, Two-level menu,
  Arrow keys, Design-language look, Phone bottom bar and menu sheet, Bottom bar contract: feature commits); this pass
  adds "Host adoption of the adaptive shell", two rows of the contract table (`BOTTOM_BAR_COMPOSER_FOCUS_EVENT` with
  its value `ddd-bottom-bar-composer-focus`, `--layer-chrome` with its default 30), the writer of `agent-modal-open`
  (the host's agent window: neither package sets it), the composer's half (`composer` ↔ `rest` by the helper or by
  the agents composer itself, never over `other`); CHANGELOG: `--ddd-composer-band-height` in the `tokens.json` entry
  and a host-steps line.
- Checked in the code: breakpoints (`(width < 768px)`, `(768px <= width < 1025px)`, `(width >= 1025px)`,
  `(width >= 768px)`), `ADAPTIVE_SHELL_SHORTCUTS` = `['[', { key: 'b', mod: true }]` only when `collapseShortcut` is
  unset, `navArrowKeys ?? adaptive`, `mobileMenuSide` defaults to `bottom` with `bottomBar`, the contract literals in
  `bottomBarContract.ts` (pinned by `bottomBarContract.test.ts`), the 120 px keyboard threshold, the content frame's
  `padding-bottom` by `--ddd-composer-band-height` in every layout, the four new text keys with hints. No peer range
  change (`package.json` diff: only the render test script).
- Contract tables compared literally with `@mgamadeus/ddd-agents` web README › "The bottom-bar contract with a host
  shell": attribute and states, the five properties, `agent-modal-open`, the event and `--layer-chrome` carry identical
  names and values on both sides. Mismatches found and fixed: the agents table said the shell writes
  `--ddd-bottom-bar-lift` (the host does; fixed there); this table had no row for the event and `--layer-chrome` and
  named "the agent's modal window" as writer of `agent-modal-open`; SKILL.md said a composer never writes the attribute
  itself, which the agents composer does (`composer` ↔ `rest`).
- `ddd-standards`: no own token, secret, setting or foreign-input sink in the diff.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): the SKILL.md rule
  "a composer reports its focus only through `setBottomBarComposerFocused`" (contradicted the agents composer); nothing
  renamed or removed.
- Public repository: the diff names no application, person or local path.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "On tablets the sidebar should be a rail and the whole menu open over the page; on desktop the collapse must be
    remembered and default to open" → `ddd-admin-ui-specialist` (README › Adaptive layout, Collapse default).
  - "⌘B should collapse our sidebar besides `[`" → `ddd-admin-ui-specialist` (`collapseShortcut` list,
    `ADAPTIVE_SHELL_SHORTCUTS`).
  - "Our menu has three levels but should draw two, and the current sub-page's entry must stay highlighted" →
    `ddd-admin-ui-specialist` (README › Two-level menu, `navDepth`).
  - "On phones we want a Menu button bottom right with an unread count, opening the menu level by level with our
    project list" → `ddd-admin-ui-specialist` (README › Phone bottom bar and menu sheet).
  - "The phone menu button next to the agent input overlaps it / the last row hides behind the agent bar" →
    `ddd-admin-ui-specialist` (README › Bottom bar contract) and, from the composer side,
    `ddd-module-agents-widgets-specialist` (chat-window-parts › The agent composer bar).
