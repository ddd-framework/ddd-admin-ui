# Knowledge check 0.14.0

Version: 0.14.0
Since: v0.13.2

## Changelog entries

`R` = `.claude/skills/ddd-admin-ui-specialist/references/files-api.md`.

- **Files: the upload asks on a taken name before any byte is sent** (`./files`; `actions.checkUploadNames`,
  `UploadConflictDialog`, `uploadConflicts.ts`, queue statuses `checking` / `skipped`) — R › Upload name question,
  README capability table (`checkUploadNames`)
- **Files: one trash over every area** (`trash.useTrashOverview`, `restoreTrashEntries`, `purgeTrashEntries`,
  `FileTrashOverview`, `fileTrash.ts`, `FolderTree` `trashWithoutArea`, `FileAreaRefView.trashExcluded`) — R › Trash
  over every area, README capability table, SKILL.md (file manager trash paragraph)
- **Files: delete single older versions** (`actions.trashVersion`, `FileVersionView.canTrash` / `trashRefusal`,
  `FileVersionTrashRefusal`) — R › Version trash, README capability table (`versions`)
- **Fixed: the upload tray and selection bar above floating chrome** (`--floating-foot-inset`, `uploadTrayLayout.ts`),
  **square table rows** — R › Upload name question (last paragraph)

## New symbols

All public exports of the change are named in `references/files-api.md`: `UploadConflictDialog`,
`UploadConflictDialogProps`, `UploadConflict`, `UploadConflictDecisions`, `UPLOAD_NAME_CHECK_LIMIT`,
`FileUploadNameCheck`, `FileUploadNamesInput`, `FileUploadResolution`, `FileUploadConflictChoice`,
`uploadConflictChoicesOf`, `isUploadConflictChoiceOffered`, `currentUploadConflictOf`, `remainingUploadConflictsFor`,
`answerUploadConflict`, `skipUnansweredUploadConflicts`, `uploadResolutionOf`, `uploadNameChunksOf`,
`FileTrashOverview`, `FileTrashOverviewProps`, `FileTrashOverviewQuery`, `FileTrashOverviewState`,
`FileTrashAreaView`, `FileTrashEntryView`, `FileTrashAreaFilter`, `initialTrashAreaFilterOf`, `trashEntriesOfFilter`,
`trashEntriesByArea`, `trashAreasToEmptyOf`, `trashOriginTargetOf`, `isTrashOriginOpenable`, `trashOriginPathOf`,
`trashRestoreGoesToRoot`, `FileVersionTrashRefusal`.

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.13.2..HEAD` (src/files, CHANGELOG, README) against the
skill `ddd-admin-ui-specialist`, its reference `files-api.md` and README.md.

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` description now names "an upload asks
  when a name is taken", "one trash over every area", "delete an old version" (1011 characters); SKILL.md gains a
  paragraph on the trash overview, `trashVersion` and `checkUploadNames`.
- References and READMEs updated: `files-api.md` (three new sections for the name question, the trash overview and the
  version trash, with the helpers); README already carried the capability rows for `checkUploadNames`,
  `trash.useTrashOverview` and `trashVersion` and needed no change.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): none; no symbol is
  renamed or removed. An adapter without the new actions and capability behaves as before (no name question, per-area
  trash, no version delete), so packages building on `./files` need no change.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Uploading a file whose name already exists should ask: new version, keep both or skip — what does the adapter
    need?" → `ddd-admin-ui-specialist` (R › Upload name question).
  - "The Trash should list deleted files of all areas at once, with restore to the original place — which capability?"
    → `ddd-admin-ui-specialist` (R › Trash over every area).
  - "How can a user delete one older version of a file, and why is the current one refused?" →
    `ddd-admin-ui-specialist` (R › Version trash).
