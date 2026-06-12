import { MAX_FLAG_LEVEL } from '@/types/flagMode';

export interface FlagLevelConfig {
  level: number;
  totalRounds: number;
  minTargetAreaKm2: number;
  minDistractorAreaKm2: number;
  /** When > 0, targets are filtered by popularity instead of area (beginner levels). */
  minTargetPopularity: number;
  minDistractorPopularity: number;
  sameRegionDistractors: boolean;
  similarAreaDistractors: boolean;
  reversePrompt: boolean;
  passScore: number;
  scoreMultiplier: number;
  label: string;
  optionCount: number;
  timeLimitSec: number;
  outlineMaxRotation: 0 | 90 | 180 | 270;
}

/** 10 levels — sampled from the former 20-level curve (every 2nd step). */
const ROUNDS_BY_LEVEL = [8, 9, 10, 11, 12, 13, 14, 15, 15, 15];

function passScoreForLevel(level: number): number {
  const lv = Math.max(1, Math.min(level, MAX_FLAG_LEVEL));
  const idx = lv - 1;
  const rounds = ROUNDS_BY_LEVEL[idx];
  const multiplier = Math.round((1 + (lv - 1) * 0.22) * 100) / 100;
  const baseSum = rounds * 100 + (10 * rounds * (rounds - 1)) / 2;
  const perfect = Math.round(baseSum * multiplier);
  return Math.round(perfect * 0.8);
}

const TARGET_AREA_BY_LEVEL = [
  0, 0, 500_000, 200_000, 50_000, 10_000, 2_000, 500, 100, 0,
];

const DISTRACTOR_AREA_BY_LEVEL = [0, 0, 100_000, 40_000, 10_000, 2_000, 500, 100, 20, 0];

/** Beginner levels pick well-known countries; later levels ramp by area. */
const TARGET_POPULARITY_BY_LEVEL = [75, 58, 0, 0, 0, 0, 0, 0, 0, 0];
const DISTRACTOR_POPULARITY_BY_LEVEL = [50, 40, 0, 0, 0, 0, 0, 0, 0, 0];

function tierForLevel(level: number): string {
  if (level <= 2) return 'Beginner';
  if (level <= 4) return 'Intermediate';
  if (level <= 7) return 'Advanced';
  return 'Expert';
}

function optionCountForLevel(level: number): number {
  if (level <= 4) return 4;
  return 6;
}

function timeLimitForLevel(level: number): number {
  if (level <= 2) return 12;
  if (level <= 5) return 11;
  if (level <= 8) return 10;
  return 9;
}

function outlineRotationForLevel(level: number): 0 | 90 | 180 | 270 {
  if (level <= 1) return 0;
  if (level <= 3) return 90;
  if (level <= 6) return 180;
  return 270;
}

export function getFlagLevelConfig(level: number): FlagLevelConfig {
  const lv = Math.max(1, Math.min(level, MAX_FLAG_LEVEL));
  const idx = lv - 1;

  return {
    level: lv,
    totalRounds: ROUNDS_BY_LEVEL[idx],
    minTargetAreaKm2: TARGET_AREA_BY_LEVEL[idx],
    minDistractorAreaKm2: DISTRACTOR_AREA_BY_LEVEL[idx],
    minTargetPopularity: TARGET_POPULARITY_BY_LEVEL[idx],
    minDistractorPopularity: DISTRACTOR_POPULARITY_BY_LEVEL[idx],
    sameRegionDistractors: lv >= 3,
    similarAreaDistractors: lv >= 2,
    reversePrompt: lv >= 4,
    passScore: passScoreForLevel(lv),
    scoreMultiplier: Math.round((1 + (lv - 1) * 0.22) * 100) / 100,
    label: tierForLevel(lv),
    optionCount: optionCountForLevel(lv),
    timeLimitSec: timeLimitForLevel(lv),
    outlineMaxRotation: outlineRotationForLevel(lv),
  };
}

/** Endless ramps every 3 correct answers, up to max level, with bonus multiplier on long runs. */
export function getEndlessFlagConfig(correctCount: number): FlagLevelConfig {
  const internalLevel = Math.min(1 + Math.floor(correctCount / 3), MAX_FLAG_LEVEL);
  const base = getFlagLevelConfig(internalLevel);
  const streakBonus = Math.floor(correctCount / 12) * 0.08;

  return {
    ...base,
    level: 0,
    totalRounds: 0,
    passScore: 0,
    label: 'Endless',
    scoreMultiplier: Math.round((base.scoreMultiplier + streakBonus) * 100) / 100,
  };
}
