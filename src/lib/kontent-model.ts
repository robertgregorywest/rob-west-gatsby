/**
 * The Kontent content model, as types for the Delivery SDK. Hand-written from
 * the content types the site uses and checked against the project's model.
 * Update this when the model changes in Kontent.
 *
 * `KontentSchema` lists codenames, so the SDK checks queries and filters at
 * compile time. The item types describe what the Delivery API returns for each
 * content type. Pages don't use these: they get plain data from `kontent.ts`.
 */
import type {
  ContentItemOf,
  DeliveryClientSchema,
  Elements,
} from '@kontent-ai/delivery-sdk';

type TopicCodename =
  | 'cycling'
  | 'work_culture'
  | 'kontent'
  | '_net'
  | 'patterns_and_practices'
  | 'javascript'
  | 'devops'
  | 'coaching'
  | 'engineering_leadership'
  | 'ai';

type MetaData = {
  readonly meta_data__description: { readonly type: 'text' };
  readonly meta_data__keywords: { readonly type: 'text' };
};

export type KontentSchema = DeliveryClientSchema<{
  // The language comes from KONTENT_LANGUAGE_CODENAMES, so any codename.
  readonly languageCodenames: readonly string[];
  readonly collectionCodenames: readonly ['default'];
  readonly workflows: {
    readonly default: readonly ['draft', 'published', 'scheduled', 'archived'];
  };
  readonly taxonomies: {
    readonly article_topics: readonly TopicCodename[];
  };
  readonly contentTypes: {
    readonly article: {
      readonly title: { readonly type: 'text' };
      readonly publish_date: { readonly type: 'date_time' };
      readonly body: {
        readonly type: 'rich_text';
        readonly allowedContentTypes: readonly BodyItemType[];
      };
      readonly article_url_slug: { readonly type: 'url_slug' };
      readonly summary: { readonly type: 'text' };
      readonly article_topics: {
        readonly type: 'taxonomy';
        readonly taxonomyGroup: 'article_topics';
      };
    } & MetaData;
    readonly home: {
      readonly introduction: { readonly type: 'rich_text' };
      readonly featured_articles: {
        readonly type: 'modular_content';
        readonly allowedContentTypes: readonly ['article'];
      };
      readonly author_bio: { readonly type: 'text' };
    } & MetaData;
    readonly section: {
      readonly introduction: { readonly type: 'rich_text' };
    } & MetaData;
    readonly philosophy: {
      readonly introduction: { readonly type: 'rich_text' };
      readonly featured_work: {
        readonly type: 'modular_content';
        readonly allowedContentTypes: readonly ['document'];
      };
    } & MetaData;
    readonly document: {
      readonly title: { readonly type: 'text' };
      readonly summary: { readonly type: 'text' };
      readonly asset: { readonly type: 'asset' };
    };
    readonly tag_summary: {
      readonly summary: { readonly type: 'text' };
    };
    readonly blockquote: {
      readonly text: { readonly type: 'text' };
    };
    readonly rich_blockquote: {
      readonly text: { readonly type: 'rich_text' };
    };
    readonly attributed_quote: {
      readonly text: { readonly type: 'text' };
      readonly author: { readonly type: 'text' };
    };
    readonly code_block: {
      readonly code: { readonly type: 'text' };
      readonly language: { readonly type: 'text' };
    };
  };
}>;

type BodyItemType =
  'blockquote' | 'rich_blockquote' | 'attributed_quote' | 'code_block';

type MetaDataElements = {
  readonly meta_data__description: Elements.Text;
  readonly meta_data__keywords: Elements.Text;
};

export type BlockquoteItem = ContentItemOf<
  KontentSchema,
  'blockquote',
  { readonly text: Elements.Text }
>;

export type RichBlockquoteItem = ContentItemOf<
  KontentSchema,
  'rich_blockquote',
  { readonly text: Elements.RichText<BodyItem> }
>;

export type AttributedQuoteItem = ContentItemOf<
  KontentSchema,
  'attributed_quote',
  { readonly text: Elements.Text; readonly author: Elements.Text }
>;

export type CodeBlockItem = ContentItemOf<
  KontentSchema,
  'code_block',
  { readonly code: Elements.Text; readonly language: Elements.Text }
>;

export type BodyItem =
  BlockquoteItem | RichBlockquoteItem | AttributedQuoteItem | CodeBlockItem;

export type ArticleItem = ContentItemOf<
  KontentSchema,
  'article',
  {
    readonly title: Elements.Text;
    readonly publish_date: Elements.DateTime;
    readonly body: Elements.RichText<BodyItem>;
    readonly article_url_slug: Elements.UrlSlug;
    readonly summary: Elements.Text;
    readonly article_topics: Elements.Taxonomy<TopicCodename, 'article_topics'>;
  } & MetaDataElements
>;

export type HomeItem = ContentItemOf<
  KontentSchema,
  'home',
  {
    readonly introduction: Elements.RichText<BodyItem>;
    readonly featured_articles: Elements.LinkedItems<ArticleItem>;
    readonly author_bio: Elements.Text;
  } & MetaDataElements
>;

export type SectionItem = ContentItemOf<
  KontentSchema,
  'section',
  { readonly introduction: Elements.RichText<BodyItem> } & MetaDataElements
>;

export type DocumentItem = ContentItemOf<
  KontentSchema,
  'document',
  {
    readonly title: Elements.Text;
    readonly summary: Elements.Text;
    readonly asset: Elements.Asset;
  }
>;

export type PhilosophyItem = ContentItemOf<
  KontentSchema,
  'philosophy',
  {
    readonly introduction: Elements.RichText<BodyItem>;
    readonly featured_work: Elements.LinkedItems<DocumentItem>;
  } & MetaDataElements
>;

export type TagSummaryItem = ContentItemOf<
  KontentSchema,
  'tag_summary',
  { readonly summary: Elements.Text }
>;

export type KontentItem =
  | ArticleItem
  | HomeItem
  | SectionItem
  | PhilosophyItem
  | DocumentItem
  | TagSummaryItem
  | BodyItem;
