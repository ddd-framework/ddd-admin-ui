// The file search of ./files (server render): FileManager with `search` opens it from the URL (no Here / Everywhere
// switch, no content switch), the place tabs with their counts, one list best first with reason marks and marked words
// (literal and by meaning), the weaker hits folded, the preview beside the list; the grid when most hits are pictures;
// the states (names first, nothing here but elsewhere, really nothing with unreadable files, a failing drive); what a
// missing stage-2 field hides (counters, chips, the correction, the thumbnail); the listbox semantics; foreign text as
// text.
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createStaticFileManagerAdapter, FileManager, FileSearch, fileSearchRequestOf, EMPTY_FILE_SEARCH_VALUES } from '@mgamadeus/ddd-admin-ui/files';
import { AdminUiProvider } from '@mgamadeus/ddd-admin-ui/provider';
import { FileSearchHitRow, FileSearchHitTile } from '@mgamadeus/ddd-admin-ui/search-hit';
import { showcaseFilesData } from '@mgamadeus/ddd-admin-ui/showcase';

// React (development build) reports a list child without a key through console.error: every render here must stay silent
const keyWarnings = [];
const consoleError = console.error;
console.error = (...parts) => {
  const text = parts.map(String).join(' ');
  if (text.includes('unique "key"') || text.includes('unique key')) keyWarnings.push(text.slice(0, 200));
  else consoleError(...parts);
};
const render = element => renderToStaticMarkup(h(AdminUiProvider, null, element));
const file = (id, name, family, extra = {}) => ({ id, areaKey: 'team', folderId: null, name, extension: name.split('.').pop(), family, sizeBytes: 1400000, scanStatus: 'CLEAN', updatedAt: '2026-12-13 10:58:00', ...extra });
const hit = (id, name, family, extra = {}, fileExtra = {}) => ({
  file: file(id, name, family, fileExtra),
  areaKey: 'team',
  areaName: 'Team',
  folderNames: ['cards', 'assets'],
  folderParam: '/cards/assets',
  ...extra,
});
const docHits = [
  hit(1, 'campaign-notes.md', 'TEXT', { rankClass: 'PHRASE', passage: 'Main prize of the spring campaign: a gravel bike', passageHighlights: [{ start: 0, length: 10 }], line: 4 }),
  hit(2, 'performance.pptx', 'PRESENTATION', { rankClass: 'ALL_WORDS', passage: 'Prizes at a glance', passageHighlights: [{ start: 0, length: 6 }], page: 7, pageKind: 'SLIDE' }),
  hit(3, 'Prices-spring-2027.xlsx', 'SPREADSHEET', { rankClass: 'NAME_PREFIX', nameHighlights: [{ start: 7, length: 6 }] }),
  hit(4, 'terms.md', 'TEXT', { rankClass: 'MEANING', passage: 'the first prize is drawn on 5 June', meaningMatchText: 'the first prize is drawn', furtherMatches: [{ passage: 'handed over on 5 June', line: 19 }] }),
];
const places = [
  { place: 'folder', label: 'assets' },
  { place: 'area', label: 'Team' },
  { place: 'all', label: 'All areas' },
  { place: 'drives', label: 'Connected drives' },
];
const context = { places: places.map(entry => entry.place), areaKey: 'team', folderId: 9 };
const searchProps = (values, state, options = {}) => ({
  options: { useFileSearch: () => state, connectedDrives: true, ...options },
  values: { ...EMPTY_FILE_SEARCH_VALUES, ...values },
  onChange: () => {},
  request: fileSearchRequestOf({ ...EMPTY_FILE_SEARCH_VALUES, ...values }, context),
  state,
  places,
  onOpenHit: () => {},
  onClose: () => {},
  placeholder: 'Search in “assets”',
});
const done = (hits, extra = {}) => ({ status: 'done', phase: 'complete', hits, ...extra });
/** The inner markup of every option (`<div role="option">` up to its own closing tag). */
const options = html => {
  const found = [];
  for (const start of html.matchAll(/<div[^>]*role="option"[^>]*>/g)) {
    let depth = 1;
    const tags = /<\/?div\b[^>]*>/g;
    tags.lastIndex = start.index + start[0].length;
    let end = html.length;
    for (let tag = tags.exec(html); tag; tag = tags.exec(html)) {
      depth += tag[0].startsWith('</') ? -1 : 1;
      if (depth === 0) {
        end = tag.index;
        break;
      }
    }
    found.push(html.slice(start.index + start[0].length, end));
  }
  return found;
};
const checks = [];

