// Server render of the dialog / drawer fixes after 0.29.0: the dialog title's line height (a wrapped title stays
// readable), the change status of FormActions only next to a save (`showChangeStatus`), the full text of MultiSelect
// picks as titles, and a wide markdown table that scrolls inside the preview. The drawer's footer row and focus props
// are covered by the unit tests of `formActionsLayout.ts` / `drawerFocus.ts` (the drawer is portalled, never drawn on
// the server).
//
// Runs against the installed package (consumer check) or, from the repository, against its own build:
// node test/consumer/fixtures/plain/dialog-drawer-options-render.mjs
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useForm } from 'react-hook-form';
import { setTranslations } from '@mgamadeus/ddd-admin-ui/i18n';
import { Form, FormActions } from '@mgamadeus/ddd-admin-ui/form';
import { MultiSelect } from '@mgamadeus/ddd-admin-ui/list';
import { MarkdownPreview } from '@mgamadeus/ddd-admin-ui/markdown';
import { Button, Dialog, DialogTitle } from '@mgamadeus/ddd-admin-ui/primitives';
import { AdminUiProvider } from '@mgamadeus/ddd-admin-ui/provider';

setTranslations('en', 'FORMAL', {});
const render = element => renderToStaticMarkup(h(AdminUiProvider, {}, element));
const checks = [];

// ── dialog title ────────────────────────────────────────────────────────────────────────────────────────────────────
const title = render(h(Dialog, { open: false }, h(DialogTitle, null, 'A title long enough to wrap onto a second line')));
checks.push(
  ['dialog title: leading-tight instead of leading-none', title.includes('text-lg leading-tight font-semibold') && !title.includes('leading-none')],
  ['dialog title: a host class still wins', render(h(Dialog, { open: false }, h(DialogTitle, { className: 'leading-snug' }, 'T'))).includes('text-lg font-semibold leading-snug')]
);

// ── FormActions: change status only next to a save ─────────────────────────────────────────────────────────────────
const InForm = ({ children }) => {
  const form = useForm({ defaultValues: { name: 'Sample' } });
  return h(Form, { form, onSubmit: () => {} }, children);
};
const close = h(Button, { type: 'button', variant: 'outline' }, 'Close');
const save = h(Button, { type: 'submit' }, 'Save');
const withSave = render(h(InForm, null, h(FormActions, { secondary: close, primary: save })));
const withoutSave = render(h(InForm, null, h(FormActions, { secondary: close })));
const forcedWithoutSave = render(h(InForm, null, h(FormActions, { secondary: close, showChangeStatus: true })));
const hidden = render(h(InForm, null, h(FormActions, { secondary: close, primary: save, showChangeStatus: false })));
const stateForm = render(h('form', null, h(FormActions, { isDirty: false, primary: save })));
checks.push(
  ['actions: an RHF form with a save shows "No changes" (unchanged)', withSave.includes('No changes')],
  ['actions: without a primary no change status', !withoutSave.includes('No changes') && withoutSave.includes('Close')],
  ['actions: showChangeStatus true shows it without a primary', forcedWithoutSave.includes('No changes')],
  ['actions: showChangeStatus false hides it next to a save', !hidden.includes('No changes') && hidden.includes('Save')],
  ['actions: a state form with isDirty and a save still shows it', stateForm.includes('No changes')]
);

// ── MultiSelect: full text of the picks ────────────────────────────────────────────────────────────────────────────
const longLabel = 'A very long option label that the chip cuts with an ellipsis';
const options = [
  { value: 'a', label: longLabel },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' },
  { value: 'd', label: 'Delta' },
];
const multi = render(h(MultiSelect, { options, value: ['a', 'b', 'c', 'd'], onChange: () => {}, maxChips: 2 }));
const empty = render(h(MultiSelect, { options, value: [], onChange: () => {} }));
checks.push(
  ['multi-select: a chip label carries its full text as title', multi.includes(`class="truncate" title="${longLabel}"`)],
  ['multi-select: +n names the folded picks', /data-slot="multi-select-more"[^>]*title="Gamma, Delta"/.test(multi)],
  ['multi-select: the trigger names every pick', multi.includes(`title="${longLabel}, Beta, Gamma, Delta"`)],
  ['multi-select: no title without picks', !/role="combobox"[^>]*title=/.test(empty)]
);

// ── MarkdownPreview: wide tables scroll inside the preview ─────────────────────────────────────────────────────────
const preview = render(h(MarkdownPreview, { source: '| a | b |\n|---|---|\n| 1 | 2 |', className: 'text-sm' }));
checks.push(
  ['markdown: the frame makes a table a scrolling block of at most its width', preview.includes('[&amp;_table]:block [&amp;_table]:max-w-full [&amp;_table]:overflow-x-auto')],
  ['markdown: list markers and the host class stay', preview.includes('[&amp;_ul]:list-disc') && preview.includes('text-sm')]
);

let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}`);
  if (!passed) failed = true;
}
if (failed) process.exit(1);
