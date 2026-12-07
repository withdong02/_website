(() => {
  const button = document.querySelector('.theme-toggle');
  if (!button) return;
  const root = document.documentElement;
  let changing = false;
  button.setAttribute('aria-pressed', root.getAttribute('data-theme') === 'dark');
  const toggleTheme = () => {
    const dark = root.getAttribute('data-theme') !== 'dark';
    if (dark) root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    button.setAttribute('aria-pressed', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); }
    catch { /* Theme switching still works when storage is unavailable. */ }
  };

  button.addEventListener('click', async () => {
    if (changing) return;
    if (!document.startViewTransition || button.hasAttribute('data-theme-instant') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      toggleTheme();
      return;
    }

    const { left, top, width, height } = button.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.style.setProperty('--theme-reveal-center', `${x}px ${y}px`);
    root.style.setProperty('--theme-reveal-radius', `${Math.ceil(radius)}px`);
    changing = true;
    root.classList.add('theme-revealing');
    try {
      await document.startViewTransition(toggleTheme).finished;
    } finally {
      root.classList.remove('theme-revealing');
      changing = false;
    }
  });
})();
