import {
  TOPIC_LABELS,
  TRACKING_MODULES,
  type ClassroomTabKey,
  type StudentProfile,
  type StudentTimeRecord,
  type TeacherAnalyticsStore,
  type TrackingModuleId,
} from './types';

export const ACTIVE_STUDENT_STORAGE_KEY = 'lizfy_active_student_v1';
export const TEACHER_ANALYTICS_STORAGE_KEY = 'lizfy_t_metrics_v1';
export const TEACHER_PASSCODE_STORAGE_KEY = 'lizfy_t_passcode_v1';
export const TEACHER_SESSION_UNLOCK_KEY = 'lizfy_t_console_unlocked_v1';
export const DEFAULT_TEACHER_PASSCODE = '2026';

function createEmptyModuleSeconds(): Record<TrackingModuleId, number> {
  return {
    home: 0,
    start: 0,
    diagnostic: 0,
    path: 0,
    classroom_knowledge: 0,
    classroom_animation: 0,
    classroom_game: 0,
    classroom_resources: 0,
    lab_conductivity: 0,
    lab_ionic_reaction: 0,
    practice_equation: 0,
    assessment: 0,
    report: 0,
    settings: 0,
  };
}

function safeReadStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy-mode errors silently
  }
}

function safeRemoveStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors silently
  }
}

function readAnalyticsStore(): TeacherAnalyticsStore {
  const raw = safeReadStorage(TEACHER_ANALYTICS_STORAGE_KEY);
  if (!raw) {
    return { version: 1, students: {} };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<TeacherAnalyticsStore>;
    if (parsed && parsed.version === 1 && parsed.students && typeof parsed.students === 'object') {
      const normalizedStudents: Record<string, StudentTimeRecord> = {};
      for (const [id, rec] of Object.entries(parsed.students)) {
        if (rec && typeof rec.studentId === 'string' && typeof rec.studentName === 'string') {
          normalizedStudents[id] = {
            studentId: rec.studentId,
            studentName: rec.studentName,
            firstSeenAt:
              typeof rec.firstSeenAt === 'string' ? rec.firstSeenAt : new Date().toISOString(),
            lastActiveAt:
              typeof rec.lastActiveAt === 'string' ? rec.lastActiveAt : new Date().toISOString(),
            sessionsCount:
              typeof rec.sessionsCount === 'number' && rec.sessionsCount >= 0
                ? rec.sessionsCount
                : 1,
            totalSeconds:
              typeof rec.totalSeconds === 'number' && rec.totalSeconds >= 0 ? rec.totalSeconds : 0,
            moduleSeconds: {
              ...createEmptyModuleSeconds(),
              ...(rec.moduleSeconds ?? {}),
            },
            topicSeconds:
              rec.topicSeconds && typeof rec.topicSeconds === 'object'
                ? { ...rec.topicSeconds }
                : {},
          };
        }
      }
      return { version: 1, students: normalizedStudents };
    }
  } catch {
    // Corrupted JSON falls back cleanly
  }
  return { version: 1, students: {} };
}

function writeAnalyticsStore(store: TeacherAnalyticsStore): void {
  safeWriteStorage(TEACHER_ANALYTICS_STORAGE_KEY, JSON.stringify(store));
}

export function getActiveStudent(): StudentProfile | null {
  const raw = safeReadStorage(ACTIVE_STUDENT_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    if (
      parsed &&
      typeof parsed.studentId === 'string' &&
      parsed.studentId.trim().length > 0 &&
      typeof parsed.studentName === 'string' &&
      parsed.studentName.trim().length > 0
    ) {
      return {
        studentId: parsed.studentId.trim(),
        studentName: parsed.studentName.trim(),
        loggedInAt:
          typeof parsed.loggedInAt === 'string' ? parsed.loggedInAt : new Date().toISOString(),
      };
    }
  } catch {
    // Ignore malformed active student
  }
  return null;
}

export function registerAndSetActiveStudent(input: {
  studentId: string;
  studentName: string;
}): StudentProfile {
  const studentId = input.studentId.trim();
  const studentName = input.studentName.trim();
  const now = new Date().toISOString();

  const profile: StudentProfile = {
    studentId,
    studentName,
    loggedInAt: now,
  };
  safeWriteStorage(ACTIVE_STUDENT_STORAGE_KEY, JSON.stringify(profile));

  const store = readAnalyticsStore();
  const existing = store.students[studentId];
  if (existing) {
    store.students[studentId] = {
      ...existing,
      studentName,
      lastActiveAt: now,
      sessionsCount: existing.sessionsCount + 1,
    };
  } else {
    store.students[studentId] = {
      studentId,
      studentName,
      firstSeenAt: now,
      lastActiveAt: now,
      sessionsCount: 1,
      totalSeconds: 0,
      moduleSeconds: createEmptyModuleSeconds(),
      topicSeconds: {},
    };
  }
  writeAnalyticsStore(store);

  return profile;
}

export function clearActiveStudent(): void {
  safeRemoveStorage(ACTIVE_STUDENT_STORAGE_KEY);
}

