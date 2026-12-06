# Knowledge check 0.15.0

Version: 0.15.0
Since: v0.14.1

## Changelog entries

- **Added: files from the device by paste, dropped and picked folders** (`./files`). Paste with ⌘ / Ctrl+V (focus not
  in a text field or a dialog, a copy out of an office program stays text), a dropped folder with all its subfolders,
  the "Upload folder" action (`webkitdirectory`), folders created through `createFolder` (an existing one of that name
  in the same place takes the files), refused in a link tab, a filtered list and beyond `maxFolderDepth`; the pure
  reader `fileIntake.ts` — README › `./files` "Files from the device: drop, paste, folders", SKILL.md routing row
  "files pasted with Cmd/Ctrl+V, a dropped folder …" and the description trigger "paste and folder upload",
  references/files-api.md "Files from the device: paste and folders (`fileIntake.ts`, 0.15.0)", eight texts with hints
  in `i18n/hints.json` and `i18n-keys.json`.

## New symbols

All 15 new exports of `./files` (from `src/files/fileIntake.ts`) are named in references/files-api.md and, the main
ones, in README and SKILL.md: `readTransferredFiles`, `readPickedFiles`, `isPasteOfFiles`, `transferCarriesFiles`,
`intakeFolderPaths`, `intakeFilesByFolder`, `intakeFolderKey`, `intakeFolderDepth`, `intakeTopFolderNames`,
`FILE_INTAKE_MAX_FILES`, `FILE_INTAKE_IGNORED_NAMES`, and the types `FileIntake`, `IntakeFile`, `FileIntakeOptions`,
`FileIntakeTransfer`. No adapter type changed; `FileManager` gains no prop.

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.14.1..HEAD` (src/files/fileIntake.ts, its test,
FileManager.tsx, index.ts, CHANGELOG, README, SKILL.md, files-api.md, i18n) against the skill `ddd-admin-ui-specialist`,
its reference `files-api.md` and README.md; the paste rules compared with the copy in `@mgamadeus/ddd-agents`
(`web/src/chat/ConversationMessageInput/pasted-files.ts`).

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` description gains "paste and folder
  upload" in the `./files` list (1014 characters, no unquoted space-hash); a routing row for paste, dropped folders,
  "Upload folder" and the reader for a host's own drop or paste target.
- References and READMEs updated: references/files-api.md section heading renamed from Unreleased to 0.15.0, plus the
  rules a host meets in practice (loose files still go up where folders are refused; only folders that hold files are
  created; a folder that cannot be created is named, its files and subfolders left out). README › `./files` gains the
  1000-file limit, the system files left out, that the manager takes no paste while the focus is in a text field (a host
  with its own paste target calls the reader itself) and that empty folders are not created. CHANGELOG, README,
  SKILL.md and files-api.md agree with the code.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): none; no symbol is
  renamed or removed. A drop on the list now reads folders instead of handing `dataTransfer.files` to the queue; an
  adapter needs no change (folders through `createFolder`, files through `upload`). `@mgamadeus/ddd-agents` carries a
  copy of the paste rules (`isPasteOfFiles`, the ignored names); both packages' docs say a change lands in both.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Users want to paste a screenshot with Cmd+V into our file screen and drag whole folders in — what do we wire?" →
    `ddd-admin-ui-specialist` (README › Files from the device; nothing to wire beyond `createFolder` and `upload`).
  - "Our own upload area (not `FileManager`) should read a dropped folder with its subfolders and refuse a paste out of
    Excel as files — is there a helper?" → `ddd-admin-ui-specialist` › references/files-api.md (`readTransferredFiles`,
    `isPasteOfFiles`, `FILE_INTAKE_MAX_FILES`).
