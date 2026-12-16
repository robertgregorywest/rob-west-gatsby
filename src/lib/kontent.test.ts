/**
 * The fetchers against recorded Delivery API responses (`fixtures/`), served
 * through a stubbed `fetch`, so the SDK's own linked-item resolution runs too.
 * The fixtures are published content recorded from the public API, trimmed to
 * three articles that between them use every kind of embedded item.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import articles from './fixtures/articles.json';
import home from './fixtures/home.json';
import philosophy from './fixtures/philosophy.json';
import aboutMe from './fixtures/section-about_me.json';
import tagSummaries from './fixtures/tag_summaries.json';

vi.mock('astro:env/server', () => {
  return {
    KONTENT_PROJECT_ID: '00000000-0000-0000-0000-000000000000',
    KONTENT_LANGUAGE_CODENAMES: 'en-GB, cs-CZ',
    KONTENT_PREVIEW_ENABLED: undefined,
    KONTENT_PREVIEW_KEY: undefined,
  };
});

const requests: URL[] = [];
const requestHeaders: Headers[] = [];

const respond = (url: URL): unknown => {
  const type = url.searchParams.get('system.type[in]');
  const codename = url.searchParams.get('system.codename[eq]');
  if (type === 'article') return articles;
  if (type === 'home') return home;
  if (type === 'philosophy') return philosophy;
  if (type === 'section' && codename === 'about_me') return aboutMe;
  if (type === 'tag_summary') return tagSummaries;
  throw new Error(`No fixture for ${url.search}`);
};

beforeAll(() => {
  vi.stubGlobal(
    'fetch',
    (input: string | URL | Request, init?: RequestInit) => {
      const url = new URL(input instanceof Request ? input.url : input);
      requests.push(url);
      requestHeaders.push(
        new Headers(input instanceof Request ? input.headers : init?.headers)
      );
      return Promise.resolve(
        new Response(JSON.stringify(respond(url)), {
          headers: { 'Content-Type': 'application/json' },
        })
      );
    }
  );
});

afterAll(() => {
  vi.unstubAllGlobals();
});

const kontent = () => import('./kontent');

describe('getArticles', () => {
  it('lists articles newest first with their summary fields', async () => {
    const list = await (await kontent()).getArticles();
    expect(list.map((a) => a.slug)).toEqual([
      'specs-agents-and-lost-design-signals',
      'goldilocks-abstraction-for-maintainable-code',
      'lessons-from-the-2019-season',
    ]);
    const [first] = list;
    expect(first).toMatchObject({
      title: expect.any(String) as string,
      summary: expect.stringMatching(/\S/) as string,
      published: '2026-11-16T00:00:00Z',
    });
    expect(Object.keys(first ?? {}).sort()).toEqual([
      'published',
      'slug',
      'summary',
      'tags',
      'title',
    ]);
    expect(first?.tags.length).toBeGreaterThan(0);
    for (const tag of first?.tags ?? []) {
      expect(Object.keys(tag).sort()).toEqual(['codename', 'name']);
    }
  });

  it('asks for the first configured language and deep enough linked items', () => {
    const request = requests.find(
      (url) => url.searchParams.get('system.type[in]') === 'article'
    );
    expect(request?.searchParams.get('language')).toBe('en-GB');
    expect(request?.searchParams.get('depth')).toBe('2');
  });
});

describe('getArticle', () => {
  it('maps every kind of embedded item in the body', async () => {
    const { getArticle } = await kontent();
    const specs = await getArticle('specs-agents-and-lost-design-signals');
    const goldilocks = await getArticle(
      'goldilocks-abstraction-for-maintainable-code'
    );
    const blocks = [...specs.body.linkedItems, ...goldilocks.body.linkedItems];
    expect(new Set(blocks.map((b) => b.type))).toEqual(
      new Set([
        'blockquote',
        'rich_blockquote',
        'attributed_quote',
        'code_block',
      ])
    );
    for (const block of blocks) {
      switch (block.type) {
        case 'blockquote':
          expect(block.text).toMatch(/\S/);
          break;
        case 'rich_blockquote':
          expect(block.text.html).toMatch(/^<[a-z]/);
          break;
        case 'attributed_quote':
          expect(block.text).toMatch(/\S/);
          expect(block.author).toMatch(/\S/);
          break;
        case 'code_block':
          expect(block.code).toMatch(/\S/);
          expect(block.language).toMatch(/^[a-z-]+$/);
          break;
      }
    }
    // Every item the HTML embeds is resolved.
    for (const { body } of [specs, goldilocks]) {
      const embedded = [...body.html.matchAll(/data-codename="([^"]+)"/g)].map(
        ([, codename]) => codename
      );
      expect(body.linkedItems.map((b) => b.codename)).toEqual(
        expect.arrayContaining(embedded)
      );
    }
    expect(specs.metaDescription).toMatch(/\S/);
  });

  it('maps images and links to other items', async () => {
    const article = await (
      await kontent()
    ).getArticle('lessons-from-the-2019-season');
    expect(article.body.images.length).toBeGreaterThan(0);
    for (const image of article.body.images) {
      expect(article.body.html).toContain(`data-image-id="${image.imageId}"`);
      expect(image.url).toMatch(/^https:\/\//);
    }
    expect(article.body.links.length).toBeGreaterThan(0);
    for (const link of article.body.links) {
      expect(article.body.html).toContain(`data-item-id="${link.linkId}"`);
      expect(link).toMatchObject({
        type: 'article',
        urlSlug: expect.stringMatching(/\S/) as string,
      });
    }
  });

  it('rejects a slug no article has', async () => {
    await expect(
      (await kontent()).getArticle('no-such-article')
    ).rejects.toThrow('No article has the slug no-such-article');
  });
});

describe('getHome', () => {
  it('returns the introduction, featured articles and description', async () => {
    const page = await (await kontent()).getHome();
    expect(page.name).toBe('Home');
    expect(page.introduction.html).toMatch(/^<p>/);
    expect(page.featuredArticles.map((a) => a.slug)).toEqual([
      'specs-agents-and-lost-design-signals',
      'the-agentic-software-factory-is-the-wrong-metaphor',
    ]);
    expect(page.metaDescription).toMatch(/\S/);
  });
});

describe('getSection', () => {
  it('returns a section with the images in its introduction', async () => {
    const section = await (await kontent()).getSection('about_me');
    expect(section.name).toBe('About Me');
    expect(section.introduction.images).toHaveLength(2);
    expect(section.metaDescription).toMatch(/\S/);
  });
});

describe('getPhilosophy', () => {
  it('returns featured work with asset URLs', async () => {
    const page = await (await kontent()).getPhilosophy();
    expect(page.featuredWork).toHaveLength(4);
    for (const work of page.featuredWork) {
      expect(work.title).toMatch(/\S/);
      expect(work.url).toMatch(/^https:\/\/.+\.pdf$/i);
    }
  });
});

describe('getTagSummaries', () => {
  it('counts articles per topic and joins the tag summaries', async () => {
    const { getArticles, getTagSummaries } = await kontent();
    const summaries = await getTagSummaries();
    const tagged = (await getArticles()).flatMap((a) => a.tags);
    expect(summaries.map((s) => s.codename)).toEqual(
      [...new Set(tagged.map((t) => t.codename))].sort()
    );
    for (const summary of summaries) {
      expect(summary.count).toBe(
        tagged.filter((t) => t.codename === summary.codename).length
      );
      expect(summary.summary).toMatch(/\S/);
    }
  });
});

describe('memoisation', () => {
  it('fetches each thing once however often it is asked for', async () => {
    const k = await kontent();
    await Promise.all([
      k.getArticles(),
      k.getArticle('lessons-from-the-2019-season'),
      k.getHome(),
      k.getHome(),
      k.getSection('about_me'),
      k.getPhilosophy(),
      k.getTagSummaries(),
    ]);
    const searches = requests.map((url) => url.search);
    expect(searches).toHaveLength(new Set(searches).size);
  });
});

describe('freshness', () => {
  it('asks the Delivery API to wait for newly published content', async () => {
    const k = await kontent();
    await Promise.all([
      k.getArticles(),
      k.getHome(),
      k.getPhilosophy(),
      k.getSection('about_me'),
      k.getTagSummaries(),
    ]);
    expect(requestHeaders.length).toBeGreaterThan(0);
    for (const headers of requestHeaders) {
      expect(headers.get('X-KC-Wait-For-Loading-New-Content')).toBe('true');
    }
  });
});
