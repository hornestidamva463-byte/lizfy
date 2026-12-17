import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseRepository } from '../../domain/content/repository';
import { buildQuizSession } from '../../domain/learning/engine';
import type { QuizSessionRecord } from '../../domain/learning/types';
import { useLearningState } from '../../domain/learning/useLearningState';
import styles from '../../styles/learning.module.css';

type AssessmentMode = 'FINAL' | 'RETEST';

export function AssessmentPage() {
  const allQuestions = courseRepository.listQuestions();
  const { state, recordQuizSession } = useLearningState();

  const [mode, setMode] = useState<AssessmentMode>('FINAL');
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [startedAt, setStartedAt] = useState<string>(() => new Date().toISOString());
  const [latestSession, setLatestSession] = useState<QuizSessionRecord | null>(null);

  const wrongQuestions = useMemo(
    () => allQuestions.filter((q) => state.wrongQuestionIds.includes(q.id)),
    [allQuestions, state.wrongQuestionIds],
  );

  // 全章综合测试覆盖 K1-K7 全部 21 题；错题二次测评针对本地错题本抽题
  const activeQuestions = mode === 'RETEST' ? wrongQuestions : allQuestions;

  const previousAssessment = useMemo(() => {
    const history = state.sessions.filter((s) => s.kind === 'FINAL' || s.kind === 'RETEST');
    if (latestSession) {
      return history.length >= 2 ? history[history.length - 2] : null;
    }
    return history.length >= 1 ? history[history.length - 1] : null;
  }, [state.sessions, latestSession]);

  const switchMode = (nextMode: AssessmentMode) => {
    setMode(nextMode);
    setAnswers({});
    setLatestSession(null);
    setStartedAt(new Date().toISOString());
  };

  const selectSingle = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const toggleMulti = (questionId: string, optionId: string) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[questionId]) ? prev[questionId] : [];
      const next = current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId];
      return { ...prev, [questionId]: next };
    });
  };

  const handleSubmit = async () => {
    if (activeQuestions.length === 0) return;
    const session = buildQuizSession({
      kind: mode,
      targetKnowledgePointIds: [...new Set(activeQuestions.map((q) => q.knowledgePointId))],
      questions: activeQuestions,
      answers,
      startedAt,
    });
    await recordQuizSession(session);
    setLatestSession(session);
  };

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>阶段验收 · 全章综合测试与二次测评</p>
        <h2 id="page-title" className={styles.title}>
          章节测试
        </h2>
        <p className={styles.lead}>
          通过全章综合测试检验 K1—K7
          整体掌握情况；在完成查漏补缺后，可切换至“错题二次测评”对历史错题进行定向复测并更新学习记录。
        </p>
      </header>

      <section className={styles.card} aria-labelledby="mode-switch-title">
        <h3 id="mode-switch-title" className={styles.cardTitle}>
          选择测试模式
        </h3>
        <div className={styles.actions}>
          <button
            type="button"
            className={mode === 'FINAL' ? styles.primaryBtn : styles.secondaryBtn}
            onClick={() => switchMode('FINAL')}
          >
            全章综合测试（{allQuestions.length} 题）
          </button>
          <button
            type="button"
            className={mode === 'RETEST' ? styles.primaryBtn : styles.secondaryBtn}
            onClick={() => switchMode('RETEST')}
          >
            错题二次测评（当前错题 {wrongQuestions.length} 题）
          </button>
        </div>
      </section>

      {latestSession && (
        <section className={styles.cardSoft} aria-labelledby="assessment-result-title">
          <h3 id="assessment-result-title" className={styles.cardTitle}>
            本次测评结果：答对 {latestSession.correctCount} / {latestSession.totalQuestions}{' '}
            题（得分 {latestSession.earnedScore} / {latestSession.maxScore}）
          </h3>
          {previousAssessment && (
            <p className={styles.cardText}>
              对比上一次测评（答对 {previousAssessment.correctCount} /{' '}
              {previousAssessment.totalQuestions} 题，得分 {previousAssessment.earnedScore} /{' '}
              {previousAssessment.maxScore}），本次记录已同步更新至本地学习档案。
            </p>
          )}
          <div className={styles.actions}>
            <Link to="/report" className={styles.primaryBtn}>
              查看学习报告与错题本
            </Link>
            <Link to="/path" className={styles.secondaryBtn}>
              返回学习路径查漏补缺
            </Link>
          </div>
        </section>
      )}

      {activeQuestions.length === 0 ? (
        <div className={styles.cardSoft} role="note">
          <p className={styles.cardText}>
            当前本地错题本为空，暂无待复测错题。你可以先进行全章综合测试或前往知识诊断。
          </p>
        </div>
      ) : (
        <div className={styles.page}>
          {activeQuestions.map((question, idx) => {
            const isMulti = question.type === 'MULTIPLE_CHOICE';
            const currentVal = answers[question.id];
            const attempt = latestSession?.attempts.find((a) => a.questionId === question.id);

            return (
              <section key={question.id} className={styles.questionCard}>
                <div className={styles.badgeRow}>
                  <span className={styles.badge}>{question.knowledgePointId}</span>
                  <span className={`${styles.badge} ${styles.badgeMuted}`}>
                    {isMulti ? '多选题' : '单选题'} · {question.scoringRule.maxScore} 分
                  </span>
                  {attempt && (
                    <span
                      className={`${styles.badge} ${
                        attempt.isCorrect ? styles.badgeSuccess : styles.badgeWarn
                      }`}
                    >
                      {attempt.isCorrect ? '正确' : '答错（已记入错题本）'}
                    </span>
                  )}
                </div>
                <h3 className={styles.cardTitle}>
                  第 {idx + 1} 题：{question.stem}
                </h3>
                <div className={styles.optionList}>
                  {question.options?.map((opt) => {
                    const checked = isMulti
                      ? Array.isArray(currentVal) && currentVal.includes(opt.id)
                      : currentVal === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`${styles.optionLabel} ${checked ? styles.optionSelected : ''}`}
                      >
                        <input
                          type={isMulti ? 'checkbox' : 'radio'}
                          name={`assess-${question.id}`}
                          value={opt.id}
                          checked={checked}
                          onChange={() =>
                            isMulti
                              ? toggleMulti(question.id, opt.id)
                              : selectSingle(question.id, opt.id)
                          }
                        />
                        <span>
                          <strong>{opt.id}.</strong> {opt.text}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {attempt && (
                  <div
                    className={`${styles.explanationBox} ${
                      attempt.isCorrect ? '' : styles.explanationWrong
                    }`}
                  >
                    <strong>
                      正确答案：
                      {Array.isArray(question.correctAnswer)
                        ? question.correctAnswer.join('、')
                        : question.correctAnswer}
                    </strong>
                    <br />
                    {question.explanation}
                  </div>
                )}
              </section>
            );
          })}

          <div className={styles.actions}>
            <button type="button" className={styles.primaryBtn} onClick={handleSubmit}>
              提交试卷并评分
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
