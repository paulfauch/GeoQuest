import { create } from 'zustand';
import type { GameMode, Question, RegionFilter } from '../types/country';
import { TOTAL_ROUNDS } from '../types/country';
import type { QuizPlayMode } from '../types/flagMode';
import { ENDLESS_MAX_FAILS } from '../types/flagMode';
import { calculatePoints } from '../engine/scoring';
import { FLAG_TIME_LIMIT_SEC } from '../engine/scoring';
import { getEndlessFlagConfig, getFlagLevelConfig, type FlagLevelConfig } from '../engine/flagLevelConfig';
import { useProgressStore } from './progressStore';
import { useSettingsStore } from './settingsStore';

interface AnswerRecord {
  question: Question;
  selectedIndex: number;
  correct: boolean;
}

export interface StartGameOptions {
  flagLevel?: number;
  flagPlayMode?: QuizPlayMode;
  capitalLevel?: number;
  capitalPlayMode?: QuizPlayMode;
  outlineLevel?: number;
  outlinePlayMode?: QuizPlayMode;
  mapLevel?: number;
  mapPlayMode?: QuizPlayMode;
  monumentLevel?: number;
  monumentPlayMode?: QuizPlayMode;
}

type LeveledGameMode = 'flag' | 'capital' | 'outline' | 'map' | 'monument';

interface GameState {
  mode: GameMode | null;
  region: RegionFilter;
  questions: Question[];
  currentRound: number;
  totalRounds: number;
  level: number | null;
  passScore: number | null;
  scoreMultiplier: number;
  timeLimitSec: number;
  isEndless: boolean;
  playMode: QuizPlayMode | null;
  failCount: number;
  score: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  answers: AnswerRecord[];
  isFinished: boolean;
  lastStartOptions: StartGameOptions | null;

  setRegion: (region: RegionFilter) => void;
  startGame: (mode: GameMode, options?: StartGameOptions) => void;
  submitAnswer: (selectedIndex: number, timeRemainingSec?: number) => void;
  submitMapPin: (correct: boolean) => void;
  reset: () => void;
}

const LEVELED_MODES: LeveledGameMode[] = ['flag', 'capital', 'outline', 'map', 'monument'];

function isLeveledMode(mode: GameMode): mode is LeveledGameMode {
  return LEVELED_MODES.includes(mode as LeveledGameMode);
}

function usesTimedScoring(mode: GameMode | null): boolean {
  return mode === 'flag' || mode === 'capital';
}

function getPlayMode(mode: GameMode, options?: StartGameOptions): QuizPlayMode | null {
  switch (mode) {
    case 'flag':
      return options?.flagPlayMode ?? 'level';
    case 'capital':
      return options?.capitalPlayMode ?? 'level';
    case 'outline':
      return options?.outlinePlayMode ?? 'level';
    case 'map':
      return options?.mapPlayMode ?? 'level';
    case 'monument':
      return options?.monumentPlayMode ?? 'level';
    default:
      return null;
  }
}

function getMaxUnlockedLevel(mode: LeveledGameMode, region: RegionFilter): number {
  const progress = useProgressStore.getState();
  switch (mode) {
    case 'flag':
      return progress.getFlagLevel(region);
    case 'capital':
      return progress.getCapitalLevel(region);
    case 'outline':
      return progress.getOutlineLevel(region);
    case 'map':
      return progress.getMapLevel(region);
    case 'monument':
      return progress.getMonumentLevel(region);
  }
}

function getChosenLevel(
  mode: LeveledGameMode,
  region: RegionFilter,
  options?: StartGameOptions,
): number | undefined {
  switch (mode) {
    case 'flag':
      return options?.flagLevel ?? getMaxUnlockedLevel(mode, region);
    case 'capital':
      return options?.capitalLevel ?? getMaxUnlockedLevel(mode, region);
    case 'outline':
      return options?.outlineLevel ?? getMaxUnlockedLevel(mode, region);
    case 'map':
      return options?.mapLevel ?? getMaxUnlockedLevel(mode, region);
    case 'monument':
      return options?.monumentLevel ?? getMaxUnlockedLevel(mode, region);
  }
}

function appendNextLeveledQuestion(
  mode: LeveledGameMode,
  questions: Question[],
  region: RegionFilter,
  config: FlagLevelConfig,
): Question[] {
  const {
    generateFlagQuestion,
    generateCapitalQuestion,
    generateOutlineQuestion,
    generateMapQuestion,
    generateMonumentQuestion,
  } = require('../engine/quizEngine') as typeof import('../engine/quizEngine');
  const locale = useSettingsStore.getState().locale;

  const generate =
    mode === 'capital'
      ? generateCapitalQuestion
      : mode === 'outline'
        ? generateOutlineQuestion
        : mode === 'map'
          ? generateMapQuestion
          : mode === 'monument'
            ? generateMonumentQuestion
            : generateFlagQuestion;

  const used =
    mode === 'monument'
      ? questions.map((q) => q.monument?.id).filter((id): id is string => Boolean(id))
      : questions.map((q) => q.target.iso2);
  let nextQuestion = generate(region, config, used, locale);
  if (!nextQuestion) {
    nextQuestion = generate(region, config, [], locale);
  }
  if (!nextQuestion && region !== 'World') {
    nextQuestion = generate('World', config, used, locale);
  }
  return nextQuestion ? [...questions, nextQuestion] : questions;
}

