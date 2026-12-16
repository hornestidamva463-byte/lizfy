import type { Course } from '../../../../domain/content/types';

export const ionicReactionCourse: Course = {
  id: 'ionic-reaction',
  title: '离子反应',
  description:
    '人教版2019年版高中化学必修第一册第一章第二节《离子反应》互动学习课程，包含 K1—K6 知识精讲、6 个结构化反应案例与 18 道诊断巩固题库。',
  textbook: {
    edition: '人教版2019年版',
    volume: '必修 第一册',
    chapter: '第一章',
    section: '第二节',
    sectionTitle: '离子反应',
  },
  contentVersion: '0.2.0',
  schemaVersion: '3.0.0',
  contentStatus: 'READY_FOR_REVIEW',
  defaultEntryPointId: 'K1',
  knowledgePointIds: ['K1', 'K2', 'K3', 'K4', 'K5', 'K6'],
  sourceIds: [
    'SRC-INTERNAL-LEARNING-SCOPE',
    'SRC-INTERNAL-TEXTBOOK-MAPPING',
    'SRC-TEXTBOOK-BASELINE',
    'SRC-CURRICULUM-STANDARD',
  ],
};
