import type { Rgb } from './shader.ts';

/** The part of a 2D canvas context a colour probe uses (a real `CanvasRenderingContext2D` fits). */
export interface ColorProbeContext {
  fillStyle: unknown;
  clearRect(x: number, y: number, width: number, height: number): void;
  fillRect(x: number, y: number, width: number, height: number): void;
  getImageData(x: number, y: number, width: number, height: number): { data: ArrayLike<number> };
}

/** The starting colours of the probe: a value the canvas ignores leaves one of them, and the two read-backs differ. */
export const COLOR_PROBE_STARTS = ['#000', '#fff'] as const;

/**
 * An optional colour (blobs 3 and 4 of `ShaderBackground`): the channels of `value`, or `null` when it is empty, is no
 * colour the canvas understands (a typo, `none`: the canvas keeps the previous fill, so the two starting colours read
 * back differently) or is fully transparent (`transparent`, alpha 0). Blobs 1 and 2 keep their own reader.
 */
export const readOptionalCssColor = (value: string, context: ColorProbeContext | null): Rgb | null => {
  const text = value.trim();
  if (text === '' || !context) return null;
  const readBacks = COLOR_PROBE_STARTS.map(start => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = start;
    context.fillStyle = text;
    context.fillRect(0, 0, 1, 1);
    const data = context.getImageData(0, 0, 1, 1).data;
    return [data[0] ?? 0, data[1] ?? 0, data[2] ?? 0, data[3] ?? 0] as const;
  });
  const [onBlack, onWhite] = readBacks;
  if (!onBlack || !onWhite) return null;
  if (onBlack.some((channel, index) => channel !== onWhite[index])) return null;
  if (onBlack[3] === 0) return null;
  return [onBlack[0], onBlack[1], onBlack[2]];
};
