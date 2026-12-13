import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import articles from './fixtures/articles.json';
import type { LinkedBlock, RichText, RichTextImage } from './kontent';
import { renderRichText } from './richText';

vi.mock('astro:env/server', () => {
  return {
    KONTENT_PROJECT_ID: '00000000-0000-0000-0000-000000000000',
    KONTENT_LANGUAGE_CODENAMES: 'en-GB',
    KONTENT_PREVIEW_ENABLED: undefined,
    KONTENT_PREVIEW_KEY: undefined,
  };
});

const richText = (html: string, rest: Partial<RichText> = {}): RichText => {
  return { html, images: [], links: [], linkedItems: [], ...rest };
};

const embeddedMarkup = (codename: string) =>
  `<object type="application/kenticocloud" data-type="item" data-rel="component" data-codename="${codename}"></object>`;

const embedded = (block: LinkedBlock) =>
  renderRichText(
    richText(`<p>Before</p>${embeddedMarkup(block.codename)}`, {
      linkedItems: [block],
    })
  );

const image: RichTextImage = {
  imageId: 'img-1',
  url: 'https://assets.example.com/a.png',
  width: 800,
  height: 600,
  description: 'A picture',
};

const withImage = (img: RichTextImage) =>
  renderRichText(
    richText(
      `<figure data-asset-id="asset-1" data-image-id="img-1"><img src="${img.url}" data-asset-id="asset-1" data-image-id="img-1" alt=""></figure>`,
      { images: [img] }
    )
  );

describe('renderRichText', () => {
  it('renders an empty element as nothing', () => {
    expect(renderRichText(richText('<p><br></p>'))).toBe('<p><br></p>');
    expect(renderRichText(richText(''))).toBe('');
  });

  it('passes Kontent markup through', () => {
    const html =
      '<h2 id="intro">Intro</h2><p>Hello <strong>bold</strong> &amp; <em>em</em></p><ul><li>One</li></ul>';
    expect(renderRichText(richText(html))).toBe(html);
  });

  it('keeps external links as they are', () => {
    const html =
      '<p><a href="https://example.com/?a=1&amp;b=2" target="_blank" rel="noopener noreferrer">out</a></p>';
    expect(renderRichText(richText(html))).toBe(html);
  });

  it('writes void elements without a closing tag', () => {
    expect(renderRichText(richText('<p>a<br>b</p>'))).toBe('<p>a<br>b</p>');
  });

  describe('embedded items', () => {
    it('renders a plain quote as escaped text', () => {
      expect(
        embedded({
          type: 'blockquote',
          codename: 'q',
          text: 'a <b>plain</b> quote',
        })
      ).toBe(
        '<p>Before</p><blockquote>a &lt;b&gt;plain&lt;/b&gt; quote</blockquote>'
      );
    });

    it('renders a rich quote as resolved HTML', () => {
      expect(
        embedded({
          type: 'rich_blockquote',
          codename: 'rq',
          text: richText(
            '<p>a <b>rich</b> quote by <a data-item-id="l1" href="">him</a></p>',
            {
              links: [
                {
                  linkId: 'l1',
                  codename: 'x',
                  type: 'article',
                  urlSlug: 'x',
                },
              ],
            }
          ),
        })
      ).toContain(
        '<blockquote><p>a <b>rich</b> quote by <a href="/articles/x/">him</a></p></blockquote>'
      );
    });

    it('renders an attributed quote with its author below', () => {
      expect(
        embedded({
          type: 'attributed_quote',
          codename: 'aq',
          text: 'Plan to throw <one> away',
          author: 'Fred Brooks',
        })
      ).toContain(
        '<figure class="attributed-quote">' +
          '<blockquote class="attributed-quote__text">Plan to throw &lt;one&gt; away</blockquote>' +
          '<figcaption class="attributed-quote__author">Fred Brooks</figcaption>' +
          '</figure>'
      );
    });

    it('leaves out the caption when an attributed quote has no author', () => {
      expect(
        embedded({
          type: 'attributed_quote',
          codename: 'aq',
          text: 'Anon',
          author: '',
        })
      ).not.toContain('figcaption');
    });

    it('renders a code block highlighted', () => {
      const html = embedded({
        type: 'code_block',
        codename: 'c',
        language: 'javascript',
        code: 'const a = "<b>";',
      });
      expect(html).toContain('<pre><code class="javascript hljs">');
      expect(html).toContain('<span class="hljs-keyword">const</span>');
      expect(html).toContain('&lt;b&gt;');
    });

    it('highlights Razor views', () => {
      expect(
        embedded({
          type: 'code_block',
          codename: 'c',
          language: 'cshtml-razor',
          code: '@model Foo\n<p>@Model.Name</p>',
        })
      ).toContain('<code class="cshtml-razor hljs"><span class="hljs-');
    });

    it('drops an item the response did not include', () => {
      expect(renderRichText(richText(embeddedMarkup('missing')))).toBe('');
    });
  });

  describe('links to articles', () => {
    const links = [
      { linkId: 'l1', codename: 'other', type: 'article', urlSlug: 'other' },
    ];

    it('point to the article, keeping the link text', () => {
      expect(
        renderRichText(
          richText(
            '<p>See <a data-item-id="l1" href=""><strong>the</strong> other</a>.</p>',
            { links }
          )
        )
      ).toBe(
        '<p>See <a href="/articles/other/"><strong>the</strong> other</a>.</p>'
      );
    });

    it('become plain text when the item is missing', () => {
      expect(
        renderRichText(
          richText('<p><a data-item-id="gone" href="">gone</a></p>', { links })
        )
      ).toBe('<p>gone</p>');
    });
  });

  describe('images', () => {
    it('render in a figure with the description as alt text and caption', () => {
      const html = withImage(image);
      expect(html).toMatch(
        /^<figure><img class="kontent-image" [^>]*><figcaption>A picture<\/figcaption><\/figure>$/
      );
      expect(html).toContain(' alt="A picture"');
      expect(html).toContain(' width="800" height="600"');
    });

    it('have no caption and empty alt text without a description', () => {
      const html = withImage({ ...image, description: null });
      expect(html).not.toContain('figcaption');
      expect(html).toContain(' alt=""');
    });

    it('are skipped without a width or height', () => {
      expect(withImage({ ...image, width: null })).toBe('');
      expect(withImage({ ...image, height: null })).toBe('');
    });

    it('are skipped when the response has no data for them', () => {
      expect(withImage({ ...image, imageId: 'other' })).toBe('');
    });
  });
});

// Every recorded article body, through the real Delivery SDK.
describe('renderRichText on recorded articles', () => {
  beforeAll(() => {
    vi.stubGlobal('fetch', () =>
      Promise.resolve(
        new Response(JSON.stringify(articles), {
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  const bodies = async () => {
    const { getArticles, getArticle } = await import('./kontent');
    return Promise.all(
      (await getArticles()).map(async ({ slug }) =>
        renderRichText((await getArticle(slug)).body)
      )
    );
  };

  it('resolves every embedded item, link and image', async () => {
    const html = (await bodies()).join('');
    expect(html).not.toContain('<object');
    expect(html).not.toContain('data-item-id');
    expect(html).not.toContain('data-image-id');
    expect(html).toContain('<a href="/articles/');
    expect(html.match(/<img class="kontent-image"/g)).toHaveLength(3);
    expect(html).toContain('<code class="csharp hljs">');
    expect(html).toContain('<code class="yaml hljs">');
    expect(html).toContain('<figure class="attributed-quote">');
  });
});
