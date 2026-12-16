import { ionicReactionCourseBundle } from '../../content/courses/ionic-reaction/v1';
import type {
  Course,
  DeepReadonly,
  KnowledgePoint,
  LearningActivity,
  Misconception,
  Question,
  ReactionCase,
  Resource,
  SourceReference,
  ValidationResult,
} from './types';
import {
  ContentValidationError,
  deepFreeze,
  isResourceEligibleForFormalPath,
  parseCourseBundle,
  validateCourseBundle,
} from './validate';

export interface CourseRepository {
  readonly courseId: string;
  getCourse(): DeepReadonly<Course>;
  listKnowledgePoints(): readonly DeepReadonly<KnowledgePoint>[];
  getOrderedKnowledgePoints(): readonly DeepReadonly<KnowledgePoint>[];
  getKnowledgePoint(topicId: string): DeepReadonly<KnowledgePoint> | undefined;
  getKnowledgePointByOrder(order: number): DeepReadonly<KnowledgePoint> | undefined;
  listMisconceptions(): readonly DeepReadonly<Misconception>[];
  listQuestions(): readonly DeepReadonly<Question>[];
  getQuestion(questionId: string): DeepReadonly<Question> | undefined;
  listQuestionsByKnowledgePoint(knowledgePointId: string): readonly DeepReadonly<Question>[];
  listResources(): readonly DeepReadonly<Resource>[];
  getResource(resourceId: string): DeepReadonly<Resource> | undefined;
  listEligibleFormalPathResources(): readonly DeepReadonly<Resource>[];
  listLearningActivities(): readonly DeepReadonly<LearningActivity>[];
  listLearningActivitiesByKnowledgePoint(
    knowledgePointId: string,
  ): readonly DeepReadonly<LearningActivity>[];
  listReactionCases(): readonly DeepReadonly<ReactionCase>[];
  listSourceReferences(): readonly DeepReadonly<SourceReference>[];
  getValidationResult(): DeepReadonly<ValidationResult>;
}

export function createCourseRepository(
  input: unknown = ionicReactionCourseBundle,
): CourseRepository {
  // parseCourseBundle 返回经过克隆并深层冻结的课程数据；调用方传入的 input 不会被冻结。
  const bundle = parseCourseBundle(input);
  const validation = deepFreeze(validateCourseBundle(bundle));
  if (!validation.valid) {
    throw new ContentValidationError('课程数据未通过完整性与引用校验', validation.errors);
  }

  const orderedKnowledgePoints = deepFreeze(
    [...bundle.knowledgePoints].sort((left, right) => left.order - right.order),
  );
  const knowledgePointByRouteId = new Map<string, DeepReadonly<KnowledgePoint>>(
    orderedKnowledgePoints.map((point) => [point.id.toLowerCase(), point]),
  );
  const knowledgePointByOrder = new Map<number, DeepReadonly<KnowledgePoint>>(
    orderedKnowledgePoints.map((point) => [point.order, point]),
  );
  const questionById = new Map<string, DeepReadonly<Question>>(
    bundle.questions.map((question) => [question.id, question]),
  );
  const resourceById = new Map<string, DeepReadonly<Resource>>(
    bundle.resources.map((resource) => [resource.id, resource]),
  );

  return {
    courseId: bundle.course.id,
    getCourse: () => bundle.course,
    listKnowledgePoints: () => orderedKnowledgePoints,
    getOrderedKnowledgePoints: () => orderedKnowledgePoints,
    getKnowledgePoint: (topicId) => {
      if (typeof topicId !== 'string') {
        return undefined;
      }
      return knowledgePointByRouteId.get(topicId.trim().toLowerCase());
    },
    getKnowledgePointByOrder: (order) => knowledgePointByOrder.get(order),
    listMisconceptions: () => bundle.misconceptions,
    listQuestions: () => bundle.questions,
    getQuestion: (questionId) => questionById.get(questionId),
    listQuestionsByKnowledgePoint: (knowledgePointId) =>
      deepFreeze(
        bundle.questions.filter((question) => question.knowledgePointId === knowledgePointId),
      ),
    listResources: () => bundle.resources,
    getResource: (resourceId) => resourceById.get(resourceId),
    listEligibleFormalPathResources: () =>
      deepFreeze(bundle.resources.filter((resource) => isResourceEligibleForFormalPath(resource))),
    listLearningActivities: () => bundle.learningActivities,
    listLearningActivitiesByKnowledgePoint: (knowledgePointId) =>
      deepFreeze(
        bundle.learningActivities.filter(
          (activity) => activity.knowledgePointId === knowledgePointId,
        ),
      ),
    listReactionCases: () => bundle.reactionCases,
    listSourceReferences: () => bundle.sourceReferences,
    getValidationResult: () => validation,
  };
}

export const courseRepository = createCourseRepository(ionicReactionCourseBundle);
