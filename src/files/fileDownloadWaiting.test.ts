import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fileDownloadWaitingIdsWith, isFileDownloadWaiting } from './fileDownloadWaiting.ts';

describe('fileDownloadWaitingIdsWith', () => {
  it('adds and removes a file by its id, numbers and strings alike', () => {
    const none: ReadonlySet<string> = new Set();
    const waiting = fileDownloadWaitingIdsWith(none, 7, true);
    assert.equal(isFileDownloadWaiting(waiting, 7), true);
    assert.equal(isFileDownloadWaiting(waiting, '7'), true);
    assert.equal(isFileDownloadWaiting(waiting, 8), false);
    assert.equal(isFileDownloadWaiting(waiting, null), false);
    const ended = fileDownloadWaitingIdsWith(waiting, '7', false);
    assert.equal(isFileDownloadWaiting(ended, 7), false);
  });

  it('answers the same set when nothing changes (no extra render)', () => {
    const none: ReadonlySet<string> = new Set();
    assert.equal(fileDownloadWaitingIdsWith(none, 7, false), none);
    const waiting = fileDownloadWaitingIdsWith(none, 7, true);
    assert.equal(fileDownloadWaitingIdsWith(waiting, 7, true), waiting);
  });
});
