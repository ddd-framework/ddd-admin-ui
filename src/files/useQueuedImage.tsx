'use client';

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { createImageLoadController, createImageLoadQueue, type ImageLoadController, type ImageLoadPhase, type ImageLoadQueue, type ImageLoadState } from './imageLoading.ts';

const ImageLoadQueueContext = createContext<ImageLoadQueue | null>(null);

/** The picture-load queue of a grid (`FileManager` sets it up); without it pictures load without a cap. */
export const ImageLoadQueueProvider = ({ maxConcurrent, children }: { maxConcurrent: number | null; children: ReactNode }) => {
  const queue = useMemo(() => createImageLoadQueue(maxConcurrent), [maxConcurrent]);
  return <ImageLoadQueueContext.Provider value={queue}>{children}</ImageLoadQueueContext.Provider>;
};

/** How far outside the viewport a picture asks for its slot. */
const NEAR_VIEWPORT_MARGIN = '200px';

export interface QueuedImageOptions {
  /**
   * `true` (default): a grid picture: asks for a slot of the grid's queue once its placeholder comes near the viewport.
   * `false`: a single picture (the preview): the `<img>` is drawn at once (also in the server render), no queue.
   */
  queued?: boolean;
}

export interface QueuedImage {
  phase: ImageLoadPhase;
  /** The URL to draw now, `null` while waiting (draw the placeholder) or after the last failure (draw the fallback). */
  src: string | null;
  /** The `<img>`'s `key`: every retry draws a fresh element of the same URL. */
  attempt: number;
  /** The placeholder's ref (watched for the viewport). */
  placeholderRef: (element: Element | null) => void;
  onLoad: () => void;
  onError: () => void;
}

const IDLE: ImageLoadState = { phase: 'idle', attempt: 0 };
const DRAWN: ImageLoadState = { phase: 'loading', attempt: 1 };

/**
 * One picture that recovers from a busy host: a failed load (503 / 429 "retry", or any other error: an error event
 * carries no status) is tried again after 1 s, 2 s, 5 s and 10 s with the same URL (signed URLs take no extra parameter),
 * then `phase` is `failed`. A grid picture also waits for a slot of the grid's queue and only asks once it is near the
 * viewport (the lazy loading stays).
 */
export const useQueuedImage = (url: string | null | undefined, { queued = true }: QueuedImageOptions = {}): QueuedImage => {
  const contextQueue = useContext(ImageLoadQueueContext);
  const queue = queued ? contextQueue : null;
  const initial = queued ? IDLE : DRAWN;
  const [state, setState] = useState<{ url: string | null; load: ImageLoadState }>({ url: url ?? null, load: initial });
  const [placeholder, setPlaceholder] = useState<Element | null>(null);
  const controllerRef = useRef<ImageLoadController | null>(null);
  // an answer of the server-drawn <img> that came before the controller
  const earlyAnswerRef = useRef<'loaded' | 'errored' | null>(null);
  const current = state.url === (url ?? null) ? state.load : initial;

  useEffect(() => {
    if (!url) return;
    const controller = createImageLoadController({ queue, onChange: load => setState({ url, load }) });
    controllerRef.current = controller;
    if (!queued) {
      controller.start();
      const early = earlyAnswerRef.current;
      earlyAnswerRef.current = null;
      if (early === 'loaded') controller.loaded();
      if (early === 'errored') controller.errored();
    } else {
      setState({ url, load: IDLE });
    }
    return () => {
      controller.dispose();
      if (controllerRef.current === controller) controllerRef.current = null;
    };
  }, [url, queue, queued]);

  const idle = current.phase === 'idle';
  useEffect(() => {
    const controller = controllerRef.current;
    if (!url || !queued || !idle || controller === null) return;
    if (typeof IntersectionObserver === 'undefined') {
      controller.start();
      return;
    }
    if (placeholder === null) return;
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        controller.start();
      },
      { rootMargin: NEAR_VIEWPORT_MARGIN }
    );
    observer.observe(placeholder);
    return () => observer.disconnect();
  }, [url, queued, idle, placeholder, queue]);

  const onLoad = useCallback(() => {
    if (controllerRef.current) controllerRef.current.loaded();
    else earlyAnswerRef.current = 'loaded';
  }, []);
  const onError = useCallback(() => {
    if (controllerRef.current) controllerRef.current.errored();
    else earlyAnswerRef.current = 'errored';
  }, []);

  const drawn = current.phase === 'loading' || current.phase === 'loaded';
  return { phase: url ? current.phase : 'failed', src: url && drawn ? url : null, attempt: current.attempt, placeholderRef: setPlaceholder, onLoad, onError };
};
