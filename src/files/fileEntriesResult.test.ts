import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isFileEntriesResult } from './fileEntriesResult.ts';

describe('isFileEntriesResult', () => {
  it('reads an answer with skipped entries or a done count, nothing else', () => {
    assert.equal(isFileEntriesResult({ doneCount: 2, skipped: [{ id: '4', reason: 'It is in the trash.' }] }), true);
    assert.equal(isFileEntriesResult({ doneCount: 0 }), true);
    assert.equal(isFileEntriesResult({ skipped: [] }), true);
    assert.equal(isFileEntriesResult({ processedCount: 3, skipped: { elements: [] } }), false);
    assert.equal(isFileEntriesResult(undefined), false);
    assert.equal(isFileEntriesResult(null), false);
  });
});
