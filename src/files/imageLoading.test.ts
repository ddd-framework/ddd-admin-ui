import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createImageLoadController, createImageLoadQueue, type ImageLoadPhase, IMAGE_LOAD_RETRY_DELAYS_MS } from './imageLoading.ts';

/** Timers that run only when the test advances the clock. */
const fakeClock = () => {
  let now = 0;
  const timers = new Map<number, { at: number; callback: () => void }>();
  let nextId = 1;
  return {
    setTimer: (callback: () => void, delayMs: number) => {
      const id = nextId++;
      timers.set(id, { at: now + delayMs, callback });
      return id;
    },
    clearTimer: (timer: unknown) => {
      timers.delete(timer as number);
    },
    advance: (ms: number) => {
      const until = now + ms;
      for (;;) {
        const due = [...timers.entries()].filter(([, timer]) => timer.at <= until).sort((left, right) => left[1].at - right[1].at)[0];
        if (!due) break;
        timers.delete(due[0]);
        now = due[1].at;
        due[1].callback();
      }
      now = until;
    },
    get pending() {
      return timers.size;
    },
  };
};

describe('createImageLoadQueue', () => {
  it('runs at most the cap at once and starts the next when a slot is given back', () => {
    const queue = createImageLoadQueue(8);
    const started: number[] = [];
    const releases = Array.from({ length: 30 }, (_, index) => queue.acquire(() => started.push(index)));
    assert.equal(started.length, 8);
    assert.equal(queue.running, 8);
    assert.equal(queue.waiting, 22);
    releases[0]();
    releases[0]();
    assert.deepEqual(started, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    // a waiting request that leaves the line never starts
    releases[9]();
    releases[1]();
    assert.equal(started.at(-1), 10);
    assert.equal(queue.running, 8);
    for (const release of releases) release();
    assert.equal(queue.running, 0);
    assert.equal(queue.waiting, 0);
    assert.equal(started.includes(9), false);
  });

  it('has no cap for null or a value that is no positive number', () => {
    for (const cap of [null, 0, -1, Number.NaN]) {
      const queue = createImageLoadQueue(cap);
      let started = 0;
      for (let index = 0; index < 50; index++) queue.acquire(() => started++);
      assert.equal(started, 50);
    }
  });
});

describe('createImageLoadController', () => {
  const controllerOf = (queue: ReturnType<typeof createImageLoadQueue> | null, clock: ReturnType<typeof fakeClock>) => {
    const phases: ImageLoadPhase[] = [];
    const controller = createImageLoadController({
      queue,
      onChange: state => phases.push(state.phase),
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    });
    return { controller, phases };
  };

  it('retries a picture that fails twice with 1 s and 2 s, then shows it', () => {
    const clock = fakeClock();
    const { controller } = controllerOf(createImageLoadQueue(8), clock);
    controller.start();
    assert.deepEqual(controller.state, { phase: 'loading', attempt: 1 });
    controller.errored();
    assert.equal(controller.state.phase, 'waiting');
    clock.advance(999);
    assert.equal(controller.state.phase, 'waiting');
    clock.advance(1);
    assert.deepEqual(controller.state, { phase: 'loading', attempt: 2 });
    controller.errored();
    clock.advance(1999);
    assert.equal(controller.state.phase, 'waiting');
    clock.advance(1);
    assert.deepEqual(controller.state, { phase: 'loading', attempt: 3 });
    controller.loaded();
    assert.deepEqual(controller.state, { phase: 'loaded', attempt: 3 });
    assert.equal(clock.pending, 0);
  });

  it('gives up after the last retry and answers failed (the caller shows the icon)', () => {
    const clock = fakeClock();
    const queue = createImageLoadQueue(8);
    const { controller } = controllerOf(queue, clock);
    controller.start();
    for (const delay of IMAGE_LOAD_RETRY_DELAYS_MS) {
      controller.errored();
      clock.advance(delay);
      assert.equal(controller.state.phase, 'loading');
    }
    controller.errored();
    assert.deepEqual(controller.state, { phase: 'failed', attempt: IMAGE_LOAD_RETRY_DELAYS_MS.length + 1 });
    clock.advance(60_000);
    assert.equal(controller.state.phase, 'failed');
    assert.equal(queue.running, 0);
  });

  it('keeps a grid of 40 pictures at 8 loads at once, through failures and retries', () => {
    const clock = fakeClock();
    const queue = createImageLoadQueue(8);
    const tiles = Array.from({ length: 40 }, () => controllerOf(queue, clock).controller);
    let peak = 0;
    const track = () => {
      peak = Math.max(peak, tiles.filter(tile => tile.state.phase === 'loading').length);
    };
    for (const tile of tiles) tile.start();
    track();
    assert.equal(tiles.filter(tile => tile.state.phase === 'loading').length, 8);
    assert.equal(tiles.filter(tile => tile.state.phase === 'waiting').length, 32);
    // every third load fails once (busy), the others load
    let round = 0;
    while (tiles.some(tile => tile.state.phase !== 'loaded') && round < 1000) {
      for (const [index, tile] of tiles.entries()) {
        if (tile.state.phase !== 'loading') continue;
        if (index % 3 === 0 && tile.state.attempt === 1) tile.errored();
        else tile.loaded();
        track();
      }
      clock.advance(500);
      track();
      round++;
    }
    assert.ok(tiles.every(tile => tile.state.phase === 'loaded'));
    assert.equal(peak, 8);
    assert.equal(queue.running, 0);
  });

  it('a refused picture (429 of a busy preview lane) waits 1 s (Retry-After), then 2, 5 and 10 s; no failure while a retry is pending', () => {
    assert.deepEqual([...IMAGE_LOAD_RETRY_DELAYS_MS], [1000, 2000, 5000, 10000]);
    const clock = fakeClock();
    const queue = createImageLoadQueue(8);
    const { controller } = controllerOf(queue, clock);
    controller.start();
    for (const [index, delay] of IMAGE_LOAD_RETRY_DELAYS_MS.entries()) {
      controller.errored(); // the mocked 429
      assert.equal(controller.state.phase, 'waiting', `retry ${index + 1} pending: no broken picture`);
      clock.advance(delay - 1);
      assert.equal(controller.state.phase, 'waiting');
      clock.advance(1);
      assert.deepEqual(controller.state, { phase: 'loading', attempt: index + 2 });
    }
    controller.loaded();
    assert.equal(controller.state.phase, 'loaded');
  });

  it('gives a stalled load its slot back after the timeout', () => {
    const clock = fakeClock();
    const queue = createImageLoadQueue(1);
    const first = controllerOf(queue, clock).controller;
    const second = controllerOf(queue, clock).controller;
    first.start();
    second.start();
    assert.equal(second.state.phase, 'waiting');
    clock.advance(20_000);
    assert.equal(second.state.phase, 'loading');
    // the late answer of the first does not give a slot back twice
    first.loaded();
    assert.equal(queue.running, 1);
  });

  it('leaves the line and stops the retry timer when disposed', () => {
    const clock = fakeClock();
    const queue = createImageLoadQueue(1);
    const first = controllerOf(queue, clock);
    const second = controllerOf(queue, clock);
    first.controller.start();
    second.controller.start();
    second.controller.dispose();
    first.controller.errored();
    first.controller.dispose();
    assert.equal(queue.running, 0);
    assert.equal(queue.waiting, 0);
    clock.advance(10_000);
    assert.deepEqual(first.phases, ['loading', 'waiting']);
    assert.deepEqual(second.phases, ['waiting']);
  });

  it('starts at once without a queue', () => {
    const clock = fakeClock();
    const { controller } = controllerOf(null, clock);
    controller.start();
    assert.deepEqual(controller.state, { phase: 'loading', attempt: 1 });
  });
});
