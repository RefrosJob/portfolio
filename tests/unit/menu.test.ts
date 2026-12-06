// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { initMenu } from '../../src/scripts/menu';

const SECTIONS = ['about', 'experience', 'projects', 'agentic-ai', 'gamedev', 'contact'];

/** A MediaQueryList stand-in whose `change` events the test dispatches. */
class FakeMediaQueryList extends EventTarget {
  matches = true;
  readonly media = '(max-width: 720px)';
  onchange = null;
  listenerCount = 0;
  addEventListener(type: string, cb: EventListenerOrEventListenerObject | null): void {
    if (type === 'change') this.listenerCount++;
    super.addEventListener(type, cb);
  }
  removeEventListener(type: string, cb: EventListenerOrEventListenerObject | null): void {
    if (type === 'change') this.listenerCount--;
    super.removeEventListener(type, cb);
  }
  addListener(): void {}
  removeListener(): void {}
  change(matches: boolean): void {
    this.matches = matches;
    const event = new Event('change') as Event & { matches: boolean };
    Object.defineProperty(event, 'matches', { value: matches });
    this.dispatchEvent(event);
  }
}

/** The element matching `selector`; throws when it is missing. */
function get<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`${selector} not found`);
  return el;
}

function setUpPage(): void {
  document.body.innerHTML = `
    <nav class="hx-nav" aria-label="Sections">
      <a class="hx-nav__brand" href="#top">robert.efros</a>
      <button type="button" class="hx-menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="menu-sheet">
        <svg data-menu-icon="open"></svg><svg data-menu-icon="close" hidden></svg>
      </button>
      <div class="hx-sheet" id="menu-sheet" hidden>
        ${SECTIONS.map((id) => `<a href="#${id}">${id}</a>`).join('')}
        <a class="hx-btn" href="mailto:someone@example.com">Email me</a>
      </div>
    </nav>
    <main>${SECTIONS.map((id) => `<section id="${id}" tabindex="-1"></section>`).join('')}</main>`;
}

describe('initMenu', () => {
  let mql: FakeMediaQueryList;
  let cleanup: () => void;
  const nav = () => get('nav');
  const button = () => get<HTMLButtonElement>('.hx-menu-btn');
  const sheet = () => get('#menu-sheet');
  const icon = (name: string) => get(`[data-menu-icon="${name}"]`);
  const pressEscape = () =>
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

  function expectClosed(): void {
    expect(sheet().hidden).toBe(true);
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(button().getAttribute('aria-label')).toBe('Open menu');
    expect(icon('open').hasAttribute('hidden')).toBe(false);
    expect(icon('close').hasAttribute('hidden')).toBe(true);
  }

  function expectOpen(): void {
    expect(sheet().hidden).toBe(false);
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(button().getAttribute('aria-label')).toBe('Close menu');
    expect(icon('open').hasAttribute('hidden')).toBe(true);
    expect(icon('close').hasAttribute('hidden')).toBe(false);
  }

  beforeEach(() => {
    setUpPage();
    mql = new FakeMediaQueryList();
    cleanup = initMenu(nav(), mql as unknown as MediaQueryList);
  });

  afterEach(() => cleanup());

  it('toggles the sheet, the state, the label and the icons', () => {
    expectClosed();
    button().click();
    expectOpen();
    button().click();
    expectClosed();
  });

  it('closes on a sheet link and focuses its section', () => {
    button().click();
    const link = get<HTMLAnchorElement>('a[href="#gamedev"]', sheet());
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expectClosed();
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(get('#gamedev'));
  });

  it('does not close or move focus for the Email me link', () => {
    button().click();
    button().focus();
    const mail = get<HTMLAnchorElement>('a.hx-btn', sheet());
    // jsdom can't follow mailto:; stop the default action so it doesn't try.
    mail.addEventListener('click', (e) => e.preventDefault());
    mail.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expectOpen();
    expect(document.activeElement).toBe(button());
  });

  it('closes on Escape and focuses the button', () => {
    button().click();
    get<HTMLAnchorElement>('a', sheet()).focus();
    pressEscape();
    expectClosed();
    expect(document.activeElement).toBe(button());
  });

  it('ignores Escape while closed', () => {
    const about = get('#about');
    about.focus();
    pressEscape();
    expectClosed();
    expect(document.activeElement).toBe(about);
  });

  it('closes when the viewport widens past 720px', () => {
    button().click();
    mql.change(false);
    expectClosed();
  });

  it('stays open when the media query still matches', () => {
    button().click();
    mql.change(true);
    expectOpen();
  });

  it('removes every listener on cleanup', () => {
    button().click();
    cleanup();
    expect(mql.listenerCount).toBe(0);
    button().click();
    expectOpen();
    pressEscape();
    expectOpen();
    mql.change(false);
    expectOpen();
    get<HTMLAnchorElement>('a', sheet()).click();
    expectOpen();
  });
});
