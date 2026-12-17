export interface StudentProfile {
  studentId: string;
  studentName: string;
  loggedInAt: string;
}

export type ClassroomTabKey = 'knowledge' | 'animation' | 'game' | 'resources';

export type TrackingModuleId =
  | 'home'
  | 'start'
  | 'diagnostic'
  | 'path'
  | 'classroom_knowledge'
  | 'classroom_animation'
  | 'classroom_game'
  | 'classroom_resources'
  | 'lab_conductivity'
  | 'lab_ionic_reaction'
  | 'practice_equation'
  | 'assessment'
  | 'report'
  | 'settings';

export interface TrackingModuleMeta {
  id: TrackingModuleId;
  label: string;
  group: 'classroom' | 'lab' | 'assessment' | 'navigation';
}

export const TRACKING_MODULES: readonly TrackingModuleMeta[] = [
  { id: 'classroom_knowledge', label: '知识课堂 · 知识点精讲', group: 'classroom' },
  { id: 'classroom_animation', label: '知识课堂 · 微观动画', group: 'classroom' },
  { id: 'classroom_game', label: '知识课堂 · 互动小游戏', group: 'classroom' },
  { id: 'classroom_resources', label: '知识课堂 · 配套视频', group: 'classroom' },
  { id: 'lab_conductivity', label: '导电性实验室', group: 'lab' },
  { id: 'lab_ionic_reaction', label: '离子反应实验室', group: 'lab' },
  { id: 'practice_equation', label: '全章题目练习与构建器', group: 'lab' },
  { id: 'diagnostic', label: '知识诊断', group: 'assessment' },
  { id: 'assessment', label: '学后测试与章节测试', group: 'assessment' },
  { id: 'path', label: '学习路径与图谱', group: 'navigation' },
  { id: 'report', label: '学习报告', group: 'navigation' },
  { id: 'start', label: '学习入口', group: 'navigation' },
  { id: 'home', label: '首页概览', group: 'navigation' },
  { id: 'settings', label: '本地数据管理', group: 'navigation' },
] as const;

export const TOPIC_LABELS: Record<string, string> = {
  k1: 'K1 导电性与电解质',
  k2: 'K2 电解质的电离',
  k3: 'K3 离子反应实质',
  k4: 'K4 离子反应条件',
  k5: 'K5 离子共存',
  k6: 'K6 离子方程式书写',
  k7: 'K7 意义与正误判断',
};

export interface StudentTimeRecord {
  studentId: string;
  studentName: string;
  firstSeenAt: string;
  lastActiveAt: string;
  sessionsCount: number;
  totalSeconds: number;
  moduleSeconds: Record<TrackingModuleId, number>;
  topicSeconds: Record<string, number>;
}

export interface TeacherAnalyticsStore {
  version: 1;
  students: Record<string, StudentTimeRecord>;
}
