'use client';

import { normalizeDddError } from '@mgamadeus/ddd-web/contract';
import { Check, Info, Lock } from 'lucide-react';
import { type FormEvent, type ReactNode, useId, useState } from 'react';

import { useTranslate } from '../i18n/useTranslate.ts';
import { Button } from '../primitives/button.tsx';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../primitives/dialog.tsx';
import { Eyebrow } from '../primitives/eyebrow.tsx';
import { Input } from '../primitives/input.tsx';
import { Label } from '../primitives/label.tsx';
import type { FileAreaTileView } from './fileAreaHead.ts';
import { FileAreaTile } from './FileAreaTile.tsx';

/** Area titles: at most 120 characters (the server trims and joins inner white space). */
export const MAX_FILE_AREA_TITLE_LENGTH = 120;

/** One fact of the settings (`Visible to` → `All admins`). */
export interface FileAreaSettingsFact {
  label: ReactNode;
  value: ReactNode;
}

export interface FileAreaSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tile?: FileAreaTileView | null;
  /** The area's name as shown now (the dialog's title and the field's value). */
  title: string;
  /**
   * Saves a new title; rejects with the request error (shown in the dialog, which stays open). Absent: the title
   * cannot be changed here (`titleLock` says why).
   */
  onSaveTitle?: (title: string) => Promise<unknown>;
  /**
   * The title belongs to something else (a World, a campaign, a person, a provider's folder): the field is locked and
   * this says where it comes from and links there (`The name comes from the World “North Harbour” …  Open the World`).
   */
  titleLock?: ReactNode;
  /** Under the editable field: what the title is used for. */
  titleHint?: ReactNode;
  /** Facts under the field (belongs to, kind, visible to, usage). */
  facts?: readonly FileAreaSettingsFact[];
  /** Writes allowed on this server (default `true`). */
  writesAllowed?: boolean;
  /** Why writes are off (the Save button's tooltip). */
  writeLockedMessage?: string;
  maxTitleLength?: number;
}

const SettingsForm = ({
  tile,
  title,
  onSaveTitle,
  titleLock,
  titleHint,
  facts = [],
  writesAllowed = true,
  writeLockedMessage,
  maxTitleLength = MAX_FILE_AREA_TITLE_LENGTH,
  onOpenChange,
}: Omit<FileAreaSettingsDialogProps, 'open'>) => {
  const { t } = useTranslate();
  const inputId = useId();
  const [value, setValue] = useState(title);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const editable = onSaveTitle !== undefined && !titleLock;
  const trimmed = value.trim().replace(/\s+/g, ' ');
  const tooLong = trimmed.length > maxTitleLength;
  const unchanged = trimmed === title.trim();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editable || !onSaveTitle || trimmed === '' || tooLong || unchanged || !writesAllowed) return;
    setSaving(true);
    setError(null);
    try {
      await onSaveTitle(trimmed);
      onOpenChange(false);
    } catch (submitError) {
      setError(normalizeDddError(submitError).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="flex items-center gap-3.5 pr-8">
        {tile && <FileAreaTile kind={tile.kind} tone={tile.tone} icon={tile.icon} badge={tile.badge} size={44} />}
        <div className="flex min-w-0 flex-col">
          <Eyebrow className="text-[11.5px] tracking-[0.12em]">{t('Area settings')}</Eyebrow>
          <DialogTitle className="type-display truncate text-xl leading-[26px] tracking-[-0.02em]">{title}</DialogTitle>
        </div>
      </div>
      <DialogDescription className="sr-only">{t('The name of this area and what it is.')}</DialogDescription>
      <div>
        <Label htmlFor={inputId} className="mb-[7px] flex items-center gap-1.5 text-[13px] font-semibold">
          {t('Title', { context: 'file-area' })}
          {!editable && <Lock aria-hidden className="size-3" />}
        </Label>
        {editable ? (
          <Input
            id={inputId}
            value={value}
            onChange={event => setValue(event.target.value)}
            maxLength={maxTitleLength + 20}
            autoFocus
            aria-invalid={tooLong || error !== null}
            aria-describedby={`${inputId}-hint`}
          />
        ) : (
          <div
            id={inputId}
            role="textbox"
            aria-readonly="true"
            aria-describedby={`${inputId}-hint`}
            className="flex h-(--control-height) items-center gap-2.5 rounded-(--control-radius) bg-tint px-(--control-padding-x) text-sm text-muted-foreground"
          >
            <span className="min-w-0 flex-1 truncate">{title}</span>
            <Lock aria-hidden className="size-3.5 shrink-0" />
          </div>
        )}
        <div id={`${inputId}-hint`} className="mt-[7px] flex items-start gap-[7px] text-[12.5px] leading-[18px] text-muted-foreground">
          <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          <span className="min-w-0">
            {tooLong
              ? t('At most %max% characters.', { replacements: { max: maxTitleLength } })
              : error !== null
                ? <span className="text-destructive">{error}</span>
                : editable
                  ? (titleHint ?? t('The area is shown under this name in the navigator, in its head and to the agent.'))
                  : titleLock}
          </span>
        </div>
      </div>
      {facts.length > 0 && (
        <dl className="grid grid-cols-[140px_1fr] gap-x-3.5 gap-y-2 text-[13.5px]">
          {facts.map((fact, index) => (
            // facts are a static list per render
            // biome-ignore lint/suspicious/noArrayIndexKey: see above
            <div key={index} className="contents">
              <dt className="font-medium text-muted-foreground">{fact.label}</dt>
              <dd className="min-w-0 font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="flex justify-end gap-2.5">
        {editable ? (
          <>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              {t('Cancel')}
            </Button>
            <Button
              type="submit"
              variant="cta"
              loading={saving}
              disabled={!writesAllowed || trimmed === '' || tooLong || unchanged}
              title={writesAllowed ? undefined : writeLockedMessage}
            >
              <Check aria-hidden />
              {t('Save')}
            </Button>
          </>
        ) : (
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            {t('Close', { context: 'action' })}
          </Button>
        )}
      </div>
    </form>
  );
};

/**
 * The settings of a file area (board DS-21): its tile, "Area settings" over its name, the title field and a few
 * facts. A title that belongs to something else (`titleLock`) is shown locked with where it comes from and a link
 * there; then there is nothing to save and the dialog only closes. Enter saves.
 */
export const FileAreaSettingsDialog = ({ open, onOpenChange, ...props }: FileAreaSettingsDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-[560px]">{open && <SettingsForm {...props} onOpenChange={onOpenChange} />}</DialogContent>
  </Dialog>
);
