import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { FILE_SEARCH_PREVIEW_LINK_CLASS } from './fileSearchPreviewLayout.ts';

const fileSearchSource = readFileSync(new URL('./FileSearch.tsx', import.meta.url), 'utf8');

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
});
