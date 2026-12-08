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
  `extraBlobColor`.

## Knowledge pass (a fresh session, not the one that built the change)

- Skills new or updated, their `description` triggers: TODO
- References and READMEs updated: TODO
- Stale knowledge removed (renamed or removed symbols, contradictions, packages that link here): TODO
- Trigger questions (1–2 per feature, a fresh session picks the right skill): TODO
