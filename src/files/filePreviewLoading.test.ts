import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FILE_PREVIEW_SLOW_REQUEST_MS, type FilePreviewLoadingFacts, filePreviewLoadingBoxOf, filePreviewStateWhenSlow } from './filePreviewLoading.ts';

type State = FilePreviewLoadingFacts & { key: string; waitingText?: string | null };

const empty = (key: string): State => ({ key, url: null, error: null, pending: false, failed: false });

describe('filePreviewLoadingBoxOf', () => {
  it('shows the Skeleton for the first moment of the first request', () => {
    assert.equal(filePreviewLoadingBoxOf(empty('a')), 'skeleton');
  });

  it('shows the waiting box once the first request is slow', () => {
    assert.equal(filePreviewLoadingBoxOf({ ...empty('a'), slow: true }), 'waiting');
  });

  it('shows the waiting box while the server converts the rendition (pending)', () => {
    assert.equal(filePreviewLoadingBoxOf({ ...empty('a'), pending: true }), 'waiting');
  });

  it('shows the waiting box while the adapter waits', () => {
    assert.equal(filePreviewLoadingBoxOf({ ...empty('a'), waiting: true }), 'waiting');
  });

  it('shows nothing of its own once there is a link, an error or a refusal', () => {
    assert.equal(filePreviewLoadingBoxOf({ ...empty('a'), url: 'https://example.test/p', slow: true }), null);
    assert.equal(filePreviewLoadingBoxOf({ ...empty('a'), error: 'Forbidden', slow: true }), null);
    assert.equal(filePreviewLoadingBoxOf({ ...empty('a'), failed: true, pending: false, slow: true }), null);
  });

  it('waits about a second before it calls a request slow', () => {
    assert.equal(FILE_PREVIEW_SLOW_REQUEST_MS, 1000);
  });
});

describe('filePreviewStateWhenSlow', () => {
  it('marks a state without an answer slow', () => {
    assert.deepEqual(filePreviewStateWhenSlow(empty('a'), 'a', empty('a')), { ...empty('a'), slow: true });
  });

  it('marks slow when the state still belongs to an earlier file', () => {
    assert.deepEqual(filePreviewStateWhenSlow({ ...empty('old'), url: 'https://example.test/old' }, 'a', empty('a')), { ...empty('a'), slow: true });
  });

  it('keeps an answered state as it is (no flash after a fast answer)', () => {
    const answered = { ...empty('a'), url: 'https://example.test/p' };
    assert.equal(filePreviewStateWhenSlow(answered, 'a', empty('a')), answered);
    const pending = { ...empty('a'), pending: true };
    assert.equal(filePreviewStateWhenSlow(pending, 'a', empty('a')), pending);
    const waiting = { ...empty('a'), waiting: true, waitingText: 'Being checked' };
    assert.equal(filePreviewStateWhenSlow(waiting, 'a', empty('a')), waiting);
  });
});
