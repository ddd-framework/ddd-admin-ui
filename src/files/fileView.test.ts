import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseCsv } from './csvPreview.ts';
import {
  extensionOf,
  fileAreaGroupLabelBesideNameOf,
  fileFamilyOfContentType,
  fileFamilyOfExtension,
  fileNameStem,
  codeLanguageOfExtension,
  filePreviewDispositionOf,
  filePreviewDirectUrlOf,
  filePreviewKind,
  fileThumbnailUrlOf,
  fileTileSizesOf,
  fileTileImageClassOf,
  DEFAULT_FILE_TILE_IMAGE_FIT,
  FILE_TILE_GRID_CLASS,
  FILE_TILE_MEDIA_ASPECT_CLASS,
  FILE_TILE_MIN_WIDTH_PX,
  FILE_TILE_MIN_WIDTH_VARIABLE,
  fileTileSrcSetOf,
  fileTileUrlOf,
  fileTileExcerptOf,
  FILE_TILE_EXCERPT_MAX_CHARACTERS,
  FILE_TILE_EXCERPT_MAX_LINES,
  filePreviewVariantOf,
  isTextPreviewKind,
  folderDepth,
  folderPath,
  folderSubtreeHeight,
  folderSubtreeIds,
  type FolderView,
  formatBytes,
  personWithOnBehalfOf,
  sameFileId,
} from './fileView.ts';
import { bulkLinkChanges, initialLinkStates, linkSetOf } from './linkSelection.ts';

const folders: FolderView[] = [
  { id: 1, areaKey: 'a', parentId: null, name: 'Reports' },
  { id: 2, areaKey: 'a', parentId: 1, name: '2026' },
  { id: 3, areaKey: 'a', parentId: 2, name: 'Q1' },
  { id: 'x', areaKey: 'a', parentId: null, name: 'Other' },
];

