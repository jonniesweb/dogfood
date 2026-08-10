import dayjs from 'dayjs';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseIsoDate(value) {
  if (!value || !ISO_DATE_PATTERN.test(value)) {
    return null;
  }

  const parsed = dayjs(value);
  return parsed.isValid() && parsed.format('YYYY-MM-DD') === value ? parsed.startOf('day') : null;
}

export function formatIsoDate(value) {
  return dayjs(value).format('YYYY-MM-DD');
}

export function calendarDays(month) {
  const start = dayjs(month).startOf('month').startOf('week');
  return Array.from({length: 42}, (_, index) => start.add(index, 'day'));
}

export function isDateDisabled(date, minimumDate, maximumDate) {
  const minimum = parseIsoDate(minimumDate);
  const maximum = parseIsoDate(maximumDate);
  const candidate = dayjs(date).startOf('day');

  return Boolean((minimum && candidate.isBefore(minimum, 'day')) || (maximum && candidate.isAfter(maximum, 'day')));
}

export function monthHasSelectableDate(month, minimumDate, maximumDate) {
  const minimum = parseIsoDate(minimumDate);
  const maximum = parseIsoDate(maximumDate);
  const start = dayjs(month).startOf('month');
  const end = start.endOf('month');

  return Boolean((!minimum || !end.isBefore(minimum, 'day')) && (!maximum || !start.isAfter(maximum, 'day')));
}

export function initialCalendarMonth(value, minimumDate, maximumDate, today = dayjs()) {
  const minimum = parseIsoDate(minimumDate);
  const maximum = parseIsoDate(maximumDate);
  let initial = parseIsoDate(value) || dayjs(today).startOf('day');

  if (minimum && initial.isBefore(minimum, 'day')) {
    initial = minimum;
  }
  if (maximum && initial.isAfter(maximum, 'day')) {
    initial = maximum;
  }

  return initial.startOf('month');
}
