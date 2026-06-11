import type { Country, GameMode, Question, RegionFilter } from '../types/country';
import { getCountriesByRegion } from '../data/loadCountries';
import type { FlagLevelConfig } from './flagLevelConfig';

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function buildPrompt(mode: GameMode, country: Country, reversePrompt = false): string {
  if (mode === 'flag' && reversePrompt) {
    return 'Which country does this flag belong to?';
  }

  switch (mode) {
    case 'flag':
      return `Which flag belongs to ${country.name}?`;
    case 'capital':
      return `What is the capital of ${country.name}?`;
    case 'outline':
      return 'Which country is this?';
    case 'map':
      return `Tap ${country.name} on the map`;
    default:
      return country.name;
  }
}

function filterTargetPool(pool: Country[], config: FlagLevelConfig): Country[] {
  const filtered = pool.filter((c) => c.areaKm2 >= config.minTargetAreaKm2);
  return filtered.length >= 4 ? filtered : pool;
}

function pickDistractors(
  pool: Country[],
  target: Country,
  config: FlagLevelConfig,
): Country[] {
  let distractorPool = pool.filter((c) => c.iso2 !== target.iso2);

  if (config.sameRegionDistractors) {
    const sameRegion = distractorPool.filter((c) => c.region === target.region);
    if (sameRegion.length >= 3) {
      distractorPool = sameRegion;
    }
  } else {
    const differentRegion = distractorPool.filter((c) => c.region !== target.region);
    if (differentRegion.length >= 3) {
      distractorPool = differentRegion;
    }
  }

  return shuffle(distractorPool).slice(0, 3);
}

export function generateFlagQuestion(
  region: RegionFilter,
  config: FlagLevelConfig,
  excludeIso2: string[] = [],
): Question | null {
  const regionPool = getCountriesByRegion(region).filter((c) => !excludeIso2.includes(c.iso2));
  const pool = filterTargetPool(regionPool, config);
  if (pool.length < 4) {
    return null;
  }

  const target = pickRandom(pool);
  const distractors = pickDistractors(regionPool, target, config);
  if (distractors.length < 3) {
    return null;
  }

  const options = shuffle([target, ...distractors]);
  const correctIndex = options.findIndex((c) => c.iso2 === target.iso2);

  return {
    target,
    options,
    correctIndex,
    prompt: buildPrompt('flag', target, config.reversePrompt),
    reversePrompt: config.reversePrompt,
  };
}

export function generateQuestion(
  mode: GameMode,
  region: RegionFilter,
  excludeIso2: string[] = [],
): Question | null {
  const pool = getCountriesByRegion(region).filter((c) => !excludeIso2.includes(c.iso2));
  if (pool.length < 4) {
    return null;
  }

  const target = pickRandom(pool);
  const distractorPool = pool.filter((c) => c.iso2 !== target.iso2);
  const distractors = shuffle(distractorPool).slice(0, 3);
  const options = shuffle([target, ...distractors]);
  const correctIndex = options.findIndex((c) => c.iso2 === target.iso2);

  return {
    target,
    options,
    correctIndex,
    prompt: buildPrompt(mode, target),
  };
}

export function generateQuestionBatch(
  mode: GameMode,
  region: RegionFilter,
  count: number,
  flagLevelConfig?: FlagLevelConfig,
): Question[] {
  const questions: Question[] = [];
  const used = new Set<string>();

  for (let i = 0; i < count; i += 1) {
    let attempts = 0;
    let question: Question | null = null;

    while (attempts < 20) {
      question =
        mode === 'flag' && flagLevelConfig
          ? generateFlagQuestion(region, flagLevelConfig, Array.from(used))
          : generateQuestion(mode, region, Array.from(used));

      if (question && !used.has(question.target.iso2)) {
        used.add(question.target.iso2);
        break;
      }
      attempts += 1;
    }

    if (question) {
      questions.push(question);
    }
  }

  return questions;
}
