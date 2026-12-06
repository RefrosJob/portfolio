// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { initEmailDialog } from '../../src/scripts/email-dialog';
import { initMenu } from '../../src/scripts/menu';

const ADDRESS = 'someone@example.com';

/** A MediaQueryList stand-in (the phone query, matching). */
class FakeMediaQueryList extends EventTarget {
  matches = true;
  readonly media = '(max-width: 720px)';
  onchange = null;
  addListener(): void {}
  removeListener(): void {}
}

beforeAll(() => {
  // jsdom has HTMLDialogElement without showModal()/close(): a minimal stand-in.
  const proto = HTMLDialogElement.prototype as HTMLDialogElement & Record<string, unknown>;
  if (typeof proto.showModal !== 'function') {
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    proto.close = function (this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  }
});

function setUpPage(): void {
  document.body.innerHTML = `
    <nav class="hx-nav">
      <button type="button" class="hx-menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="menu-sheet"></button>
      <div class="hx-sheet" id="menu-sheet" hidden>
        <a href="#about">About</a>
        <a class="hx-btn" id="menu-mail" href="mailto:${ADDRESS}" data-email-trigger>Email me</a>
      </div>
    </nav>
    <main>
      <a id="landing-mail" href="mailto:${ADDRESS}" data-email-trigger>Email me</a>
      <a id="role" href="mailto:${ADDRESS}?subject=Full-time%20role" data-email-trigger data-email-subject="Full-time role"><span>Email about a role</span></a>
      <a id="project" href="mailto:${ADDRESS}?subject=Contract%20work" data-email-trigger data-email-subject="Contract work">Email about a project</a>
      <a id="plain" href="mailto:${ADDRESS}">Not a trigger</a>
    </main>
    <dialog id="mail-dialog" aria-modal="true" aria-labelledby="mail-title">
      <div class="hx-modal"><div class="hx-modal__panel">
        <h2 id="mail-title">Nothing happened? Write to this email instead!</h2>
        <p class="hx-modal__text">The button tries to open your mail app. If it didn't, copy the address and write from wherever you read email.<span data-mail-subject></span></p>
        <div class="hx-copy"><span class="hx-copy__value">${ADDRESS}</span><button type="button">Copy</button><p class="hx-copy__status" role="status"></p></div>
        <div class="hx-modal__actions"><button type="button" data-mail-close>Close</button></div>
      </div></div>
    </dialog>`;
}

const el = <T extends HTMLElement = HTMLElement>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`${selector} not found`);
  return found;
};
const dialog = () => el<HTMLDialogElement>('#mail-dialog');
const copyButton = () => el<HTMLButtonElement>('#mail-dialog .hx-copy button');
const closeButton = () => el<HTMLButtonElement>('[data-mail-close]');
const text = () => el('#mail-dialog .hx-modal__text').textContent ?? '';

