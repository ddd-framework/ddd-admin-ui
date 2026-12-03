// The place and the text rules of the upload tray (UploadTray), apart so the tests read them without React.
import type { UploadItemStatus } from './useFileUploadQueue.ts';

/**
 * The tray: a glass panel at the bottom right, above whatever the host keeps at the window's foot (a chat bar, a dock:
 * `--floating-foot-inset`, unset 0), never under it; its height leaves the window's top chrome free.
 */
export const UPLOAD_TRAY_CLASS =
  'glass-bar fixed right-4 bottom-[calc(1rem_+_var(--floating-foot-inset,0px))] z-(--layer-sticky) flex max-h-[min(60dvh,28rem,calc(100dvh_-_var(--floating-foot-inset,0px)_-_6rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl shadow-[var(--glass-shadow)]';

/** A refusal or an error is read whole (it wraps, also inside a long word); every other line stays at two lines. */
export const uploadTrayStatusLineClassOf = (status: UploadItemStatus): string =>
  status === 'failed' || status === 'refused' ? 'mt-0.5 text-xs break-words [overflow-wrap:anywhere]' : 'mt-0.5 line-clamp-2 text-xs';
