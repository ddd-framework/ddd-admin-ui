# Knowledge check 0.25.0

Version: 0.25.0
Since: v0.24.0

## Changelog entries

- **The picture's AI description in the file drawer** (`./files`): `FileDetailView.aiDescription` (`FileAiDescriptionView`: `text`, `generatedAt`, `model`, `languageCode`; pure `fileAiDescriptionOf`) is shown in full as its own block under the preview, titled "Description (AI)", with an "AI-generated" mark (the model as its tooltip) and the date. It comes with the file's detail, so it shows also when the file was not opened from a search. Model output: one plain text node, never HTML or markdown. No description, no block. New text keys with hints: `Description (AI)` and `AI-generated` (context `file-ai-description`). Host notes: ddd-clouddrive 2.22.0 fills it from drive service 3.17.0; translate the two keys (German proposals in the hints: „Beschreibung (KI)“, „KI-generiert“). — `ddd-admin-ui-specialist` › references/files-api.md › "AI description of a picture in the drawer (0.25.0)"; SKILL.md file-area task row (`FileDetailView.aiDescription`, `FileAiDescriptionView`, `fileAiDescriptionOf`); README.md › `./files` (bullet "A picture's AI description"); text keys in i18n-keys.json and i18n/hints.json
- **The drawer's Download waits with a spinner** (`./files`): an adapter whose link is not ready yet (a connected drive's file whose malware check still runs) calls `FileDownloadOptions.onWaiting` (`FileDownloadWaitingNotice`); the manager then disables the drawer's Download with a spinner (`FileDrawer` `isDownloadWaiting`) until the download starts or fails. New text key with a hint: `Being checked – the download starts by itself` (context `file-download`). Host notes: ddd-clouddrive 2.22.0 reports the wait of a connected drive's file; an adapter that does not call it is unchanged. — `ddd-admin-ui-specialist` › references/files-api.md › "A download that waits (0.25.0)"; SKILL.md file-area task row (`FileDownloadOptions.onWaiting`, `FileDownloadWaitingNotice`); README.md › `./files` (bullet "A download that waits"); text key in i18n-keys.json and i18n/hints.json
- **A description match in full in the search preview** (`./files`, `./search-hit`): a hit whose one matched place is its description, tags or a picture's AI caption (`FileSearchHitTextFields.matchedPart` `DESCRIPTION`, or rank class `DESCRIPTION_WORDS`; `isFileSearchDescriptionMatch`) is shown in full in the preview instead of being cut after two lines; one longer than `FILE_SEARCH_DESCRIPTION_FOLDED_CHARACTERS` (280) starts folded at six lines with a "More" / "Less" toggle (`isFileSearchDescriptionFoldable`). New text keys with hints: `More`, `Less` (context `file-search-description`). Host notes: ddd-clouddrive 2.22.0 passes `matchedPart`; a host with its own search hook passes the service's `matchedPart` (without it, only `DESCRIPTION_WORDS` hits count). — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md (description match paragraph; `matchedPart` in the `./search-hit` field list); SKILL.md file search task row; README.md › `./files` (preview column paragraph, `matchedPart` in the hit fields)
- **Picture, name and place of the search preview are clickable** (`./files`): in the preview column beside the hits the large picture and the file name open the file's details (the drawer in its folder, `file=<id>` in the URL, as "Open" does), the place path opens the folder (as "Show in folder"). Real buttons with a focus ring (`FILE_SEARCH_PREVIEW_LINK_CLASS`), reached by Tab. New text keys with hints: `Open %name%`, `Show the folder %place%` (context `file-search-preview`, screen-reader labels). Host notes: nothing to wire (the manager opens the drawer and the folder itself). — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md (preview column buttons, `FILE_SEARCH_PREVIEW_LINK_CLASS`); SKILL.md file search task row; README.md › `./files` (preview column paragraph)
- **Text keys of this version** (host notes): seven new keys, each with a hint in `i18n/hints.json` — `Description (AI)`, `AI-generated`, `Being checked – the download starts by itself`, `More`, `Less`, `Open %name%`, `Show the folder %place%`; they go into the host's text export. The fields come with ddd-clouddrive 2.22.0 (on drive service 3.17.0); on an older ddd-clouddrive the drawer shows no AI block, Download does not wait visibly and only `DESCRIPTION_WORDS` hits count as description matches — no error. — `ddd-admin-ui-specialist` › i18n-keys.json and i18n/hints.json (seven keys, each with a hint and a German proposal); the ddd-clouddrive 2.22.0 pairing in the reference sections above and README.md › `./files`
- **The search preview stays in view on a long list** (`./files`): with many hits (list and tile view) the preview column scrolled away with the page, so a hit chosen further down had its preview out of the window. From `lg` the column is now sticky below the page chrome and scrolls on its own when it is taller than the window (`FILE_SEARCH_PREVIEW_COLUMN_CLASS`, rule `[data-file-search-preview-column]` in `components.css`), and it ends above the host's bar at the window's foot, so "Show in folder" is no longer cut off by an agent bar. Host notes: two optional custom properties (`FILE_SEARCH_PREVIEW_CSS_VARIABLES`): `--file-search-preview-top` (default `--nav-h` + 1rem) and `--file-search-preview-bottom-inset` (default 1rem + the larger of `--floating-foot-inset` and `--ddd-composer-band-height` + the safe area). A host whose bottom bar sets neither of those sets `--file-search-preview-bottom-inset` to the bar's height (e.g. `calc(5.5rem + env(safe-area-inset-bottom))`). — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md ("The preview column stays in view", with the host example and a manual check); tokens.json (`--file-search-preview-top`, `--file-search-preview-bottom-inset`); SKILL.md file search task row (both variables); README.md › `./files` (preview column paragraph with the example)

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `FILE_SEARCH_DESCRIPTION_FOLDED_CHARACTERS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_PREVIEW_COLUMN_CLASS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_PREVIEW_CSS_VARIABLES` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_PREVIEW_LINK_CLASS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileAiDescriptionView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileDownloadWaitingNotice` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileAiDescriptionOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `isFileSearchDescriptionFoldable` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `isFileSearchDescriptionMatch` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change, over `git diff v0.24.0..HEAD` (98407dc, dbe43a0, ace2d5f,
bb33489, 5472d28), `## Unreleased`, the skill `ddd-admin-ui-specialist` (SKILL.md, references/files-api.md,
references/file-areas-navigator-search-origin.md), README.md › `./files` and `./search-hit`, and tokens.json, against
`src/files/fileView.ts`, `fileManagerAdapter.ts`, `fileDownloadWaiting.ts`, `fileSearchModel.ts`,
`fileSearchPreviewLayout.ts`, `FileDrawer.tsx`, `FileSearch.tsx`, `src/components.css`, `src/search-hit/searchHitModel.ts`
and the specs `fileAiDescription.test.ts`, `fileDownloadWaiting.test.ts`, `fileSearchDescriptionMatch.test.ts`,
`fileSearchPreviewLayout.test.ts`.

