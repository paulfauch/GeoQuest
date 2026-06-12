import { generateMonumentQuestion, generateQuestionBatch } from '@/engine/quizEngine';
import { getFlagLevelConfig } from '@/engine/flagLevelConfig';
import { getCountryPopularity } from '@/data/countryPopularity';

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

  it('level 1 targets popular countries instead of large ones', () => {
    const config = getFlagLevelConfig(1);
    const questions = generateQuestionBatch('flag', 'World', 20, config, 'en');

    expect(questions.length).toBeGreaterThan(0);

    for (const q of questions) {
      expect(getCountryPopularity(q.target.iso2)).toBeGreaterThanOrEqual(config.minTargetPopularity);
    }

    const largeOnlyWouldInclude = questions.every((q) => q.target.areaKm2 >= 2_000_000);
    expect(largeOnlyWouldInclude).toBe(false);
  });

  it('generateMonumentQuestion returns valid monument question', () => {
    const config = getFlagLevelConfig(3);
    const question = generateMonumentQuestion('Europe', config, [], 'en');

    expect(question).not.toBeNull();
    expect(question!.monument).toBeDefined();
    expect(question!.monument!.id.length).toBeGreaterThan(0);
    expect(question!.options.length).toBeGreaterThanOrEqual(4);
    expect(question!.options[question!.correctIndex].iso2).toBe(question!.target.iso2);
    expect(question!.showMonumentName).toBe(true);
    expect(question!.prompt).toContain('monument');
  });

  it('generateMonumentQuestion hides name on advanced levels', () => {
    const config = getFlagLevelConfig(5);
    const question = generateMonumentQuestion('World', config, [], 'en');

    expect(question).not.toBeNull();
    expect(question!.showMonumentName).toBe(false);
  });

  it('generateQuestionBatch returns unique monuments for monument mode', () => {
    const config = getFlagLevelConfig(2);
    const questions = generateQuestionBatch('monument', 'World', 5, config, 'en');

    expect(questions.length).toBe(5);
    const ids = new Set(questions.map((q) => q.monument?.id));
    expect(ids.size).toBe(5);
  });
});
