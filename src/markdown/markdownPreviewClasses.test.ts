import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  MARKDOWN_EDITOR_PREVIEW_STYLE,
  MARKDOWN_EDITOR_ROOT_STYLE,
  MARKDOWN_PREVIEW_FRAME_CLASS,
  MARKDOWN_PREVIEW_ROOT_STYLE,
  MARKDOWN_THEME_COLOR_VARIABLES,
} from './markdownPreviewClasses.ts';

const STYLES: Record<string, Readonly<Record<string, string>>> = {
  MARKDOWN_PREVIEW_ROOT_STYLE,
  MARKDOWN_EDITOR_ROOT_STYLE,
  MARKDOWN_EDITOR_PREVIEW_STYLE,
};

describe('MarkdownPreview frame', () => {
  it('lets a wide table scroll inside the preview instead of widening the page', () => {
    const classes = MARKDOWN_PREVIEW_FRAME_CLASS.split(' ');
    for (const name of ['[&_table]:block', '[&_table]:max-w-full', '[&_table]:overflow-x-auto', 'min-w-0']) {
      assert.ok(classes.includes(name), name);
    }
  });

  it('binds the colours of tables, inline code and code blocks to the theme roles in light and dark', () => {
    const expected: Record<string, string> = {
      '--color-canvas-default': 'var(--color-card)', // table rows
      '--color-canvas-subtle': 'var(--color-muted)', // even rows, code blocks
      '--color-neutral-muted': 'var(--color-muted)', // inline code
      '--color-border-default': 'var(--color-field-edge)', // cell borders, blockquote bar
      '--color-border-muted': 'var(--color-field-edge)', // row borders, H1 / H2 underline, hr
      '--color-fg-default': 'var(--color-foreground)',
      '--color-fg-muted': 'var(--color-muted-foreground)',
    };
    for (const [libraryVariable, themeRole] of Object.entries(expected)) {
      assert.equal(MARKDOWN_PREVIEW_ROOT_STYLE[libraryVariable], themeRole, libraryVariable);
    }
    assert.equal(MARKDOWN_PREVIEW_ROOT_STYLE['background'], 'transparent');
    assert.equal(MARKDOWN_PREVIEW_ROOT_STYLE['color'], 'inherit');
  });

  it('sets no hard-coded colour', () => {
    for (const [styleName, style] of Object.entries(STYLES)) {
      for (const [name, value] of Object.entries(style)) {
        assert.doesNotMatch(value, /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(|\bblack\b/i, `${styleName} ${name}`);
        if (name.startsWith('--') && value !== 'transparent') {
          assert.match(value, /^var\(--color-[a-z-]+\)$/, `${styleName} ${name}`);
        }
      }
    }
  });
});

describe('MarkdownEditor colours', () => {
  it('binds the theme colours on the editor root and on its preview pane', () => {
    for (const [name, value] of Object.entries(MARKDOWN_THEME_COLOR_VARIABLES)) {
      assert.equal(MARKDOWN_EDITOR_ROOT_STYLE[name], value, `root ${name}`);
      assert.equal(MARKDOWN_EDITOR_PREVIEW_STYLE[name], value, `preview pane ${name}`);
    }
  });

  it('lets the field fill show instead of the library canvas, lines in the field edge role', () => {
    assert.equal(MARKDOWN_EDITOR_ROOT_STYLE['--md-editor-background-color'], 'transparent');
    // toolbar underline, divider before the preview pane, toolbar separators: the field's own edge, never the
    // `border` hairline, which nearly vanishes on a light field fill
    assert.equal(MARKDOWN_EDITOR_ROOT_STYLE['--md-editor-box-shadow-color'], 'var(--color-field-edge)');
    for (const style of [MARKDOWN_EDITOR_ROOT_STYLE, MARKDOWN_EDITOR_PREVIEW_STYLE, MARKDOWN_PREVIEW_ROOT_STYLE]) {
      for (const [name, value] of Object.entries(style)) {
        assert.notEqual(value, 'var(--color-border)', name);
      }
    }
    assert.equal(MARKDOWN_EDITOR_PREVIEW_STYLE['background'], 'transparent');
  });

  it('keeps the editor preview text size (no inherit of the frame size)', () => {
    assert.equal(MARKDOWN_EDITOR_PREVIEW_STYLE['fontSize'], undefined);
  });
});
