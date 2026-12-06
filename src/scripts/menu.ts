// Phone menu (≤ 720px): the menu button toggles the section sheet inside the nav.
// Not a modal: no focus trap, scroll lock or tap-outside (not in the design).

const PHONE_QUERY = '(max-width: 720px)';

/**
 * Wires the menu button and sheet inside `nav`. Returns a cleanup function
 * that removes every listener (used by the tests).
 */
export function initMenu(
  nav: HTMLElement,
  mql: MediaQueryList = window.matchMedia(PHONE_QUERY),
): () => void {
  const found = nav.querySelector<HTMLButtonElement>('.hx-menu-btn');
  const sheetId = found?.getAttribute('aria-controls');
  const foundSheet = sheetId ? nav.ownerDocument.getElementById(sheetId) : null;
  if (!found || !foundSheet) return () => {};
  const button: HTMLButtonElement = found;
  const sheet: HTMLElement = foundSheet;

  const doc = nav.ownerDocument;
  const openIcon = button.querySelector<SVGElement>('[data-menu-icon="open"]');
  const closeIcon = button.querySelector<SVGElement>('[data-menu-icon="close"]');

  const isOpen = () => button.getAttribute('aria-expanded') === 'true';

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    setOpen(false);
    button.focus();
  };

  function setOpen(open: boolean): void {
    sheet.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    openIcon?.toggleAttribute('hidden', open);
    closeIcon?.toggleAttribute('hidden', !open);
    if (open) doc.addEventListener('keydown', onKeydown);
    else doc.removeEventListener('keydown', onKeydown);
  }

  const onButtonClick = () => setOpen(!isOpen());

  const onSheetClick = (event: MouseEvent) => {
    const link = (event.target as Element | null)?.closest?.('a');
    // An email link (SITE-023): the sheet closes before the email dialog opens;
    // the mailto goes ahead and the dialog returns focus to the menu button.
    if (link?.hasAttribute('data-email-trigger')) {
      setOpen(false);
      return;
    }
    const href = link?.getAttribute('href');
    if (!href?.startsWith('#')) return;
    setOpen(false);
    // The native anchor navigation goes ahead (no preventDefault); focus moves
    // to the section without cutting the smooth scroll short.
    const target = doc.getElementById(decodeURIComponent(href.slice(1)));
    target?.focus({ preventScroll: true });
  };

  const onMediaChange = (event: MediaQueryListEvent) => {
    if (!event.matches && isOpen()) setOpen(false);
  };

  button.addEventListener('click', onButtonClick);
  sheet.addEventListener('click', onSheetClick);
  mql.addEventListener('change', onMediaChange);

  return () => {
    button.removeEventListener('click', onButtonClick);
    sheet.removeEventListener('click', onSheetClick);
    mql.removeEventListener('change', onMediaChange);
    doc.removeEventListener('keydown', onKeydown);
  };
}
