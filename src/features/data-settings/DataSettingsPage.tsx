import { useState } from 'react';
import { useLearningState } from '../../domain/learning/useLearningState';
import styles from '../../styles/learning.module.css';

export function DataSettingsPage() {
  const { state, resetAllData } = useLearningState();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleExport = () => {
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lixilab-learning-record-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage('已导出本地学习记录 JSON 文件。');
  };

  const handleClear = async () => {
    await resetAllData();
    setStatusMessage('已清空本机保存的全部学习进度、测评记录与错题本。');
  };

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>本地优先 · 数据完全归你掌控</p>
        <h2 id="page-title" className={styles.title}>
          本地数据管理
        </h2>
        <p className={styles.lead}>
          离析课堂（LixiLab）采用纯本地存储（IndexedDB
          优先，不支持时自动降级本地缓存），不上传任何个人学习数据到远程服务器。
        </p>
      </header>

      <section className={styles.card} aria-labelledby="storage-summary-title">
        <h3 id="storage-summary-title" className={styles.cardTitle}>
          当前本地存储状态
        </h3>
        <ul className={styles.list}>
          <li>
            已选学习路径：
            {state.entryMode === 'DIAGNOSTIC_FIRST'
              ? '路径 A（诊断查漏）'
              : state.entryMode === 'SEQUENTIAL'
                ? '路径 B（顺序学习）'
                : '尚未选择'}
          </li>
          <li>已标记学完知识点数：{state.completedTopicIds.length} 个</li>
          <li>已保存测评会话数：{state.sessions.length} 次</li>
          <li>当前错题本记录数：{state.wrongQuestionIds.length} 题</li>
          <li>最近更新时间：{state.updatedAt ?? '暂无记录'}</li>
        </ul>

        {statusMessage && (
          <div className={styles.cardSoft} role="status">
            <p className={styles.cardText}>{statusMessage}</p>
          </div>
        )}

        <div className={styles.actions}>
          <button type="button" className={styles.secondaryBtn} onClick={handleExport}>
            导出学习记录（JSON）
          </button>
          <button type="button" className={styles.dangerBtn} onClick={() => void handleClear()}>
            清空全部本地学习记录
          </button>
        </div>
      </section>
    </article>
  );
}
