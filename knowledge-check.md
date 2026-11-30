# Knowledge check 0.11.0

Version: 0.11.0
Since: v0.10.0

## Changelog entries

- **A card head for the file viewer** (`./files`). `FileViewer` takes `headerVariant: 'title'` — SKILL.md › Rules that fail silently, "File manager adapter identity" (`headerVariant`, `FileViewerHeaderVariant`, `menuActions`, `eyebrow`, `FileViewerHeadIconButton`, `fileViewerHeadLayoutOf`, `FileViewerHeadLayout`)
- **Design-language roles** (`theme.css`, `components.css`, `tokens.json`) — SKILL.md row "the website language on a host"; STANDARDS.md § 10 › Design-language roles
- **One shadowed layer** (`components.css`) — STANDARDS.md § 10 › Design-language roles ("never a shadowed box inside a shadowed box"); SKILL.md row "the website language on a host" (`--surface-edge`)
- **Navigation: the current entry as a pill with a mark** (`./shell`) — SKILL.md row "the website language on a host" (`nav-active*`); STANDARDS.md § 10
- **Eyebrow and page header look** (`./primitives`, `./page`) — SKILL.md row "tinted key figures, a start-page stage, an eyebrow over every title" (`Eyebrow`, `PageHeader variant="hero"`, `PageHeaderTone`, `DetailHeader align`, `PageHeaderLookProvider`, `PageHeaderLook`, `usePageHeaderLook`); README.md entries table (`./page`, `./primitives`)
- **Buttons** (`./primitives`) — SKILL.md row "button roles, a running action, …"; STANDARDS.md § 10
- **Badges** (`./primitives`, `./list`) — SKILL.md row "button roles, … brand vs status badges"; README.md entries table (`./primitives`)
- **MetricTile tones** (`./data`) — SKILL.md row "tinted key figures …" (`MetricTileTone`); README.md entries table (`./data`)
- **Chapter jump bar** (`./form`) — SKILL.md row "… numbered chapters of a long form" (`FormJumpBar variant="chapters"`)
- **EmptyState** (`./primitives`) — SKILL.md row "button roles, … an empty page"; README.md entries table (`./primitives`)
- **File viewer card head in the design language** (`./files`) — SKILL.md › Rules that fail silently (`headerVariant`, optional `eyebrow`, type tile)
- docs: the skill covers 0.9.2 and 0.10.0 — SKILL.md file rows; references/file-areas-navigator-search-origin.md

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `FileViewerHeadIconButton` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileViewerHeadLayout` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileViewerHeaderVariant` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `MetricTileTone` | src/data/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `PageHeaderLook` | src/page/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `PageHeaderLookProvider` | src/page/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `PageHeaderTone` | src/page/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileViewerHeadLayoutOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `usePageHeaderLook` | src/page/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.10.0..HEAD` (src/, theme.css, components.css,
tokens.json, CHANGELOG, STANDARDS, the skill) against the skill `ddd-admin-ui-specialist`, README.md and STANDARDS.md.

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated (no new skill). The
  description gained "design-language roles (eyebrow, hero header, tinted tiles, button variants, EmptyState)",
  "viewer card head" and the trigger "a host adopts its website look"; shortened elsewhere to stay within 1,024
  characters (1,017, no `#`).
- References and READMEs updated:
  - SKILL.md row "tinted key figures …": `MetricTileTone` and `PageHeaderTone` with their values and defaults, the hero
    actions under the description, `Eyebrow mark`, the blocks that pass `eyebrow` (`null` hides), `DetailHeader
    align="start"`, `usePageHeaderLook`, `PageHeaderLook`.
  - SKILL.md row "button roles …": `destructive` stays solid, what `loading` does, `Badge` `brand` / `neutral`
    (never a state), the `EmptyState` props, `FormJumpBar variant="chapters"` (was not named anywhere in the skill).
  - SKILL.md › Rules that fail silently, file viewer head: `FileViewerHeaderVariant`, `FileViewerHeadLayout`, the `title` head's
    `eyebrow` and type tile, `menuActions` as `DropdownMenuItem`s, both ignored by `row`.
  - README.md entries table: `./primitives` (`Eyebrow`, `EmptyState`, brand / neutral badges), `./page` (hero,
    `eyebrow`, `PageHeaderLookProvider`), `./data` (`MetricTile tone`).
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): the skill named
  `PageHeaderLookProvider` with props `eyebrow`, `detailAlign` — wrong: it takes `value={{ eyebrow, detailAlign }}`;
  fixed. No symbol was renamed or removed since v0.10.0 (`StatusTone` kept, commit c4d22d6). No other package links to
  these sections.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "How do I give the file viewer a card head with icon buttons and put the version choice in a menu?" →
    `ddd-admin-ui-specialist` (description "viewer card head"; Rules that fail silently: `headerVariant: 'title'`, `menuActions`).
  - "Our admin should look like our website: pill navigation, display titles, rounded buttons — what do I set?" →
    `ddd-admin-ui-specialist` (description "design-language roles", "a host adopts its website look"; row "the
    website language on a host"; STANDARDS § 10).
  - "How do I show the navigation group as a small line over every page title?" → `ddd-admin-ui-specialist` (row
    "an eyebrow over every title": `PageHeaderLookProvider value={{ eyebrow }}`).
  - "A start page needs a big header with key figures in tinted tiles." → `ddd-admin-ui-specialist` (row: `PageHeader
    variant="hero"` with `footer`, `MetricTile tone`).
  - "Which button variant for a confirmed delete in a dialog, and how do I show a spinner while saving?" →
    `ddd-admin-ui-specialist` (row "button roles": `destructive-solid`, `loading`).
  - "A long form needs numbered chapter pills at the top." → `ddd-admin-ui-specialist` (row: `FormJumpBar
    variant="chapters"`).
  - "What do I show on an empty list page?" → `ddd-admin-ui-specialist` (row: `EmptyState`; `EntityListEmpty` uses it).
