// The menu shell's options on the server: the adaptive layout (sidebar from 768 px, no menu button from 768 px, both
// collapse shortcuts), the host's collapse default, the drawn levels (`navDepth`: a deeper page keeps its drawn entry
// current with aria-current="true"), the design-language look, the phone's bottom bar with its menu pill and count,
// and the bottom bar contract's exported names. Without the options the shell renders as before. The breakpoints, the
// tablet overlay, the body contract's live values and the sheet's levels are browser checks (browser-shell.mjs).
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { AdminUiProvider } from '@mgamadeus/ddd-admin-ui/provider';
import {
  ADAPTIVE_SHELL_SHORTCUTS,
  AppShell,
  BOTTOM_BAR_ATTRIBUTE,
  BOTTOM_BAR_CSS_VARIABLES,
  BOTTOM_BAR_HIDING_BODY_CLASS,
  BOTTOM_BAR_STATES,
  setBottomBarComposerFocused,
} from '@mgamadeus/ddd-admin-ui/shell';

const Icon = (props) => h('svg', { ...props, 'data-icon': '' });
const NAVIGATION = [
  { key: 'home', label: 'Home', href: '/', exact: true, icon: Icon },
  {
    key: 'presence',
    label: 'Presence',
    icon: Icon,
    children: [
      { key: 'reviews', label: 'Reviews', icon: Icon, children: [{ key: 'widgets', label: 'Widgets', href: '/reviews/widgets', badge: 2 }, { key: 'booster', label: 'Booster', href: '/reviews/booster' }] },
      { key: 'website', label: 'Website', href: '/website' },
    ],
  },
];

const render = (props = {}, pathname = '/reviews/booster') =>
  renderToString(h(AdminUiProvider, { usePathname: () => pathname }, h(AppShell, { navigation: NAVIGATION, brand: 'Brand', ...props }, h('p', null, 'Page'))));
const rootOf = (html) => html.slice(html.indexOf('<div'), html.indexOf('>', html.indexOf('data-shell=')) + 1);
const headerOf = (html) => html.slice(html.indexOf('<header'), html.indexOf('</header>'));
const sidebarOf = (html) => html.slice(html.indexOf('<aside'), html.indexOf('</aside>'));

const checks = [];
const plain = render();
checks.push(
  ['without the options: no layout, look or bottom bar marks', !/data-shell-layout|data-shell-look|data-shell-ground|data-shell-bottom-bar|data-shell-menu-pill/.test(plain)],
  ['without the options: the sidebar from lg, the menu button below lg', sidebarOf(plain).includes('lg:flex') && !sidebarOf(plain).includes('md:flex') && /data-shell-menu-button[^>]*class="[^"]*lg:hidden/.test(headerOf(plain)) && !headerOf(plain).includes('md:hidden')],
  ['without the options: every level drawn, the current entry aria-current="page"', plain.includes('>Booster<') && /aria-current="page"[^>]*data-nav-row="leaf"/.test(plain)],
  ['without the options: the collapse row names only "["', /aria-keyshortcuts="\["/.test(plain)],
  ['rows carry the arrow keys’ marks (data-nav-row, data-nav-depth)', /data-nav-row="group" data-nav-depth="0"/.test(plain) && /data-nav-row="leaf" data-nav-depth="2"/.test(plain)],
);

const adaptive = render({ navLayout: 'adaptive' });
checks.push(
  ['adaptive: the root says so', rootOf(adaptive).includes('data-shell-layout="adaptive"')],
  ['adaptive: the sidebar from md (768 px)', sidebarOf(adaptive).includes('md:flex') && !sidebarOf(adaptive).includes('lg:flex')],
  ['adaptive: the menu button hides from md', /data-shell-menu-button[^>]*class="[^"]*md:hidden/.test(headerOf(adaptive))],
  ['adaptive: "[" and ⌘B / Ctrl+B both toggle, the first shown', /aria-keyshortcuts="\[ Control\+B"/.test(adaptive) && ADAPTIVE_SHELL_SHORTCUTS.length === 2],
);