describe('file view helpers', () => {
  it('draws a person with the account they acted for', () => {
    const t = (text: string, options?: { replacements?: Record<string, string | number> }) =>
      text.replace('%name%', String(options?.replacements?.name ?? ''));
    assert.equal(personWithOnBehalfOf('Staff', 'Partner GmbH', t), 'Staff (on behalf: Partner GmbH)');
    assert.equal(personWithOnBehalfOf('Ann', null, t), 'Ann');
    assert.equal(personWithOnBehalfOf(null, 'Partner GmbH', t), null);
  });

  it('compares ids as text', () => {
    assert.equal(sameFileId(2, '2'), true);
    assert.equal(sameFileId(null, null), true);
    assert.equal(sameFileId(null, 0), false);
  });

  it('walks the folder tree with number and string ids', () => {
    assert.deepEqual(
      folderPath(folders, '3').map(folder => folder.name),
      ['Reports', '2026', 'Q1']
    );
    assert.equal(folderDepth(folders, 3), 3);
    assert.equal(folderDepth(folders, null), 0);
    assert.deepEqual([...folderSubtreeIds(folders, 1)].sort(), ['1', '2', '3']);
    assert.equal(folderSubtreeHeight(folders, 1), 3);
  });

  it('shows a vector file only as the picture the server sanitised', () => {
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg', hasSanitizedImage: true }), 'sanitized-image');
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'SVG', hasSanitizedImage: true }), 'sanitized-image');
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg', hasSanitizedImage: false }), 'none');
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg' }), 'none', 'old servers and files without a copy: no preview');
    // neither a thumbnail nor a PDF rendition makes the uploaded bytes of a vector file a preview
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg', thumbnailUrl: 'https://cdn/x.svg' }), 'none');
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg', hasPdfRendition: true }), 'none');
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg', thumbnailUrl: 'https://cdn/x.svg', hasSanitizedImage: true }), 'sanitized-image');
    // the fact belongs to vector files: it turns no other file into a picture
    assert.equal(filePreviewKind({ family: 'TEXT', extension: 'html', hasSanitizedImage: true }), 'none');
    assert.equal(filePreviewKind({ family: 'OTHER', extension: 'svgz', hasSanitizedImage: true }), 'none');
    assert.equal(filePreviewKind({ family: 'IMAGE', extension: 'png', hasSanitizedImage: true }), 'image');
    assert.equal(isTextPreviewKind('sanitized-image'), false, 'never read as text, so never edited in place');
  });

  it('asks the release gate for the sanitised picture and for nothing else of a vector file', () => {
    assert.equal(filePreviewVariantOf('sanitized-image'), 'SANITIZED_IMAGE');
    assert.equal(filePreviewDispositionOf('sanitized-image'), 'inline');
    assert.equal(filePreviewVariantOf('pdf-rendition'), 'PDF_RENDITION');
    for (const kind of ['image', 'pdf', 'markdown', 'code', 'text', 'csv', 'video', 'audio'] as const) {
      assert.equal(filePreviewVariantOf(kind), 'PREVIEW', kind);
    }
    assert.equal(filePreviewDispositionOf('image'), 'inline');
    assert.equal(filePreviewDispositionOf('pdf'), 'inline');
    assert.equal(filePreviewDispositionOf('pdf-rendition'), 'inline');
    for (const kind of ['markdown', 'code', 'text', 'csv', 'video', 'audio', 'none'] as const) {
      assert.equal(filePreviewDispositionOf(kind), 'attachment', kind);
    }
  });

  it('previews only safe types', () => {
    assert.equal(filePreviewKind({ family: 'IMAGE', extension: 'png' }), 'image');
    assert.equal(filePreviewKind({ family: 'IMAGE', extension: 'heic' }), 'none');
    assert.equal(filePreviewKind({ family: 'IMAGE', extension: 'heic', thumbnailUrl: 'https://cdn/x.webp' }), 'none', 'a thumbnail never says the browser shows the original');
    assert.equal(filePreviewKind({ family: 'IMAGE', extension: 'heic', previewUrl: '/content/p' }), 'image', 'the server\'s large picture stands in');
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg', previewUrl: '/content/p' }), 'image');
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg', previewUrl: '/content/p', hasSanitizedImage: true }), 'sanitized-image');
    assert.equal(filePreviewDirectUrlOf({ previewUrl: '/content/p' }, 'image'), '/content/p');
    assert.equal(filePreviewDirectUrlOf({ previewUrl: '/content/p' }, 'sanitized-image'), null);
    assert.equal(filePreviewDirectUrlOf({}, 'image'), null, 'without a preview the original is fetched');
    // an older version (FilePreview judges it without the current version's previewUrl): no raw SVG or HEIC as a picture
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg', previewUrl: null }), 'none');
    assert.equal(filePreviewKind({ family: 'IMAGE', extension: 'heic', thumbnailUrl: 'https://cdn/x.webp', previewUrl: null }), 'none');
    assert.equal(fileTileUrlOf({ tileUrl: '/t', thumbnailUrl: '/s' }), '/t');
    assert.equal(fileTileUrlOf({ thumbnailUrl: '/s' }), '/s');
    assert.equal(fileTileUrlOf({ isFolder: true, tileUrl: '/t' }), null);
    assert.equal(fileThumbnailUrlOf({ tileUrl: '/t', thumbnailUrl: '/s' }), '/s');
    assert.equal(fileThumbnailUrlOf({ tileUrl: '/t' }), '/t');
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg' }), 'none', 'an SVG the server sanitised no copy of never renders in the browser');
    // an Office document the server renders as a PDF: every page, not the first page's picture
    assert.equal(filePreviewKind({ family: 'DOCUMENT', extension: 'docx', hasPdfRendition: true }), 'pdf-rendition');
    assert.equal(filePreviewKind({ family: 'DOCUMENT', extension: 'docx', hasPdfRendition: true, thumbnailUrl: 'https://cdn/x.webp' }), 'pdf-rendition');
    assert.equal(filePreviewKind({ family: 'DOCUMENT', extension: 'docx' }), 'none');
    assert.equal(filePreviewKind({ family: 'PDF', extension: 'pdf', hasPdfRendition: true }), 'pdf', 'a PDF is its own preview');
    assert.equal(filePreviewKind({ family: 'PDF', extension: 'pdf' }), 'pdf');
    assert.equal(filePreviewKind({ family: 'SPREADSHEET', extension: 'csv' }), 'csv');
    assert.equal(filePreviewKind({ family: 'TEXT', extension: 'html' }), 'none', 'HTML is never shown as text or markup');
    assert.equal(filePreviewKind({ family: 'VECTOR', extension: 'svg', thumbnailUrl: 'https://cdn/x.png' }), 'none', 'a vector file has no inline picture');
    assert.equal(filePreviewKind({ family: 'TEXT', extension: 'md' }), 'markdown');
    assert.equal(filePreviewKind({ family: 'TEXT', extension: 'txt' }), 'text');
    assert.equal(filePreviewKind({ family: 'TEXT', extension: 'JSON' }), 'code');
    assert.equal(filePreviewKind({ family: 'OTHER', extension: 'ts' }), 'code');
    assert.equal(filePreviewKind({ family: 'VIDEO', extension: 'mp4' }), 'video');
    assert.equal(filePreviewKind({ family: 'VIDEO', extension: 'avi' }), 'none', 'a container no browser plays');
    assert.equal(filePreviewKind({ family: 'AUDIO', extension: 'mp3' }), 'audio');
    assert.equal(codeLanguageOfExtension('TSX'), 'typescript');
    assert.equal(codeLanguageOfExtension('html'), null);
    assert.equal(isTextPreviewKind('markdown'), true);
    assert.equal(isTextPreviewKind('pdf'), false);
  });

  it('splits names and formats sizes', () => {
    assert.equal(extensionOf('Budget 2026.XLSX'), 'xlsx');
    assert.equal(extensionOf('.env'), '');
    assert.equal(fileNameStem('Budget 2026.xlsx', 'xlsx'), 'Budget 2026');
    assert.equal(formatBytes(1536), '1.5 KB');
    assert.equal(formatBytes(undefined), '—');
    assert.equal(fileFamilyOfContentType('image/svg+xml'), 'VECTOR');
    assert.equal(fileFamilyOfContentType('application/pdf; charset=binary'), 'PDF');
    assert.equal(fileFamilyOfContentType(null), null);
  });

  it('sorts extensions and types into the families of the drive (CODE, AUDIO)', () => {
    assert.equal(fileFamilyOfExtension('JSON'), 'CODE');
    assert.equal(fileFamilyOfExtension('yml'), 'CODE');
    assert.equal(fileFamilyOfExtension('html'), 'CODE');
    assert.equal(fileFamilyOfExtension('md'), 'TEXT');
    assert.equal(fileFamilyOfExtension('flac'), 'AUDIO');
    assert.equal(fileFamilyOfExtension('tsv'), 'SPREADSHEET');
    assert.equal(fileFamilyOfExtension('numbers'), 'SPREADSHEET');
    assert.equal(fileFamilyOfExtension('unknown'), 'OTHER');
    assert.equal(fileFamilyOfContentType('application/json; charset=utf-8'), 'CODE');
    assert.equal(fileFamilyOfContentType('text/html'), 'CODE');
    assert.equal(fileFamilyOfContentType('text/plain'), 'TEXT');
    assert.equal(fileFamilyOfContentType('text/rtf'), 'DOCUMENT');
    assert.equal(fileFamilyOfContentType('application/ogg'), 'AUDIO');
  });

  it('reads CSV without evaluating anything', () => {
    assert.deepEqual(parseCsv('a;b\n"=1+1";"x""y"\n'), [
      ['a', 'b'],
      ['=1+1', 'x"y'],
    ]);
  });

  it('computes link sets and bulk changes', () => {
    const files = [
      { links: [{ kind: 'project', id: 1, name: 'A' }] },
      { links: [{ kind: 'project', id: 1, name: 'A' }, { kind: 'customer', id: 'c7', name: 'B' }] },
    ];
    const initial = initialLinkStates(files);
    assert.equal(initial.get('project:1'), true);
    assert.equal(initial.get('customer:c7'), 'indeterminate');
    const next = new Map(initial);
    next.set('customer:c7', true);
    next.set('project:1', false);
    const change = bulkLinkChanges([10, 11], initial, next);
    assert.deepEqual(change.add, [{ kind: 'customer', id: 'c7' }]);
    assert.deepEqual(change.remove, [{ kind: 'project', id: '1' }]);
    assert.deepEqual(linkSetOf(new Map([['project:1', true]]), new Map([['project:1', { kind: 'project', id: 1 }]])).links, [{ kind: 'project', id: 1 }]);
  });
});