// ─── FileManager with `search`, opened by the URL ───────────────────────────────────────────────────────────────────
const adapter = createStaticFileManagerAdapter(showcaseFilesData);
const urlAdapter = values => ({ get: key => values[key] ?? null, replace: () => {} });
const managerState = { places: { area: done(docHits, { count: 4, belowCutCount: 9 }), all: done([], { count: 11 }) } };
const manager = render(
  h(FileManager, {
    adapter,
    areas: [{ key: 'team', name: 'Team' }, { key: 'web', name: 'Web' }],
    variant: 'embedded',
    search: { useFileSearch: () => managerState },
    areaSearch: { useAreaSearch: () => ({ groups: [] }), scopes: [{ key: 'all', label: 'Everywhere' }] },
    urlStateAdapter: urlAdapter({ sq: 'spring prize' }),
  })
);
checks.push(['search: the manager draws the file search from the URL', manager.includes('data-slot="file-search"') && manager.includes('value="spring prize"')]);
checks.push(['search: no Here / Everywhere switch and no content switch beside it', !manager.includes('Also search in the file content') && !manager.includes('>Everywhere<')]);
checks.push(['search: the place tabs of the manager (area, all areas)', manager.includes('data-place="area"') && manager.includes('data-place="all"') && !manager.includes('data-place="folder"')]);
const managerResting = render(h(FileManager, { adapter, areas: [{ key: 'team', name: 'Team' }], variant: 'embedded', search: { useFileSearch: () => managerState } }));
checks.push(['search: at rest the manager shows its list and a resting field', !managerResting.includes('data-slot="file-search"') && managerResting.includes('name, content or meaning')]);

