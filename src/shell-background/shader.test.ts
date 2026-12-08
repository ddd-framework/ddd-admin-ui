import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';

import {
  DISPLACEMENT_IMAGE_SIZE,
  EXTRA_BLOBS_MAIN,
  EXTRA_BLOBS_UNIFORMS,
  extraBlobColor,
  FRAGMENT_SOURCE,
  initShaderProgram,
  type ShaderLook,
  type ShaderPalette,
  setShaderUniforms,
  shaderPaletteOf,
  tintShaderPalette,
  displacementMean,
  displacementPixels,
  displacementScaleOf,
  displacementTextureSizeOf,
  NEUTRAL_DISPLACEMENT_CENTER,
  SHADER_MOTION,
} from './shader.ts';

describe('displacement field', () => {
  it('measures the channel mean of RGBA bytes', () => {
    assert.deepEqual(displacementMean(new Uint8Array([255, 0, 9, 9, 0, 255, 9, 9])), [0.5, 0.5]);
    assert.deepEqual(displacementMean(new Uint8Array([255, 51, 0, 0])), [1, 0.2]);
    assert.deepEqual(displacementMean(new Uint8Array([])), [0.5, 0.5]);
  });
  it('shows why a zero-mean option is needed: a coarse lattice is far off centre', () => {
    const [red, green] = displacementMean(displacementPixels(128, 2));
    // at the default strength 2.2 the blobs move by (mean - 0.5) * 2.2 of the viewport
    assert.ok(Math.abs(red - 0.5) * SHADER_MOTION.displaceScale > 0.4);
    assert.ok(Math.abs(green - 0.5) * SHADER_MOTION.displaceScale > 0.25);
    // centred on its own mean, the field moves nothing on average
    const pixels = displacementPixels(128, 2);
    const center = displacementMean(pixels);
    let offset = 0;
    for (let index = 0; index < pixels.length; index += 4) offset += (pixels[index] ?? 0) / 255 - center[0];
    assert.ok(Math.abs(offset / (pixels.length / 4)) < 1e-9);
  });
  it('keeps the neutral centre and the default strength by default, per axis when asked', () => {
    assert.deepEqual(NEUTRAL_DISPLACEMENT_CENTER, [0.5, 0.5]);
    assert.deepEqual(displacementScaleOf(undefined), [SHADER_MOTION.displaceScale, SHADER_MOTION.displaceScale]);
    assert.deepEqual(displacementScaleOf({ displacementScale: 1 }), [1, 1]);
    assert.deepEqual(displacementScaleOf({ displacementScale: [0.4, 1.2] }), [0.4, 1.2]);
  });
});

describe('displacementTextureSizeOf (0.3.9)', () => {
  it('rounds to a power of two between 16 and 2048, default 256', () => {
    assert.equal(displacementTextureSizeOf(undefined), DISPLACEMENT_IMAGE_SIZE);
    assert.equal(displacementTextureSizeOf(0), 256);
    assert.equal(displacementTextureSizeOf(Number.NaN), 256);
    assert.equal(displacementTextureSizeOf(512), 512);
    assert.equal(displacementTextureSizeOf(700), 512);
    assert.equal(displacementTextureSizeOf(800), 1024);
    assert.equal(displacementTextureSizeOf(4), 16);
    assert.equal(displacementTextureSizeOf(100000), 2048);
  });
});

