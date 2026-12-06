// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BLOCKED_STATUS, bindCopyField, COPIED_STATUS, copyText } from '../../src/scripts/copy';

const ADDRESS = 'someone@example.com';

function stubClipboard(writeText?: (text: string) => Promise<void>): void {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: writeText ? { writeText } : undefined,
  });
}

function setUp() {
  document.body.innerHTML = `
    <div class="hx-copy hx-copy--inline">
      <a class="hx-copy__value" href="mailto:${ADDRESS}">${ADDRESS}</a>
      <button type="button" class="hx-btn hx-btn--ghost">Copy</button>
      <p class="hx-copy__status" role="status"></p>
    </div>`;
  const root = document.querySelector<HTMLElement>('.hx-copy');
  const button = document.querySelector<HTMLButtonElement>('.hx-copy button');
  const status = document.querySelector<HTMLElement>('.hx-copy__status');
  if (!root || !button || !status) throw new Error('fixture missing');
  return { root, button, status };
}

/** Lets the click handler's awaited clipboard promise settle. */
const settle = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

describe('copyText', () => {
  afterEach(() => stubClipboard());

  it('resolves true when the write succeeds', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    await expect(copyText(ADDRESS)).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith(ADDRESS);
  });

  it('resolves false when the write is rejected', async () => {
    stubClipboard(() => Promise.reject(new DOMException('denied', 'NotAllowedError')));
    await expect(copyText(ADDRESS)).resolves.toBe(false);
  });

  it('resolves false when the Clipboard API is missing', async () => {
    stubClipboard();
    await expect(copyText(ADDRESS)).resolves.toBe(false);
  });

  it('resolves false when writeText throws synchronously', async () => {
    stubClipboard(() => {
      throw new Error('boom');
    });
    await expect(copyText(ADDRESS)).resolves.toBe(false);
  });
});

describe('bindCopyField', () => {
  let cleanup: () => void = () => {};

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    stubClipboard();
  });

  it('shows Copied and the status, then resets after 2500ms', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    const { root, button, status } = setUp();
    cleanup = bindCopyField(root, ADDRESS);

    button.click();
    await settle();
    expect(writeText).toHaveBeenCalledWith(ADDRESS);
    expect(button.textContent).toBe('Copied');
    expect(status.textContent).toBe(COPIED_STATUS);
    expect(status.classList.contains('hx-copy__status--warn')).toBe(false);

    vi.advanceTimersByTime(2499);
    expect(button.textContent).toBe('Copied');
    vi.advanceTimersByTime(1);
    expect(button.textContent).toBe('Copy');
    expect(status.textContent).toBe('');
  });

  it('shows the blocked message and keeps Copy when the write fails', async () => {
    stubClipboard(() => Promise.reject(new Error('denied')));
    const { root, button, status } = setUp();
    cleanup = bindCopyField(root, ADDRESS);

    button.click();
    await settle();
    expect(button.textContent).toBe('Copy');
    expect(status.textContent).toBe(BLOCKED_STATUS);
    expect(status.classList.contains('hx-copy__status--warn')).toBe(true);
  });

  it('shows the blocked message when the API is missing', async () => {
    stubClipboard();
    const { root, button, status } = setUp();
    cleanup = bindCopyField(root, ADDRESS);
    button.click();
    await settle();
    expect(button.textContent).toBe('Copy');
    expect(status.textContent).toBe(BLOCKED_STATUS);
  });

  it('restarts the one timer on a second click', async () => {
    stubClipboard(() => Promise.resolve());
    const { root, button } = setUp();
    cleanup = bindCopyField(root, ADDRESS);

    button.click();
    await settle();
    vi.advanceTimersByTime(2000);
    button.click();
    await settle();
    vi.advanceTimersByTime(2000);
    // 4000ms after the first click, 2000ms after the second: still Copied.
    expect(button.textContent).toBe('Copied');
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(500);
    expect(button.textContent).toBe('Copy');
  });

  it('honours a custom resetMs', async () => {
    stubClipboard(() => Promise.resolve());
    const { root, button } = setUp();
    cleanup = bindCopyField(root, ADDRESS, { resetMs: 100 });
    button.click();
    await settle();
    vi.advanceTimersByTime(100);
    expect(button.textContent).toBe('Copy');
  });

  it('cleanup removes the listener, stops the timer and resets the field', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    const { root, button, status } = setUp();
    const unbind = bindCopyField(root, ADDRESS);
    button.click();
    await settle();
    expect(button.textContent).toBe('Copied');

    unbind();
    expect(button.textContent).toBe('Copy');
    expect(status.textContent).toBe('');
    expect(vi.getTimerCount()).toBe(0);

    button.click();
    await settle();
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(button.textContent).toBe('Copy');
  });

  it('ignores a clipboard result that arrives after cleanup', async () => {
    let resolve: () => void = () => {};
    stubClipboard(() => new Promise<void>((r) => (resolve = r)));
    const { root, button, status } = setUp();
    const unbind = bindCopyField(root, ADDRESS);
    button.click();
    unbind();
    resolve();
    await settle();
    expect(button.textContent).toBe('Copy');
    expect(status.textContent).toBe('');
  });
});
