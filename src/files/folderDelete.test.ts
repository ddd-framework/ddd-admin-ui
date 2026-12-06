import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { TranslateFn } from '../i18n/store.ts';
import type { FolderView } from './fileView.ts';
import { folderDeleteContentFromTree, folderDeleteDescription, resolveFolderDeleteContent, runFolderDeleteExclusively } from './folderDelete.ts';

// renders the English text with its replacements and a plain ICU plural, enough to read the sentence
const renderEnglish: TranslateFn = (text, options) => {
  let rendered = text.replace(/\{count, plural, one \{([^}]*)\} other \{([^}]*)\}\}/g, (_match, one: string, other: string) =>
    (options?.count === 1 ? one : other).replace('#', String(options?.count))
  );
  for (const [name, value] of Object.entries(options?.replacements ?? {})) rendered = rendered.replace(`%${name}%`, String(value));
  return rendered;
};

const folder = (id: number, parentId: number | null, counts: Partial<FolderView> = {}): FolderView => ({
  id,
  areaKey: 'docs',
  parentId,
  name: `Folder ${id}`,
  ...counts,
});

describe('folderDeleteContentFromTree', () => {
  it('sums the file counts of the folder and every folder below it', () => {
    const folders = [folder(1, null, { fileCount: 2 }), folder(2, 1, { fileCount: 3 }), folder(3, 2, { fileCount: 0 }), folder(4, null, { fileCount: 9 })];
    assert.deepEqual(folderDeleteContentFromTree(folders, 1), { fileCount: 5, folderCount: 2 });
  });

  it('reads an entry count less the folders directly inside when the file count is absent', () => {
    const folders = [folder(1, null, { entryCount: 3 }), folder(2, 1, { fileCount: 1 })];
    assert.deepEqual(folderDeleteContentFromTree(folders, 1), { fileCount: 3, folderCount: 1 });
  });

  it('never reads a missing count as 0: one folder of the subtree without a count makes the file count unknown', () => {
    assert.deepEqual(folderDeleteContentFromTree([folder(1, null)], 1), { fileCount: null, folderCount: 0 });
    const folders = [folder(1, null, { fileCount: 0 }), folder(2, 1, { fileCount: null })];
    assert.deepEqual(folderDeleteContentFromTree(folders, 1), { fileCount: null, folderCount: 1 });
    assert.deepEqual(folderDeleteContentFromTree([], 7), { fileCount: null, folderCount: 0 });
  });
});

describe('resolveFolderDeleteContent', () => {
  const fromTree = { fileCount: null, folderCount: 0 };

  it("takes the adapter's count over the tree's", async () => {
    assert.deepEqual(await resolveFolderDeleteContent(fromTree, async () => ({ fileCount: 1, folderCount: 0 })), { fileCount: 1, folderCount: 0 });
  });

  it('keeps the tree count without an adapter count, on a failure and on a timeout', async () => {
    assert.equal(await resolveFolderDeleteContent(fromTree, undefined), fromTree);
    assert.equal(
      await resolveFolderDeleteContent(fromTree, async () => {
        throw new Error('offline');
      }),
      fromTree
    );
    assert.equal(await resolveFolderDeleteContent(fromTree, () => new Promise(() => undefined), 5), fromTree);
  });
});

describe('folderDeleteDescription', () => {
  it('names no number while the file count is unknown (no false "0 files")', () => {
    assert.equal(
      folderDeleteDescription({ fileCount: null, folderCount: 0 }, true, renderEnglish),
      'The files in this folder move to the trash; the folder is removed.'
    );
    assert.equal(
      folderDeleteDescription({ fileCount: null, folderCount: 2 }, true, renderEnglish),
      'The files in this folder and its 2 subfolders move to the trash; the folders are removed.'
    );
  });

  it('names the known numbers', () => {
    assert.equal(folderDeleteDescription({ fileCount: 1, folderCount: 0 }, true, renderEnglish), 'Its 1 file moves to the trash; the folder is removed.');
    assert.equal(folderDeleteDescription({ fileCount: 2, folderCount: 0 }, true, renderEnglish), 'Its 2 files move to the trash; the folder is removed.');
    assert.equal(
      folderDeleteDescription({ fileCount: 4, folderCount: 1 }, true, renderEnglish),
      'Its 4 files and those of 1 subfolder move to the trash; the folders are removed.'
    );
    assert.equal(
      folderDeleteDescription({ fileCount: 0, folderCount: 3 }, true, renderEnglish),
      'The folder and its 3 subfolders are removed; they hold no files.'
    );
    assert.equal(folderDeleteDescription({ fileCount: 0, folderCount: 0 }, true, renderEnglish), 'The empty folder is removed.');
  });

  it('without a trash says everything is deleted for good', () => {
    assert.equal(
      folderDeleteDescription({ fileCount: null, folderCount: 0 }, false, renderEnglish),
      'The folder and everything in it are deleted. This cannot be undone.'
    );
  });
});

describe('runFolderDeleteExclusively', () => {
  it('ignores a second delete while one runs (no second count, no second confirm) and frees the gate afterwards', async () => {
    const gate = { current: false };
    let release: () => void = () => undefined;
    let runs = 0;
    const first = runFolderDeleteExclusively(gate, async () => {
      runs++;
      await new Promise<void>(resolve => {
        release = resolve;
      });
    });
    assert.equal(await runFolderDeleteExclusively(gate, async () => void runs++), false);
    release();
    assert.equal(await first, true);
    assert.equal(runs, 1);
    assert.equal(gate.current, false);
    assert.equal(await runFolderDeleteExclusively(gate, async () => void runs++), true);
    assert.equal(runs, 2);
  });

  it('frees the gate when the delete throws', async () => {
    const gate = { current: false };
    await assert.rejects(
      runFolderDeleteExclusively(gate, async () => {
        throw new Error('offline');
      })
    );
    assert.equal(gate.current, false);
  });
});
