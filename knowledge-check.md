# Knowledge check 0.25.1

Version: 0.25.1
Since: v0.25.0

## Changelog entries

- **The preview box waits for a link the adapter is still waiting for** (`./files`): `FilePreview` now passes `FileDownloadOptions.onWaiting` with its `getDownload` calls (preview, `PDF_RENDITION`, `SANITIZED_IMAGE`). While the adapter waits and asks again by itself (a connected drive's file whose malware check still runs) the box shows the new `FilePreviewWaiting` (`FilePreviewWaitingProps`): the file's icon, a turning spinner and the adapter's line ("Being checked – the preview opens by itself"), and opens the file by itself when the answer comes; before, the preview of an Office file showed a static "Try again in a moment" and never opened. Additive: an adapter that never calls `onWaiting` draws as before; no new text key (without a line from the adapter the box says "The preview is being prepared …"). Host notes: ddd-clouddrive 2.22.1 reports the wait of a connected drive's preview. — with the fix: README › file manager ("A preview that waits" bullet); references/files-api.md › the waiting section (`FilePreviewWaiting`, `FilePreviewWaitingProps`: `file`, `text`, `layout`; `role="status"`; a `pending` rendition keeps the box's own poll); SKILL.md files row. This pass: checked against `FilePreview.tsx` (`onWaiting` passed with every `getDownload`, the waiting state drawn before `pending`, ended by the returned function or the answer); files-api.md heading now "A download or preview that waits (0.25.0, 0.25.1)", plus the pairing with ddd-clouddrive 2.22.1 (an older one answers 400 and the box shows the refusal's line) and the note that no text key is new; SKILL row's use-case column names the waiting preview box

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `FilePreviewWaiting` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FilePreviewWaitingProps` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |

## Knowledge pass (a fresh session, not the one that built the change)

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated (files row, files-api.md). No new skill. The description stands at 1022 of 1024 characters and already names "./files (file manager: … previews)"; a question about the preview box waiting routes there through it.
- References and READMEs updated: with the fix README, files-api.md, SKILL.md, CHANGELOG (additive, no new text key: "The preview is being prepared …" existed in 0.25.0 and `i18n-keys.json` is unchanged; no new CSS variable; showcase coverage names `FilePreviewWaiting`). This pass: files-api.md (heading, pairing, text keys), SKILL row. Version fields (`package.json`, `i18n-keys.json`) move with the release commit.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): no symbol renamed or removed. The waiting section was titled for downloads only: retitled. ddd-clouddrive 2.22.1 (the package that calls `onWaiting` for previews) names `FilePreviewWaiting` and 0.25.1 in its SKILL, reference and web README. Left for a code change: the doc comment of `FileDownloadOptions.onWaiting` in `fileManagerAdapter.ts` still says only that the manager disables the drawer's Download (the preview box listens too).
- Standards (`ddd-standards`): no token, link, secret, setting or env variable; the adapter's line is shown as text.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Our file adapter has to poll before a preview link exists. How do we make the drawer's preview box show a spinner instead of an error and open by itself?" → `ddd-admin-ui-specialist` (files row; files-api.md › A download or preview that waits: call `FileDownloadOptions.onWaiting`, the box draws `FilePreviewWaiting`).
