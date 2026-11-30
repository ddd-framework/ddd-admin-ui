// Server render of the controls concept and the page scroll (Unreleased): `PageFrame` flows in the page scroll by
// default and keeps the full-height frame only with `fill` (`data-page-fill`); `EntityListPage` passes `fill` to its
// frame and card, and its flowing card clips without scrolling (`data-list-page-scroll`); the control classes of
// buttons, fields, the Filters toggle with its counter, chips, tabs and the check controls.
//
// Runs against the installed package (consumer check) or, from the repository, against its own build:
// node test/consumer/fixtures/plain/controls-page-scroll-render.mjs
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { setTranslations } from '@mgamadeus/ddd-admin-ui/i18n';
import { ChipToggleGroup, EntityListTable, FilterSelect, FilterToggleButton, ClearFiltersButton, SearchField, Tag } from '@mgamadeus/ddd-admin-ui/list';
import { EntityListPage, EntityTabs, PageFrame } from '@mgamadeus/ddd-admin-ui/page';
import { Button, Checkbox, Input, RadioGroup, RadioGroupItem, Select, SelectTrigger, SelectValue, Textarea } from '@mgamadeus/ddd-admin-ui/primitives';
import { AdminUiProvider } from '@mgamadeus/ddd-admin-ui/provider';

setTranslations('en', 'FORMAL', {});
const render = element => renderToStaticMarkup(h(AdminUiProvider, {}, element));
const checks = [];

// ── page scroll ────────────────────────────────────────────────────────────────────────────────────────────────────
const flowing = render(h(PageFrame, { title: 'Items' }, h('p', null, 'body')));
checks.push(['PageFrame: frame marker, no fixed height and no fill marker by default', flowing.includes('data-page-frame=""') && !flowing.includes('md:h-[calc') && !flowing.includes('data-page-fill') && !flowing.includes('md:min-h-0')]);
const filled = render(h(PageFrame, { title: 'Chat', fill: true }, h('p', null, 'body')));
checks.push(['PageFrame fill: full height, minimum height and data-page-fill', filled.includes('data-page-fill=""') && filled.includes('md:h-[calc(100dvh_-_var(--nav-h))]') && filled.includes('md:min-h-[520px]') && filled.includes('md:flex-1')]);
const specimen = render(h(PageFrame, { title: 'Chat', fill: true, asSpecimen: true }, h('p', null, 'body')));
checks.push(['PageFrame: asSpecimen wins over fill', !specimen.includes('data-page-frame') && !specimen.includes('data-page-fill') && !specimen.includes('md:h-[calc')]);
const listPage = render(h(EntityListPage, { title: 'Items' }, h('p', null, 'rows')));
checks.push(['EntityListPage: flowing card (clip, page-scroll marker), no md:flex-1', listPage.includes('data-list-page-scroll=""') && listPage.includes('overflow-clip') && !listPage.includes('md:min-h-0') && !listPage.includes('data-page-fill')]);
const listFill = render(h(EntityListPage, { title: 'Items', fill: true }, h('p', null, 'rows')));
checks.push(['EntityListPage fill: the old full-height card', listFill.includes('data-page-fill=""') && listFill.includes('md:flex-1') && !listFill.includes('data-list-page-scroll') && listFill.includes('overflow-hidden')]);

const flowingTable = render(h(EntityListPage, { title: 'Items' }, h(EntityListTable, { items: [{ id: 1, name: 'A' }], getRowKey: item => item.id, columns: [{ id: 'name', header: 'Name', cell: item => item.name }] })));
checks.push(['Content-sized table on a flowing page: the header follows the page (no sticky top inside its scroller)', flowingTable.includes('data-list-header=""') && flowingTable.includes('z-(--layer-sticky)') && !flowingTable.includes('top:var(--nav-h')]);

