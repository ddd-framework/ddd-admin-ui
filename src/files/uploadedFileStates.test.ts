import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { FileView } from './fileView.ts';
import { mergeUploadedFileViews, NO_UPLOADED_FILE_VIEWS, uploadedFileScanStateOf } from './uploadedFileStates.ts';

const fileOf = (id: number, overrides: Partial<FileView> = {}): FileView =>
  ({ id, name: `file-${id}.pdf`, isFolder: false, scanStatus: 'PENDING', ...overrides }) as FileView;

describe('the upload tray follows the scan state of the uploaded file', () => {
  it('names every outcome of the check', () => {
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'UPLOADING' })), 'checking');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'PENDING' })), 'checking');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'CLEAN' })), 'released');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'SKIPPED' })), 'released');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'BLOCKED' })), 'blocked');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'INFECTED' })), 'blocked');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'FAILED' })), 'failed');
  });

  it('never calls a file released whose state it does not know', () => {
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'QUARANTINED' as FileView['scanStatus'] })), 'checking');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: undefined as unknown as FileView['scanStatus'] })), 'checking');
  });

  it('judges an upload that became a new version by that version', () => {
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'CLEAN', hasPendingVersion: true })), 'checking');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'CLEAN', newestVersionStatus: 'PENDING' })), 'checking');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'CLEAN', newestVersionStatus: 'BLOCKED' })), 'blocked');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'CLEAN', newestVersionStatus: 'INFECTED' })), 'blocked');
    assert.equal(uploadedFileScanStateOf(fileOf(1, { scanStatus: 'CLEAN', newestVersionStatus: 'FAILED' })), 'failed');
  });

  it('an upload in the scanning state turns released when its row is released', () => {
    const uploaded = ['7'];
    const whileScanning = mergeUploadedFileViews(NO_UPLOADED_FILE_VIEWS, uploaded, [fileOf(7, { scanStatus: 'PENDING' }), fileOf(8)]);
    assert.equal(uploadedFileScanStateOf(whileScanning.get('7') as FileView), 'checking');
    assert.equal(whileScanning.has('8'), false, 'a file the tray did not upload is not kept');
    const released = mergeUploadedFileViews(whileScanning, uploaded, [fileOf(7, { scanStatus: 'CLEAN' })]);
    assert.equal(uploadedFileScanStateOf(released.get('7') as FileView), 'released');
  });

  it('an upload in the scanning state turns blocked when its row is blocked', () => {
    const whileScanning = mergeUploadedFileViews(NO_UPLOADED_FILE_VIEWS, ['7'], [fileOf(7)]);
    const blocked = mergeUploadedFileViews(whileScanning, ['7'], [fileOf(7, { scanStatus: 'BLOCKED' })]);
    assert.equal(uploadedFileScanStateOf(blocked.get('7') as FileView), 'blocked');
  });

  it('keeps the last view of a file the open list does not show, drops a file no longer in the tray', () => {
    const released = mergeUploadedFileViews(NO_UPLOADED_FILE_VIEWS, ['7'], [fileOf(7, { scanStatus: 'CLEAN' })]);
    assert.equal(mergeUploadedFileViews(released, ['7'], []), released, 'another folder: nothing changes');
    assert.equal(mergeUploadedFileViews(released, ['7'], undefined), released, 'no list loaded: nothing changes');
    assert.equal(mergeUploadedFileViews(released, ['7'], [fileOf(7, { scanStatus: 'CLEAN' })]), released, 'the same state: the same map');
    assert.equal(mergeUploadedFileViews(released, [], []).size, 0);
  });

  it('compares ids as text', () => {
    const views = mergeUploadedFileViews(NO_UPLOADED_FILE_VIEWS, ['7'], [fileOf(7, { scanStatus: 'CLEAN' })]);
    assert.equal(views.get(String(7))?.scanStatus, 'CLEAN');
  });
});
