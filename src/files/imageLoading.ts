/**
 * Loading the pictures of a grid without flooding the host, and recovering when it answers "busy" (503 / 429): a queue
 * caps the loads running at once, a controller per picture retries a failed load with a backoff before giving up.
 * Pure (no React, no DOM); `useQueuedImage` binds it to an `<img>`.
 */

/**
 * The waits before the retries of a failed picture load; after the last one the picture counts as failed. The first
 * matches the drive's `Retry-After: 1` of a busy preview lane (an `<img>` error carries no status or header), then the
 * backoff 2, 5 and 10 s.
 */
export const IMAGE_LOAD_RETRY_DELAYS_MS: readonly number[] = [1000, 2000, 5000, 10000];

/** The picture loads a file manager grid runs at once (`FileManagerProps.imageLoadConcurrency`). */
export const DEFAULT_IMAGE_LOAD_CONCURRENCY = 8;

/**
 * A load that neither loads nor fails within this time gives its slot back (the `<img>` keeps loading), so a stalled
 * request never blocks the queue.
 */
export const IMAGE_LOAD_SLOT_TIMEOUT_MS = 20_000;

/** A cap on the picture loads running at once; first come, first served. */
export interface ImageLoadQueue {
  /**
   * Asks for a slot: `start` runs as soon as one is free (at once when one is). The answer gives the slot back, or
   * leaves the line when it was still waiting; calling it again does nothing.
   */
  acquire: (start: () => void) => () => void;
  /** Loads running now. */
  readonly running: number;
  /** Requests waiting for a slot. */
  readonly waiting: number;
}

/** A queue of at most `maxConcurrent` loads at once (`null`, `0` or a value that is no positive number: no cap). */
export const createImageLoadQueue = (maxConcurrent: number | null): ImageLoadQueue => {
  const limit = maxConcurrent !== null && Number.isFinite(maxConcurrent) && maxConcurrent >= 1 ? Math.floor(maxConcurrent) : Number.POSITIVE_INFINITY;
  const line: { start: () => void }[] = [];
  let running = 0;
  const pump = () => {
    while (running < limit && line.length > 0) {
      const next = line.shift();
      if (!next) break;
      running++;
      next.start();
    }
  };
  return {
    acquire: start => {
      const request = { start };
      let state: 'waiting' | 'running' | 'done' = 'waiting';
      request.start = () => {
        state = 'running';
        start();
      };
      line.push(request);
      pump();
      return () => {
        if (state === 'done') return;
        if (state === 'waiting') {
          const index = line.indexOf(request);
          if (index >= 0) line.splice(index, 1);
        } else {
          running--;
        }
        state = 'done';
        pump();
      };
    },
    get running() {
      return running;
    },
    get waiting() {
      return line.length;
    },
  };
};

/**
 * `idle`: not asked for yet (off screen); `waiting`: for a slot or the wait before a retry; `loading`: the `<img>` is
 * drawn; `loaded`; `failed`: every retry failed, the caller shows its fallback.
 */
export type ImageLoadPhase = 'idle' | 'waiting' | 'loading' | 'loaded' | 'failed';

export interface ImageLoadState {
  phase: ImageLoadPhase;
  /** Counts the tries; a new value draws a fresh `<img>` (the same URL, no cache-busting parameter: it may be signed). */
  attempt: number;
}

export interface ImageLoadControllerOptions {
  /** The grid's queue; `null` = no cap. */
  queue: ImageLoadQueue | null;
  /** Default {@link IMAGE_LOAD_RETRY_DELAYS_MS}. */
  retryDelaysMs?: readonly number[];
  /** Default {@link IMAGE_LOAD_SLOT_TIMEOUT_MS}. */
  slotTimeoutMs?: number;
  onChange: (state: ImageLoadState) => void;
  /** Timers (tests pass their own). */
  setTimer?: (callback: () => void, delayMs: number) => unknown;
  clearTimer?: (timer: unknown) => void;
}

export interface ImageLoadController {
  /** Asks for the first slot (the picture came near the viewport). */
  start: () => void;
  /** The `<img>` of the current attempt loaded. */
  loaded: () => void;
  /** The `<img>` of the current attempt failed (an error event carries no status: any failure counts). */
  errored: () => void;
  /** Leaves the queue and stops every timer (unmount, another URL). */
  dispose: () => void;
  readonly state: ImageLoadState;
}

/** Drives one picture: slot, load, on failure wait and queue again, up to the retry bound, then `failed`. */
export const createImageLoadController = ({
  queue,
  retryDelaysMs = IMAGE_LOAD_RETRY_DELAYS_MS,
  slotTimeoutMs = IMAGE_LOAD_SLOT_TIMEOUT_MS,
  onChange,
  setTimer = (callback, delayMs) => setTimeout(callback, delayMs),
  clearTimer = timer => clearTimeout(timer as ReturnType<typeof setTimeout>),
}: ImageLoadControllerOptions): ImageLoadController => {
  let state: ImageLoadState = { phase: 'idle', attempt: 0 };
  let failures = 0;
  let release: (() => void) | null = null;
  let retryTimer: unknown = null;
  let slotTimer: unknown = null;
  let disposed = false;

  const set = (next: ImageLoadState) => {
    state = next;
    if (!disposed) onChange(next);
  };
  const giveSlotBack = () => {
    if (slotTimer !== null) clearTimer(slotTimer);
    slotTimer = null;
    const giveBack = release;
    release = null;
    giveBack?.();
  };
  const begin = () => {
    if (disposed) return;
    set({ phase: 'loading', attempt: state.attempt + 1 });
    if (release !== null && slotTimeoutMs > 0) slotTimer = setTimer(giveSlotBack, slotTimeoutMs);
  };
  const requestSlot = () => {
    if (queue === null) {
      begin();
      return;
    }
    let startedAtOnce = false;
    let acquired = false;
    const giveBack = queue.acquire(() => {
      if (!acquired) startedAtOnce = true;
      else begin();
    });
    acquired = true;
    release = giveBack;
    if (startedAtOnce) begin();
    else if (state.phase !== 'waiting') set({ phase: 'waiting', attempt: state.attempt });
  };

  return {
    start: () => {
      if (disposed || state.phase !== 'idle') return;
      requestSlot();
    },
    loaded: () => {
      if (disposed || state.phase !== 'loading') return;
      giveSlotBack();
      set({ phase: 'loaded', attempt: state.attempt });
    },
    errored: () => {
      if (disposed || state.phase !== 'loading') return;
      giveSlotBack();
      const delay = retryDelaysMs[failures];
      failures++;
      if (delay === undefined) {
        set({ phase: 'failed', attempt: state.attempt });
        return;
      }
      set({ phase: 'waiting', attempt: state.attempt });
      retryTimer = setTimer(() => {
        retryTimer = null;
        if (!disposed) requestSlot();
      }, delay);
    },
    dispose: () => {
      if (disposed) return;
      if (retryTimer !== null) clearTimer(retryTimer);
      retryTimer = null;
      giveSlotBack();
      disposed = true;
    },
    get state() {
      return state;
    },
  };
};
