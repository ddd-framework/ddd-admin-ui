# Knowledge check 0.13.1

Version: 0.13.1
Since: v0.13.0

## Changelog entries

`R` = `.claude/skills/ddd-admin-ui-specialist/references/files-api.md`.

- **Files: the area head keeps its title readable in a narrow column** (`./files`; `FileAreaHeader`: the actions wrap
  below, the title stays one line with an ellipsis; showcase sample) — R › Components (`FileAreaHeader` row)
- **Files: an area's group label no longer repeats its name** (`fileAreaGroupLabelBesideNameOf`, used by `MoveDialog`)
  — R › Pure helpers ("area labels" row)

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `fileAreaGroupLabelBesideNameOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.13.0..HEAD` (src/files, showcase, CHANGELOG) against
the skill `ddd-admin-ui-specialist`, its reference `files-api.md` and README.md.

- Skills new or updated, their `description` triggers: no skill changed; the description already names `./files`
  (Finder-like file manager, area head), which covers both changes.
- References and READMEs updated: `files-api.md` (the `FileAreaHeader` row names the narrow-column behaviour; the new
  helper in the pure-helper table). README needs no change (it names neither the head's layout nor the picker label).
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): none; no symbol was
  renamed or removed, and the change is additive, so packages building on `./files` need no change.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "On a phone the file area's buttons are drawn over its title — what does the head do in a narrow column?" →
    `ddd-admin-ui-specialist` (description "./files … area head"; R › Components `FileAreaHeader`).
  - "Our move-to picker shows 'Library · Library' — how do we avoid the repeated label?" → `ddd-admin-ui-specialist`
    (R › Pure helpers `fileAreaGroupLabelBesideNameOf`).
