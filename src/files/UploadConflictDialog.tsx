'use client';

import { CopyPlus, History, SkipForward } from 'lucide-react';
import { type ReactNode, useId, useRef, useState } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import { Checkbox } from '../primitives/checkbox.tsx';
import { cn } from '../primitives/cn.ts';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../primitives/dialog.tsx';
import { Label } from '../primitives/label.tsx';
import type { FileUploadConflictChoice } from './fileManagerAdapter.ts';
import {
  answerUploadConflict,
  currentUploadConflictOf,
  isUploadConflictChoiceOffered,
  skipUnansweredUploadConflicts,
  type UploadConflict,
  type UploadConflictDecisions,
} from './uploadConflicts.ts';

export interface UploadConflictDialogProps {
  /** The uploads whose names are taken, in the order they are asked about; null = closed. */
  conflicts: readonly UploadConflict[] | null;
  /** Every conflict answered (closing the dialog answers the rest with "Skip"). */
  onAnswered: (decisions: UploadConflictDecisions) => void;
}

interface ChoiceRowProps {
  icon: ReactNode;
  title: string;
  detail: string;
  emphasized?: boolean;
  onChoose: () => void;
}

const ChoiceRow = ({ icon, title, detail, emphasized = false, onChoose }: ChoiceRowProps) => (
  <button
    type="button"
    onClick={onChoose}
    className={cn(
      'flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors outline-none hover:bg-tint focus-visible:ring-2 focus-visible:ring-ring',
      emphasized && 'border-brand-emphasis/50'
    )}
  >
    <span aria-hidden className="mt-0.5 shrink-0 text-muted-foreground [&>svg]:size-4">
      {icon}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-semibold">{title}</span>
      <span className="mt-0.5 block text-xs break-words text-muted-foreground">{detail}</span>
    </span>
  </button>
);

interface ConflictQuestionProps {
  conflicts: readonly UploadConflict[];
  onAnswered: UploadConflictDialogProps['onAnswered'];
  /** Each answer, so closing the dialog keeps what was answered and skips the rest. */
  onProgress: (decisions: UploadConflictDecisions) => void;
}

const ConflictQuestion = ({ conflicts, onAnswered, onProgress }: ConflictQuestionProps) => {
  const { t } = useTranslate();
  const applyToAllId = useId();
  const [decisions, setDecisions] = useState<UploadConflictDecisions>(() => new Map());
  const [applyToAll, setApplyToAll] = useState(false);
  const current = currentUploadConflictOf(conflicts, decisions);
  if (current === null) return null;
  const position = decisions.size + 1;
  const furtherCount = conflicts.length - position;

  const choose = (choice: FileUploadConflictChoice) => {
    const next = answerUploadConflict(conflicts, decisions, choice, applyToAll);
    if (currentUploadConflictOf(conflicts, next) === null) {
      onAnswered(next);
      return;
    }
    onProgress(next);
    setDecisions(next);
  };

  const { check } = current;
  const offersVersion = isUploadConflictChoiceOffered(current, 'version');
  return (
    <>
      <DialogHeader>
        {conflicts.length > 1 && (
          <p className="text-xs font-semibold text-muted-foreground tabular-nums">
            {t('Conflict %position% of %count%', { context: 'upload-conflict', replacements: { position, count: conflicts.length } })}
          </p>
        )}
        <DialogTitle className="break-words [overflow-wrap:anywhere]">
          {check.isFolder
            ? t('A folder named “%name%” exists already', { replacements: { name: current.name } })
            : t('“%name%” exists already', { replacements: { name: current.name } })}
        </DialogTitle>
        <DialogDescription className="break-words">
          {check.isFolder
            ? t('%target% has a folder of this name. How should the file go in?', { replacements: { target: current.targetLabel } })
            : t('%target% has a file of this name. What should happen with the upload?', { replacements: { target: current.targetLabel } })}
        </DialogDescription>
      </DialogHeader>
      <div className="mt-4 space-y-2" data-slot="upload-conflict-choices">
        {offersVersion && (
          <ChoiceRow
            icon={<History />}
            title={t('Upload as a new version', { context: 'upload-conflict' })}
            detail={t('The upload becomes the current version; the older ones stay in the file’s versions.', { context: 'upload-conflict' })}
            emphasized
            onChoose={() => choose('version')}
          />
        )}
        <ChoiceRow
          icon={<CopyPlus />}
          title={t('Keep both', { context: 'upload-conflict' })}
          detail={t('The upload goes in as “%name%”.', { context: 'upload-conflict', replacements: { name: check.keepBothName } })}
          emphasized={!offersVersion}
          onChoose={() => choose('keepBoth')}
        />
        <ChoiceRow
          icon={<SkipForward />}
          title={t('Skip', { context: 'upload-conflict' })}
          detail={t('Nothing is uploaded; the existing entry stays as it is.', { context: 'upload-conflict' })}
          onChoose={() => choose('skip')}
        />
        {!offersVersion && !check.isFolder && (
          <p className="px-1 text-xs text-muted-foreground">
            {t('You may not change the existing file, so the upload cannot become its new version.', { context: 'upload-conflict' })}
          </p>
        )}
      </div>
      {furtherCount > 0 && (
        <div className="mt-4 flex items-start gap-2.5">
          <Checkbox id={applyToAllId} checked={applyToAll} onCheckedChange={value => setApplyToAll(value === true)} className="mt-0.5" />
          <Label htmlFor={applyToAllId} className="flex-col items-start gap-0.5 text-sm leading-snug font-normal">
            {t('{count, plural, one {Do the same for the other conflict} other {Do the same for the other # conflicts}}', {
              context: 'upload-conflict',
              count: furtherCount,
            })}
            <span className="block text-xs text-muted-foreground">
              {t('A new version only where it is allowed; you are asked about the others.', { context: 'upload-conflict' })}
            </span>
          </Label>
        </div>
      )}
    </>
  );
};

/**
 * The conflict question of an upload whose name is taken in its folder (one dialog for a batch): per file "Upload as a
 * new version" (only for a file the viewer may change), "Keep both" (the name the check proposed, `Notes (2).md`) or
 * "Skip"; with several, "Do the same for the others" answers the rest at once. Closing it skips what is unanswered.
 */
export const UploadConflictDialog = ({ conflicts, onAnswered }: UploadConflictDialogProps) => {
  // the answers of the open question (a new question starts with none)
  const answeredRef = useRef<{ conflicts: readonly UploadConflict[] | null; decisions: UploadConflictDecisions }>({ conflicts: null, decisions: new Map() });
  if (answeredRef.current.conflicts !== conflicts) answeredRef.current = { conflicts, decisions: new Map() };
  return (
    <Dialog
      open={conflicts !== null}
      onOpenChange={open => {
        if (!open && conflicts !== null) onAnswered(skipUnansweredUploadConflicts(conflicts, answeredRef.current.decisions));
      }}
    >
      <DialogContent className="sm:max-w-lg" data-slot="upload-conflict-dialog">
        {conflicts !== null && (
          <ConflictQuestion
            key={conflicts[0]?.uploadId ?? 'none'}
            conflicts={conflicts}
            onAnswered={onAnswered}
            onProgress={decisions => {
              answeredRef.current = { conflicts, decisions };
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
