import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FORM_ACTIONS_DRAWER_ROW_CLASS, isChangeStatusShown } from './formActionsLayout.ts';

describe('FormActions in a drawer footer', () => {
  it('keeps the buttons at the end whether or not a change status is shown', () => {
    assert.ok(FORM_ACTIONS_DRAWER_ROW_CLASS.split(' ').includes('justify-end'));
  });
});

describe('isChangeStatusShown', () => {
  it('never shows a status without a known change state', () => {
    assert.equal(isChangeStatusShown({ showChangeStatus: undefined, hasChangeState: false, hasPrimary: true }), false);
    assert.equal(isChangeStatusShown({ showChangeStatus: true, hasChangeState: false, hasPrimary: true }), false);
  });

  it('shows it next to a save by default (unchanged for every form with a primary action)', () => {
    assert.equal(isChangeStatusShown({ showChangeStatus: undefined, hasChangeState: true, hasPrimary: true }), true);
  });

  it('says nothing about changes where there is nothing to save (no primary)', () => {
    assert.equal(isChangeStatusShown({ showChangeStatus: undefined, hasChangeState: true, hasPrimary: false }), false);
  });

  it('follows an explicit showChangeStatus', () => {
    assert.equal(isChangeStatusShown({ showChangeStatus: true, hasChangeState: true, hasPrimary: false }), true);
    assert.equal(isChangeStatusShown({ showChangeStatus: false, hasChangeState: true, hasPrimary: true }), false);
  });
});
