import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';

import {
  extendMarkdownSanitizeSchema,
  isOutsideMarkdownLink,
  MARKDOWN_IMAGE_PLACEHOLDER_CLASS,
  type MarkdownSanitizeSchema,
  rehypeOtherOriginLinks,
  rehypeOutsideLinks,
  rehypePicturesWithoutSource,
  describePictureWithoutSource,
  MARKDOWN_IMAGE_PLACEHOLDER_FALLBACK,
  remarkLineBreaks,
  remarkUntrustedContent,
  restrictMarkdownSanitizeSchema,
  untrustedMarkdownUrl,
} from './markdownPipeline.ts';

describe('extendMarkdownSanitizeSchema', () => {
  it('adds img and its attributes, keeps the base unchanged', () => {
    const base = { tagNames: ['p', 'a'], attributes: { a: ['href'], img: ['src'] }, strip: ['script'] };
    const schema = extendMarkdownSanitizeSchema(base);
    assert.deepEqual(schema.tagNames, ['p', 'a', 'img']);
    assert.deepEqual(schema.attributes?.img, ['src', 'src', 'alt', 'title', 'width', 'height', 'style']);
    assert.deepEqual(schema.attributes?.a, ['href']);
    assert.deepEqual(schema.strip, ['script']);
    assert.deepEqual(base.tagNames, ['p', 'a']);
    assert.deepEqual(base.attributes.img, ['src']);
  });

  it('works on an empty base and never adds img twice', () => {
    assert.deepEqual(extendMarkdownSanitizeSchema<MarkdownSanitizeSchema>({}).tagNames, ['img']);
    assert.deepEqual(extendMarkdownSanitizeSchema({ tagNames: ['img'] }).tagNames, ['img']);
  });
});

describe('remarkLineBreaks', () => {
  it('turns a single newline in text into a break, recursively', () => {
    const tree = {
      type: 'root',
      children: [
        { type: 'paragraph', children: [{ type: 'text', value: 'one\ntwo' }, { type: 'emphasis', children: [{ type: 'text', value: 'a\r\nb' }] }] },
        { type: 'code', value: 'x\ny' },
      ],
    };
    remarkLineBreaks()(tree);
    assert.deepEqual(tree.children[0], {
      type: 'paragraph',
      children: [
        { type: 'text', value: 'one' },
        { type: 'break' },
        { type: 'text', value: 'two' },
        { type: 'emphasis', children: [{ type: 'text', value: 'a' }, { type: 'break' }, { type: 'text', value: 'b' }] },
      ],
    });
    assert.deepEqual(tree.children[1], { type: 'code', value: 'x\ny' });
  });

  it('leaves text without a newline as is', () => {
    const text = { type: 'text', value: 'plain' };
    const tree = { type: 'root', children: [{ type: 'paragraph', children: [text] }] };
    remarkLineBreaks()(tree);
    assert.equal(tree.children[0].children[0], text);
  });
});

