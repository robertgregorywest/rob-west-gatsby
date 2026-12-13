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
 * client router replaces the button on every navigation, so it's wired up
 * again on each swap and page load.
 */
export const setUpThemeToggle = () => {
  const wire = () => {
    render();
    for (const button of document.querySelectorAll<HTMLButtonElement>(
      '.toggle__button'
    )) {
      button.onclick = toggle;
    }
  };
  document.addEventListener('astro:after-swap', wire);
  document.addEventListener('astro:page-load', wire);

  // Another tab changed the theme, or the system preference changed.
  window.addEventListener('storage', (event) => {
    if (event.key === 'theme' || event.key === null) render();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
};
