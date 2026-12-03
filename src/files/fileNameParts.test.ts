import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fileNamePartsOf, personShortNameOf } from './fileNameParts.ts';

describe('fileNamePartsOf', () => {
  it('keeps the extension and the characters before it in the tail', () => {
    assert.deepEqual(fileNamePartsOf('acme-studio-performance-2026-vs-2025.pptx'), { head: 'acme-studio-performance-2026', tail: '-vs-2025.pptx' });
    assert.deepEqual(fileNamePartsOf('acme-studio-performance-2026-vs-2025.pdf'), { head: 'acme-studio-performance-2026', tail: '-vs-2025.pdf' });
  });
  it('leaves a short name whole', () => {
    assert.deepEqual(fileNamePartsOf('build.py'), { head: 'build.py', tail: '' });
    assert.deepEqual(fileNamePartsOf('notes.md'), { head: 'notes.md', tail: '' });
  });
  it('splits a name of medium length too (the head shortens only when the column is too narrow)', () => {
    assert.deepEqual(fileNamePartsOf('Kundennummern.xlsx'), { head: 'Kunde', tail: 'nnummern.xlsx' });
  });
  it('keeps the last characters of a name without an extension', () => {
    assert.deepEqual(fileNamePartsOf('Spesenabrechnung Quartal drei'), { head: 'Spesenabrechnung Quar', tail: 'tal drei' });
  });
  it('reads a long suffix after the last dot as part of the name', () => {
    const parts = fileNamePartsOf('report.final-version-for-the-board');
    assert.equal(parts.tail, 'he-board');
  });
  it('never splits a character outside the basic plane', () => {
    const parts = fileNamePartsOf('Fotos vom Ausflug 🚲🚲🚲 nach Trier.jpg');
    assert.equal(parts.head + parts.tail, 'Fotos vom Ausflug 🚲🚲🚲 nach Trier.jpg');
    assert.equal(parts.tail, 'ch Trier.jpg');
  });
});

describe('personShortNameOf', () => {
  it('keeps the first name', () => {
    assert.equal(personShortNameOf('Katharina Muster-Schmidt'), 'Katharina');
    assert.equal(personShortNameOf('  Anna '), 'Anna');
    assert.equal(personShortNameOf(null), '');
  });
});
