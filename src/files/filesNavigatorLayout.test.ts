import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { FILES_NAVIGATOR_COLUMN_CLASS, FILES_NAVIGATOR_CSS_VARIABLES, FILES_NAVIGATOR_PLACEMENTS } from './filesNavigatorLayout.ts';

const fileManagerSource = readFileSync(new URL('./FileManager.tsx', import.meta.url), 'utf8');
const folderTreeSource = readFileSync(new URL('./FolderTree.tsx', import.meta.url), 'utf8');
const componentsCss = readFileSync(new URL('../components.css', import.meta.url), 'utf8');
/** The declarations of the sticky navigator rule (from its selector to its closing brace). */
const navigatorRule = /\[data-files-navigator='sticky'\] \{([\s\S]*?)\n {4}\}/.exec(componentsCss)?.[1] ?? '';

describe('the place navigator column of the file manager', () => {
  it('carries data-files-navigator on both columns (list and main override), sticky unless the page fills', () => {
    const marks = fileManagerSource.match(
      /data-files-navigator=\{navigator \? \(pageFill \? FILES_NAVIGATOR_PLACEMENTS\.fill : FILES_NAVIGATOR_PLACEMENTS\.sticky\) : undefined\}/g
    );
    assert.equal(marks?.length, 2);
    assert.equal(FILES_NAVIGATOR_PLACEMENTS.sticky, 'sticky');
    assert.equal(FILES_NAVIGATOR_PLACEMENTS.fill, 'fill');
  });

  it('leaves the sticky place to the rule, never to breakpoint classes a host would have to match', () => {
    assert.doesNotMatch(fileManagerSource, /md:sticky/);
    assert.doesNotMatch(FILES_NAVIGATOR_COLUMN_CLASS, /sticky|h-\[/);
    assert.match(FILES_NAVIGATOR_COLUMN_CLASS, /w-\[272px\]/);
  });

  it('sticks below the chrome from md and ends above the host’s foot bar', () => {
    assert.match(componentsCss, /@media \(width >= 48rem\) \{\s*\[data-files-navigator='sticky'\]/, 'from md (the column is hidden below)');
    assert.match(navigatorRule, /position: sticky;/);
    assert.match(navigatorRule, /top: var\(--files-navigator-top-resolved\);/);
    assert.match(navigatorRule, /--files-navigator-top-resolved: calc\(var\(--nav-h, 0px\) \+ 0\.75rem\);/);
    assert.match(navigatorRule, /align-self: flex-start;/, 'a stretched flex item would never stick');
    assert.match(navigatorRule, /height: calc\(100dvh - var\(--files-navigator-top-resolved\) - var\(--files-navigator-bottom-inset-resolved\)\);/);
    assert.match(navigatorRule, new RegExp(`var\\(\\s*${FILES_NAVIGATOR_CSS_VARIABLES.bottomInset},`), 'host bottom inset');
    assert.match(
      navigatorRule,
      /calc\(0\.75rem \+ max\(var\(--floating-foot-inset, 0px\), var\(--ddd-composer-band-height, 0px\)\) \+ env\(safe-area-inset-bottom, 0px\)\)/,
      'default: the foot bar or composer band and the safe area'
    );
  });

  it('scrolls its place list inside the column and keeps Trash at the foot', () => {
    assert.match(folderTreeSource, /<div className="-mx-2 min-h-0 flex-1 overflow-y-auto px-2">/);
    assert.match(folderTreeSource, /<div className="mt-auto shrink-0 border-t border-border pt-1\.5">/);
    assert.match(fileManagerSource, /'surface hidden shrink-0 overflow-hidden md:flex md:flex-col'/);
  });
});
