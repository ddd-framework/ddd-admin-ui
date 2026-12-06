import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { fileUploadActionsOf } from './fileUploadActions.ts';

describe('upload actions', () => {
  it('offers "Upload folder" before "Upload files" where folders can be created', () => {
    assert.deepEqual(fileUploadActionsOf({ canUploadHere: true, canCreateFoldersHere: true, atMaxFolderDepth: false }), [
      { key: 'uploadFolder', disabled: false },
      { key: 'uploadFiles', disabled: false },
    ]);
  });

  it('leaves "Upload folder" out in a link tab or a filtered list', () => {
    assert.deepEqual(fileUploadActionsOf({ canUploadHere: true, canCreateFoldersHere: false, atMaxFolderDepth: false }), [
      { key: 'uploadFiles', disabled: false },
    ]);
  });

  it('switches "Upload folder" off at the deepest folder level', () => {
    assert.deepEqual(fileUploadActionsOf({ canUploadHere: true, canCreateFoldersHere: true, atMaxFolderDepth: true }), [
      { key: 'uploadFolder', disabled: true },
      { key: 'uploadFiles', disabled: false },
    ]);
  });

  it('switches both off without an upload here', () => {
    assert.deepEqual(fileUploadActionsOf({ canUploadHere: false, canCreateFoldersHere: true, atMaxFolderDepth: false }), [
      { key: 'uploadFolder', disabled: true },
      { key: 'uploadFiles', disabled: true },
    ]);
  });
});

describe('upload action parity of the layouts', () => {
  const source = readFileSync(new URL('./FileManager.tsx', import.meta.url), 'utf8');

  it('draws every upload button from the one list', () => {
    // the texts stand once, in the one renderer; the page actions, the area head and the empty folder map the list
    assert.equal(source.match(/\{t\('Upload folder'\)\}/g)?.length, 1);
    assert.equal(source.match(/\{t\('Upload files'\)\}/g)?.length, 1);
    assert.match(source, /uploadActions\.map\(action => renderUploadAction\(action, 'page'\)\)/);
    assert.match(source, /uploadActions\.map\(action => withReason\(renderUploadAction\(action, 'head'\)/);
  });

  it('renders both pickers in every layout', () => {
    assert.equal(source.match(/\{uploadInput\}/g)?.length, 1);
    assert.equal(source.match(/\{uploadFolderInput\}/g)?.length, 1);
    assert.ok((source.match(/\{uploadInputs\}/g)?.length ?? 0) >= 3);
  });
});