describe('fileAreaGroupLabelBesideNameOf', () => {
  it('keeps a group label that differs from the name', () => {
    assert.equal(fileAreaGroupLabelBesideNameOf({ name: 'Marketing', groupLabel: 'Customers' }), 'Customers');
  });

  it('drops a group label that repeats the name, trimmed and case ignored', () => {
    assert.equal(fileAreaGroupLabelBesideNameOf({ name: 'Library', groupLabel: 'Library' }), null);
    assert.equal(fileAreaGroupLabelBesideNameOf({ name: 'Library ', groupLabel: '  library' }), null);
    assert.equal(fileAreaGroupLabelBesideNameOf({ name: 'Bibliothek', groupLabel: 'BIBLIOTHEK' }), null);
  });

  it('answers null without a group label', () => {
    assert.equal(fileAreaGroupLabelBesideNameOf({ name: 'Library' }), null);
    assert.equal(fileAreaGroupLabelBesideNameOf({ name: 'Library', groupLabel: null }), null);
    assert.equal(fileAreaGroupLabelBesideNameOf({ name: 'Library', groupLabel: '   ' }), null);
  });

  it('returns the label trimmed', () => {
    assert.equal(fileAreaGroupLabelBesideNameOf({ name: 'Offers', groupLabel: ' Google Drive ' }), 'Google Drive');
  });
});