// ─── One list, best first ───────────────────────────────────────────────────────────────────────────────────────────
const state = {
  places: {
    folder: done(docHits, { count: 4, belowCutCount: 9, durationMs: 800, familyCounts: { TEXT: 2, PRESENTATION: 1, SPREADSHEET: 1 } }),
    area: done([], { count: 18 }),
    all: { status: 'searching', hits: [] },
    drives: { status: 'error', hits: [], note: 'The drive does not answer.' },
  },
};
const list = render(h(FileSearch, searchProps({ q: 'spring prize' }, state)));
checks.push(['search: a combobox field over a listbox of options', list.includes('role="combobox"') && list.includes('role="listbox"') && (list.match(/role="option"/g) ?? []).length === 4]);
checks.push(['search: the place tabs with counts, a spinner and a warning', list.includes('role="tablist"') && list.includes('>18<') && list.includes('animate-spin') && list.includes('Could not be searched') && !list.includes('The drive does not answer.')]);
checks.push(['search: the result count is announced', /role="status" aria-live="polite"[^>]*>[\s\S]*?4 hits/.test(list)]);
checks.push(['search: reason marks name, content with its place, meaning', list.includes('data-reason="name"') && list.includes('Content · Slide 7') && list.includes('Content · Line 4') && list.includes('data-reason="meaning"')]);
checks.push(['search: literal marks yellow, meaning marks turquoise', list.includes('data-mark="literal"') && list.includes('data-mark="meaning"') && list.includes('bg-surface-highlight') && list.includes('bg-brand/30')]);
checks.push(['search: the place of a hit as a path', list.includes('>Team<') && list.includes('>assets<')]);
checks.push(['search: weaker hits are folded with a count and Show', list.includes('9 weaker hits hidden') && list.includes('>Show<')]);
checks.push(['search: the wider place with more hits is offered', list.includes('18 hits in “Team”')]);
checks.push(['search: the preview with its matches and actions', list.includes('data-slot="file-search-preview"') && list.includes('1 match in this file') && list.includes('Show in folder')]);
checks.push([
  'search: the preview\'s picture, name and place are buttons (details, details, folder)',
  /<button type="button"[^>]*data-slot="file-search-preview-picture"[^>]*focus-visible:ring-2/.test(list) &&
    /<button type="button"[^>]*data-slot="file-search-preview-name"/.test(list) &&
    /<button type="button" aria-label="Show the folder Team › cards › assets"[^>]*data-slot="file-search-preview-place"/.test(list),
]);
checks.push(['search: the preview column is marked for its sticky rule (list view)', /<aside[^>]*data-file-search-preview-column=""/.test(list)]);
checks.push(['search: filters are buttons, not an open form', list.includes('data-slot="file-search-filters"') && !list.includes('type="date"')]);
checks.push(['search: the summary names the place and the time', list.includes('in assets') && list.includes('0.8 s')]);
checks.push([
  'search: no nested interactive element in a hit',
  options(list).length === 4 && options(list).every(inner => !/<(button|a|input|select|textarea)\b/.test(inner) && !/tabindex="0"/.test(inner)),
]);
const meaningPreview = render(h(FileSearch, searchProps({ q: 'spring prize' }, { places: { folder: done([docHits[3]], { count: 1 }) } })));
checks.push(['search: a meaning hit lists its further matches, each jumpable', meaningPreview.includes('2 matches in this file') && meaningPreview.includes('Line 19')]);
// a picture found by its AI caption: the caption is the whole reason, shown in full (a long one folded with "More")
const shortCaption = 'A realistic watercolour shows a face in close-up, the eyes closed. Soft light falls from the left.';
const longCaption = `${shortCaption} ${'Leaves blur in green and ochre behind it. '.repeat(8)}<b>not markup</b>`;
const captionPreview = render(
  h(FileSearch, searchProps({ q: 'face' }, { places: { folder: done([hit(31, 'IMG_0042.png', 'IMAGE', { rankClass: 'MEANING', matchedPart: 'DESCRIPTION', passage: shortCaption, meaningMatchText: 'A realistic watercolour shows a face in close-up, the eyes closed.' })], { count: 1 }) } }))
);
checks.push([
  'search: a caption match is shown in full, not cut after two lines, and without "More" when short',
  captionPreview.includes('data-slot="file-search-description-match"') && !captionPreview.includes('data-folded') && captionPreview.includes('Soft light falls from the left.') && !/aria-expanded="false"[^>]*>More</.test(captionPreview),
]);
const longCaptionPreview = render(
  h(FileSearch, searchProps({ q: 'face' }, { places: { folder: done([hit(32, 'IMG_0043.png', 'IMAGE', { rankClass: 'DESCRIPTION_WORDS', passage: longCaption })], { count: 1 }) } }))
);
checks.push([
  'search: a long description match starts folded with a "More" toggle; markup stays text',
  longCaptionPreview.includes('data-folded=""') && longCaptionPreview.includes('line-clamp-6') && /aria-expanded="false"[^>]*>More</.test(longCaptionPreview) && longCaptionPreview.includes('&lt;b&gt;not markup&lt;/b&gt;'),
]);

