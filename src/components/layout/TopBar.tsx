import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { StudentProfile } from '../../domain/tracking/types';
import { Icon } from '../ui/Icon';
import styles from './TopBar.module.css';

interface TopBarProps {
  pageTitle: string;
  activeStudent?: StudentProfile | null;
  onSwitchStudent?: () => void;
}

export function TopBar({ pageTitle, activeStudent, onSwitchStudent }: TopBarProps) {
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

        {activeStudent ? (
          <div className={styles.studentChip} aria-label="当前学生信息">
            <span className={styles.studentName}>{activeStudent.studentName}</span>
            <span className={styles.studentId}>{activeStudent.studentId}</span>
            {onSwitchStudent ? (
              <button
                type="button"
                className={styles.switchBtn}
                onClick={onSwitchStudent}
                title="切换学生账号"
              >
                切换学生
              </button>
            ) : null}
          </div>
        ) : null}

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
              lizfy
              是高中化学《离子反应》桌面端互动学习系统。请通过左侧导航进入双路径入口、知识课堂、互动实验室、方程式构建器与学习报告；所有学习记录均保存在本机浏览器。
            </p>
            <p className={styles.helpHint}>按 Esc 可关闭本面板。</p>
          </div>
        ) : null}
      </div>
    </header>
  );
}
