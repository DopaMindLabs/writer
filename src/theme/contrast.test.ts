import { exchangeColours } from './inkTokens';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');

const relLuminance = (hex: string): number => {
  const channels = hex
    .replace('#', '')
    .match(/.{2}/g)!
    .map((h) => parseInt(h, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

const contrast = (a: string, b: string): number => {
  const la = relLuminance(a);
  const lb = relLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
};

const readBlock = (selector: string): Record<string, string> => {
  const escaped = selector.replace(/[[\]'=*-]/g, '\\$&');
  const re = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`);
  const body = re.exec(css)?.[1];
  if (!body) throw new Error(`contrast.test: block "${selector}" not found`);
  const vars: Record<string, string> = {};
  for (const match of body.matchAll(/(--[\w-]+):\s*(#[0-9a-fA-F]+)/g)) {
    vars[match[1]] = match[2];
  }
  return vars;
};

const STATUS_ROLES = ['warning', 'danger', 'success', 'info'] as const;

interface ThemeCase {
  selector: string;
  paper: string;
  min: number;
}

const THEMES: ThemeCase[] = [
  { selector: ':root', paper: '--paper', min: 3 },
  { selector: "[data-theme='dark']", paper: '--paper', min: 3 },
  { selector: "[data-theme='hc-light']", paper: '--paper', min: 7 },
  { selector: "[data-theme='hc-dark']", paper: '--paper', min: 7 },
];

const paperFor = (vars: Record<string, string>): string =>
  vars['--paper'] ?? readBlock(':root')['--paper'];

describe('status palette contrast policy', () => {
  for (const theme of THEMES) {
    const vars = readBlock(theme.selector);
    const paper = paperFor(vars);
    for (const role of STATUS_ROLES) {
      const fg = vars[`--${role}`];
      const tint = vars[`--${role}-bg`];

      it(`${theme.selector} ${role} text meets ${theme.min}:1 on paper`, () => {
        expect(contrast(fg, paper)).toBeGreaterThanOrEqual(theme.min);
      });

      if (tint) {
        it(`${theme.selector} ${role} text meets ${theme.min}:1 on its tint`, () => {
          expect(contrast(fg, tint)).toBeGreaterThanOrEqual(theme.min);
        });
      }
    }
  }
});

// Presence hues mark remote carets/selections — non-text graphical objects.
// They follow the same per-theme floor as the status palette (3:1 in
// light/dark, 7:1 in the high-contrast themes), so high-contrast collaboration
// marks can't regress below the AAA policy.
const PRESENCE_ROLES = [
  'presence-1',
  'presence-2',
  'presence-3',
  'presence-4',
  'presence-5',
] as const;

describe('presence palette contrast policy', () => {
  for (const theme of THEMES) {
    const vars = readBlock(theme.selector);
    const paper = paperFor(vars);
    for (const role of PRESENCE_ROLES) {
      it(`${theme.selector} ${role} meets ${theme.min}:1 on paper`, () => {
        expect(contrast(vars[`--${role}`], paper)).toBeGreaterThanOrEqual(
          theme.min,
        );
      });
    }
  }
});

describe('handwriting colours', () => {
  for (const theme of THEMES) {
    it(`keeps the width control and its readout legible in ${theme.selector}`, () => {
      const vars = readBlock(theme.selector);
      const paper = paperFor(vars);
      const textMin = Math.max(4.5, theme.min);
      expect(contrast(vars['--ink'], paper)).toBeGreaterThanOrEqual(theme.min);
      expect(contrast(vars['--ink-2'], paper)).toBeGreaterThanOrEqual(textMin);
      expect(contrast(vars['--ink-3'], paper)).toBeGreaterThanOrEqual(textMin);
    });
    it(`keeps the pen palette legible in ${theme.selector}`, () => {
      const vars = readBlock(theme.selector);
      for (const name of ['--pen-1', '--pen-2', '--pen-3', '--pen-4']) {
        expect(contrast(vars[name], paperFor(vars))).toBeGreaterThanOrEqual(theme.min);
      }
    });
  }
  it('keeps light writing legible over dark highlights', () => {
    const vars = readBlock("[data-theme='dark']");
    for (const name of ['yellow', 'pink', 'blue', 'green', 'ash']) {
      expect(contrast(vars['--ink'], vars['--hl-' + name])).toBeGreaterThanOrEqual(4.5);
    }
  });
});

it('uses the light ink palette for portable files', () => {
  const values = readBlock(':root');
  for (const [name, colour] of Object.entries(exchangeColours)) {
    expect(values['--' + name]).toBe(colour);
  }
});
