export interface FlagLevelConfig {
  level: number;
  totalRounds: number;
  minTargetAreaKm2: number;
  minDistractorAreaKm2: number;
  sameRegionDistractors: boolean;
  similarAreaDistractors: boolean;
  reversePrompt: boolean;
  passAccuracy: number;
  scoreMultiplier: number;
  label: string;
  optionCount: number;
  timeLimitSec: number;
  outlineMaxRotation: 0 | 90 | 180 | 270;
}

const ROUNDS_BY_LEVEL = [8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15, 15, 15];

const PASS_BY_LEVEL = [60, 62, 63, 65, 65, 67, 68, 70, 70, 72, 73, 74, 75, 76, 77, 78, 79, 80, 80, 80];

const TARGET_AREA_BY_LEVEL = [
  2_000_000, 1_500_000, 1_000_000, 800_000, 500_000, 350_000, 200_000, 100_000, 50_000, 25_000,
  10_000, 5_000, 2_000, 1_000, 500, 200, 100, 50, 0, 0,
];

const DISTRACTOR_AREA_BY_LEVEL = [
  400_000, 300_000, 200_000, 150_000, 100_000, 70_000, 40_000, 20_000, 10_000, 5_000,
  2_000, 1_000, 500, 200, 100, 50, 20, 0, 0, 0,
];

function tierForLevel(level: number): string {
  if (level <= 3) return 'Beginner';
  if (level <= 7) return 'Intermediate';
  if (level <= 12) return 'Advanced';
  return 'Expert';
}

function optionCountForLevel(level: number): number {
  if (level <= 3) return 4;
  if (level <= 9) return 5;
  return 6;
}

function timeLimitForLevel(level: number): number {
  if (level <= 3) return 12;
  if (level <= 7) return 11;
  if (level <= 12) return 10;
  return 9;
}

function outlineRotationForLevel(level: number): 0 | 90 | 180 | 270 {
  if (level <= 2) return 0;
  if (level <= 5) return 90;
  if (level <= 9) return 180;
  return 270;
}

export function getFlagLevelConfig(level: number): FlagLevelConfig {
  const lv = Math.max(1, level);
  const idx = Math.min(lv - 1, 19);

  return {
    level: lv,
    totalRounds: ROUNDS_BY_LEVEL[idx],
    minTargetAreaKm2: TARGET_AREA_BY_LEVEL[idx],
    minDistractorAreaKm2: DISTRACTOR_AREA_BY_LEVEL[idx],
    sameRegionDistractors: lv >= 5,
    similarAreaDistractors: lv >= 4,
    reversePrompt: lv >= 8,
    passAccuracy: PASS_BY_LEVEL[idx],
    scoreMultiplier: Math.round((1 + (lv - 1) * 0.12) * 100) / 100,
    label: tierForLevel(lv),
    optionCount: optionCountForLevel(lv),
    timeLimitSec: timeLimitForLevel(lv),
    outlineMaxRotation: outlineRotationForLevel(lv),
  };
}

/** Endless ramps every 3 correct answers, up to level 20, with bonus multiplier on long runs. */
export function getEndlessFlagConfig(correctCount: number): FlagLevelConfig {
  const internalLevel = Math.min(1 + Math.floor(correctCount / 3), 20);
  const base = getFlagLevelConfig(internalLevel);
  const streakBonus = Math.floor(correctCount / 12) * 0.08;

  return {
    ...base,
    level: 0,
    totalRounds: 0,
    passAccuracy: 0,
    label: 'Endless',
    scoreMultiplier: Math.round((base.scoreMultiplier + streakBonus) * 100) / 100,
  };
}
