// The conflict question of an upload whose name is taken in its folder: which uploads ask, what an answer (with
// "apply to all") decides, and the resolution an upload goes with. Pure: no React; `useFileUploadQueue` and
// `UploadConflictDialog` use it, the tests call it directly.
import type { FileUploadConflictChoice, FileUploadNameCheck, FileUploadResolution } from './fileManagerAdapter.ts';

/** The most names one `checkUploadNames` call takes; a larger drop is checked in several calls. */
export const UPLOAD_NAME_CHECK_LIMIT = 100;

/** One upload that meets a taken name: the question is asked for it. */
export interface UploadConflict {
  /** The upload's id in the queue. */
  uploadId: string;
  /** The file's name as picked. */
  name: string;
  /** The folder's (or the area's) name. */
  targetLabel: string;
  check: FileUploadNameCheck;
}

/** The answers given so far, by upload id. */
export type UploadConflictDecisions = ReadonlyMap<string, FileUploadConflictChoice>;

/** Whether a choice is offered for a conflict: a new version only of a file the viewer may change. */
export const isUploadConflictChoiceOffered = (conflict: UploadConflict, choice: FileUploadConflictChoice): boolean =>
  choice !== 'version' || (conflict.check.canAddVersion && !conflict.check.isFolder && conflict.check.existingFileId != null);

/** The choices a conflict offers, in the order the question shows them. */
export const uploadConflictChoicesOf = (conflict: UploadConflict): FileUploadConflictChoice[] =>
  (['version', 'keepBoth', 'skip'] as const).filter(choice => isUploadConflictChoiceOffered(conflict, choice));

/** The conflict the question shows now: the first without an answer; null when every one is answered. */
export const currentUploadConflictOf = (conflicts: readonly UploadConflict[], decisions: UploadConflictDecisions): UploadConflict | null =>
  conflicts.find(conflict => !decisions.has(conflict.uploadId)) ?? null;

/** The conflicts after the current one that "apply to all" would answer too (the choice offered there). */
export const remainingUploadConflictsFor = (
  conflicts: readonly UploadConflict[],
  decisions: UploadConflictDecisions,
  choice: FileUploadConflictChoice
): UploadConflict[] => {
  const current = currentUploadConflictOf(conflicts, decisions);
  if (current === null) return [];
  return conflicts.filter(
    conflict => conflict !== current && !decisions.has(conflict.uploadId) && isUploadConflictChoiceOffered(conflict, choice)
  );
};

/**
 * Answers the current conflict with `choice`; with `applyToAll` every later unanswered conflict that offers the choice
 * gets it too. A conflict that does not offer it (a new version of a folder, of a file the viewer may not change) stays
 * open and is asked next. A choice the current conflict does not offer changes nothing.
 */
export const answerUploadConflict = (
  conflicts: readonly UploadConflict[],
  decisions: UploadConflictDecisions,
  choice: FileUploadConflictChoice,
  applyToAll: boolean
): UploadConflictDecisions => {
  const current = currentUploadConflictOf(conflicts, decisions);
  if (current === null || !isUploadConflictChoiceOffered(current, choice)) return decisions;
  const next = new Map(decisions);
  next.set(current.uploadId, choice);
  if (applyToAll) {
    for (const conflict of remainingUploadConflictsFor(conflicts, decisions, choice)) next.set(conflict.uploadId, choice);
  }
  return next;
};

/** Every conflict not answered yet as skipped (the question closed without an answer). */
export const skipUnansweredUploadConflicts = (conflicts: readonly UploadConflict[], decisions: UploadConflictDecisions): UploadConflictDecisions => {
  const next = new Map(decisions);
  for (const conflict of conflicts) if (!next.has(conflict.uploadId)) next.set(conflict.uploadId, 'skip');
  return next;
};

/** The resolution an upload goes with after its answer; null = skipped (nothing is sent). */
export const uploadResolutionOf = (check: FileUploadNameCheck, choice: FileUploadConflictChoice): FileUploadResolution | null => {
  if (choice === 'skip') return null;
  if (choice === 'version' && check.existingFileId != null) {
    return { kind: 'version', fileId: check.existingFileId, baseVersionId: check.existingVersionId ?? null };
  }
  return { kind: 'keepBoth', name: check.keepBothName };
};

/** The names of a batch in calls of at most `limit`, each name once. */
export const uploadNameChunksOf = (names: readonly string[], limit = UPLOAD_NAME_CHECK_LIMIT): string[][] => {
  const unique = [...new Set(names)];
  const chunks: string[][] = [];
  for (let index = 0; index < unique.length; index += limit) chunks.push(unique.slice(index, index + limit));
  return chunks;
};
