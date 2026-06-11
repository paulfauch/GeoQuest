import { generateQuestionBatch } from '@/engine/quizEngine';
import { getFlagLevelConfig } from '@/engine/flagLevelConfig';

describe('quizEngine', () => {
  it('generateQuestionBatch returns unique targets for flag level mode', () => {
    const config = getFlagLevelConfig(1);
    const questions = generateQuestionBatch('flag', 'Europe', config.totalRounds, config, 'en');

    expect(questions.length).toBeGreaterThan(0);
    expect(questions.length).toBeLessThanOrEqual(config.totalRounds);

    const isoSet = new Set(questions.map((q) => q.target.iso2));
    expect(isoSet.size).toBe(questions.length);

    for (const q of questions) {
      expect(q.options.length).toBeGreaterThanOrEqual(4);
      expect(q.options[q.correctIndex].iso2).toBe(q.target.iso2);
      expect(q.prompt.length).toBeGreaterThan(0);
    }
  });

  it('generateQuestionBatch works for capital mode without duplicates', () => {
    const config = getFlagLevelConfig(2);
    const questions = generateQuestionBatch('capital', 'World', 5, config, 'en');

    expect(questions.length).toBe(5);
    const isoSet = new Set(questions.map((q) => q.target.iso2));
    expect(isoSet.size).toBe(5);
  });
});
