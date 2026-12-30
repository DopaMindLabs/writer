import { formatDocName } from './formatDocName';

describe('formatDocName', () => {
  const fixed = new Date('2024-01-08T14:30:00Z');

  it.each([
    ['replaces {{date}} with YYYY-MM-DD', 'Note {{date}}', 'Note 2024-01-08'],
    ['replaces {{datetime}} with YYYY-MM-DD HH:MM', 'At {{datetime}}', 'At 2024-01-08 14:30'],
    ['replaces {{day}} with weekday name', '{{day}}', 'Monday'],
    ['returns the pattern unchanged when no placeholders match', 'Untitled', 'Untitled'],
    ['replaces multiple placeholders in one call', '{{day}} · {{date}}', 'Monday · 2024-01-08'],
  ])('%s', (_title, pattern, expected) => {
    expect(formatDocName(pattern, fixed)).toBe(expected);
  });

  it('uses current date when no Date is passed', () => {
    vi.useFakeTimers({ now: fixed, toFake: ['Date'] });
    try {
      expect(formatDocName('plain')).toBe('plain');
      expect(formatDocName('{{datetime}}')).toBe('2024-01-08 14:30');
    } finally {
      vi.useRealTimers();
    }
  });
});
