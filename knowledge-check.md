# Knowledge check 0.18.0

Version: 0.18.0
Since: v0.17.0

## Changelog entries

- **A newest version above the size limit of the malware check has its own state** (`./files`): `FileView` takes `newestVersionReasonCode` and `newestVersionScanLimitBytes`; `newestVersionStateOf()` answers `tooLargeForCheck` for `BLOCKED` with the code `FILE_SCAN_LIMIT_REASON_CODE` (`SCAN_TOO_LARGE`), with its own badge, title and calm sentence (locked until it can be checked, checked again by itself once the limit allows; the current version stays) instead of "New version refused: type not allowed". The banner's line names the limit (`newestVersionDetailPartsOf()`, "Limit of the malware check: %limit%") and never prints the server's raw English reason for a reason with a code. Three new translation keys with hints (German wording in the hints). — `ddd-admin-ui-specialist` › references/files-api.md › A newest version above the limit of the malware check; SKILL.md task table (row "server-made pictures … a newest version locked above the malware check's size limit"); README › `./files` › A newest version above the malware check's size limit (added by this pass); `i18n-keys.json`, `i18n/hints.json`.
- **Server-made pictures in tiles and previews** (`./files`): `FileView` takes `tileUrl` (a ~960 px picture for the grid) and `previewUrl` (a ~2048 px picture for the preview). Tiles show `tileUrl`, falling back to `thumbnailUrl` (`fileTileUrlOf()`; picker rows `fileThumbnailUrlOf()`); the preview of an image (also HEIC, and an SVG without a sanitised copy) shows `previewUrl` without fetching the original (`filePreviewDirectUrlOf()`). — README › `./files` › Server-made pictures, › Recorded accesses (`tileUrl` added by this pass); `ddd-admin-ui-specialist` › references/files-api.md › Server-made pictures: tiles and the preview (added by this pass); SKILL.md task table row and the SVG rule in Rules (raster `previewUrl` of the current version, added by this pass).
- `filePreviewKind()`: a `thumbnailUrl` no longer makes an image of a type the browser cannot show (HEIC) an inline picture; only `previewUrl` stands in for it. A host that gave such images a thumbnail and relied on the original opening inline now gets the family icon in the preview unless it passes `previewUrl`. — README › `./files` › Server-made pictures; references/files-api.md › Server-made pictures (the 0.18.0 change named there); CHANGELOG › Host / operator.
- `FileNewestVersionState` gains `tooLargeForCheck`: a host that defines its own map over the states adds the entry. — references/files-api.md › A newest version above the limit of the malware check; CHANGELOG › Host / operator (a `Record` over the states).
- `NewestVersionDetail` (the banner line under a newest version's state) is a client component (`'use client'`): the package check refused the build without it (added by the knowledge pass). — No knowledge (an internal component, not exported); the package check's rule 2 covers it.
- The preview of an OLDER version of a HEIC or an SVG without a sanitised copy shows the icon: `previewUrl` is the current version's picture, and the older version's preview asked `getDownload` for its uploaded bytes as an inline picture (variant `PREVIEW`), which the package never does for an SVG (added by the knowledge pass). — README › `./files` › Server-made pictures (an older version shows its icon); references/files-api.md › Server-made pictures (`FilePreview` judges an older version without `previewUrl`); test in `src/files/fileView.test.ts`.
- **Service:** tiles and previews of HEIC / SVG and the scan-limit banner need a file API that delivers the picture URLs and the reason code with the limit. For the drive that is `mgamadeus/ddd-clouddrive-server` 3.5.0 (preview facts of file cards and list items, `SCAN_TOO_LARGE` with the limit of the check) behind a client that maps them; an older service or an adapter that does not fill the fields keeps today's look, nothing breaks. — CHANGELOG › Host / operator (this entry is that part).
- **Adapter:** fill `FileView.tileUrl` and `FileView.previewUrl` only with pictures that are ready (a URL the browser can load; the drive: the preview kinds `TILE` / `PREVIEW` the service reports for the shown version), and `newestVersionReasonCode` / `newestVersionScanLimitBytes` from the newest version's reason code and limit. — CHANGELOG › Host / operator; README › Server-made pictures (only ready pictures).
- **Behaviour change, check before adopting:** an adapter that gave HEIC (or another type the browser cannot show) a `thumbnailUrl` and relied on the preview opening the original inline now gets the family icon there; pass `previewUrl` instead. A host map over `FileNewestVersionState` (a `Record`) must add `tooLargeForCheck`, else its type check fails. — CHANGELOG › Host / operator; references/files-api.md › Server-made pictures.
- **Texts:** three new keys (the `tooLargeForCheck` label and description, "Limit of the malware check: %limit%"); re-run the text export (until translated they show in English). — CHANGELOG › Host / operator; `i18n-keys.json` (hints present: `build-i18n-manifest --check` ok).
- No peer range, token or CSS change; no server setting. — Checked: `package.json` diff since v0.17.0 empty, `tokens.json` unchanged.

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `FILE_SCAN_LIMIT_REASON_CODE` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `filePreviewDirectUrlOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileThumbnailUrlOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileTileUrlOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `newestVersionDetailPartsOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |

## Knowledge pass (a fresh session, not the one that built the change)

- Skills new or updated, their `description` triggers: no new skill. `ddd-admin-ui-specialist` description updated by
  this pass (1015 characters, quoted, no `#`, checked with a YAML parser): `./files` now names tiles and previews;
  new triggers "HEIC tiles stay blank" and "a new version too large for the malware scan". Shortened to fit (still
  routed by the task table): `i18n-keys.json`, "or one search", "remembered" of the sidebar collapse, a few rewordings.
  New task table row for server-made pictures and the scan-limit state.
- References and READMEs updated: README › `./files` (Server-made pictures: older versions, where the URLs come from;
  new bullet for the scan-limit banner; Recorded accesses names `tileUrl`); references/files-api.md (new section
  "Server-made pictures: tiles and the preview"); CHANGELOG (Fixed: two findings of this pass; Host / operator part).
- Checked in the code: `fileTileUrlOf` / `fileThumbnailUrlOf` order and folder `null`; `filePreviewKind` for IMAGE
  (`INLINE_IMAGE_EXTENSIONS` or `previewUrl`, `thumbnailUrl` no longer counts) and VECTOR (`sanitized-image` before
  `image`); `filePreviewDirectUrlOf` only for kind `image`; `FilePreview` fetches nothing when the direct URL is used
  and keeps the trash / unreleased early returns before any picture; `newestVersionStateOf` maps only `BLOCKED` +
  `SCAN_TOO_LARGE` to `tooLargeForCheck`; `newestVersionDetailPartsOf` hides the raw reason for every coded reason.
- Findings fixed by this pass (code): `src/files/NewestVersionDetail.tsx` had no `'use client'` (check-package rule 2
  failed, CI red on `main` for both feature commits); `src/files/FilePreview.tsx` asked an older version of an SVG or
  HEIC for its uploaded bytes as an inline picture once the current version had `previewUrl` (now judged without it;
  test added).
- `ddd-standards`: no own token, secret, setting or foreign-input sink in the diff; previews still never render an
  SVG's uploaded bytes.
- Public repository: the diff names no application, person or local path.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): SKILL.md Rules said an
  SVG shows ONLY as the sanitised copy (now also the current version's raster `previewUrl`); README "list pictures come
  from `thumbnailUrl`" (now `tileUrl` / `thumbnailUrl`). Nothing renamed or removed. The drive's own screen package
  (`@mgamadeus/ddd-clouddrive`, outside this repository) fills the fields; its knowledge is not part of this pass.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "HEIC photos in our file grid show only an icon, the server makes WebP tiles — how do I show them?" →
    `ddd-admin-ui-specialist` (task table row server-made pictures, README › Server-made pictures).
  - "After the update the HEIC preview shows an icon although we pass a thumbnail" → `ddd-admin-ui-specialist`
    (references/files-api.md › Server-made pictures, CHANGELOG › Host / operator: pass `previewUrl`).
  - "A new version of a 70 MB file says 'type not allowed' but it was too large for the virus scan" →
    `ddd-admin-ui-specialist` (references/files-api.md › A newest version above the limit of the malware check).
  - "Our status map over FileNewestVersionState no longer compiles" → `ddd-admin-ui-specialist` (CHANGELOG ›
    Host / operator, `tooLargeForCheck`).
