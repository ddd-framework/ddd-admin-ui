import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  navGroupCaretClassOf,
  railFlyoutHeadingClassOf,
  railFlyoutHeadingLinkClassOf,
  railFlyoutHeadingSeparatorOf,
  railTooltipClassOf,
} from './navDisplayClasses.ts';
import { cn } from '../primitives/cn.ts';

const CARET = 'size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none';
const HEADING = 'text-xs font-medium text-muted-foreground';

describe('the side menu display options', () => {
  it('navGroupCaretClassName: added to the caret, the caret unchanged without it', () => {
    assert.equal(navGroupCaretClassOf({}, false), CARET);
    assert.equal(navGroupCaretClassOf({}, true), `${CARET} rotate-180`);
    assert.equal(navGroupCaretClassOf({ groupCaretClassName: 'host-caret' }, true), `${CARET} rotate-180 host-caret`);
  });

  it('railTooltipClassName: the rail tooltip carries it, nothing without it', () => {
    assert.equal(railTooltipClassOf({}), undefined);
    assert.equal(railTooltipClassOf({ railTooltipClassName: 'host-tooltip' }), 'host-tooltip');
  });

  it('railFlyoutHeadingClassName: on headings as text and as link, unchanged without it', () => {
    assert.equal(railFlyoutHeadingClassOf({}), HEADING);
    assert.equal(railFlyoutHeadingClassOf({ railFlyoutHeadingClassName: 'host-heading' }), `${HEADING} host-heading`);
    assert.equal(railFlyoutHeadingLinkClassOf({}, false), HEADING);
    // the classes of the heading link before the option (tailwind-merge drops the overridden weight and colour)
    assert.equal(railFlyoutHeadingLinkClassOf({}, true), cn(HEADING, 'bg-tint-strong font-semibold text-foreground'));
    assert.equal(
      railFlyoutHeadingLinkClassOf({ railFlyoutItemClassName: 'host-item', railFlyoutHeadingClassName: 'host-heading' }, false),
      `${HEADING} host-item host-heading`
    );
  });

  it('railFlyoutHeadingSeparator: the rule shows by default, false removes it, its class is the host one', () => {
    assert.deepEqual(railFlyoutHeadingSeparatorOf({}), { className: undefined });
    assert.deepEqual(railFlyoutHeadingSeparatorOf({ railFlyoutHeadingSeparator: true }), { className: undefined });
    assert.equal(railFlyoutHeadingSeparatorOf({ railFlyoutHeadingSeparator: false, railFlyoutHeadingSeparatorClassName: 'x' }), null);
    assert.deepEqual(railFlyoutHeadingSeparatorOf({ railFlyoutHeadingSeparatorClassName: 'host-rule' }), { className: 'host-rule' });
  });
});
