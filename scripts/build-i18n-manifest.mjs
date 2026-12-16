#!/usr/bin/env node
// The package's text manifest (i18n-keys.json): every UI text of the blocks and primitives with its key, context, the
// translator hint from i18n/hints.json and the files that use it. A host's text export merges it instead of scanning
// the package.
//
// Usage: node build-i18n-manifest.mjs [--check] [--built] [--dir <package dir>]
//   --dir    the package root (default: the package this script belongs to). With a `src/` folder (the repository)
//            the source is read and the manifest is i18n-keys.json; without one (an installed package, an extracted
//            tarball) the built JS of dist is read and the manifest is dist/i18n-keys.json
//   --built  read the built JS of dist even when a `src/` folder exists (check-package, rule 12)
//   --check  exit 1 when the manifest on disk is missing, stale or unsorted, a key has no hint, a text call cannot
//            be read (see below), or a key a host cannot store as an app translation: longer than 255 characters (the
//            key column of a host's translations holds 255) or holding markup like `<id>` (stripped on the way into
//            the translations: write `ID` or a `%placeholder%` instead)
//
// Scan rules (the same as the host export): string literals passed to `t()`, `translateText()` and `m()` with an
// optional `{ context }`, and `<Translate context>…</Translate>` elements; a file containing the marker
// `@translations-ignore-file` is skipped; tests are skipped; the `showcase` entry (a development page with
// developer-facing English) is skipped. Key = text, or `${text}__${context}` with a context.
//
// The reader skips `//` and `/* */` comments (a call or a `<Translate>` in a comment is no key, a quote or brace in a
// comment does not end an options object) and regular expression literals (told from a division by the token before
// the `/`, on one line). The options object is read with balanced braces, so a call nested in the replacements of
// another call is a key of its own and only each call's top-level `context:` counts. `--check` names every call it
// cannot read: a first argument that starts like a text but is no plain literal (a template literal with a
// placeholder), a first argument that holds a text without being one (`t(flag ? 'Yes' : 'No')`), and an options
// object that does not close (a broken quote): such a text would be missing from the manifest or keyed without its
// context.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const dirFlag = process.argv.indexOf('--dir');
// the shipped copy runs from dist/scripts, the repository's from scripts
const ownPackageDir = join(scriptDir, '..', ...(dirname(scriptDir).endsWith(`${sep}dist`) ? ['..'] : []));
const packageDir = resolve(dirFlag !== -1 ? process.argv[dirFlag + 1] : ownPackageDir);
const check = process.argv.includes('--check');

/** Order by code unit, never by locale: the manifest must come out the same on every machine. */
const compareKeys = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

const sourceRoot = join(packageDir, 'src');
const sourceMode = !process.argv.includes('--built') && existsSync(join(sourceRoot, 'i18n', 'store.ts'));
const base = sourceMode ? packageDir : join(packageDir, 'dist');
const manifestPath = join(base, 'i18n-keys.json');
const hintsPath = join(base, 'i18n', 'hints.json');
const metaPath = join(packageDir, 'package.json');

const LITERAL = String.raw`'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\x60(?:[^\x60\\$]|\\.)*\x60`;
/** The start of a call with a literal first argument; the options are read separately (they may hold nested calls). */
const CALL = new RegExp(String.raw`\b(?:t|translateText|m)\(\s*(${LITERAL})`, 'g');
/** Every text call: each must have been read by CALL, or its first argument must hold no text (the --check gate). */
const CALL_ANY = /\b(?:t|translateText|m)\(/g;
const CONTEXT = new RegExp(String.raw`^context\s*:\s*(${LITERAL})`);
const LITERAL_AT = new RegExp(`^(?:${LITERAL})`);
/** A literal that is no text (`t(label ?? '')`): an empty one. */
const EMPTY_LITERAL = /^(?:''|""|\x60\x60)$/;
const ELEMENT = /<Translate\b([^>]*)>([^<{}]+)<\/Translate>/g;
const ELEMENT_CONTEXT = /context=(?:"([^"]*)"|'([^']*)'|\{\s*['"]([^'"]*)['"]\s*\})/;
const IGNORE_MARKER = '@translations-ignore-file';
/** The longest key a host's translation key column holds. */
const MAX_KEY_LENGTH = 255;
/** Markup in a key (`<id>`, `<b>`, `</p>`): a host's import strips it, the key arrives changed. */
const MARKUP_IN_KEY = /<[A-Za-z!/][^<>]*>/;
/** Entry folders whose texts are not UI texts of the blocks: the showcase is a development page. */
const IGNORED_ENTRIES = ['showcase'];
const inIgnoredEntry = name => IGNORED_ENTRIES.some(entry => name.startsWith(`${entry}/`));

const unquote = literal =>
  literal
    .slice(1, -1)
    .replace(/\\n/g, '\n')
    .replace(/\\(.)/g, '$1');

const walk = dir =>
  readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'node_modules' || name === 'scripts' || (sourceMode && name === 'dist') ? [] : walk(path);
    return [path];
  });
