# Knowledge check 0.16.1

Version: 0.16.1
Since: v0.16.0

## Changelog entries

- **The upload tray follows the scan state of the uploaded file** (`./files`). A finished upload's line said "being checked" for good, also after the file's row showed it released. It now reads the file as the list shows it (the adapter's list polling, no polling of its own) and says released, blocked or check failed (new texts `released`, `blocked`, `check failed`, context `upload-status`; the icon turns red for blocked and failed). New: `UploadTray` prop `currentFileOf`, `useUploadedFileViews`, `uploadedFileScanStateOf`, `mergeUploadedFileViews`. No host step (a host that mounts `UploadTray` on its own passes `currentFileOf` to get the same; re-run the text export for the new texts). — `ddd-admin-ui-specialist` › references/files-api.md (section "Scan state in the upload tray").

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `NO_UPLOADED_FILE_VIEWS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `UploadedFileScanState` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `UploadedFileViews` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `mergeUploadedFileViews` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `uploadedFileScanStateOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |
| `useUploadedFileViews` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |

## Knowledge pass (a fresh session, not the one that built the change)

- Skills new or updated, their `description` triggers: no new skill, no description change. The description names
  `./files` and the file manager; the SKILL.md task table routes "an upload with progress … `UploadTray`" to files.
- References and READMEs updated: files-api.md gets "Scan state in the upload tray" (feature commit; this pass adds
  the rule for an unknown scan state); the README's `./files` row already lists `UploadTray` (nothing to change);
  CHANGELOG entry completed.
- Checked in the code (adversarial review):
  - (a) Hosts: `currentFileOf` is optional; without it the done line reads the upload's answer as before, so a host
    that mounts `UploadTray` on its own keeps compiling and rendering. `FileManager` passes it itself. No other prop,
    export or type was changed or removed; the six new exports are named in files-api.md.
  - (b) i18n: the three new keys `released__upload-status`, `blocked__upload-status`, `check failed__upload-status`
    have hints in `i18n/hints.json` and entries in `i18n-keys.json`; `build-i18n-manifest --check` passes (0 keys
    without a hint).
  - (c) State mapping: defect found and fixed: `uploadedFileScanStateOf()` answered `released` for every scan state it
    did not list (the `default` branch), so a value outside `FILE_SCAN_STATUSES` from an adapter (or a missing one)
    told the owner the file was released. Now only `CLEAN` and `SKIPPED` are released (like `isFileReleased()`), any
    other unknown state reads as being checked (test "never calls a file released whose state it does not know").
  - (d) `mergeUploadedFileViews()` returns the previous map when nothing changed, so the effect in
    `useUploadedFileViews()` does not loop; ids compare as text; a file outside the open folder keeps its last view.
- `ddd-standards`: no own token, secret, setting or foreign-input sink in the diff.
- Stale knowledge removed: none found (no reference said the tray stays at "being checked").
- Public repository: the diff names no application, person or local path.
- Trigger questions (a fresh session picks the right skill):
  - "The upload tray of our file manager says 'being checked' forever although the row shows the file as clean" →
    `ddd-admin-ui-specialist` (files-api.md, "Scan state in the upload tray").
  - "We mount UploadTray in our own screen; how does it show released or blocked?" → `ddd-admin-ui-specialist`
    (files-api.md: pass `currentFileOf`, e.g. from `useUploadedFileViews`).
