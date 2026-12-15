import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { FILE_SEARCH_PREVIEW_COLUMN_CLASS, FILE_SEARCH_PREVIEW_CSS_VARIABLES, FILE_SEARCH_PREVIEW_LINK_CLASS } from './fileSearchPreviewLayout.ts';

const fileSearchSource = readFileSync(new URL('./FileSearch.tsx', import.meta.url), 'utf8');
const componentsCss = readFileSync(new URL('../components.css', import.meta.url), 'utf8');
/** The declarations of the sticky column rule (from its selector to its closing brace). */
const columnRule = /\[data-file-search-preview-column\] \{([\s\S]*?)\n {4}\}/.exec(componentsCss)?.[1] ?? '';

describe('the preview column of the file search', () => {
  it('draws picture, name and place as buttons with a visible focus ring', () => {
    assert.match(FILE_SEARCH_PREVIEW_LINK_CLASS, /focus-visible:ring-2/);
    assert.match(FILE_SEARCH_PREVIEW_LINK_CLASS, /focus-visible:outline-none/);
    for (const slot of ['file-search-preview-picture', 'file-search-preview-name', 'file-search-preview-place']) {
      assert.match(fileSearchSource, new RegExp(`<button[^>]*?type="button"[\\s\\S]{0,400}?data-slot="${slot}"`), `${slot} is a button`);
    }
  });

  it('opens the file’s details from the picture and the name, the folder from the place', () => {
    assert.match(fileSearchSource, /onClick=\{\(\) => openHit\(hit, 'open'\)\}[\s\S]{0,300}?data-slot="file-search-preview-picture"/);
    assert.match(fileSearchSource, /onClick=\{\(\) => openHit\(hit, 'open'\)\}[\s\S]{0,100}?data-slot="file-search-preview-name"/);
    assert.match(fileSearchSource, /onClick=\{\(\) => openHit\(hit, 'folder'\)\}[\s\S]{0,300}?data-slot="file-search-preview-place"/);
  });

  it('sticks below the page chrome from lg, scrolls on its own and ends above the host’s bottom bar', () => {
    assert.match(componentsCss, /@media \(width >= 64rem\) \{\s*\[data-file-search-preview-column\]/, 'from lg (the column is hidden below)');
    assert.match(columnRule, /position: sticky;/);
    assert.match(columnRule, /top: var\(--file-search-preview-top-resolved\);/);
    assert.match(columnRule, /align-self: flex-start;/, 'a stretched flex item would never stick');
    assert.match(columnRule, /max-height: calc\(100dvh - var\(--file-search-preview-top-resolved\) - var\(--file-search-preview-bottom-inset-resolved\)\);/);
    assert.match(columnRule, /overflow-y: auto;/);
    assert.match(columnRule, new RegExp(`var\\(\\s*${FILE_SEARCH_PREVIEW_CSS_VARIABLES.top}, calc\\(var\\(--nav-h, 0px\\) \\+ 1rem\\)\\)`), 'host top, default the top bar');
    assert.match(columnRule, new RegExp(`var\\(\\s*${FILE_SEARCH_PREVIEW_CSS_VARIABLES.bottomInset},`), 'host bottom inset');
    assert.match(columnRule, /max\(var\(--floating-foot-inset, 0px\), var\(--ddd-composer-band-height, 0px\)\) \+ env\(safe-area-inset-bottom, 0px\)/, 'default: the foot bar or composer band and the safe area');
  });

  it('is the one column of list and tile view, marked for the rule', () => {
    assert.match(FILE_SEARCH_PREVIEW_COLUMN_CLASS, /\blg:flex\b/);
    assert.equal((fileSearchSource.match(/data-file-search-preview-column=""/g) ?? []).length, 1);
    assert.match(fileSearchSource, /className=\{FILE_SEARCH_PREVIEW_COLUMN_CLASS\} data-file-search-preview-column=""/);
  });
});
