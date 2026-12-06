# Knowledge check 0.15.1

Version: 0.15.1
Since: v0.15.0

## Changelog entries

- **Fixed: "Upload folder" in the area head** (`./files`). With `areaHead` the head had no "Upload folder" and no
  folder picker; it now has both (page and embedded variant), and its empty folder offers "Upload folder" beside
  "Upload files". Every layout draws its upload actions from one internal list (`fileUploadActions.ts`): not offered in
  a link tab or a filtered list, greyed out while uploads are off and in a folder at `maxFolderDepth`. Visible change
  without `areaHead`: "Upload folder" was hidden while uploads are off and opened the picker at `maxFolderDepth`; it is
  now greyed out in both cases — README › `./files` "Files from the device: drop, paste, folders", references/files-api.md
  "Files from the device: paste and folders (`fileIntake.ts`, 0.15.0)". No new texts, no adapter change.

## New symbols

None public. `src/files/fileUploadActions.ts` (`fileUploadActionsOf`, `FileUploadAction`, `FileUploadActionKey`,
`FileUploadActionsState`) is internal: not exported from `./files` (`src/files/index.ts` unchanged), named in
references/files-api.md and README as the one list of upload actions. `FileManager` gains no prop.

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.15.0..HEAD` (src/files/fileUploadActions.ts, its
test, FileManager.tsx, the consumer render fixture files-render.mjs, CHANGELOG, README, files-api.md) against the skill
`ddd-admin-ui-specialist`, its reference `files-api.md` and README.md; the classic layout (page actions) compared with
its state at v0.15.0.

- Skills new or updated, their `description` triggers: none; the description already names "paste and folder upload"
  for `./files`, and the SKILL.md routing row for paste, dropped folders and "Upload folder" covers the area head too.
- References and READMEs updated: README › `./files` and references/files-api.md now say where "Upload folder" is not
  offered (link tab, filtered list) and where it is greyed out (uploads off, a folder at `maxFolderDepth`). The
  CHANGELOG entry names the visible change for hosts without `areaHead` (hidden → greyed out, picker at
  `maxFolderDepth` → greyed out). CHANGELOG, README and files-api.md agree with the code.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): none; no symbol is
  renamed or removed, no public export added. The empty folder of the layout without `areaHead` is unchanged (its
  state notice belongs to the head mode only).
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Our file screen with an area head shows 'New folder' and 'Upload files' but no 'Upload folder' — is that a host
    setting?" → `ddd-admin-ui-specialist` (README › Files from the device; fixed in 0.15.1, nothing to wire beyond
    `createFolder` and `upload`).
  - "Why is 'Upload folder' greyed out in a deep folder, and hidden in a filtered list?" → `ddd-admin-ui-specialist` ›
    references/files-api.md (`maxFolderDepth` greys it out; link tab and filtered list do not offer it).
