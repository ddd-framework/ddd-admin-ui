'use client';

import { normalizeDddError } from '@mgamadeus/ddd-web/contract';
import { ExternalLink, Loader2 } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { type TranslateFn, useTranslate } from '../i18n/useTranslate.ts';
import { StatusBadge } from '../list/StatusBadge.tsx';
import { Button } from '../primitives/button.tsx';
import { cn } from '../primitives/cn.ts';
import { Skeleton } from '../primitives/skeleton.tsx';
import { FileFamilyIcon } from './FileFamilyIcon.tsx';
import type { FileDownloadOptions } from './fileManagerAdapter.ts';
import { FILE_SCAN_STATUS, SCAN_STATUS_EXPLANATION } from './fileStatus.ts';
import type { CodeHighlighterLoader } from './codeHighlighting.ts';
import { CodePreview } from './CodePreview.tsx';
import { FILE_PREVIEW_SLOW_REQUEST_MS, filePreviewLoadingBoxOf, filePreviewStateWhenSlow } from './filePreviewLoading.ts';
import { type FilePreviewLocation, pdfPageOfLocation, textLineOfLocation } from './filePreviewLocation.ts';
import {
  codeLanguageOfExtension,
  FILE_FAMILY_LABELS,
  type FileDownloadView,
  type FileItemId,
  type FileView,
  filePreviewDirectUrlOf,
  filePreviewDispositionOf,
  filePreviewKind,
  filePreviewVariantOf,
  isFileReleased,
} from './fileView.ts';
import { ImagePreview } from './ImagePreview.tsx';
import { MarkdownFilePreview, type MarkdownFileRenderer } from './MarkdownFilePreview.tsx';
import { MediaPreview } from './MediaPreview.tsx';
import { PDF_PREVIEW_CANVAS_MAX_WIDTH, type PdfJsLoader, PdfPreview } from './PdfPreview.tsx';
import { TextPreview } from './TextPreview.tsx';
import { TEXT_PREVIEW_BYTES, TEXT_VIEWER_BYTES } from './useTextHead.ts';

/** What the host brings for the previews that need a library or a renderer; each is optional. */
export interface FilePreviewLoaders {
  /** pdf.js from the host; without it a PDF offers "Open PDF" (the browser's viewer, in a new tab). */
  loadPdfJs?: PdfJsLoader;
  /** A highlighter from the host (loaded on the first source file shown); without it source files show plain. */
  loadCodeHighlighter?: CodeHighlighterLoader;
  /** Draws a Markdown file as markup (`MarkdownPreview untrusted` of ./markdown); without it Markdown shows its source. */
  renderMarkdown?: MarkdownFileRenderer;
}

export interface FilePreviewProps extends FilePreviewLoaders {
  file: FileView;
  /** The release gate; called once per file / state / disposition. */
  getDownload: (fileId: FileItemId, options: FileDownloadOptions) => Promise<FileDownloadView>;
  /** A stored version instead of the current one (the file's facts — type, scan state — still decide what is shown). */
  versionId?: FileItemId;
  /**
   * `drawer` (default): boxes of a fixed height, for a column that scrolls. `canvas`: no box of its own height and no
   * width cap — the preview fills the flex column it is put in (the parent gives the height) and scrolls inside;
   * texts are read up to 1 MB instead of 100 KB.
   */
  layout?: 'drawer' | 'canvas';
  /**
   * Where to open (a search hit's location, `fileSearchLocationOf`): a PDF at the page, a presentation's PDF rendition
   * at the slide, a text or source file at the line. Any other location, or a preview that cannot (a sheet, a picture,
   * Markdown as markup), opens at the start.
   */
  openAt?: FilePreviewLocation | null;
  className?: string;
}

const noPreviewText = (file: FileView, t: TranslateFn): string => {
  if (file.family === 'IMAGE') return t('This image type has no preview here. Download it to open it.');
  if (file.family === 'VIDEO' || file.family === 'AUDIO') return t('This media format has no player here. Download the file to play it.');
  if (file.family === 'ARCHIVE') return t('Archives are not opened in the browser. Download it to unpack it.');
  return t('%type% files have no preview here. Download it to open it.', { replacements: { type: t(FILE_FAMILY_LABELS[file.family]) } });
};

