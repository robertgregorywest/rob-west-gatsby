declare module '*.scss';
declare module '*.css';
declare module '*.svg';
declare module '*.png';

declare module 'highlightjs-cshtml-razor' {
  import type { LanguageFn } from 'highlight.js';
  const language: LanguageFn;
  export default language;
}

/** Set up by the inline script in src/layouts/Base.astro. */
interface Window {
  siteTheme: {
    current: () => 'light' | 'dark';
    apply: () => void;
  };
  /** Google Analytics' queue: the arguments of each gtag() call. */
  dataLayer?: Array<ArrayLike<unknown>>;
}