// ─── Pictures, names first, states ──────────────────────────────────────────────────────────────────────────────────
const eyes = [1, 2, 3, 4].map(id => hit(id, `body-eye-${id}.png`, 'IMAGE', { rankClass: 'MEANING', meaningMatchText: 'eye' }, { thumbnailUrl: `/thumb/${id}.webp` }));
const grid = render(h(FileSearch, searchProps({ q: 'auge' }, { places: { folder: done([...eyes, docHits[0]], { count: 5 }) } })));
checks.push(['search: the preview column is marked for its sticky rule (tile view)', /<aside[^>]*data-file-search-preview-column=""/.test(grid)]);
checks.push(['search: most hits pictures: the grid by itself', grid.includes('data-view="grid"') && grid.includes('data-thumbnail-url="/thumb/1.webp"')]);
checks.push(['search: the caption word marked by meaning in the name', /data-mark="meaning"[^>]*>eye</.test(grid)]);
// one minimum tile width in every layout (the pane decides the columns, not the viewport): a narrow pane shows fewer tiles
checks.push([
  'search: the picture grid fills its pane with tiles of one minimum width, no viewport column counts',
  /data-slot="file-search-hit-grid" class="[^"]*grid-cols-\[repeat\(auto-fill,minmax\(108px,1fr\)\)\]/.test(grid) && !/data-slot="file-search-hit-grid" class="[^"]*\b(sm|md|lg|xl):grid-cols-/.test(grid),
]);
// the picture grid's tiles draw the whole picture by default; the rows' 52 px squares cover; `tileImageFit: 'cover'` switches the tiles
const fitBoxes = (html, fit) => (html.match(new RegExp(`data-image-fit="${fit}"[^>]*aspect-\\[4/3\\]`, 'g')) ?? []).length;
const coverSearchGrid = render(h(FileSearch, { ...searchProps({ q: 'auge' }, { places: { folder: done([...eyes, docHits[0]], { count: 5 }) } }), tileImageFit: 'cover' }));
checks.push(['search: the picture tiles show the whole picture by default', fitBoxes(grid, 'contain') === 4 && fitBoxes(grid, 'cover') === 0]);
checks.push(['search: tileImageFit cover switches the picture tiles', fitBoxes(coverSearchGrid, 'cover') === 4 && fitBoxes(coverSearchGrid, 'contain') === 0]);
const plainTile = render(h(FileSearchHitTile, { hit: { name: 'a.png', thumbnailUrl: '/t.webp', isPicture: true, placePath: [] } }));
const plainRow = render(h(FileSearchHitRow, { hit: { name: 'a.png', thumbnailUrl: '/t.webp', isPicture: true, placePath: [] } }));
const coverPlainTile = render(h(FileSearchHitTile, { hit: { name: 'a.png', thumbnailUrl: '/t.webp', isPicture: true, placePath: [] }, imageFit: 'cover' }));
checks.push([
  'search-hit: a tile contains its picture by default, covers with imageFit; a row covers',
  /<img[^>]*class="size-full object-contain"/.test(plainTile) && /<img[^>]*class="size-full object-cover"/.test(coverPlainTile) && /<img[^>]*class="size-full object-cover"/.test(plainRow),
]);
const names = render(h(FileSearch, searchProps({ q: 'cards' }, { places: { folder: { status: 'searching', phase: 'names', hits: [docHits[2]] } } })));
checks.push(['search: name hits first, content and meaning still coming', names.includes('In the name') && names.includes('Content and meaning') && names.includes('aria-busy="true"')]);
const elsewhere = render(h(FileSearch, searchProps({ q: 'invoice' }, { places: { folder: done([], { count: 0 }), area: done([], { count: 6 }), all: done([], { count: 11 }), drives: done([], { count: 23 }) } })));
checks.push(['search: nothing here but elsewhere, with the places that have hits', elsewhere.includes('Nothing in “assets” matches “invoice”') && elsewhere.includes('6 hits in “Team”') && elsewhere.includes('23 hits in “Connected drives”')]);
const nothing = render(
  h(
    FileSearch,
    searchProps(
      { q: 'quantum physics', families: 'PDF' },
      { places: { folder: done([], { count: 0, unreadable: { total: 44, scannedPdfs: 3, picturesWithoutDescription: 41 } }), area: done([], { count: 0 }), all: done([], { count: 0 }), drives: done([], { count: 0 }) } },
      { onAsk: () => {} }
    )
  )
);
checks.push(['search: really nothing, with clear filters and the assistant', nothing.includes('Nothing found for “quantum physics”') && nothing.includes('Clear filters') && nothing.includes('Ask the assistant')]);
checks.push(['search: files the search cannot read yet are named', nothing.includes('3 scanned PDFs without text and 41 pictures without a description')]);
const driveDown = render(h(FileSearch, searchProps({ q: 'plan', place: 'drives' }, { places: { drives: { status: 'error', hits: [], note: 'The drive does not answer.', onRetry: () => {} } } })));
checks.push(['search: a failing drive names itself and offers a retry', driveDown.includes('could not be searched') && driveDown.includes('Try again')]);