// ── controls ───────────────────────────────────────────────────────────────────────────────────────────────────────
const secondary = render(h(Button, { variant: 'secondary' }, 'Export'));
const outline = render(h(Button, { variant: 'outline' }, 'Export'));
checks.push(['Button secondary: the control button with hover lift and pressed state', secondary.includes('control-button') && secondary.includes('hover:control-button-hover') && secondary.includes('active:control-pressed')]);
checks.push(['Button outline: alias of secondary', outline.replace('data-variant="outline"', 'data-variant="secondary"') === secondary]);
checks.push(['Button default size: --control-height', secondary.includes('h-(--control-height)')]);
const danger = render(h(Button, { variant: 'danger' }, 'Delete'));
checks.push(['Button danger: red text on the control surface', danger.includes('text-destructive') && danger.includes('control-button-danger')]);
const input = render(h(Input, { 'aria-label': 'Name' }));
checks.push(['Input: control field, radius, padding, focus', input.includes('control-field') && input.includes('rounded-(--control-radius)') && input.includes('px-(--control-padding-x)') && input.includes('focus-visible:control-field-focus') && !input.includes('border-field-edge')]);
const textarea = render(h(Textarea, { 'aria-label': 'Text' }));
checks.push(['Textarea: the multi-line radius', textarea.includes('rounded-(--control-radius-multiline)')]);
const search = render(h(SearchField, { value: '', onChange: () => {}, size: 'sm' }));
checks.push(['SearchField: bar control at the toolbar height', search.includes('control-bar') && search.includes('h-(--control-bar-height)')]);
const toggleClosed = render(h(FilterToggleButton, { open: false, onOpenChange: () => {}, activeFilterCount: 2 }));
const toggleOpen = render(h(FilterToggleButton, { open: true, onOpenChange: () => {}, activeFilterCount: 2 }));
checks.push(['Filters toggle: secondary closed, ink open (never the CTA)', toggleClosed.includes('data-variant="secondary"') && toggleOpen.includes('data-variant="ink"') && !toggleOpen.includes('data-variant="default"')]);
checks.push(['Filters toggle: the counter keeps its colours when open', toggleOpen.includes('bg-counter') && toggleOpen.includes('text-counter-foreground') && !toggleOpen.includes('bg-primary-foreground')]);
const clear = render(h(ClearFiltersButton, { onClear: () => {} }));
checks.push(['Clear filters: ghost', clear.includes('data-variant="ghost"')]);
const chips = render(h(ChipToggleGroup, { 'aria-label': 'Days', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }], value: ['a'], onChange: () => {} }));
checks.push(['ChipToggleGroup: picked = selected fill, idle = control chip, no edge', chips.includes('bg-control-selected') && chips.includes('control-chip') && !chips.includes('border-primary')]);
const tabs = render(h(EntityTabs, { 'aria-label': 'Sections', tabs: [{ id: 'a', label: 'A', count: 3 }, { id: 'b', label: 'B' }], activeId: 'a', onSelect: () => {} }));
checks.push(['EntityTabs: control rail, selected lift, counter', tabs.includes('control-rail') && tabs.includes('control-selected-lift') && tabs.includes('bg-counter')]);
const tag = render(h(Tag, null, 'Team'));
checks.push(['Tag: pill in the tint', tag.includes('rounded-full') && tag.includes('bg-tint')]);
const checkbox = render(h(Checkbox, { 'aria-label': 'Pick', checked: true }));
checks.push(['Checkbox: check edge and check fill', checkbox.includes('border-control-check-edge') && checkbox.includes('data-[state=checked]:bg-control-check')]);
const radio = render(h(RadioGroup, { defaultValue: 'a', 'aria-label': 'Period' }, h(RadioGroupItem, { value: 'a', 'aria-label': 'A' })));
checks.push(['RadioGroup: radio items with the check roles', radio.includes('data-slot="radio-group-item"') && radio.includes('border-control-check-edge')]);

// ── heights S / M / L ──────────────────────────────────────────────────────────────────────────────────────────────
const small = render(h(Button, { size: 'sm' }, 'Edit'));
checks.push(['Button sm: --control-height-sm', small.includes('h-(--control-height-sm)') && !small.includes(' h-8')]);
const triggerSm = render(h(Select, { value: 'a' }, h(SelectTrigger, { size: 'sm', 'aria-label': 'Type' }, h(SelectValue, null))));
const triggerBar = render(h(Select, { value: 'a' }, h(SelectTrigger, { size: 'sm', 'aria-label': 'Type', className: 'h-(--control-bar-height)' }, h(SelectValue, null))));
checks.push(['SelectTrigger: height as a plain class (sm = --control-height-sm), a caller h-* wins', triggerSm.includes('h-(--control-height-sm)') && !triggerSm.includes('data-[size=sm]:h-8') && triggerBar.includes('h-(--control-bar-height)') && !triggerBar.includes('h-(--control-height-sm)')]);
const filterSelect = render(h(FilterSelect, { label: 'Type', value: '', onChange: () => {}, options: [{ value: 'a', label: 'A' }] }));
checks.push(['FilterSelect: one height with the other filter fields (--control-bar-height)', filterSelect.includes('h-(--control-bar-height)') && !filterSelect.includes('h-(--control-height-sm)') && !filterSelect.includes('data-size="sm"')]);

let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}`);
  if (!passed) failed = true;
}
if (failed) process.exit(1);
