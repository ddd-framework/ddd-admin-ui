// The ./files manager (server render) on the sample payloads of ./showcase through the static adapter: folders before
// files, the table's columns follow the capabilities (links only with `links`, the trash node only with `trash`), the
// scan badge of a file being checked, the working-copy badge, the quota pill, and WriteAccessProvider disables the
// upload with its reason; the upload tray's done line follows the scan state of the uploaded file's row.
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createStaticFileManagerAdapter, FileCard, FileManager, FilePreview, FilePreviewWaiting, ImagePreview, UploadTray } from '@mgamadeus/ddd-admin-ui/files';
import { WriteAccessProvider } from '@mgamadeus/ddd-admin-ui/logic';
import { AdminUiProvider } from '@mgamadeus/ddd-admin-ui/provider';
import { showcaseFilesData } from '@mgamadeus/ddd-admin-ui/showcase';

const areas = [{ key: 'marketing', name: 'Marketing' }];
const render = (element, writeAccess) =>
  renderToStaticMarkup(h(AdminUiProvider, null, writeAccess ? h(WriteAccessProvider, { value: writeAccess }, element) : element));
const full = createStaticFileManagerAdapter(showcaseFilesData);
const bare = createStaticFileManagerAdapter({ ...showcaseFilesData, capabilities: {} });
const screen = render(h(FileManager, { adapter: full, areas, variant: 'embedded', defaultView: 'table' }));
const plain = render(h(FileManager, { adapter: bare, areas, variant: 'embedded', defaultView: 'table' }));
const readOnly = render(h(FileManager, { adapter: full, areas, variant: 'embedded' }), { allowed: false, reason: 'Read-only workspace' });
const uploadButton = html => [...html.matchAll(/<button\b[^>]*>(?:(?!<\/button>)[\s\S])*?Upload files(?:(?!<\/button>)[\s\S])*?<\/button>/g)].map(match => match[0])[0] ?? '';