// ─── Understanding the words; a question ────────────────────────────────────────────────────────────────────────────
const understood = render(
  h(
    FileSearch,
    searchProps(
      { q: 'lernkraten' },
      { places: { folder: done([docHits[2]], { count: 1, didYouMean: 'lernkarten', recognizedFilters: [{ filterName: 'kinds', value: 'PDF', queryText: 'pdf', label: 'Type: PDF' }] }) } }
    ),
    ...[]
  )
);
checks.push(['search: did you mean', understood.includes('data-slot="file-search-correction"') && understood.includes('lernkarten')]);
checks.push(['search: recognised filters as chips in the field', understood.includes('Type: PDF')]);
const question = render(h(FileSearch, searchProps({ q: 'What can I win in spring?' }, { places: { folder: done(docHits, { count: 4 }) } }, { onAsk: () => {} })));
checks.push(['search: a question offers the assistant', question.includes('data-slot="file-search-ask"') && question.includes('Matches the meaning')]);
const questionWithoutAssistant = render(h(FileSearch, searchProps({ q: 'What can I win in spring?' }, { places: { folder: done(docHits, { count: 4 }) } })));
// a question over pictures: the banner spans the whole row above the picture grid, never one tile cell of it
const questionOverPictures = render(h(FileSearch, searchProps({ q: 'Which picture shows an eye?' }, { places: { folder: done(eyes, { count: 4 }) } }, { onAsk: () => {} })));
const pictureGridStart = questionOverPictures.indexOf('data-slot="file-search-hit-grid"');
const askBannerStart = questionOverPictures.indexOf('data-slot="file-search-ask"');
checks.push([
  'search: the assistant banner spans the whole row in the picture grid view',
  questionOverPictures.includes('data-view="grid"') &&
    pictureGridStart !== -1 &&
    askBannerStart !== -1 &&
    askBannerStart < pictureGridStart &&
    /class="[^"]*\bcol-span-full\b[^"]*" data-slot="file-search-ask"/.test(questionOverPictures),
]);
checks.push(['search: no assistant, no banner', !questionWithoutAssistant.includes('data-slot="file-search-ask"')]);

// ─── Stage-2 fields missing: nothing breaks, nothing is invented ────────────────────────────────────────────────────
const bare = render(h(FileSearch, searchProps({ q: 'spring' }, { places: { folder: done(docHits.map(entry => ({ ...entry, rankClass: null, matchedBy: 'WORDS' }))) } })));
checks.push(['search: without counts no counter, the list still shows', (bare.match(/role="option"/g) ?? []).length === 4 && !bare.includes('weaker hits hidden') && !/tabular-nums group-aria-selected/.test(bare)]);
checks.push(['search: without suggestion and recognised filters no line, no chip', !bare.includes('file-search-correction') && !bare.includes('Type: PDF')]);
checks.push(['search: without a picture the family icon', !bare.includes('<img')]);
checks.push(['search: without type counts the type button has no counters', bare.includes('data-slot="file-search-filters"')]);

