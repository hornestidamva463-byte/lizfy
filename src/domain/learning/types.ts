export type LearningEntryMode = 'UNSELECTED' | 'DIAGNOSTIC_FIRST' | 'SEQUENTIAL';

export type QuizKind = 'DIAGNOSTIC' | 'PRACTICE' | 'FINAL' | 'RETEST' | 'POST_TEST';

export interface QuestionAttempt {
  readonly questionId: string;
  readonly knowledgePointId: string;
  readonly selectedAnswer: string | readonly string[];
  readonly isCorrect: boolean;
  readonly misconceptionIds: readonly string[];
  readonly answeredAt: string;
}

export interface QuizSessionRecord {
  readonly id: string;
  readonly kind: QuizKind;
  readonly startedAt: string;
  readonly completedAt: string;
  readonly targetKnowledgePointIds: readonly string[];
  readonly totalQuestions: number;
  readonly correctCount: number;
  readonly earnedScore: number;
  readonly maxScore: number;
  readonly attempts: readonly QuestionAttempt[];
}

export interface LearningState {
  readonly version: 1;
  readonly entryMode: LearningEntryMode;
  readonly completedTopicIds: readonly string[];
  readonly completedResourceIds?: readonly string[];
  readonly wrongQuestionIds: readonly string[];
  readonly sessions: readonly QuizSessionRecord[];
  readonly updatedAt: string | null;
}

export type TopicMasteryStatus = 'NOT_STARTED' | 'NEEDS_REVIEW' | 'IN_PROGRESS' | 'MASTERED';

export interface TopicDiagnosisSummary {
  readonly knowledgePointId: string;
  readonly answeredCount: number;
  readonly correctCount: number;
  readonly wrongQuestionIds: readonly string[];
  readonly triggeredMisconceptionIds: readonly string[];
  readonly completedLesson: boolean;
  readonly status: TopicMasteryStatus;
}

export interface DiagnosticReport {
  readonly totalAnswered: number;
  readonly totalCorrect: number;
  readonly weakTopicIds: readonly string[];
  readonly masteredTopicIds: readonly string[];
  readonly topMisconceptionIds: readonly string[];
  readonly byTopic: readonly TopicDiagnosisSummary[];
}