const checks = [
  ['files: folders and files of the root', screen.includes('>Brand<') && screen.includes('>Reports<') && screen.includes('Budget 2026.xlsx')],
  ['files: folders before files', screen.indexOf('>Brand<') < screen.indexOf('Budget 2026.xlsx')],
  ['files: the links column and chips with the links capability', screen.includes('Spring launch')],
  ['files: no links column without it', !plain.includes('Spring launch')],
  ['files: the trash node with the trash capability', screen.includes('>Trash<')],
  ['files: no trash node without it', !plain.includes('>Trash<')],
  ['files: a file being checked shows its scan badge', screen.includes('Being checked')],
  ['files: the working-copy badge only with its capability', !screen.includes('Unsaved changes') && !plain.includes('Unsaved changes')],
  ['files: the quota pill', screen.includes('of') && screen.includes('5 GB')],
  ['files: the upload button', uploadButton(screen) !== '' && !/ disabled=""/.test(uploadButton(screen))],
  ['files: write access disables the upload', / disabled=""/.test(uploadButton(readOnly))],
];
const withWorkingCopy = render(
  h(FileManager, {
    adapter: createStaticFileManagerAdapter({ ...showcaseFilesData, capabilities: { workingCopy: { label: 'Unsaved changes' } } }),
    areas,
    variant: 'embedded',
    defaultView: 'table',
  })
);
checks.push(['files: the working-copy badge with its capability', withWorkingCopy.includes('Unsaved changes')]);
const grid = render(h(FileManager, { adapter: full, areas, variant: 'embedded', defaultView: 'grid' }));
checks.push(['files: file and folder cards carry their row key', (grid.match(/data-row-key="/g) ?? []).length >= 2]);
checks.push(['files: the folder bar sticks below the host top bar', screen.includes('sticky top-[var(--nav-h)]')]);

// "Upload folder" in both layouts: the page actions and the area head (`areaHead`) draw it from one list, each with
// its folder picker; a reader without write access gets it off, like "Upload files".
const buttonWith = (html, text) =>
  [...html.matchAll(new RegExp(`<button\\b[^>]*>(?:(?!<\\/button>)[\\s\\S])*?${text}(?:(?!<\\/button>)[\\s\\S])*?<\\/button>`, 'g'))].map(match => match[0]);
const folderPicker = html => (html.match(/<input\b[^>]*data-testid="file-manager-upload-folder-input"[^>]*>/g) ?? []).length;
const areaHead = () => ({ title: 'Marketing head' });
const head = render(h(FileManager, { adapter: full, areas, variant: 'page', areaHead }));
const headEmbedded = render(h(FileManager, { adapter: full, areas, variant: 'embedded', areaHead }));
const headReadOnly = render(h(FileManager, { adapter: full, areas, variant: 'page', areaHead }), { allowed: false, reason: 'Read-only workspace' });
checks.push(['files: the page actions offer "Upload folder" with its picker', buttonWith(screen, 'Upload folder').length === 1 && folderPicker(screen) === 1]);
checks.push(['files: the area head renders', head.includes('Marketing head') && headEmbedded.includes('Marketing head')]);
checks.push([
  'files: the area head offers "Upload folder" with its picker',
  [head, headEmbedded].every(html => buttonWith(html, 'Upload folder').length === 1 && !/ disabled=""/.test(buttonWith(html, 'Upload folder')[0]) && folderPicker(html) === 1),
]);
checks.push([
  'files: the area head and the page actions offer the same upload actions in the same order',
  [head, screen].every(html => {
    const folderAt = html.indexOf(buttonWith(html, 'Upload folder')[0] ?? '\u0000');
    const filesAt = html.indexOf(buttonWith(html, 'Upload files')[0] ?? '\u0000');
    return folderAt >= 0 && filesAt > folderAt;
  }),
]);
checks.push(['files: write access disables "Upload folder" in the area head', buttonWith(headReadOnly, 'Upload folder').length === 1 && / disabled=""/.test(buttonWith(headReadOnly, 'Upload folder')[0])]);

// A vector file (SVG): the picture of the server's sanitised copy is an <img> and nothing else; without that copy the
// file has no preview and the release gate is not asked at all.
const pictureUrl = 'https://files.example/content/sanitised-copy-token';
const vectorPicture = render(h(ImagePreview, { url: pictureUrl, alt: 'Preview of logo.svg', layout: 'canvas', scalable: true }));
const vectorFile = {
  id: 7, areaKey: 'marketing', folderId: null, name: 'logo.svg', extension: 'svg', family: 'VECTOR', mimeType: 'image/svg+xml', sizeBytes: 900, scanStatus: 'CLEAN',
};
const gateCalls = [];
const gate = (fileId, options) => {
  gateCalls.push(options);
  return Promise.resolve({ url: pictureUrl, fileName: 'logo.svg' });
};
const vectorWithoutCopy = render(h(FilePreview, { file: vectorFile, getDownload: gate }));
const vectorWithCopy = render(h(FilePreview, { file: { ...vectorFile, hasSanitizedImage: true }, getDownload: gate, layout: 'canvas' }));
checks.push(['files: a vector picture is one <img> of the given URL', (vectorPicture.match(/<img\b/g) ?? []).length === 1 && vectorPicture.includes(`src="${pictureUrl}"`)]);
// the URL is named by the <img> and by React's image preload of it, and by nothing that could open it as a document
const urlCarriers = [...vectorPicture.matchAll(/<([a-zA-Z]+)\b[^>]*https:\/\/files\.example[^>]*>/g)].map(match => match[0]);
checks.push([
  'files: a vector picture is no document element',
  !/<(object|iframe|embed|frame|foreignObject|use)\b/i.test(vectorPicture) &&
    urlCarriers.length >= 1 &&
    urlCarriers.every(tag => tag.startsWith('<img ') || (tag.startsWith('<link ') && tag.includes('as="image"'))),
]);
checks.push(['files: a vector picture has the zoom buttons', vectorPicture.includes('Zoom in') && vectorPicture.includes('Fit to the view')]);
checks.push(['files: a vector file without a sanitised copy has no preview', vectorWithoutCopy.includes('SVG graphic files have no preview here') && !/<img\b/.test(vectorWithoutCopy)]);
checks.push(['files: the server render of a vector file shows nothing of the file', !/<(img|object|iframe|embed)\b/i.test(vectorWithCopy) && !vectorWithCopy.includes(pictureUrl)]);
checks.push(['files: no preview asks the release gate before the browser runs', gateCalls.length === 0]);

// the upload tray: an upload answered in the scanning state, then its row released or blocked
const uploadedFile = { id: 41, name: 'Offer.pdf', isFolder: false, scanStatus: 'PENDING' };
const uploadQueue = {
  items: [{ id: 'u1', file: { name: 'Offer.pdf', size: 1024 }, family: 'pdf', target: { areaKey: 'marketing', folderId: null, label: 'Marketing', links: [] }, status: 'done', loaded: 1024, error: null, result: uploadedFile, resolution: null }],
  activeCount: 0,
  add: () => {},
  cancel: () => {},
  retry: () => {},
  dismiss: () => {},
  clearFinished: () => {},
};
const trayWith = rowFile => render(h(UploadTray, { queue: uploadQueue, currentFileOf: fileId => (String(fileId) === '41' ? rowFile : undefined) }));
const trayScanning = render(h(UploadTray, { queue: uploadQueue }));
const trayReleased = trayWith({ ...uploadedFile, scanStatus: 'CLEAN' });
const trayBlocked = trayWith({ ...uploadedFile, scanStatus: 'BLOCKED' });
const trayFailed = trayWith({ ...uploadedFile, scanStatus: 'FAILED' });
checks.push(['files: the tray says "being checked" for an upload in its scan', trayScanning.includes('being checked')]);
checks.push(['files: the tray says "released" once the row is released', trayReleased.includes('released') && !trayReleased.includes('being checked')]);
checks.push(['files: the tray says "blocked" once the row is blocked', trayBlocked.includes('blocked') && !trayBlocked.includes('being checked')]);
checks.push(['files: the tray says "check failed" once the check failed', trayFailed.includes('check failed') && !trayFailed.includes('being checked')]);

// a text file's tile without a picture shows its first lines as text in a monospace block; a picture wins over them
const excerptFile = { ...showcaseFilesData.files[0], id: 51, name: 'notes.md', extension: 'md', family: 'TEXT', tileUrl: null, thumbnailUrl: null, previewExcerpt: '# Notes\n<script>alert(1)</script>' };
const cardOf = (file, onSelectClick) => render(h(FileCard, { file, handlers: {}, inTrash: false, canWrite: false, writesAllowed: false, ...(onSelectClick ? { onSelectClick } : {}) }));
// the preview box while the adapter waits for a connected drive's malware check and asks again by itself: a turning
// spinner and the adapter's line, never "try again"; without a line the preview's own
const waitingBox = render(h(FilePreviewWaiting, { file: { family: 'DOCUMENT', extension: 'docx' }, text: 'Being checked – the preview opens by itself' }));
const waitingBoxOwnLine = render(h(FilePreviewWaiting, { file: { family: 'DOCUMENT', extension: 'docx' }, layout: 'canvas' }));
checks.push(['files: the waiting preview box turns a spinner', /<svg\b[^>]*animate-spin/.test(waitingBox) && waitingBox.includes('data-slot="file-preview-waiting"') && waitingBox.includes('role="status"')]);
checks.push(['files: the waiting preview box shows the adapter line', waitingBox.includes('Being checked – the preview opens by itself') && !waitingBox.includes('Try again')]);
checks.push(['files: the waiting preview box without a line shows its own', waitingBoxOwnLine.includes('The preview is being prepared') && /animate-spin/.test(waitingBoxOwnLine)]);

const excerptCard = cardOf(excerptFile);
const excerptTile = cardOf(excerptFile, () => {});
const pictureTile = cardOf({ ...excerptFile, tileUrl: '/tile.webp' }, () => {});
const iconTile = cardOf({ ...excerptFile, previewExcerpt: null }, () => {});
checks.push(['files: a tile shows the excerpt as escaped text', excerptTile.includes('data-slot="file-tile-excerpt"') && excerptTile.includes('&lt;script&gt;alert(1)&lt;/script&gt;') && !excerptTile.includes('<script>')]);
checks.push(['files: a card shows the excerpt as escaped text', excerptCard.includes('data-slot="file-tile-excerpt"') && !excerptCard.includes('<script>')]);
checks.push(['files: a picture wins over the excerpt', !pictureTile.includes('file-tile-excerpt')]);
checks.push(['files: without an excerpt the tile shows its icon', !iconTile.includes('file-tile-excerpt')]);

// tile pictures are never cropped by default: a 4:3 media box drawing the whole picture (`data-image-fit="contain"`);
// `tileImageFit: 'cover'` restores the covering look; the grid fills by a minimum tile width, not column counts
const coverTile = render(h(FileCard, { file: { ...excerptFile, tileUrl: '/tile.webp' }, handlers: {}, inTrash: false, canWrite: false, writesAllowed: false, onSelectClick: () => {}, tileImageFit: 'cover' }));
const mediaBoxes = html => html.match(/<div[^>]*data-slot="file-tile-media"[^>]*>/g) ?? [];
checks.push([
  'files: a tile draws its picture whole by default, in a 4:3 box',
  mediaBoxes(pictureTile).length === 1 && mediaBoxes(pictureTile).every(box => box.includes('data-image-fit="contain"') && box.includes('aspect-[4/3]')) && !pictureTile.includes('h-[132px]'),
]);
checks.push(['files: the card (trash) draws its picture whole by default, in a 4:3 box', mediaBoxes(excerptCard).every(box => box.includes('data-image-fit="contain"') && box.includes('aspect-[4/3]')) && !excerptCard.includes(' h-36 ')]);
checks.push(['files: tileImageFit cover restores the covering tile', mediaBoxes(coverTile).length === 1 && mediaBoxes(coverTile)[0].includes('data-image-fit="cover"')]);
const coverGrid = render(h(FileManager, { adapter: full, areas, variant: 'embedded', defaultView: 'grid', tileImageFit: 'cover' }));
checks.push([
  'files: the manager passes tileImageFit to its tiles (contain by default)',
  mediaBoxes(grid).length > 0 && mediaBoxes(grid).every(box => box.includes('data-image-fit="contain"')) && mediaBoxes(coverGrid).length > 0 && mediaBoxes(coverGrid).every(box => box.includes('data-image-fit="cover"')),
]);
const tileGrids = grid.match(/<div[^>]*data-slot="file-tile-grid"[^>]*>/g) ?? [];
checks.push([
  'files: the tile grid fills by a minimum tile width (--file-tile-min-width, default 200px; auto-fill), no fixed column counts',
  tileGrids.length > 0 && tileGrids.every(tag => tag.includes('grid-cols-[repeat(auto-fill,minmax(min(100%,var(--file-tile-min-width,200px)),1fr))]') && !/grid-cols-\d/.test(tag)),
]);

let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}`);
  if (!passed) failed = true;
}
if (failed) process.exit(1);
