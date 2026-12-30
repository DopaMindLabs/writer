import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parse } from 'postcss';
import { describe, expect, it } from 'vitest';

const tokens = createRequire(import.meta.url).resolve('@dopamindlabs/writer-ui/tokens.css');
const stylesheet = parse(readFileSync(tokens, 'utf8'));

const relativeLuminance = (hex: string): number => {
  const channels = hex
    .replace('#', '')
    .match(/.{2}/g)!
    .map((channel) => parseInt(channel, 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

const contrast = (foreground: string, background: string): number => {
  const foregroundLuminance = relativeLuminance(foreground);
  const backgroundLuminance = relativeLuminance(background);
  const lighter = Math.max(foregroundLuminance, backgroundLuminance);
  const darker = Math.min(foregroundLuminance, backgroundLuminance);
  return (lighter + 0.05) / (darker + 0.05);
};

const readBlock = (selector: string): Record<string, string> => {
  // Sass may omit quotes around theme names in the distributed stylesheet.
  const rule = stylesheet.nodes.find(
    (node) => node.type === 'rule' && node.selector.replace(/["']/g, '') === selector,
  );
  if (rule?.type !== 'rule') throw new Error(`contrast.test: block "${selector}" not found`);
  const vars: Record<string, string> = {};
  for (const node of rule.nodes) {
    if (node.type === 'decl' && node.prop.startsWith('--') && node.value.startsWith('#')) {
      vars[node.prop] = node.value;
    }
  }
  return vars;
};

const STATUS_ROLES = ['warning', 'danger', 'success', 'info'] as const;

interface ThemeCase {
  readonly selector: string;
  readonly minNonTextContrast: number;
  readonly minTextContrast: number;
}

const THEMES: readonly ThemeCase[] = [
  { selector: ':root', minNonTextContrast: 3, minTextContrast: 4.5 },
  { selector: '[data-theme=dark]', minNonTextContrast: 3, minTextContrast: 4.5 },
  { selector: '[data-theme=hc-light]', minNonTextContrast: 7, minTextContrast: 7 },
  { selector: '[data-theme=hc-dark]', minNonTextContrast: 7, minTextContrast: 7 },
];

const paperFor = (vars: Record<string, string>): string =>
  vars['--paper'] ?? readBlock(':root')['--paper'];

describe('status palette contrast policy', () => {
  for (const theme of THEMES) {
    const vars = readBlock(theme.selector);
    const paper = paperFor(vars);
    for (const role of STATUS_ROLES) {
      const textColour = vars[`--${role}`];
      const iconColour = vars[`--${role}-base`];
      const tint = vars[`--${role}-bg`];
      const textOnTint = vars[`--${role}-bg-ink`];
      const iconOnTint = vars[`--${role}-bg-icon`];

      it(`${theme.selector} ${role} text meets ${theme.minTextContrast}:1 on paper`, () => {
        expect(contrast(textColour, paper)).toBeGreaterThanOrEqual(theme.minTextContrast);
      });

      it(`${theme.selector} ${role} text meets ${theme.minTextContrast}:1 on its tint`, () => {
        expect(contrast(textOnTint, tint)).toBeGreaterThanOrEqual(theme.minTextContrast);
      });

      it(`${theme.selector} ${role} icon meets ${theme.minNonTextContrast}:1 on paper and tint`, () => {
        expect(contrast(iconColour, paper)).toBeGreaterThanOrEqual(theme.minNonTextContrast);
        expect(contrast(iconOnTint, tint)).toBeGreaterThanOrEqual(theme.minNonTextContrast);
      });
    }
  }
});

// Remote carets and selections use the non-text contrast threshold.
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
      it(`${theme.selector} ${role} meets ${theme.minNonTextContrast}:1 on paper`, () => {
        expect(contrast(vars[`--${role}`], paper)).toBeGreaterThanOrEqual(
          theme.minNonTextContrast,
        );
      });
    }
  }
});
