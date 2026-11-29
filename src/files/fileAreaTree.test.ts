import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildFileAreaTree, visibleAreasOfTree } from './fileAreaTree.ts';
import type { FileAreaGroupView, FileAreaRefView, FileAreaSectionView } from './fileView.ts';

const SECTIONS: FileAreaSectionView[] = [
  { key: 'own', label: 'Ours' },
  { key: 'connected', label: 'Connected drives' },
];

/** 150 areas in 8 groups: 2 pinned, 6 groups of own areas (40, 30, 25, 20, 15, 8), 2 connections (6 and 4 places). */
const buildLargeTree = () => {
  const areas: FileAreaRefView[] = [
    { key: 1, name: 'Library', sectionKey: 'own', pinned: true, groupKey: 'g1' },
    { key: 2, name: 'My space', sectionKey: 'own', pinned: true },
  ];
  const groups: FileAreaGroupView[] = [];
  const ownSizes = [40, 30, 25, 20, 15, 8];
  let nextKey = 100;
  ownSizes.forEach((size, index) => {
    const groupKey = `g${index + 1}`;
    groups.push({ key: groupKey, label: `Group ${index + 1}`, kind: 'group', sectionKey: 'own' });
    for (let member = 0; member < size; member++) areas.push({ key: nextKey++, name: `Area ${index + 1}.${member}`, sectionKey: 'own', groupKey });
  });
  [6, 4].forEach((size, index) => {
    const groupKey = `c${index + 1}`;
    groups.push({ key: groupKey, label: `Connection ${index + 1}`, detail: `person${index + 1}@example.org`, kind: 'connection', sectionKey: 'connected', status: index === 1 ? 'warning' : 'ok' });
    for (let member = 0; member < size; member++) areas.push({ key: nextKey++, name: `Place ${index + 1}.${member}`, sectionKey: 'connected', groupKey });
  });
  return { areas, groups };
};

describe('file area tree', () => {
  it('draws 150 areas in 8 groups: pinned first, large groups collapsed with their count, connections open', () => {
    const { areas, groups } = buildLargeTree();
    assert.equal(areas.length, 150);
    const sections = buildFileAreaTree({ areas, sections: SECTIONS, groups });
    assert.deepEqual(sections.map(section => section.key), ['own', 'connected']);
    const own = sections[0]?.entries ?? [];
    assert.deepEqual(
      own.slice(0, 2).map(entry => (entry.kind === 'area' ? entry.area.name : entry.group.label)),
      ['Library', 'My space'],
      'pinned areas lead their section, a pinned area never sits in a group'
    );
    const ownGroups = own.filter(entry => entry.kind === 'group');
    assert.equal(ownGroups.length, 6);
    assert.deepEqual(
      ownGroups.map(entry => (entry.kind === 'group' ? [entry.count, entry.isOpen] : null)),
      [[40, false], [30, false], [25, false], [20, false], [15, false], [8, true]]
    );
    const connected = sections[1]?.entries ?? [];
    assert.deepEqual(connected.map(entry => (entry.kind === 'group' ? [entry.group.label, entry.isOpen, entry.isCollapsible, entry.areas.length] : null)), [
      ['Connection 1', true, false, 6],
      ['Connection 2', true, false, 4],
    ]);
    assert.equal(visibleAreasOfTree(sections).length, 2 + 8 + 10);
  });

  it('opens the group of the open area and keeps the reader’s toggles', () => {
    const { areas, groups } = buildLargeTree();
    const opened = buildFileAreaTree({ areas, sections: SECTIONS, groups, openAreaKey: 105 });
    const first = opened[0]?.entries.find(entry => entry.kind === 'group');
    assert.equal(first?.kind === 'group' && first.isOpen, true);
    const closedByHand = buildFileAreaTree({ areas, sections: SECTIONS, groups, openAreaKey: 105, toggledGroups: new Map([['g1', false], ['g2', true]]) });
    const [groupOne, groupTwo] = closedByHand[0]?.entries.filter(entry => entry.kind === 'group') ?? [];
    assert.equal(groupOne?.kind === 'group' && groupOne.isOpen, false);
    assert.equal(groupTwo?.kind === 'group' && groupTwo.isOpen, true);
  });

  it('filters by area name and detail, by group label, opens what it finds and drops empty sections', () => {
    const { areas, groups } = buildLargeTree();
    const byName = buildFileAreaTree({ areas, sections: SECTIONS, groups, filter: 'area 3.1' });
    assert.equal(byName.length, 1);
    const hits = visibleAreasOfTree(byName).map(area => area.name);
    assert.ok(hits.includes('Area 3.1') && hits.includes('Area 3.19'));
    assert.ok(hits.every(name => name.startsWith('Area 3.1')));
    const byConnectionAddress = buildFileAreaTree({ areas, sections: SECTIONS, groups, filter: 'PERSON2@' });
    assert.deepEqual(byConnectionAddress.map(section => section.key), ['connected']);
    assert.equal(visibleAreasOfTree(byConnectionAddress).length, 4);
    assert.deepEqual(buildFileAreaTree({ areas, sections: SECTIONS, groups, filter: 'nothing like this' }), []);
  });

  it('lists a connection without places and sends unknown sections to the first one', () => {
    const sections = buildFileAreaTree({
      areas: [{ key: 7, name: 'Stray', sectionKey: 'nowhere' }],
      sections: SECTIONS,
      groups: [{ key: 'c9', label: 'Empty connection', kind: 'connection', sectionKey: 'connected' }],
    });
    assert.deepEqual(sections[0]?.entries.map(entry => (entry.kind === 'area' ? entry.area.name : '')), ['Stray']);
    assert.deepEqual(sections[1]?.entries.map(entry => (entry.kind === 'group' ? [entry.group.label, entry.count] : null)), [['Empty connection', 0]]);
  });

  it('without sections or groups is one flat list in the given order', () => {
    const sections = buildFileAreaTree({ areas: [{ key: 'b', name: 'B' }, { key: 'a', name: 'A' }] });
    assert.equal(sections.length, 1);
    assert.deepEqual(sections[0]?.entries.map(entry => (entry.kind === 'area' ? entry.area.key : null)), ['b', 'a']);
  });
});
