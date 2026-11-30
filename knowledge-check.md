# Knowledge check 0.12.0

Version: 0.12.0
Since: v0.11.0

## Changelog entries

- **Controls: one look, chosen by the context** (`components.css`, `theme.css`, `tokens.json`, `./primitives`,
  `./list`, `./glass`, `./page`) — STANDARDS.md § 10 › Controls (glass on the page ground, flat in `.surface`,
  overlays and `.glass-bar`, `data-control-surface="flat"` / `"glass"`, the `control-*` utilities); SKILL.md row "one
  control look" and › Rules that fail silently, "Controls take their look from the container"; README.md › Host setup
  step 1 (cascade: the control contexts in `@layer components`) and step 2 (the control roles are optional)
- **Heights S / M / L and the hairline** — STANDARDS.md § 10 › Controls ("Shapes", "Hairline"); SKILL.md row "one
  control look" (`--control-height-sm` / `--control-height` / `--control-height-lg`, `--control-hairline`); README.md
  step 2 (shape defaults)
- **Table header on a flowing list page** (`./list`) — SKILL.md › Rules that fail silently, "Page scroll by default"
  (`stickyHeader` defaults to `page`); STANDARDS.md § 10 › Page scroll
- **Extra views on the page ground** (`./list`) — SKILL.md › Rules that fail silently (`extraViewOnGround`);
  STANDARDS.md § 10 › Page scroll
- **Buttons** (`./primitives`) — SKILL.md row "one control look" (`secondary` alias `outline`, `cta`, `danger`,
  `danger-solid`); STANDARDS.md § 10 › Controls ("Roles") and Design-language roles
- **Fields** (`./primitives`, `./list`, `./markdown`, `./files`) — SKILL.md row "one control look" (`FIELD_SURFACE_CLASS`,
  `FIELD_MULTILINE_RADIUS_CLASS`, `FIELD_OPEN_CLASS`, `FIELD_SIZE_CLASS`); STANDARDS.md § 10 › Controls ("Focus",
  "Shapes")
- **Toolbar** (`./list`) — STANDARDS.md § 10 › Controls ("Roles": the open Filters toggle is the selected state, the
  one counter; "Shapes": `--control-bar-height`); CHANGELOG names the deprecated `inverted` / `badgeInvertWhenOpen`
- **One chip, one counter, one active state** — STANDARDS.md § 10 › Controls ("Roles"); SKILL.md row "one control
  look" (`counter`, `control-selected`) and › Rules that fail silently (what changed for every host)
- **Check controls** (`./primitives`) — SKILL.md row "one control look" (`RadioGroup` + `RadioGroupItem`,
  `control-check*`); STANDARDS.md § 10 › Controls ("Roles", "Use the blocks"); README.md entries table (`./primitives`)
- **Shapes** (`./list`, `./page`, `./primitives`) — STANDARDS.md § 10 › Controls ("Shapes"); `--dialog-radius` in
  tokens.json
- **Pages flow in the page scroll** (`./page`, `./files`, `./list`) — SKILL.md row "a full-height tool page"
  (`PageFrame fill`, `EntityListPage` / `FileManager` `fill`, `EntityListCard pageScroll`) and › Rules that fail
  silently, "Page scroll by default" (`data-page-fill`); STANDARDS.md § 10 › Page scroll; README.md entries table
  (`./page`)

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `RadioGroup` | src/primitives/radio-group.tsx (via src/primitives/index.ts) | .claude/skills/ddd-admin-ui-specialist/SKILL.md, README.md, STANDARDS.md |
| `RadioGroupItem` | src/primitives/radio-group.tsx (via src/primitives/index.ts) | .claude/skills/ddd-admin-ui-specialist/SKILL.md, README.md |
| `FIELD_MULTILINE_RADIUS_CLASS` | src/primitives/fieldSurface.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FIELD_OPEN_CLASS` | src/primitives/fieldSurface.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FIELD_SIZE_CLASS` | src/primitives/fieldSurface.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| prop `fill` (`PageFrame`, `EntityListPage`, `FileManager`) | src/page/PageFrame.tsx, src/page/EntityListPage.tsx, src/files/FileManager.tsx | .claude/skills/ddd-admin-ui-specialist/SKILL.md, STANDARDS.md, README.md |
| prop `pageScroll` (`EntityListCard`) | src/list/EntityListCard.tsx | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| prop `extraViewOnGround` (`EntityListBody`) | src/list/EntityListBody.tsx | .claude/skills/ddd-admin-ui-specialist/SKILL.md, STANDARDS.md |

`ListPageScrollContext` / `useListPageScroll` (src/list/listPageScroll.ts) are internal: not exported from any entry.

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.11.0..HEAD` (src/, theme.css, components.css,
tokens.json, the new render fixture, CHANGELOG, STANDARDS, README, the skill) against the skill
`ddd-admin-ui-specialist`, README.md and STANDARDS.md.

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated (no new skill). The
  description gained "design-language and control roles (eyebrow, hero, buttons, glass vs flat)" and "PageFrame fill"
  (1,019 characters, no `#`).
- References and READMEs updated:
  - SKILL.md row "one control look": `secondary` named with its alias `outline`, `danger-solid` added, `RadioGroupItem`
    added beside `RadioGroup`; the host-specific colour word ("yellow") replaced by the role (the action fill).
  - SKILL.md row "a full-height tool page": `EntityListCard pageScroll` (was not named anywhere).
  - README.md entries table `./primitives`: `RadioGroup` / `RadioGroupItem` and the field classes.
  - README.md host setup step 1: the cascade paragraph named six unlayered list-card rules including "the toolbar's
    filter controls"; that rule is gone (the toolbar is a control context in `@layer components` now) — four rules.
  - README.md host setup step 2: the S / M / L heights and `--control-bar-height` among the shape defaults.
  - STANDARDS.md § 3 page toolbar order and § 10 design-language buttons: `secondary` (alias `outline`).
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here):
  - SKILL.md and README.md said that with the control roles unset "a host sees nothing change"; wrong — chips,
    quick-filter pills, the selected state, the counter, `Tag` and the check controls changed for every host (as the
    CHANGELOG says). Both now name what stays and what changed.
  - CHANGELOG called `FilterSelect` and the filter `Combobox` "M"; they take `--control-bar-height` through
    `FILTER_CONTROL_CLASS` (M is `--control-height`). Reworded. "the yellow tint with a yellow edge" → "the primary
    tint with a primary edge".
  - `src/primitives/button.tsx` comment "Never yellow" → "Never the CTA fill".
  - No statement "the page itself never scrolls" is left in the docs; the skill's list page recipe has no frame
    assumption; the old heights (`h-8` / `h-9`) are named nowhere in the docs. No symbol was renamed or removed
    (`inverted`, `badgeInvertWhenOpen` stay, deprecated and ignored). No other package links to these sections.
  - Diff scanned for application names, people, board ids and local paths in code comments and tests: none.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Our chat page should fill the window with the messages scrolling inside, but list pages should scroll normally —
    how?" → `ddd-admin-ui-specialist` (description "PageFrame fill"; row "a full-height tool page"; Rules "Page scroll
    by default").
  - "Buttons inside a card cast a shadow and look odd; how do I make controls flat in my own panel, and which variant
    is a normal second action?" → `ddd-admin-ui-specialist` (description "control roles … glass vs flat"; Rules
    "Controls take their look from the container": `data-control-surface="flat"`; row "one control look":
    `secondary`).