describe('tile picture sizes', () => {
  const landscape = [
    { url: '/c/tile', width: 960, height: 720 },
    { url: '/c/thumb', width: 320, height: 240 },
  ];

  it('lists the sizes smallest first as srcset', () => {
    assert.equal(fileTileSrcSetOf({ tileSources: landscape }), '/c/thumb 320w, /c/tile 960w');
  });

  it('draws one URL for a folder, one size or none', () => {
    assert.equal(fileTileSrcSetOf({ isFolder: true, tileSources: landscape }), null);
    assert.equal(fileTileSrcSetOf({ tileSources: [landscape[0]!] }), null);
    assert.equal(fileTileSrcSetOf({ tileSources: null }), null);
    assert.equal(fileTileSrcSetOf({}), null);
    // two URLs of the same width are one size
    assert.equal(fileTileSrcSetOf({ tileSources: [landscape[0]!, { url: '/c/other', width: 960, height: 720 }] }), null);
  });

  it('leaves out a size whose URL would break the srcset or whose size is unknown', () => {
    assert.equal(fileTileSrcSetOf({ tileSources: [landscape[0]!, { url: '/c/a b', width: 320, height: 240 }] }), null);
    assert.equal(fileTileSrcSetOf({ tileSources: [landscape[0]!, { url: '/c/a,b', width: 320, height: 240 }] }), null);
    assert.equal(fileTileSrcSetOf({ tileSources: [landscape[0]!, { url: '/c/t', width: 0, height: 240 }] }), null);
  });

  it('sizes a covering picture by the width it is drawn at', () => {
    // a 401 x 132 cell: a 4:3 picture is drawn 401 px wide (its height overflows and is cut)
    assert.equal(fileTileSizesOf({ tileSources: landscape }, 401, 132, 'cover'), '401px');
    // a panorama is drawn as high as the cell, wider than it
    assert.equal(fileTileSizesOf({ tileSources: [{ url: '/p', width: 960, height: 240 }] }, 401, 132, 'cover'), '528px');
    // a portrait picture fills the width
    assert.equal(fileTileSizesOf({ tileSources: [{ url: '/p', width: 540, height: 960 }] }, 240.4, 132, 'cover'), '241px');
  });

  it('sizes a contained picture (the default) by the width it is drawn at inside the cell', () => {
    // a 240 x 180 cell (4:3): a 4:3 picture fills it
    assert.equal(fileTileSizesOf({ tileSources: landscape }, 240, 180), '240px');
    // a panorama fills the width, its height is smaller than the cell
    assert.equal(fileTileSizesOf({ tileSources: [{ url: '/p', width: 960, height: 240 }] }, 240, 180), '240px');
    // a portrait picture (or a page) is as high as the cell and narrower than it: 180 * 540 / 960
    assert.equal(fileTileSizesOf({ tileSources: [{ url: '/p', width: 540, height: 960 }] }, 240, 180), '102px');
    // never wider than what cover would draw
    assert.equal(fileTileSizesOf({ tileSources: [{ url: '/p', width: 540, height: 960 }] }, 240, 180, 'contain'), '102px');
    assert.equal(fileTileSizesOf({ tileSources: [{ url: '/p', width: 540, height: 960 }] }, 240, 180, 'cover'), '240px');
  });

  it('has no sizes before the cell is measured', () => {
    assert.equal(fileTileSizesOf({ tileSources: landscape }, 0, 132), null);
    assert.equal(fileTileSizesOf({ tileSources: [] }, 401, 132), null);
  });
});

