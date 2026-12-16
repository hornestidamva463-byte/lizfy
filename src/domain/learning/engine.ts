import type { DeepReadonly, KnowledgePoint, Question } from '../content/types';
import type {
  DiagnosticReport,
  LearningState,
  QuestionAttempt,
  QuizKind,
  QuizSessionRecord,
  TopicDiagnosisSummary,
  TopicMasteryStatus,
} from './types';

export function createInitialLearningState(): LearningState {
  return {
    version: 1,
    entryMode: 'UNSELECTED',
    completedTopicIds: [],
    wrongQuestionIds: [],
    sessions: [],
    updatedAt: null,
  };
}

export function isAnswerCorrect(
  question: DeepReadonly<Question>,
  selected: string | readonly string[],
): boolean {
  if (typeof question.correctAnswer === 'string') {
    return typeof selected === 'string' && selected === question.correctAnswer;
  }
  if (!Array.isArray(selected)) {
    return false;
  }
  const expected = [...question.correctAnswer].sort();
  const actual = [...new Set(selected)].sort();
  return expected.length === actual.length && expected.every((val, idx) => val === actual[idx]);
}

export function buildQuizSession(params: {
  readonly kind: QuizKind;
  readonly targetKnowledgePointIds: readonly string[];
  readonly questions: readonly DeepReadonly<Question>[];
  readonly answers: Readonly<Record<string, string | readonly string[]>>;
  readonly startedAt: string;
  readonly completedAt?: string;
}): QuizSessionRecord {
  const completedAt = params.completedAt ?? new Date().toISOString();
  const attempts: QuestionAttempt[] = params.questions.map((question) => {
    const selectedAnswer =
      params.answers[question.id] ?? (Array.isArray(question.correctAnswer) ? [] : '');
    const correct = isAnswerCorrect(question, selectedAnswer);
    return {
      questionId: question.id,
      knowledgePointId: question.knowledgePointId,
      selectedAnswer,
      isCorrect: correct,
      misconceptionIds: correct ? [] : [...question.misconceptionIds],
      answeredAt: completedAt,
    };
  });

  const correctCount = attempts.filter((item) => item.isCorrect).length;
  const maxScore = params.questions.reduce((sum, q) => sum + q.scoringRule.maxScore, 0);
  const earnedScore = params.questions.reduce(
    (sum, q, idx) => sum + (attempts[idx].isCorrect ? q.scoringRule.maxScore : 0),
    0,
  );

  return {
    id: `${params.kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: params.kind,
    startedAt: params.startedAt,
    completedAt,
    targetKnowledgePointIds: [...params.targetKnowledgePointIds],
    totalQuestions: params.questions.length,
    correctCount,
    earnedScore,
    maxScore,
    attempts,
  };
}

export function applyQuizSessionToState(
  state: LearningState,
  session: QuizSessionRecord,
): LearningState {
  const wrongSet = new Set(state.wrongQuestionIds);
  for (const attempt of session.attempts) {
    if (attempt.isCorrect) {
      wrongSet.delete(attempt.questionId);
    } else {
      wrongSet.add(attempt.questionId);
    }
  }

  return {
    ...state,
    wrongQuestionIds: [...wrongSet],
    sessions: [...state.sessions, session],
    updatedAt: session.completedAt,
  };
}

export function computeDiagnosticReport(
  state: LearningState,
  knowledgePoints: readonly DeepReadonly<KnowledgePoint>[],
): DiagnosticReport {
  // 以每道题最近一次作答为准，真实反映查漏补缺后的最新掌握情况
  const latestAttemptByQuestion = new Map<string, QuestionAttempt>();
  for (const session of state.sessions) {
    for (const attempt of session.attempts) {
      latestAttemptByQuestion.set(attempt.questionId, attempt);
    }
  }

  const misconceptionFrequency = new Map<string, number>();
  const byTopic: TopicDiagnosisSummary[] = knowledgePoints.map((kp) => {
    const attempts = [...latestAttemptByQuestion.values()].filter(
      (item) => item.knowledgePointId === kp.id,
    );
    const correctCount = attempts.filter((item) => item.isCorrect).length;
    const wrongQuestionIds = attempts
      .filter((item) => !item.isCorrect)
      .map((item) => item.questionId);
    const triggeredSet = new Set<string>();
    for (const item of attempts) {
      if (!item.isCorrect) {
        for (const misId of item.misconceptionIds) {
          triggeredSet.add(misId);
          misconceptionFrequency.set(misId, (misconceptionFrequency.get(misId) ?? 0) + 1);
        }
      }
    }

    const completedLesson = state.completedTopicIds.includes(kp.id);
    let status: TopicMasteryStatus = 'NOT_STARTED';
    if (attempts.length > 0) {
      status = wrongQuestionIds.length === 0 ? 'MASTERED' : 'NEEDS_REVIEW';
    } else if (completedLesson) {
      status = 'IN_PROGRESS';
    }

    return {
      knowledgePointId: kp.id,
      answeredCount: attempts.length,
      correctCount,
      wrongQuestionIds,
      triggeredMisconceptionIds: [...triggeredSet],
      completedLesson,
      status,
    };
  });

  const allLatest = [...latestAttemptByQuestion.values()];
  const topMisconceptionIds = [...misconceptionFrequency.entries()]
    .sort((left, right) => right[1] - left[1])
    .map(([id]) => id);

  return {
    totalAnswered: allLatest.length,
    totalCorrect: allLatest.filter((item) => item.isCorrect).length,
    weakTopicIds: byTopic
      .filter((item) => item.status === 'NEEDS_REVIEW')
      .map((item) => item.knowledgePointId),
    masteredTopicIds: byTopic
      .filter((item) => item.status === 'MASTERED')
      .map((item) => item.knowledgePointId),
    topMisconceptionIds,
    byTopic,
  };
}

export function getRecommendedNextTopicId(
  state: LearningState,
  knowledgePoints: readonly DeepReadonly<KnowledgePoint>[],
): string {
  const report = computeDiagnosticReport(state, knowledgePoints);
  if (report.weakTopicIds.length > 0) {
    return report.weakTopicIds[0];
  }
  const firstUnfinished = report.byTopic.find((item) => item.status !== 'MASTERED');
  return firstUnfinished?.knowledgePointId ?? knowledgePoints[0]?.id ?? 'K1';
}
