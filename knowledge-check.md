# Knowledge check 0.23.0

Version: 0.23.0
Since: v0.22.1

## Changelog entries

- **Source, space and further filters in the file search** (`./files`, `FileSearchOptions.filters`, `FileSearchFilterOptions`; each off unless the host sets it): **Source** ("All sources" by default, "Own drive" = our spaces without connected drives, each connected drive; several at once), **Spaces** (one, several or all of our areas, `spaceIds`), **Uploaded by** (Me / a person through `useUploaders`), **Created** (periods or a chosen range) and **Origin** (Upload, Agent, Copy, Import, Migrated). The manager takes the choices from its `areas` (`filters.sources.connectedDriveKeys` marks the connected drives) and keeps them in the URL (`ssource`, `sspace`, `sby`, `smine`, `screated`, `scfrom`, `scto`, `sorigin`); a choice without our spaces drops the "all areas" tab, one without a connected drive the drives tab. New request fields `FileSearchRequest.sources`, `uploadedBy`, `createdByMe`, `createdFrom`, `createdTo`, `origins` (all optional: absent = as before). The pure `fileSearchSourcePlanOf()` tells a search hook which requests to send (our spaces with `spaceIds`, each chosen connected drive on its own route, side by side) with their parameters (`fileSearchFilterParametersOf()`), leaving out of a drive what it cannot apply. — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md › "Source, space and the further filters" (options, buttons, request fields, drive parameters, URL keys, plan helpers); SKILL.md file search task row (`filters`); README.md › `./files` (further filters)
- **Unapplied filters are named** (`FileSearchPlaceResult.unappliedFilters`, `FileSearchUnappliedFiltersView`): a source that did not apply a filter (a connected drive without "Uploaded by" or "Origin") gets a line above the list ("Google Drive: Uploaded by, Origin not applied"). — `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md (`FileSearchPlaceResult.unappliedFilters`, `fileSearchUnappliedFilterGroupsOf`); README.md › `./files` ("never silently")
- New texts (keys in `i18n-keys.json` with translator hints): `Source`, `All sources`, `Own drive`, `%count% sources` (`file-search-source`); `Spaces`, `All spaces`, `%count% spaces` (`file-search-space`); `Upload`, `Agent`, `Copy`, `Import`, `Migrated`, `%count% origins` (`file-search-origin`); `Uploaded by`, `Uploaded by me`, `Created`, `Origin`, `Type`, `Changed`, `Size`, `Content` (`file-search-filter`); `%source%: %filters% not applied`, `Loading …` (`file-search`). — i18n-keys.json (fresh generator run, `check-package` rule 12) and i18n/hints.json (23 translator hints, one per key); the texts are UI strings, no knowledge page needed
- A search hook honours the filters before the host turns them on: read `request.sources` (or call `fileSearchSourcePlanOf(request, connectedDrives)`) and send only the chosen sources, `spaceIds` for the chosen spaces, and the parameters of `fileSearchFilterParametersOf()` on the cross-space and per-space search; answer what a drive did not apply as `unappliedFilters`. — README.md › `./files` (the hook reads `FileSearchRequest.sources`, `fileSearchSourcePlanOf`, `fileSearchFilterParametersOf`, `unappliedFilters`); `ddd-admin-ui-specialist` › references/file-areas-navigator-search-origin.md

## New symbols

| Symbol | Declared in | Knowledge |
|---|---|---|
| `CLEARED_FILE_SEARCH_FILTERS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_FILTER_GROUPS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_ORIGINS` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FILE_SEARCH_OWN_SOURCE` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchConnectedDriveCall` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchConnectedDriveInput` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchFilterGroup` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchFilterName` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchFilterOptions` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `FileSearchFilterParameters` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchOrigin` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchOwnSpacesCall` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchSourcePlan` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchSourceSelection` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchSourceView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchSourcesInput` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchSourcesView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchUnappliedFiltersView` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `FileSearchUploadersQuery` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchFilterParametersOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchOriginsOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchSourcePlanOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/SKILL.md |
| `fileSearchSourceSelectionOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchSourcesPatchOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `fileSearchUnappliedFilterGroupsOf` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |
| `hasFileSearchFilters` | src/files/index.ts | .claude/skills/ddd-admin-ui-specialist/references/file-areas-navigator-search-origin.md |

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change, over `git diff v0.22.1..HEAD` (11fa875), `## Unreleased`, the
skill `ddd-admin-ui-specialist` (SKILL.md task table, references/file-areas-navigator-search-origin.md) and README.md ›
`./files`, against `src/files/fileSearchModel.ts`, `FileSearch.tsx`, `FileManager.tsx`, `src/files/index.ts`, the
spec `fileSearchSourcesTest` (`src/files/fileSearchSources.test.ts`) and the render fixture `files-search-render.mjs`.

- **Version:** 0.23.0 (minor of a 0.x package: new exports and optional request fields; every filter off unless the
  host sets it, absent fields = as before). No breaking change.
- Skills new or updated, their `description` triggers: no new skill. `ddd-admin-ui-specialist` already triggers on the
  file manager and its search; its task row for the file search names `filters` (source, spaces, uploaded by, created,
  origin), `FileSearchFilterOptions`, `fileSearchSourcePlanOf` and `unappliedFilters`.
- References and READMEs updated with the change: references/file-areas-navigator-search-origin.md (what the places
  ask, "Source, space and the further filters": option → button → request field → drive parameter, URL keys, tab
  rules, every new export by role); README.md › `./files` (the further filters, the hook's duties, unapplied filters
  named above the list). Nothing added in this pass.
- Stale knowledge removed: none found; the `FileSearchOptions` row now names `filters`, the `FileSearchRequest` row
  keeps the older fields (the new ones are in the filters table).
- Standards: no token, secret or setting; the filter values travel as URL parameters of the host's own routes.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "How do I let the drive search look only in the own drive or in one connected drive?" → `ddd-admin-ui-specialist`
    (file-areas-navigator-search-origin.md › Source, space and the further filters; `filters.sources`).
  - "The search shows 'Google Drive: Uploaded by, Origin not applied': where does that come from?" → same skill
    (`unappliedFilters`, `FileSearchUnappliedFiltersView`).
- Review findings: none.
- Gates (versions bumped to 0.23.0 for the run, then restored): `ddd-knowledge-check release --dir .` (bin of
  mgamadeus/ddd) OK, 26 new symbols, 26 named; `typecheck` OK; `build` OK; `test` 754 pass, 0 fail; `check-package`
  ok (i18n-keys.json equals a fresh generator run).
