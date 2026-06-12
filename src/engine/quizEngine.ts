import type { Country, GameMode, Question, RegionFilter } from '../types/country';
import { getCountriesByRegion, getCountryByIso2 } from '../data/loadCountries';
import { getMonumentsByRegion } from '../data/loadMonuments';
import { getCountryPopularity } from '../data/countryPopularity';
import type { FlagLevelConfig } from './flagLevelConfig';
import { translate } from '../i18n';
import { getLocalizedCountryName } from '../i18n/countryLabels';
import type { SupportedLocale } from '../types/settings';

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

function buildPrompt(
  mode: GameMode,
  country: Country,
  reversePrompt = false,
  locale: SupportedLocale = 'en',
): string {
  if (mode === 'flag' && reversePrompt) {
    return translate(locale, 'prompt.flagReverse');
  }

  switch (mode) {
    case 'flag':
      return translate(locale, 'prompt.flag', {
        country: getLocalizedCountryName(country, locale),
      });
    case 'capital':
      return translate(locale, 'prompt.capital', {
        country: getLocalizedCountryName(country, locale),
      });
    case 'outline':
      return translate(locale, 'prompt.outline');
    case 'map':
      return translate(locale, 'prompt.map', {
        country: getLocalizedCountryName(country, locale),
      });
    case 'monument':
      return translate(locale, 'prompt.monument');
    default:
      return getLocalizedCountryName(country, locale);
  }
}

function usesPopularityFilter(config: FlagLevelConfig): boolean {
  return config.minTargetPopularity > 0;
}

function filterTargetPool(pool: Country[], config: FlagLevelConfig): Country[] {
  const minPool = Math.max(config.optionCount, 4);
  const filtered = usesPopularityFilter(config)
    ? pool.filter((c) => getCountryPopularity(c.iso2) >= config.minTargetPopularity)
    : pool.filter((c) => c.areaKm2 >= config.minTargetAreaKm2);
  return filtered.length >= minPool ? filtered : pool;
}

function pickDistractors(
  pool: Country[],
  target: Country,
  config: FlagLevelConfig,
): Country[] {
  const count = Math.max(3, config.optionCount - 1);
  let distractorPool = usesPopularityFilter(config)
    ? pool.filter(
        (c) =>
          c.iso2 !== target.iso2 && getCountryPopularity(c.iso2) >= config.minDistractorPopularity,
      )
    : pool.filter(
        (c) => c.iso2 !== target.iso2 && c.areaKm2 >= config.minDistractorAreaKm2,
      );

  if (distractorPool.length < count) {
    distractorPool = pool.filter((c) => c.iso2 !== target.iso2);
  }

  if (config.sameRegionDistractors) {
    const sameRegion = distractorPool.filter((c) => c.region === target.region);
    if (sameRegion.length >= count) {
      distractorPool = sameRegion;
    }
  } else {
    const differentRegion = distractorPool.filter((c) => c.region !== target.region);
    if (differentRegion.length >= count) {
      distractorPool = differentRegion;
    }
  }

  if (usesPopularityFilter(config) && config.similarAreaDistractors) {
    const targetPopularity = getCountryPopularity(target.iso2);
    const minPopularity = Math.max(config.minDistractorPopularity, targetPopularity - 20);
    const maxPopularity = targetPopularity + 20;
    const similar = distractorPool.filter((c) => {
      const popularity = getCountryPopularity(c.iso2);
      return popularity >= minPopularity && popularity <= maxPopularity;
    });
    if (similar.length >= count) {
      distractorPool = similar;
    }
  } else if (config.similarAreaDistractors && target.areaKm2 > 0) {
    const minArea = target.areaKm2 * 0.25;
    const maxArea = target.areaKm2 * 4;
    const similar = distractorPool.filter((c) => c.areaKm2 >= minArea && c.areaKm2 <= maxArea);
    if (similar.length >= count) {
      distractorPool = similar;
    }
  }

  return shuffle(distractorPool).slice(0, count);
}

function pickOutlineRotation(maxRotation: FlagLevelConfig['outlineMaxRotation']): number {
  if (maxRotation === 0) return 0;
  const allowed = [0, 90, 180, 270].filter((deg) => deg <= maxRotation);
  return allowed[Math.floor(Math.random() * allowed.length)];
}

export function generateOutlineQuestion(
  region: RegionFilter,
  config: FlagLevelConfig,
  excludeIso2: string[] = [],
  locale: SupportedLocale = 'en',
): Question | null {
  const regionPool = getCountriesByRegion(region).filter((c) => !excludeIso2.includes(c.iso2));
  const pool = filterTargetPool(regionPool, config);
  if (pool.length < config.optionCount) {
    return null;
  }

  const target = pickRandom(pool);
  const distractors = pickDistractors(regionPool, target, config);
  if (distractors.length < config.optionCount - 1) {
    return null;
  }

  const options = shuffle([target, ...distractors]);
  const correctIndex = options.findIndex((c) => c.iso2 === target.iso2);

  return {
    target,
    options,
    correctIndex,
    prompt: buildPrompt('outline', target, false, locale),
    outlineRotation: pickOutlineRotation(config.outlineMaxRotation),
  };
}

