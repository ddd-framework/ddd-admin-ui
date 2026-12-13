import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FILE_SCAN_LIMIT_REASON_CODE, newestVersionDetailPartsOf, newestVersionStateOf } from './fileView.ts';

const versionText = (versionNumber: number): string => `Version ${versionNumber}`;

describe('a newest version above the size limit of the malware check', () => {
  it('has its own state, not the type refusal', () => {
    assert.equal(newestVersionStateOf({ newestVersionStatus: 'BLOCKED', newestVersionReasonCode: FILE_SCAN_LIMIT_REASON_CODE }), 'tooLargeForCheck');
    assert.equal(newestVersionStateOf({ newestVersionStatus: 'BLOCKED', newestVersionReasonCode: 'TYPE_POLICY' }), 'blocked');
    assert.equal(newestVersionStateOf({ newestVersionStatus: 'BLOCKED' }), 'blocked');
  });

  it('names the limit and never the server text', () => {
    const file = {
      newestVersionNumber: 2,
      newestVersionReason: 'scan limit: too large for the malware scan (limit 26214400 bytes, file 69800000 bytes); stored and locked',
      newestVersionReasonCode: FILE_SCAN_LIMIT_REASON_CODE,
    };
    assert.deepEqual(newestVersionDetailPartsOf(file, versionText, () => 'Limit: 25 MB'), ['Version 2', 'Limit: 25 MB']);
    assert.deepEqual(newestVersionDetailPartsOf(file, versionText, () => null), ['Version 2']);
  });

  it('keeps the server text only for a reason without a code', () => {
    assert.deepEqual(
      newestVersionDetailPartsOf({ newestVersionNumber: 3, newestVersionReason: 'the scan could not run' }, versionText, () => null),
      ['Version 3', 'the scan could not run']
    );
    assert.deepEqual(
      newestVersionDetailPartsOf({ newestVersionNumber: 3, newestVersionReason: 'refused by the type policy', newestVersionReasonCode: 'TYPE_POLICY' }, versionText, () => null),
      ['Version 3']
    );
  });
});