// ─── The start panel, foreign text ──────────────────────────────────────────────────────────────────────────────────
const start = render(h(FileSearch, { ...searchProps({}, { places: {} }), request: null }));
checks.push(['search: the start panel while the field is empty', start.includes('data-slot="file-search-start"') && start.includes('Recent searches') && start.includes('Pictures') && start.includes('Show in folder') && !start.includes('role="listbox"')]);
const hostile = render(h(FileSearch, searchProps({ q: 'x' }, { places: { folder: done([hit(9, '<img src=x onerror=alert(1)>.txt', 'TEXT', { passage: '<script>alert(1)</script>', passageHighlights: [{ start: 1, length: 6 }] })]) } })));
checks.push(['search: names and passages are text, never markup', !hostile.includes('<script>') && !hostile.includes('<img src=x') && hostile.includes('&lt;img src=x') && hostile.includes('&lt;')]);

// ─── ./search-hit alone: plain props, no provider, own labels ───────────────────────────────────────────────────────
const plainHit = { name: 'Lernkarten.pdf', placePath: ['Team', 'cards'], rankClass: 'ALL_WORDS', nameHighlights: [{ start: 0, length: 10 }], passage: 'the eye · das Auge', passageHighlights: [{ start: 13, length: 4 }], page: 3, thumbnailUrl: '/p/1.webp' };
const alone = renderToStaticMarkup(h(FileSearchHitRow, { hit: plainHit, role: 'option', 'aria-selected': true, labels: { name: 'Name', content: 'Inhalt', meaning: 'Bedeutung', location: location => `S. ${location.number}` } }));
checks.push(['search-hit: the row renders without a provider, with the host labels', alone.includes('Inhalt · S. 3') && alone.includes('data-mark="literal"') && alone.includes('role="option"') && alone.includes('>cards<')]);
checks.push(['search-hit: no interactive element inside the row', !/<(button|a|input)\b/.test(alone)]);
const aloneTile = renderToStaticMarkup(h(FileSearchHitTile, { hit: { ...plainHit, isPicture: true } }));
checks.push(['search-hit: the tile shows the picture and the marked name', aloneTile.includes('src="/p/1.webp"') && aloneTile.includes('data-mark="literal"')]);
// the middle cut never leaves its box: the head keeps room for its ellipsis, the end shrinks last and cuts with an ellipsis
const longTile = renderToStaticMarkup(h(FileSearchHitTile, { hit: { ...plainHit, name: '2026-12-13 body feelings confusion.png', nameHighlights: [], isPicture: true } }));
checks.push([
  'search-hit: the tile name is cut in the middle and its end may shrink too (no overflow into the next tile)',
  /<span class="min-w-\[1\.25em\] truncate">[^]*?2026-12-13 body feelings c<\/span><\/span><span class="min-w-0 shrink-\[0\.001\] overflow-hidden text-ellipsis whitespace-pre"><span>onfusion\.png<\/span><\/span>/.test(longTile) &&
    !longTile.includes('shrink-0 whitespace-pre'),
]);
// ─── 0.22.0: corrections, filter-only answers, failures, hits past the passages ──────────────────────────────────
const corrected = render(
  h(FileSearch, { ...searchProps({ q: 'lernkartne' }, { places: { folder: done(docHits.slice(0, 2), { count: 2, correctedQuery: 'lernkarten', originalQueryHadNoHits: true }) } }), onSearchLiteral: () => {} })
);
checks.push(['search: a corrected query: "Showing results for X · Search for Y instead"', corrected.includes('data-correction="corrected"') && corrected.includes('Showing results for') && corrected.includes('lernkarten') && corrected.includes('>lernkartne<') && corrected.includes('instead')]);
const suggested = render(h(FileSearch, searchProps({ q: 'lernkartne' }, { places: { folder: done(docHits.slice(0, 1), { count: 1, didYouMean: 'lernkarten' }) } })));
checks.push(['search: only a suggestion: "Did you mean Y?"', suggested.includes('data-correction="suggested"') && suggested.includes('Did you mean')]);
const uncertain = render(h(FileSearch, searchProps({ q: 'zebra' }, { places: { folder: done([docHits[3]], { count: 1, isMeaningUncertain: true }) } })));
checks.push(['search: meaning hits that are only guesses carry a quiet note', uncertain.includes('data-slot="file-search-uncertain"')]);
const plainNames = [1, 2, 3].map(id => hit(id, `report-${id}.pdf`, 'PDF'));
const filterOnly = render(h(FileSearch, searchProps({ q: '', families: 'PDF' }, { places: { folder: done(plainNames, { count: 3, orderedBy: 'MODIFIED' }) } })));
checks.push(['search: a filter without words lists newest first, without reason marks', filterOnly.includes('Newest first') && !filterOnly.includes('data-reason=') && !filterOnly.includes('Best first')]);
const failedPlace = render(
  h(FileSearch, searchProps({ q: 'logo' }, { places: { folder: { status: 'error', hits: [], errorDetail: 'DDD\\Infrastructure\\Exceptions\\InternalErrorException: boom', onRetry: () => {} }, area: { status: 'searching', hits: [] } } }, { showErrorDetails: false }))
);
checks.push(['search: a failed place: a plain sentence and Try again, never a class name', failedPlace.includes('could not be searched') && failedPlace.includes('Try again') && !failedPlace.includes('InternalErrorException') && !failedPlace.includes('boom')]);
const failedAdmin = render(
  h(FileSearch, searchProps({ q: 'logo' }, { places: { folder: { status: 'error', hits: [], errorDetail: 'InternalErrorException: boom', onRetry: () => {} } } }, { showErrorDetails: true }))
);
checks.push(['search: an admin screen keeps the raw failure behind Details', failedAdmin.includes('data-slot="file-search-error-detail"') && failedAdmin.includes('InternalErrorException: boom')]);
const unasked = render(h(FileSearch, searchProps({ q: 'logo' }, { places: { folder: done(plainNames, { count: 3 }) } })));
checks.push(['search: a place nobody asked shows no spinner', !unasked.includes('animate-spin')]);
const noCounts = render(h(FileSearch, searchProps({ q: 'logo' }, { places: { folder: done(plainNames, { count: 3 }), area: done([], { count: null }) } })));
const areaTab = /data-place="area"[\s\S]*?<\/button>/.exec(noCounts)?.[0] ?? '';
checks.push(['search: counts skipped by the host: the tab without a number, no spinner', areaTab !== '' && !areaTab.includes('tabular-nums') && !noCounts.includes('animate-spin')]);
const atLeast = render(h(FileSearch, searchProps({ q: 'logo' }, { places: { folder: done(plainNames, { count: 3 }), all: done([], { count: 40, countIsAtLeast: true }) } })));
checks.push(['search: a count the host stopped counting shows "40+"', /40<!-- -->\+|40\+/.test(atLeast)]);
const pastPassages = Array.from({ length: 30 }, (_, index) =>
  hit(100 + index, `notes-${index}.md`, 'TEXT', index < 20 ? { rankClass: 'ALL_WORDS', passage: `the words ${index}`, passageHighlights: [{ start: 4, length: 5 }], line: index + 1 } : { rankClass: 'ALL_WORDS' })
);
const longList = render(h(FileSearch, searchProps({ q: 'words' }, { places: { folder: done(pastPassages, { count: 30 }) } })));
const longOptions = options(longList);
checks.push([
  'search: hits past the first 20 (no passage) show name, place and reason, no empty snippet, no "undefined"',
  longOptions.length === 30 && !longList.includes('undefined') && longOptions.slice(20).every(option => option.includes('data-reason="content"') && !option.includes('Line') && !option.includes('line-clamp-2'))
]);
const translated = render(h(FileSearch, searchProps({ q: 'auge' }, { places: { folder: done([hit(7, 'anatomy.pdf', 'PDF', { rankClass: 'TRANSLATED_WORDS', translatedTerm: 'eye', passage: 'the eye', page: 2 }), hit(8, 'cat.jpg', 'IMAGE', { rankClass: 'DESCRIPTION_WORDS' })], { count: 2 }) } })));
checks.push(['search: reasons "via translation: eye" and "In the description"', translated.includes('via translation: eye') && translated.includes('In the description')]);
const named = render(h(FileSearch, searchProps({ q: 'what is the prize?' }, { places: { folder: done(docHits, { count: 4 }) } }, { onAsk: () => {}, assistantName: 'Mia' })));
checks.push(['search: the assistant button carries the assistant name', named.includes('Ask Mia') && !named.includes('>Ask the assistant<')]);
const longEyes = [1, 2, 3].map(id => hit(id, `2026-12-13 anatomy poster eye final-${id}.png`, 'IMAGE', { rankClass: 'MEANING', meaningMatchText: 'eye' }, { thumbnailUrl: `/thumb/${id}.webp` }));
const tile = render(h(FileSearch, searchProps({ q: 'auge' }, { places: { folder: done(longEyes, { count: 3 }) } })));
checks.push(['search: a tile name is one line cut in the middle, its end visible', tile.includes('title="2026-12-13 anatomy poster eye final-1.png"') && tile.includes('whitespace-pre') && tile.includes('final-1.png<')]);

