import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fileDateLabelOf, fileDateTimeLabelOf } from './fileDates.ts';

/** A local date-time as the backend sends it (offsetless UTC `Y-m-d H:i:s`). */
const backendValueOf = (date: Date) => date.toISOString().slice(0, 19).replace('T', ' ');
const NOW = new Date(2026, 11, 3, 12, 0).getTime();

describe('fileDateTimeLabelOf', () => {
  it('writes today and yesterday as words with the time', () => {
    assert.equal(fileDateTimeLabelOf(backendValueOf(new Date(2026, 11, 3, 9, 12)), { now: NOW, locale: 'de' }), 'Heute, 09:12');
    assert.equal(fileDateTimeLabelOf(backendValueOf(new Date(2026, 11, 2, 21, 52)), { now: NOW, locale: 'de' }), 'Gestern, 21:52');
    assert.match(fileDateTimeLabelOf(backendValueOf(new Date(2026, 11, 3, 9, 12)), { now: NOW, locale: 'en' }), /^Today, 9:12/);
  });
  it('writes older dates with their date and time', () => {
    assert.equal(fileDateTimeLabelOf(backendValueOf(new Date(2026, 10, 30, 22, 15)), { now: NOW, locale: 'de' }), '30.11.2026, 22:15');
  });
  it('shows "—" without a value and an unparsable value as stored', () => {
    assert.equal(fileDateTimeLabelOf(null, { now: NOW }), '—');
    assert.equal(fileDateTimeLabelOf('soon', { now: NOW }), 'soon');
  });
});

describe('fileDateLabelOf', () => {
  it('writes the day only', () => {
    assert.equal(fileDateLabelOf(backendValueOf(new Date(2026, 11, 3, 9, 12)), { now: NOW, locale: 'de' }), 'Heute');
    assert.equal(fileDateLabelOf(backendValueOf(new Date(2026, 10, 30, 22, 15)), { now: NOW, locale: 'de' }), '30.11.2026');
  });
});
