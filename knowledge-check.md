# Knowledge check 0.25.2

Version: 0.25.2
Since: v0.25.1

## Changelog entries

- **The preview box always shows that it waits** (`./files`, `FilePreview`): a rendition the server still converts (`pending`) now shows the waiting box of `FilePreviewWaiting` (the file's icon, a turning spinner, "The preview is being prepared …") instead of the plain line without a spinner; and a first `getDownload` still unanswered after about a second (a large file a connected drive fetches before it answers) switches from the empty Skeleton to that waiting box. The first moment keeps the Skeleton, so a fast preview does not flash a spinner. No new text key, no API change. Pairs with ddd-clouddrive 2.24.0, whose rendition route answers the first preview of a large connected-drive file at once as `pending` (`reasonCode` FETCH_PENDING): with it the box shows the waiting box from that first answer; with an older ddd-clouddrive the slow first answer shows it after about a second. — with the fix: README › file manager ("A preview that waits" bullet); references/files-api.md › the waiting section (pending and slow first answer, `FILE_PREVIEW_SLOW_REQUEST_MS` internal); `FileDownloadOptions.onWaiting` doc. This pass: checked against `FilePreview.tsx` and `filePreviewLoading.ts` (`filePreviewLoadingBoxOf()`: waiting or pending → waiting box, slow first request → waiting box, else Skeleton; `filePreviewStateWhenSlow()` keeps an answered state); files-api.md names the pairing with ddd-clouddrive 2.24.0 (FETCH_PENDING answered as `pending` at once); SKILL.md files row's use-case column names the waiting box for a converting rendition and a slow first answer; the changelog entry names ddd-clouddrive 2.24.0
- **Docs: a custom property derived from `--ddd-composer-band-height` is declared on `body`, not `:root`.** The composer writes the band height on `body`; a value computed from it on `:root` reads its fallback (0px), so a bar it should lift stays behind the composer. — with the docs change: README › file search preview insets and references/file-areas-navigator-search-origin.md (a value derived from `--ddd-composer-band-height` on `body`, not `:root`). This pass: checked that the composer writes the band height on `body`; no other place in README or the skill declares a derived value on `:root` (the `:root` example of `--file-search-preview-bottom-inset` uses no band height and stays valid)

## New symbols

None: no public symbol is new since v0.25.1.

## Knowledge pass (a fresh session, not the one that built the change)

- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated (files row, references/files-api.md). No new skill; the description already routes the file manager, its preview and the composer band to it (limits of `ddd-skill-creator` kept, description unchanged).
- References and READMEs updated: README (preview waiting bullet, `body` vs `:root` note), references/files-api.md, references/file-areas-navigator-search-origin.md.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): files-api.md said a `pending` rendition only keeps the box's own poll (the plain line); it now says the waiting box shows. ddd-clouddrive's README and changelog for 2.24.0 name admin-ui 0.25.2 as the waiting box's version. No public symbol renamed, removed or added (`filePreviewLoading.ts` is not exported).
- Checked: `pnpm typecheck` clean, `pnpm test` green (with `filePreviewLoading.test.ts`).
- Standards (`ddd-standards`): no token, link, secret, setting or environment variable touched (a UI package).
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "The file manager's preview of a large file from a connected drive stays an empty grey box for many seconds; how does the box show that it waits?" → `ddd-admin-ui-specialist` (references/files-api.md › A download or preview that waits: Skeleton for the first second, then `FilePreviewWaiting`; with ddd-clouddrive 2.24.0 FETCH_PENDING from the first answer).
  - "The preview of an Office file shows only 'The preview is being prepared' without a spinner while it converts." → `ddd-admin-ui-specialist` (same section: from 0.25.2 a `pending` rendition shows the waiting box).
  - "We set `--file-selection-bar-offset: calc(var(--ddd-composer-band-height) + 1rem)` on `:root`, but the selection bar stays behind the composer." → `ddd-admin-ui-specialist` (references/file-areas-navigator-search-origin.md, README: declare it on `body`).
