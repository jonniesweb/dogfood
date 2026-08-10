import dayjs from 'dayjs';

export const CUP_TO_GRAMS = 112;

const rawTable = [
  {min: 0, max: 5, puppy: [36, 73], adult: [50, 60]},
  {min: 5, max: 10, puppy: [91, 182], adult: [60, 100]},
  {min: 10, max: 25, puppy: [182, 454], adult: [100, 275]},
  {min: 25, max: 50, puppy: [454, 908], adult: [275, 550]},
  {min: 50, max: 75, puppy: [908, 1362], adult: [550, 800]},
  {min: 75, max: 100, puppy: [1362, 1816], adult: [800, 1000]},
  {min: 100, max: 125, puppy: [1816, 2270], adult: [1000, 1200]},
];

const kibbleTable = [
  {weight: 3, cups: {'2-4': 0.66, '4-8': 0.5, '8-12': 0.5, adult: 0.33}},
  {weight: 5, cups: {'2-4': 1, '4-8': 0.75, '8-12': 0.66, adult: 0.5}},
  {weight: 10, cups: {'2-4': 1.5, '4-8': 1.33, '8-12': 1.25, adult: 0.75}},
  {weight: 20, cups: {'2-4': 2.75, '4-8': 2.25, '8-12': 1.75, adult: 1.33}},
  {weight: 30, cups: {'2-4': 3.66, '4-8': 3, '8-12': 2.33, adult: 2}},
  {weight: 40, cups: {'2-4': 4.5, '4-8': 3.75, '8-12': 3, adult: 2.33}},
  {weight: 60, cups: {'4-8': 5.25, '8-12': 4.25, adult: 3.25}},
  {weight: 80, cups: {'4-8': 6.25, '8-12': 5, adult: 4}},
  {weight: 100, cups: {'8-12': 6, adult: 4.75}},
  {weight: 125, cups: {'8-12': 7, adult: 5.66}},
  {weight: 150, cups: {adult: 6.33}},
  {weight: 175, cups: {adult: 7.25}},
];

function interpolateRaw(weight, ageWeeks) {
  const range = rawTable.find(row => weight >= row.min && weight <= row.max);
  if (!range) {
    return 0;
  }

  const [minimum, maximum] = ageWeeks >= 44 ? range.adult : range.puppy;
  const position = (weight - range.min) / (range.max - range.min);
  return minimum + position * (maximum - minimum);
}

function interpolateKibble(weight, ageWeeks) {
  const months = ageWeeks / 4.345;
  let ageKey = 'adult';
  if (months < 4) {
    ageKey = '2-4';
  } else if (months < 8) {
    ageKey = '4-8';
  } else if (months < 12) {
    ageKey = '8-12';
  }

  const lower = [...kibbleTable].reverse().find(row => row.weight <= weight);
  const upper = kibbleTable.find(row => row.weight >= weight);
  if (!lower || !upper) {
    return 0;
  }

  if (lower.weight === upper.weight) {
    return (lower.cups[ageKey] || 0) * CUP_TO_GRAMS;
  }

  const position = (weight - lower.weight) / (upper.weight - lower.weight);
  const lowerValue = (lower.cups[ageKey] || 0) * CUP_TO_GRAMS;
  const upperValue = (upper.cups[ageKey] || 0) * CUP_TO_GRAMS;
  return lowerValue + position * (upperValue - lowerValue);
}

export function calculateAge(birthDate, referenceDate = dayjs()) {
  if (!birthDate) {
    return null;
  }

  const birth = dayjs(birthDate);
  const reference = dayjs(referenceDate);
  if (!birth.isValid() || birth.isAfter(reference)) {
    return null;
  }

  return {
    weeks: reference.diff(birth, 'week'),
    months: reference.diff(birth, 'month'),
  };
}

export function calculateFood(weightValue, birthDate, referenceDate = dayjs()) {
  const weight = Number.parseFloat(weightValue);
  const age = calculateAge(birthDate, referenceDate);
  if (!Number.isFinite(weight) || weight <= 0 || !age) {
    return null;
  }

  return {
    raw: interpolateRaw(weight, age.weeks),
    kibble: interpolateKibble(weight, age.weeks),
  };
}

export function calculateTravelPlan(food, startDate, endDate, mode = 'mix') {
  if (!food || !startDate || !endDate) {
    return null;
  }

  const start = dayjs(startDate);
  const end = dayjs(endDate);
  if (!start.isValid() || !end.isValid()) {
    return {error: 'Enter valid travel dates.'};
  }
  if (end.isBefore(start)) {
    return {error: 'End date must be on or after the start date.'};
  }

  const days = end.diff(start, 'day') + 1;
  const kibbleTotal = mode === 'kibble' ? food.kibble * days : (food.kibble / 2) * days;
  const rawTotal = mode === 'kibble' ? 0 : (food.raw / 2) * days;
  const grandTotal = kibbleTotal + rawTotal;

  return {
    days,
    rawTotal,
    kibbleTotal,
    kibbleCups: kibbleTotal / CUP_TO_GRAMS,
    grandTotal,
  };
}