describe('tile picture fit', () => {
  it('shows the whole picture by default, also a PDF or Office first page', () => {
    assert.equal(DEFAULT_FILE_TILE_IMAGE_FIT, 'contain');
    assert.equal(fileTileImageClassOf({ family: 'IMAGE', extension: 'jpg' }), 'object-contain');
    assert.equal(fileTileImageClassOf({ family: 'PDF', extension: 'pdf' }), 'object-contain');
    assert.equal(fileTileImageClassOf({ family: 'DOCUMENT', extension: 'docx' }, 'contain'), 'object-contain');
  });

  it('covers with the switch; a page keeps its top', () => {
    assert.equal(fileTileImageClassOf({ family: 'IMAGE', extension: 'jpg' }, 'cover'), 'object-cover');
    assert.equal(fileTileImageClassOf({ family: 'PDF', extension: 'pdf' }, 'cover'), 'object-cover object-top');
  });

  it('fills the grid by a minimum tile width, in a fixed media shape', () => {
    assert.equal(FILE_TILE_MIN_WIDTH_PX, 200);
    assert.equal(FILE_TILE_MIN_WIDTH_VARIABLE, '--file-tile-min-width');
    assert.match(FILE_TILE_GRID_CLASS, /grid-cols-\[repeat\(auto-fill,minmax\(min\(100%,var\(--file-tile-min-width,200px\)\),1fr\)\)\]/);
    assert.ok(FILE_TILE_GRID_CLASS.includes(`var(${FILE_TILE_MIN_WIDTH_VARIABLE},${String(FILE_TILE_MIN_WIDTH_PX)}px)`));
    assert.doesNotMatch(FILE_TILE_GRID_CLASS, /grid-cols-\d/);
    assert.equal(FILE_TILE_MEDIA_ASPECT_CLASS, 'aspect-[4/3]');
  });
});

describe('fileTileExcerptOf', () => {
  it('gives the first lines of a text file without a picture, as plain text', () => {
    assert.equal(fileTileExcerptOf({ previewExcerpt: '# Notes\n<script>alert(1)</script>\n\n' }), '# Notes\n<script>alert(1)</script>');
    assert.equal(fileTileExcerptOf({ previewExcerpt: 'a\r\nb' }), 'a\nb');
  });
  it('lets a picture win, and gives nothing for folders, blanks and older servers', () => {
    assert.equal(fileTileExcerptOf({ previewExcerpt: 'text', tileUrl: '/t' }), null);
    assert.equal(fileTileExcerptOf({ previewExcerpt: 'text', thumbnailUrl: '/s' }), null);
    assert.equal(fileTileExcerptOf({ previewExcerpt: 'text', isFolder: true }), null);
    assert.equal(fileTileExcerptOf({ previewExcerpt: ' \n\t' }), null);
    assert.equal(fileTileExcerptOf({ previewExcerpt: null }), null);
    assert.equal(fileTileExcerptOf({}), null);
  });
  it('cuts to the lines and characters a tile draws', () => {
    const lines = Array.from({ length: 20 }, (_, index) => `line ${index}`).join('\n');
    assert.equal(fileTileExcerptOf({ previewExcerpt: lines })?.split('\n').length, FILE_TILE_EXCERPT_MAX_LINES);
    assert.equal(Array.from(fileTileExcerptOf({ previewExcerpt: '\u00e4'.repeat(1000) }) ?? '').length, FILE_TILE_EXCERPT_MAX_CHARACTERS);
  });
});
