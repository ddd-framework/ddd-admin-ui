/**
 * The WebGL program of the animated background: a full-screen quad whose fragment shader lays two soft colour blobs
 * (four when the host sets a third and a fourth colour) over a base colour. Each blob orbits, is warped by sin / cos distortion and by a displacement texture (generated
 * here, no asset), and is blended into the base (multiplied on a light background, screened on a dark one).
 */

export type Rgb = readonly [number, number, number];

/**
 * The colours of one scheme: the base and the blobs (0–255 channels). The first two are always drawn; a third and a
 * fourth only when set (absent or `null`: that blob is not drawn).
 */
export interface ShaderPalette {
  base: Rgb;
  blobs: readonly [Rgb, Rgb, (Rgb | null)?, (Rgb | null)?];
}

/** The palette from its colours: blobs 3 and 4 join only when set, so a two-colour palette stays `[blob1, blob2]`. */
export const shaderPaletteOf = (base: Rgb, blob1: Rgb, blob2: Rgb, blob3?: Rgb | null, blob4?: Rgb | null): ShaderPalette => {
  if (blob4) return { base, blobs: [blob1, blob2, blob3 ?? null, blob4] };
  if (blob3) return { base, blobs: [blob1, blob2, blob3] };
  return { base, blobs: [blob1, blob2] };
};

export const VERTEX_SOURCE = 'attribute vec3 aPosition;void main(){vec4 p=vec4(aPosition,1.0);p.xy=p.xy*2.0-1.0;gl_Position=p;}';

/**
 * The uniforms of blobs 3 and 4: colour and opacity (`a`), motion (`fx`, `fy`, `ox`, `oy`) and the two radii, packed
 * into vectors (WebGL 1 guarantees only 16 uniform vectors in a fragment shader).
 */
export const EXTRA_BLOBS_UNIFORMS = `uniform vec4 u_col3; uniform vec4 u_col4; uniform vec4 u_b3; uniform vec4 u_b4; uniform vec2 u_b34_radius;
`;

/**
 * Blobs 3 and 4, each skipped while its opacity is 0 (its colour is not set): without them the shader runs exactly the
 * two-blob program of 0.15.2 and every pixel is unchanged.
 */
export const EXTRA_BLOBS_MAIN = `  if(u_col3.a>0.0){
    vec2 st3=uv; st3.x+=cos(t*.25+st3.x*6.)*.19*sin(t*.50+st3.y*5.)*.26*u_distort; st3.y+=sin(t*.15+st3.x*8.)*.33*cos(t*.40+st3.y*6.)*.14*u_distort;
    st3+=td*u_displace_scale;
    vec2 c3=vec2(u_bx+cos(t*u_b3.x)*u_b3.z,u_by+sin(t*u_b3.y)*u_b3.w);
    color=mix(color,blend(color,u_col3.rgb/255.0),blob(st3,c3,u_b34_radius.x,u_blur)*u_col3.a);
  }
  if(u_col4.a>0.0){
    vec2 st4=uv; st4.x+=cos(t*.35+st4.x*3.)*.23*sin(t*.25+st4.y*7.)*.21*u_distort; st4.y+=sin(t*.30+st4.x*5.)*.31*cos(t*.45+st4.y*9.)*.13*u_distort;
    st4+=td*u_displace_scale;
    vec2 c4=vec2(u_bx+cos(t*u_b4.x)*u_b4.z,u_by+sin(t*u_b4.y)*u_b4.w);
    color=mix(color,blend(color,u_col4.rgb/255.0),blob(st4,c4,u_b34_radius.y,u_blur)*u_col4.a);
  }
`;

