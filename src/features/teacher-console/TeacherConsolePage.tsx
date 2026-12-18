import { Fragment, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/ui/Icon';
import { useLearningState } from '../../domain/learning/useLearningState';
import {
  clearAllTeacherAnalytics,
  deleteStudentTimeRecord,
  exportAnalyticsToCsv,
  formatDuration,
  getAllStudentTimeRecords,
  TEACHER_SESSION_UNLOCK_KEY,
  updateTeacherPasscode,
  verifyTeacherPasscode,
} from '../../domain/tracking/storage';
import {
  TOPIC_LABELS,
  TRACKING_MODULES,
  type StudentTimeRecord,
} from '../../domain/tracking/types';
import { AiAssistantSettings } from './AiAssistantSettings';
import { QuestionBankManager } from './QuestionBankManager';
import { QuizConfigPanel } from './QuizConfigPanel';
import styles from './TeacherConsolePage.module.css';

function formatIsoTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    return iso;
  }
}

function sumGroupSeconds(
  rec: StudentTimeRecord,
  group: 'classroom' | 'lab' | 'assessment' | 'navigation',
): number {
  return TRACKING_MODULES.filter((m) => m.group === group).reduce(
    (sum, m) => sum + (rec.moduleSeconds[m.id] ?? 0),
    0,
  );
}

