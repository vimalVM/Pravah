function initMobileMenu(): void {
  const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  const closeBtn = document.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!menu || !openBtn || !closeBtn) return;

  const getFocusable = () =>
    Array.from(
      menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]'),
    );

  let closeTimer: number | null = null;

  const openMenu = () => {
    if (closeTimer !== null) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    menu.hidden = false;
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    // Next frame so clip-path transition animates cleanly
    requestAnimationFrame(() => {
      menu.classList.add('is-open');
      closeBtn.focus();
    });
  };

  const closeMenu = (restoreFocus = true) => {
    menu.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    const closeTimerDuration = 580;
    closeTimer = window.setTimeout(() => {
      menu.hidden = true;
      closeTimer = null;
    }, closeTimerDuration);
    if (restoreFocus) {
      openBtn.focus();
    }
  };

  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', () => closeMenu(true));

  menu.querySelectorAll('[data-menu-link]').forEach((link) => {
    link.addEventListener('click', () => closeMenu(false));
  });

  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (menu.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu(true);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = getFocusable();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMobileMenu, { once: true });
} else {
  initMobileMenu();
}
