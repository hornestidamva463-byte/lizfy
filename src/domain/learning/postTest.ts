import type { DeepReadonly, Difficulty, KnowledgePoint, Question } from '../content/types';
import { DIFFICULTY_LABELS, DIFFICULTY_ORDER, type QuizSectionConfig } from './quizConfig';
import type { LearningState, QuestionAttempt, QuizSessionRecord } from './types';

export type PostTestMatchType =
  'EXACT_MISCONCEPTION' | 'SAME_TOPIC' | 'RELATED_TOPIC' | 'CONSOLIDATION';

export interface PostTestQuestionItem {
  readonly question: DeepReadonly<Question>;
  readonly sourcePreTestQuestionId: string | null;
  readonly sourceKnowledgePointId: string;
  readonly matchType: PostTestMatchType;
  readonly matchedMisconceptionIds: readonly string[];
  readonly reason: string;
}

export interface PostTestPlan {
  readonly hasPreTest: boolean;
  readonly latestPreTest: QuizSessionRecord | null;
  readonly preTestQuestionIds: readonly string[];
  readonly preTestWrongAttempts: readonly QuestionAttempt[];
  readonly targetKnowledgePointIds: readonly string[];
  readonly mode: 'TARGETED_FROM_PRETEST' | 'ADVANCED_AFTER_PERFECT_PRETEST' | 'NO_PRETEST';
  readonly items: readonly PostTestQuestionItem[];
}

export interface TopicPrePostDelta {
  readonly knowledgePointId: string;
  readonly title: string;
  readonly preWrongCount: number;
  readonly preTotalCount: number;
  readonly postCorrectCount: number;
  readonly postTotalCount: number;
}

export interface PrePostComparison {
  readonly preTest: QuizSessionRecord;
  readonly postTest: QuizSessionRecord;
  readonly preAccuracyPercent: number;
  readonly postAccuracyPercent: number;
  readonly accuracyDeltaPercent: number;
  readonly targetedTopicDeltas: readonly TopicPrePostDelta[];
}

/** 相邻或强关联知识点映射：当同知识点未见新题不足时，可回退至相近知识点变式题 */
const RELATED_KNOWLEDGE_POINTS: Readonly<Record<string, readonly string[]>> = {
  K1: ['K2', 'K3'],
  K2: ['K1', 'K3'],
  K3: ['K4', 'K2'],
  K4: ['K5', 'K3'],
  K5: ['K4', 'K6'],
  K6: ['K7', 'K5'],
  K7: ['K6', 'K5'],
};

const DIFFICULTY_RANK: Readonly<Record<string, number>> = {
  BASIC: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
};

export function getLatestPreTestSession(state: LearningState): QuizSessionRecord | null {
  for (let i = state.sessions.length - 1; i >= 0; i -= 1) {
    if (state.sessions[i].kind === 'DIAGNOSTIC') {
      return state.sessions[i];
    }
  }
  return null;
}

export function getLatestPostTestSession(state: LearningState): QuizSessionRecord | null {
  for (let i = state.sessions.length - 1; i >= 0; i -= 1) {
    if (state.sessions[i].kind === 'POST_TEST') {
      return state.sessions[i];
    }
  }
  return null;
}

function countOverlap(a: readonly string[], b: readonly string[]): string[] {
  const bSet = new Set(b);
  return a.filter((id) => bSet.has(id));
}

function pickBestCandidate(params: {
  readonly candidates: readonly DeepReadonly<Question>[];
  readonly targetMisconceptionIds: readonly string[];
  readonly targetDifficulty?: string;
}): { question: DeepReadonly<Question>; matchedMisconceptions: string[] } | null {
  if (params.candidates.length === 0) return null;

  const targetRank = params.targetDifficulty ? (DIFFICULTY_RANK[params.targetDifficulty] ?? 2) : 2;
  const scored = params.candidates.map((q) => {
    const matched = countOverlap(q.misconceptionIds, params.targetMisconceptionIds);
    const diffDistance = Math.abs((DIFFICULTY_RANK[q.difficulty] ?? 2) - targetRank);
    return {
      question: q,
      matchedMisconceptions: matched,
      score: matched.length * 10 - diffDistance,
    };
  });

  scored.sort((left, right) => {
    if (right.score !== left.score) return right.score - left.score;
    return left.question.id.localeCompare(right.question.id);
  });

  return {
    question: scored[0].question,
    matchedMisconceptions: scored[0].matchedMisconceptions,
  };
}

function expandDifficultySlots(config: QuizSectionConfig): Difficulty[] {
  const slots: Difficulty[] = [];
  for (const diff of DIFFICULTY_ORDER) {
    const count = config.distribution[diff];
    for (let i = 0; i < count; i += 1) {
      slots.push(diff);
    }
  }
  return slots;
}

