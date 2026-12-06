// Copy to clipboard for the DS CopyField (Contact's inline field and the email
// dialog's box). Clipboard API only: no deprecated execCommand fallback; the
// blocked message tells the visitor how to copy by hand.

export const COPY_LABEL = 'Copy';
export const COPIED_LABEL = 'Copied';
export const COPIED_STATUS = 'Copied to your clipboard.';
export const BLOCKED_STATUS = 'Copying is blocked here: select the address and press Ctrl+C.';

const WARN = 'hx-copy__status--warn';

/** Writes `text` to the clipboard. Resolves `false` if that fails or the API is missing; never throws. */
export async function copyText(text: string): Promise<boolean> {
  try {
    const clipboard = globalThis.navigator?.clipboard;
    if (typeof clipboard?.writeText !== 'function') return false;
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Wires the Copy button and status line of the `.hx-copy` field `root` to copy
 * `text`. Success shows "Copied" for `resetMs` (one timer, restarted on each
 * click); failure shows the blocked message and keeps "Copy". Returns a cleanup
 * function that removes the listener, stops the timer and resets the field.
 */
export function bindCopyField(
  root: HTMLElement,
  text: string,
  opts: { resetMs?: number } = {},
): () => void {
  const button = root.querySelector<HTMLButtonElement>('button');
  const status = root.querySelector<HTMLElement>('.hx-copy__status');
  if (!button || !status) return () => {};
  const resetMs = opts.resetMs ?? 2500;
  const view = root.ownerDocument.defaultView ?? globalThis;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  const show = (label: string, message: string, warn: boolean) => {
    button.textContent = label;
    status.textContent = message;
    status.classList.toggle(WARN, warn);
  };
  const reset = () => show(COPY_LABEL, '', false);

  const onClick = async () => {
    const ok = await copyText(text);
    if (disposed) return;
    view.clearTimeout(timer);
    timer = undefined;
    if (ok) {
      show(COPIED_LABEL, COPIED_STATUS, false);
      timer = view.setTimeout(() => {
        timer = undefined;
        reset();
      }, resetMs);
    } else {
      show(COPY_LABEL, BLOCKED_STATUS, true);
    }
  };

  button.addEventListener('click', onClick);
  return () => {
    disposed = true;
    button.removeEventListener('click', onClick);
    view.clearTimeout(timer);
    reset();
  };
}
