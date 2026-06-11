import { create } from 'zustand';
import type { GameMode, Question, RegionFilter } from '../types/country';
import { TOTAL_ROUNDS } from '../types/country';
import type { FlagPlayMode } from '../types/flagMode';
import { ENDLESS_MAX_FAILS } from '../types/flagMode';
import { calculatePoints } from '../engine/scoring';
import { getEndlessFlagConfig, getFlagLevelConfig, type FlagLevelConfig } from '../engine/flagLevelConfig';
import { useProgressStore } from './progressStore';

interface AnswerRecord {
  question: Question;
  selectedIndex: number;
  correct: boolean;
}

export interface StartGameOptions {
  flagLevel?: number;
  flagPlayMode?: FlagPlayMode;
}

interface GameState {
  mode: GameMode | null;
  region: RegionFilter;
  questions: Question[];
  currentRound: number;
  totalRounds: number;
  level: number | null;
  passAccuracy: number | null;
  scoreMultiplier: number;
  isEndless: boolean;
  flagPlayMode: FlagPlayMode | null;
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

function appendNextFlagQuestion(
  questions: Question[],
  region: RegionFilter,
  config: FlagLevelConfig,
): Question[] {
  const { generateFlagQuestion } =
    require('../engine/quizEngine') as typeof import('../engine/quizEngine');
  const used = questions.map((q) => q.target.iso2);
  let nextQuestion = generateFlagQuestion(region, config, used);
  if (!nextQuestion) {
    nextQuestion = generateFlagQuestion(region, config, []);
  }
  if (!nextQuestion && region !== 'World') {
    nextQuestion = generateFlagQuestion('World', config, used);
  }
  return nextQuestion ? [...questions, nextQuestion] : questions;
}

function buildInitialQuestions(
  mode: GameMode,
  region: RegionFilter,
  totalRounds: number,
  flagLevelConfig?: FlagLevelConfig,
): Question[] {
  const { generateQuestionBatch, generateFlagQuestion } =
    require('../engine/quizEngine') as typeof import('../engine/quizEngine');

  if (mode === 'flag' && flagLevelConfig) {
    const question = generateFlagQuestion(region, flagLevelConfig, []);
    if (question) return [question];
    const fallback = generateFlagQuestion('World', flagLevelConfig, []);
    return fallback ? [fallback] : [];
  }

  let questions = generateQuestionBatch(mode, region, totalRounds, flagLevelConfig);
  if (questions.length === 0 && region !== 'World') {
    questions = generateQuestionBatch(mode, 'World', totalRounds, flagLevelConfig);
  }
  return questions;
}

export const useGameStore = create<GameState>((set, get) => ({
  mode: null,
  region: 'World',
  questions: [],
  currentRound: 0,
  totalRounds: TOTAL_ROUNDS,
  level: null,
  passAccuracy: null,
  scoreMultiplier: 1,
  isEndless: false,
  flagPlayMode: null,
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
    const flagPlayMode = mode === 'flag' ? (options?.flagPlayMode ?? 'level') : null;
    const isEndless = flagPlayMode === 'endless';

    let totalRounds = TOTAL_ROUNDS;
    let level: number | null = null;
    let passAccuracy: number | null = null;
    let scoreMultiplier = 1;
    let flagLevelConfig: FlagLevelConfig | undefined;

    if (mode === 'flag') {
      if (isEndless) {
        flagLevelConfig = getEndlessFlagConfig(0);
        totalRounds = 1;
        passAccuracy = null;
        scoreMultiplier = flagLevelConfig.scoreMultiplier;
      } else {
        const maxUnlocked = useProgressStore.getState().getFlagLevel(region);
        const chosenLevel = Math.min(
          Math.max(1, options?.flagLevel ?? maxUnlocked),
          maxUnlocked,
        );
        flagLevelConfig = getFlagLevelConfig(chosenLevel);
        level = chosenLevel;
        scoreMultiplier = flagLevelConfig.scoreMultiplier;
        totalRounds = flagLevelConfig.totalRounds;
        passAccuracy = flagLevelConfig.passAccuracy;
      }
    }

    let questions = buildInitialQuestions(mode, region, totalRounds, flagLevelConfig);
    if (questions.length === 0 && region !== 'World' && mode === 'flag' && flagLevelConfig) {
      questions = buildInitialQuestions(mode, 'World', totalRounds, flagLevelConfig);
    }

    set({
      mode,
      questions,
      currentRound: 0,
      totalRounds,
      level,
      passAccuracy,
      scoreMultiplier,
      isEndless,
      flagPlayMode,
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
      isEndless,
      region,
      failCount,
    } = state;

    const question = questions[currentRound];
    if (!question) return;

    const correct = selectedIndex >= 0 && selectedIndex === question.correctIndex;
    const newStreak = correct ? streak + 1 : 0;
    const newCorrectCount = correctCount + (correct ? 1 : 0);
    const newFailCount = correct ? failCount : failCount + 1;
    const points =
      correct
        ? calculatePoints(
            streak,
            scoreMultiplier,
            mode === 'flag' ? timeRemainingSec : undefined,
          )
        : 0;

    const nextRound = currentRound + 1;
    let finished = !isEndless && nextRound >= totalRounds;
    let nextQuestions = questions;

    if (mode === 'flag' && isEndless) {
      if (newFailCount >= ENDLESS_MAX_FAILS) {
        finished = true;
      } else {
        const config = getEndlessFlagConfig(newCorrectCount);
        nextQuestions = appendNextFlagQuestion(questions, region, config);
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
    });
  },

  submitMapPin: (correct) => {
    const { questions, currentRound, streak, score, bestStreak, correctCount, answers, totalRounds, scoreMultiplier } =
      get();
    const question = questions[currentRound];
    if (!question) return;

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
      passAccuracy: null,
      scoreMultiplier: 1,
      isEndless: false,
      flagPlayMode: null,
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
