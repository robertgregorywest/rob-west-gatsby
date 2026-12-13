/**
 * Fades in rich-text images as they load. With JavaScript on, the `js` class
 * on <html> (set by the inline script in Base.astro) starts them transparent;
 * without it they show as normal.
 */
export const fadeInImages = () => {
  for (const img of document.querySelectorAll<HTMLImageElement>(
    'img.kontent-image:not(.kontent-image--loaded)'
  )) {
    if (img.complete) {
      // Already loaded (or failed) before this ran, e.g. from the cache:
      // show it straight away rather than fade it in late.
      img.classList.add('kontent-image--instant', 'kontent-image--loaded');
      continue;
    }
    const show = () => {
      img.classList.add('kontent-image--loaded');
    };
    img.addEventListener('load', show, { once: true });
    // A broken image still shows its alt text.
    img.addEventListener('error', show, { once: true });
  }
};
