// Email fallback dialog (rev 7, Q-035): every `[data-email-trigger]` link keeps
// its mailto default action (the mail app opens as before) and also opens this
// dialog, so a visitor without a mail app can copy the address instead.
// Native <dialog> with showModal(): Escape, inert background and aria-modal.

import { bindCopyField } from './copy';

export type EmailDialogOptions = {
  /** The address the Copy button writes. */
  address: string;
  /**
   * Runs on a trigger click, before the dialog opens. Returns the element that
   * gets focus back on close (default: the trigger itself).
   */
  onBeforeOpen?(trigger: HTMLElement): HTMLElement | undefined;
};

const TRIGGER = '[data-email-trigger]';

/**
 * Wires the dialog and its five triggers (one delegated listener on the
 * document). Returns a cleanup function that removes every listener.
 */
export function initEmailDialog(dialog: HTMLDialogElement, opts: EmailDialogOptions): () => void {
  const doc = dialog.ownerDocument;
  const view = doc.defaultView ?? window;
  const copyRoot = dialog.querySelector<HTMLElement>('.hx-copy');
  const copyButton = copyRoot?.querySelector<HTMLButtonElement>('button');
  const closeButton = dialog.querySelector<HTMLButtonElement>('[data-mail-close]');
  const subjectSlot = dialog.querySelector<HTMLElement>('[data-mail-subject]');
  const overlay = dialog.querySelector<HTMLElement>('.hx-modal');
  if (!copyRoot || !copyButton || !closeButton) return () => {};
  const copy: HTMLButtonElement = copyButton;
  const close: HTMLButtonElement = closeButton;
  const copyField: HTMLElement = copyRoot;

  let returnTo: HTMLElement | null = null;
  let pending: number | undefined;
  let unbindCopy: () => void = () => {};
  let savedOverflow = '';

  function setSubject(subject: string): void {
    if (!subjectSlot) return;
    subjectSlot.replaceChildren();
    if (!subject) return;
    const strong = doc.createElement('strong');
    strong.textContent = subject;
    subjectSlot.append(' Suggested subject: ', strong, '.');
  }

  function open(subject: string, focusBack: HTMLElement): void {
    if (dialog.open) return;
    returnTo = focusBack;
    setSubject(subject);
    unbindCopy = bindCopyField(copyField, opts.address);
    savedOverflow = doc.documentElement.style.overflow;
    doc.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    copy.focus();
  }

  const onDocumentClick = (event: MouseEvent) => {
    const trigger = (event.target as Element | null)?.closest?.<HTMLElement>(TRIGGER);
    if (!trigger || dialog.open) return;
    // No preventDefault: the mailto link goes ahead. The dialog opens on the
    // next task, once the browser has handed the link to the mail app.
    const focusBack = opts.onBeforeOpen?.(trigger) ?? trigger;
    const subject = trigger.getAttribute('data-email-subject') ?? '';
    view.clearTimeout(pending);
    pending = view.setTimeout(() => {
      pending = undefined;
      open(subject, focusBack);
    }, 0);
  };

  const onClose = () => {
    unbindCopy();
    unbindCopy = () => {};
    doc.documentElement.style.overflow = savedOverflow;
    const target = returnTo;
    returnTo = null;
    target?.focus({ preventScroll: true });
  };

  const onDialogClick = (event: MouseEvent) => {
    // The dimmed area around the panel: the DS overlay, or the dialog itself.
    if (event.target === dialog || event.target === overlay) dialog.close();
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return;
    // Two focusable controls: Tab and Shift+Tab both cycle Copy ↔ Close.
    event.preventDefault();
    (doc.activeElement === copy ? close : copy).focus();
  };

  const onCloseClick = () => dialog.close();

  doc.addEventListener('click', onDocumentClick);
  dialog.addEventListener('close', onClose);
  dialog.addEventListener('click', onDialogClick);
  dialog.addEventListener('keydown', onKeydown);
  close.addEventListener('click', onCloseClick);

  return () => {
    view.clearTimeout(pending);
    doc.removeEventListener('click', onDocumentClick);
    dialog.removeEventListener('close', onClose);
    dialog.removeEventListener('click', onDialogClick);
    dialog.removeEventListener('keydown', onKeydown);
    close.removeEventListener('click', onCloseClick);
    unbindCopy();
  };
}
