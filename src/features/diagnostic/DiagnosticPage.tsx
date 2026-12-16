import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseRepository } from '../../domain/content/repository';
import { buildQuizSession } from '../../domain/learning/engine';
import type { QuizSessionRecord } from '../../domain/learning/types';
import { useLearningState } from '../../domain/learning/useLearningState';
import styles from '../../styles/learning.module.css';

export function DiagnosticPage() {
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
  const allQuestions = courseRepository.listQuestions();
  const misconceptions = courseRepository.listMisconceptions();
  const misconceptionMap = useMemo(
    () => new Map(misconceptions.map((item) => [item.id, item])),
    [misconceptions],
  );

  const { recordQuizSession } = useLearningState();
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(() =>
    knowledgePoints.map((kp) => kp.id),
  );
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [startedAt] = useState<string>(() => new Date().toISOString());
  const [submittedSession, setSubmittedSession] = useState<QuizSessionRecord | null>(null);

  // 每个选中的知识点抽取前 2 道核心诊断题，兼顾覆盖面与作答效率
  const activeQuestions = useMemo(() => {
    return selectedTopicIds.flatMap((topicId) =>
      allQuestions.filter((q) => q.knowledgePointId === topicId).slice(0, 2),
    );
  }, [allQuestions, selectedTopicIds]);

  const toggleTopic = (topicId: string) => {
    setSubmittedSession(null);
    setSelectedTopicIds((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId],
    );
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
    if (activeQuestions.length === 0) {
      return;
    }
    const session = buildQuizSession({
      kind: 'DIAGNOSTIC',
      targetKnowledgePointIds: selectedTopicIds,
      questions: activeQuestions,
      answers,
      startedAt,
    });
    await recordQuizSession(session);
    setSubmittedSession(session);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmittedSession(null);
  };

  const weakTopicIds = useMemo(() => {
    if (!submittedSession) return [];
    return [
      ...new Set(
        submittedSession.attempts
          .filter((item) => !item.isCorrect)
          .map((item) => item.knowledgePointId),
      ),
    ];
  }, [submittedSession]);

  const triggeredMisconceptionIds = useMemo(() => {
    if (!submittedSession) return [];
    return [
      ...new Set(
        submittedSession.attempts.flatMap((item) => (item.isCorrect ? [] : item.misconceptionIds)),
      ),
    ];
  }, [submittedSession]);

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>路径 A · 学习前诊断</p>
        <h2 id="page-title" className={styles.title}>
          知识诊断
        </h2>
        <p className={styles.lead}>
          勾选你已经学过的知识点，完成诊断题后系统将自动识别薄弱知识点和典型错误类型（D1—D10），并生成针对性查漏补缺入口。
        </p>
      </header>

      <section className={styles.card} aria-labelledby="topic-filter-title">
        <h3 id="topic-filter-title" className={styles.cardTitle}>
          选择诊断范围（已选 {selectedTopicIds.length} 个知识点，共 {activeQuestions.length} 题）
        </h3>
        <div className={styles.chipRow}>
          {knowledgePoints.map((kp) => {
            const active = selectedTopicIds.includes(kp.id);
            return (
              <button
                key={kp.id}
                type="button"
                className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                aria-pressed={active}
                onClick={() => toggleTopic(kp.id)}
              >
                {kp.id} {kp.title}
              </button>
            );
          })}
        </div>
      </section>

      {submittedSession && (
        <section className={styles.cardSoft} aria-labelledby="diag-result-title">
          <h3 id="diag-result-title" className={styles.cardTitle}>
            诊断结果：答对 {submittedSession.correctCount} / {submittedSession.totalQuestions}{' '}
            题（得分 {submittedSession.earnedScore} / {submittedSession.maxScore}）
          </h3>
          {weakTopicIds.length === 0 ? (
            <p className={styles.cardText}>
              本次诊断所选知识点全部答对，可直接前往章节综合测试或继续巩固薄弱环节。
            </p>
          ) : (
            <>
              <p className={styles.cardText}>
                发现以下薄弱知识点，建议按顺序进入对应知识课堂补学：
              </p>
              <div className={styles.actions}>
                {weakTopicIds.map((topicId) => {
                  const kp = courseRepository.getKnowledgePoint(topicId);
                  return (
                    <Link
                      key={topicId}
                      to={`/learn/${topicId.toLowerCase()}`}
                      className={styles.primaryBtn}
                    >
                      去补学 {topicId} {kp?.title ?? ''}
                    </Link>
                  );
                })}
              </div>
            </>
          )}

          {triggeredMisconceptionIds.length > 0 && (
            <div>
              <p className={styles.cardText}>
                <strong>识别到的典型错误类型：</strong>
              </p>
              <ul className={styles.list}>
                {triggeredMisconceptionIds.map((misId) => {
                  const mis = misconceptionMap.get(misId);
                  return (
                    <li key={misId}>
                      <strong>{misId}</strong>：{mis?.label ?? '典型错误'}（建议强化：
                      {mis?.remediationHint ?? '针对性复习'}）
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className={styles.actions}>
            <Link to="/path" className={styles.secondaryBtn}>
              查看个性化学习路径
            </Link>
            <Link to="/report" className={styles.secondaryBtn}>
              查看完整学习报告
            </Link>
            <button type="button" className={styles.secondaryBtn} onClick={handleReset}>
              重新诊断
            </button>
          </div>
        </section>
      )}

      {activeQuestions.length === 0 ? (
        <div className={styles.cardSoft} role="note">
          <p className={styles.cardText}>请至少选择一个知识点以抽取诊断题目。</p>
        </div>
      ) : (
        <div className={styles.page}>
          {activeQuestions.map((question, idx) => {
            const isMulti = question.type === 'MULTIPLE_CHOICE';
            const currentVal = answers[question.id];
            const attempt = submittedSession?.attempts.find((a) => a.questionId === question.id);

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
                      {attempt.isCorrect ? '回答正确' : '存在漏洞'}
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
                          name={question.id}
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
              提交诊断并生成分析报告
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
