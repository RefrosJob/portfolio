// Landing hex field: the DS glow follows a fine pointer over the landing.
// Touch (no fine pointer): the DS drift class animates the glow by itself.
// Reduced motion: no listeners; the DS reduced-motion block stops the drift.

const REST_X = '70%';
const REST_Y = '30%';
const DRIFT = 'hx-field--drift';

export type FieldEnv = {
  finePointer: MediaQueryList;
  reducedMotion: MediaQueryList;
};

/**
 * Wires the pointer-lit glow of the `.hx-field` inside `section` (the landing).
 * Returns a cleanup function that removes every listener.
 */
export function initField(
  section: HTMLElement,
  env: FieldEnv = {
    finePointer: window.matchMedia('(pointer: fine)'),
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)'),
  },
): () => void {
  const field = section.querySelector<HTMLElement>('.hx-field');
  if (!field) return () => {};
  const view = section.ownerDocument.defaultView ?? window;

  let latest: PointerEvent | null = null;
  let frame = 0;
  let active = false;

  const rest = () => {
    section.style.setProperty('--mx', REST_X);
    section.style.setProperty('--my', REST_Y);
    field.classList.add(DRIFT);
  };

  const paint = () => {
    frame = 0;
    const event = latest;
    latest = null;
    if (!event) return;
    // One layout read per frame, not per pointer event.
    const box = section.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return;
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    section.style.setProperty('--mx', `${x.toFixed(1)}%`);
    section.style.setProperty('--my', `${y.toFixed(1)}%`);
    field.classList.remove(DRIFT);
  };

  const onMove = (event: PointerEvent) => {
    latest = event;
    if (!frame) frame = view.requestAnimationFrame(paint);
  };

  const onLeave = () => {
    latest = null;
    if (frame) view.cancelAnimationFrame(frame);
    frame = 0;
    rest();
  };

  const start = () => {
    if (active) return;
    active = true;
    section.addEventListener('pointermove', onMove);
    section.addEventListener('pointerleave', onLeave);
  };

  const stop = () => {
    if (active) {
      active = false;
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    }
    onLeave();
  };

  const apply = () => {
    if (env.finePointer.matches && !env.reducedMotion.matches) start();
    else stop();
  };

  apply();
  env.finePointer.addEventListener('change', apply);
  env.reducedMotion.addEventListener('change', apply);

  return () => {
    env.finePointer.removeEventListener('change', apply);
    env.reducedMotion.removeEventListener('change', apply);
    stop();
  };
}
