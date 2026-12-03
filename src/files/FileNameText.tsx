import { cn } from '../primitives/cn.ts';
import { fileNamePartsOf } from './fileNameParts.ts';

export interface FileNameTextProps {
  name: string;
  className?: string;
  /** Characters before the extension that never shorten (default 8). */
  keep?: number;
}

/**
 * A file name that shortens in the middle when its column is too narrow, as the Finder does: the end with the
 * extension stays ("quarterly-perf…-vs-2025.pptx"). The full name is the tooltip.
 */
export const FileNameText = ({ name, className, keep }: FileNameTextProps) => {
  const { head, tail } = fileNamePartsOf(name, keep);
  return (
    <span className={cn('flex min-w-0', className)} title={name}>
      <span className="min-w-0 truncate">{head}</span>
      {tail !== '' && <span className="shrink-0 whitespace-pre">{tail}</span>}
    </span>
  );
};