const Panel = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn('flex flex-col items-center gap-3 rounded-xl bg-tint px-6 py-8 text-center', className)}>{children}</div>
);

/** A rendition the server is still making is asked for again after this pause, at most this often. */
const RENDITION_POLL_MS = 3000;
const RENDITION_POLL_ATTEMPTS = 60;

export interface FilePreviewWaitingProps {
  file: Pick<FileView, 'family' | 'extension'>;
  /** The adapter's line, already translated (`FileDownloadWaitingNotice.text`); null: the preview's own line. */
  text?: string | null;
  layout?: 'drawer' | 'canvas';
  className?: string;
}

/**
 * The preview box while the link is not there yet and the preview opens by itself: the adapter waits for the link and
 * asks again (`FileDownloadOptions.onWaiting`: a connected drive's file whose malware check still runs), the server
 * converts a rendition (`pending`), or the first request takes longer than a moment (`FILE_PREVIEW_SLOW_REQUEST_MS`: a
 * large file fetched from a connected drive). The file's icon, a turning spinner and the line ("Being checked – the
 * preview opens by itself"; null: "The preview is being prepared …"). No "try again": the preview opens by itself.
 */
export const FilePreviewWaiting = ({ file, text = null, layout = 'drawer', className }: FilePreviewWaitingProps) => {
  const { t } = useTranslate();
  return (
    <Panel className={cn(layout === 'canvas' && 'min-h-56 flex-1 justify-center', className)}>
      <FileFamilyIcon family={file.family} extension={file.extension} size="lg" />
      <p data-slot="file-preview-waiting" className="flex max-w-sm items-center gap-2 text-[13px] text-muted-foreground" role="status" aria-live="polite">
        <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
        <span>{text ?? t('The preview is being prepared. This can take a moment for a large document.')}</span>
      </p>
    </Panel>
  );
};

/**
 * `waiting`: the adapter asked the preview to wait (`FileDownloadOptions.onWaiting`, a connected drive's file in its
 * malware check) and asks again by itself; `waitingText` is its line (null: the preview's own). `slow`: the first
 * request is still out after `FILE_PREVIEW_SLOW_REQUEST_MS`.
 */
type PreviewUrlState = {
  key: string;
  url: string | null;
  error: string | null;
  pending: boolean;
  failed: boolean;
  waiting?: boolean;
  waitingText?: string | null;
  slow?: boolean;
};

const emptyPreviewUrlState = (key: string): PreviewUrlState => ({ key, url: null, error: null, pending: false, failed: false });

const usePreviewUrl = (
  file: FileView,
  enabled: boolean,
  disposition: FileDownloadOptions['disposition'],
  getDownload: FilePreviewProps['getDownload'],
  versionId: FileItemId | undefined,
  variant: NonNullable<FileDownloadOptions['variant']> = 'PREVIEW'
) => {
  const getDownloadRef = useRef(getDownload);
  getDownloadRef.current = getDownload;
  const [state, setState] = useState<PreviewUrlState>({ key: '', url: null, error: null, pending: false, failed: false });
  // another current version (upload, restore, an edit) is another content: fetch the preview again. A new version
  // becomes current only when its check passed, and until then the file's own facts may already be the new ones: the
  // state of the newest version is part of the key, so the preview follows at the moment the version is released.
  const key = `${String(file.id)}:${String(versionId ?? '')}:${String(file.contentVersion ?? '')}:${file.updatedAt ?? ''}:${file.sizeBytes}:${file.scanStatus}:${String(file.hasPendingVersion ?? false)}:${file.newestVersionStatus ?? ''}:${String(file.newestVersionNumber ?? '')}:${disposition}:${variant}`;

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // the first request that takes longer than a moment shows the waiting box instead of the Skeleton (a large file
    // a connected drive fetches before it answers); a fast answer never shows it
    let slowTimer: ReturnType<typeof setTimeout> | undefined = setTimeout(() => {
      slowTimer = undefined;
      if (!cancelled) setState(current => filePreviewStateWhenSlow(current, key, emptyPreviewUrlState(key)));
    }, FILE_PREVIEW_SLOW_REQUEST_MS);
    const stopSlowTimer = () => {
      if (slowTimer !== undefined) clearTimeout(slowTimer);
      slowTimer = undefined;
    };
    const ask = (attempt: number) => {
      // the adapter may have to wait before the link exists (a connected drive's malware check): the box shows that it
      // waits and opens by itself; an adapter that never calls `onWaiting` leaves the preview as it was
      const onWaiting: FileDownloadOptions['onWaiting'] = notice => {
        if (cancelled) return;
        setState({ key, url: null, error: null, pending: false, failed: false, waiting: true, waitingText: notice.text ?? null });
        // the wait took its time: until the answer comes the box keeps the waiting box (no Skeleton flash)
        return () => {
          if (!cancelled) setState(current => (current.key === key && current.waiting ? { ...current, waiting: false, slow: true } : current));
        };
      };
      getDownloadRef
        .current(file.id, { disposition, variant, onWaiting, ...(versionId === undefined ? {} : { versionId }) })
        .then(download => {
          if (cancelled) return;
          stopSlowTimer();
          if (download.state === 'failed') {
            setState({ key, url: null, error: download.message ?? null, pending: false, failed: true });
          } else if (download.state === 'pending') {
            // the server makes the rendition: ask again until it is there (or it takes too long to wait for)
            const waits = attempt < RENDITION_POLL_ATTEMPTS;
            setState({ key, url: null, error: null, pending: waits, failed: !waits });
            if (waits) timer = setTimeout(() => ask(attempt + 1), RENDITION_POLL_MS);
          } else {
            setState({ key, url: download.url, error: null, pending: false, failed: false });
          }
        })
        .catch((error: unknown) => {
          stopSlowTimer();
          if (!cancelled) setState({ key, url: null, error: normalizeDddError(error).message, pending: false, failed: false });
        });
    };
    ask(1);
    return () => {
      cancelled = true;
      stopSlowTimer();
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [enabled, file.id, disposition, key, versionId, variant]);

  return state.key === key ? state : emptyPreviewUrlState(key);
};