/** Clicks `target` and reports whether the click's default action was prevented. */
function click(target: HTMLElement): boolean {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

describe('initEmailDialog', () => {
  let cleanups: Array<() => void> = [];

  beforeEach(() => {
    vi.useFakeTimers();
    setUpPage();
    document.documentElement.style.overflow = '';
  });

  afterEach(() => {
    for (const c of cleanups) c();
    cleanups = [];
    vi.useRealTimers();
  });

  const init = (onBeforeOpen?: (t: HTMLElement) => HTMLElement | undefined) => {
    cleanups.push(initEmailDialog(dialog(), { address: ADDRESS, onBeforeOpen }));
  };

  it('opens on the next task for a trigger, without preventing the default action', () => {
    init();
    const prevented = click(el('#landing-mail'));
    expect(prevented).toBe(false);
    expect(dialog().open).toBe(false);
    vi.runAllTimers();
    expect(dialog().open).toBe(true);
    expect(document.activeElement).toBe(copyButton());
    expect(document.documentElement.style.overflow).toBe('hidden');
  });

  it('delegates from inner elements of a trigger, and ignores other links', () => {
    init();
    click(el('#plain'));
    vi.runAllTimers();
    expect(dialog().open).toBe(false);

    click(el('#role span'));
    vi.runAllTimers();
    expect(dialog().open).toBe(true);
  });

  it('shows the suggested subject only for subject buttons', () => {
    init();
    const base =
      "The button tries to open your mail app. If it didn't, copy the address and write from wherever you read email.";

    click(el('#role'));
    vi.runAllTimers();
    expect(text()).toBe(`${base} Suggested subject: Full-time role.`);
    expect(el('#mail-dialog [data-mail-subject] strong').textContent).toBe('Full-time role');
    closeButton().click();

    click(el('#project'));
    vi.runAllTimers();
    expect(text()).toBe(`${base} Suggested subject: Contract work.`);
    closeButton().click();

    click(el('#landing-mail'));
    vi.runAllTimers();
    expect(text()).toBe(base);
  });

  it('closes with Close, restores scrolling and returns focus to the trigger', () => {
    init();
    document.documentElement.style.overflow = 'clip';
    const trigger = el('#landing-mail');
    trigger.focus();
    click(trigger);
    vi.runAllTimers();
    copyButton().blur();
    closeButton().click();
    expect(dialog().open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('clip');
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on a click on the backdrop, not on the panel', () => {
    init();
    click(el('#landing-mail'));
    vi.runAllTimers();
    click(el('#mail-dialog .hx-modal__panel'));
    expect(dialog().open).toBe(true);
    click(el('#mail-dialog .hx-modal'));
    expect(dialog().open).toBe(false);
    click(el('#role'));
    vi.runAllTimers();
    click(dialog());
    expect(dialog().open).toBe(false);
  });

  it('cycles Tab between Copy and Close', () => {
    init();
    click(el('#landing-mail'));
    vi.runAllTimers();
    const tab = (shiftKey = false) => {
      const event = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey,
        bubbles: true,
        cancelable: true,
      });
      document.activeElement?.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    };
    tab();
    expect(document.activeElement).toBe(closeButton());
    tab();
    expect(document.activeElement).toBe(copyButton());
    tab(true);
    expect(document.activeElement).toBe(closeButton());
  });

  it('resets the Copy state each time it opens', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.resolve() },
    });
    init();
    click(el('#landing-mail'));
    vi.runAllTimers();
    copyButton().click();
    for (let i = 0; i < 5; i++) await Promise.resolve();
    expect(copyButton().textContent).toBe('Copied');
    closeButton().click();

    click(el('#landing-mail'));
    vi.runAllTimers();
    expect(copyButton().textContent).toBe('Copy');
    expect(el('#mail-dialog .hx-copy__status').textContent).toBe('');
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
  });

  it('closes the phone menu first and returns focus to the menu button (menu hook)', () => {
    cleanups.push(initMenu(el('nav'), new FakeMediaQueryList() as unknown as MediaQueryList));
    const menuButton = el<HTMLButtonElement>('.hx-menu-btn');
    const onBeforeOpen = vi.fn((t: HTMLElement) =>
      t.closest('.hx-sheet') ? menuButton : undefined,
    );
    init(onBeforeOpen);

    menuButton.click();
    expect(el('#menu-sheet').hidden).toBe(false);
    const prevented = click(el('#menu-mail'));
    expect(prevented).toBe(false);
    // The sheet is closed before the dialog shows.
    expect(el('#menu-sheet').hidden).toBe(true);
    expect(menuButton.getAttribute('aria-expanded')).toBe('false');
    expect(onBeforeOpen).toHaveBeenCalledWith(el('#menu-mail'));
    expect(dialog().open).toBe(false);

    vi.runAllTimers();
    expect(dialog().open).toBe(true);
    closeButton().click();
    expect(document.activeElement).toBe(menuButton);
  });

  it('cleanup removes the listeners', () => {
    const unbind = initEmailDialog(dialog(), { address: ADDRESS });
    click(el('#landing-mail'));
    unbind();
    vi.runAllTimers();
    expect(dialog().open).toBe(false);
    click(el('#landing-mail'));
    vi.runAllTimers();
    expect(dialog().open).toBe(false);
  });
});
