import { useEffect } from 'react';
import { Outlet, useMatches } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { TopBar } from '../components/layout/TopBar';
import { Icon } from '../components/ui/Icon';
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

  useEffect(() => {
    document.title = `${pageTitle} | lizfy`;
  }, [pageTitle]);

  return (
    <div className={styles.appRoot}>
      <a className={styles.skipLink} href="#main-content">
        跳到主要内容
      </a>

      <div className={styles.desktopShell}>
        <TopBar pageTitle={pageTitle} />
        <Sidebar />
        <div className={styles.workspace}>
          <main id="main-content" className={styles.main} tabIndex={-1}>
            <div className={styles.content}>
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <section className={styles.desktopNotice} aria-labelledby="desktop-notice-title">
        <div className={styles.desktopNoticeContent}>
          <Icon name="mark" className={styles.desktopNoticeMark} />
          <p className={styles.desktopNoticeEyebrow}>lizfy</p>
          <h1 id="desktop-notice-title" className={styles.desktopNoticeTitle}>
            请使用电脑端访问 lizfy
          </h1>
          <p className={styles.desktopNoticeText}>
            lizfy 当前仅支持宽度 1024 像素及以上的桌面浏览器（Chrome 或
            Edge），暂不提供手机和平板布局。
          </p>
        </div>
      </section>
    </div>
  );
}
