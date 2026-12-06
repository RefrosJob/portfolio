// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initField } from '../../src/scripts/field';

/** A MediaQueryList stand-in whose `change` events the test dispatches. */
class FakeMediaQueryList extends EventTarget {
  onchange = null;
  readonly media = '';
  matches: boolean;
  constructor(matches: boolean) {
    super();
    this.matches = matches;
  }
  addListener(): void {}
  removeListener(): void {}
  change(matches: boolean): void {
    this.matches = matches;
    this.dispatchEvent(new Event('change'));
  }
}

const mql = (matches: boolean) => new FakeMediaQueryList(matches) as unknown as MediaQueryList;
const fake = (m: MediaQueryList) => m as unknown as FakeMediaQueryList;

function setUp(): { section: HTMLElement; field: HTMLElement } {
  document.body.innerHTML = `
    <section class="s-landing" id="top" style="--mx: 70%; --my: 30%">
      <div class="hx-field hx-field--drift" aria-hidden="true"><div class="hx-field__glow"></div></div>
    </section>`;
  const section = document.querySelector<HTMLElement>('#top');
  const field = document.querySelector<HTMLElement>('.hx-field');
  if (!section || !field) throw new Error('fixture missing');
  // A 1000×500 box at (100, 50).
  section.getBoundingClientRect = () =>
    ({ left: 100, top: 50, width: 1000, height: 500, right: 1100, bottom: 550 }) as DOMRect;
  return { section, field };
}

function move(section: HTMLElement, clientX: number, clientY: number): void {
  const event = new MouseEvent('pointermove', { clientX, clientY, bubbles: true });
  section.dispatchEvent(event);
}

describe('initField', () => {
  let frames: FrameRequestCallback[];
  let cleanup: () => void = () => {};

  beforeEach(() => {
    frames = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      frames.push(cb);
      return frames.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      frames[id - 1] = () => {};
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const runFrame = () => {
    const pending = frames;
    frames = [];
    for (const cb of pending) cb(0);
  };

  it('writes --mx/--my once per animation frame, from the latest pointer position', () => {
    const { section, field } = setUp();
    const rectSpy = vi.spyOn(section, 'getBoundingClientRect');
    cleanup = initField(section, { finePointer: mql(true), reducedMotion: mql(false) });

    move(section, 200, 100);
    move(section, 300, 200);
    move(section, 350, 300);
    expect(frames).toHaveLength(1);
    expect(section.style.getPropertyValue('--mx')).toBe('70%');

    runFrame();
    expect(rectSpy).toHaveBeenCalledTimes(1);
    expect(section.style.getPropertyValue('--mx')).toBe('25.0%');
    expect(section.style.getPropertyValue('--my')).toBe('50.0%');
    expect(field.classList.contains('hx-field--drift')).toBe(false);
  });

  it('resets to 70% / 30% and adds the drift class on pointer leave', () => {
    const { section, field } = setUp();
    cleanup = initField(section, { finePointer: mql(true), reducedMotion: mql(false) });
    move(section, 200, 100);
    runFrame();
    section.dispatchEvent(new MouseEvent('pointerleave'));
    expect(section.style.getPropertyValue('--mx')).toBe('70%');
    expect(section.style.getPropertyValue('--my')).toBe('30%');
    expect(field.classList.contains('hx-field--drift')).toBe(true);
  });

  it('adds no pointer listeners without a fine pointer', () => {
    const { section, field } = setUp();
    const add = vi.spyOn(section, 'addEventListener');
    cleanup = initField(section, { finePointer: mql(false), reducedMotion: mql(false) });
    expect(add).not.toHaveBeenCalled();
    move(section, 200, 100);
    expect(frames).toHaveLength(0);
    expect(field.classList.contains('hx-field--drift')).toBe(true);
  });

  it('adds no pointer listeners with reduced motion', () => {
    const { section } = setUp();
    const add = vi.spyOn(section, 'addEventListener');
    cleanup = initField(section, { finePointer: mql(true), reducedMotion: mql(true) });
    expect(add).not.toHaveBeenCalled();
    move(section, 200, 100);
    expect(frames).toHaveLength(0);
    expect(section.style.getPropertyValue('--mx')).toBe('70%');
  });

  it('re-applies when a media query changes', () => {
    const { section, field } = setUp();
    const reduced = mql(false);
    const fine = mql(false);
    cleanup = initField(section, { finePointer: fine, reducedMotion: reduced });

    fake(fine).change(true);
    move(section, 200, 100);
    runFrame();
    expect(section.style.getPropertyValue('--mx')).toBe('10.0%');

    // The visitor turns on reduced motion: the glow rests and listening stops.
    fake(reduced).change(true);
    expect(section.style.getPropertyValue('--mx')).toBe('70%');
    expect(field.classList.contains('hx-field--drift')).toBe(true);
    move(section, 600, 300);
    expect(frames).toHaveLength(0);
  });

  it('cleanup removes every listener', () => {
    const { section } = setUp();
    const fine = mql(true);
    const reduced = mql(false);
    const sectionRemove = vi.spyOn(section, 'removeEventListener');
    const fineRemove = vi.spyOn(fine, 'removeEventListener');
    const reducedRemove = vi.spyOn(reduced, 'removeEventListener');
    initField(section, { finePointer: fine, reducedMotion: reduced })();
    cleanup = () => {};

    expect(sectionRemove.mock.calls.map((c) => c[0]).sort()).toEqual([
      'pointerleave',
      'pointermove',
    ]);
    expect(fineRemove).toHaveBeenCalledWith('change', expect.any(Function));
    expect(reducedRemove).toHaveBeenCalledWith('change', expect.any(Function));
    move(section, 200, 100);
    expect(frames).toHaveLength(0);
    fake(fine).change(true);
    move(section, 200, 100);
    expect(frames).toHaveLength(0);
  });
});
