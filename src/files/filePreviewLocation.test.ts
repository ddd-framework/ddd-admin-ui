import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { initiallyShownPdfPages, pdfPageOfLocation, textLineOfLocation, textOffsetOfLine } from './filePreviewLocation.ts';

describe('where a preview opens', () => {
  it('opens a PDF at the page and a presentation at the slide; a sheet and a line at the start', () => {
    assert.equal(pdfPageOfLocation({ kind: 'page', number: 7 }), 7);
    assert.equal(pdfPageOfLocation({ kind: 'slide', number: 3 }), 3);
    assert.equal(pdfPageOfLocation({ kind: 'sheet', number: 2 }), null);
    assert.equal(pdfPageOfLocation({ kind: 'line', number: 41 }), null);
    assert.equal(pdfPageOfLocation({ kind: 'page', number: 0 }), null);
    assert.equal(pdfPageOfLocation(null), null);
  });

  it('opens a text at the line', () => {
    assert.equal(textLineOfLocation({ kind: 'line', number: 41 }), 41);
    assert.equal(textLineOfLocation({ kind: 'page', number: 2 }), null);
    assert.equal(textLineOfLocation(undefined), null);
  });

  it('shows whole steps of pages up to the page to open', () => {
    assert.equal(initiallyShownPdfPages(null, 3, 40), 3);
    assert.equal(initiallyShownPdfPages(2, 3, 40), 3);
    assert.equal(initiallyShownPdfPages(7, 3, 40), 9);
    assert.equal(initiallyShownPdfPages(99, 3, 10), 12, 'past the end: the last page, in whole steps');
  });

  it('finds where a line starts', () => {
    assert.equal(textOffsetOfLine('a\nbb\nccc', 1), 0);
    assert.equal(textOffsetOfLine('a\nbb\nccc', 3), 5);
    assert.equal(textOffsetOfLine('a\nbb\nccc', 4), null);
  });
});
