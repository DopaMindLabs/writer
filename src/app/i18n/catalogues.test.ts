import { resources, supportedLngs } from './resources';

type Catalogue = Record<string, string>;

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;

const entriesOf = (value: unknown, path = ''): [key: string, label: string][] => {
  if (typeof value === 'string') return [[path, value]];
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, child]) =>
    entriesOf(child, path ? `${path}.${key}` : key),
  );
};

const flatten = (namespaces: unknown): Catalogue => Object.fromEntries(entriesOf(namespaces));

const english = flatten(resources.en);
const englishKeys = Object.keys(english);

const pluralBases = englishKeys
  .filter((key) => key.endsWith('_other'))
  .map((key) => key.replace(PLURAL_SUFFIX, ''));

const takesCount = (key: string): boolean =>
  pluralBases.includes(key.replace(PLURAL_SUFFIX, ''));

const isPluralForm = (key: string): boolean => PLURAL_SUFFIX.test(key) && takesCount(key);

/** `{{name}}` slots and markup tags. A plural form may spell its number out. */
const slots = (key: string, text: string): string[] =>
  [...new Set(text.match(/\{\{\s*\w+\s*\}\}|<\/?\w+>/g))]
    .filter((slot) => !(takesCount(key) && slot === '{{count}}'))
    .sort();

const requiredPluralForms = (language: string): Set<string> => {
  const rules = new Intl.PluralRules(language);
  return new Set(Array.from({ length: 1001 }, (_, count) => rules.select(count)));
};

const translations = supportedLngs.filter((language) => language !== 'en');

describe.each(translations)('%s catalogue', (language) => {
  const catalogue = flatten(resources[language]);

  it('translates every English label', () => {
    const missing = englishKeys.filter(
      (key) => !(key in catalogue) || (english[key] !== '' && !catalogue[key].trim()),
    );
    expect(missing).toEqual([]);
  });

  it('holds no label that English no longer has', () => {
    const leftover = Object.keys(catalogue).filter(
      (key) => !(key in english) && !isPluralForm(key),
    );
    expect(leftover).toEqual([]);
  });

  it('keeps the same placeholders and markup as English', () => {
    const changed = englishKeys.filter(
      (key) =>
        slots(key, catalogue[key] ?? '').join() !== slots(key, english[key]).join(),
    );
    expect(changed).toEqual([]);
  });

  it('has the plural forms its grammar needs', () => {
    const missing = pluralBases.flatMap((base) =>
      [...requiredPluralForms(language)]
        .filter((form) => !(`${base}_${form}` in catalogue))
        // i18next falls back to the bare key for the singular.
        .filter((form) => !(form === 'one' && base in catalogue))
        .map((form) => `${base}_${form}`),
    );
    expect(missing).toEqual([]);
  });
});
