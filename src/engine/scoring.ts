export const BASE_POINTS = 100;
export const STREAK_BONUS = 10;
export const FLAG_TIME_LIMIT_SEC = 10;
export const SPEED_BONUS_MAX = 50;

export function calculateSpeedBonus(timeRemainingSec: number, timeLimitSec = FLAG_TIME_LIMIT_SEC): number {
  if (timeRemainingSec <= 0) return 0;
  return Math.round((timeRemainingSec / timeLimitSec) * SPEED_BONUS_MAX);
}

export function calculatePoints(
  streak: number,
  multiplier = 1,
  timeRemainingSec?: number,
  timeLimitSec = FLAG_TIME_LIMIT_SEC,
): number {
  const base = Math.round((BASE_POINTS + streak * STREAK_BONUS) * multiplier);
  if (timeRemainingSec == null) return base;
  return base + calculateSpeedBonus(timeRemainingSec, timeLimitSec);
}

export function calculateAccuracy(correct: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}
