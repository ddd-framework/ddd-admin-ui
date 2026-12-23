import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { MARKDOWN_PREVIEW_FRAME_CLASS } from './markdownPreviewClasses.ts';

describe('MarkdownPreview frame', () => {
  it('lets a wide table scroll inside the preview instead of widening the page', () => {
    const classes = MARKDOWN_PREVIEW_FRAME_CLASS.split(' ');
    for (const name of ['[&_table]:block', '[&_table]:max-w-full', '[&_table]:overflow-x-auto', 'min-w-0']) {
      assert.ok(classes.includes(name), name);
    }
  });
});
