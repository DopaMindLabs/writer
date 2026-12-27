import { describe, it, expect } from 'vitest';
import { formatAnnotationTimestamp } from './formatAnnotationTimestamp';

// Tests run with TZ=UTC, so these are deterministic.
const now = new Date('2026-07-07T15:00:00Z');

describe('formatAnnotationTimestamp', () => {
  it('formats a same-day time in en-GB (24-hour)', () => {
    const at = new Date('2026-07-07T14:04:00Z').getTime();
    expect(formatAnnotationTimestamp(at, now, 'en')).toBe('14:04');
  });

  it('formats the previous calendar day as Yesterday', () => {
    const at = new Date('2026-07-06T09:00:00Z').getTime();
    expect(formatAnnotationTimestamp(at, now, 'en')).toBe('Yesterday');
  });

  it('formats an older annotation as a short date', () => {
    const at = new Date('2026-06-24T09:00:00Z').getTime();
    expect(formatAnnotationTimestamp(at, now, 'en')).toBe('24 Jun');
  });

  it('follows the app language', () => {
    const yesterday = new Date('2026-07-06T09:00:00Z').getTime();
    const older = new Date('2026-06-24T09:00:00Z').getTime();
    expect(formatAnnotationTimestamp(yesterday, now, 'de')).toBe('Gestern');
    expect(formatAnnotationTimestamp(older, now, 'es')).toBe('24 jun');
  });
});
