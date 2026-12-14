/**
 * Maps Delivery API items onto the plain data pages use. Pure, so the unit
 * tests feed it recorded responses. `kontent.ts` does the fetching.
 */
import { isContentItemOfType, type Elements } from '@kontent-ai/delivery-sdk';
import { countByTag, toTagSummaries, type Article } from './articles';
import type {
  ArticleItem,
  BodyItem,
  DocumentItem,
  HomeItem,
  PhilosophyItem,
  SectionItem,
  TagSummaryItem,
} from './kontent-model';

export type RichTextImage = {
  imageId: string;
  url: string;
  width: number | null;
  height: number | null;
  description: string | null;
};

export type RichTextLink = {
  linkId: string;
  codename: string;
  type: string;
  urlSlug: string;
};

/** A content item embedded in rich text, such as a quote in an article. */
export type LinkedBlock =
  | { type: 'blockquote'; codename: string; text: string }
  | { type: 'rich_blockquote'; codename: string; text: RichText }
  | {
      type: 'attributed_quote';
      codename: string;
      text: string;
      author: string;
    }
  | { type: 'code_block'; codename: string; code: string; language: string };

/**
 * A rich text element: its HTML, with the images, links to other items and
 * embedded items it references by ID or codename. `richText.ts` renders it.
 */
export type RichText = {
  html: string;
  images: RichTextImage[];
  links: RichTextLink[];
  linkedItems: LinkedBlock[];
};

export type ArticleDetail = Article & {
  metaDescription: string;
  body: RichText;
};

export type Home = {
  name: string;
  introduction: RichText;
  featuredArticles: Article[];
  /** A line or two about Rob for the end of each article; may be empty. */
  authorBio: string;
  metaDescription: string;
};

export type Section = {
  name: string;
  introduction: RichText;
  metaDescription: string;
};

export type FeaturedWork = {
  codename: string;
  title: string;
  summary: string;
  url: string;
};

export type Philosophy = {
  name: string;
  introduction: RichText;
  metaDescription: string;
  featuredWork: FeaturedWork[];
};

export const toLinkedBlock = (item: BodyItem): LinkedBlock => {
  const { codename, type } = item.system;
  if (isContentItemOfType(item, 'blockquote')) {
    return { type: 'blockquote', codename, text: item.elements.text.value };
  }
  if (isContentItemOfType(item, 'rich_blockquote')) {
    return {
      type: 'rich_blockquote',
      codename,
      text: toRichText(item.elements.text),
    };
  }
  if (isContentItemOfType(item, 'attributed_quote')) {
    return {
      type: 'attributed_quote',
      codename,
      text: item.elements.text.value,
      author: item.elements.author.value,
    };
  }
  if (isContentItemOfType(item, 'code_block')) {
    return {
      type: 'code_block',
      codename,
      code: item.elements.code.value,
      language: item.elements.language.value,
    };
  }
  // Rich text can hold any content type; the site renders only these.
  throw new Error(`Unsupported item ${codename} (${type}) in rich text`);
};

export const toRichText = (element: Elements.RichText<BodyItem>): RichText => {
  return {
    html: element.value,
    images: Object.values(element.images).map((image) => {
      return {
        imageId: image.image_id,
        url: image.url,
        width: image.width,
        height: image.height,
        description: image.description,
      };
    }),
    links: Object.entries(element.links).map(([linkId, link]) => {
      return {
        linkId,
        codename: link.codename,
        type: link.type,
        urlSlug: link.url_slug,
      };
    }),
    linkedItems: element.items.map(toLinkedBlock),
  };
};

/** Only the elements a listing needs, so it also fits a narrowed response. */
type ArticleSummaryItem = {
  readonly elements: Pick<
    ArticleItem['elements'],
    'title' | 'summary' | 'article_url_slug' | 'publish_date' | 'article_topics'
  >;
};

export const toArticle = ({ elements }: ArticleSummaryItem): Article => {
  return {
    title: elements.title.value,
    summary: elements.summary.value,
    slug: elements.article_url_slug.value,
    published: elements.publish_date.value ?? '',
    tags: elements.article_topics.value.map(({ codename, name }) => {
      return { codename, name };
    }),
  };
};

export const toArticleDetail = (item: ArticleItem): ArticleDetail => {
  return {
    ...toArticle(item),
    metaDescription: item.elements.meta_data__description.value,
    body: toRichText(item.elements.body),
  };
};

export const toHome = (item: HomeItem): Home => {
  return {
    name: item.system.name,
    introduction: toRichText(item.elements.introduction),
    featuredArticles: item.elements.featured_articles.items.map(toArticle),
    authorBio: item.elements.author_bio.value.trim(),
    metaDescription: item.elements.meta_data__description.value,
  };
};

export const toSection = (item: SectionItem): Section => {
  return {
    name: item.system.name,
    introduction: toRichText(item.elements.introduction),
    metaDescription: item.elements.meta_data__description.value,
  };
};

export const toFeaturedWork = (item: DocumentItem): FeaturedWork => {
  // The model requires exactly one asset.
  const asset = item.elements.asset.value[0];
  if (asset === undefined) {
    throw new Error(`Document ${item.system.codename} has no asset`);
  }
  return {
    codename: item.system.codename,
    title: item.elements.title.value,
    summary: item.elements.summary.value,
    url: asset.url,
  };
};

export const toPhilosophy = (item: PhilosophyItem): Philosophy => {
  return {
    name: item.system.name,
    introduction: toRichText(item.elements.introduction),
    metaDescription: item.elements.meta_data__description.value,
    featuredWork: item.elements.featured_work.items.map(toFeaturedWork),
  };
};

/** Article counts per topic, joined with each topic's `tag_summary` item. */
export const tagSummariesFor = (
  articles: readonly Article[],
  summaryItems: readonly TagSummaryItem[]
) =>
  toTagSummaries(
    countByTag(articles),
    summaryItems.map((item) => {
      return {
        codename: item.system.codename,
        name: item.system.name,
        summary: item.elements.summary.value,
      };
    })
  );
