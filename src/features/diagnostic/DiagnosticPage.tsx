import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BilibiliVideoPlayer } from '../../components/multimodal/BilibiliVideoPlayer';
import { MicroscopicAnimationPlayer } from '../../components/multimodal/MicroscopicAnimationPlayer';
import { MiniGamePlayer } from '../../components/multimodal/MiniGamePlayer';
import { courseRepository } from '../../domain/content/repository';
import type { DeepReadonly, Resource } from '../../domain/content/types';
import { buildQuizSession, computeDiagnosticReport } from '../../domain/learning/engine';
import {
  getDiagnosticRecommendations,
  type MiniGameId,
} from '../../domain/learning/recommendations';
import type { QuizSessionRecord } from '../../domain/learning/types';
import { useLearningState } from '../../domain/learning/useLearningState';
import styles from '../../styles/learning.module.css';
import mmStyles from '../../styles/multimodal.module.css';

export function DiagnosticPage() {
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
  const allQuestions = courseRepository.listQuestions();
  const misconceptions = courseRepository.listMisconceptions();
  const misconceptionMap = useMemo(
    () => new Map(misconceptions.map((item) => [item.id, item])),
    [misconceptions],
  );

  const { state, recordQuizSession, markResourceCompleted } = useLearningState();
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(() =>
    knowledgePoints.map((kp) => kp.id),
  );
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [startedAt] = useState<string>(() => new Date().toISOString());
  const [submittedSession, setSubmittedSession] = useState<QuizSessionRecord | null>(null);
  const [activeInlineWidget, setActiveInlineWidget] = useState<
    | { readonly kind: 'animation'; readonly topicId: string }
    | { readonly kind: 'game'; readonly gameId: MiniGameId; readonly topicId: string }
    | { readonly kind: 'video'; readonly video: DeepReadonly<Resource>; readonly topicId: string }
    | null
  >(null);

  // 每个选中的知识点抽取前 2 道核心诊断题，兼顾覆盖面与作答效率
  const activeQuestions = useMemo(() => {
    return selectedTopicIds.flatMap((topicId) =>
      allQuestions.filter((q) => q.knowledgePointId === topicId).slice(0, 2),
    );
  }, [allQuestions, selectedTopicIds]);

  const toggleTopic = (topicId: string) => {
    setSubmittedSession(null);
    setActiveInlineWidget(null);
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
    setActiveInlineWidget(null);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmittedSession(null);
    setActiveInlineWidget(null);
  };

  const diagnosticRecommendations = useMemo(() => {
    if (!submittedSession) return [];
    const mergedSessions = state.sessions.some((s) => s.id === submittedSession.id)
      ? state.sessions
      : [...state.sessions, submittedSession];
    const report = computeDiagnosticReport({ ...state, sessions: mergedSessions }, knowledgePoints);
    return getDiagnosticRecommendations(report, courseRepository);
  }, [submittedSession, state, knowledgePoints]);

  const triggeredMisconceptionIds = useMemo(() => {
    if (!submittedSession) return [];
    return [
      ...new Set(
        submittedSession.attempts.flatMap((item) => (item.isCorrect ? [] : item.misconceptionIds)),
      ),
    ];
  }, [submittedSession]);

  const completedRes = state.completedResourceIds ?? [];

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>路径 A · 学习前诊断</p>
        <h2 id="page-title" className={styles.title}>
          知识诊断
        </h2>
        <p className={styles.lead}>
          勾选你已经学过的知识点，完成诊断题后系统将自动识别薄弱知识点和典型错误类型（D1—D10），并精准推送对应的原创微观动画、互动小游戏、视频与实验补学资源。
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

          {diagnosticRecommendations.length === 0 ? (
            <p className={styles.cardText}>
              本次诊断所选知识点全部答对，可直接前往章节综合测试或继续在知识课堂体验微观动画。
            </p>
          ) : (
            <>
              <p className={styles.cardText}>
                <strong>诊断驱动 · 专属多模态补学方案：</strong>
                系统已针对你的薄弱知识点匹配了原创微观动画、互动小游戏、名师精讲视频与虚拟实验室，可直接在下方立即观看或闯关补学：
              </p>

              <div className={mmStyles.packGrid}>
                {diagnosticRecommendations.map((item) => (
                  <div key={item.knowledgePointId} className={mmStyles.packItem}>
                    <div>
                      <div className={styles.badgeRow}>
                        <span className={`${styles.badge} ${styles.badgeWarn}`}>
                          薄弱点 · {item.knowledgePointId}
                        </span>
                        <span className={styles.badge}>错 {item.wrongCount} 题</span>
                      </div>
                      <h4 className={mmStyles.packTitle} style={{ marginTop: 8 }}>
                        {item.knowledgePointId} {item.title}
                      </h4>
                      <p className={mmStyles.packDesc}>
                        建议先看微观动画理解本质，再通过小游戏或实验巩固，最后进入二次复测。
                      </p>
                    </div>

                    <div className={styles.actions}>
                      {item.pack.animation && (
                        <button
                          type="button"
                          className={mmStyles.packBtnPrimary}
                          onClick={() =>
                            setActiveInlineWidget({
                              kind: 'animation',
                              topicId: item.knowledgePointId,
                            })
                          }
                        >
                          立即播放 {item.knowledgePointId} 微观动画
                        </button>
                      )}
                      {item.pack.game && (
                        <button
                          type="button"
                          className={mmStyles.packLink}
                          onClick={() =>
                            setActiveInlineWidget({
                              kind: 'game',
                              gameId: item.pack.game!.id as MiniGameId,
                              topicId: item.knowledgePointId,
                            })
                          }
                        >
                          玩配套小游戏
                        </button>
                      )}
                      {item.pack.video && (
                        <button
                          type="button"
                          className={mmStyles.packLink}
                          onClick={() => {
                            setActiveInlineWidget({
                              kind: 'video',
                              video: item.pack.video!,
                              topicId: item.knowledgePointId,
                            });
                            void markResourceCompleted(item.pack.video!.id);
                          }}
                        >
                          ▶ 站内播放
                        </button>
                      )}
                      <Link
                        to={`/learn/${item.knowledgePointId.toLowerCase()}`}
                        className={mmStyles.packLink}
                      >
                        去 {item.knowledgePointId} 课堂
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {activeInlineWidget && (
                <div style={{ marginTop: 12 }}>
                  {activeInlineWidget.kind === 'animation' ? (
                    <MicroscopicAnimationPlayer
                      topicId={activeInlineWidget.topicId}
                      completed={completedRes.includes(`RES-ANIM-${activeInlineWidget.topicId}`)}
                      onMarkCompleted={(resId) => void markResourceCompleted(resId)}
                    />
                  ) : activeInlineWidget.kind === 'game' ? (
                    <MiniGamePlayer
                      gameId={activeInlineWidget.gameId}
                      completed={completedRes.includes(activeInlineWidget.gameId)}
                      onMarkCompleted={(resId) => void markResourceCompleted(resId)}
                    />
                  ) : (
                    <BilibiliVideoPlayer
                      video={activeInlineWidget.video}
                      onClose={() => setActiveInlineWidget(null)}
                    />
                  )}
                </div>
              )}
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
              查看交互式知识图谱
            </Link>
            <Link to="/assessment/final" className={styles.primaryBtn}>
              补学后前往二次复测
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
