import {
  calculateAccuracy,
  calculatePoints,
  calculateSpeedBonus,
  BASE_POINTS,
  STREAK_BONUS,
  SPEED_BONUS_MAX,
} from '@/engine/scoring';

describe('scoring', () => {
  it('calculateSpeedBonus scales with remaining time', () => {
    expect(calculateSpeedBonus(0)).toBe(0);
    expect(calculateSpeedBonus(5, 10)).toBe(Math.round(SPEED_BONUS_MAX / 2));
    expect(calculateSpeedBonus(10, 10)).toBe(SPEED_BONUS_MAX);
  });

  it('calculatePoints applies streak bonus', () => {
    expect(calculatePoints(0)).toBe(BASE_POINTS);
    expect(calculatePoints(2)).toBe(BASE_POINTS + 2 * STREAK_BONUS);
  });

  it('calculatePoints adds speed bonus when timed', () => {
    const points = calculatePoints(1, 1, 10, 10);
    expect(points).toBe(BASE_POINTS + STREAK_BONUS + SPEED_BONUS_MAX);
  });

  it('calculateAccuracy rounds percentage', () => {
    expect(calculateAccuracy(0, 0)).toBe(0);
    expect(calculateAccuracy(8, 10)).toBe(80);
    expect(calculateAccuracy(1, 3)).toBe(33);
  });
});