export function generateMonumentQuestion(
  region: RegionFilter,
  config: FlagLevelConfig,
  excludeIds: string[] = [],
  locale: SupportedLocale = 'en',
): Question | null {
  const regionPool = getCountriesByRegion(region);
  const monuments = getMonumentsByRegion(region).filter((m) => !excludeIds.includes(m.id));
  if (monuments.length === 0) {
    return null;
  }

  const countryPool = filterTargetPool(regionPool, config);
  const countryIsoSet = new Set(countryPool.map((c) => c.iso2));
  let monumentPool = monuments.filter((m) => countryIsoSet.has(m.countryIso2));
  if (monumentPool.length === 0) {
    monumentPool = monuments;
  }

  const monument = pickRandom(monumentPool);
  const target = getCountryByIso2(monument.countryIso2);
  if (!target) {
    return null;
  }

  const distractors = pickDistractors(regionPool, target, config);
  if (distractors.length < config.optionCount - 1) {
    return null;
  }

  const options = shuffle([target, ...distractors]);
  const correctIndex = options.findIndex((c) => c.iso2 === target.iso2);

  return {
    target,
    options,
    correctIndex,
    prompt: buildPrompt('monument', target, false, locale),
    monument,
    showMonumentName: config.level <= 4,
  };
}

export function generateMapQuestion(
  region: RegionFilter,
  config: FlagLevelConfig,
  excludeIso2: string[] = [],
  locale: SupportedLocale = 'en',
): Question | null {
  const regionPool = getCountriesByRegion(region).filter((c) => !excludeIso2.includes(c.iso2));
  const pool = filterTargetPool(regionPool, config);
  if (pool.length === 0) {
    return null;
  }

  const target = pickRandom(pool);

  return {
    target,
    options: [target],
    correctIndex: 0,
    prompt: buildPrompt('map', target, false, locale),
  };
}

export function generateCapitalQuestion(
  region: RegionFilter,
  config: FlagLevelConfig,
  excludeIso2: string[] = [],
  locale: SupportedLocale = 'en',
): Question | null {
  const regionPool = getCountriesByRegion(region).filter((c) => !excludeIso2.includes(c.iso2));
  const pool = filterTargetPool(regionPool, config);
  if (pool.length < config.optionCount) {
    return null;
  }

  const target = pickRandom(pool);
  const distractors = pickDistractors(regionPool, target, config);
  if (distractors.length < config.optionCount - 1) {
    return null;
  }

  const options = shuffle([target, ...distractors]);
  const correctIndex = options.findIndex((c) => c.iso2 === target.iso2);

  return {
    target,
    options,
    correctIndex,
    prompt: buildPrompt('capital', target, false, locale),
  };
}

export function generateFlagQuestion(
  region: RegionFilter,
  config: FlagLevelConfig,
  excludeIso2: string[] = [],
  locale: SupportedLocale = 'en',
): Question | null {
  const regionPool = getCountriesByRegion(region).filter((c) => !excludeIso2.includes(c.iso2));
  const pool = filterTargetPool(regionPool, config);
  if (pool.length < config.optionCount) {
    return null;
  }

  const target = pickRandom(pool);
  const distractors = pickDistractors(regionPool, target, config);
  if (distractors.length < config.optionCount - 1) {
    return null;
  }

  const options = shuffle([target, ...distractors]);
  const correctIndex = options.findIndex((c) => c.iso2 === target.iso2);

  return {
    target,
    options,
    correctIndex,
    prompt: buildPrompt('flag', target, config.reversePrompt, locale),
    reversePrompt: config.reversePrompt,
  };
}

export function generateQuestion(
  mode: GameMode,
  region: RegionFilter,
  excludeIso2: string[] = [],
  locale: SupportedLocale = 'en',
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
    prompt: buildPrompt(mode, target, false, locale),
  };
}

export function generateQuestionBatch(
  mode: GameMode,
  region: RegionFilter,
  count: number,
  flagLevelConfig?: FlagLevelConfig,
  locale: SupportedLocale = 'en',
): Question[] {
  const questions: Question[] = [];
  const used = new Set<string>();

  for (let i = 0; i < count; i += 1) {
    let attempts = 0;
    let question: Question | null = null;

    while (attempts < 20) {
      if (flagLevelConfig && mode === 'flag') {
        question = generateFlagQuestion(region, flagLevelConfig, Array.from(used), locale);
      } else if (flagLevelConfig && mode === 'capital') {
        question = generateCapitalQuestion(region, flagLevelConfig, Array.from(used), locale);
      } else if (flagLevelConfig && mode === 'outline') {
        question = generateOutlineQuestion(region, flagLevelConfig, Array.from(used), locale);
      } else if (flagLevelConfig && mode === 'map') {
        question = generateMapQuestion(region, flagLevelConfig, Array.from(used), locale);
      } else if (flagLevelConfig && mode === 'monument') {
        question = generateMonumentQuestion(region, flagLevelConfig, Array.from(used), locale);
      } else {
        question = generateQuestion(mode, region, Array.from(used), locale);
      }

      const dedupeKey =
        mode === 'monument' && question?.monument ? question.monument.id : question?.target.iso2;
      if (question && dedupeKey && !used.has(dedupeKey)) {
        used.add(dedupeKey);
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
