import { describe, expect, it } from 'vitest';
import {
  isSized,
  kontentImage,
  resizedUrl,
  srcsetWidths,
  type SizedImage,
} from './kontentImage';

const image: SizedImage = {
  imageId: 'id-1',
  url: 'https://assets.example.com/a.png',
  width: 4000,
  height: 2667,
  description: 'A picture',
};

const attribute = (html: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(html)?.[1];

describe('isSized', () => {
  it('needs both a width and a height', () => {
    expect(isSized(image)).toBe(true);
    expect(isSized({ ...image, width: null })).toBe(false);
    expect(isSized({ ...image, height: null })).toBe(false);
  });
});

describe('resizedUrl', () => {
  it('asks the CDN for a width and the best format', () => {
    expect(resizedUrl('https://a.com/x.png', 480)).toBe(
      'https://a.com/x.png?w=480&auto=format'
    );
  });

  it('keeps an existing query', () => {
    expect(resizedUrl('https://a.com/x.png?v=2', 480)).toBe(
      'https://a.com/x.png?v=2&w=480&auto=format'
    );
  });
});

describe('srcsetWidths', () => {
  it('offers widths up to 2x the column for a large image', () => {
    expect(srcsetWidths(4000)).toEqual([480, 800, 980, 1280, 1600, 1960]);
  });

  it('never upscales a small image', () => {
    expect(srcsetWidths(900)).toEqual([480, 800, 900]);
    expect(srcsetWidths(300)).toEqual([300]);
  });

  it('does not repeat a source width that is itself a candidate', () => {
    expect(srcsetWidths(980)).toEqual([480, 800, 980]);
  });
});

describe('kontentImage', () => {
  it('reserves the space with the source dimensions', () => {
    const html = kontentImage(image);
    expect(attribute(html, 'width')).toBe('4000');
    expect(attribute(html, 'height')).toBe('2667');
  });

  it('loads lazily and decodes off the main thread', () => {
    const html = kontentImage(image);
    expect(attribute(html, 'loading')).toBe('lazy');
    expect(attribute(html, 'decoding')).toBe('async');
  });

  it('serves a column-wide src with a srcset and sizes', () => {
    const html = kontentImage(image);
    expect(attribute(html, 'src')).toBe(
      'https://assets.example.com/a.png?w=980&amp;auto=format'
    );
    expect(attribute(html, 'srcset')).toContain(
      'https://assets.example.com/a.png?w=1960&amp;auto=format 1960w'
    );
    expect(attribute(html, 'sizes')).toBe('(min-width: 980px) 980px, 100vw');
  });

  it('is never shown wider than a small source', () => {
    const html = kontentImage({ ...image, width: 600, height: 400 });
    expect(attribute(html, 'src')).toContain('?w=600&amp;');
    expect(attribute(html, 'sizes')).toBe('(min-width: 600px) 600px, 100vw');
  });

  it('takes its alt text from the description, escaped', () => {
    expect(
      attribute(kontentImage({ ...image, description: 'Me & "them"' }), 'alt')
    ).toBe('Me &amp; &quot;them&quot;');
  });

  it('has empty alt text without a description', () => {
    expect(
      attribute(kontentImage({ ...image, description: null }), 'alt')
    ).toBe('');
  });

  it('has the class the fade-in looks for', () => {
    expect(attribute(kontentImage(image), 'class')).toBe('kontent-image');
  });
});
