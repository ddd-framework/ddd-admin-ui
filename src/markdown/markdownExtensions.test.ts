import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  clampMarkdownRange,
  computeMarkdownRevealScrollTop,
  decideMarkdownFocusAfterCommand,
  estimateMarkdownLineTop,
  executeMarkdownEditorCommand,
  extendMarkdownSanitizeSchemaForDirectives,
  hasOwnMarkdownUrlScheme,
  isPermittedResolvedMarkdownUrl,
  MARKDOWN_DIRECTIVE_TAG_NAME,
  type MarkdownEditorCommand,
  type MarkdownEditorSelection,
  normalizeMarkdownHeadingLevels,
  parseMarkdownDirectiveAttributes,
  remarkMarkdownDirectives,
  remarkResolveMarkdownUrls,
  MARKDOWN_TOOLBAR_COMMAND_NAMES,
  MARKDOWN_TOOLBAR_SHORTCUTS,
  resolveMarkdownCommandRange,
  withoutHiddenMarkdownCommands,
} from './markdownExtensions.ts';

const selection = (value: string, from: number, to: number): MarkdownEditorSelection => ({
  from,
  to,
  selectedText: value.slice(from, to),
  value,
});

describe('host toolbar commands', () => {
  it('replaces the selection of the start when the text did not change', () => {
    const value = 'see the logo here';
    assert.deepEqual(resolveMarkdownCommandRange(selection(value, 8, 12), { value, selectionStart: 0, selectionEnd: 0 }), {
      from: 8,
      to: 12,
    });
  });

  it('keeps the range of the start when it still holds the same text after an edit behind it', () => {
    const start = selection('see the logo here', 8, 12);
    assert.deepEqual(resolveMarkdownCommandRange(start, { value: 'see the logo here and more', selectionStart: 26, selectionEnd: 26 }), {
      from: 8,
      to: 12,
    });
  });

  it('falls back to the current selection when the range moved, clamped to the text', () => {
    const start = selection('see the logo here', 8, 12);
    assert.deepEqual(resolveMarkdownCommandRange(start, { value: 'xx see the logo here', selectionStart: 5, selectionEnd: 2 }), {
      from: 2,
      to: 5,
    });
    assert.deepEqual(resolveMarkdownCommandRange(start, { value: 'short', selectionStart: 40, selectionEnd: 50 }), { from: 5, to: 5 });
  });

  it('awaits an async command and answers the edit, re-validated against the text at its answer', async () => {
    let resolveDialog: (text: string) => void = () => {};
    const command: MarkdownEditorCommand = {
      id: 'pick',
      icon: null,
      label: 'Pick',
      run: picked =>
        new Promise(resolve => {
          resolveDialog = text => resolve({ text: `![${picked.selectedText}](${text})`, selectInsertedText: true });
        }),
    };
    let current = { value: 'a logo', selectionStart: 2, selectionEnd: 6 };
    const pending = executeMarkdownEditorCommand(command, selection('a logo', 2, 6), () => current);
    current = { value: 'a logo!', selectionStart: 7, selectionEnd: 7 };
    resolveDialog('asset:logo');
    assert.deepEqual(await pending, { from: 2, to: 6, text: '![logo](asset:logo)', selectInsertedText: true });
  });

  it('edits nothing when the command cancels, fails or the editor is gone', async () => {
    const state = () => ({ value: 'x', selectionStart: 0, selectionEnd: 0 });
    const base = { id: 'c', icon: null, label: 'C' };
    assert.equal(await executeMarkdownEditorCommand({ ...base, run: () => null }, selection('x', 0, 0), state), null);
    const errors: unknown[] = [];
    const failing = { ...base, run: async () => Promise.reject(new Error('closed')) };
    assert.equal(await executeMarkdownEditorCommand(failing, selection('x', 0, 0), state, error => errors.push(error)), null);
    assert.equal(errors.length, 1);
    assert.equal(await executeMarkdownEditorCommand({ ...base, run: () => ({ text: 'y' }) }, selection('x', 0, 0), () => null), null);
    assert.deepEqual(await executeMarkdownEditorCommand({ ...base, run: () => ({ text: 'y' }) }, selection('x', 1, 1), state), {
      from: 1,
      to: 1,
      text: 'y',
      selectInsertedText: false,
    });
  });
});

describe('revealing a range', () => {
  it('clamps and orders the range', () => {
    assert.deepEqual(clampMarkdownRange('abcdef', 4, 2), { from: 2, to: 4 });
    assert.deepEqual(clampMarkdownRange('abc', -3, 99), { from: 0, to: 3 });
    assert.deepEqual(clampMarkdownRange('abc', Number.NaN, 1.7), { from: 0, to: 1 });
  });

  it('places the line a third from the top, never above the start', () => {
    assert.equal(computeMarkdownRevealScrollTop(600, 300), 500);
    assert.equal(computeMarkdownRevealScrollTop(40, 300), 0);
  });

  it('estimates the line top by hard line breaks', () => {
    assert.equal(estimateMarkdownLineTop('one\ntwo\nthree', 9, 24, 8), 56);
    assert.equal(estimateMarkdownLineTop('one', 99, 24), 0);
  });
});

