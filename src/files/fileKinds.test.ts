import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fileKindLabelOf, fileKindOf } from './fileKinds.ts';

const translate = (text: string, options: { context: string; replacements?: Record<string, string> }) =>
  Object.entries(options.replacements ?? {}).reduce((result, [name, value]) => result.replace(`%${name}%`, value), text);

describe('fileKindOf', () => {
  it('names the office kinds by extension, with their badge and colour', () => {
    assert.deepEqual([fileKindOf({ family: 'DOCUMENT', extension: 'docx' }).badge, fileKindOf({ family: 'DOCUMENT', extension: 'docx' }).tone], ['W', 'word']);
    assert.equal(fileKindOf({ family: 'SPREADSHEET', extension: 'xlsx' }).badge, 'X');
    assert.equal(fileKindOf({ family: 'PRESENTATION', extension: 'PPTX' }).badge, 'P');
    assert.equal(fileKindOf({ family: 'PDF', extension: 'pdf' }).tone, 'pdf');
  });
  it('draws pictures, video and audio with a glyph', () => {
    assert.equal(fileKindOf({ family: 'IMAGE', extension: 'png' }).glyph, 'image');
    assert.equal(fileKindOf({ family: 'VIDEO', extension: 'mp4' }).glyph, 'video');
    assert.equal(fileKindOf({ family: 'AUDIO', extension: 'mp3' }).glyph, 'audio');
  });
  it('draws fonts with the "Aa" badge in the foreground and names their format', () => {
    for (const extension of ['ttf', 'OTF', 'woff', 'woff2']) {
      const kind = fileKindOf({ family: 'OTHER', extension });
      assert.deepEqual([kind.key, kind.tone, kind.glyph, kind.badge], ['font', 'font', 'badge', 'Aa']);
    }
    assert.equal(fileKindLabelOf({ family: 'OTHER', extension: 'ttf' }, translate), 'Font (TrueType)');
    assert.equal(fileKindLabelOf({ family: 'OTHER', extension: 'woff2' }, translate), 'Web font (WOFF2)');
  });
  it('falls back to the family, and to a blank document', () => {
    assert.equal(fileKindOf({ family: 'PRESENTATION', extension: '' }).badge, 'P');
    assert.equal(fileKindOf({ family: 'OTHER', extension: '' }).glyph, 'blank');
    assert.equal(fileKindOf({ family: 'OTHER', extension: 'abcdef' }).badge, null);
  });
  it('labels a kind as a person reads it', () => {
    assert.equal(fileKindLabelOf({ family: 'IMAGE', extension: 'jpeg' }, translate), 'JPG image');
    assert.equal(fileKindLabelOf({ family: 'TEXT', extension: 'md' }, translate), 'Markdown text');
    assert.equal(fileKindLabelOf({ family: 'TEXT', extension: 'py' }, translate), 'Python script');
    assert.equal(fileKindLabelOf({ family: 'FOLDER' }, translate), 'Folder');
    assert.equal(fileKindLabelOf({ family: 'DOCUMENT', extension: '', typeLabel: 'Google Docs' }, translate), 'Google Docs');
  });
});
