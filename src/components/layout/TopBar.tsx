import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../ui/Icon';
import styles from './TopBar.module.css';

interface TopBarProps {
  pageTitle: string;
}

export function TopBar({ pageTitle }: TopBarProps) {
  const [helpOpen, setHelpOpen] = useState(false);
  const helpButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!helpOpen) {
      return;
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setHelpOpen(false);
        helpButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [helpOpen]);

  const closeHelp = () => {
    setHelpOpen(false);
    helpButtonRef.current?.focus();
  };

  return (
    <header className={styles.topbar}>
      <Link to="/" className={styles.brand} aria-label="lizfy 首页">
        <Icon name="mark" className={styles.brandMark} />
        <span className={styles.brandName}>lizfy</span>
      </Link>

      <div className={styles.titleArea}>
        <span className={styles.titleDivider} aria-hidden="true">
          /
        </span>
        <h1 className={styles.pageTitle}>{pageTitle}</h1>
      </div>

      <div className={styles.actions}>
        <button
          ref={helpButtonRef}
          type="button"
          className={styles.helpButton}
          aria-expanded={helpOpen}
          aria-controls="help-panel"
          onClick={() => setHelpOpen((open) => !open)}
        >
          <Icon name="help" className={styles.helpIcon} />
          <span>帮助</span>
        </button>

        {helpOpen ? (
          <div
            id="help-panel"
            className={styles.helpPanel}
            role="dialog"
            aria-modal="false"
            aria-labelledby="help-panel-title"
          >
            <div className={styles.helpHeader}>
              <h2 id="help-panel-title" className={styles.helpTitle}>
                使用帮助
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                className={styles.helpClose}
                onClick={closeHelp}
              >
                关闭
              </button>
            </div>
            <p className={styles.helpText}>
              当前版本为 lizfy
              桌面端页面框架。请使用左侧导航切换页面；具体学习功能将在后续阶段实现。
            </p>
            <p className={styles.helpHint}>按 Esc 可关闭本面板。</p>
          </div>
        ) : null}
      </div>
    </header>
  );
}
