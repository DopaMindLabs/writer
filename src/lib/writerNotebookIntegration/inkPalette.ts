import type { Brush, DisplayPalette } from '@dopamindlabs/writer-paper';
import { exchangeColours } from '@/theme/inkTokens';
import { invariant } from '@/lib/invariant';

const pen = ['pen-1', 'pen-2', 'pen-3', 'pen-4'];
const highlights = ['hl-yellow', 'hl-pink', 'hl-blue', 'hl-green', 'hl-ash'];
export const swatches: Record<Brush, readonly string[]> = {
  pen: ['ink', ...pen], pencil: ['ink-3', ...pen], highlighter: highlights,
};
export const widths = {
  pen: { min: 1.5, max: 5, step: 0.1, initial: 3 },
  pencil: { min: 1, max: 4, step: 0.1, initial: 2 },
  highlighter: { min: 8, max: 36, step: 1, initial: 22 },
} as const;
export const brushes: readonly Brush[] = ['pen', 'pencil', 'highlighter'];
export const opacitySteps = [0.4, 0.6, 0.8, 1];

// Paper's portable format uses literal colours. Use the light tokens as its
// interchange palette and resolve the visible colours independently of history.
const light = new Map(Object.entries(exchangeColours));
const names = ['ink', 'ink-3', ...pen, ...highlights];
export const inkColour = (name: string): string => names.includes(name) ? light.get(name) ?? name : name;
export const inkToken = (colour: string): string => names.find((name) =>
  light.get(name) === colour.toLowerCase()) ?? colour;

export const displayPalette = (root: Element = document.documentElement): DisplayPalette => {
  const style = getComputedStyle(root);
  const read = (name: string): string => {
    const value = style.getPropertyValue('--' + name).trim();
    invariant(/^#[\da-f]{3}([\da-f]{3})?$/i.test(value), 'Missing drawing colour');
    return value.length === 4 ? '#' + value.slice(1).replace(/./g, '$&$&') : value;
  };
  return {
    paper: read('paper'), rule: read('rule'), accent: read('ink'),
    colors: Object.fromEntries(names.map((name) => [inkColour(name), read(name)])),
  };
};