// The uniform calls of 0.15.2 (two blobs), recorded before blobs 3 and 4 were added: light, dark, and a tuned look.
const TWO_BLOB_UNIFORM_CALLS_0_15_2: unknown[][] = [
  ['uniform2fv', 'u_resolution', [320, 200]],
  ['uniform1f', 'u_time', 1.5],
  ['uniform1f', 'u_rand', 42],
  ['uniform3fv', 'u_bg', [250, 250, 249]],
  ['uniform3fv', 'u_col1', [200, 220, 255]],
  ['uniform1f', 'u_opacity1', 1],
  ['uniform3fv', 'u_col2', [255, 200, 180]],
  ['uniform1f', 'u_opacity2', 0.6],
  ['uniform1f', 'u_b1_radius', 0.25],
  ['uniform1f', 'u_b2_radius', 0.18],
  ['uniform1f', 'u_blur', 2.6],
  ['uniform1f', 'u_distort', 3.5],
  ['uniform1f', 'u_bx', 0.5],
  ['uniform1f', 'u_by', 0.5],
  ['uniform1i', 'u_blend', 1],
  ['uniform2fv', 'u_displace_scale', [2.2, 2.2]],
  ['uniform2fv', 'u_displace_center', [0.5, 0.5]],
  ['uniform1f', 'u_b1_fx', 0.33],
  ['uniform1f', 'u_b1_fy', 0.61],
  ['uniform1f', 'u_b1_ox', 0.28],
  ['uniform1f', 'u_b1_oy', 0.4],
  ['uniform1f', 'u_b2_fx', 0.21],
  ['uniform1f', 'u_b2_fy', 0.17],
  ['uniform1f', 'u_b2_ox', 0.38],
  ['uniform1f', 'u_b2_oy', 0.42],
  ['uniform1i', 'u_displace', 0],
  ['uniform2fv', 'u_resolution', [320, 200]],
  ['uniform1f', 'u_time', 1.5],
  ['uniform1f', 'u_rand', 42],
  ['uniform3fv', 'u_bg', [250, 250, 249]],
  ['uniform3fv', 'u_col1', [200, 220, 255]],
  ['uniform1f', 'u_opacity1', 1],
  ['uniform3fv', 'u_col2', [255, 200, 180]],
  ['uniform1f', 'u_opacity2', 0.6],
  ['uniform1f', 'u_b1_radius', 0.25],
  ['uniform1f', 'u_b2_radius', 0.18],
  ['uniform1f', 'u_blur', 2.6],
  ['uniform1f', 'u_distort', 3.5],
  ['uniform1f', 'u_bx', 0.5],
  ['uniform1f', 'u_by', 0.5],
  ['uniform1i', 'u_blend', 0],
  ['uniform2fv', 'u_displace_scale', [2.2, 2.2]],
  ['uniform2fv', 'u_displace_center', [0.5, 0.5]],
  ['uniform1f', 'u_b1_fx', 0.33],
  ['uniform1f', 'u_b1_fy', 0.61],
  ['uniform1f', 'u_b1_ox', 0.28],
  ['uniform1f', 'u_b1_oy', 0.4],
  ['uniform1f', 'u_b2_fx', 0.21],
  ['uniform1f', 'u_b2_fy', 0.17],
  ['uniform1f', 'u_b2_ox', 0.38],
  ['uniform1f', 'u_b2_oy', 0.42],
  ['uniform1i', 'u_displace', 0],
  ['uniform2fv', 'u_resolution', [320, 200]],
  ['uniform1f', 'u_time', 1.5],
  ['uniform1f', 'u_rand', 42],
  ['uniform3fv', 'u_bg', [250, 250, 249]],
  ['uniform3fv', 'u_col1', [200, 220, 255]],
  ['uniform1f', 'u_opacity1', 0.8],
  ['uniform3fv', 'u_col2', [255, 200, 180]],
  ['uniform1f', 'u_opacity2', 0.3],
  ['uniform1f', 'u_b1_radius', 0.25],
  ['uniform1f', 'u_b2_radius', 0.18],
  ['uniform1f', 'u_blur', 2.6],
  ['uniform1f', 'u_distort', 3.5],
  ['uniform1f', 'u_bx', 0.5],
  ['uniform1f', 'u_by', 0.5],
  ['uniform1i', 'u_blend', 1],
  ['uniform2fv', 'u_displace_scale', [1, 2]],
  ['uniform2fv', 'u_displace_center', [0.4, 0.6]],
  ['uniform1f', 'u_b1_fx', 0.33],
  ['uniform1f', 'u_b1_fy', 0.61],
  ['uniform1f', 'u_b1_ox', 0.28],
  ['uniform1f', 'u_b1_oy', 0.4],
  ['uniform1f', 'u_b2_fx', 0.21],
  ['uniform1f', 'u_b2_fy', 0.17],
  ['uniform1f', 'u_b2_ox', 0.38],
  ['uniform1f', 'u_b2_oy', 0.42],
  ['uniform1i', 'u_displace', 0],
];
/** sha256 of `FRAGMENT_SOURCE` in 0.15.2. */
const TWO_BLOB_FRAGMENT_SHA256_0_15_2 = 'f5e6237eabbf6d8b32d9d63c258b26864796d760066a18982b42ff9b689a124b';

