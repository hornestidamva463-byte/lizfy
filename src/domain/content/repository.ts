import { ionicReactionCourseBundle } from '../../content/courses/ionic-reaction/v1';
import type {
  Course,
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
  isResourceEligibleForFormalPath,
  parseCourseBundle,
  validateCourseBundle,
} from './validate';

export interface CourseRepository {
  readonly courseId: string;
  getCourse(): Course;
  listKnowledgePoints(): readonly KnowledgePoint[];
  getOrderedKnowledgePoints(): readonly KnowledgePoint[];
  getKnowledgePoint(topicId: string): KnowledgePoint | undefined;
  getKnowledgePointByOrder(order: number): KnowledgePoint | undefined;
  listMisconceptions(): readonly Misconception[];
  listQuestions(): readonly Question[];
  getQuestion(questionId: string): Question | undefined;
  listQuestionsByKnowledgePoint(knowledgePointId: string): readonly Question[];
  listResources(): readonly Resource[];
  getResource(resourceId: string): Resource | undefined;
  listEligibleFormalPathResources(): readonly Resource[];
  listLearningActivities(): readonly LearningActivity[];
  listLearningActivitiesByKnowledgePoint(knowledgePointId: string): readonly LearningActivity[];
  listReactionCases(): readonly ReactionCase[];
  listSourceReferences(): readonly SourceReference[];
  getValidationResult(): ValidationResult;
}

export function createCourseRepository(
  input: unknown = ionicReactionCourseBundle,
): CourseRepository {
  const bundle = parseCourseBundle(input);
  const validation = validateCourseBundle(bundle);
  if (!validation.valid) {
    throw new ContentValidationError('课程数据未通过完整性与引用校验', validation.errors);
  }

  const orderedKnowledgePoints = [...bundle.knowledgePoints].sort((a, b) => a.order - b.order);
  const knowledgePointByRouteId = new Map(
    orderedKnowledgePoints.map((point) => [point.id.toLowerCase(), point]),
  );
  const knowledgePointByOrder = new Map(
    orderedKnowledgePoints.map((point) => [point.order, point]),
  );
  const questionById = new Map(bundle.questions.map((question) => [question.id, question]));
  const resourceById = new Map(bundle.resources.map((resource) => [resource.id, resource]));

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
      bundle.questions.filter((question) => question.knowledgePointId === knowledgePointId),
    listResources: () => bundle.resources,
    getResource: (resourceId) => resourceById.get(resourceId),
    listEligibleFormalPathResources: () =>
      bundle.resources.filter((resource) => isResourceEligibleForFormalPath(resource)),
    listLearningActivities: () => bundle.learningActivities,
    listLearningActivitiesByKnowledgePoint: (knowledgePointId) =>
      bundle.learningActivities.filter(
        (activity) => activity.knowledgePointId === knowledgePointId,
      ),
    listReactionCases: () => bundle.reactionCases,
    listSourceReferences: () => bundle.sourceReferences,
    getValidationResult: () => validation,
  };
}

export const courseRepository = createCourseRepository(ionicReactionCourseBundle);