describe('addresses of the host', () => {
  it('sends only addresses with a scheme of their own to the resolver', () => {
    assert.equal(hasOwnMarkdownUrlScheme('asset:logo'), true);
    assert.equal(hasOwnMarkdownUrlScheme('doc:guides/setup'), true);
    assert.equal(hasOwnMarkdownUrlScheme('https://example.org/a'), false);
    assert.equal(hasOwnMarkdownUrlScheme('HTTP://example.org'), false);
    assert.equal(hasOwnMarkdownUrlScheme('/files/a.png'), false);
    assert.equal(hasOwnMarkdownUrlScheme('#top'), false);
  });

  it('accepts web and relative answers only', () => {
    for (const url of ['https://cdn.example.org/a.png', 'http://example.org', '/files/a.png', 'guides/setup', '?page=2', '#part'])
      assert.equal(isPermittedResolvedMarkdownUrl(url), true, url);
    for (const url of ['javascript:alert(1)', 'data:image/png;base64,AAA', '//evil.example/x', 'asset:logo', ' https://a.example', '', 'https://', 'a\\b'])
      assert.equal(isPermittedResolvedMarkdownUrl(url), false, url);
  });

  it('resolves pictures, links and definitions, and sets the title only when the source has none', () => {
    const tree = {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [
            { type: 'image', url: 'asset:logo', alt: 'Logo', title: null },
            { type: 'link', url: 'doc:guides/setup', title: 'Own title', children: [] },
            { type: 'link', url: 'https://example.org', children: [] },
            { type: 'imageReference', identifier: 'chart' },
          ],
        },
        { type: 'definition', identifier: 'chart', url: 'asset:chart' },
        { type: 'definition', identifier: 'guide', url: 'doc:guide' },
      ],
    };
    const calls: string[] = [];
    remarkResolveMarkdownUrls((url, kind) => {
      calls.push(`${kind} ${url}`);
      return { url: `/resolved/${url.split(':')[1]}`, title: `Title of ${url}` };
    })(tree);
    assert.deepEqual(calls, ['image asset:logo', 'link doc:guides/setup', 'image asset:chart', 'link doc:guide']);
    const [paragraph, chart, guide] = tree.children as unknown as [
      { children: { url?: string; title?: string | null }[] },
      { url: string },
      { url: string },
    ];
    assert.equal(paragraph.children[0]?.url, '/resolved/logo');
    assert.equal(paragraph.children[0]?.title, 'Title of asset:logo');
    assert.equal(paragraph.children[1]?.url, '/resolved/guides/setup');
    assert.equal(paragraph.children[1]?.title, 'Own title');
    assert.equal(paragraph.children[2]?.url, 'https://example.org');
    assert.equal(chart.url, '/resolved/chart');
    assert.equal(guide.url, '/resolved/guide');
  });

  it('leaves the address to the sanitiser when the answer is not permitted, null or a failure', () => {
    const image = { type: 'image', url: 'asset:a' };
    const link = { type: 'link', url: 'asset:b', children: [] };
    const other = { type: 'link', url: 'asset:c', children: [] };
    const tree = { type: 'root', children: [{ type: 'paragraph', children: [image, link, other] }] };
    remarkResolveMarkdownUrls(url => {
      if (url === 'asset:a') return { url: 'javascript:alert(1)' };
      if (url === 'asset:b') return null;
      throw new Error('broken');
    })(tree);
    assert.equal(image.url, 'asset:a');
    assert.equal(link.url, 'asset:b');
    assert.equal(other.url, 'asset:c');
  });
});

