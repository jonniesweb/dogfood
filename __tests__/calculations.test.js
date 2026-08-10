import {calculateAge, calculateFood, calculateTravelPlan} from '../src/calculations';

describe('dog food calculations', () => {
  test('calculates adult portions from the existing feeding tables', () => {
    const result = calculateFood('10', '2020-01-01', '2025-01-01');

    expect(result.raw).toBeCloseTo(100);
    expect(result.kibble).toBeCloseTo(84);
  });

  test('calculates puppy portions using interpolated values', () => {
    const result = calculateFood('20', '2024-10-01', '2025-01-01');

    expect(result.raw).toBeCloseTo(363.33, 1);
    expect(result.kibble).toBeCloseTo(308);
  });

  test('rejects missing, non-positive, and future dog details', () => {
    expect(calculateFood('', '2020-01-01', '2025-01-01')).toBeNull();
    expect(calculateFood('0', '2020-01-01', '2025-01-01')).toBeNull();
    expect(calculateFood('10', '2026-01-01', '2025-01-01')).toBeNull();
    expect(calculateAge('', '2025-01-01')).toBeNull();
  });
});

describe('travel packing calculations', () => {
  const food = {raw: 100, kibble: 80};

  test('counts travel days inclusively and splits a mixed diet', () => {
    const plan = calculateTravelPlan(food, '2025-06-01', '2025-06-03', 'mix');

    expect(plan.days).toBe(3);
    expect(plan.rawTotal).toBe(150);
    expect(plan.kibbleTotal).toBe(120);
    expect(plan.grandTotal).toBe(270);
  });

  test('packs a full kibble diet when selected', () => {
    const plan = calculateTravelPlan(food, '2025-06-01', '2025-06-01', 'kibble');

    expect(plan.days).toBe(1);
    expect(plan.rawTotal).toBe(0);
    expect(plan.kibbleTotal).toBe(80);
  });

  test('reports an end date before the start date', () => {
    expect(calculateTravelPlan(food, '2025-06-03', '2025-06-01', 'mix')).toEqual({
      error: 'End date must be on or after the start date.',
    });
  });
});