// the source, space, uploaded-by, created and origin filters: off unless the host sets them; a source that did not
// apply a filter is named above the list
const sourcesView = { ownSpaces: [{ key: '1', label: 'Team' }, { key: '2', label: 'Sales' }], connectedDrives: [{ key: '10', label: 'Google Drive · Shared' }] };
const filterOptions = { sources: { connectedDriveKeys: ['10'] }, spaces: true, uploadedByMe: true, created: true, origins: true };
const unfiltered = render(h(FileSearch, { ...searchProps({ q: 'plan', place: 'all' }, { places: { all: done(docHits, { count: 4 }) } }), sources: sourcesView }));
checks.push(['search: no source or further filter without the host option', !unfiltered.includes('data-slot="file-search-source-filter"') && !unfiltered.includes('data-slot="file-search-origin-filter"')]);
const filtered = render(
  h(FileSearch, {
    ...searchProps({ q: 'plan', place: 'all', sources: 'own', spaces: '2', mine: '1', origins: 'AGENT' }, { places: { all: done(docHits, { count: 4 }) } }, { filters: filterOptions }),
    sources: sourcesView,
  })
);
checks.push([
  'search: source, space, uploaded-by, created and origin filters with the chosen values',
  filtered.includes('Source: Own drive') && filtered.includes('Spaces: Sales') && filtered.includes('Uploaded by: Me') && filtered.includes('data-slot="file-search-created-filter"') && filtered.includes('Origin: Agent')
]);
const drivesOnly = render(
  h(FileSearch, {
    ...searchProps(
      { q: 'plan', place: 'drives', sources: '10', mine: '1' },
      { places: { drives: done(docHits, { count: 4, unappliedFilters: [{ sourceLabel: 'Google Drive · Shared', filters: ['createdByMe', 'origin'] }] }) } },
      { filters: filterOptions }
    ),
    sources: sourcesView,
  })
);
checks.push(['search: one connected drive chosen, no space filter (it narrows our spaces only)', drivesOnly.includes('Source: Google Drive · Shared') && !drivesOnly.includes('data-slot="file-search-space-filter"')]);
checks.push(['search: a drive that did not apply filters is named', drivesOnly.includes('data-slot="file-search-unapplied-filters"') && drivesOnly.includes('Google Drive · Shared: Uploaded by me, Origin not applied')]);

checks.push(['no list child without a key in any rendered state', keyWarnings.length === 0]);
if (keyWarnings.length > 0) consoleError(keyWarnings.join('\n'));

let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}`);
  if (!passed) failed = true;
}
if (failed) process.exit(1);