- **Version:** 0.25.0 (minor of a 0.x package: optional fields `FileDetailView.aiDescription`,
  `FileDownloadOptions.onWaiting`, `FileSearchHitTextFields.matchedPart`, new exports, two optional CSS variables,
  seven text keys). No breaking change: a host that sends none of the fields is drawn as before, apart from the sticky
  preview column, which needs no wiring.
- Skills new or updated, their `description` triggers: no new skill. The description (1,020 of 1,024 characters)
  already triggers on the file manager, file search and previews; it was left unchanged, the new capabilities are named
  in the task table. Added in this pass: the SKILL.md file-area row names the AI description and the waiting Download
  (`FileDetailView.aiDescription`, `FileAiDescriptionView`, `fileAiDescriptionOf`, `FileDownloadOptions.onWaiting`,
  `FileDownloadWaitingNotice`, link to references/files-api.md); the file search row names the description match,
  the clickable preview and the sticky column with its two variables.
- References and READMEs updated: with the change, references/files-api.md (two sections),
  references/file-areas-navigator-search-origin.md (three paragraphs) and tokens.json. Added in this pass: README.md
  › `./files` had nothing of 0.25.0 — two drawer bullets (AI description, a download that waits) and a preview column
  paragraph (description match, buttons, sticky column, both variables, the host example); the README's hit fields
  and the reference's `./search-hit` field list now name `matchedPart` (and the README `translatedTerm`, which was
  missing).
- Stale knowledge removed: the two hit-field lists without `matchedPart` / `translatedTerm`. No renamed or removed
  symbols. No other package links to the changed sections.
- Changelog host notes completed in this pass: the clickable preview needs no wiring; a summary entry "Text keys of
  this version" lists all seven keys for the host's text export and names the pairing with ddd-clouddrive 2.22.0
  (drive service 3.17.0) and what a host on an older ddd-clouddrive sees. Already present: the CSS variables with
  defaults and the action for a host whose own bottom bar sets neither `--floating-foot-inset` nor
  `--ddd-composer-band-height`.
- Standards: no token, secret or setting. The AI description is model output and is drawn as one plain text node
  (untrusted-input rule kept).
- Trigger questions (a fresh session picks the right skill):
  - "Our admin's file drawer should show what the vision model wrote about a picture, marked as AI: which field does
    my adapter fill?" → `ddd-admin-ui-specialist` (references/files-api.md › `FileDetailView.aiDescription`,
    `FileAiDescriptionView`).
  - "In the file search the preview column ends under our agent bar at the bottom and Show in folder is cut off:
    what do I set?" → same skill (file-areas-navigator-search-origin.md › `--file-search-preview-bottom-inset`;
    tokens.json).
  - "A connected drive's file is still in the malware check: how does the Download button show that it waits?" →
    same skill (references/files-api.md › `FileDownloadOptions.onWaiting`).
- Review findings: none in the code; the README gap and host notes above.
- Gates (versions bumped to 0.25.0 in package.json and i18n-keys.json for the run, then restored):
  `ddd-knowledge-check release` (bin of mgamadeus/ddd) OK, 9 new symbols, 9 named; `typecheck` OK; `build` OK; `test`
  770 pass, 0 fail.