describe('markdown of unknown origin', () => {
  it('keeps raw HTML as text and turns pictures into their description', () => {
    const tree = {
      type: 'root',
      children: [
        { type: 'html', value: '<script>alert(1)</script>' },
        {
          type: 'paragraph',
          children: [
            { type: 'image', url: 'https://tracker.example/p.png', alt: 'Chart' },
            { type: 'imageReference', identifier: 'logo', alt: '' },
            { type: 'html', value: '<img src=x onerror=alert(1)>' },
            { type: 'link', url: 'https://example.org', children: [{ type: 'image', url: 'https://tracker.example/q.png', alt: 'Badge' }] },
          ],
        },
      ],
    };
    remarkUntrustedContent()(tree);
    assert.deepEqual(tree.children[0], { type: 'text', value: '<script>alert(1)</script>' });
    assert.deepEqual(tree.children[1], {
      type: 'paragraph',
      children: [
        { type: 'text', value: '[image: Chart]' },
        { type: 'text', value: '[image]' },
        { type: 'text', value: '<img src=x onerror=alert(1)>' },
        { type: 'link', url: 'https://example.org', children: [{ type: 'text', value: '[image: Badge]' }] },
      ],
    });
  });

  it('drops every element that loads a resource from the schema', () => {
    const base = { tagNames: ['p', 'a', 'img', 'picture', 'source'], attributes: { a: ['href'], img: ['src'] }, strip: ['script'] };
    const schema = restrictMarkdownSanitizeSchema(base);
    assert.deepEqual(schema.tagNames, ['p', 'a']);
    assert.deepEqual(schema.attributes, { a: ['href'] });
    assert.deepEqual(schema.strip, ['script']);
    assert.deepEqual(base.tagNames, ['p', 'a', 'img', 'picture', 'source']);
  });

  it('keeps web, mail and anchor links only', () => {
    assert.equal(untrustedMarkdownUrl('https://example.org/a?b=1'), 'https://example.org/a?b=1');
    assert.equal(untrustedMarkdownUrl(' HTTP://example.org '), 'HTTP://example.org');
    assert.equal(untrustedMarkdownUrl('mailto:a@example.org'), 'mailto:a@example.org');
    assert.equal(untrustedMarkdownUrl('#chapter-2'), '#chapter-2');
    assert.equal(untrustedMarkdownUrl('javascript:alert(1)'), '');
    assert.equal(untrustedMarkdownUrl('data:text/html,<script>1</script>'), '');
    assert.equal(untrustedMarkdownUrl('//evil.example/x'), '');
    assert.equal(untrustedMarkdownUrl('../secret.md'), '');
  });

  it('opens links that leave the text outside, without an opener', () => {
    const tree = {
      type: 'root',
      children: [
        { type: 'element', tagName: 'a', properties: { href: 'https://example.org' }, children: [] },
        { type: 'element', tagName: 'p', properties: {}, children: [{ type: 'element', tagName: 'a', properties: { href: '#top' }, children: [] }] },
        { type: 'element', tagName: 'a', properties: {}, children: [] },
      ],
    };
    rehypeOutsideLinks()(tree);
    // a link whose target was refused leads nowhere and opens nothing
    assert.deepEqual(tree.children[2].properties, {});
    assert.deepEqual(tree.children[0].properties, { href: 'https://example.org', target: '_blank', rel: ['noopener', 'noreferrer', 'nofollow'] });
    assert.deepEqual(tree.children[1].children?.[0]?.properties, { href: '#top' });
  });
});

const element = (tagName: string, properties: Record<string, unknown>, children: unknown[] = []) => ({
  type: 'element',
  tagName,
  properties,
  children,
});

describe('rehypePicturesWithoutSource', () => {
  it('turns a picture whose address the sanitiser dropped into its description, never a broken image', () => {
    const schema = extendMarkdownSanitizeSchema(defaultSchema as MarkdownSanitizeSchema);
    const tree = {
      type: 'root',
      children: [element('p', {}, [element('img', { src: 'intern:posts/X', alt: 'Picture without source' })])],
    };
    // biome-ignore lint/suspicious/noExplicitAny: the sanitiser's own tree type
    const sanitized = (rehypeSanitize(schema as any) as unknown as (tree: unknown) => any)(tree);
    rehypePicturesWithoutSource()(sanitized);
    const paragraph = sanitized.children[0];
    assert.equal(paragraph.children.length, 1);
    assert.equal(paragraph.children[0].tagName, 'span');
    assert.deepEqual(paragraph.children[0].properties.className, MARKDOWN_IMAGE_PLACEHOLDER_CLASS.split(' '));
    assert.deepEqual(paragraph.children[0].children, [{ type: 'text', value: 'Picture without source' }]);
  });

  it('keeps pictures with an address, gives one without address and description a fallback, works at any depth', () => {
    const tree = {
      type: 'root',
      children: [
        element('img', { src: 'https://example.com/a.png', alt: 'kept' }),
        element('blockquote', {}, [element('p', {}, [element('img', { alt: '  ' }), element('img', { src: ' ', alt: 'deep' })])]),
      ],
    };
    rehypePicturesWithoutSource()(tree);
    assert.equal(tree.children[0]?.tagName, 'img');
    const paragraph = (tree.children[1] as { children: { children: { tagName: string }[] }[] }).children[0];
    assert.deepEqual(
      paragraph?.children.map(child => child.tagName),
      ['span', 'span']
    );
  });

  it('describes a picture by its description, else its title, else the fallback word in brackets', () => {
    assert.equal(describePictureWithoutSource({ properties: { alt: ' Logo ', title: 'Text' } }), 'Logo');
    assert.equal(describePictureWithoutSource({ properties: { alt: '', title: ' Text ' } }), 'Text');
    assert.equal(describePictureWithoutSource({ properties: {} }), `[${MARKDOWN_IMAGE_PLACEHOLDER_FALLBACK}]`);
    assert.equal(describePictureWithoutSource({ properties: {} }, 'Bild'), '[Bild]');
    assert.equal(describePictureWithoutSource({ properties: {} }, '  '), '');
  });

  it('shows the title of a picture without description and the given fallback word (a title-only picture stays visible)', () => {
    const schema = extendMarkdownSanitizeSchema(defaultSchema as MarkdownSanitizeSchema);
    const tree = {
      type: 'root',
      children: [element('p', {}, [element('img', { src: 'medium:x', alt: '', title: 'Text' }), element('img', { src: 'medium:y' })])],
    };
    // biome-ignore lint/suspicious/noExplicitAny: the sanitiser's own tree type
    const sanitized = (rehypeSanitize(schema as any) as unknown as (tree: unknown) => any)(tree);
    rehypePicturesWithoutSource('Bild')(sanitized);
    const texts = sanitized.children[0].children.map((child: { children: { value: string }[] }) => child.children[0]?.value);
    assert.deepEqual(texts, ['Text', '[Bild]']);
  });
});

