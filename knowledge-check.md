# Knowledge check 0.15.2

Version: 0.15.2
Since: v0.15.1

## Changelog entries

- **Fixed: the number of subfolders in the folder delete dialog stays English** (`./files`, text manifest). The
  generator (`scripts/build-i18n-manifest.mjs`) read a call's options only up to the first `}`, so a `t()` nested in
  the replacements of another `t()` never reached `i18n-keys.json`. It now reads the options with balanced braces
  (nested calls are keys of their own, only the top-level `context:` counts), and `--check` (check-package rule 12)
  fails on a text call it cannot read. Three keys that were missing are now in the manifest — README › texts ("The
  package's generator reads the options object with balanced braces"). Host step: re-run the text export after the
  update and translate the six new keys.
- **Fixed: no false "0 files" in the folder delete dialog** (`./files`). A missing `FolderView.fileCount` is unknown,
  not 0: the tree count reads `entryCount` less the folders inside, and an unknown count names no number. New optional
  adapter action `countFolderContents(folderId)` → `FolderContentCount`, asked first, with a fallback to the tree on a
  failure or after 4 s — README › `./files` capability table "(folder delete)", references/files-api.md "Folder
  delete dialog counts (0.15.2)". Three new texts (hints in `i18n/hints.json`); an adapter needs no change.

## New symbols

- `FolderContentCount` (type, exported from `./files`; `src/files/fileManagerAdapter.ts`) and the optional action
  `FileManagerActions.countFolderContents` — named in README, SKILL.md and references/files-api.md.
- Internal, not exported from `./files` (`src/files/index.ts` exports only the type above): `src/files/folderDelete.ts`
  (`folderDeleteContentFromTree`, `resolveFolderDeleteContent`, `folderDeleteDescription`, `FolderDeleteContent`,
  `FOLDER_CONTENT_COUNT_TIMEOUT_MS`), named in references/files-api.md. `FileManager` gains no prop.

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.15.1..HEAD` (scripts/build-i18n-manifest.mjs and its
test, src/files/folderDelete.ts and its test, FileManager.tsx, fileManagerAdapter.ts, files/index.ts, i18n/hints.json,
i18n-keys.json, CHANGELOG, README, SKILL.md, files-api.md) against the skill `ddd-admin-ui-specialist`, its reference
`files-api.md` and README.md; the generator probed with comments, braces in strings, template literals and conditional
first arguments; the manifest checked in source and built mode.

- Skills new or updated, their `description` triggers: SKILL.md names `countFolderContents` (`FolderContentCount`)
  beside the trash and upload-name capabilities, and its "texts" step now says which calls the generator reads (plain
  literal first, nested calls read, no comments in an options object). The description already names `./files` and
  `i18n-keys.json`; no new trigger needed.
- References and READMEs updated: README › texts names the generator's limits (a conditional first argument is not
  seen and not flagged; comments and regular expressions are not skipped, so a call in a comment becomes a key and a
  quote or brace there loses the `context:`). files-api.md says a late adapter answer is dropped and the count is asked
  on every delete. The CHANGELOG entry states that the `--check` gate is a package build step and carries the host
  step (re-run the text export, six new keys). CHANGELOG, README and files-api.md agree with the code.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): the hint of
  `{count, plural, one {# folder} other {# folders}}` now fits both of its uses (folder delete, move into another
  area). The README sentence on host extractors ("without nested braces") stays: it describes what any extractor
  reads; the package's own generator is described right after it. No symbol renamed or removed.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Our folder delete dialog says '0 files' for a folder with files — what does the adapter have to send?" →
    `ddd-admin-ui-specialist` › references/files-api.md (`fileCount` or `entryCount` on `FolderView`, or the optional
    `countFolderContents` returning `FolderContentCount`).
  - "After updating the admin UI, '3 subfolders' still shows in English — what do we run?" →
    `ddd-admin-ui-specialist` (CHANGELOG 0.15.2 host step and README › texts: re-run the text export to merge
    `i18n-keys.json`).
