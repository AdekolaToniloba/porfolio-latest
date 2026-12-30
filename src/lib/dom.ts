export const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector);

export const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
];

/** For markup this app renders itself, where a missing node is a programming error. */
export function need<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`Expected ${selector} in the page`);
  return found;
}

export const isWide = () => innerWidth > 820;
export const dialogOpen = () => document.querySelector('dialog[open]') !== null;
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Settles either way. Lettering without its font is better than no lettering. */
export const loadFont = (font: string, text?: string) =>
  document.fonts.load(font, text).then(
    () => {},
    () => {},
  );
