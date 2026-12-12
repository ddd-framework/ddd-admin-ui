import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findActiveNavigation, type NavigationGroup, type NavigationItem } from '../logic/pure/navigation.ts';
import { limitNavigationDepth, menuActiveOf } from './navDepth.ts';

const NAVIGATION: NavigationItem[] = [
  { key: 'home', label: 'Home', href: '/', exact: true },
  {
    key: 'presence',
    label: 'Presence',
    children: [
      {
        key: 'reviews',
        label: 'Reviews',
        children: [
          { key: 'widgets', label: 'Widgets', href: '/reviews/widgets', badge: 2 },
          { key: 'booster', label: 'Booster', href: '/reviews/booster', badge: 1 },
        ],
      },
      { key: 'website', label: 'Website', href: '/website' },
      { key: 'listings', label: 'Listings', href: '/listings', children: [{ key: 'sync', label: 'Sync', href: '/listings/sync' }] },
    ],
  },
];

describe('the menu’s drawn levels', () => {
  it('without a depth the tree is the same array', () => {
    assert.equal(limitNavigationDepth(NAVIGATION, undefined), NAVIGATION);
    assert.equal(limitNavigationDepth(NAVIGATION, 0), NAVIGATION);
    assert.equal(limitNavigationDepth(NAVIGATION, 3), NAVIGATION);
  });

  it('two levels: a group on level 2 becomes one entry (its own page, else its first) with the counts added up', () => {
    const limited = limitNavigationDepth(NAVIGATION, 2);
    const presence = limited[1] as NavigationGroup;
    const [reviews, website, listings] = presence.children;
    assert.deepEqual(reviews, { key: 'reviews', label: 'Reviews', href: '/reviews/widgets', exact: true, badge: 3 });
    assert.equal(website, (NAVIGATION[1] as NavigationGroup).children[1]);
    assert.deepEqual(listings, { key: 'listings', label: 'Listings', href: '/listings' });
  });

  it('the active entry of a page the menu does not draw is the drawn entry above it, marked beneath', () => {
    const active = findActiveNavigation(NAVIGATION, '/reviews/booster');
    const menuActive = menuActiveOf(active, 2);
    assert.equal(menuActive?.item.key, 'reviews');
    assert.deepEqual(menuActive?.groups.map(group => group.key), ['presence']);
    assert.equal(menuActive?.beneath, true);
  });

  it('a page the menu draws keeps its active entry', () => {
    const active = findActiveNavigation(NAVIGATION, '/website');
    assert.equal(menuActiveOf(active, 2), active);
    assert.equal(menuActiveOf(active, undefined), active);
    const listingsPage = findActiveNavigation(NAVIGATION, '/listings');
    assert.equal(menuActiveOf(listingsPage, 2), listingsPage, 'a group with its own page, drawn as an entry, is its own page');
    assert.equal(menuActiveOf(findActiveNavigation(NAVIGATION, '/listings/sync'), 2)?.item.key, 'listings');
  });
});