/**
 * 根据学生的前测（DIAGNOSTIC）错题生成后测（POST_TEST）试卷：
 * 1. 严格排除所有在前测中出现过的原题，确保 0 重复；
 * 2. 若教师启用了自定义后测题数与难度分布（简单/中等/困难），按目标难度槽位优先从前测错题对应知识点与相近考点抽题；
 * 3. 默认模式下针对每一道前测错题抽取同考点变式新题；若前测全对，则从每个已测知识点抽取进阶巩固新题。
 */
export function buildPostTestPlan(
  state: LearningState,
  allQuestions: readonly DeepReadonly<Question>[],
  knowledgePoints: readonly DeepReadonly<KnowledgePoint>[],
  postTestConfig?: QuizSectionConfig,
): PostTestPlan {
  const latestPreTest = getLatestPreTestSession(state);

  // 收集历史上所有前测（DIAGNOSTIC）出现过的题目 ID，严格保证后测不与任何前测原题重复
  const allPreTestQuestionIds = new Set<string>();
  for (const session of state.sessions) {
    if (session.kind === 'DIAGNOSTIC') {
      for (const attempt of session.attempts) {
        allPreTestQuestionIds.add(attempt.questionId);
      }
    }
  }

  if (!latestPreTest) {
    return {
      hasPreTest: false,
      latestPreTest: null,
      preTestQuestionIds: [],
      preTestWrongAttempts: [],
      targetKnowledgePointIds: [],
      mode: 'NO_PRETEST',
      items: [],
    };
  }

  const questionById = new Map(allQuestions.map((q) => [q.id, q]));
  const preTestWrongAttempts = latestPreTest.attempts.filter((attempt) => !attempt.isCorrect);
  const usedPostIds = new Set<string>();
  const items: PostTestQuestionItem[] = [];

  // 教师启用自定义后测题数与难度分布时：严格排除前测原题，按配置难度槽位优先命中前测薄弱知识点
  if (postTestConfig?.enabled) {
    const difficultySlots = expandDifficultySlots(postTestConfig);
    const hasWrongs = preTestWrongAttempts.length > 0;
    const testedKpIds =
      latestPreTest.targetKnowledgePointIds.length > 0
        ? latestPreTest.targetKnowledgePointIds
        : knowledgePoints.map((kp) => kp.id);
    const priorityKpIds = hasWrongs
      ? [...new Set(preTestWrongAttempts.map((a) => a.knowledgePointId))]
      : testedKpIds;

    const misconceptionsByKp = new Map<string, string[]>();
    const sourcePreIdByKp = new Map<string, string>();
    for (const wrong of preTestWrongAttempts) {
      const srcQ = questionById.get(wrong.questionId);
      const list = misconceptionsByKp.get(wrong.knowledgePointId) ?? [];
      const toAdd =
        wrong.misconceptionIds.length > 0 ? wrong.misconceptionIds : (srcQ?.misconceptionIds ?? []);
      for (const m of toAdd) {
        if (!list.includes(m)) list.push(m);
      }
      misconceptionsByKp.set(wrong.knowledgePointId, list);
      if (!sourcePreIdByKp.has(wrong.knowledgePointId)) {
        sourcePreIdByKp.set(wrong.knowledgePointId, wrong.questionId);
      }
    }

    for (let slotIndex = 0; slotIndex < difficultySlots.length; slotIndex += 1) {
      const targetDiff = difficultySlots[slotIndex];
      const diffText = DIFFICULTY_LABELS[targetDiff];
      const targetKp = priorityKpIds[slotIndex % priorityKpIds.length] ?? 'K1';
      const targetMisconceptions = misconceptionsByKp.get(targetKp) ?? [];
      const sourcePreId = hasWrongs ? (sourcePreIdByKp.get(targetKp) ?? null) : null;

      const unseenPool = allQuestions.filter(
        (q) => !allPreTestQuestionIds.has(q.id) && !usedPostIds.has(q.id),
      );
      if (unseenPool.length === 0) break;

      const relatedKps = RELATED_KNOWLEDGE_POINTS[targetKp] ?? [];

      // 优先级 1：目标知识点 + 目标难度
      let picked = pickBestCandidate({
        candidates: unseenPool.filter(
          (q) => q.knowledgePointId === targetKp && q.difficulty === targetDiff,
        ),
        targetMisconceptionIds: targetMisconceptions,
        targetDifficulty: targetDiff,
      });
      let matchType: PostTestMatchType =
        hasWrongs && picked && picked.matchedMisconceptions.length > 0
          ? 'EXACT_MISCONCEPTION'
          : hasWrongs
            ? 'SAME_TOPIC'
            : 'CONSOLIDATION';
      let reason = hasWrongs
        ? `教师配题（${diffText}）· 针对前测 ${targetKp} 错题生成同考点变式新题`
        : `教师配题（${diffText}）· ${targetKp} 巩固变式新题`;

      // 优先级 2：其他优先知识点 + 目标难度
      if (!picked) {
        picked = pickBestCandidate({
          candidates: unseenPool.filter(
            (q) => priorityKpIds.includes(q.knowledgePointId) && q.difficulty === targetDiff,
          ),
          targetMisconceptionIds: targetMisconceptions,
          targetDifficulty: targetDiff,
        });
        if (picked) {
          matchType = hasWrongs ? 'SAME_TOPIC' : 'CONSOLIDATION';
          reason = hasWrongs
            ? `教师配题（${diffText}）· 针对前测薄弱知识点 ${picked.question.knowledgePointId} 变式新题`
            : `教师配题（${diffText}）· ${picked.question.knowledgePointId} 巩固变式新题`;
        }
      }

      // 优先级 3：相近知识点 + 目标难度
      if (!picked) {
        picked = pickBestCandidate({
          candidates: unseenPool.filter(
            (q) => relatedKps.includes(q.knowledgePointId) && q.difficulty === targetDiff,
          ),
          targetMisconceptionIds: targetMisconceptions,
          targetDifficulty: targetDiff,
        });
        if (picked) {
          matchType = 'RELATED_TOPIC';
          reason = `教师配题（${diffText}）· 相近考点（${picked.question.knowledgePointId}）迁移新题`;
        }
      }

      // 优先级 4：全库未见新题 + 目标难度
      if (!picked) {
        picked = pickBestCandidate({
          candidates: unseenPool.filter((q) => q.difficulty === targetDiff),
          targetMisconceptionIds: targetMisconceptions,
          targetDifficulty: targetDiff,
        });
        if (picked) {
          matchType = 'CONSOLIDATION';
          reason = `教师配题（${diffText}）· 跨考点补充变式新题（${picked.question.knowledgePointId}）`;
        }
      }

      // 优先级 5：全库未见新题 + 最相近难度兜底
      if (!picked) {
        picked = pickBestCandidate({
          candidates: unseenPool,
          targetMisconceptionIds: targetMisconceptions,
          targetDifficulty: targetDiff,
        });
        if (picked) {
          matchType = 'CONSOLIDATION';
          reason = `教师配题补足（${DIFFICULTY_LABELS[picked.question.difficulty]}）· ${picked.question.knowledgePointId} 变式新题`;
        }
      }

      if (picked) {
        usedPostIds.add(picked.question.id);
        items.push({
          question: picked.question,
          sourcePreTestQuestionId: sourcePreId,
          sourceKnowledgePointId: targetKp,
          matchType,
          matchedMisconceptionIds: picked.matchedMisconceptions,
          reason,
        });
      }
    }

    return {
      hasPreTest: true,
      latestPreTest,
      preTestQuestionIds: [...allPreTestQuestionIds],
      preTestWrongAttempts,
      targetKnowledgePointIds: priorityKpIds,
      mode: hasWrongs ? 'TARGETED_FROM_PRETEST' : 'ADVANCED_AFTER_PERFECT_PRETEST',
      items,
    };
  }

  if (preTestWrongAttempts.length > 0) {
    for (const wrongAttempt of preTestWrongAttempts) {
      const sourceQuestion = questionById.get(wrongAttempt.questionId);
      const targetKp = wrongAttempt.knowledgePointId;
      const targetMisconceptions =
        wrongAttempt.misconceptionIds.length > 0
          ? wrongAttempt.misconceptionIds
          : (sourceQuestion?.misconceptionIds ?? []);

      // 第一优先级：同知识点、未出现在前测、未被本次后测选中的新题
      const sameTopicPool = allQuestions.filter(
        (q) =>
          q.knowledgePointId === targetKp &&
          !allPreTestQuestionIds.has(q.id) &&
          !usedPostIds.has(q.id),
      );

      const sameTopicPick = pickBestCandidate({
        candidates: sameTopicPool,
        targetMisconceptionIds: targetMisconceptions,
        targetDifficulty: sourceQuestion?.difficulty,
      });

      if (sameTopicPick) {
        usedPostIds.add(sameTopicPick.question.id);
        const isExactMisconception = sameTopicPick.matchedMisconceptions.length > 0;
        items.push({
          question: sameTopicPick.question,
          sourcePreTestQuestionId: wrongAttempt.questionId,
          sourceKnowledgePointId: targetKp,
          matchType: isExactMisconception ? 'EXACT_MISCONCEPTION' : 'SAME_TOPIC',
          matchedMisconceptionIds: sameTopicPick.matchedMisconceptions,
          reason: isExactMisconception
            ? `针对前测 ${targetKp} 错题（${sameTopicPick.matchedMisconceptions.join('、')}）生成同考点变式新题`
            : `针对前测 ${targetKp} 错题生成同知识点变式新题`,
        });
        continue;
      }

      // 第二优先级：相近知识点、未出现在前测、未被本次后测选中的新题
      const relatedKps = RELATED_KNOWLEDGE_POINTS[targetKp] ?? [];
      const relatedPool = allQuestions.filter(
        (q) =>
          relatedKps.includes(q.knowledgePointId) &&
          !allPreTestQuestionIds.has(q.id) &&
          !usedPostIds.has(q.id),
      );

      const relatedPick = pickBestCandidate({
        candidates: relatedPool,
        targetMisconceptionIds: targetMisconceptions,
        targetDifficulty: sourceQuestion?.difficulty,
      });

      if (relatedPick) {
        usedPostIds.add(relatedPick.question.id);
        items.push({
          question: relatedPick.question,
          sourcePreTestQuestionId: wrongAttempt.questionId,
          sourceKnowledgePointId: targetKp,
          matchType: 'RELATED_TOPIC',
          matchedMisconceptionIds: relatedPick.matchedMisconceptions,
          reason: `针对前测 ${targetKp} 错题生成相近考点（${relatedPick.question.knowledgePointId}）迁移新题`,
        });
      }
    }

    return {
      hasPreTest: true,
      latestPreTest,
      preTestQuestionIds: [...allPreTestQuestionIds],
      preTestWrongAttempts,
      targetKnowledgePointIds: [...new Set(preTestWrongAttempts.map((a) => a.knowledgePointId))],
      mode: 'TARGETED_FROM_PRETEST',
      items,
    };
  }

  // 前测全对（0 错题）：从每个已测知识点抽取 1 道前测未出现的进阶变式题做巩固后测
  const testedKpIds =
    latestPreTest.targetKnowledgePointIds.length > 0
      ? latestPreTest.targetKnowledgePointIds
      : knowledgePoints.map((kp) => kp.id);

  for (const kpId of testedKpIds) {
    const unseenPool = allQuestions.filter(
      (q) =>
        q.knowledgePointId === kpId && !allPreTestQuestionIds.has(q.id) && !usedPostIds.has(q.id),
    );
    if (unseenPool.length > 0) {
      // 优先选择较有区分度的变式题
      const sorted = [...unseenPool].sort(
        (a, b) => (DIFFICULTY_RANK[b.difficulty] ?? 2) - (DIFFICULTY_RANK[a.difficulty] ?? 2),
      );
      const picked = sorted[0];
      usedPostIds.add(picked.id);
      items.push({
        question: picked,
        sourcePreTestQuestionId: null,
        sourceKnowledgePointId: kpId,
        matchType: 'CONSOLIDATION',
        matchedMisconceptionIds: [],
        reason: `前测 ${kpId} 全对 · 进阶巩固变式新题`,
      });
    }
  }

  return {
    hasPreTest: true,
    latestPreTest,
    preTestQuestionIds: [...allPreTestQuestionIds],
    preTestWrongAttempts: [],
    targetKnowledgePointIds: testedKpIds,
    mode: 'ADVANCED_AFTER_PERFECT_PRETEST',
    items,
  };
}