const collapsedDefault = render({ defaultSidebarCollapsed: true });
checks.push(['defaultSidebarCollapsed: the server renders the rail', rootOf(collapsedDefault).includes('data-shell-collapsed') && sidebarOf(collapsedDefault).includes('data-collapsed')]);

const depth = render({ navDepth: 2 });
checks.push(
  ['navDepth 2: the third level is not drawn', !sidebarOf(depth).includes('>Booster<') && !sidebarOf(depth).includes('>Widgets<')],
  ['navDepth 2: its drawn entry is current with aria-current="true" and adds up the counts', /aria-current="true"[^>]*data-nav-row="leaf"[^>]*data-nav-key="reviews"|data-nav-key="reviews"[^>]*aria-current="true"|aria-current="true"[^>]*data-nav-key="reviews"/.test(sidebarOf(depth)) && />2<\/span>/.test(sidebarOf(depth))],
  ['navDepth 2: exactly one row carries aria-current', (sidebarOf(depth).match(/aria-current=/g) ?? []).length === 1],
);

const look = render({ look: 'design-language' });
checks.push(
  ['look design-language: the root carries the look and the page ground', rootOf(look).includes('data-shell-look="design-language"') && rootOf(look).includes('data-shell-ground')],
  ['look with a background of its own: no page ground', !rootOf(render({ look: 'design-language', background: h('div', null) })).includes('data-shell-ground')],
);

const bar = render({ bottomBar: true });
const pill = bar.slice(bar.indexOf('<button', bar.indexOf('data-shell-bottom-bar-pill')), bar.indexOf('</button>', bar.indexOf('data-shell-bottom-bar-pill')));
checks.push(
  ['bottomBar: the bar with its pill slot', bar.includes('data-shell-bottom-bar=""') && bar.includes('data-shell-bottom-bar-pill=""')],
  ['bottomBar: the pill is a dialog trigger named Menu', pill.includes('aria-haspopup="dialog"') && pill.includes('aria-expanded="false"') && pill.includes('aria-label="Menu"') && pill.includes('>Menu</span>') && pill.includes('data-shell-menu-pill')],
  ['bottomBar: the label hides below 360 px', /max-\[359px\]:hidden/.test(pill)],
  ['bottomBar (standard layout): the top bar keeps its button only from 768 px', /data-shell-menu-button[^>]*class="[^"]*max-md:hidden/.test(headerOf(bar))],
  ['bottomBar + adaptive: no top bar menu button', !headerOf(render({ bottomBar: true, navLayout: 'adaptive' })).includes('data-shell-menu-button')],
);
const counted = render({ bottomBar: true, bottomBarMenuCount: 3 });
const countedPill = counted.slice(counted.indexOf('<button', counted.indexOf('data-shell-bottom-bar-pill')), counted.indexOf('</button>', counted.indexOf('data-shell-bottom-bar-pill')));
checks.push(
  ['bottomBarMenuCount: the count on the corner, named in the accessible name', /data-shell-menu-pill-count=""[^>]*>3<\/span>/.test(countedPill) && countedPill.includes('aria-label="Menu, 3 items waiting"')],
  ['bottomBarMenuCountLabel and bottomBarMenuLabel', render({ bottomBar: true, bottomBarMenuCount: 1, bottomBarMenuCountLabel: '1 unread reply', bottomBarMenuLabel: 'Menü' }).includes('aria-label="Menü, 1 unread reply"')],
);

checks.push(
  ['the contract names', BOTTOM_BAR_ATTRIBUTE === 'data-ddd-bottom-bar' && BOTTOM_BAR_STATES.composer === 'composer' && BOTTOM_BAR_CSS_VARIABLES.menuWidth === '--ddd-bottom-bar-menu-width' && BOTTOM_BAR_CSS_VARIABLES.composerBandHeight === '--ddd-composer-band-height' && BOTTOM_BAR_HIDING_BODY_CLASS === 'agent-modal-open'],
  ['setBottomBarComposerFocused is safe on the server', (() => { setBottomBarComposerFocused(true); setBottomBarComposerFocused(false); return true; })()],
);

let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? 'ok     ' : 'FAILED '} ${label}`);
  if (!passed) failed = true;
}
if (failed) process.exit(1);