const toPosix = path => path.split(sep).join('/');

/** Source files with the path the manifest names (source-relative, e.g. `list/EntityListToolbar.tsx`). */
const sourceFiles = () => {
  if (sourceMode) {
    return walk(sourceRoot)
      .filter(path => /\.(ts|tsx)$/.test(path) && !/\.test\.tsx?$/.test(path) && !path.endsWith('.d.ts'))
      .map(path => ({ path, name: toPosix(relative(sourceRoot, path)) }))
      .filter(file => !inIgnoredEntry(file.name));
  }
  // built JS keeps the calls and the comments; the path is the dist path with the source's extension (`.ts` or
  // `.tsx`, read from the file's source map)
  const distRoot = join(packageDir, 'dist');
  return walk(distRoot)
    .filter(path => path.endsWith('.js') && !/\.test\.js$/.test(path))
    .map(path => {
      const mapPath = `${path}.map`;
      const map = existsSync(mapPath) ? JSON.parse(readFileSync(mapPath, 'utf8')) : null;
      const extension = /\.tsx?$/.exec(map?.sources?.[0] ?? '')?.[0] ?? '.js';
      return { path, name: toPosix(relative(distRoot, path)).replace(/\.js$/, extension) };
    })
    .filter(file => !inIgnoredEntry(file.name));
};

/** Words after which a `/` starts a regular expression, not a division. */
const REGEXP_AFTER_WORDS = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
/** Characters after which a `/` starts a regular expression (`}` and `<` are left out: a block end, a JSX closing tag). */
const REGEXP_AFTER_CHARS = new Set([...'(,=:[!&|?;{+-*%~^']);

/**
 * The source with its comments and regular expression literals blanked (spaces; line breaks kept, so offsets and line
 * numbers stay). String and template literals stay as they are; the code inside `${…}` is read like any code. A quote
 * that does not close on its line (an apostrophe in JSX text) is read as a character, and a `/` is a regular expression
 * only when the token before it allows one and it closes on its line: either way the damage stays on that line.
 */
const maskCommentsAndRegExps = source => {
  const out = [...source];
  const blank = (from, to) => {
    for (let index = from; index < to; index++) if (out[index] !== '\n') out[index] = ' ';
  };
  /** `expression` marks the brace that closes a template's `${`. */
  const braces = [];
  let inTemplate = false;
  let previous = '';
  let previousWord = '';
  let index = 0;
  const skipTemplateText = () => {
    while (index < source.length) {
      const char = source[index];
      if (char === '\\') index += 2;
      else if (char === '\x60') {
        index++;
        inTemplate = false;
        previous = '\x60';
        previousWord = '';
        return;
      } else if (char === '$' && source[index + 1] === '{') {
        index += 2;
        braces.push('expression');
        inTemplate = false;
        previous = '{';
        previousWord = '';
        return;
      } else index++;
    }
  };
  while (index < source.length) {
    if (inTemplate) {
      skipTemplateText();
      continue;
    }
    const char = source[index];
    const next = source[index + 1];
    if (char === '/' && next === '/' && source[index - 1] !== ':') {
      const end = source.indexOf('\n', index);
      const stop = end === -1 ? source.length : end;
      blank(index, stop);
      index = stop;
      continue;
    }
    if (char === '/' && next === '*') {
      const end = source.indexOf('*/', index + 2);
      const stop = end === -1 ? source.length : end + 2;
      blank(index, stop);
      index = stop;
      continue;
    }
    if (char === "'" || char === '"') {
      const literal = LITERAL_AT.exec(source.slice(index));
      index += literal ? literal[0].length : 1;
      previous = literal ? char : 'a';
      previousWord = '';
      continue;
    }
    if (char === '\x60') {
      index++;
      inTemplate = true;
      continue;
    }
    if (char === '/') {
      const arrowBefore = previous === '>' && /=>\s*$/.test(source.slice(Math.max(0, index - 20), index));
      if (previous === '' || REGEXP_AFTER_CHARS.has(previous) || REGEXP_AFTER_WORDS.has(previousWord) || arrowBefore) {
        let end = index + 1;
        let inClass = false;
        let closed = false;
        while (end < source.length && source[end] !== '\n') {
          const inner = source[end];
          if (inner === '\\') end += 2;
          else if (inner === '[') (inClass = true), end++;
          else if (inner === ']') (inClass = false), end++;
          else if (inner === '/' && !inClass) {
            closed = true;
            break;
          } else end++;
        }
        if (closed) {
          end++;
          while (end < source.length && /[a-z]/.test(source[end])) end++;
          blank(index, end);
          index = end;
          previous = ')';
          previousWord = '';
          continue;
        }
      }
    }
    if (char === '{') braces.push('block');
    else if (char === '}' && braces.pop() === 'expression') {
      index++;
      inTemplate = true;
      continue;
    }
    if (/[A-Za-z0-9_$]/.test(char)) {
      const word = /^[A-Za-z0-9_$]+/.exec(source.slice(index, index + 64))[0];
      index += word.length;
      previous = 'a';
      previousWord = word;
      continue;
    }
    if (!/\s/.test(char)) {
      previous = char;
      previousWord = '';
    }
    index++;
  }
  return out.join('');
};

