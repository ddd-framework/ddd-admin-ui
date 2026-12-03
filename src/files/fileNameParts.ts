// A long file name shortened in the middle, as the Finder does: the end with the extension stays visible
// ("gogo-velo-perf…vs-2025.pptx"). Pure: the split; the list draws the head truncating and the tail whole.

/** The part that may shorten (`head`, ending in "…" when it does) and the part that always shows (`tail`). */
export interface FileNameParts {
  head: string;
  tail: string;
}

/** Characters before the extension that stay with the tail. */
const DEFAULT_KEEP = 8;
/** An extension longer than this is read as part of the name. */
const MAX_EXTENSION_LENGTH = 8;

/**
 * Splits a name for middle truncation: the tail is the extension (with its dot) and up to `keep` characters before it
 * (a name without an extension keeps its last `keep` characters). A name too short to gain anything is all head.
 */
export const fileNamePartsOf = (name: string, keep: number = DEFAULT_KEEP): FileNameParts => {
  const characters = Array.from(name);
  const dot = name.lastIndexOf('.');
  const extensionLength = dot > 0 && name.length - dot - 1 <= MAX_EXTENSION_LENGTH ? Array.from(name.slice(dot)).length : 0;
  const tailLength = extensionLength + Math.max(0, keep);
  // at least four characters must be left to shorten, else the split only moves the ellipsis
  if (characters.length <= tailLength + 4) return { head: name, tail: '' };
  return { head: characters.slice(0, characters.length - tailLength).join(''), tail: characters.slice(characters.length - tailLength).join('') };
};

/** A person in a narrow column: the first name ("Katharina" of "Katharina Gerdan-Dörenhoff"); the full name is the tooltip. */
export const personShortNameOf = (name: string | null | undefined): string => (name ?? '').trim().split(/\s+/)[0] ?? '';
