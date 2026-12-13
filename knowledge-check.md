# Knowledge check 0.19.0

Version: 0.19.0
Since: v0.18.0

## Changelog entries

- **The file grid caps its picture loads** (`./files`): `FileManagerProps.imageLoadConcurrency` (default 8, `DEFAULT_IMAGE_LOAD_CONCURRENCY`; `null` = no cap). A tile asks for a slot only once it comes near the viewport, so the lazy loading stays; a folder of 60 pictures no longer fires 60 loads at once. — `ddd-admin-ui-specialist` › SKILL.md task table (row "server-made pictures … tiles stay icons when the host answers 503 / 429"); references/files-api.md › Server-made pictures › A busy host (0.19.0); README › `./files` › A busy host; JSDoc of `FileManagerProps.imageLoadConcurrency`; CHANGELOG › Host / operator.
- **Tiles and the preview recover from a busy host** (`./files`): a picture that fails to load (503 / 429 with `Retry-After`, or any other error) is tried again after 1 s, 2 s and 4 s (`IMAGE_LOAD_RETRY_DELAYS_MS`) with a fresh `<img>` of the same URL, then shows the family icon (the preview: "This image could not be shown."). Also in the picker's tiles. — references/files-api.md › A busy host (also: no cache-busting parameter, the 20 s slot timeout, `FileCard` outside a `FileManager` retries without a cap); README › `./files` › A busy host; SKILL.md task table row; tests in `src/files/imageLoading.test.ts`.
- **Host / operator** (added by this pass): the new prop and its default, `null` disables the cap, nothing breaks, `FileCard` outside `FileManager` retries without a cap, the placeholder shown during the retries. — CHANGELOG › Host / operator (this entry is that part).

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `DEFAULT_IMAGE_LOAD_CONCURRENCY` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md, references/files-api.md |
| `IMAGE_LOAD_RETRY_DELAYS_MS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/files-api.md |

`FileManagerProps.imageLoadConcurrency` is a new optional member of an exported interface (named in the same places).
`createImageLoadQueue`, `createImageLoadController`, `IMAGE_LOAD_SLOT_TIMEOUT_MS`, `useQueuedImage` and
`ImageLoadQueueProvider` are internal (not exported from `./files`).

## Knowledge pass (a fresh session, not the one that built the change)

- Skills new or updated, their `description` triggers: no new skill. `ddd-admin-ui-specialist`'s description is
  unchanged (it already names `./files` tiles and previews and "HEIC tiles stay blank"; at about 1,015 characters it
  has no room for a further trigger); the task table row carries "tiles stay icons when the host answers 503 / 429".
- References and READMEs updated: with the feature (SKILL.md task table, references/files-api.md › A busy host, README
  › `./files` › A busy host). This pass added the CHANGELOG's Host / operator part.
- Checked in the code: the queue is FIFO and gives a slot back once (a second release does nothing); a waiting request
  leaves the line on release; `dispose()` (unmount, another URL, another queue) clears the retry timer and gives the
  slot back; a load that neither loads nor fails gives its slot back after 20 s; the retries end after three
  (`failed`); `FileManager` wraps the body in `ImageLoadQueueProvider` with the default 8; the preview draws its
  `<img>` at once (server render kept) and is never queued.
- Review finding (not fixed here, for a follow-up patch): the queued `<img>` of a tile and a picker tile keeps
  `loading="lazy"`. A tile that came near the viewport and was scrolled past before its slot came is drawn off screen;
  the browser then defers the request, so the slot is held until the 20 s timeout. Fast scrolling through a large
  folder can fill all 8 slots this way and delay the visible tiles by up to 20 s. Not a leak (bounded by the timeout),
  no endless retry. Fix: drop `loading="lazy"` on queued pictures (the queue already waits for the viewport).
- `ddd-standards`: no own token, secret, setting or foreign-input sink in the diff; the retried URL is the host's,
  unchanged.
- Public repository: the diff names no application, person or local path.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): nothing renamed or
  removed; the 0.18.0 text of this file replaced. Searched README and the skill for text saying a failed picture
  falls back to the icon at once: none found.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "In a folder with many photos a third of the tiles stay icons until I reload; the drive answers 503 under load" →
    `ddd-admin-ui-specialist` (task table row, references/files-api.md › A busy host: nothing to do, retries built in).
  - "Can the file manager load more than 8 thumbnails at once, or turn the limit off?" → `ddd-admin-ui-specialist`
    (`FileManagerProps.imageLoadConcurrency`, `null` = no cap; CHANGELOG › Host / operator).
