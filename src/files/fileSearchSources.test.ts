import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  CLEARED_FILE_SEARCH_FILTERS,
  EMPTY_FILE_SEARCH_VALUES,
  type FileSearchConnectedDriveInput,
  type FileSearchRequest,
  type FileSearchValues,
  fileSearchFilterParametersOf,
  fileSearchOriginsOf,
  fileSearchPlacesOf,
  fileSearchRequestOf,
  fileSearchSourcePlanOf,
  fileSearchSourceSelectionOf,
  fileSearchSourcesPatchOf,
  fileSearchUnappliedFilterGroupsOf,
  hasFileSearchFilters,
} from './fileSearchModel.ts';

// our spaces 1, 2, 3; connected drives 10 and 11
const input = { ownSpaceKeys: ['1', '2', '3'], connectedDriveKeys: ['10', '11'] };
const drives: FileSearchConnectedDriveInput[] = [{ key: 10, unsupportedFilters: ['uploadedBy', 'createdByMe', 'origin'] }, { key: 11 }];
const values = (patch: Partial<FileSearchValues>): FileSearchValues => ({ ...EMPTY_FILE_SEARCH_VALUES, q: 'plan', ...patch });
const places = ['area', 'all', 'drives'] as const;

/** The request of the values on a place, with the selection of their source and space filter. */
const requestOf = (patch: Partial<FileSearchValues>): FileSearchRequest => {
  const searchValues = values(patch);
  const request = fileSearchRequestOf(searchValues, { places, areaKey: 1, folderId: null, sources: fileSearchSourceSelectionOf(searchValues, input) });
  assert.ok(request);
  return request;
};

/** Which requests are sent: `own` with its spaceIds, each drive by key. */
const sentOf = (request: FileSearchRequest): string[] => {
  const plan = fileSearchSourcePlanOf(request, drives);
  return [...(plan.ownSpaces ? [`own:${plan.ownSpaces.spaceKeys?.join(',') ?? '*'}`] : []), ...plan.connectedDrives.map(drive => `drive:${drive.key}`)];
};

describe('source selection', () => {
  it('reads no filter as every source', () => {
    assert.equal(fileSearchSourceSelectionOf({ sources: '', spaces: '' }, input), null);
    assert.equal(fileSearchSourceSelectionOf({}, input), null);
    // a value naming nothing known is no filter
    assert.equal(fileSearchSourceSelectionOf({ sources: '99,x', spaces: '42' }, input), null);
  });

  it('reads the own drive, single drives and spaces', () => {
    assert.deepEqual(fileSearchSourceSelectionOf({ sources: 'own' }, input), { ownSpaces: true, spaceKeys: null, connectedDriveKeys: [] });
    assert.deepEqual(fileSearchSourceSelectionOf({ sources: '11' }, input), { ownSpaces: false, spaceKeys: null, connectedDriveKeys: ['11'] });
    assert.deepEqual(fileSearchSourceSelectionOf({ sources: 'own,10,10,99' }, input), { ownSpaces: true, spaceKeys: null, connectedDriveKeys: ['10'] });
    // spaces alone: our chosen spaces, every connected drive as before
    assert.deepEqual(fileSearchSourceSelectionOf({ spaces: '1,3,77' }, input), { ownSpaces: true, spaceKeys: ['1', '3'], connectedDriveKeys: null });
    assert.deepEqual(fileSearchSourceSelectionOf({ sources: 'own', spaces: '2' }, input), { ownSpaces: true, spaceKeys: ['2'], connectedDriveKeys: [] });
  });

  it('drops the places the choice leaves out', () => {
    const base = { hasOpenFolder: false, hasSeveralAreas: true, hasConnectedDrives: true };
    assert.deepEqual(fileSearchPlacesOf(base), ['area', 'all', 'drives']);
    assert.deepEqual(fileSearchPlacesOf({ ...base, sources: fileSearchSourceSelectionOf({ sources: 'own' }, input) }), ['area', 'all']);
    assert.deepEqual(fileSearchPlacesOf({ ...base, sources: fileSearchSourceSelectionOf({ sources: '10' }, input) }), ['area', 'drives']);
    assert.deepEqual(fileSearchPlacesOf({ ...base, sources: fileSearchSourceSelectionOf({ spaces: '1' }, input) }), ['area', 'all', 'drives']);
  });

  it('moves the place to what was chosen', () => {
    assert.deepEqual(fileSearchSourcesPatchOf({ sources: 'own' }, values({ place: 'drives' }), input), { sources: 'own', spaces: '', place: 'all' });
    assert.deepEqual(fileSearchSourcesPatchOf({ sources: '10' }, values({ place: 'all' }), input), { sources: '10', spaces: '', place: 'drives' });
    assert.deepEqual(fileSearchSourcesPatchOf({ sources: '10' }, values({ place: 'area' }), input), { sources: '10', spaces: '', place: 'drives' });
    assert.deepEqual(fileSearchSourcesPatchOf({ spaces: '2' }, values({ place: 'folder' }), input), { sources: '', spaces: '2', place: 'all' });
    // a place the choice keeps stays; back to every source changes no place
    assert.deepEqual(fileSearchSourcesPatchOf({ sources: 'own,10' }, values({ place: 'drives' }), input), { sources: 'own,10', spaces: '' });
    assert.deepEqual(fileSearchSourcesPatchOf({ sources: '' }, values({ place: 'area', sources: 'own' }), input), { sources: '', spaces: '' });
  });
});

