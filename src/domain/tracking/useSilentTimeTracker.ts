import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { recordModuleDuration, resolveTrackingTarget } from './storage';
import type { ClassroomTabKey, StudentProfile } from './types';

export const CLASSROOM_TAB_EVENT = 'lizfy:classroom-tab-change';

export interface ClassroomTabEventDetail {
  topicId: string;
  tab: ClassroomTabKey;
}

/**
 * 静默追踪当前已录入学生在各学习模块中的活跃停留时长。
 * 仅在页面可见时累计，切换路由、切换课堂标签、切出标签页或关闭页面时自动落盘。
 * 界面无任何可见提示，学生端不可见。
 */
export function useSilentTimeTracker(activeStudent: StudentProfile | null): void {
  const location = useLocation();
  const classroomTabRef = useRef<ClassroomTabKey | null>(null);
  const activeStartMsRef = useRef<number | null>(null);
  const currentTargetRef = useRef<ReturnType<typeof resolveTrackingTarget>>(null);

  useEffect(() => {
    if (!activeStudent) {
      activeStartMsRef.current = null;
      currentTargetRef.current = null;
      return;
    }

    const flush = () => {
      if (activeStartMsRef.current === null || !currentTargetRef.current) {
        return;
      }
      const now = Date.now();
      const elapsedSeconds = Math.floor((now - activeStartMsRef.current) / 1000);
      if (elapsedSeconds >= 1) {
        recordModuleDuration(
          activeStudent.studentId,
          activeStudent.studentName,
          currentTargetRef.current.moduleId,
          elapsedSeconds,
          currentTargetRef.current.topicId,
        );
        // 保留不足 1 秒的余数，避免定时刷新丢秒
        activeStartMsRef.current += elapsedSeconds * 1000;
      }
    };

    const syncTarget = (tabOverride?: ClassroomTabKey | null) => {
      flush();
      const nextTarget = resolveTrackingTarget(
        location.pathname,
        location.hash,
        location.pathname.startsWith('/learn/') ? (tabOverride ?? classroomTabRef.current) : null,
      );
      currentTargetRef.current = nextTarget;
      activeStartMsRef.current =
        nextTarget && document.visibilityState === 'visible' ? Date.now() : null;
    };

    if (!location.pathname.startsWith('/learn/')) {
      classroomTabRef.current = null;
    }
    syncTarget(classroomTabRef.current);

    const handleClassroomTabChange = (event: Event) => {
      const custom = event as CustomEvent<ClassroomTabEventDetail>;
      if (custom.detail?.tab) {
        classroomTabRef.current = custom.detail.tab;
        syncTarget(custom.detail.tab);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flush();
        activeStartMsRef.current = null;
      } else if (currentTargetRef.current) {
        activeStartMsRef.current = Date.now();
      }
    };

    const handlePageHide = () => {
      flush();
      activeStartMsRef.current = null;
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        flush();
      }
    }, 5000);

    window.addEventListener(CLASSROOM_TAB_EVENT, handleClassroomTabChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener(CLASSROOM_TAB_EVENT, handleClassroomTabChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
      flush();
      activeStartMsRef.current = null;
    };
  }, [activeStudent, location.pathname, location.hash]);
}