export function TeacherConsolePage() {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(TEACHER_SESSION_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [records, setRecords] = useState<StudentTimeRecord[]>(() => getAllStudentTimeRecords());
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmClearLearning, setConfirmClearLearning] = useState(false);
  const { state: learningState, resetAllData: resetLearningData } = useLearningState();

  const [activeTab, setActiveTab] = useState<'analytics' | 'qbank' | 'quiz-config' | 'ai-settings'>(
    'analytics',
  );
  const [passcodePanelOpen, setPasscodePanelOpen] = useState(false);
  const [newPasscodeInput, setNewPasscodeInput] = useState('');

  useEffect(() => {
    document.title = '教师学习时长后台 | 离析课堂 LixiLab';
  }, []);

  const refreshRecords = () => {
    setRecords(getAllStudentTimeRecords());
    setStatusMessage('已刷新最新学生学习时长数据。');
  };

  const handleUnlock = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (verifyTeacherPasscode(passcodeInput)) {
      setUnlocked(true);
      setAuthError(null);
      setPasscodeInput('');
      setRecords(getAllStudentTimeRecords());
      try {
        window.sessionStorage.setItem(TEACHER_SESSION_UNLOCK_KEY, '1');
      } catch {
        // Ignore sessionStorage errors
      }
    } else {
      setAuthError('后台访问口令不正确，请重新输入。');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    try {
      window.sessionStorage.removeItem(TEACHER_SESSION_UNLOCK_KEY);
    } catch {
      // Ignore sessionStorage errors
    }
  };

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) => r.studentId.toLowerCase().includes(q) || r.studentName.toLowerCase().includes(q),
    );
  }, [records, searchQuery]);

  const summaryStats = useMemo(() => {
    const totalStudents = records.length;
    const totalSeconds = records.reduce((acc, r) => acc + r.totalSeconds, 0);
    const avgSeconds = totalStudents > 0 ? Math.round(totalSeconds / totalStudents) : 0;

    let topModuleLabel = '暂无数据';
    let topModuleMax = 0;
    for (const mod of TRACKING_MODULES) {
      const modTotal = records.reduce((acc, r) => acc + (r.moduleSeconds[mod.id] ?? 0), 0);
      if (modTotal > topModuleMax) {
        topModuleMax = modTotal;
        topModuleLabel = mod.label;
      }
    }

    return { totalStudents, totalSeconds, avgSeconds, topModuleLabel };
  }, [records]);

  const handleExportCsv = () => {
    const csv = exportAnalyticsToCsv(filteredRecords);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lixilab-student-study-time-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage(`已导出 ${filteredRecords.length} 条学生学习时长记录（CSV 表格）。`);
  };

  const handleExportJson = () => {
    const json = JSON.stringify(filteredRecords, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lixilab-student-study-time-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage(`已导出 ${filteredRecords.length} 条学生学习时长记录（JSON）。`);
  };

  const handleDeleteOne = (studentId: string) => {
    deleteStudentTimeRecord(studentId);
    setRecords(getAllStudentTimeRecords());
    if (expandedStudentId === studentId) {
      setExpandedStudentId(null);
    }
    setStatusMessage(`已删除学生编号「${studentId}」的时长记录。`);
  };

  const handleClearAll = () => {
    clearAllTeacherAnalytics();
    setRecords([]);
    setExpandedStudentId(null);
    setConfirmClear(false);
    setStatusMessage('已清空全部学生学习时长统计记录。');
  };

  const handleExportLearningRecord = () => {
    const json = JSON.stringify(learningState, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lixilab-learning-record-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage('已导出本机学生学习进度记录（JSON）。');
  };

  const handleClearLearningRecord = async () => {
    await resetLearningData();
    setConfirmClearLearning(false);
    setStatusMessage('已清空本机保存的全部学习进度、测评记录与错题本。');
  };

  const handleUpdatePasscode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (updateTeacherPasscode(newPasscodeInput)) {
      setNewPasscodeInput('');
      setPasscodePanelOpen(false);
      setStatusMessage('已更新教师后台访问口令。');
    } else {
      setStatusMessage('新口令长度至少需要 4 个字符。');
    }
  };

  if (!unlocked) {
    return (
      <div className={styles.gateWrapper}>
        <div className={styles.gateCard}>
          <div className={styles.gateHeader}>
            <Icon name="mark" className={styles.brandMark} />
            <span className={styles.brandName}>离析课堂 · 教师数据后台</span>
          </div>
          <h1 className={styles.gateTitle}>请输入后台访问口令</h1>
          <p className={styles.gateDesc}>
            本页面仅供教师查看各编号学生在各学习模块的停留时长，学生端界面无入口且不可见。
          </p>
          <form className={styles.gateForm} onSubmit={handleUnlock} noValidate>
            <label htmlFor="teacher-passcode-input" className={styles.label}>
              访问口令
            </label>
            <input
              id="teacher-passcode-input"
              type="password"
              autoFocus
              placeholder="请输入教师后台口令"
              className={styles.input}
              value={passcodeInput}
              onChange={(event) => {
                setPasscodeInput(event.target.value);
                if (authError) setAuthError(null);
              }}
            />
            {authError ? (
              <p className={styles.errorText} role="alert">
                {authError}
              </p>
            ) : null}
            <button type="submit" className={styles.primaryBtn}>
              进入教师后台
            </button>
          </form>
          <div className={styles.gateFooter}>
            <Link to="/" className={styles.backLink}>
              ← 返回学生端首页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.consoleRoot}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Icon name="mark" className={styles.brandMark} />
          <div>
            <h1 className={styles.headerTitle}>
              离析课堂教师后台 · 学习时长统计、题库管理与 AI 配置
            </h1>
            <p className={styles.headerSub}>
              按学生编号独立汇总各模块活跃学习时长（仅统计页面可见时的有效学习时间，学生端不可见）
            </p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryBtn} onClick={refreshRecords}>
            刷新数据
          </button>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => setPasscodePanelOpen((v) => !v)}
          >
            修改口令
          </button>
          <button type="button" className={styles.secondaryBtn} onClick={handleLock}>
            锁定后台
          </button>
          <Link to="/" className={styles.secondaryLink}>
            返回学生端
          </Link>
        </div>
      </header>

      <main className={styles.main}>
        <div
          role="tablist"
          aria-label="教师后台功能切换"
          style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'analytics'}
            onClick={() => setActiveTab('analytics')}
            style={{
              padding: '9px 18px',
              borderRadius: 10,
              border: activeTab === 'analytics' ? '1px solid #0f5c53' : '1px solid #cbd5e1',
              background: activeTab === 'analytics' ? '#0f5c53' : '#ffffff',
              color: activeTab === 'analytics' ? '#ffffff' : '#1e293b',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            📊 学生学习时长统计
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'qbank'}
            onClick={() => setActiveTab('qbank')}
            style={{
              padding: '9px 18px',
              borderRadius: 10,
              border: activeTab === 'qbank' ? '1px solid #0f5c53' : '1px solid #cbd5e1',
              background: activeTab === 'qbank' ? '#0f5c53' : '#ffffff',
              color: activeTab === 'qbank' ? '#ffffff' : '#1e293b',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            📚 题库管理
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'quiz-config'}
            onClick={() => setActiveTab('quiz-config')}
            style={{
              padding: '9px 18px',
              borderRadius: 10,
              border: activeTab === 'quiz-config' ? '1px solid #0f5c53' : '1px solid #cbd5e1',
              background: activeTab === 'quiz-config' ? '#0f5c53' : '#ffffff',
              color: activeTab === 'quiz-config' ? '#ffffff' : '#1e293b',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            🎯 出题与难度配置
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ai-settings'}
            onClick={() => setActiveTab('ai-settings')}
            style={{
              padding: '9px 18px',
              borderRadius: 10,
              border: activeTab === 'ai-settings' ? '1px solid #0f5c53' : '1px solid #cbd5e1',
              background: activeTab === 'ai-settings' ? '#0f5c53' : '#ffffff',
              color: activeTab === 'ai-settings' ? '#ffffff' : '#1e293b',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            ✨ AI 助教设置
          </button>
        </div>

        {activeTab === 'qbank' ? (
          <QuestionBankManager />
        ) : activeTab === 'quiz-config' ? (
          <QuizConfigPanel />
        ) : activeTab === 'ai-settings' ? (
          <AiAssistantSettings />
        ) : (
          <>
            <section className={styles.kpiGrid} aria-label="总体统计概览">
              <div className={styles.kpiCard}>
                <span className={styles.kpiLabel}>已记录学生人数</span>
                <strong className={styles.kpiValue}>{summaryStats.totalStudents} 人</strong>
              </div>
              <div className={styles.kpiCard}>
                <span className={styles.kpiLabel}>累计总学习时长</span>
                <strong className={styles.kpiValue}>
                  {formatDuration(summaryStats.totalSeconds)}
                </strong>
              </div>
              <div className={styles.kpiCard}>
                <span className={styles.kpiLabel}>人均学习时长</span>
                <strong className={styles.kpiValue}>
                  {formatDuration(summaryStats.avgSeconds)}
                </strong>
              </div>
              <div className={styles.kpiCard}>
                <span className={styles.kpiLabel}>累计最常停留模块</span>
                <strong className={styles.kpiValueSmall}>{summaryStats.topModuleLabel}</strong>
              </div>
            </section>

            {passcodePanelOpen ? (
              <form className={styles.passcodeBox} onSubmit={handleUpdatePasscode}>
                <label htmlFor="new-passcode-input" className={styles.label}>
                  设置新后台口令（至少 4 位）：
                </label>
                <input
                  id="new-passcode-input"
                  type="password"
                  className={styles.inlineInput}
                  value={newPasscodeInput}
                  onChange={(event) => setNewPasscodeInput(event.target.value)}
                  placeholder="输入新口令"
                />
                <button type="submit" className={styles.primaryBtnSmall}>
                  保存新口令
                </button>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setPasscodePanelOpen(false)}
                >
                  取消
                </button>
              </form>
            ) : null}

            {statusMessage ? (
              <div className={styles.statusBanner} role="status">
                {statusMessage}
              </div>
            ) : null}

            <section className={styles.toolbar} aria-label="筛选与导出操作">
              <input
                type="search"
                className={styles.searchInput}
                placeholder="按学生编号或姓名搜索…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="按学生编号或姓名搜索"
              />
              <div className={styles.toolbarRight}>
                <button
                  type="button"
                  className={styles.primaryBtnSmall}
                  onClick={handleExportCsv}
                  disabled={filteredRecords.length === 0}
                >
                  导出 Excel 表格（CSV）
                </button>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={handleExportJson}
                  disabled={filteredRecords.length === 0}
                >
                  导出 JSON
                </button>
                {confirmClear ? (
                  <div className={styles.confirmGroup}>
                    <span className={styles.confirmPrompt}>确认清空全部记录？</span>
                    <button type="button" className={styles.dangerBtn} onClick={handleClearAll}>
                      确认清空
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setConfirmClear(false)}
                    >
                      取消
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className={styles.dangerOutlineBtn}
                    onClick={() => setConfirmClear(true)}
                    disabled={records.length === 0}
                  >
                    清空全部记录
                  </button>
                )}
              </div>
            </section>

            <section className={styles.tableCard} aria-label="学生各模块学习时长明细表">
              {filteredRecords.length === 0 ? (
                <div className={styles.emptyState}>
                  <p className={styles.emptyTitle}>暂无匹配的学生学习时长记录</p>
                  <p className={styles.emptyDesc}>
                    学生在入口页录入姓名与编号并进入系统学习后，其各模块停留时长将自动静默汇总到此处。
                  </p>
                </div>
              ) : (
                <div className={styles.tableScroll}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>学生编号</th>
                        <th>学生姓名</th>
                        <th>登录次数</th>
                        <th>总学习时长</th>
                        <th>知识课堂合计</th>
                        <th>题目练习与构建器</th>
                        <th>诊断与章节测试</th>
                        <th>路径/报告/导航</th>
                        <th>最近活跃时间</th>
                        <th>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRecords.map((rec) => {
                        const isExpanded = expandedStudentId === rec.studentId;
                        const classroomSec = sumGroupSeconds(rec, 'classroom');
                        const labSec = sumGroupSeconds(rec, 'lab');
                        const assessSec = sumGroupSeconds(rec, 'assessment');
                        const navSec = sumGroupSeconds(rec, 'navigation');

                        return (
                          <Fragment key={rec.studentId}>
                            <tr className={isExpanded ? styles.expandedParentRow : undefined}>
                              <td className={styles.monoCell}>{rec.studentId}</td>
                              <td className={styles.nameCell}>{rec.studentName}</td>
                              <td>{rec.sessionsCount} 次</td>
                              <td className={styles.totalCell}>
                                {formatDuration(rec.totalSeconds)}
                              </td>
                              <td>{formatDuration(classroomSec)}</td>
                              <td>{formatDuration(labSec)}</td>
                              <td>{formatDuration(assessSec)}</td>
                              <td>{formatDuration(navSec)}</td>
                              <td className={styles.timeCell}>{formatIsoTime(rec.lastActiveAt)}</td>
                              <td className={styles.actionCell}>
                                <button
                                  type="button"
                                  className={styles.linkBtn}
                                  onClick={() =>
                                    setExpandedStudentId(isExpanded ? null : rec.studentId)
                                  }
                                >
                                  {isExpanded ? '收起明细' : '查看明细'}
                                </button>
                                <button
                                  type="button"
                                  className={styles.deleteLinkBtn}
                                  onClick={() => handleDeleteOne(rec.studentId)}
                                >
                                  删除
                                </button>
                              </td>
                            </tr>
                            {isExpanded ? (
                              <tr className={styles.detailRow}>
                                <td colSpan={10}>
                                  <div className={styles.detailPanel}>
                                    <div className={styles.detailSection}>
                                      <h3 className={styles.detailHeading}>
                                        各功能模块学习时长明细（{rec.studentName} · {rec.studentId}
                                        ）
                                      </h3>
                                      <div className={styles.moduleBarsGrid}>
                                        {TRACKING_MODULES.map((mod) => {
                                          const sec = rec.moduleSeconds[mod.id] ?? 0;
                                          const ratio =
                                            rec.totalSeconds > 0
                                              ? Math.min(
                                                  100,
                                                  Math.round((sec / rec.totalSeconds) * 100),
                                                )
                                              : 0;
                                          return (
                                            <div key={mod.id} className={styles.moduleBarItem}>
                                              <div className={styles.moduleBarHeader}>
                                                <span>{mod.label}</span>
                                                <strong>{formatDuration(sec)}</strong>
                                              </div>
                                              <div className={styles.barTrack}>
                                                <div
                                                  className={styles.barFill}
                                                  style={{ width: `${ratio}%` }}
                                                />
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>

                                    <div className={styles.detailSection}>
                                      <h3 className={styles.detailHeading}>
                                        知识课堂 K1–K7 分知识点停留时长
                                      </h3>
                                      <div className={styles.topicGrid}>
                                        {Object.entries(TOPIC_LABELS).map(([tid, label]) => (
                                          <div key={tid} className={styles.topicChip}>
                                            <span className={styles.topicChipLabel}>{label}</span>
                                            <strong className={styles.topicChipValue}>
                                              {formatDuration(rec.topicSeconds[tid] ?? 0)}
                                            </strong>
                                          </div>
                                        ))}
                                      </div>
                                      <p className={styles.detailMeta}>
                                        首次进入：{formatIsoTime(rec.firstSeenAt)} ｜ 最近活跃：
                                        {formatIsoTime(rec.lastActiveAt)}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            ) : null}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className={styles.tableCard} aria-label="本机学习进度数据管理">
              <div className={styles.detailPanel}>
                <div className={styles.toolbar}>
                  <div>
                    <h2 className={styles.detailHeading}>
                      本机学习进度与测评数据管理（仅教师可见）
                    </h2>
                    <p className={styles.detailMeta}>
                      已标记学完知识点：{learningState.completedTopicIds.length} 个 ｜
                      已保存测评会话：
                      {learningState.sessions.length} 次 ｜ 错题本记录：
                      {learningState.wrongQuestionIds.length} 题
                    </p>
                  </div>
                  <div className={styles.toolbarRight}>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={handleExportLearningRecord}
                    >
                      导出学习进度（JSON）
                    </button>
                    {confirmClearLearning ? (
                      <div className={styles.confirmGroup}>
                        <span className={styles.confirmPrompt}>确认清空学习进度？</span>
                        <button
                          type="button"
                          className={styles.dangerBtn}
                          onClick={() => void handleClearLearningRecord()}
                        >
                          确认清空
                        </button>
                        <button
                          type="button"
                          className={styles.secondaryBtn}
                          onClick={() => setConfirmClearLearning(false)}
                        >
                          取消
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={styles.dangerOutlineBtn}
                        onClick={() => setConfirmClearLearning(true)}
                      >
                        清空全部本地学习记录
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <footer className={styles.consoleFooter}>
              数据说明：学生端已隐藏「本地数据管理」以防误删。教师可随时在学生端左下角版本标识处连续点击
              5 次进入本后台（默认口令 2026）。若需汇总多台机房电脑的学生数据，可点击上方「导出
              Excel 表格（CSV）」进行合并。
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
