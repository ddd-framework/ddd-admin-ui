import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildFileAreaTree, type FileAreaTreeEntry, fileAreaMarkOf, shownEntriesOfSection, visibleAreasOfTree } from './fileAreaTree.ts';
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
  it('draws 150 areas in 8 groups: pinned first, large groups collapsed with their count, connections open (and collapsible)', () => {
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
      ['Connection 1', true, true, 6],
      ['Connection 2', true, true, 4],
    ]);
    const closedConnection = buildFileAreaTree({ areas, sections: SECTIONS, groups, toggledGroups: new Map([['c1', false]]) })[1]?.entries ?? [];
    assert.deepEqual(closedConnection.map(entry => (entry.kind === 'group' ? entry.isOpen : null)), [false, true], 'the reader closes a connection');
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

it('a group that starts collapsed stays closed until it holds the open area', () => {
  const areas = [
    { key: 1, name: 'Internal', groupKey: 'world-7' },
    { key: 2, name: 'Shared with partners', groupKey: 'world-7' },
  ];
  const groups = [{ key: 'world-7', label: 'Musterwelt', kind: 'group' as const, startsCollapsed: true }];
  const closed = buildFileAreaTree({ areas, groups });
  const closedEntry = closed[0]?.entries[0];
  assert.equal(closedEntry?.kind === 'group' && closedEntry.isOpen, false);
  const open = buildFileAreaTree({ areas, groups, openAreaKey: 2 });
  const openEntry = open[0]?.entries[0];
  assert.equal(openEntry?.kind === 'group' && openEntry.isOpen, true);
});

describe('file area tree: limited sections, dimmed rows, marks', () => {
  /** A Worlds section of 20 Worlds (one area each), a dimmed test World among them, and a pinned area on top. */
  const buildWorlds = () => {
    const sections: FileAreaSectionView[] = [
      { key: 'own', label: '' },
      { key: 'worlds', label: 'Worlds', showCount: true, visibleLimit: 4, moreLabel: '%count% more Worlds' },
    ];
    const groups: FileAreaGroupView[] = [];
    const areas: FileAreaRefView[] = [{ key: 'library', name: 'Library', sectionKey: 'own', pinned: true }];
    for (let index = 0; index < 20; index++) {
      const dimmed = index === 0;
      groups.push({ key: `w${index}`, label: `World ${index}`, kind: 'group', sectionKey: 'worlds', startsCollapsed: true, dimmed, badge: dimmed ? 'Test' : null });
      areas.push({ key: index + 1, name: 'Internal', sectionKey: 'worlds', groupKey: `w${index}`, dimmed });
    }
    return { sections, groups, areas };
  };
  const labels = (entries: readonly FileAreaTreeEntry[]) => entries.map(entry => (entry.kind === 'group' ? entry.group.label : entry.area.name));

  it('shows the first rows, keeps the rest behind the more row and the dimmed rows after it, counts all', () => {
    const { sections, groups, areas } = buildWorlds();
    const worlds = buildFileAreaTree({ areas, sections, groups }).find(section => section.key === 'worlds');
    assert.ok(worlds);
    assert.deepEqual(labels(worlds.entries), ['World 1', 'World 2', 'World 3', 'World 4']);
    assert.equal(worlds.moreEntries.length, 15);
    assert.equal(worlds.isMoreOpen, false);
    assert.equal(worlds.moreLabel, '%count% more Worlds');
    assert.deepEqual(labels(worlds.trailingEntries), ['World 0']);
    assert.equal(worlds.count, 20);
    assert.equal(shownEntriesOfSection(worlds).length, 5);
  });

  it('shows the row of the open area beyond the limit, opens the rest on request, the filter shows everything', () => {
    const { sections, groups, areas } = buildWorlds();
    const open = buildFileAreaTree({ areas, sections, groups, openAreaKey: 12 }).find(section => section.key === 'worlds');
    assert.deepEqual(labels(open?.entries ?? []), ['World 1', 'World 2', 'World 3', 'World 4', 'World 11']);
    assert.equal(open?.moreEntries.length, 14);
    const expanded = buildFileAreaTree({ areas, sections, groups, expandedSections: new Set(['worlds']) }).find(section => section.key === 'worlds');
    assert.ok(expanded);
    assert.equal(expanded.isMoreOpen, true);
    assert.equal(shownEntriesOfSection(expanded).length, 20);
    const filtered = buildFileAreaTree({ areas, sections, groups, filter: 'world 1' }).find(section => section.key === 'worlds');
    assert.equal(filtered?.moreEntries.length, 0);
    assert.equal(filtered?.entries.length, 11, 'World 1 and World 10 … 19');
    assert.equal(filtered?.count, 11);
  });

  it('keeps a pinned area with a depth in its place after its pinned parent', () => {
    const sections = buildFileAreaTree({
      areas: [
        { key: 1, name: 'Personal', pinned: true },
        { key: 2, name: 'Test person', pinned: true, depth: 1, dimmed: true, badge: 'Test' },
        { key: 3, name: 'Other' },
      ],
    });
    assert.deepEqual(sections[0]?.entries.map(entry => (entry.kind === 'area' ? [entry.area.name, entry.area.depth ?? 0] : null)), [
      ['Personal', 0],
      ['Test person', 1],
      ['Other', 0],
    ]);
  });

  it('builds the initials of a mark', () => {
    assert.equal(fileAreaMarkOf('Acme Studio'), 'AS');
    assert.equal(fileAreaMarkOf('Bertrange'), 'B');
    assert.equal(fileAreaMarkOf('[AGENT-EVAL] Musterwelt'), 'AE');
    assert.equal(fileAreaMarkOf('Kayl/Tétange'), 'KT');
    assert.equal(fileAreaMarkOf('élan vital'), 'ÉV');
    assert.equal(fileAreaMarkOf(''), '');
  });
});

