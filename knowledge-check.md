# Knowledge check 0.25.3

Version: 0.25.3
Since: v0.25.2

## Changelog entries

- **The "Ask the assistant" banner of the file search spans the whole row** (`./files`, `FileSearch` with `onAsk`): it carries `col-span-full`, so a grid parent (the picture grid view, a host layout) gives it every column instead of one tile cell. — README › file manager › file search ("a banner for a question (`onAsk`; it spans the whole row, also in a grid)", this pass); references/file-areas-navigator-search-origin.md › file search (the banner spans the whole row, `col-span-full`, also inside a grid parent; this pass); checked against `FileSearch.tsx` (`data-slot="file-search-ask"` carries `col-span-full`) and `test/consumer/fixtures/plain/files-search-render.mjs`
- **Text key without markup:** "Links of the form drive/<id> are not supported here." is now "Links of the form drive/ID are not supported here." A host's import strips `<id>` as markup, so the stored key no longer matched the text. A host that translated the old key translates the new one. — no skill change needed: a text, not an API. Checked `FileManager.tsx`, `i18n-keys.json` and `i18n/hints.json` (key, text and hint renamed; the hint explains `ID`). The `drive/<id>` left in README, SKILL.md, `filePaths.ts` and `fileManagerAdapter.ts` is documentation notation of a reference, not a text key, and stays
- **`build-i18n-manifest --check` (`ddd-admin-ui-i18n-manifest`) fails on a key a host cannot store:** longer than 255 characters (the key column of a host's translations) or holding markup like `<id>`. The same two limits as `ddd-server-messages build --check` of `mgamadeus/ddd` 4.7.2 for the server messages of the PHP packages. — README › texts (`ddd-admin-ui-i18n-manifest --check` fails on a key over 255 characters or with markup); SKILL.md › adding a block, step 4 (a key holds at most 255 characters and no markup; write `ID` or a `%placeholder%`); comment of `scripts/build-i18n-manifest.mjs`; test `test/unit/i18n-manifest.test.ts`. The changelog entry names `mgamadeus/ddd` 4.7.2, whose `ddd-server-messages build --check` applies the same limits

## New symbols

None: no public symbol is new since v0.25.2 (`MAX_KEY_LENGTH` and `MARKUP_IN_KEY` are constants of the build script, not exports).

## Knowledge pass (a fresh session, not the one that built the change)

- Checked by: a fresh session that did not build the change. `git log v0.25.2..HEAD`: `6e766e7` fix(files) banner,
  `2f5564f` fix(i18n) key and check. Read the `## Unreleased` entries and the net diff (FileSearch, FileManager, the
  manifest script, i18n files, README, SKILL.md, tests).
- Skills new or updated, their `description` triggers: `ddd-admin-ui-specialist` updated (step 4 of adding a block, by
  the change; the file-search reference, by this pass). No new skill; the description already names the file search and
  the package, which route both questions below to it (1,022 characters, unchanged).
- References and READMEs updated: README › texts (by the change) and README › file search (banner, this pass);
  references/file-areas-navigator-search-origin.md (banner, this pass). Gap fixed: the banner's full-row layout was in
  the changelog only.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): the old key
  `Links of the form drive/<id> are not supported here.` is gone from source, manifest and hints; the only remaining
  occurrence is the deliberate bad case in `test/unit/i18n-manifest.test.ts`. The `--check` comment and README no
  longer describe the old, narrower check. Hosts that translated the old key: named in the changelog entry.
- Standards (`ddd-standards`): no token, signed link, secret, setting or env variable added.
- Checked: `pnpm typecheck` clean; `pnpm test` 780 / 780 pass; `node scripts/build-i18n-manifest.mjs --check` ok
  (1989 keys, 0 without a hint); `files-search-render.mjs` ok.

## Trigger questions

A session given only the skill descriptions; the skill it picked:

| Question | Picked | Expected |
|---|---|---|
| In the file search's picture grid the "Ask the assistant" banner sits in one tile cell instead of across the row; which version fixes it? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
| `pnpm i18n:manifest --check` in ddd-admin-ui fails with "markup in key"; how do I write a text that mentions a drive reference? | ddd-admin-ui-specialist | ddd-admin-ui-specialist |
