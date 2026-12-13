type Theme = 'light' | 'dark';

const OPPOSITE: Record<Theme, Theme> = { light: 'dark', dark: 'light' };

/** Puts the theme class on <body> and points every toggle at the other theme. */
const render = () => {
  window.siteTheme.apply();
  const opposite = OPPOSITE[window.siteTheme.current()];
  const label = `Activate ${opposite} mode`;
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    '.toggle__button'
  )) {
    button.setAttribute('aria-label', label);
    button.title = label;
    const icon = button.firstElementChild;
    if (icon) icon.className = `toggle__icon-${opposite}`;
  }
};

const toggle = () => {
  const opposite = OPPOSITE[window.siteTheme.current()];
  try {
    localStorage.setItem('theme', opposite);
  } catch {
    // Storage unavailable: nothing to switch to, as the theme is read from it.
  }
  render();
};

/**
 * Runs once per full page load (Astro bundles the script as a module). The
 * client router swaps in a new button on every navigation, so clicks are
 * handled on the document, and the button is brought up to date after each
 * swap.
 */
export const setUpThemeToggle = () => {
  render();
  document.addEventListener('astro:after-swap', render);
  document.addEventListener('click', (event) => {
    if (
      event.target instanceof Element &&
      event.target.closest('.toggle__button')
    ) {
      toggle();
    }
  });

  // Another tab changed the theme, or the system preference changed.
  window.addEventListener('storage', (event) => {
    if (event.key === 'theme' || event.key === null) render();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
};