export function recordModuleDuration(
  studentId: string,
  studentName: string,
  moduleId: TrackingModuleId,
  deltaSeconds: number,
  topicId?: string,
): void {
  const safeDelta = Math.round(deltaSeconds);
  if (!studentId.trim() || safeDelta <= 0) {
    return;
  }

  const normalizedId = studentId.trim();
  const now = new Date().toISOString();
  const store = readAnalyticsStore();
  const existing = store.students[normalizedId] ?? {
    studentId: normalizedId,
    studentName: studentName.trim() || '未命名学生',
    firstSeenAt: now,
    lastActiveAt: now,
    sessionsCount: 1,
    totalSeconds: 0,
    moduleSeconds: createEmptyModuleSeconds(),
    topicSeconds: {},
  };

  const nextModuleSeconds: Record<TrackingModuleId, number> = {
    ...createEmptyModuleSeconds(),
    ...existing.moduleSeconds,
  };
  nextModuleSeconds[moduleId] = (nextModuleSeconds[moduleId] ?? 0) + safeDelta;

  const nextTopicSeconds = { ...existing.topicSeconds };
  if (topicId && topicId.trim()) {
    const key = topicId.trim().toLowerCase();
    nextTopicSeconds[key] = (nextTopicSeconds[key] ?? 0) + safeDelta;
  }

  store.students[normalizedId] = {
    ...existing,
    studentName: studentName.trim() || existing.studentName,
    lastActiveAt: now,
    totalSeconds: existing.totalSeconds + safeDelta,
    moduleSeconds: nextModuleSeconds,
    topicSeconds: nextTopicSeconds,
  };

  writeAnalyticsStore(store);
}

export function getAllStudentTimeRecords(): StudentTimeRecord[] {
  const store = readAnalyticsStore();
  return Object.values(store.students).sort((a, b) => b.lastActiveAt.localeCompare(a.lastActiveAt));
}

export function deleteStudentTimeRecord(studentId: string): void {
  const store = readAnalyticsStore();
  if (store.students[studentId]) {
    delete store.students[studentId];
    writeAnalyticsStore(store);
  }
}

export function clearAllTeacherAnalytics(): void {
  writeAnalyticsStore({ version: 1, students: {} });
}

export function getTeacherPasscode(): string {
  const stored = safeReadStorage(TEACHER_PASSCODE_STORAGE_KEY);
  return stored && stored.trim().length > 0 ? stored.trim() : DEFAULT_TEACHER_PASSCODE;
}

export function verifyTeacherPasscode(input: string): boolean {
  return input.trim() === getTeacherPasscode();
}

export function updateTeacherPasscode(newPasscode: string): boolean {
  const trimmed = newPasscode.trim();
  if (trimmed.length < 4) {
    return false;
  }
  safeWriteStorage(TEACHER_PASSCODE_STORAGE_KEY, trimmed);
  return true;
}

export function resolveTrackingTarget(
  pathname: string,
  hash: string,
  activeClassroomTab?: ClassroomTabKey | null,
): { moduleId: TrackingModuleId; topicId?: string } | null {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/teacher-console') {
    return null;
  }
  if (cleanPath === '/') {
    return { moduleId: 'home' };
  }
  if (cleanPath === '/start') {
    return { moduleId: 'start' };
  }
  if (cleanPath === '/diagnostic') {
    return { moduleId: 'diagnostic' };
  }
  if (cleanPath === '/path') {
    return { moduleId: 'path' };
  }
  if (cleanPath.startsWith('/learn/')) {
    const topicId = cleanPath.slice('/learn/'.length).split('/')[0]?.toLowerCase() || undefined;
    let tab: ClassroomTabKey = activeClassroomTab ?? 'knowledge';
    if (!activeClassroomTab) {
      if (hash === '#animation') tab = 'animation';
      else if (hash === '#mini-game') tab = 'game';
      else if (hash === '#resources') tab = 'resources';
    }
    const moduleMap: Record<ClassroomTabKey, TrackingModuleId> = {
      knowledge: 'classroom_knowledge',
      animation: 'classroom_animation',
      game: 'classroom_game',
      resources: 'classroom_resources',
    };
    return { moduleId: moduleMap[tab], topicId };
  }
  if (cleanPath === '/lab/conductivity') {
    return { moduleId: 'lab_conductivity' };
  }
  if (cleanPath === '/lab/ionic-reaction') {
    return { moduleId: 'lab_ionic_reaction' };
  }
  if (cleanPath === '/practice' || cleanPath === '/practice/equation-builder') {
    return { moduleId: 'practice_equation' };
  }
  if (cleanPath === '/post-test' || cleanPath === '/assessment/final') {
    return { moduleId: 'assessment' };
  }
  if (cleanPath === '/report') {
    return { moduleId: 'report' };
  }
  if (cleanPath === '/settings/data') {
    return { moduleId: 'settings' };
  }
  return null;
}

export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  if (seconds < 60) {
    return `${seconds} 秒`;
  }
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remSeconds = seconds % 60;
  if (hours > 0) {
    return `${hours} 小时 ${minutes} 分 ${remSeconds} 秒`;
  }
  return `${minutes} 分 ${remSeconds} 秒`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportAnalyticsToCsv(records: StudentTimeRecord[]): string {
  const topicKeys = Object.keys(TOPIC_LABELS);
  const headers = [
    '学生编号',
    '学生姓名',
    '登录次数',
    '总学习时长(秒)',
    '总学习时长(可读)',
    ...TRACKING_MODULES.map((m) => `${m.label}(秒)`),
    ...topicKeys.map((k) => `${TOPIC_LABELS[k]}(秒)`),
    '首次进入时间',
    '最近活跃时间',
  ];

  const rows = records.map((rec) => [
    rec.studentId,
    rec.studentName,
    rec.sessionsCount,
    rec.totalSeconds,
    formatDuration(rec.totalSeconds),
    ...TRACKING_MODULES.map((m) => rec.moduleSeconds[m.id] ?? 0),
    ...topicKeys.map((k) => rec.topicSeconds[k] ?? 0),
    rec.firstSeenAt,
    rec.lastActiveAt,
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return `\uFEFF${lines.join('\r\n')}`;
}
