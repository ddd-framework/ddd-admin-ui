import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { type ColorProbeContext, readOptionalCssColor } from './cssColor.ts';
import { extraBlobColor, shaderPaletteOf } from './shader.ts';

/**
 * A 1×1 canvas as the browser behaves: a `fillStyle` it cannot parse is ignored (the previous fill stays), a fill
 * composites over the pixel, a cleared pixel and a fully transparent fill read back as `[0, 0, 0, 0]`.
 */
const fakeCanvasContext = (): ColorProbeContext => {
  let fill: [number, number, number, number] = [0, 0, 0, 255];
  let pixel: [number, number, number, number] = [0, 0, 0, 0];
  const parse = (value: string): [number, number, number, number] | null => {
    const text = value.trim().toLowerCase();
    if (text === 'transparent') return [0, 0, 0, 0];
    const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(text);
    if (short) return [...short.slice(1).map(digit => Number.parseInt(`${digit}${digit}`, 16)), 255] as [number, number, number, number];
    const long = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/.exec(text);
    if (long) return [...long.slice(1).map(pair => Number.parseInt(pair, 16)), 255] as [number, number, number, number];
    const rgba = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(text);
    if (rgba) return [Number(rgba[1]), Number(rgba[2]), Number(rgba[3]), Math.round(Number(rgba[4] ?? 1) * 255)];
    return null;
  };
  return {
    get fillStyle() {
      return fill;
    },
    set fillStyle(value: unknown) {
      const parsed = typeof value === 'string' ? parse(value) : null;
      if (parsed) fill = parsed;
    },
    clearRect: () => {
      pixel = [0, 0, 0, 0];
    },
    fillRect: () => {
      // source-over onto a cleared pixel: the fill itself (alpha 0 leaves the pixel transparent black)
      pixel = fill[3] === 0 ? [0, 0, 0, 0] : [...fill];
    },
    getImageData: () => ({ data: pixel }),
  };
};

describe('readOptionalCssColor (blobs 3 and 4)', () => {
  it('gives no colour for an invalid value, none and transparent', () => {
    for (const value of ['not-a-colour', '#12', 'none', 'transparent', 'rgba(10, 20, 30, 0)', '', '   ']) {
      assert.equal(readOptionalCssColor(value, fakeCanvasContext()), null, value);
    }
    assert.equal(readOptionalCssColor('#ff8800', null), null);
  });

  it('reads a colour, black and white included', () => {
    assert.deepEqual(readOptionalCssColor('#ff8800', fakeCanvasContext()), [255, 136, 0]);
    assert.deepEqual(readOptionalCssColor('#000', fakeCanvasContext()), [0, 0, 0]);
    assert.deepEqual(readOptionalCssColor(' #fff ', fakeCanvasContext()), [255, 255, 255]);
    assert.deepEqual(readOptionalCssColor('rgb(10, 20, 30)', fakeCanvasContext()), [10, 20, 30]);
  });

  it('draws no blob 3 or 4 for those values', () => {
    for (const value of ['not-a-colour', 'none', 'transparent']) {
      const color = readOptionalCssColor(value, fakeCanvasContext());
      const palette = shaderPaletteOf([250, 250, 249], [200, 220, 255], [255, 200, 180], color, color);
      assert.equal(palette.blobs.length, 2, value);
      assert.deepEqual(extraBlobColor(palette.blobs[2], 0.5), [0, 0, 0, 0], value);
      assert.deepEqual(extraBlobColor(palette.blobs[3], 0.4), [0, 0, 0, 0], value);
    }
  });
});
