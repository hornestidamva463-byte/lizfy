import { useEffect, useState } from 'react';
import type { DeepReadonly, Difficulty, Question } from '../content/types';

export const QUIZ_CONFIG_STORAGE_KEY = 'lizfy_quiz_config_v1';
export const QUIZ_CONFIG_UPDATED_EVENT = 'lizfy:quiz-config-updated';

export const DIFFICULTY_ORDER: readonly Difficulty[] = ['BASIC', 'INTERMEDIATE', 'ADVANCED'];

export const DIFFICULTY_LABELS: Readonly<Record<Difficulty, string>> = {
  BASIC: '简单',
  INTERMEDIATE: '中等',
  ADVANCED: '困难',
};

export interface DifficultyDistribution {
  readonly BASIC: number;
  readonly INTERMEDIATE: number;
  readonly ADVANCED: number;
}

export interface QuizSectionConfig {
  readonly enabled: boolean;
  readonly totalCount: number;
  readonly distribution: DifficultyDistribution;
}

export interface TeacherQuizConfig {
  readonly lessonPractice: QuizSectionConfig;
  readonly postTest: QuizSectionConfig;
}

export const DEFAULT_TEACHER_QUIZ_CONFIG: TeacherQuizConfig = {
  lessonPractice: {
    enabled: false,
    totalCount: 5,
    distribution: {
      BASIC: 2,
      INTERMEDIATE: 2,
      ADVANCED: 1,
    },
  },
  postTest: {
    enabled: false,
    totalCount: 6,
    distribution: {
      BASIC: 2,
      INTERMEDIATE: 3,
      ADVANCED: 1,
    },
  },
};

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function normalizeSectionConfig(
  raw: Partial<QuizSectionConfig> | undefined,
  fallback: QuizSectionConfig,
  maxPerTier: number,
): QuizSectionConfig {
  const enabled = typeof raw?.enabled === 'boolean' ? raw.enabled : fallback.enabled;
  const rawDist = raw?.distribution;
  const BASIC = clampInt(rawDist?.BASIC, 0, maxPerTier, fallback.distribution.BASIC);
  const INTERMEDIATE = clampInt(
    rawDist?.INTERMEDIATE,
    0,
    maxPerTier,
    fallback.distribution.INTERMEDIATE,
  );
  const ADVANCED = clampInt(rawDist?.ADVANCED, 0, maxPerTier, fallback.distribution.ADVANCED);
  const sum = BASIC + INTERMEDIATE + ADVANCED;

  if (sum <= 0) {
    return {
      enabled,
      totalCount: fallback.totalCount,
      distribution: { ...fallback.distribution },
    };
  }

  return {
    enabled,
    totalCount: sum,
    distribution: { BASIC, INTERMEDIATE, ADVANCED },
  };
}

export function loadTeacherQuizConfig(): TeacherQuizConfig {
  try {
    const raw = window.localStorage.getItem(QUIZ_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_TEACHER_QUIZ_CONFIG;
    const parsed = JSON.parse(raw) as Partial<TeacherQuizConfig>;
    return {
      lessonPractice: normalizeSectionConfig(
        parsed.lessonPractice,
        DEFAULT_TEACHER_QUIZ_CONFIG.lessonPractice,
        15,
      ),
      postTest: normalizeSectionConfig(parsed.postTest, DEFAULT_TEACHER_QUIZ_CONFIG.postTest, 25),
    };
  } catch {
    return DEFAULT_TEACHER_QUIZ_CONFIG;
  }
}

export function saveTeacherQuizConfig(config: TeacherQuizConfig): TeacherQuizConfig {
  const normalized: TeacherQuizConfig = {
    lessonPractice: normalizeSectionConfig(
      config.lessonPractice,
      DEFAULT_TEACHER_QUIZ_CONFIG.lessonPractice,
      15,
    ),
    postTest: normalizeSectionConfig(config.postTest, DEFAULT_TEACHER_QUIZ_CONFIG.postTest, 25),
  };

  try {
    window.localStorage.setItem(QUIZ_CONFIG_STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new CustomEvent(QUIZ_CONFIG_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }

  return normalized;
}

export function resetTeacherQuizConfig(): TeacherQuizConfig {
  try {
    window.localStorage.removeItem(QUIZ_CONFIG_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(QUIZ_CONFIG_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_TEACHER_QUIZ_CONFIG;
}

export function useTeacherQuizConfig(): TeacherQuizConfig {
  const [config, setConfig] = useState<TeacherQuizConfig>(() => loadTeacherQuizConfig());

  useEffect(() => {
    const sync = () => setConfig(loadTeacherQuizConfig());
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === QUIZ_CONFIG_STORAGE_KEY) {
        sync();
      }
    };
    window.addEventListener(QUIZ_CONFIG_UPDATED_EVENT, sync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(QUIZ_CONFIG_UPDATED_EVENT, sync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return config;
}

export interface SelectedQuestionsResult {
  readonly questions: readonly DeepReadonly<Question>[];
  readonly actualDistribution: DifficultyDistribution;
  readonly isCustomActive: boolean;
  readonly hasShortfall: boolean;
}

/**
 * 按教师配置的题目数量与难度分布（简单 / 中等 / 困难）从题池中抽题。
 * 若某一难度题数不足，自动从相邻难度补足至目标总数（不超过题池上限）。
 */
export function selectQuestionsByConfig(
  pool: readonly DeepReadonly<Question>[],
  config: QuizSectionConfig,
): SelectedQuestionsResult {
  const countDist = (list: readonly DeepReadonly<Question>[]): DifficultyDistribution => {
    let BASIC = 0;
    let INTERMEDIATE = 0;
    let ADVANCED = 0;
    for (const q of list) {
      if (q.difficulty === 'BASIC') BASIC += 1;
      else if (q.difficulty === 'INTERMEDIATE') INTERMEDIATE += 1;
      else ADVANCED += 1;
    }
    return { BASIC, INTERMEDIATE, ADVANCED };
  };

  if (!config.enabled) {
    return {
      questions: pool,
      actualDistribution: countDist(pool),
      isCustomActive: false,
      hasShortfall: false,
    };
  }

  const pickedIds = new Set<string>();
  const picked: DeepReadonly<Question>[] = [];
  let hasShortfall = false;

  for (const diff of DIFFICULTY_ORDER) {
    const wanted = config.distribution[diff];
    if (wanted <= 0) continue;
    const matching = pool.filter((q) => q.difficulty === diff && !pickedIds.has(q.id));
    const taken = matching.slice(0, wanted);
    for (const q of taken) {
      pickedIds.add(q.id);
      picked.push(q);
    }
    if (taken.length < wanted) {
      hasShortfall = true;
    }
  }

  // 若部分难度题数不足，则从剩余未选题目中按相邻难度优先补齐至目标总数
  const targetTotal = Math.min(config.totalCount, pool.length);
  if (picked.length < targetTotal) {
    const remaining = pool.filter((q) => !pickedIds.has(q.id));
    for (const q of remaining) {
      if (picked.length >= targetTotal) break;
      pickedIds.add(q.id);
      picked.push(q);
    }
  }

  if (picked.length < config.totalCount) {
    hasShortfall = true;
  }

  return {
    questions: picked,
    actualDistribution: countDist(picked),
    isCustomActive: true,
    hasShortfall,
  };
}
