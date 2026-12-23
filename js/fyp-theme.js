// Dark/light switch for the EE406 pages. The choice is remembered in this browser.
(() => {
  const root = document.documentElement;
  const button = document.querySelector('[data-theme-toggle]');
  const apply = theme => {
    root.dataset.theme = theme;
    // keep the browser bar colour in step with the chosen theme
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.content = theme === 'dark' ? '#1c1c1e' : '#ffffff';
    }
    if (button) {
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
  };
  apply(root.dataset.theme === 'dark' ? 'dark' : 'light');
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('site-nav');
  if (menu && nav) {
    const setMenu = open => {
      nav.classList.toggle('open', open);
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 900) setMenu(false); });
  }
  if (!button) return;
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem('ee406-theme', next); } catch {}
  });
})();
