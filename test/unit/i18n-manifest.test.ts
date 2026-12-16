// scripts/build-i18n-manifest.mjs (shipped as `ddd-admin-ui-i18n-manifest`) on a small package: the source mode
// (repository with src/) and the built mode (dist only, as in an installed package).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const GENERATOR = fileURLToPath(new URL('../../scripts/build-i18n-manifest.mjs', import.meta.url));

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

const createPackage = (files: Record<string, string>): string => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-manifest-'));
  roots.push(root);
  const all: Record<string, string> = {
    'package.json': '{ "name": "@sample/blocks", "version": "0.1.0" }',
    'src/i18n/store.ts': 'export const m = (text: string) => text;\n',
    ...files,
  };
  for (const [file, content] of Object.entries(all)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), content);
  }
  return root;
};

const generate = (root: string, ...args: string[]) => {
  const run = spawnSync(process.execPath, [GENERATOR, '--dir', root, ...args], { encoding: 'utf8' });
  return { status: run.status, output: `${run.stdout}${run.stderr}` };
};

describe('build-i18n-manifest', () => {
  it('collects t, translateText, m and <Translate> texts with context, hints and files, sorted, skipping tests', () => {
    const root = createPackage({
      'src/b/B.tsx': "t('Zebra'); translateText('Close', { context: 'dialog' });\n<Translate context=\"nav\">\n  Go   back\n</Translate>",
      'src/a/A.ts': "m('Zebra'); m(`Apple`)",
      'src/a/A.test.ts': "t('Only in a test')",
      'src/c/Ignored.ts': "// @translations-ignore-file\nt('Hidden')",
      'i18n/hints.json': '{ "Zebra": "An animal.", "Close__dialog": "Closes a dialog.", "Apple": "A fruit.", "Go back__nav": "Back." }',
    });
    const { status, output } = generate(root);
    assert.equal(status, 0, output);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'i18n-keys.json'), 'utf8'));
    assert.deepEqual(manifest, {
      package: '@sample/blocks',
      version: '0.1.0',
      generatedBy: 'scripts/build-i18n-manifest.mjs',
      keys: [
        { key: 'Apple', text: 'Apple', files: ['a/A.ts'], hint: 'A fruit.' },
        { key: 'Close__dialog', text: 'Close', context: 'dialog', files: ['b/B.tsx'], hint: 'Closes a dialog.' },
        { key: 'Go back__nav', text: 'Go back', context: 'nav', files: ['b/B.tsx'], hint: 'Back.' },
        { key: 'Zebra', text: 'Zebra', files: ['a/A.ts', 'b/B.tsx'], hint: 'An animal.' },
      ],
    });
    assert.equal(generate(root, '--check').status, 0);
  });

  // The map-level context of defineStatusMap is runtime only: an extractor reads the m() call, so a label rendered with a
  // context is marked with it (FAILED); an unmarked one (DONE) is recorded without it.
  it('records the context of m() inside a status map definition (key text__context)', () => {
    const root = createPackage({
      'src/a/status.ts':
        "export const IMPORT_STATUS = defineStatusMap({\n  FAILED: { label: m('Failed', { context: 'import-status' }), tone: 'danger' },\n  DONE: { label: m(\"Done\"), tone: 'success' },\n}, { context: 'import-status' });\n",
      'i18n/hints.json': '{ "Failed__import-status": "Status of an import.", "Done": "Status of an import." }',
    });
    const { status, output } = generate(root);
    assert.equal(status, 0, output);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'i18n-keys.json'), 'utf8'));
    assert.deepEqual(manifest.keys, [
      { key: 'Done', text: 'Done', files: ['a/status.ts'], hint: 'Status of an import.' },
      { key: 'Failed__import-status', text: 'Failed', context: 'import-status', files: ['a/status.ts'], hint: 'Status of an import.' },
    ]);
  });

  // An outer call's options (`{ replacements: { … } }`) may hold another call: its text is a key of its own, and a
  // context inside the inner call is not the outer call's.
  it('reads a call nested in the replacements of another call, with each context at its own level', () => {
    const root = createPackage({
      'src/a/A.tsx':
        "t('Its %files% in %folders%', {\n  replacements: {\n    files: t('{count, plural, one {# file} other {# files}}', { count }),\n    folders: t('{count, plural, one {# subfolder} other {# subfolders}}', { count: 2, context: 'tree' }),\n  },\n  context: 'delete',\n});\n",
      'i18n/hints.json':
        '{ "Its %files% in %folders%__delete": "Sentence.", "{count, plural, one {# file} other {# files}}": "Plural.", "{count, plural, one {# subfolder} other {# subfolders}}__tree": "Plural." }',
    });
    const { status, output } = generate(root);
    assert.equal(status, 0, output);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'i18n-keys.json'), 'utf8'));
    assert.deepEqual(
      manifest.keys.map((entry: { key: string }) => entry.key),
      ['Its %files% in %folders%__delete', '{count, plural, one {# file} other {# files}}', '{count, plural, one {# subfolder} other {# subfolders}}__tree']
    );
    assert.equal(generate(root, '--check').status, 0);
  });

  it('--check fails on a text call it cannot read (a template literal with a placeholder)', () => {
    const root = createPackage({ 'src/a/A.ts': "m('Apple');\nt(`Hello ${name}`);\n", 'i18n/hints.json': '{ "Apple": "A fruit." }' });
    assert.equal(generate(root).status, 0);
    const { status, output } = generate(root, '--check');
    assert.equal(status, 1);
    assert.match(output, /text call not read: a\/A\.ts:2 \(no plain string literal as first argument\)/);
  });

  // An apostrophe or a brace in a comment inside an options object must not swallow the context; a call or an element in
  // a comment is no key.
  it('skips comments: a quote in a comment keeps the context, a call or <Translate> in a comment is no key', () => {
    const root = createPackage({
      'src/a/A.tsx': [
        "t('Name', { // the user's name",
        "  context: 'menu' });",
        "m('Size', { /* a { brace and a \"quote */ context: 'file' });",
        "// t('Only in a line comment')",
        "/** `t('Only in a doc comment')` and <Translate>Only in a block comment</Translate> */",
        "const url = 'https://example.com/a'; m('After a URL');",
        '',
      ].join('\n'),
      'i18n/hints.json': '{ "Name__menu": "A name.", "Size__file": "A size.", "After a URL": "Text." }',
    });
    const { status, output } = generate(root);
    assert.equal(status, 0, output);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'i18n-keys.json'), 'utf8'));
    assert.deepEqual(manifest.keys.map((entry: { key: string }) => entry.key), ['After a URL', 'Name__menu', 'Size__file']);
    assert.equal(generate(root, '--check').status, 0);
  });

  it('skips regular expression literals: a quote or brace in one keeps the context, a call in one is no key', () => {
    const root = createPackage({
      'src/a/A.ts': [
        "t('Pattern', { pattern: /['{]/g, context: 'search' });",
        "const isCall = (line: string) => /\\bt\\('x'\\)/.test(line);",
        "const ratio = total / 2; m('Half', { context: 'ratio' }); const other = count / 4;",
        "const check = (value: string) => /^'/.test(value) ? m('Quoted') : value;",
        '',
      ].join('\n'),
      'i18n/hints.json': '{ "Pattern__search": "P.", "Half__ratio": "H.", "Quoted": "Q." }',
    });
    const { status, output } = generate(root);
    assert.equal(status, 0, output);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'i18n-keys.json'), 'utf8'));
    assert.deepEqual(manifest.keys.map((entry: { key: string }) => entry.key), ['Half__ratio', 'Pattern__search', 'Quoted']);
    assert.equal(generate(root, '--check').status, 0);
  });

  it('reads a template literal with placeholders inside an options object', () => {
    const root = createPackage({
      'src/a/A.ts': "t('%name% of %date%', { context: 'entry', replacements: { date: `v${version ?? ''}` } });\nt('%a% to %b%', { replacements: { b: `${x} · ${y}` }, context: 'move' });\n",
      'i18n/hints.json': '{ "%name% of %date%__entry": "E.", "%a% to %b%__move": "M." }',
    });
    const { status, output } = generate(root);
    assert.equal(status, 0, output);
    assert.equal(generate(root, '--check').status, 0);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'i18n-keys.json'), 'utf8'));
    assert.deepEqual(manifest.keys.map((entry: { key: string }) => entry.key), ['%a% to %b%__move', '%name% of %date%__entry']);
  });

  it('--check fails on a call whose options object does not close (a broken quote) instead of keying it without its context', () => {
    const root = createPackage({ 'src/a/A.ts': "m('Apple');\nt('Pear', { context: 'fruit\n});\n", 'i18n/hints.json': '{ "Apple": "A fruit." }' });
    generate(root);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'i18n-keys.json'), 'utf8'));
    assert.deepEqual(manifest.keys.map((entry: { key: string }) => entry.key), ['Apple']);
    const { status, output } = generate(root, '--check');
    assert.equal(status, 1);
    assert.match(output, /text call not read: a\/A\.ts:2 \(options object not read to its end\)/);
  });

  it('--check fails on a text inside a computed first argument, not on a forwarded label', () => {
    const root = createPackage({
      'src/a/A.ts': [
        "m('Apple');",
        "t(flag ? 'Yes' : 'No');",
        't(item.label, { context: item.context });',
        "t(entity ?? '');",
        "t(LABELS[key ?? 'name'].label);",
        "t(LABELS.name ?? m('Name'));",
        '',
      ].join('\n'),
      'i18n/hints.json': '{ "Apple": "A fruit.", "Name": "N." }',
    });
    generate(root);
    const { status, output } = generate(root, '--check');
    assert.equal(status, 1);
    assert.match(output, /text call not read: a\/A\.ts:2 \(a text inside a computed first argument\)/);
    assert.doesNotMatch(output, /a\/A\.ts:[3-6]/);
  });

  it('skips the showcase entry (developer-facing English), in the source and in the built JS', () => {
    const root = createPackage({
      'src/a/A.ts': "m('Apple')",
      'src/showcase/Showcase.tsx': "t('Only in the showcase'); m('Also showcase')",
      'dist/a/A.js': "m('Apple')",
      'dist/showcase/Showcase.js': "t('Only in the showcase')",
      'i18n/hints.json': '{ "Apple": "A fruit." }',
      'dist/i18n/hints.json': '{ "Apple": "A fruit." }',
    });
    for (const args of [[], ['--built']]) {
      const { status, output } = generate(root, ...args);
      assert.equal(status, 0, output);
    }
    for (const file of ['i18n-keys.json', 'dist/i18n-keys.json']) {
      const manifest = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
      assert.deepEqual(manifest.keys.map((entry: { key: string }) => entry.key), ['Apple'], file);
    }
  });

  it('--check fails on a stale manifest and on a key without a hint', () => {
    const root = createPackage({ 'src/a/A.ts': "m('Apple')", 'i18n/hints.json': '{ "Apple": "A fruit." }' });
    assert.equal(generate(root).status, 0);
    fs.writeFileSync(path.join(root, 'src/a/A.ts'), "m('Apple'); m('Pear')");
    const { status, output } = generate(root, '--check');
    assert.equal(status, 1);
    assert.match(output, /stale: differs from a fresh run/);
    assert.match(output, /no hint: "Pear"/);
  });

  it('--check fails on a key longer than 255 characters and on a key holding markup', () => {
    const longText = `${'A long text. '.repeat(20)}End`;
    const root = createPackage({
      'src/a/A.ts': `m('Links of the form drive/<id> are not supported here.'); m('${longText}'); m('Links of the form drive/ID work.');`,
      'i18n/hints.json': JSON.stringify({ 'Links of the form drive/<id> are not supported here.': 'Error.', [longText]: 'Long.', 'Links of the form drive/ID work.': 'Fine.' }),
    });
    assert.equal(generate(root).status, 0);
    const { status, output } = generate(root, '--check');
    assert.equal(status, 1);
    assert.match(output, /markup in key \(write ID or a %placeholder%\): "Links of the form drive\/<id> are not supported here\."/);
    assert.match(output, new RegExp(`key longer than 255 characters \\(${longText.length}\\)`));
    assert.doesNotMatch(output, /drive\/ID work/);
  });

  it('--built reads the built JS and dist/i18n-keys.json, naming files with the source extension', () => {
    const root = createPackage({
      'dist/a/A.js': "export const label = t('Apple');\n",
      'dist/a/A.js.map': '{"version":3,"sources":["../../src/a/A.tsx"],"mappings":""}',
      'dist/i18n/hints.json': '{ "Apple": "A fruit." }',
    });
    const { status, output } = generate(root, '--built');
    assert.equal(status, 0, output);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'dist', 'i18n-keys.json'), 'utf8'));
    assert.deepEqual(manifest.keys, [{ key: 'Apple', text: 'Apple', files: ['a/A.tsx'], hint: 'A fruit.' }]);
  });
});