describe('rehypeOtherOriginLinks', () => {
  it('tells links to another origin from the page own ones', () => {
    assert.equal(isOutsideMarkdownLink('https://www.example.org/x', 'https://admin.example.com'), true);
    assert.equal(isOutsideMarkdownLink('https://admin.example.com/posts/1', 'https://admin.example.com'), false);
    assert.equal(isOutsideMarkdownLink('/posts/1', 'https://admin.example.com'), false);
    assert.equal(isOutsideMarkdownLink('#section', 'https://admin.example.com'), false);
    assert.equal(isOutsideMarkdownLink('mailto:team@example.com', 'https://admin.example.com'), false);
    assert.equal(isOutsideMarkdownLink('HTTP://www.example.org', null), true);
  });

  it('counts protocol-relative links and their backslash spellings as the host they name', () => {
    const page = 'https://admin.example.com';
    assert.equal(isOutsideMarkdownLink('//www.example.org/x', page), true);
    assert.equal(isOutsideMarkdownLink('/\\www.example.org', page), true);
    assert.equal(isOutsideMarkdownLink('\\\\www.example.org', page), true);
    assert.equal(isOutsideMarkdownLink('//admin.example.com/posts/1', page), false);
    assert.equal(isOutsideMarkdownLink('//www.example.org/x', null), true);
    assert.equal(isOutsideMarkdownLink('/posts/1', null), false);
    assert.equal(isOutsideMarkdownLink('?page=2', page), false);
    assert.equal(isOutsideMarkdownLink('', page), false);
    assert.equal(isOutsideMarkdownLink('tel:+49301234', page), false);
  });

  it('marks a protocol-relative link to another origin for a new tab', () => {
    const tree = { type: 'root', children: [element('a', { href: '//www.example.org/x' })] };
    rehypeOtherOriginLinks('https://admin.example.com')(tree);
    assert.equal((tree.children[0]?.properties as Record<string, unknown>).target, '_blank');
  });

  it('opens a link to another origin in a new tab without opener and referrer, leaves the others', () => {
    const tree = {
      type: 'root',
      children: [
        element('p', {}, [
          element('a', { href: 'https://www.example.org' }),
          element('a', { href: 'https://admin.example.com/a' }),
          element('a', { href: '/relative' }),
        ]),
      ],
    };
    rehypeOtherOriginLinks('https://admin.example.com')(tree);
    const links = (tree.children[0] as { children: { properties: Record<string, unknown> }[] }).children;
    assert.deepEqual(links[0]?.properties, { href: 'https://www.example.org', target: '_blank', rel: ['noopener', 'noreferrer'] });
    assert.deepEqual(links[1]?.properties, { href: 'https://admin.example.com/a' });
    assert.deepEqual(links[2]?.properties, { href: '/relative' });
  });
});