describe('file area tree: a group with its own area', () => {
  const groups: FileAreaGroupView[] = [
    { key: 'world-7', label: 'Musterwelt', kind: 'group', startsCollapsed: true, areaKey: 'w7', accessIconKind: 'shared', accessLabel: 'Shared with partners' },
    { key: 'world-8', label: 'Leere Welt', kind: 'group', startsCollapsed: true, areaKey: 'w8' },
  ];
  const areas: FileAreaRefView[] = [
    { key: 'w7', name: 'World files · Musterwelt', groupKey: 'world-7' },
    { key: 'c1', name: 'Spring ride', groupKey: 'world-7' },
    { key: 'c2', name: 'Autumn ride', groupKey: 'world-7' },
    { key: 'w8', name: 'World files · Leere Welt', groupKey: 'world-8' },
  ];
  const entriesOf = (input: Partial<Parameters<typeof buildFileAreaTree>[0]> = {}) =>
    (buildFileAreaTree({ areas, groups, ...input })[0]?.entries ?? []).filter((entry): entry is Extract<FileAreaTreeEntry, { kind: 'group' }> => entry.kind === 'group');

  it('names the own area as the row and lists only the other areas below', () => {
    const [world, emptyWorld] = entriesOf();
    assert.equal(world?.ownArea?.key, 'w7');
    assert.deepEqual(world?.areas.map(area => area.key), ['c1', 'c2']);
    assert.equal(world?.count, 2);
    assert.equal(world?.isCollapsible, true);
    assert.equal(emptyWorld?.ownArea?.key, 'w8');
    assert.equal(emptyWorld?.isCollapsible, false, 'a World without campaigns has no chevron');
    assert.equal(emptyWorld?.isOpen, false);
  });

  it('opens the group while its own area or one of its areas is open', () => {
    assert.equal(entriesOf()[0]?.isOpen, false);
    assert.equal(entriesOf({ openAreaKey: 'w7' })[0]?.isOpen, true);
    assert.equal(entriesOf({ openAreaKey: 'c2' })[0]?.isOpen, true);
  });

  it('lists the own area once in reading order, the others only while open', () => {
    assert.deepEqual(visibleAreasOfTree(buildFileAreaTree({ areas, groups })).map(area => area.key), ['w7', 'w8']);
    assert.deepEqual(visibleAreasOfTree(buildFileAreaTree({ areas, groups, openAreaKey: 'c1' })).map(area => area.key), ['w7', 'c1', 'c2', 'w8']);
  });

  it('keeps a group whose own area matches the filter', () => {
    const [world] = entriesOf({ filter: 'world files · muster' });
    assert.equal(world?.ownArea?.key, 'w7');
    assert.deepEqual(world?.areas.map(area => area.key), ['c1', 'c2']);
    const [byCampaign] = entriesOf({ filter: 'autumn' });
    assert.deepEqual(byCampaign?.areas.map(area => area.key), ['c2']);
  });

  it('falls back to a group that only expands when its area is not listed', () => {
    const [world] = buildFileAreaTree({ areas: areas.filter(area => area.key !== 'w7'), groups })[0]?.entries ?? [];
    assert.equal(world?.kind === 'group' && world.ownArea, null);
    assert.equal(world?.kind === 'group' && world.isCollapsible, true);
  });
});
