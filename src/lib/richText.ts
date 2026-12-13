/**
 * Kontent rich text to HTML. Kontent's own markup passes through unchanged
 * except for what only the site can resolve: images (sized, responsive
 * `<img>` in a captioned figure), links to other articles, and the content
 * items embedded in the text (quotes and code). `RichText.astro` renders it.
 */
import {
  escapeHtml,
  nodesToHTML,
  parseHTML,
  type DomHtmlNode,
  type NodeToHtmlMap,
} from '@kontent-ai/rich-text-resolver';
import hljs from '../components/CodeBlock/custom-hljs';
import { isSized, kontentImage } from './kontentImage';
import type { LinkedBlock, RichText } from './kontent';

/** Elements with no closing tag, which the default serializer would add. */
const VOID_ELEMENTS = new Set(['br', 'hr', 'img', 'wbr']);

const attributesOf = (node: DomHtmlNode<unknown>) =>
  Object.entries(node.attributes)
    .flatMap(([name, value]) =>
      value === undefined ? [] : [` ${name}="${escapeHtml(value)}"`]
    )
    .join('');

const renderCode = (code: string, language: string) => {
  const { value } = hljs.highlight(code, { language });
  return `<pre><code class="${escapeHtml(language)} hljs">${value}</code></pre>`;
};

const renderAttributedQuote = (text: string, author: string) =>
  '<figure class="attributed-quote">' +
  `<blockquote class="attributed-quote__text">${escapeHtml(text)}</blockquote>` +
  (author
    ? `<figcaption class="attributed-quote__author">${escapeHtml(author)}</figcaption>`
    : '') +
  '</figure>';

const renderLinkedBlock = (block: LinkedBlock): string => {
  switch (block.type) {
    case 'blockquote':
      return `<blockquote>${escapeHtml(block.text)}</blockquote>`;
    case 'rich_blockquote':
      // Authored in Kontent, so trusted; resolved like any other rich text.
      return `<blockquote>${renderRichText(block.text)}</blockquote>`;
    case 'attributed_quote':
      return renderAttributedQuote(block.text, block.author);
    case 'code_block':
      return renderCode(block.code, block.language);
  }
};

const transformers = (richText: RichText): NodeToHtmlMap => {
  return {
    // An inline image: <figure data-image-id><img></figure>. Images without
    // dimensions are left out, since they can't reserve their space.
    figure: (node, children) => {
      const id = node.attributes['data-image-id'];
      if (id === undefined) {
        return `<figure${attributesOf(node)}>${children}</figure>`;
      }
      const image = richText.images.find((i) => i.imageId === id);
      if (image === undefined || !isSized(image)) return '';
      const caption = image.description
        ? `<figcaption>${escapeHtml(image.description)}</figcaption>`
        : '';
      return `<figure>${kontentImage(image)}${caption}</figure>`;
    },
    // A link to another content item, by ID: <a data-item-id href="">.
    a: (node, children) => {
      const id = node.attributes['data-item-id'];
      if (id === undefined) {
        return `<a${attributesOf(node)}>${children}</a>`;
      }
      const link = richText.links.find((l) => l.linkId === id);
      // Unpublished or deleted: keep the text, drop the link.
      if (link === undefined) return children;
      return `<a href="/articles/${encodeURIComponent(link.urlSlug)}/">${children}</a>`;
    },
    // An embedded content item: <object type="application/kenticocloud"
    // data-codename>.
    object: (node, children) => {
      if (node.attributes.type !== 'application/kenticocloud') {
        return `<object${attributesOf(node)}>${children}</object>`;
      }
      const codename = node.attributes['data-codename'];
      const block = richText.linkedItems.find((b) => b.codename === codename);
      // Unpublished, or deeper than the fetch resolves.
      return block === undefined ? '' : renderLinkedBlock(block);
    },
    '*': (node, children) =>
      VOID_ELEMENTS.has(node.tagName)
        ? `<${node.tagName}${attributesOf(node)}>`
        : `<${node.tagName}${attributesOf(node)}>${children}</${node.tagName}>`,
  };
};

/** The HTML for a Kontent rich text element. */
export const renderRichText = (richText: RichText): string =>
  nodesToHTML(parseHTML(richText.html), transformers(richText));