export const FRAGMENT_SOURCE = `#ifdef GL_ES
precision highp float;
#endif
uniform vec2 u_resolution; uniform float u_time; uniform float u_rand;
uniform vec3 u_bg;
uniform vec3 u_col1; uniform float u_opacity1;
uniform vec3 u_col2; uniform float u_opacity2;
uniform float u_b1_radius; uniform float u_b2_radius;
uniform float u_blur; uniform float u_distort;
uniform float u_bx; uniform float u_by; uniform int u_blend;
uniform sampler2D u_displace; uniform vec2 u_displace_scale; uniform vec2 u_displace_center;
uniform float u_b1_fx; uniform float u_b1_fy; uniform float u_b1_ox; uniform float u_b1_oy;
uniform float u_b2_fx; uniform float u_b2_fy; uniform float u_b2_ox; uniform float u_b2_oy;
${EXTRA_BLOBS_UNIFORMS}float blob(vec2 st,vec2 c,float r,float b){return 1.0-smoothstep(r,r+b,distance(st,c)*2.0);}
vec3 blendScreen(vec3 a,vec3 b){return a+b-a*b;}
vec3 blendMultiply(vec3 a,vec3 b){return a*b;}
vec3 blend(vec3 a,vec3 b){if(u_blend==1)return blendMultiply(a,b);return blendScreen(a,b);}
void main(){
  vec2 uv=gl_FragCoord.xy/u_resolution.xy;
  float t=u_time+u_rand;
  float aspect=u_resolution.x/u_resolution.y;
  vec2 dispUv=vec2(uv.x,0.5+(uv.y-0.5)/aspect);
  vec2 td=texture2D(u_displace,dispUv).rg-u_displace_center;
  vec2 st1=uv; st1.x+=cos(t*.30+st1.x*4.)*.21*sin(t*.40+st1.y*8.)*.29*u_distort; st1.y+=sin(t*.10+st1.x*7.)*.37*cos(t*.60+st1.y*5.)*.12*u_distort;
  vec2 st2=uv; st2.x+=cos(t*.45+st2.x*5.)*.18*sin(t*.35+st2.y*6.)*.24*u_distort; st2.y+=sin(t*.20+st2.x*9.)*.29*cos(t*.55+st2.y*4.)*.16*u_distort;
  st1+=td*u_displace_scale;
  st2+=td*u_displace_scale;
  vec2 c1=vec2(u_bx+cos(t*u_b1_fx)*u_b1_ox,u_by+sin(t*u_b1_fy)*u_b1_oy);
  vec2 c2=vec2(u_bx+cos(t*u_b2_fx)*u_b2_ox,u_by+sin(t*u_b2_fy)*u_b2_oy);
  vec3 color=u_bg/255.0;
  color=mix(color,blend(color,u_col1/255.0),blob(st1,c1,u_b1_radius,u_blur)*u_opacity1);
  color=mix(color,blend(color,u_col2/255.0),blob(st2,c2,u_b2_radius,u_blur)*u_opacity2);
${EXTRA_BLOBS_MAIN}  gl_FragColor=vec4(color,1.0);
}`;

/**
 * Every time frequency in the shader is a multiple of 0.01, so the animation repeats every 2π / 0.01 time units;
 * wrapping the time there is seamless and keeps it small for 32-bit floats. A new frequency must stay a multiple of 0.01.
 */
export const SHADER_TIME_PERIOD = 200 * Math.PI;

/** Motion and shape: soft, slow, low contrast. */
export const SHADER_MOTION = {
  speed: 8.8,
  blur: 2.6,
  distort: 3.5,
  bx: 0.5,
  by: 0.5,
  displaceScale: 2.2,
  blob1: { radius: 0.25, fx: 0.33, fy: 0.61, ox: 0.28, oy: 0.4, opacity: 1 },
  blob2: { radius: 0.18, fx: 0.21, fy: 0.17, ox: 0.38, oy: 0.42, opacity: 0.6 },
  /** Drawn only when `ShaderPalette.blobs[2]` is set. */
  blob3: { radius: 0.21, fx: 0.27, fy: 0.43, ox: 0.33, oy: 0.36, opacity: 0.5 },
  /** Drawn only when `ShaderPalette.blobs[3]` is set. */
  blob4: { radius: 0.16, fx: 0.13, fy: 0.31, ox: 0.42, oy: 0.3, opacity: 0.4 },
} as const;