function buildInitialQuestions(
  mode: GameMode,
  region: RegionFilter,
  totalRounds: number,
  levelConfig?: FlagLevelConfig,
  isEndless = false,
): Question[] {
  const {
    generateQuestionBatch,
    generateFlagQuestion,
    generateCapitalQuestion,
    generateOutlineQuestion,
    generateMapQuestion,
    generateMonumentQuestion,
  } = require('../engine/quizEngine') as typeof import('../engine/quizEngine');
  const locale = useSettingsStore.getState().locale;

  if (isLeveledMode(mode) && levelConfig && isEndless) {
    const generate =
      mode === 'capital'
        ? generateCapitalQuestion
        : mode === 'outline'
          ? generateOutlineQuestion
          : mode === 'map'
            ? generateMapQuestion
            : mode === 'monument'
              ? generateMonumentQuestion
              : generateFlagQuestion;
    const question = generate(region, levelConfig, [], locale);
    if (question) return [question];
    const fallback = generate('World', levelConfig, [], locale);
    return fallback ? [fallback] : [];
  }

  if (isLeveledMode(mode) && levelConfig) {
    let questions = generateQuestionBatch(mode, region, totalRounds, levelConfig, locale);
    if (questions.length === 0 && region !== 'World') {
      questions = generateQuestionBatch(mode, 'World', totalRounds, levelConfig, locale);
    }
    return questions;
  }

  let questions = generateQuestionBatch(mode, region, totalRounds, levelConfig, locale);
  if (questions.length === 0 && region !== 'World') {
    questions = generateQuestionBatch(mode, 'World', totalRounds, levelConfig, locale);
  }
  return questions;
}

function resolveLevelConfig(
  mode: GameMode,
  region: RegionFilter,
  options?: StartGameOptions,
  isEndless = false,
): {
  levelConfig?: FlagLevelConfig;
  level: number | null;
  passScore: number | null;
  totalRounds: number;
  scoreMultiplier: number;
  timeLimitSec: number;
} {
  if (!isLeveledMode(mode)) {
    return {
      level: null,
      passScore: null,
      totalRounds: TOTAL_ROUNDS,
      scoreMultiplier: 1,
      timeLimitSec: FLAG_TIME_LIMIT_SEC,
    };
  }

  if (isEndless) {
    const levelConfig = getEndlessFlagConfig(0);
    return {
      levelConfig,
      level: null,
      passScore: null,
      totalRounds: 1,
      scoreMultiplier: levelConfig.scoreMultiplier,
      timeLimitSec: levelConfig.timeLimitSec,
    };
  }

  const maxUnlocked = getMaxUnlockedLevel(mode, region);
  const chosenLevel = Math.min(Math.max(1, getChosenLevel(mode, region, options) ?? maxUnlocked), maxUnlocked);
  const levelConfig = getFlagLevelConfig(chosenLevel);

  return {
    levelConfig,
    level: chosenLevel,
    passScore: levelConfig.passScore,
    totalRounds: levelConfig.totalRounds,
    scoreMultiplier: levelConfig.scoreMultiplier,
    timeLimitSec: levelConfig.timeLimitSec,
  };
}

function endlessDifficultyPatch(correctCount: number): Pick<GameState, 'scoreMultiplier' | 'timeLimitSec'> {
  const config = getEndlessFlagConfig(correctCount);
  return {
    scoreMultiplier: config.scoreMultiplier,
    timeLimitSec: config.timeLimitSec,
  };
}

function finishLeveledEndless(
  mode: LeveledGameMode,
  correct: boolean,
  state: GameState,
  question: Question,
): Partial<GameState> {
  const {
    questions,
    currentRound,
    streak,
    score,
    bestStreak,
    correctCount,
    answers,
    region,
    failCount,
    scoreMultiplier,
  } = state;

  const newStreak = correct ? streak + 1 : 0;
  const newCorrectCount = correctCount + (correct ? 1 : 0);
  const newFailCount = correct ? failCount : failCount + 1;
  const points = correct ? calculatePoints(streak, scoreMultiplier) : 0;
  const nextRound = currentRound + 1;
  let finished = false;
  let nextQuestions = questions;
  let difficultyPatch: Pick<GameState, 'scoreMultiplier' | 'timeLimitSec'> = {};

  if (newFailCount >= ENDLESS_MAX_FAILS) {
    finished = true;
  } else {
    const config = getEndlessFlagConfig(newCorrectCount);
    nextQuestions = appendNextLeveledQuestion(mode, questions, region, config);
    difficultyPatch = endlessDifficultyPatch(newCorrectCount);
  }

  return {
    questions: nextQuestions,
    score: score + points,
    streak: newStreak,
    bestStreak: Math.max(bestStreak, newStreak),
    correctCount: newCorrectCount,
    failCount: newFailCount,
    answers: [
      ...answers,
      { question, selectedIndex: correct ? question.correctIndex : -1, correct },
    ],
    currentRound: nextRound,
    isFinished: finished,
    ...difficultyPatch,
  };
}

