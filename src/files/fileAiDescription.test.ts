import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fileAiDescriptionOf } from './fileView.ts';

describe('fileAiDescriptionOf', () => {
  it('answers the detail’s description, trimmed, with its date, model and language', () => {
    assert.deepEqual(
      fileAiDescriptionOf({ aiDescription: { text: '  A face in close-up.\n', generatedAt: '2026-12-14 09:30:00', model: 'TEST.VISION', languageCode: 'de' } }),
      { text: 'A face in close-up.', generatedAt: '2026-12-14 09:30:00', model: 'TEST.VISION', languageCode: 'de' }
    );
  });

  it('keeps markup as text: the drawer renders a text node', () => {
    assert.equal(fileAiDescriptionOf({ aiDescription: { text: '<b>bold</b> [link](javascript:x)' } })?.text, '<b>bold</b> [link](javascript:x)');
  });

  it('answers null without a detail, a description or its text (no block)', () => {
    assert.equal(fileAiDescriptionOf(null), null);
    assert.equal(fileAiDescriptionOf(undefined), null);
    assert.equal(fileAiDescriptionOf({}), null);
    assert.equal(fileAiDescriptionOf({ aiDescription: null }), null);
    assert.equal(fileAiDescriptionOf({ aiDescription: { text: '  ' } }), null);
  });
});
