# Knowledge check 0.15.3

Version: 0.15.3
Since: v0.15.2

## Changelog entries

- **Added: a third and a fourth blob in `ShaderBackground`** (`./shell-background`). Optional colour variables
  `--shell-background-blob-3` and `--shell-background-blob-4` (no fallback role) and the props `blob3Opacity`
  (default 0.5) and `blob4Opacity` (default 0.4), also on `ShaderLook`. Each extra blob is drawn only while its
  variable holds a colour; unset, the shader skips both blocks and the uniforms of blobs 1 and 2 are those of 0.15.2
  (test `src/shell-background/shader.test.ts`). `tint` keeps blobs 3 and 4; a host's no-WebGL picture reads the same
  variables — README › shell ("Background") and the token list (`--shell-background-*`), STANDARDS.md
  ("Background"), SKILL.md (shell gotchas), `tokens.json`.

## New symbols

- `shaderPaletteOf` (function, exported from `./shell-background`; `src/shell-background/shader.ts`) — named in the
  CHANGELOG.
- `ShaderBackgroundProps.blob3Opacity` / `blob4Opacity`, `ShaderLook.blob3Opacity` / `blob4Opacity`,
  `SHADER_BACKGROUND_PROPERTIES.blob3` / `blob4`, `SHADER_MOTION.blob3` / `blob4`; `ShaderPalette.blobs` widened to an
  optional third and fourth entry (`Rgb | null`) — named in README, STANDARDS.md, SKILL.md and the CHANGELOG.
- Internal (exported from `shader.ts`, not from `./shell-background`): `EXTRA_BLOBS_UNIFORMS`, `EXTRA_BLOBS_MAIN`,
  `extraBlobColor`; `src/shell-background/cssColor.ts` (`readOptionalCssColor`, `ColorProbeContext`,
  `COLOR_PROBE_STARTS`), not exported from the entry.

## Knowledge pass (a fresh session, not the one that built the change)

Checked by a session that did not build the change: the diff `v0.15.2..HEAD` (shader.ts, ShaderBackground.tsx,
ShaderCanvas.tsx, shell-background/index.ts, shader.test.ts, tokens.json, CHANGELOG, README, STANDARDS.md, SKILL.md)
against the skill `ddd-admin-ui-specialist`, README.md and STANDARDS.md. The recorded 0.15.2 values of the test were
re-derived from the tagged `v0.15.2` source: the sha256 of its `FRAGMENT_SOURCE` and its 78 uniform calls (light, dark,
tuned look) and its tinted palettes match the constants in `shader.test.ts`. The extra blocks run after blobs 1 and 2
and only mix into `color`; nothing divides by a blob count.

- Finding fixed before the tag: `toRgb` read a value the canvas cannot parse (a typo, `none`) as the black start fill
  and `transparent` as `[0, 0, 0]`, so such a blob 3 or 4 was drawn black against the docs. Blobs 3 and 4 now read
  through `readOptionalCssColor` (two starting fills `#000` / `#fff` must read back alike, alpha 0 is no colour → `null`,
  no blob; checked in headless Chrome and by `cssColor.test.ts`); `toRgb` and blobs 1 and 2 are unchanged, the
  recorded 0.15.2 uniforms still match. README and CHANGELOG name the rule.

- Skills new or updated, their `description` triggers: SKILL.md (shell gotchas) names `--shell-background-blob-3` /
  `-4`, `blob3Opacity`, `blob4Opacity` and the shared variables of a no-WebGL picture. The description already names
  "the shell" and sits at the length limit; no new trigger.
- References and READMEs updated: README › shell ("Background") and the `--shell-background-*` token list, STANDARDS.md
  ("Background"), `tokens.json` (two optional, themed `<color>` entries), CHANGELOG under `## Unreleased` (0.15.3 at
  release). They agree with the code: no fallback role, defaults 0.5 / 0.4, `tint` keeps blobs 3 and 4,
  `shaderPaletteOf(base, blob1, blob2, blob3?, blob4?)`.
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): the module comment of
  shader.ts and the props / `ShaderLook` comments now speak of up to four blobs; no symbol renamed or removed.
  `ShaderPalette.blobs` widens from `[Rgb, Rgb]` to `[Rgb, Rgb, (Rgb | null)?, (Rgb | null)?]`: every two-colour value
  still fits; only code that maps over all entries sees `Rgb | null`. No other package names `ShaderPalette` or the
  blob variables.
- Trigger questions (1–2 per feature, a fresh session picks the right skill):
  - "Our brand has four colours — can the admin shell background show more than two blobs?" →
    `ddd-admin-ui-specialist` (shell gotchas; README › shell "Background": `--shell-background-blob-3` / `-4`,
    `blob3Opacity`, `blob4Opacity`).
  - "We added a third blob colour; how do we keep our reduced-motion fallback image in the same colours?" →
    `ddd-admin-ui-specialist` (README › shell "Background": the no-WebGL picture reads the same four variables).
