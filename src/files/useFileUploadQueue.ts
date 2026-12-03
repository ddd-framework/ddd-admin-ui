'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { FileUploadConflictChoice, FileUploadInput, FileUploadNameCheck, FileUploadNamesInput, FileUploadResolution } from './fileManagerAdapter.ts';
import type { FileAreaKey, FileAreaView, FileFamily, FileItemId, FileLinkRef, FileView } from './fileView.ts';
import { translateText } from '../i18n/store.ts';
import { type UploadConflict, uploadNameChunksOf, uploadResolutionOf } from './uploadConflicts.ts';
import { precheckUpload, uploadFamilyOf } from './uploadPrecheck.ts';
import { isUploadAborted, type UploadProgressCallbacks, uploadErrorMessage } from './uploadWithProgress.ts';

/** Uploads run three at a time; the rest wait in the tray. */
export const UPLOAD_CONCURRENCY = 3;

/**
 * `checking`: its name is being checked in the folder, or the conflict question waits for an answer (nothing sent yet);
 * `skipped`: the answer to a taken name was "Skip" (nothing sent).
 */
export type UploadItemStatus = 'checking' | 'queued' | 'uploading' | 'done' | 'failed' | 'cancelled' | 'refused' | 'skipped';

/** Where a batch of dropped / picked files goes (the open folder, plus a link tab's links). */
export interface UploadTarget {
  areaKey: FileAreaKey;
  folderId: FileItemId | null;
  /** The folder's (or the area's) name for the tray and the drop overlay. */
  label: string;
  links: readonly FileLinkRef[];
}

export interface UploadItem {
  id: string;
  file: File;
  family: FileFamily;
  target: UploadTarget;
  status: UploadItemStatus;
  /** Bytes sent. */
  loaded: number;
  /** The refusal (client pre-check) or the server's / network's message. */
  error: string | null;
  /** The created file once the server answered. */
  result: FileView | null;
  /** The answer to a taken name: a new version of the existing file, or another name; null = a plain upload. */
  resolution: FileUploadResolution | null;
}

export interface FileUploadQueue {
  items: readonly UploadItem[];
  /** Checking + queued + uploading. */
  activeCount: number;
  /** Queues the files; refused ones (type, size, quota) stay in the tray with the reason and send nothing. */
  add: (files: readonly File[], target: UploadTarget) => void;
  cancel: (id: string) => void;
  /** A failed, cancelled or skipped upload again (its name is checked again first). */
  retry: (id: string) => void;
  dismiss: (id: string) => void;
  /** Removes every finished, failed, refused and cancelled entry. */
  clearFinished: () => void;
}

export interface UseFileUploadQueueOptions {
  upload: (input: FileUploadInput, callbacks: UploadProgressCallbacks) => Promise<FileView>;
  /** The target area: the client pre-check (allow-list, per-file limit, quota) reads it. */
  area: FileAreaView | undefined;
  /** Each successful upload (the manager toasts; the adapter's cache tags refetch the list). */
  onUploaded?: (file: FileView) => void;
  concurrency?: number;
  /**
   * Checks the names of a batch in its folder before any byte is sent (the adapter's `checkUploadNames`). With
   * `askConflicts`, a taken name holds its upload until the question is answered; without either, uploads start at once.
   */
  checkNames?: (input: FileUploadNamesInput) => Promise<readonly FileUploadNameCheck[]>;
  /**
   * Asks what to do with the uploads whose names are taken (the manager's conflict dialog); answers a choice per
   * upload id (an upload without an answer is skipped). One question at a time: batches dropped meanwhile wait.
   */
  askConflicts?: (conflicts: readonly UploadConflict[]) => Promise<ReadonlyMap<string, FileUploadConflictChoice>>;
}

let sequence = 0;
const nextId = () => {
  sequence += 1;
  return `upload-${Date.now()}-${sequence}`;
};

/**
 * The upload tray's queue: one request per file, `concurrency` in parallel, per-file progress, cancel (aborts the
 * request), retry, the server's error per file. The requests go through the adapter's `upload`.
 */
