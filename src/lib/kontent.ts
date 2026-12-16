/**
 * The site's only route to Kontent: typed fetchers over the Delivery API that
 * return plain data (see `kontent-mapping.ts`). Each fetch runs once per build
 * and is shared, since `getStaticPaths` and several pages ask for the same
 * things.
 */
import {
  KONTENT_LANGUAGE_CODENAMES,
  KONTENT_PREVIEW_ENABLED,
  KONTENT_PREVIEW_KEY,
  KONTENT_PROJECT_ID,
} from 'astro:env/server';
import { createDeliveryClient } from '@kontent-ai/delivery-sdk';
import type { Article, TagSummary } from './articles';
import type { KontentItem, KontentSchema } from './kontent-model';
import {
  tagSummariesFor,
  toArticleDetail,
  toHome,
  toPhilosophy,
  toSection,
  type ArticleDetail,
  type Home,
  type Philosophy,
  type Section,
} from './kontent-mapping';

export type {
  ArticleDetail,
  FeaturedWork,
  Home,
  LinkedBlock,
  Philosophy,
  RichText,
  RichTextImage,
  RichTextLink,
  Section,
} from './kontent-mapping';
export type { Article, Tag, TagSummary } from './articles';

const previewEnabled = KONTENT_PREVIEW_ENABLED?.toLowerCase() === 'true';

const createClient = () => {
  if (!previewEnabled) {
    return createDeliveryClient<KontentSchema, KontentItem>({
      apiMode: 'public',
      environmentId: KONTENT_PROJECT_ID,
    });
  }
  const deliveryApiKey = KONTENT_PREVIEW_KEY;
  if (!deliveryApiKey) {
    throw new Error(
      'KONTENT_PREVIEW_ENABLED is true but KONTENT_PREVIEW_KEY is not set'
    );
  }
  return createDeliveryClient<KontentSchema, KontentItem>({
    apiMode: 'preview',
    environmentId: KONTENT_PROJECT_ID,
    deliveryApiKey,
  });
};

let client: ReturnType<typeof createClient> | undefined;
const kontent = () => (client ??= createClient());

const language = KONTENT_LANGUAGE_CODENAMES.split(',')[0]?.trim() ?? '';

// Sent with every query. Kontent's build hook fires as soon as an item is
// published, before the Delivery API's cache has the new version, so without
// this a hook-triggered build fetched, and deployed, the old content. The
// header makes the API skip its cache and wait for the newest content.
const headers = { 'X-KC-Wait-For-Loading-New-Content': true } as const;

/** Runs `load` on the first call and hands every caller that promise. */
const once = <T>(load: () => Promise<T>): (() => Promise<T>) => {
  let result: Promise<T> | undefined;
  return () => (result ??= load());
};

/** `once`, per key. */
const oncePerKey = <T>(
  load: (key: string) => Promise<T>
): ((key: string) => Promise<T>) => {
  const results = new Map<string, Promise<T>>();
  return (key) => {
    let result = results.get(key);
    if (result === undefined) {
      result = load(key);
      results.set(key, result);
    }
    return result;
  };
};

/** The only item of a singleton content type, such as `home`. */
const fetchSingle = async <TType extends 'home' | 'philosophy'>(
  type: TType
) => {
  const response = await kontent()
    .listContentItems({
      ofContentTypes: [type],
      headers,
      query: { language, limit: 1 },
    })
    .fetchPage();
  const item = response.payload.items[0];
  if (item === undefined) {
    throw new Error(`Kontent has no ${type} item`);
  }
  return item;
};

// Every article with its body, newest first. Article pages, listings and tag
// counts all come from this one fetch. Depth 2 resolves items embedded in the
// body and, for rich blockquotes, the items embedded in those.
const allArticles = once(async () => {
  const { responses } = await kontent()
    .listContentItems({
      ofContentTypes: ['article'],
      headers,
      query: {
        language,
        depth: 2,
        order: 'elements.publish_date[desc]',
      },
    })
    .fetchAllPages();
  return responses
    .flatMap((response) => response.payload.items)
    .map(toArticleDetail);
});

/** Every article, newest first, with what a listing shows. */
export const getArticles = once(async (): Promise<Article[]> =>
  (await allArticles()).map(({ title, summary, slug, published, tags }) => {
    return { title, summary, slug, published, tags };
  })
);

/** One article by its URL slug, with its body. */
export const getArticle = async (slug: string): Promise<ArticleDetail> => {
  const article = (await allArticles()).find((a) => a.slug === slug);
  if (article === undefined) {
    throw new Error(`No article has the slug ${slug}`);
  }
  return article;
};

export const getHome = once(async (): Promise<Home> =>
  toHome(await fetchSingle('home'))
);

export const getPhilosophy = once(async (): Promise<Philosophy> =>
  toPhilosophy(await fetchSingle('philosophy'))
);

/** A `section` item by codename: `about_me` or `journal`. */
export const getSection = oncePerKey(
  async (codename: string): Promise<Section> => {
    const response = await kontent()
      .listContentItems({
        ofContentTypes: ['section'],
        headers,
        filters: [
          { property: 'system.codename', operator: 'eq', value: codename },
        ],
        query: { language, limit: 1 },
      })
      .fetchPage();
    const item = response.payload.items[0];
    if (item === undefined) {
      throw new Error(`Kontent has no section ${codename}`);
    }
    return toSection(item);
  }
);

/**
 * Each topic with at least one article and a `tag_summary` item: its name,
 * summary and article count, in codename order.
 */
export const getTagSummaries = once(async (): Promise<TagSummary[]> => {
  const { responses } = await kontent()
    .listContentItems({
      ofContentTypes: ['tag_summary'],
      headers,
      query: { language },
    })
    .fetchAllPages();
  return tagSummariesFor(
    await getArticles(),
    responses.flatMap((response) => response.payload.items)
  );
});
