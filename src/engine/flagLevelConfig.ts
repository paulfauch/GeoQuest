export interface FlagLevelConfig {
  level: number;
  totalRounds: number;
  minTargetAreaKm2: number;
  sameRegionDistractors: boolean;
  reversePrompt: boolean;
  passAccuracy: number;
  scoreMultiplier: number;
  label: string;
}

export function getFlagLevelConfig(level: number): FlagLevelConfig {
  const lv = Math.max(1, level);

  if (lv <= 2) {
    return {
      level: lv,
      totalRounds: 8,
      minTargetAreaKm2: lv === 1 ? 1_000_000 : 750_000,
      sameRegionDistractors: false,
      reversePrompt: false,
      passAccuracy: 60,
      scoreMultiplier: 1,
      label: 'Beginner',
    };
  }

  if (lv <= 5) {
    return {
      level: lv,
      totalRounds: 10,
      minTargetAreaKm2: lv === 3 ? 500_000 : lv === 4 ? 200_000 : 100_000,
      sameRegionDistractors: lv >= 4,
      reversePrompt: false,
      passAccuracy: 65,
      scoreMultiplier: 1 + (lv - 1) * 0.15,
      label: 'Intermediate',
    };
  }

  if (lv <= 8) {
    return {
      level: lv,
      totalRounds: 12,
      minTargetAreaKm2: lv === 6 ? 50_000 : lv === 7 ? 10_000 : 0,
      sameRegionDistractors: true,
      reversePrompt: lv >= 7,
      passAccuracy: 70,
      scoreMultiplier: 1 + (lv - 1) * 0.15,
      label: 'Advanced',
    };
  }

  return {
    level: lv,
    totalRounds: Math.min(12 + Math.floor((lv - 9) / 2), 15),
    minTargetAreaKm2: 0,
    sameRegionDistractors: true,
    reversePrompt: true,
    passAccuracy: 75,
    scoreMultiplier: 1 + (lv - 1) * 0.15,
    label: 'Expert',
  };
}

/** Fixed endless difficulty — ramps internally, no level shown to the player. */
export function getEndlessFlagConfig(correctCount: number): FlagLevelConfig {
  const internalLevel = Math.min(1 + Math.floor(correctCount / 5), 10);
  const base = getFlagLevelConfig(internalLevel);
  return {
    ...base,
    level: 0,
    totalRounds: 0,
    passAccuracy: 0,
    label: 'Endless',
  };
}