export const useGameStore = create<GameState>((set, get) => ({
  mode: null,
  region: 'World',
  questions: [],
  currentRound: 0,
  totalRounds: TOTAL_ROUNDS,
  level: null,
  passScore: null,
  scoreMultiplier: 1,
  timeLimitSec: FLAG_TIME_LIMIT_SEC,
  isEndless: false,
  playMode: null,
  failCount: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  correctCount: 0,
  answers: [],
  isFinished: false,
  lastStartOptions: null,

  setRegion: (region) => set({ region }),

  startGame: (mode, options) => {
    const { region } = get();
    const playMode = getPlayMode(mode, options);
    const isEndless = playMode === 'endless';
    const { levelConfig, level, passScore, totalRounds, scoreMultiplier, timeLimitSec } = resolveLevelConfig(
      mode,
      region,
      options,
      isEndless,
    );

    let questions = buildInitialQuestions(mode, region, totalRounds, levelConfig, isEndless);
    if (questions.length === 0 && region !== 'World' && isLeveledMode(mode) && levelConfig) {
      questions = buildInitialQuestions(mode, 'World', totalRounds, levelConfig, isEndless);
    }

    set({
      mode,
      questions,
      currentRound: 0,
      totalRounds,
      level,
      passScore,
      scoreMultiplier,
      timeLimitSec,
      isEndless,
      playMode,
      failCount: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      correctCount: 0,
      answers: [],
      isFinished: false,
      lastStartOptions: options ?? null,
    });
  },

  submitAnswer: (selectedIndex, timeRemainingSec) => {
    const state = get();
    const {
      mode,
      questions,
      currentRound,
      streak,
      score,
      bestStreak,
      correctCount,
      answers,
      totalRounds,
      scoreMultiplier,
      timeLimitSec,
      isEndless,
      region,
      failCount,
    } = state;

    const question = questions[currentRound];
    if (!question || !mode) return;

    const correct = selectedIndex >= 0 && selectedIndex === question.correctIndex;
    const newStreak = correct ? streak + 1 : 0;
    const newCorrectCount = correctCount + (correct ? 1 : 0);
    const newFailCount = correct ? failCount : failCount + 1;
    const points = correct
      ? calculatePoints(
          streak,
          scoreMultiplier,
          usesTimedScoring(mode) ? timeRemainingSec : undefined,
          timeLimitSec,
        )
      : 0;

    const nextRound = currentRound + 1;
    let finished = !isEndless && nextRound >= totalRounds;
    let nextQuestions = questions;
    let difficultyPatch: Pick<GameState, 'scoreMultiplier' | 'timeLimitSec'> = {};

    if (isLeveledMode(mode) && isEndless) {
      if (newFailCount >= ENDLESS_MAX_FAILS) {
        finished = true;
      } else {
        const config = getEndlessFlagConfig(newCorrectCount);
        nextQuestions = appendNextLeveledQuestion(mode, questions, region, config);
        difficultyPatch = endlessDifficultyPatch(newCorrectCount);
      }
    }

    set({
      questions: nextQuestions,
      score: score + points,
      streak: newStreak,
      bestStreak: Math.max(bestStreak, newStreak),
      correctCount: newCorrectCount,
      failCount: newFailCount,
      answers: [...answers, { question, selectedIndex, correct }],
      currentRound: nextRound,
      isFinished: finished,
      ...difficultyPatch,
    });
  },

  submitMapPin: (correct) => {
    const state = get();
    const { mode, questions, currentRound, totalRounds, isEndless } = state;
    const question = questions[currentRound];
    if (!question || !mode) return;

    if (isLeveledMode(mode) && isEndless) {
      set(finishLeveledEndless(mode, correct, state, question));
      return;
    }

    const { streak, score, bestStreak, correctCount, answers, scoreMultiplier } = state;
    const newStreak = correct ? streak + 1 : 0;
    const points = correct ? calculatePoints(streak, scoreMultiplier) : 0;
    const nextRound = currentRound + 1;

    set({
      score: score + points,
      streak: newStreak,
      bestStreak: Math.max(bestStreak, newStreak),
      correctCount: correctCount + (correct ? 1 : 0),
      answers: [
        ...answers,
        { question, selectedIndex: correct ? question.correctIndex : -1, correct },
      ],
      currentRound: nextRound,
      isFinished: nextRound >= totalRounds,
    });
  },

  reset: () =>
    set({
      mode: null,
      questions: [],
      currentRound: 0,
      totalRounds: TOTAL_ROUNDS,
      level: null,
      passScore: null,
      scoreMultiplier: 1,
      timeLimitSec: FLAG_TIME_LIMIT_SEC,
      isEndless: false,
      playMode: null,
      failCount: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      correctCount: 0,
      answers: [],
      isFinished: false,
      lastStartOptions: null,
    }),
}));

export { isLeveledMode, LEVELED_MODES };