export function computePrePostComparison(
  preTest: QuizSessionRecord,
  postTest: QuizSessionRecord,
  knowledgePoints: readonly DeepReadonly<KnowledgePoint>[],
): PrePostComparison {
  const preAccuracyPercent =
    preTest.totalQuestions > 0
      ? Math.round((preTest.correctCount / preTest.totalQuestions) * 100)
      : 0;
  const postAccuracyPercent =
    postTest.totalQuestions > 0
      ? Math.round((postTest.correctCount / postTest.totalQuestions) * 100)
      : 0;

  const kpMap = new Map(knowledgePoints.map((kp) => [kp.id, kp.title]));
  const topicIds = [
    ...new Set([
      ...preTest.attempts.filter((a) => !a.isCorrect).map((a) => a.knowledgePointId),
      ...postTest.attempts.map((a) => a.knowledgePointId),
    ]),
  ];

  const targetedTopicDeltas: TopicPrePostDelta[] = topicIds.map((kpId) => {
    const preAttempts = preTest.attempts.filter((a) => a.knowledgePointId === kpId);
    const postAttempts = postTest.attempts.filter((a) => a.knowledgePointId === kpId);
    return {
      knowledgePointId: kpId,
      title: kpMap.get(kpId) ?? kpId,
      preWrongCount: preAttempts.filter((a) => !a.isCorrect).length,
      preTotalCount: preAttempts.length,
      postCorrectCount: postAttempts.filter((a) => a.isCorrect).length,
      postTotalCount: postAttempts.length,
    };
  });

  return {
    preTest,
    postTest,
    preAccuracyPercent,
    postAccuracyPercent,
    accuracyDeltaPercent: postAccuracyPercent - preAccuracyPercent,
    targetedTopicDeltas,
  };
}
