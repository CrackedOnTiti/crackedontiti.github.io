// "Download CV" menu (CvDownload.astro): a native <details> that works without JavaScript.
// This only adds what <details> lacks: Escape and a click outside close it, and so does choosing a
// version (the download still starts: closing does not cancel the link's default action).
// Loaded by site.ts on the home page and by the project detail pages.

function initCvMenu() {
  const menus = [...document.querySelectorAll<HTMLDetailsElement>('details.cv')];
  if (!menus.length) return;

  const close = (menu: HTMLDetailsElement, refocus: boolean) => {
    if (!menu.open) return;
    menu.open = false;
    // The focused link is now hidden: hand focus back to the toggle so keyboard users are not lost.
    if (refocus) menu.querySelector('summary')?.focus();
  };

  for (const menu of menus) {
    for (const link of menu.querySelectorAll<HTMLAnchorElement>('.menu a')) {
      link.addEventListener('click', () => close(menu, true));
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const menu of menus) {
      if (!menu.open) continue;
      close(menu, menu.contains(document.activeElement));
    }
  });

  document.addEventListener('click', (e) => {
    const target = e.target as Node | null;
    for (const menu of menus) {
      if (menu.open && target && !menu.contains(target)) close(menu, false);
    }
  });
}

initCvMenu();
