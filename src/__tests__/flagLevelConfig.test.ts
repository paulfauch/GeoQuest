import { getFlagLevelConfig } from '@/engine/flagLevelConfig';

describe('flagLevelConfig', () => {
  it('uses score thresholds instead of accuracy for level progression', () => {
    const level1 = getFlagLevelConfig(1);
    const level10 = getFlagLevelConfig(10);

    expect(level1.passScore).toBe(864);
    expect(level10.passScore).toBeGreaterThan(level1.passScore);
  });
});