describe('directives of the host', () => {
  const source = 'Text :note[read **this**]{level="high" hidden} at 10:30 and :other[x] ok\n\n::block{a="1"}';
  const at = (needle: string) => {
    const start = source.indexOf(needle);
    return { start: { offset: start }, end: { offset: start + needle.length } };
  };
  const build = () => ({
    type: 'root',
    children: [
      {
        type: 'paragraph',
        children: [
          { type: 'text', value: 'Text ' },
          {
            type: 'textDirective',
            name: 'note',
            attributes: { level: 'high', hidden: '' },
            children: [{ type: 'text', value: 'read ' }, { type: 'strong', children: [{ type: 'text', value: 'this' }] }],
            position: at(':note[read **this**]{level="high" hidden}'),
          },
          { type: 'text', value: ' at 10:30 and ' },
          { type: 'textDirective', name: 'other', attributes: {}, children: [{ type: 'text', value: 'x' }], position: at(':other[x]') },
          { type: 'text', value: ' ok' },
        ],
      },
      { type: 'leafDirective', name: 'note', attributes: { a: '1' }, children: [], position: at('::block{a="1"}') },
    ],
  });

  it('turns a known text directive into the directive element, its attributes as strings', () => {
    const tree = build();
    remarkMarkdownDirectives(['note'])(tree, { value: source });
    const note = tree.children[0]?.children?.[1] as { data?: { hName?: string; hProperties?: Record<string, string> }; children?: unknown[] };
    assert.equal(note.data?.hName, MARKDOWN_DIRECTIVE_TAG_NAME);
    assert.equal(note.data?.hProperties?.dataDirectiveName, 'note');
    assert.deepEqual(parseMarkdownDirectiveAttributes(note.data?.hProperties?.dataDirectiveAttributes), { level: 'high', hidden: '' });
    assert.equal(note.children?.length, 2);
  });

  it('keeps unknown names and block directives as their source text', () => {
    const tree = build();
    remarkMarkdownDirectives(['note'])(tree, { value: source });
    assert.deepEqual(tree.children[0]?.children?.[3], { type: 'text', value: ':other[x]' });
    assert.deepEqual(tree.children[1], { type: 'paragraph', children: [{ type: 'text', value: '::block{a="1"}' }] });
  });

  it('keeps every directive literal without names', () => {
    const tree = build();
    remarkMarkdownDirectives([])(tree, { value: source });
    assert.deepEqual(tree.children[0]?.children?.[1], { type: 'text', value: ':note[read **this**]{level="high" hidden}' });
  });

  it('reads malformed attributes as none and never passes anything but strings', () => {
    assert.deepEqual(parseMarkdownDirectiveAttributes('{"a":"1","b":2,"c":null}'), { a: '1', c: '' });
    assert.deepEqual(parseMarkdownDirectiveAttributes('not json'), {});
    assert.deepEqual(parseMarkdownDirectiveAttributes('["a"]'), {});
    assert.deepEqual(parseMarkdownDirectiveAttributes(undefined), {});
  });

  it('allows the directive element in the sanitise schema without changing the base', () => {
    const base: { tagNames: string[]; attributes: Record<string, unknown[]> } = { tagNames: ['p'], attributes: { a: ['href'] } };
    const schema = extendMarkdownSanitizeSchemaForDirectives(base);
    assert.deepEqual(schema.tagNames, ['p', MARKDOWN_DIRECTIVE_TAG_NAME]);
    assert.deepEqual(schema.attributes?.[MARKDOWN_DIRECTIVE_TAG_NAME], ['dataDirectiveName', 'dataDirectiveAttributes']);
    assert.deepEqual(base.tagNames, ['p']);
    assert.deepEqual(extendMarkdownSanitizeSchemaForDirectives(schema).tagNames, ['p', MARKDOWN_DIRECTIVE_TAG_NAME]);
  });
});

describe('focus after a host command', () => {
  const state = { inTextArea: false, isFree: false, inEditor: false, dialogOpen: false };

  it('puts the focus back into the text when a closing dialog returned it to the toolbar or the body', () => {
    assert.equal(decideMarkdownFocusAfterCommand({ ...state, inEditor: true }), 'restore');
    assert.equal(decideMarkdownFocusAfterCommand({ ...state, isFree: true }), 'restore');
    assert.equal(decideMarkdownFocusAfterCommand({ ...state, inEditor: true, dialogOpen: true }), 'restore');
  });

  it('waits while the text holds the focus or a dialog still holds it, stops when the user moved elsewhere', () => {
    assert.equal(decideMarkdownFocusAfterCommand({ ...state, inTextArea: true, dialogOpen: true }), 'wait');
    assert.equal(decideMarkdownFocusAfterCommand({ ...state, inTextArea: true }), 'wait');
    assert.equal(decideMarkdownFocusAfterCommand({ ...state, dialogOpen: true }), 'wait');
    assert.equal(decideMarkdownFocusAfterCommand(state), 'stop');
  });
});

describe('heading levels of the toolbar', () => {
  it('defaults to 1–3, keeps each valid level once in ascending order', () => {
    assert.deepEqual(normalizeMarkdownHeadingLevels(undefined), [1, 2, 3]);
    assert.deepEqual(normalizeMarkdownHeadingLevels([3, 2, 2]), [2, 3]);
    assert.deepEqual(normalizeMarkdownHeadingLevels([0, 7, 2.5, 6]), [6]);
    assert.deepEqual(normalizeMarkdownHeadingLevels([]), []);
  });
});

describe('hidden toolbar commands', () => {
  const toolbar = [{ name: 'bold' }, { name: 'link' }, { name: 'image' }, { name: 'quote' }, { name: 'hr' }, { keyCommand: 'host:x' }];

  it('shows every command without hiddenCommands (default unchanged)', () => {
    assert.deepEqual(withoutHiddenMarkdownCommands(toolbar, undefined), toolbar);
    assert.deepEqual(withoutHiddenMarkdownCommands(toolbar, []), toolbar);
  });

  it('leaves out the named commands in their order, keeps unnamed ones', () => {
    assert.deepEqual(withoutHiddenMarkdownCommands(toolbar, ['image', 'link', 'quote']), [{ name: 'bold' }, { name: 'hr' }, { keyCommand: 'host:x' }]);
  });

  it('names every command that has a shortcut (the keys hosts pass)', () => {
    assert.deepEqual([...MARKDOWN_TOOLBAR_COMMAND_NAMES].sort(), Object.keys(MARKDOWN_TOOLBAR_SHORTCUTS).sort());
  });
});