/**
 * What a host may tune of the look (each absent value keeps `SHADER_MOTION`): the strength of the displacement field
 * (`displacementScale`, default 2.2; 0 turns it off; `[x, y]` per axis), its grain (`displacementCells`, lattice cells
 * per tile, default 8; more = finer), the opacity of each blob (0–1; default 1, 0.6, 0.5 and 0.4; blobs 3 and 4 show
 * only when their colour is set), a zero-mean field
 * (`displacementZeroMean`: the field is centred on its own mean, so it warps the blobs without moving them as a whole)
 * and a host image as the field (`displacementImage`: a URL; red and green are the two axes; the generated field shows
 * until it has loaded and when it fails).
 */
export interface ShaderLook {
  displacementScale?: number | readonly [number, number];
  displacementCells?: number;
  blob1Opacity?: number;
  blob2Opacity?: number;
  blob3Opacity?: number;
  blob4Opacity?: number;
  displacementZeroMean?: boolean;
  displacementImage?: string;
}

/** The side (px) a host displacement image is resampled to by default. */
export const DISPLACEMENT_IMAGE_SIZE = 256;

/**
 * The side of the texture a host image is resampled to: the nearest power of two (WebGL 1 repeats only those) between
 * 16 and 2048; absent, non-finite or not positive → `DISPLACEMENT_IMAGE_SIZE`.
 */
export const displacementTextureSizeOf = (size: number | undefined): number => {
  if (size === undefined || !Number.isFinite(size) || size <= 0) return DISPLACEMENT_IMAGE_SIZE;
  const power = Math.round(Math.log2(size));
  return 2 ** Math.min(11, Math.max(4, power));
};

/** The neutral centre of a displacement field: 0.5 per channel (a value of 0.5 moves nothing). */
export const NEUTRAL_DISPLACEMENT_CENTER: readonly [number, number] = [0.5, 0.5];

/**
 * The mean of the red and green channels of RGBA bytes, 0–1 each: the centre that makes the field zero-mean. A field of
 * value noise on a small lattice is rarely centred on 0.5 (8 cells: about 0.51 / 0.43; 2 cells: about 0.69 / 0.63, which
 * at the default strength moves the blobs by up to 0.41 of the viewport).
 */
export const displacementMean = (pixels: Uint8Array | Uint8ClampedArray): [number, number] => {
  const count = Math.floor(pixels.length / 4);
  if (count === 0) return [0.5, 0.5];
  let red = 0;
  let green = 0;
  for (let index = 0; index < count * 4; index += 4) {
    red += pixels[index] ?? 0;
    green += pixels[index + 1] ?? 0;
  }
  return [red / count / 255, green / count / 255];
};

/** The per-axis strength of the displacement field. */
export const displacementScaleOf = (look: ShaderLook | undefined): [number, number] => {
  const scale = look?.displacementScale ?? SHADER_MOTION.displaceScale;
  return typeof scale === 'number' ? [scale, scale] : [scale[0], scale[1]];
};

/** Render budget: quarter resolution, at most 512 px wide, at most 20 frames per second. */
export const SHADER_RENDER = { renderScale: 0.25, maxRenderWidth: 512, maxFps: 20 } as const;

const UNIFORM_NAMES = [
  'resolution', 'time', 'rand', 'bg', 'col1', 'opacity1', 'col2', 'opacity2', 'b1_radius', 'b2_radius', 'blur', 'distort',
  'bx', 'by', 'blend', 'displace', 'displace_scale', 'displace_center', 'b1_fx', 'b1_fy', 'b1_ox', 'b1_oy', 'b2_fx', 'b2_fy', 'b2_ox', 'b2_oy',
  'col3', 'col4', 'b3', 'b4', 'b34_radius',
] as const;

export type UniformMap = Record<(typeof UNIFORM_NAMES)[number], WebGLUniformLocation | null>;

const compileShader = (gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
};