describe('which requests are sent', () => {
  it('asks our spaces on "all areas" and every connected drive on the drives place, as without the filter', () => {
    assert.deepEqual(sentOf(requestOf({ place: 'all' })), ['own:*']);
    assert.deepEqual(sentOf(requestOf({ place: 'drives' })), ['drive:10', 'drive:11']);
    // the open area is the host's own request: the plan asks nothing for it
    assert.deepEqual(sentOf(requestOf({ place: 'area' })), []);
  });

  it('own drive only: no connected drive is asked', () => {
    const request = requestOf({ place: 'all', sources: 'own' });
    assert.deepEqual(sentOf(request), ['own:*']);
    assert.deepEqual(sentOf({ ...request, place: 'drives' }), []);
  });

  it('one connected drive: just that request', () => {
    const request = requestOf({ place: 'drives', sources: '11' });
    assert.deepEqual(sentOf(request), ['drive:11']);
    assert.deepEqual(sentOf({ ...request, place: 'all' }), []);
  });

  it('several sources keep running side by side', () => {
    const request = requestOf({ place: 'drives', sources: 'own,10,11' });
    assert.deepEqual(sentOf(request), ['drive:10', 'drive:11']);
    assert.deepEqual(sentOf({ ...request, place: 'all' }), ['own:*']);
  });

  it('narrows our spaces to the chosen ones (spaceIds)', () => {
    assert.deepEqual(sentOf(requestOf({ place: 'all', spaces: '1,3' })), ['own:1,3']);
    assert.deepEqual(sentOf(requestOf({ place: 'all', sources: 'own', spaces: '2' })), ['own:2']);
  });
});

describe('further filters', () => {
  it('makes a search of a filter without words', () => {
    assert.equal(fileSearchRequestOf(values({ q: '' }), { places, areaKey: 1, folderId: null }), null);
    const request = fileSearchRequestOf(values({ q: '', mine: '1' }), { places, areaKey: 1, folderId: null });
    assert.equal(request?.createdByMe, true);
    assert.equal(fileSearchRequestOf(values({ q: '', origins: 'agent' }), { places, areaKey: 1, folderId: null })?.origins?.join(), 'AGENT');
  });

  it('sends uploaded by, created range and origin as parameters', () => {
    const request = requestOf({ place: 'all', uploadedBy: 'account:7', created: 'custom', createdFrom: '2026-01-01', createdTo: '2026-02-01', origins: 'IMPORT,upload,bogus' });
    assert.deepEqual(fileSearchFilterParametersOf(request), { uploadedBy: 'account:7', createdFrom: '2026-01-01', createdTo: '2026-02-01', origin: 'UPLOAD,IMPORT' });
    assert.deepEqual(fileSearchSourcePlanOf(request, drives).ownSpaces?.parameters, { uploadedBy: 'account:7', createdFrom: '2026-01-01', createdTo: '2026-02-01', origin: 'UPLOAD,IMPORT' });
    const createdThisYear = requestOf({ created: 'year' }).createdFrom;
    assert.match(createdThisYear ?? '', /^\d{4}-01-01$/);
  });

  it('leaves out of a drive what it cannot apply and names it', () => {
    const request = requestOf({ place: 'drives', mine: '1', origins: 'AGENT', created: 'custom', createdFrom: '2026-03-01' });
    const plan = fileSearchSourcePlanOf(request, drives);
    assert.deepEqual(plan.connectedDrives, [
      { key: '10', parameters: { createdFrom: '2026-03-01' }, unappliedFilters: ['createdByMe', 'origin'] },
      { key: '11', parameters: { createdByMe: true, createdFrom: '2026-03-01', origin: 'AGENT' }, unappliedFilters: [] },
    ]);
  });

  it('names unapplied filters once per group', () => {
    assert.deepEqual(fileSearchUnappliedFilterGroupsOf(['createdFrom', 'createdTo', 'origin', 'kinds', 'families', 'somethingElse']), ['created', 'origin', 'type', 'somethingElse']);
  });

  it('reads origins and clears every filter', () => {
    assert.deepEqual(fileSearchOriginsOf('migrated, AGENT,AGENT,x'), ['AGENT', 'MIGRATED']);
    const filtered = values({ sources: 'own', spaces: '1', uploadedBy: 'account:7', origins: 'COPY' });
    assert.equal(hasFileSearchFilters(filtered), true);
    assert.equal(hasFileSearchFilters({ ...filtered, ...CLEARED_FILE_SEARCH_FILTERS }), false);
    assert.equal(hasFileSearchFilters(values({})), false);
  });
});