/**
 * The preview of a file: JPEG / PNG / GIF / WebP (or the server's rendition) as `<img>` with zoom, an SVG as `<img>`
 * of the copy the server sanitised (`hasSanitizedImage`; never the uploaded bytes, never as markup), PDF — and the PDF
 * the server renders of a Word, Excel or PowerPoint document — on canvases through the host's pdf.js, Markdown as markup or source, source files with the host's highlighter, TXT / CSV as
 * text, MP4 / WebM / MP3 … in the browser's player, everything else icon + "download to open". Nothing is fetched
 * before the file is released; an unreleased file shows its scan state and what it means instead. File content is
 * never inserted as HTML. `layout="canvas"` fills the column it is put in (a canvas, a wide pane) instead of drawing
 * boxes of a fixed height.
 */
export const FilePreview = ({ file, getDownload, loadPdfJs, loadCodeHighlighter, renderMarkdown, versionId, layout = 'drawer', openAt = null, className }: FilePreviewProps) => {
  const { t } = useTranslate();
  const released = isFileReleased(file.scanStatus);
  // a file in the trash is not previewed (the server releases its content as a download only)
  const trashed = file.deletedAt !== null && file.deletedAt !== undefined;
  // the server's large picture (`previewUrl`) belongs to the current version: an older version is judged without it, so
  // an older HEIC or SVG never asks for its uploaded bytes as a picture (icon instead)
  const kind = filePreviewKind(versionId === undefined ? file : { ...file, previewUrl: null });
  const disposition: FileDownloadOptions['disposition'] = filePreviewDispositionOf(kind);
  // the server's large picture of an image is shown as it is (the original is not fetched); an older version shows its own content
  const directUrl = versionId === undefined ? filePreviewDirectUrlOf(file, kind) : null;
  const fetchedPreview = usePreviewUrl(file, released && !trashed && kind !== 'none' && directUrl === null, disposition, getDownload, versionId, filePreviewVariantOf(kind));
  const preview = directUrl !== null ? { ...fetchedPreview, url: directUrl } : fetchedPreview;
  const fills = layout === 'canvas';
  const maxBytes = fills ? TEXT_VIEWER_BYTES : TEXT_PREVIEW_BYTES;

  if (trashed) {
    return (
      <Panel className={className}>
        <FileFamilyIcon family={file.family} extension={file.extension} size="lg" />
        <p className="max-w-sm text-[13px] text-muted-foreground">{t('Files in the trash have no preview. Restore the file to see it.')}</p>
      </Panel>
    );
  }

  if (!released) {
    return (
      <Panel className={className}>
        <FileFamilyIcon family={file.family} extension={file.extension} size="lg" />
        <StatusBadge value={file.scanStatus} map={FILE_SCAN_STATUS} />
        <p className="max-w-sm text-[13px] text-muted-foreground">{t(SCAN_STATUS_EXPLANATION[file.scanStatus])}</p>
      </Panel>
    );
  }
  // a vector file the server could make no sanitised picture of has no preview at all (never its uploaded bytes)
  if (kind === 'none' || (kind === 'sanitized-image' && preview.failed)) {
    return (
      <Panel className={className}>
        <FileFamilyIcon family={file.family} extension={file.extension} size="lg" />
        <p className="max-w-sm text-[13px] text-muted-foreground">{noPreviewText(file, t)}</p>
      </Panel>
    );
  }
  if (preview.failed) {
    return (
      <Panel className={className}>
        <FileFamilyIcon family={file.family} extension={file.extension} size="lg" />
        <p className="max-w-sm text-[13px] text-muted-foreground">{t('No preview could be made of this file. Download it to open it.')}</p>
        {preview.error && <p className="max-w-sm text-xs text-muted-foreground">{preview.error}</p>}
      </Panel>
    );
  }
  // the adapter waits (its line), the server converts (`pending`) or the first request takes long: the waiting box
  const loadingBox = filePreviewLoadingBoxOf(preview);
  if (loadingBox === 'waiting') return <FilePreviewWaiting file={file} text={preview.waiting ? preview.waitingText : null} layout={layout} className={className} />;
  if (preview.error) {
    return (
      <Panel className={className}>
        <FileFamilyIcon family={file.family} extension={file.extension} size="lg" />
        <p className="max-w-sm text-[13px] text-destructive">{preview.error}</p>
      </Panel>
    );
  }
  if (loadingBox === 'skeleton' || !preview.url) return <Skeleton className={cn('w-full rounded-xl', fills ? 'min-h-56 flex-1' : 'h-56', className)} />;

  return (
    <div
      data-slot="file-preview"
      data-preview-kind={kind}
      className={cn(fills && 'flex min-h-0 flex-1 flex-col', fills && (kind === 'pdf' || kind === 'pdf-rendition') && 'overflow-auto', className)}
    >
      {(kind === 'image' || kind === 'sanitized-image') && (
        <ImagePreview url={preview.url} alt={t('Preview of %name%', { replacements: { name: file.name } })} layout={layout} scalable={kind === 'sanitized-image'} />
      )}
      {(kind === 'pdf' || kind === 'pdf-rendition') &&
        (loadPdfJs ? (
          <PdfPreview
            url={preview.url}
            fileName={file.name}
            loadPdfJs={loadPdfJs}
            maxWidth={fills ? PDF_PREVIEW_CANVAS_MAX_WIDTH : undefined}
            initialPage={pdfPageOfLocation(openAt)}
          />
        ) : (
          <Panel>
            <FileFamilyIcon family="PDF" size="lg" />
            <Button asChild variant="outline" size="sm">
              <a href={preview.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                {t('Open PDF')}
              </a>
            </Button>
          </Panel>
        ))}
      {kind === 'markdown' && (
        <MarkdownFilePreview
          url={preview.url}
          fileName={file.name}
          renderMarkdown={renderMarkdown}
          loadCodeHighlighter={loadCodeHighlighter}
          layout={layout}
          maxBytes={maxBytes}
        />
      )}
      {kind === 'code' && (
        <CodePreview
          url={preview.url}
          fileName={file.name}
          language={codeLanguageOfExtension(file.extension)}
          loadCodeHighlighter={loadCodeHighlighter}
          layout={layout}
          maxBytes={maxBytes}
          initialLine={textLineOfLocation(openAt)}
        />
      )}
      {(kind === 'text' || kind === 'csv') && (
        <TextPreview url={preview.url} fileName={file.name} asTable={kind === 'csv'} layout={layout} maxBytes={maxBytes} initialLine={textLineOfLocation(openAt)} />
      )}
      {(kind === 'video' || kind === 'audio') && <MediaPreview url={preview.url} fileName={file.name} kind={kind} layout={layout} />}
    </div>
  );
};