export const useFileUploadQueue = ({
  upload,
  area,
  onUploaded,
  concurrency = UPLOAD_CONCURRENCY,
  checkNames,
  askConflicts,
}: UseFileUploadQueueOptions): FileUploadQueue => {
  const [items, setItems] = useState<UploadItem[]>([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const controllersRef = useRef(new Map<string, AbortController>());
  const uploadRef = useRef(upload);
  uploadRef.current = upload;
  const onUploadedRef = useRef(onUploaded);
  onUploadedRef.current = onUploaded;
  const checkNamesRef = useRef(checkNames);
  checkNamesRef.current = checkNames;
  const askConflictsRef = useRef(askConflicts);
  askConflictsRef.current = askConflicts;
  // the name checks and their questions run one batch after the other (one dialog at a time)
  const checkChainRef = useRef<Promise<void>>(Promise.resolve());

  const patch = useCallback((id: string, change: Partial<UploadItem>) => {
    setItems(previous => previous.map(item => (item.id === id ? { ...item, ...change } : item)));
  }, []);

  const start = useCallback(
    (item: UploadItem) => {
      const controller = new AbortController();
      controllersRef.current.set(item.id, controller);
      let lastPercent = -1;
      const input: FileUploadInput = {
        areaKey: item.target.areaKey,
        folderId: item.target.folderId,
        file: item.file,
        links: item.target.links,
        ...(item.resolution ? { resolution: item.resolution } : {}),
      };
      uploadRef
        .current(input, {
          signal: controller.signal,
          onProgress: (loaded, total) => {
            // One render per percent, not per progress event.
            const percent = total > 0 ? Math.floor((loaded / total) * 100) : 0;
            if (percent === lastPercent) return;
            lastPercent = percent;
            patch(item.id, { loaded: Math.min(loaded, item.file.size) });
          },
        })
        .then(result => {
          patch(item.id, { status: 'done', loaded: item.file.size, result, error: null });
          onUploadedRef.current?.(result);
        })
        .catch((error: unknown) => {
          if (isUploadAborted(error) || controller.signal.aborted) patch(item.id, { status: 'cancelled', error: null });
          else patch(item.id, { status: 'failed', error: uploadErrorMessage(error) });
        })
        .finally(() => controllersRef.current.delete(item.id));
    },
    [patch]
  );

  /** Patches the items of a batch that still wait for their check (one cancelled or dismissed meanwhile stays as it is). */
  const settleChecking = useCallback((changes: ReadonlyMap<string, Partial<UploadItem>>) => {
    setItems(previous => previous.map(item => (item.status === 'checking' && changes.has(item.id) ? { ...item, ...changes.get(item.id) } : item)));
  }, []);

  /**
   * Checks the names of a batch (one folder) and asks about the taken ones: free names go to the queue at once, taken
   * ones after the answer, with its resolution (or as skipped). A check that fails fails the batch with its reason
   * (nothing is sent without knowing the names; Retry checks again).
   */
  const checkBatch = useCallback(
    async (batch: readonly UploadItem[]) => {
      const checker = checkNamesRef.current;
      const asker = askConflictsRef.current;
      const first = batch[0];
      if (!checker || !asker || !first) return;
      const checksByName = new Map<string, FileUploadNameCheck>();
      try {
        for (const names of uploadNameChunksOf(batch.map(item => item.file.name))) {
          const checks = await checker({ areaKey: first.target.areaKey, folderId: first.target.folderId, names });
          for (const check of checks) checksByName.set(check.name, check);
        }
      } catch (error: unknown) {
        // nothing is sent while a name is unknown: the uploads fail with the reason, Retry checks again
        const message = translateText('The names could not be checked: %reason%', { replacements: { reason: uploadErrorMessage(error) } });
        settleChecking(new Map(batch.map(item => [item.id, { status: 'failed' as const, error: message }])));
        return;
      }
      const conflicts: UploadConflict[] = [];
      const free = new Map<string, Partial<UploadItem>>();
      for (const item of batch) {
        const check = checksByName.get(item.file.name);
        if (check?.isTaken) conflicts.push({ uploadId: item.id, name: item.file.name, targetLabel: item.target.label, check });
        else free.set(item.id, { status: 'queued' });
      }
      settleChecking(free);
      if (conflicts.length === 0) return;
      // only the uploads still waiting are asked about (one dismissed meanwhile is not)
      const waiting = new Set(itemsRef.current.filter(item => item.status === 'checking').map(item => item.id));
      const asked = conflicts.filter(conflict => waiting.has(conflict.uploadId));
      if (asked.length === 0) return;
      const answers = await asker(asked);
      const answered = new Map<string, Partial<UploadItem>>();
      for (const conflict of asked) {
        const resolution = uploadResolutionOf(conflict.check, answers.get(conflict.uploadId) ?? 'skip');
        answered.set(conflict.uploadId, resolution ? { status: 'queued', resolution } : { status: 'skipped', resolution: null });
      }
      settleChecking(answered);
    },
    [settleChecking]
  );

  const enqueueCheck = useCallback(
    (batch: readonly UploadItem[]) => {
      checkChainRef.current = checkChainRef.current.then(() => checkBatch(batch));
    },
    [checkBatch]
  );

  // The pump: start queued items while fewer than `concurrency` run.
  useEffect(() => {
    const running = items.filter(item => item.status === 'uploading').length;
    const free = concurrency - running;
    if (free <= 0) return;
    const next = items.filter(item => item.status === 'queued').slice(0, free);
    if (next.length === 0) return;
    const ids = new Set(next.map(item => item.id));
    setItems(previous => previous.map(item => (ids.has(item.id) ? { ...item, status: 'uploading', loaded: 0 } : item)));
    for (const item of next) start(item);
  }, [items, concurrency, start]);

  // Leaving the page aborts what still runs.
  useEffect(() => {
    const controllers = controllersRef.current;
    return () => {
      for (const controller of controllers.values()) controller.abort();
    };
  }, []);

  const add = useCallback(
    (files: readonly File[], target: UploadTarget) => {
      if (files.length === 0) return;
      // Bytes already promised to queued / running uploads of this area count against the quota.
      let reserved = itemsRef.current
        .filter(
          item => String(item.target.areaKey) === String(target.areaKey) && (item.status === 'checking' || item.status === 'queued' || item.status === 'uploading')
        )
        .reduce((sum, item) => sum + item.file.size, 0);
      const checksNames = Boolean(checkNamesRef.current && askConflictsRef.current);
      const added: UploadItem[] = files.map(file => {
        const refusal = precheckUpload(file, area, reserved);
        if (!refusal) reserved += file.size;
        return {
          id: nextId(),
          file,
          family: uploadFamilyOf(file.name, area),
          target,
          status: refusal ? 'refused' : checksNames ? 'checking' : 'queued',
          loaded: 0,
          error: refusal,
          result: null,
          resolution: null,
        };
      });
      setItems(previous => [...previous, ...added]);
      const toCheck = added.filter(item => item.status === 'checking');
      if (toCheck.length > 0) enqueueCheck(toCheck);
    },
    [area, enqueueCheck]
  );

  const cancel = useCallback(
    (id: string) => {
      const controller = controllersRef.current.get(id);
      if (controller) controller.abort();
      else patch(id, { status: 'cancelled' });
      // an upload cancelled while its name is checked or asked about is left out when the answer comes
    },
    [patch]
  );

  const retry = useCallback(
    (id: string) => {
      const item = itemsRef.current.find(candidate => candidate.id === id);
      if (!item || (item.status !== 'failed' && item.status !== 'cancelled' && item.status !== 'skipped')) return;
      // the name is checked again: what was free may be taken now, and a taken name is asked about again
      if (checkNamesRef.current && askConflictsRef.current) {
        const again: UploadItem = { ...item, status: 'checking', loaded: 0, error: null, resolution: null };
        patch(id, again);
        enqueueCheck([again]);
        return;
      }
      patch(id, { status: 'queued', loaded: 0, error: null, resolution: null });
    },
    [patch, enqueueCheck]
  );

  const dismiss = useCallback((id: string) => {
    controllersRef.current.get(id)?.abort();
    setItems(previous => previous.filter(item => item.id !== id));
  }, []);

  const clearFinished = useCallback(() => {
    setItems(previous => previous.filter(item => item.status === 'checking' || item.status === 'queued' || item.status === 'uploading'));
  }, []);

  const activeCount = useMemo(
    () => items.filter(item => item.status === 'checking' || item.status === 'queued' || item.status === 'uploading').length,
    [items]
  );

  return { items, activeCount, add, cancel, retry, dismiss, clearFinished };
};
