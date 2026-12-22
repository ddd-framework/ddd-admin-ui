import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import { flushSearchParamsWrites, queueSearchParamsWrite, queueShallowSearchParamsWrite, searchParamsWriteUrl } from './searchParamsWriter.ts';

type Location = { pathname: string; search: string; hash: string };

const withWindow = (location: Location) => {
  const history: { kind: string; url: string }[] = [];
  (globalThis as { window?: unknown }).window = {
    location,
    history: {
      pushState: (_state: unknown, _title: string, url: string) => history.push({ kind: 'pushState', url }),
      replaceState: (_state: unknown, _title: string, url: string) => history.push({ kind: 'replaceState', url }),
    },
  };
  return history;
};

const fakeRouter = () => {
  const calls: { kind: string; url: string }[] = [];
  const router = {
    push: (url: string) => calls.push({ kind: 'push', url }),
    replace: (url: string) => calls.push({ kind: 'replace', url }),
  };
  return { calls, router: router as unknown as Parameters<typeof queueSearchParamsWrite>[1] };
};

describe('search parameter writes keep the hash', () => {
  afterEach(() => {
    flushSearchParamsWrites();
    delete (globalThis as { window?: unknown }).window;
  });

  it('builds path, query and hash', () => {
    assert.equal(searchParamsWriteUrl('/list', 'q=a', '#section'), '/list?q=a#section');
    assert.equal(searchParamsWriteUrl('/list', '', '#section'), '/list#section');
    assert.equal(searchParamsWriteUrl('/list', 'q=a', ''), '/list?q=a');
    assert.equal(searchParamsWriteUrl('/list', '', '#'), '/list');
  });

  it('a router write (a filter change) keeps the anchor', () => {
    withWindow({ pathname: '/base/list', search: '?status=on', hash: '#results' });
    const { calls, router } = fakeRouter();
    queueSearchParamsWrite('/list', router, { q: 'abc' });
    flushSearchParamsWrites();
    assert.deepEqual(calls, [{ kind: 'replace', url: '/list?status=on&q=abc#results' }]);
  });

  it('a router write with push keeps the anchor too', () => {
    withWindow({ pathname: '/list', search: '?q=abc', hash: '#top' });
    const { calls, router } = fakeRouter();
    queueSearchParamsWrite('/list', router, { q: null }, { push: true });
    flushSearchParamsWrites();
    assert.deepEqual(calls, [{ kind: 'push', url: '/list#top' }]);
  });

  it('the shallow write keeps it as before', () => {
    const history = withWindow({ pathname: '/list', search: '', hash: '#results' });
    queueShallowSearchParamsWrite('replace', { edit: '5' });
    flushSearchParamsWrites();
    assert.deepEqual(history, [{ kind: 'replaceState', url: '/list?edit=5#results' }]);
  });
});
