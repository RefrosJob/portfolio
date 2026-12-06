// The small part of jsdom (a dev dependency without bundled types) the résumé
// scripts use, typed with the DOM lib's own types. No @types/jsdom dependency.
declare module 'jsdom' {
  export class JSDOM {
    constructor(html?: string);
    readonly window: Window & typeof globalThis;
    serialize(): string;
  }
}