/** A WebGL context that records every `uniform*` call (a location is the uniform's name). */
const recordingGl = () => {
  const calls: unknown[][] = [];
  const toPlain = (value: unknown) => (ArrayBuffer.isView(value) || Array.isArray(value) ? Array.from(value as ArrayLike<unknown>) : value);
  const gl = new Proxy(
    {},
    {
      get: (_target, name: string) => {
        if (name.startsWith('uniform')) return (location: unknown, ...values: unknown[]) => calls.push([name, location, ...values.map(toPlain)]);
        if (name === 'getUniformLocation') return (_program: unknown, uniform: string) => uniform;
        if (name === 'getShaderParameter' || name === 'getProgramParameter') return () => true;
        if (name === 'getAttribLocation') return () => 0;
        if (/^[A-Z_0-9]+$/.test(name)) return name;
        return () => ({});
      },
    }
  ) as unknown as WebGLRenderingContext;
  return { gl, calls };
};

const recordFrames = (palette: ShaderPalette) => {
  const { gl, calls } = recordingGl();
  const built = initShaderProgram(gl);
  assert.ok(built);
  const canvas = { width: 320, height: 200 } as HTMLCanvasElement;
  const texture = {} as WebGLTexture;
  const tuned: ShaderLook = { blob1Opacity: 0.8, blob2Opacity: 0.3, displacementScale: [1, 2] };
  for (const dark of [false, true]) setShaderUniforms(gl, built.uniforms, canvas, palette, dark, { time: 1.5, rand: 42, texture });
  setShaderUniforms(gl, built.uniforms, canvas, palette, false, { time: 1.5, rand: 42, texture, look: tuned, center: [0.4, 0.6] });
  return calls;
};

const EXTRA_UNIFORMS = new Set(['u_col3', 'u_col4', 'u_b3', 'u_b4', 'u_b34_radius']);
const TWO_BLOB_PALETTE = shaderPaletteOf([250, 250, 249], [200, 220, 255], [255, 200, 180]);

