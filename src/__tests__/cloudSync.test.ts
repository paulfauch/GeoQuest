import { mergeProgress, mergeStats } from '@/services/cloudSync';
import {
  createDefaultCapitalLevels,
  createDefaultEndlessBest,
  createDefaultFlagLevels,
  createDefaultMonumentLevels,
} from '@/types/regionProgress';

describe('cloudSync merge', () => {
  it('mergeProgress keeps max level per region', () => {
    const local = {
      flagLevels: createDefaultFlagLevels(),
      endlessBestByRegion: createDefaultEndlessBest(),
      capitalLevels: createDefaultCapitalLevels(),
      capitalEndlessBestByRegion: createDefaultEndlessBest(),
      outlineLevels: createDefaultFlagLevels(),
      outlineEndlessBestByRegion: createDefaultEndlessBest(),
      mapLevels: createDefaultFlagLevels(),
      mapEndlessBestByRegion: createDefaultEndlessBest(),
      monumentLevels: createDefaultMonumentLevels(),
      monumentEndlessBestByRegion: createDefaultEndlessBest(),
    };
    local.flagLevels.Europe = 3;
    local.endlessBestByRegion.Africa = 120;

    const remote = {
      ...local,
      flagLevels: { ...local.flagLevels, Europe: 5, Asia: 2 },
      endlessBestByRegion: { ...local.endlessBestByRegion, Africa: 80, Asia: 200 },
    };

    const merged = mergeProgress(local, remote);
    expect(merged.flagLevels.Europe).toBe(5);
    expect(merged.flagLevels.Asia).toBe(2);
    expect(merged.endlessBestByRegion.Africa).toBe(120);
    expect(merged.endlessBestByRegion.Asia).toBe(200);
  });

  it('mergeStats keeps max counters', () => {
    const local = {
      gamesPlayed: 10,
      totalCorrect: 50,
      totalAnswered: 60,
      bestStreak: 5,
    };
    const remote = {
      gamesPlayed: 8,
      totalCorrect: 55,
      totalAnswered: 58,
      bestStreak: 7,
    };

    const merged = mergeStats(local, remote);
    expect(merged.gamesPlayed).toBe(10);
    expect(merged.totalCorrect).toBe(55);
    expect(merged.totalAnswered).toBe(60);
    expect(merged.bestStreak).toBe(7);
  });
});
