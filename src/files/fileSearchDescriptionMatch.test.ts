import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  FILE_SEARCH_DESCRIPTION_FOLDED_CHARACTERS,
  type FileSearchHitView,
  fileSearchHitDataOf,
  isFileSearchDescriptionFoldable,
  isFileSearchDescriptionMatch,
} from './fileSearchModel.ts';

const caption =
  'Eine realistische Aquarellillustration zeigt eine Nahaufnahme eines Gesichts mit geschlossenen Augen. Weiches Licht fällt von links, im Hintergrund verschwimmen Blätter in Grün und Ocker.';
const hit = (extra: Partial<FileSearchHitView>): FileSearchHitView => ({
  file: { id: 7, areaKey: 'team', folderId: null, name: 'IMG_0042.png', extension: 'png', family: 'IMAGE', sizeBytes: 1000, scanStatus: 'CLEAN' },
  areaKey: 'team',
  areaName: 'Team',
  folderNames: [],
  folderParam: '/',
  ...extra,
});

describe('isFileSearchDescriptionMatch', () => {
  it('is the hit whose one matched place is its description or caption', () => {
    assert.equal(isFileSearchDescriptionMatch(hit({ rankClass: 'MEANING', matchedPart: 'DESCRIPTION', passage: caption })), true);
    assert.equal(isFileSearchDescriptionMatch(hit({ rankClass: 'DESCRIPTION_WORDS', passage: caption })), true, 'a service without matchedPart: by the rank class');
  });

  it('is no description match for a passage of the text, a located passage, several passages or no passage', () => {
    assert.equal(isFileSearchDescriptionMatch(hit({ rankClass: 'ALL_WORDS', matchedPart: 'PASSAGE', passage: caption })), false);
    assert.equal(isFileSearchDescriptionMatch(hit({ matchedPart: 'DESCRIPTION', passage: caption, page: 2 })), false);
    assert.equal(isFileSearchDescriptionMatch(hit({ matchedPart: 'DESCRIPTION', passage: caption, furtherMatches: [{ passage: 'another place', line: 4 }] })), false);
    assert.equal(isFileSearchDescriptionMatch(hit({ matchedPart: 'DESCRIPTION', passage: null })), false);
  });

  it('carries matchedPart into the row data', () => {
    assert.equal(fileSearchHitDataOf(hit({ matchedPart: 'DESCRIPTION', passage: caption })).matchedPart, 'DESCRIPTION');
  });
});

describe('isFileSearchDescriptionFoldable', () => {
  it('folds only a description longer than the limit (a shorter one is shown whole)', () => {
    assert.equal(isFileSearchDescriptionFoldable(caption), false);
    assert.equal(isFileSearchDescriptionFoldable('x'.repeat(FILE_SEARCH_DESCRIPTION_FOLDED_CHARACTERS + 1)), true);
    assert.equal(isFileSearchDescriptionFoldable(` ${'x'.repeat(FILE_SEARCH_DESCRIPTION_FOLDED_CHARACTERS)} `), false);
  });
});
