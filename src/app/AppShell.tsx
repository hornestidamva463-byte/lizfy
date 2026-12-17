import { useEffect, useState } from 'react';
import { Outlet, useMatches } from 'react-router-dom';
import { GlobalAiAssistant } from '../components/ai-assistant/GlobalAiAssistant';
import { Sidebar } from '../components/layout/Sidebar';
import { TopBar } from '../components/layout/TopBar';
import { Icon } from '../components/ui/Icon';
import { clearActiveStudent, getActiveStudent } from '../domain/tracking/storage';
import type { StudentProfile } from '../domain/tracking/types';
import { useSilentTimeTracker } from '../domain/tracking/useSilentTimeTracker';
import { StudentEntryGate } from '../features/student-entry/StudentEntryGate';
import styles from './AppShell.module.css';

interface RouteHandle {
  title?: string;
}

function resolvePageTitle(matches: Array<{ handle?: unknown }>): string {
  for (let index = matches.length - 1; index >= 0; index -= 1) {
    const handle = matches[index]?.handle as RouteHandle | undefined;
    if (handle?.title) {
      return handle.title;
    }
  }
  return '页面未找到';
}

export function AppShell() {
  const matches = useMatches();
  const pageTitle = resolvePageTitle(matches);
  const [activeStudent, setActiveStudent] = useState<StudentProfile | null>(() =>
    getActiveStudent(),
  );

  useSilentTimeTracker(activeStudent);

  useEffect(() => {
    document.title = `${pageTitle} | 离析课堂 LixiLab`;
  }, [pageTitle]);

  const handleSwitchStudent = () => {
    clearActiveStudent();
    setActiveStudent(null);
  };

  return (
    <div className={styles.appRoot}>
      <a className={styles.skipLink} href="#main-content">
        跳到主要内容
      </a>

      <div className={styles.desktopShell}>
        {activeStudent ? (
          <>
            <TopBar
              pageTitle={pageTitle}
              activeStudent={activeStudent}
              onSwitchStudent={handleSwitchStudent}
            />
            <Sidebar />
            <div className={styles.workspace}>
              <main id="main-content" className={styles.main} tabIndex={-1}>
                <div className={styles.content}>
                  <Outlet />
                </div>
              </main>
            </div>
            <GlobalAiAssistant studentName={activeStudent.studentName} />
          </>
        ) : (
          <StudentEntryGate onEntered={setActiveStudent} />
        )}
      </div>

      <section className={styles.desktopNotice} aria-labelledby="desktop-notice-title">
        <div className={styles.desktopNoticeContent}>
          <Icon name="mark" className={styles.desktopNoticeMark} />
          <p className={styles.desktopNoticeEyebrow}>离析课堂 · LixiLab</p>
          <h1 id="desktop-notice-title" className={styles.desktopNoticeTitle}>
            请使用电脑端访问离析课堂
          </h1>
          <p className={styles.desktopNoticeText}>
            离析课堂（LixiLab）当前仅支持宽度 1024 像素及以上的桌面浏览器（Chrome 或
            Edge），暂不提供手机和平板布局。
          </p>
        </div>
      </section>
    </div>
  );
}