/** Compiles and links the program and binds the full-screen quad; `null` when the driver refuses (no background). */
export const initShaderProgram = (gl: WebGLRenderingContext): { program: WebGLProgram; uniforms: UniformMap } | null => {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SOURCE);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SOURCE);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, 'aPosition');
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(UNIFORM_NAMES.map(name => [name, gl.getUniformLocation(program, `u_${name}`)])) as UniformMap;
  return { program, uniforms };
};

/** Smooth value noise, tileable over `size`, as RG bytes (B 255, A 255): the displacement field. Deterministic. */
export const displacementPixels = (size = 128, cells = 8): Uint8Array => {
  // a fixed pseudo-random lattice (xorshift), so every visit draws the same field
  let seed = 0x9e3779b9;
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) % 1000) / 1000;
  };
  const lattice = [0, 1].map(() => Array.from({ length: cells * cells }, random));
  const smooth = (value: number) => value * value * (3 - 2 * value);
  const sample = (grid: number[], x: number, y: number) => {
    const x0 = Math.floor(x) % cells;
    const y0 = Math.floor(y) % cells;
    const x1 = (x0 + 1) % cells;
    const y1 = (y0 + 1) % cells;
    const fx = smooth(x - Math.floor(x));
    const fy = smooth(y - Math.floor(y));
    const top = (grid[y0 * cells + x0] ?? 0) * (1 - fx) + (grid[y0 * cells + x1] ?? 0) * fx;
    const bottom = (grid[y1 * cells + x0] ?? 0) * (1 - fx) + (grid[y1 * cells + x1] ?? 0) * fx;
    return top * (1 - fy) + bottom * fy;
  };
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const index = (y * size + x) * 4;
      const u = (x / size) * cells;
      const v = (y / size) * cells;
      pixels[index] = Math.round(sample(lattice[0] as number[], u, v) * 255);
      pixels[index + 1] = Math.round(sample(lattice[1] as number[], u, v) * 255);
      pixels[index + 2] = 255;
      pixels[index + 3] = 255;
    }
  }
  return pixels;
};

/** The displacement texture (generated value noise, repeating). */
export const createDisplacementTexture = (gl: WebGLRenderingContext, size = 128, cells = 8): WebGLTexture | null =>
  createDisplacementTextureFrom(gl, size, displacementPixels(size, cells));

/** A repeating displacement texture from square RGBA bytes (`size` a power of two: WebGL 1 repeats only those). */
export const createDisplacementTextureFrom = (gl: WebGLRenderingContext, size: number, pixels: Uint8Array): WebGLTexture | null => {
  const texture = gl.createTexture();
  if (!texture) return null;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return texture;
};

/** Blob 3 or 4 as `[r, g, b, opacity]`; an unset colour (or an opacity not above 0) is `[0, 0, 0, 0]`: not drawn. */
export const extraBlobColor = (color: Rgb | null | undefined, opacity: number): [number, number, number, number] =>
  color && opacity > 0 ? [color[0], color[1], color[2], Math.min(1, opacity)] : [0, 0, 0, 0];