/**
 * The length of the string or template literal at `index` (a template with its `${…}` placeholders, nested literals
 * included), or -1 when it does not close (a quote breaks at the line end).
 */
const literalLengthAt = (source, index) => {
  if (source[index] !== '\x60') return LITERAL_AT.exec(source.slice(index, index + 4096))?.[0].length ?? -1;
  let cursor = index + 1;
  while (cursor < source.length) {
    const char = source[cursor];
    if (char === '\\') cursor += 2;
    else if (char === '\x60') return cursor + 1 - index;
    else if (char === '$' && source[cursor + 1] === '{') {
      let depth = 0;
      cursor += 2;
      while (cursor < source.length && !(source[cursor] === '}' && depth === 0)) {
        const inner = source[cursor];
        if (inner === "'" || inner === '"' || inner === '\x60') {
          const length = literalLengthAt(source, cursor);
          if (length === -1) return -1;
          cursor += length;
          continue;
        }
        if (inner === '{') depth++;
        else if (inner === '}') depth--;
        cursor++;
      }
      cursor++;
    } else cursor++;
  }
  return -1;
};

/**
 * The options object right after a call's first argument (`, { … }`), braces balanced and string literals skipped, so
 * a nested call in the replacements (`t('%files% in %folders%', { replacements: { folders: t('…', { count }) } })`)
 * neither ends the object early nor hides the inner call. Reads the masked source (no comments, no regular expressions).
 * Returns the `context:` literal of the object's top level, and `readable: false` when the object cannot be read to
 * its end (a quote that does not close): the call is then named by `--check` instead of being keyed without a context.
 */
