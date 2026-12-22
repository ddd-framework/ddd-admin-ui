import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isInToastRegion, keepOpenOnToastInteraction, TOAST_REGION_SELECTOR } from './toastRegion.ts';

/** A target whose `closest` answers for the toast selector only when it sits in a toast region. */
const targetIn = (inToast: boolean) => ({
  closest: (selector: string) => (selector === TOAST_REGION_SELECTOR && inToast ? {} : null),
});

const outsideEvent = (target: unknown) => {
  const event = { target: target as EventTarget | null, defaultPrevented: false, preventDefault: () => {} };
  event.preventDefault = () => {
    event.defaultPrevented = true;
  };
  return event;
};

describe('toast actions while a modal is open', () => {
  it('names sonner and a host region', () => {
    assert.match(TOAST_REGION_SELECTOR, /\[data-sonner-toaster\]/);
    assert.match(TOAST_REGION_SELECTOR, /\[data-toast-region\]/);
  });

  it('knows a target inside a toast region', () => {
    assert.equal(isInToastRegion(targetIn(true) as unknown as EventTarget), true);
    assert.equal(isInToastRegion(targetIn(false) as unknown as EventTarget), false);
    assert.equal(isInToastRegion(null), false);
    assert.equal(isInToastRegion({} as EventTarget), false);
  });

  it('a press on a toast keeps the dialog open, a press elsewhere closes it', () => {
    const onToast = outsideEvent(targetIn(true));
    keepOpenOnToastInteraction()(onToast);
    assert.equal(onToast.defaultPrevented, true);
    const elsewhere = outsideEvent(targetIn(false));
    keepOpenOnToastInteraction()(elsewhere);
    assert.equal(elsewhere.defaultPrevented, false);
  });

  it("runs the host's handler first", () => {
    const seen: boolean[] = [];
    const event = outsideEvent(targetIn(false));
    keepOpenOnToastInteraction<typeof event>(received => seen.push(received === event))(event);
    assert.deepEqual(seen, [true]);
  });
});
