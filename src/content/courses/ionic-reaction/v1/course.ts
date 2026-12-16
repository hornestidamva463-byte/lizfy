import type { Course } from '../../../../domain/content/types';

export const ionicReactionCourse: Course = {
  id: 'ionic-reaction',
  title: '离子反应',
  description:
    '高中化学必修第一册第一章第二节“离子反应”课程骨架；K1—K6 为统一数据驱动的知识点节点，当前仅建立数据契约与占位内容。',
  textbook: {
    edition: '人教版2019年版',
    volume: '必修 第一册',
    chapter: '第一章',
    section: '第二节',
    sectionTitle: '离子反应',
  },
  contentVersion: '0.1.0',
  schemaVersion: '1.0.0',
  contentStatus: 'UNDER_CONSTRUCTION',
  defaultEntryPointId: 'K1',
  knowledgePointIds: ['K1', 'K2', 'K3', 'K4', 'K5', 'K6'],
  sourceIds: [
    'SRC-INTERNAL-LEARNING-SCOPE',
    'SRC-INTERNAL-TEXTBOOK-MAPPING',
    'SRC-TEXTBOOK-BASELINE',
    'SRC-CURRICULUM-STANDARD',
  ],
};
