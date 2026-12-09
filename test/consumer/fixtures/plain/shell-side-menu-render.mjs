// The side menu's override points on the server: the collapse row's shortcut as key caps (a combination with the
// platform's command key, the single key as before), its classes and texts, the group caret's classes; without them the
// collapse row and the caret render as before. The rail's tooltip and flyout options are unit tests
// (src/shell/navDisplayClasses.test.ts): tooltips and flyouts are not drawn on the server. The phone menu's trigger
// (the top bar's button, or the host's `mobileMenuButton`); the bottom sheet itself is a browser check (browser-shell.mjs).
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { AdminUiProvider } from '@mgamadeus/ddd-admin-ui/provider';
import { AppShell } from '@mgamadeus/ddd-admin-ui/shell';

const Icon = (props) => h('svg', { ...props, 'data-icon': '' });
const NAVIGATION = [
  { key: 'home', label: 'Home', href: '/', exact: true, icon: Icon },
  { key: 'catalog', label: 'Catalog', icon: Icon, children: [{ key: 'items', label: 'Items', href: '/items', icon: Icon }] },
  { key: 'settings', label: 'Settings', href: '/settings', icon: Icon, children: [{ key: 'flags', label: 'Flags', href: '/settings/flags' }] },
];

const render = (props = {}) =>
  renderToString(
    h(AdminUiProvider, { usePathname: () => '/items' }, h(AppShell, { navigation: NAVIGATION, brand: 'Brand', ...props }, h('p', null, 'Page'))),
  );
const sidebarOf = (html) => html.slice(html.indexOf('data-shell-sidebar'), html.indexOf('data-shell-content'));
const toggleOf = (html) => {
  const start = html.lastIndexOf('<button', html.indexOf('data-shell-collapse-toggle'));
  return html.slice(start, html.indexOf('</button>', start));
};

const checks = [];
const plain = sidebarOf(render());
const plainToggle = toggleOf(plain);
checks.push(
  [
    'without the options: the collapse row shows "[" in one key cap and the default text',
    plainToggle.includes('aria-keyshortcuts="["') &&
      plainToggle.includes('<kbd aria-hidden="true" class="ms-auto rounded bg-tint-strong px-1.5 font-sans text-[11px] leading-5 text-muted-foreground">[</kbd>') &&
      plainToggle.includes('aria-label="Collapse sidebar"') &&
      !plainToggle.includes('data-shell-shortcut'),
  ],
  [
    'without the options: the caret keeps its classes',
    /class="[^"]*size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none( rotate-180)?"/.test(plain),
  ],
);

const combination = toggleOf(sidebarOf(render({ collapseShortcut: { key: 'b', mod: true } })));
checks.push([
  'collapseShortcut { key: "b", mod: true }: Ctrl and B as key caps on the server (⌘ after hydration on Apple systems)',
  combination.includes('aria-keyshortcuts="Control+B"') && /data-shell-shortcut=""[^>]*><kbd[^>]*>Ctrl<\/kbd><kbd[^>]*>B<\/kbd><\/span>/.test(combination),
]);
const shifted = toggleOf(sidebarOf(render({ collapseShortcut: { key: 'b', mod: true, shift: true } })));
checks.push(['a combination with shift names it', shifted.includes('aria-keyshortcuts="Control+Shift+B"') && />Shift<\/kbd>/.test(shifted)]);
const noShortcut = toggleOf(sidebarOf(render({ collapseShortcut: null })));
checks.push(['collapseShortcut null: no key caps', !noShortcut.includes('<kbd') && !noShortcut.includes('aria-keyshortcuts')]);

const styled = sidebarOf(
  render({
    sidebarToggleClassName: 'host-toggle',
    sidebarToggleLabels: { collapse: 'Hide menu', expand: 'Show menu' },
    navGroupCaretClassName: 'host-caret',
  }),
);
const styledToggle = toggleOf(styled);
checks.push(
  ['sidebarToggleClassName: on the collapse row', /<button[^>]*class="[^"]*host-toggle[^"]*"/.test(styledToggle)],
  ['sidebarToggleLabels: the collapse text and its accessible name', styledToggle.includes('aria-label="Hide menu"') && styledToggle.includes('>Hide menu</span>') && !styledToggle.includes('Collapse sidebar')],
  ['navGroupCaretClassName: on every group caret', (styled.match(/rotate-180 host-caret|motion-reduce:transition-none host-caret/g) ?? []).length === 2],
);

// the phone menu: the default keeps the top bar's menu button; a host trigger (node or function) replaces it, rendered
// at the frame's root with the menu attributes; the sheet itself is closed (not drawn) on the server
const headerOf = (html) => html.slice(html.indexOf('<header'), html.indexOf('</header>'));
const plainHtml = render();
checks.push([
  "mobileMenuSide 'start' (default): the top bar keeps its menu button",
  /<button[^>]*aria-label="Open navigation"[^>]*data-shell-menu-button=""/.test(headerOf(plainHtml)),
]);
const withNode = render({ mobileMenuSide: 'bottom', mobileMenuButton: h('button', { type: 'button', id: 'host-trigger' }, 'Menu') });
checks.push([
  'mobileMenuButton (a node): outside the top bar, with the menu attributes, no top bar button',
  !headerOf(withNode).includes('data-shell-menu-button') &&
    /<button type="button" id="host-trigger" aria-haspopup="dialog" aria-expanded="false" data-shell-menu-button=""[^>]*>Menu<\/button>/.test(withNode),
]);
let received = null;
const withFunction = render({
  mobileMenuButton: (props) => {
    received = props;
    return h('button', { type: 'button', id: 'host-fn', onClick: props.toggle, ...props.triggerProps }, props.open ? 'Close' : 'Open');
  },
});
checks.push([
  'mobileMenuButton (a function): gets open, toggle and triggerProps',
  received !== null && received.open === false && typeof received.toggle === 'function' && received.triggerProps['aria-haspopup'] === 'dialog' &&
    /id="host-fn"[^>]*aria-expanded="false"[^>]*>Open<\/button>/.test(withFunction) && !headerOf(withFunction).includes('data-shell-menu-button'),
]);

let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}`);
  if (!passed) failed = true;
}
if (failed) {
  if (process.env.SHOW_HTML) console.log(styled);
  process.exit(1);
}
