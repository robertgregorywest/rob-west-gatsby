/**
 * `<img>` markup for an image from Kontent's asset CDN, which resizes on
 * request (`?w=`). Width and height come from Kontent's metadata, so the
 * browser reserves the space before the image loads. Pages show it through
 * `RichText.astro`, which also fades it in.
 */
import { escapeHtml } from '@kontent-ai/rich-text-resolver';
import type { RichTextImage } from './kontent';

/** The content column is never wider than this (`.layout` in layout.css). */
export const COLUMN_WIDTH = 980;

/** Widths offered in `srcset`, up to 2x the column. */
const CANDIDATE_WIDTHS = [480, 800, COLUMN_WIDTH, 1280, 1600, 2 * COLUMN_WIDTH];

/** An image with the dimensions it needs to reserve its space. */
export type SizedImage = RichTextImage & { width: number; height: number };

export const isSized = (image: RichTextImage): image is SizedImage =>
  image.width !== null && image.height !== null;

/** The image's URL resized to `width`, in the best format the browser takes. */
export const resizedUrl = (url: string, width: number) =>
  `${url}${url.includes('?') ? '&' : '?'}w=${width}&auto=format`;

/**
 * The widths to offer: every candidate narrower than the source, then the
 * source itself (capped at 2x the column). Never upscaled.
 */
export const srcsetWidths = (sourceWidth: number) => {
  const largest = Math.min(sourceWidth, 2 * COLUMN_WIDTH);
  return [...CANDIDATE_WIDTHS.filter((w) => w < largest), largest];
};

/**
 * The `<img>` for `image`. It's never shown wider than its source or the
 * content column; below that it fills the viewport width.
 */
export const kontentImage = (image: SizedImage): string => {
  const displayWidth = Math.min(image.width, COLUMN_WIDTH);
  const srcset = srcsetWidths(image.width)
    .map((w) => `${resizedUrl(image.url, w)} ${w}w`)
    .join(', ');
  const attributes: Record<string, string> = {
    class: 'kontent-image',
    src: resizedUrl(image.url, displayWidth),
    srcset,
    sizes: `(min-width: ${displayWidth}px) ${displayWidth}px, 100vw`,
    width: String(image.width),
    height: String(image.height),
    alt: image.description ?? '',
    loading: 'lazy',
    decoding: 'async',
  };
  const formatted = Object.entries(attributes)
    .map(([name, value]) => `${name}="${escapeHtml(value)}"`)
    .join(' ');
  return `<img ${formatted}>`;
};