/** Sets every per-frame uniform. A light background multiplies its blobs in, a dark one screens them. */
export const setShaderUniforms = (
  gl: WebGLRenderingContext,
  uniforms: UniformMap,
  canvas: HTMLCanvasElement,
  palette: ShaderPalette,
  dark: boolean,
  frame: {
    time: number;
    rand: number;
    texture: WebGLTexture;
    look?: ShaderLook;
    /** The field's centre (`displacementMean` for a zero-mean field); default 0.5 per channel. */
    center?: readonly [number, number];
  }
): void => {
  const { blob1, blob2, blob3, blob4 } = SHADER_MOTION;
  const look = frame.look ?? {};
  gl.uniform2fv(uniforms.resolution, [canvas.width, canvas.height]);
  gl.uniform1f(uniforms.time, frame.time);
  gl.uniform1f(uniforms.rand, frame.rand);
  gl.uniform3fv(uniforms.bg, palette.base);
  gl.uniform3fv(uniforms.col1, palette.blobs[0]);
  gl.uniform1f(uniforms.opacity1, look.blob1Opacity ?? blob1.opacity);
  gl.uniform3fv(uniforms.col2, palette.blobs[1]);
  gl.uniform1f(uniforms.opacity2, look.blob2Opacity ?? blob2.opacity);
  gl.uniform1f(uniforms.b1_radius, blob1.radius);
  gl.uniform1f(uniforms.b2_radius, blob2.radius);
  gl.uniform1f(uniforms.blur, SHADER_MOTION.blur);
  gl.uniform1f(uniforms.distort, SHADER_MOTION.distort);
  gl.uniform1f(uniforms.bx, SHADER_MOTION.bx);
  gl.uniform1f(uniforms.by, SHADER_MOTION.by);
  gl.uniform1i(uniforms.blend, dark ? 0 : 1);
  gl.uniform2fv(uniforms.displace_scale, displacementScaleOf(look));
  gl.uniform2fv(uniforms.displace_center, frame.center ?? NEUTRAL_DISPLACEMENT_CENTER);
  gl.uniform1f(uniforms.b1_fx, blob1.fx);
  gl.uniform1f(uniforms.b1_fy, blob1.fy);
  gl.uniform1f(uniforms.b1_ox, blob1.ox);
  gl.uniform1f(uniforms.b1_oy, blob1.oy);
  gl.uniform1f(uniforms.b2_fx, blob2.fx);
  gl.uniform1f(uniforms.b2_fy, blob2.fy);
  gl.uniform1f(uniforms.b2_ox, blob2.ox);
  gl.uniform1f(uniforms.b2_oy, blob2.oy);
  const [blob3Color, blob4Color] = [palette.blobs[2], palette.blobs[3]];
  gl.uniform4fv(uniforms.col3, extraBlobColor(blob3Color, look.blob3Opacity ?? blob3.opacity));
  gl.uniform4fv(uniforms.col4, extraBlobColor(blob4Color, look.blob4Opacity ?? blob4.opacity));
  gl.uniform4fv(uniforms.b3, [blob3.fx, blob3.fy, blob3.ox, blob3.oy]);
  gl.uniform4fv(uniforms.b4, [blob4.fx, blob4.fy, blob4.ox, blob4.oy]);
  gl.uniform2fv(uniforms.b34_radius, [blob3.radius, blob4.radius]);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, frame.texture);
  gl.uniform1i(uniforms.displace, 0);
};

/** `weight` of `color`, the rest `other`. */
export const mixRgb = (color: Rgb, other: Rgb, weight: number): Rgb => [
  Math.round(color[0] * weight + other[0] * (1 - weight)),
  Math.round(color[1] * weight + other[1] * (1 - weight)),
  Math.round(color[2] * weight + other[2] * (1 - weight)),
];

/** Colours a themed area lays over the default blobs; a missing one keeps the default. */
export interface ShaderTint {
  primary?: Rgb | null;
  secondary?: Rgb | null;
}

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

/**
 * The default palette tinted for a themed area: the primary tint as the first blob, the secondary as the second, washed
 * out to a low saturation (light: mostly white, multiplied in; dark: mostly black, screened in). Dark keeps the
 * default second blob. Blobs 3 and 4 stay as they are.
 */
export const tintShaderPalette = (defaults: ShaderPalette, tint: ShaderTint, dark: boolean): ShaderPalette => {
  const [blob1, blob2, blob3, blob4] = defaults.blobs;
  return dark
    ? shaderPaletteOf(defaults.base, tint.primary ? mixRgb(tint.primary, BLACK, 0.1) : blob1, blob2, blob3, blob4)
    : shaderPaletteOf(
        defaults.base,
        tint.primary ? mixRgb(tint.primary, WHITE, 0.08) : blob1,
        tint.secondary ? mixRgb(tint.secondary, WHITE, 0.12) : blob2,
        blob3,
        blob4
      );
};
