import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { FileUploadNameCheck } from './fileManagerAdapter.ts';
import {
  answerUploadConflict,
  currentUploadConflictOf,
  isUploadConflictChoiceOffered,
  skipUnansweredUploadConflicts,
  type UploadConflict,
  type UploadConflictDecisions,
  uploadConflictChoicesOf,
  uploadNameChunksOf,
  uploadResolutionOf,
} from './uploadConflicts.ts';
import { UPLOAD_TRAY_CLASS, uploadTrayStatusLineClassOf } from './uploadTrayLayout.ts';

const fileCheck = (name: string, canAddVersion = true): FileUploadNameCheck => ({
  name,
  isTaken: true,
  keepBothName: name.replace(/(\.[^.]+)?$/, ' (2)$1'),
  existingFileId: `id-${name}`,
  existingVersionId: `v-${name}`,
  canAddVersion,
});
const conflictOf = (uploadId: string, check: FileUploadNameCheck): UploadConflict => ({ uploadId, name: check.name, targetLabel: 'Reports', check });

const writable = conflictOf('u1', fileCheck('a.md'));
const readOnly = conflictOf('u2', fileCheck('b.md', false));
const folder = conflictOf('u3', { name: 'Reports', isTaken: true, isFolder: true, keepBothName: 'Reports (2)', canAddVersion: false });
const writableToo = conflictOf('u4', fileCheck('c.pdf'));
const none: UploadConflictDecisions = new Map();

describe('upload conflicts: what a conflict offers', () => {
  it('offers a new version only for a file the viewer may change', () => {
    assert.deepEqual(uploadConflictChoicesOf(writable), ['version', 'keepBoth', 'skip']);
    assert.deepEqual(uploadConflictChoicesOf(readOnly), ['keepBoth', 'skip']);
    assert.deepEqual(uploadConflictChoicesOf(folder), ['keepBoth', 'skip']);
  });

  it('never offers a version of a file the check named no id for', () => {
    const withoutId = conflictOf('u9', { ...fileCheck('x.md'), existingFileId: null });
    assert.equal(isUploadConflictChoiceOffered(withoutId, 'version'), false);
  });
});

describe('upload conflicts: answers', () => {
  it('answers one conflict at a time in order', () => {
    const conflicts = [writable, writableToo];
    assert.equal(currentUploadConflictOf(conflicts, none), writable);
    const afterFirst = answerUploadConflict(conflicts, none, 'version', false);
    assert.equal(afterFirst.get('u1'), 'version');
    assert.equal(currentUploadConflictOf(conflicts, afterFirst), writableToo);
    const afterSecond = answerUploadConflict(conflicts, afterFirst, 'keepBoth', false);
    assert.equal(afterSecond.get('u4'), 'keepBoth');
    assert.equal(currentUploadConflictOf(conflicts, afterSecond), null);
  });

  it('"for all" with a new version answers only where it is offered and asks about the others', () => {
    const conflicts = [writable, readOnly, folder, writableToo];
    const decisions = answerUploadConflict(conflicts, none, 'version', true);
    assert.equal(decisions.get('u1'), 'version');
    assert.equal(decisions.get('u4'), 'version');
    assert.equal(decisions.has('u2'), false);
    assert.equal(decisions.has('u3'), false);
    assert.equal(currentUploadConflictOf(conflicts, decisions), readOnly);
    const rest = answerUploadConflict(conflicts, decisions, 'skip', true);
    assert.equal(rest.get('u2'), 'skip');
    assert.equal(rest.get('u3'), 'skip');
    assert.equal(currentUploadConflictOf(conflicts, rest), null);
  });

  it('"for all" with keep both or skip answers every conflict', () => {
    const conflicts = [writable, readOnly, folder];
    const keepBoth = answerUploadConflict(conflicts, none, 'keepBoth', true);
    assert.deepEqual([...keepBoth.values()], ['keepBoth', 'keepBoth', 'keepBoth']);
    const skip = answerUploadConflict(conflicts, none, 'skip', true);
    assert.deepEqual([...skip.values()], ['skip', 'skip', 'skip']);
  });

  it('refuses a new version where it is not offered (no right): nothing changes', () => {
    const decisions = answerUploadConflict([readOnly], none, 'version', false);
    assert.equal(decisions, none);
    assert.equal(currentUploadConflictOf([readOnly], decisions), readOnly);
  });

  it('closing the question skips what is unanswered and keeps the answers', () => {
    const conflicts = [writable, readOnly];
    const answered = answerUploadConflict(conflicts, none, 'version', false);
    const closed = skipUnansweredUploadConflicts(conflicts, answered);
    assert.equal(closed.get('u1'), 'version');
    assert.equal(closed.get('u2'), 'skip');
  });
});

describe('upload conflicts: the resolution an upload goes with', () => {
  it('a new version names the file and the version it is written on', () => {
    assert.deepEqual(uploadResolutionOf(fileCheck('a.md'), 'version'), { kind: 'version', fileId: 'id-a.md', baseVersionId: 'v-a.md' });
  });

  it('keep both takes the proposed name; skip sends nothing', () => {
    assert.deepEqual(uploadResolutionOf(fileCheck('a.md'), 'keepBoth'), { kind: 'keepBoth', name: 'a (2).md' });
    assert.equal(uploadResolutionOf(fileCheck('a.md'), 'skip'), null);
  });

  it('checks the names of a large drop in calls of at most 100, each name once', () => {
    const names = Array.from({ length: 230 }, (_, index) => `f${index}.txt`);
    const chunks = uploadNameChunksOf([...names, 'f1.txt']);
    assert.deepEqual(chunks.map(chunk => chunk.length), [100, 100, 30]);
  });
});

describe('upload tray layout', () => {
  it('sits above the host chrome at the window foot', () => {
    assert.match(UPLOAD_TRAY_CLASS, /bottom-\[calc\(1rem_\+_var\(--floating-foot-inset,0px\)\)\]/);
  });

  it('shows an error whole, wrapped; other lines stay at two', () => {
    assert.doesNotMatch(uploadTrayStatusLineClassOf('failed'), /line-clamp/);
    assert.doesNotMatch(uploadTrayStatusLineClassOf('refused'), /line-clamp/);
    assert.match(uploadTrayStatusLineClassOf('failed'), /overflow-wrap:anywhere/);
    assert.match(uploadTrayStatusLineClassOf('uploading'), /line-clamp-2/);
  });
});
