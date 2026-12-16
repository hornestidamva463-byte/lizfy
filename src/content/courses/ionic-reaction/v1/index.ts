import type { CourseBundle } from '../../../../domain/content/types';
import { ionicReactionCourse } from './course';
import { knowledgePoints } from './knowledge-points';
import { learningActivities } from './learning-activities';
import { misconceptions } from './misconceptions';
import { questions } from './questions';
import { reactionCases } from './reaction-cases';
import { resources } from './resources';
import { sourceReferences } from './source-references';

export const ionicReactionCourseBundle: CourseBundle = {
  course: ionicReactionCourse,
  knowledgePoints,
  misconceptions,
  questions,
  resources,
  learningActivities,
  reactionCases,
  sourceReferences,
};

export {
  ionicReactionCourse,
  knowledgePoints,
  learningActivities,
  misconceptions,
  questions,
  reactionCases,
  resources,
  sourceReferences,
};
