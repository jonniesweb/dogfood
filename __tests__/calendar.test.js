import dayjs from 'dayjs';

import {
  calendarDays,
  formatIsoDate,
  initialCalendarMonth,
  isDateDisabled,
  monthHasSelectableDate,
  parseIsoDate,
} from '../src/calendar';

describe('native calendar date handling', () => {
  test('strictly parses and formats ISO dates', () => {
    expect(formatIsoDate(parseIsoDate('2025-06-03'))).toBe('2025-06-03');
    expect(parseIsoDate('2025-02-31')).toBeNull();
    expect(parseIsoDate('June 3, 2025')).toBeNull();
  });

  test('creates a stable six-week calendar grid', () => {
    const days = calendarDays('2025-06-15');

    expect(days).toHaveLength(42);
    expect(formatIsoDate(days[0])).toBe('2025-06-01');
    expect(formatIsoDate(days[41])).toBe('2025-07-12');
  });

  test('enforces minimum and maximum selectable dates', () => {
    expect(isDateDisabled('2025-06-02', '2025-06-03', '2025-06-10')).toBe(true);
    expect(isDateDisabled('2025-06-03', '2025-06-03', '2025-06-10')).toBe(false);
    expect(isDateDisabled('2025-06-11', '2025-06-03', '2025-06-10')).toBe(true);
    expect(monthHasSelectableDate('2025-05-01', '2025-06-03', '2025-06-10')).toBe(false);
    expect(monthHasSelectableDate('2025-06-01', '2025-06-03', '2025-06-10')).toBe(true);
  });

  test('clamps the initially visible month to the allowed range', () => {
    expect(formatIsoDate(initialCalendarMonth('', '2026-04-10', undefined, dayjs('2025-01-15')))).toBe('2026-04-01');
    expect(formatIsoDate(initialCalendarMonth('', undefined, '2024-12-31', dayjs('2025-01-15')))).toBe('2024-12-01');
  });
});
