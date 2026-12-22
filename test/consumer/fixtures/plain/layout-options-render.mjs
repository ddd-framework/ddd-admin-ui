// Server render of the layout fixes after 0.28.1: the selection padding of the table primitives only for a direct child
// checkbox, the grid's minimum card width (`minCardWidth`, default 320 px unchanged), the toolbar's trailing controls
// bound to the screen width below `sm`, and the editor's hidden commands (the props reach the build).
//
// Runs against the installed package (consumer check) or, from the repository, against its own build:
// node test/consumer/fixtures/plain/layout-options-render.mjs
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { setTranslations } from '@mgamadeus/ddd-admin-ui/i18n';
import { EntityListBody, EntityListGrid, EntityListToolbar } from '@mgamadeus/ddd-admin-ui/list';
import { MARKDOWN_TOOLBAR_COMMAND_NAMES, withoutHiddenMarkdownCommands } from '@mgamadeus/ddd-admin-ui/markdown';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@mgamadeus/ddd-admin-ui/primitives';
import { AdminUiProvider } from '@mgamadeus/ddd-admin-ui/provider';

setTranslations('en', 'FORMAL', {});
const render = element => renderToStaticMarkup(h(AdminUiProvider, {}, element));
const checks = [];

// ── table primitives: only a direct child checkbox drops the end padding ───────────────────────────────────────────
const table = render(
  h(Table, null, h(TableHeader, null, h(TableRow, null, h(TableHead, null, 'Name'))), h(TableBody, null, h(TableRow, null, h(TableCell, null, 'Cell'))))
);
checks.push(
  ['table: head and cell drop the end padding for a direct child checkbox only', count(table, /\[&amp;:has\(&gt;\[role=checkbox\]\)\]:pr-0/g) === 2],
  ['table: no cell keeps the descendant selector (a tile with a checkbox inside keeps its padding)', !table.includes('[&amp;:has([role=checkbox])]:pr-0')]
);

// ── grid: minimum card width ───────────────────────────────────────────────────────────────────────────────────────
const items = [{ id: 1, name: 'First' }, { id: 2, name: 'Second' }];
const base = { items, getRowKey: item => String(item.id), renderCard: ({ item }) => h('div', null, item.name) };
const defaultGrid = render(h(EntityListGrid, base));
const pxGrid = render(h(EntityListGrid, { ...base, minCardWidth: 260 }));
const remGrid = render(h(EntityListGrid, { ...base, minCardWidth: '18rem' }));
const loadingGrid = render(h(EntityListGrid, { ...base, isLoading: true, minCardWidth: 240 }));
const bodyGrid = render(h(EntityListBody, { ...base, displayMode: 'grid', columns: [], minCardWidth: 200 }));
checks.push(
  ['grid: without minCardWidth the class is unchanged (320 px) and no style is set', defaultGrid.includes('minmax(320px,1fr)') && !defaultGrid.includes('--entity-grid-min-card-width')],
  ['grid: a number is px on --entity-grid-min-card-width', pxGrid.includes('minmax(var(--entity-grid-min-card-width),1fr)') && pxGrid.includes('--entity-grid-min-card-width:260px')],
  ['grid: a CSS length is passed as is', remGrid.includes('--entity-grid-min-card-width:18rem')],
  ['grid: the skeleton cards use the same width', loadingGrid.includes('--entity-grid-min-card-width:240px')],
  ['grid: EntityListBody passes minCardWidth to the grid view', bodyGrid.includes('--entity-grid-min-card-width:200px')],
  ['grid: an unusable width keeps the default', !render(h(EntityListGrid, { ...base, minCardWidth: 0 })).includes('--entity-grid-min-card-width')]
);

// ── toolbar: trailing controls stay within a phone's width ────────────────────────────────────────────────────────
const toolbar = render(h(EntityListToolbar, { search: { value: '', onChange: () => {} }, trailing: h('button', { type: 'button' }, 'Scope') }));
checks.push(
  ['toolbar: the trailing row may shrink and wraps below sm', /class="[^"]*sm:ml-auto[^"]*max-sm:min-w-0 max-sm:max-w-full max-sm:\*:min-w-0 max-sm:\*:max-w-full/.test(toolbar)],
  ['toolbar: from sm on the trailing row is as before (flex-wrap, ml-auto)', toolbar.includes('flex flex-wrap items-center gap-2 sm:ml-auto')]
);

// ── markdown: hidden commands ───────────────────────────────────────────────────────────────────────────────────────
const commands = MARKDOWN_TOOLBAR_COMMAND_NAMES.map(name => ({ name }));
checks.push(
  ['markdown: hidden commands leave the named ones out', withoutHiddenMarkdownCommands(commands, ['image', 'link', 'quote']).map(command => command.name).join() === MARKDOWN_TOOLBAR_COMMAND_NAMES.filter(name => !['image', 'link', 'quote'].includes(name)).join()],
  ['markdown: without hidden commands every command stays', withoutHiddenMarkdownCommands(commands, undefined).length === MARKDOWN_TOOLBAR_COMMAND_NAMES.length]
);

function count(html, pattern) {
  return (html.match(pattern) ?? []).length;
}

let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}`);
  if (!passed) failed = true;
}
if (failed) process.exit(1);
