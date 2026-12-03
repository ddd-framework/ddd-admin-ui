# Knowledge check 0.14.1

Version: 0.14.1
Since: v0.14.0

## Changelog entries

- **Fixed:** a mounted `FileManager` that gets an adapter of another kind (other hooks) no longer breaks React's hook
  order ("change in the order of Hooks"). New optional `FileManagerAdapter.kind` — README › `./files` "Switching
  adapters under a mounted manager", SKILL.md rule "File manager adapter identity", JSDoc of `FileManagerAdapter.kind`

## New symbols

None: no public symbol is new since v0.14.0. `FileManagerAdapter.kind` is a new optional field of an existing exported
type (named in README and SKILL.md); the helper `fileManagerAdapterKindOf` and the inner `FileManagerBody` are not
exported from `./files`.

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.14.0..HEAD` (src/files, CHANGELOG, README, SKILL.md)
against the skill `ddd-admin-ui-specialist`, its references `files-api.md` and `file-areas-navigator-search-origin.md`,
STANDARDS.md and README.md.

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` SKILL.md rule "File manager adapter
  identity" gains the `kind` sentence (switch of kind mounts a fresh body, switch within a kind keeps it, absent =
  `'default'`). The description (1011 characters) is unchanged: a trigger for the hook-order crash does not fit under
  1024 characters without dropping or rewording existing triggers.
- References and READMEs updated: README › `./files` gains "Switching adapters under a mounted manager". The references
  do not list the adapter's fields and STANDARDS.md has no adapter-identity rule; both need no change. README, SKILL.md,
  CHANGELOG and the JSDoc agree (kind keys the body, absent = one kind `'default'`, same kind keeps selection, upload
  tray and dialogs).
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): none; no symbol is
  renamed or removed. Adapters without `kind` behave as before, so packages building on `./files` need no change; a
  package that hands one mounted manager adapters with different hooks sets `kind` on each.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Our file manager crashes with 'React has detected a change in the order of Hooks' when we switch from our own
    adapter to the drive adapter — what is wrong?" → `ddd-admin-ui-specialist` (SKILL.md › File manager adapter
    identity; README › Switching adapters under a mounted manager).
  - "Switching the area keeps the selection and the upload tray, but switching to another adapter should start fresh —
    how?" → `ddd-admin-ui-specialist` (`FileManagerAdapter.kind`).