const readContext = (source, from) => {
  const head = /^\s*,\s*\{/.exec(source.slice(from));
  if (!head) return { context: undefined, readable: true };
  let depth = 1;
  let index = from + head[0].length;
  let topLevelStart = true;
  let context;
  while (index < source.length && depth > 0) {
    const char = source[index];
    if (char === "'" || char === '"' || char === '\x60') {
      const length = literalLengthAt(source, index);
      if (length === -1) return { context: undefined, readable: false };
      index += length;
      topLevelStart = false;
      continue;
    }
    if (context === undefined && depth === 1 && topLevelStart && /[A-Za-z_]/.test(char)) {
      const match = CONTEXT.exec(source.slice(index));
      if (match) context = unquote(match[1]);
    }
    if (char === '{' || char === '(' || char === '[') depth++;
    else if (char === '}' || char === ')' || char === ']') depth--;
    topLevelStart = char === ',' || char === '{' ? true : /\s/.test(char) ? topLevelStart : false;
    index++;
  }
  return { context, readable: depth === 0 };
};

/**
 * Whether a call's first argument (from just after the `(` to its top-level `,` or `)`) holds a text at its top level
 * without being a plain literal: `t(flag ? 'Yes' : 'No')` does, `t(item.label)`, `t(label ?? '')` and
 * `t(LABELS['key'])` do not (a key in brackets or a call's argument is no text of this call).
 */
const firstArgumentHoldsText = (source, from) => {
  let depth = 0;
  let index = from;
  while (index < source.length) {
    const char = source[index];
    if (char === "'" || char === '"' || char === '\x60') {
      const length = literalLengthAt(source, index);
      if (depth === 0 && !(length !== -1 && EMPTY_LITERAL.test(source.slice(index, index + length)))) return true;
      index += length === -1 ? 1 : length;
      continue;
    }
    if (char === '(' || char === '[' || char === '{') depth++;
    else if (char === ')' || char === ']' || char === '}') {
      if (depth === 0) return false;
      depth--;
    } else if (char === ',' && depth === 0) return false;
    index++;
  }
  return false;
};

const lineOf = (source, index) => source.slice(0, index).split('\n').length;

const scan = ({ path, name }) => {
  const original = readFileSync(path, 'utf8');
  if (original.includes(IGNORE_MARKER)) return { usages: [], unread: [] };
  const source = maskCommentsAndRegExps(original);
  const usages = [];
  const unread = [];
  const readStarts = new Set();
  for (const match of source.matchAll(CALL)) {
    readStarts.add(match.index);
    const { context, readable } = readContext(source, match.index + match[0].length);
    if (!readable) {
      unread.push(`${name}:${lineOf(source, match.index)} (options object not read to its end)`);
      continue;
    }
    usages.push({ text: unquote(match[1]), context, file: name });
  }
  // JSX text may hold `//` (a URL): the element is read from the original, skipped only when it starts in a comment
  for (const match of original.matchAll(ELEMENT)) {
    if (source[match.index] !== '<') continue;
    const context = ELEMENT_CONTEXT.exec(match[1]);
    const text = match[2].replace(/\s+/g, ' ').trim();
    if (text) usages.push({ text, context: context ? (context[1] ?? context[2] ?? context[3]) : undefined, file: name });
  }
  // a call whose first argument starts like a text but was not read (a template literal with a placeholder, a broken
  // quote), or holds a text without being one (a condition), would be missing from the manifest and stay untranslated
  for (const match of source.matchAll(CALL_ANY)) {
    if (readStarts.has(match.index)) continue;
    const argumentStart = match.index + match[0].length;
    const first = /^\s*(.)/.exec(source.slice(argumentStart))?.[1];
    if (first === "'" || first === '"' || first === '\x60') unread.push(`${name}:${lineOf(source, match.index)} (no plain string literal as first argument)`);
    else if (firstArgumentHoldsText(source, argumentStart)) unread.push(`${name}:${lineOf(source, match.index)} (a text inside a computed first argument)`);
  }
  return { usages, unread };
};

const build = () => {
  const hints = existsSync(hintsPath) ? JSON.parse(readFileSync(hintsPath, 'utf8')) : {};
  const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  const byKey = new Map();
  const scanned = sourceFiles().map(scan);
  const unreadCalls = scanned.flatMap(result => result.unread);
  for (const usage of scanned.flatMap(result => result.usages)) {
    const key = usage.context ? `${usage.text}__${usage.context}` : usage.text;
    const entry = byKey.get(key) ?? { key, text: usage.text, ...(usage.context ? { context: usage.context } : {}), files: new Set() };
    entry.files.add(usage.file);
    byKey.set(key, entry);
  }
  const keys = [...byKey.values()]
    .sort((left, right) => compareKeys(left.key, right.key))
    .map(entry => ({ ...entry, hint: hints[entry.key] ?? '', files: [...entry.files].sort() }));
  const missingHints = keys.filter(entry => entry.hint.trim() === '').map(entry => entry.key);
  const unusedHints = Object.keys(hints).filter(key => !byKey.has(key));
  return {
    manifest: { package: meta.name, version: meta.version, generatedBy: 'scripts/build-i18n-manifest.mjs', keys },
    missingHints,
    unusedHints,
    unreadCalls,
  };
};

const serialise = manifest => `${JSON.stringify(manifest, null, 2)}\n`;
const { manifest, missingHints, unusedHints, unreadCalls } = build();
const summary = `${manifest.keys.length} keys, ${missingHints.length} without a hint, ${unusedHints.length} hints without a usage`;

if (check) {
  const problems = [];
  if (!existsSync(manifestPath)) problems.push(`${toPosix(relative(packageDir, manifestPath))} missing`);
  else {
    const current = readFileSync(manifestPath, 'utf8');
    const keys = JSON.parse(current).keys ?? [];
    if (keys.some((entry, index) => index > 0 && compareKeys(keys[index - 1].key, entry.key) > 0)) problems.push('not sorted by key');
    if (current !== serialise(manifest)) problems.push('stale: differs from a fresh run');
  }
  for (const key of missingHints) problems.push(`no hint: ${JSON.stringify(key)}`);
  for (const call of unreadCalls) problems.push(`text call not read: ${call}`);
  for (const entry of manifest.keys) {
    if (entry.key.length > MAX_KEY_LENGTH) problems.push(`key longer than ${MAX_KEY_LENGTH} characters (${entry.key.length}): ${JSON.stringify(entry.key)}`);
    if (MARKUP_IN_KEY.test(entry.key)) problems.push(`markup in key (write ID or a %placeholder%): ${JSON.stringify(entry.key)}`);
  }
  if (problems.length > 0) {
    console.log(`build-i18n-manifest: ${problems.join('; ')} (${summary})`);
    process.exit(1);
  }
  console.log(`build-i18n-manifest: ok (${summary}; ${sourceMode ? 'source' : 'built JS'})`);
} else {
  writeFileSync(manifestPath, serialise(manifest));
  console.log(`build-i18n-manifest: wrote ${toPosix(relative(packageDir, manifestPath))} (${summary})`);
}