describe('blobs 3 and 4 (unset: nothing changes)', () => {
  it('runs the two-blob program of 0.15.2 when the extra blocks are skipped', () => {
    const withoutExtras = FRAGMENT_SOURCE.replace(EXTRA_BLOBS_UNIFORMS, '').replace(EXTRA_BLOBS_MAIN, '');
    assert.equal(createHash('sha256').update(withoutExtras).digest('hex'), TWO_BLOB_FRAGMENT_SHA256_0_15_2);
    // each extra blob is guarded by its opacity: 0 skips the block, so no pixel of blobs 1 and 2 changes
    assert.match(EXTRA_BLOBS_MAIN, /if\(u_col3\.a>0\.0\)\{/);
    assert.match(EXTRA_BLOBS_MAIN, /if\(u_col4\.a>0\.0\)\{/);
  });

  it('sets every uniform of 0.15.2 to the same value, and blobs 3 and 4 to opacity 0', () => {
    assert.deepEqual(TWO_BLOB_PALETTE.blobs.length, 2);
    const calls = recordFrames(TWO_BLOB_PALETTE);
    assert.deepEqual(
      calls.filter(call => !EXTRA_UNIFORMS.has(call[1] as string)),
      TWO_BLOB_UNIFORM_CALLS_0_15_2
    );
    for (const call of calls.filter(entry => entry[1] === 'u_col3' || entry[1] === 'u_col4')) assert.deepEqual(call[2], [0, 0, 0, 0]);
  });

  it('keeps the tinted two-blob palettes of 0.15.2', () => {
    const tinted = [
      tintShaderPalette(TWO_BLOB_PALETTE, { primary: [10, 20, 30], secondary: [40, 50, 60] }, false),
      tintShaderPalette(TWO_BLOB_PALETTE, { primary: [10, 20, 30] }, true),
    ];
    assert.equal(JSON.stringify(tinted), '[{"base":[250,250,249],"blobs":[[235,236,237],[229,230,232]]},{"base":[250,250,249],"blobs":[[1,2,3],[255,200,180]]}]');
  });
});

describe('blobs 3 and 4 (set)', () => {
  it('builds the palette with only the blobs that are set', () => {
    assert.deepEqual(shaderPaletteOf([1, 1, 1], [2, 2, 2], [3, 3, 3], [4, 4, 4]).blobs, [[2, 2, 2], [3, 3, 3], [4, 4, 4]]);
    assert.deepEqual(shaderPaletteOf([1, 1, 1], [2, 2, 2], [3, 3, 3], null, [5, 5, 5]).blobs, [[2, 2, 2], [3, 3, 3], null, [5, 5, 5]]);
    assert.deepEqual(shaderPaletteOf([1, 1, 1], [2, 2, 2], [3, 3, 3], null, null).blobs, [[2, 2, 2], [3, 3, 3]]);
  });

  it('passes their colours with the default or the host opacity; opacity 0 turns one off', () => {
    const palette = shaderPaletteOf([250, 250, 249], [200, 220, 255], [255, 200, 180], [180, 240, 200], [240, 200, 250]);
    const calls = recordFrames(palette);
    const first = (name: string) => calls.find(call => call[1] === name)?.[2];
    assert.deepEqual(first('u_col3'), [180, 240, 200, SHADER_MOTION.blob3.opacity]);
    assert.deepEqual(first('u_col4'), [240, 200, 250, SHADER_MOTION.blob4.opacity]);
    assert.deepEqual(first('u_b34_radius'), [SHADER_MOTION.blob3.radius, SHADER_MOTION.blob4.radius]);
    // blobs 1 and 2 are untouched by the extra colours
    assert.deepEqual(
      calls.filter(call => !EXTRA_UNIFORMS.has(call[1] as string)),
      TWO_BLOB_UNIFORM_CALLS_0_15_2
    );
    assert.deepEqual(extraBlobColor([1, 2, 3], 0.25), [1, 2, 3, 0.25]);
    assert.deepEqual(extraBlobColor([1, 2, 3], 0), [0, 0, 0, 0]);
    assert.deepEqual(extraBlobColor(null, 1), [0, 0, 0, 0]);
  });

  it('keeps blobs 3 and 4 through a tint', () => {
    const palette = shaderPaletteOf([250, 250, 249], [200, 220, 255], [255, 200, 180], [180, 240, 200], [240, 200, 250]);
    for (const dark of [false, true]) {
      const tinted = tintShaderPalette(palette, { primary: [10, 20, 30], secondary: [40, 50, 60] }, dark);
      assert.deepEqual(tinted.blobs.slice(2), [[180, 240, 200], [240, 200, 250]]);
    }
  });

  it('keeps every time frequency a multiple of 0.01 (the seamless time wrap)', () => {
    for (const blob of [SHADER_MOTION.blob3, SHADER_MOTION.blob4]) {
      for (const frequency of [blob.fx, blob.fy]) assert.ok(Math.abs(Math.round(frequency * 100) - frequency * 100) < 1e-9);
    }
    for (const match of EXTRA_BLOBS_MAIN.matchAll(/t\*(\.\d+)/g)) assert.equal((match[1] ?? '').length, 3);
  });
});
