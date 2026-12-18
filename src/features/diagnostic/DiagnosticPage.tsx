import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BilibiliVideoPlayer } from '../../components/multimodal/BilibiliVideoPlayer';
import { MicroscopicAnimationPlayer } from '../../components/multimodal/MicroscopicAnimationPlayer';
import { MiniGamePlayer } from '../../components/multimodal/MiniGamePlayer';
import { ChemText } from '../../components/ui/ChemText';
import { QuestionImages } from '../../components/ui/QuestionImages';
import { QuestionTable } from '../../components/ui/QuestionTable';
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
import diagStyles from './DiagnosticPage.module.css';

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
  const [showAnswerReview, setShowAnswerReview] = useState<boolean>(false);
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

  const answeredCount = useMemo(() => {
    return activeQuestions.filter((q) => {
      const val = answers[q.id];
      return Array.isArray(val) ? val.length > 0 : Boolean(val);
    }).length;
  }, [activeQuestions, answers]);

  const progressPercent =
    activeQuestions.length > 0 ? Math.round((answeredCount / activeQuestions.length) * 100) : 0;

  const toggleTopic = (topicId: string) => {
    setSubmittedSession(null);
    setActiveInlineWidget(null);
    setShowAnswerReview(false);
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
    setShowAnswerReview(false);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setAnswers({});
    setSubmittedSession(null);
    setActiveInlineWidget(null);
    setShowAnswerReview(false);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const diagnosticRecommendations = useMemo(() => {
    if (!submittedSession) return [];
    const mergedSessions = state.sessions.some((s) => s.id === submittedSession.id)
      ? state.sessions
      : [...state.sessions, submittedSession];
    const report = computeDiagnosticReport({ ...state, sessions: mergedSessions }, knowledgePoints);
    return getDiagnosticRecommendations(report, courseRepository);
  }, [submittedSession, state, knowledgePoints]);

  const topicBreakdown = useMemo(() => {
    if (!submittedSession) return [];
    return selectedTopicIds
      .map((topicId) => {
        const kp = knowledgePoints.find((item) => item.id === topicId);
        if (!kp) return null;
        const attempts = submittedSession.attempts.filter((a) => a.knowledgePointId === topicId);
        const wrongCount = attempts.filter((a) => !a.isCorrect).length;
        const totalCount = attempts.length;
        return {
          id: kp.id,
          title: kp.title,
          wrongCount,
          totalCount,
          mastered: totalCount > 0 && wrongCount === 0,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [submittedSession, selectedTopicIds, knowledgePoints]);

  const triggeredMisconceptionIds = useMemo(() => {
    if (!submittedSession) return [];
    return [
      ...new Set(
        submittedSession.attempts.flatMap((item) => (item.isCorrect ? [] : item.misconceptionIds)),
      ),
    ];
  }, [submittedSession]);

  const completedRes = state.completedResourceIds ?? [];
  const accuracyPercent =
    submittedSession && submittedSession.totalQuestions > 0
      ? Math.round((submittedSession.correctCount / submittedSession.totalQuestions) * 100)
      : 0;
  const masteredTopicCount = topicBreakdown.filter((item) => item.mastered).length;
  const weakTopicCount = topicBreakdown.filter((item) => !item.mastered).length;

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>
          {submittedSession ? '路径 A · 专属诊断分析与课堂推荐' : '路径 A · 学习前诊断'}
        </p>
        <h2 id="page-title" className={styles.title}>
          知识诊断
        </h2>
        <p className={styles.lead}>
          {submittedSession
            ? '已完成本次诊断测试！系统已根据你的薄弱知识点与错题情况生成专属诊断视图，可直接点击下方推荐卡片进入对应学习课堂。'
            : '勾选你已经学过的知识点并完成诊断测试，提交后将自动跳转至专属诊断界面，为你精准推荐最需要补强的学习课堂。'}
        </p>
      </header>

      <nav className={diagStyles.stepperBar} aria-label="诊断流程进度">
        <div className={diagStyles.steps}>
          <span
            className={`${diagStyles.stepItem} ${
              submittedSession ? diagStyles.stepItemDone : diagStyles.stepItemActive
            }`}
          >
            <span className={diagStyles.stepNum}>{submittedSession ? '✓' : '1'}</span>
            <span>完成诊断测试</span>
          </span>
          <span className={diagStyles.stepDivider} aria-hidden="true">
            →
          </span>
          <span
            className={`${diagStyles.stepItem} ${
              submittedSession ? diagStyles.stepItemActive : ''
            }`}
          >
            <span className={diagStyles.stepNum}>2</span>
            <span>诊断结果与推荐学习课堂</span>
          </span>
        </div>

        {submittedSession ? (
          <button type="button" className={styles.secondaryBtn} onClick={handleReset}>
            重新诊断
          </button>
        ) : (
          <div className={diagStyles.progressWrap}>
            <div className={diagStyles.progressTrack} aria-hidden="true">
              <div className={diagStyles.progressFill} style={{ width: `${progressPercent}%` }} />
            </div>
            <span className={diagStyles.progressText}>
              已作答 {answeredCount} / {activeQuestions.length} 题
            </span>
          </div>
        )}
      </nav>

      {submittedSession ? (
        <>
          <section className={diagStyles.resultHero} aria-labelledby="diag-result-title">
            <div className={diagStyles.resultHeroTop}>
              <div>
                <span className={diagStyles.resultHeroBadge}>专属学习诊断报告</span>
                <h3 id="diag-result-title" className={diagStyles.resultHeroTitle}>
                  诊断结果：答对 {submittedSession.correctCount} / {submittedSession.totalQuestions}{' '}
                  题（得分 {submittedSession.earnedScore} / {submittedSession.maxScore}）
                </h3>
                <p className={diagStyles.resultHeroSub}>
                  {diagnosticRecommendations.length > 0
                    ? `共发现 ${diagnosticRecommendations.length} 个薄弱知识点，已按薄弱程度为你排序推荐对应的学习课堂。`
                    : '本次参测知识点全部掌握良好，可直接挑战章节综合测试，或进入任意知识课堂巩固微观动画。'}
                </p>
              </div>
              <div className={diagStyles.kpiRow}>
                <div className={diagStyles.kpiBox}>
                  <div className={diagStyles.kpiValue}>{accuracyPercent}%</div>
                  <div className={diagStyles.kpiLabel}>本次正确率</div>
                </div>
                <div className={diagStyles.kpiBox}>
                  <div className={diagStyles.kpiValue}>{weakTopicCount}</div>
                  <div className={diagStyles.kpiLabel}>待补强课堂</div>
                </div>
                <div className={diagStyles.kpiBox}>
                  <div className={diagStyles.kpiValue}>{masteredTopicCount}</div>
                  <div className={diagStyles.kpiLabel}>已掌握节点</div>
                </div>
              </div>
            </div>

            {topicBreakdown.length > 0 && (
              <div className={diagStyles.masteryStrip} aria-label="本次参测知识点掌握情况">
                {topicBreakdown.map((topic) => (
                  <Link
                    key={topic.id}
                    to={`/learn/${topic.id.toLowerCase()}`}
                    className={`${diagStyles.masteryChip} ${
                      topic.mastered ? diagStyles.masteryChipOk : diagStyles.masteryChipWeak
                    }`}
                  >
                    <div className={diagStyles.masteryChipHeader}>
                      <span>{topic.id}</span>
                      <span>{topic.mastered ? '✓ 已掌握' : `! 错 ${topic.wrongCount} 题`}</span>
                    </div>
                    <span className={diagStyles.masteryChipTitle}>{topic.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className={diagStyles.classroomSection} aria-labelledby="recommended-classrooms">
            <div>
              <h3 id="recommended-classrooms" className={styles.cardTitle}>
                诊断驱动 · 专属多模态补学方案与推荐学习课堂
              </h3>
              <p className={styles.cardText} style={{ marginTop: 6 }}>
                {diagnosticRecommendations.length > 0
                  ? '优先进入下方推荐的学习课堂，按「知识点精讲 → 微观动画 → 互动小游戏 → 配套视频」顺序逐项突破：'
                  : '本次诊断所选知识点全部答对，下方为你保留全部 7 节知识课堂快捷入口，方便按需复习或体验微观动画：'}
              </p>
            </div>

            {diagnosticRecommendations.length === 0 ? (
              <div className={diagStyles.classroomGrid}>
                {knowledgePoints.map((kp) => (
                  <div key={kp.id} className={diagStyles.classroomCard}>
                    <div>
                      <div className={styles.badgeRow}>
                        <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                          ✓ 掌握良好 · {kp.id}
                        </span>
                      </div>
                      <h4 className={diagStyles.classroomTitle}>
                        {kp.id} {kp.title}
                      </h4>
                      <p className={diagStyles.classroomSummary}>{kp.summary}</p>
                    </div>
                    <Link
                      to={`/learn/${kp.id.toLowerCase()}`}
                      className={diagStyles.classroomPrimaryBtn}
                    >
                      进入 {kp.id} 知识课堂 →
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className={diagStyles.classroomGrid}>
                  {diagnosticRecommendations.map((item, idx) => {
                    const kp = knowledgePoints.find((k) => k.id === item.knowledgePointId);
                    const topicSlug = item.knowledgePointId.toLowerCase();
                    return (
                      <div
                        key={item.knowledgePointId}
                        className={`${diagStyles.classroomCard} ${
                          idx === 0 ? diagStyles.classroomCardUrgent : ''
                        }`}
                      >
                        <div>
                          <div className={styles.badgeRow}>
                            <span className={diagStyles.priorityBadge}>
                              第 {idx + 1} 顺位推荐课堂
                            </span>
                            <span className={`${styles.badge} ${styles.badgeWarn}`}>
                              薄弱点 · {item.knowledgePointId}（错 {item.wrongCount} 题）
                            </span>
                          </div>
                          <h4 className={diagStyles.classroomTitle}>
                            {item.knowledgePointId} {item.title}
                          </h4>
                          <p className={diagStyles.classroomSummary}>
                            {kp?.summary ??
                              '建议先进入知识课堂理解微观本质，再通过小游戏与视频巩固，最后进行二次复测。'}
                          </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          <Link
                            to={`/learn/${topicSlug}`}
                            className={diagStyles.classroomPrimaryBtn}
                          >
                            进入 {item.knowledgePointId} 知识课堂 →
                          </Link>

                          <div className={diagStyles.shortcutGrid}>
                            <Link
                              to={`/learn/${topicSlug}#knowledge`}
                              className={diagStyles.shortcutLink}
                            >
                              📖 知识点精讲
                            </Link>
                            <Link
                              to={`/learn/${topicSlug}#animation`}
                              className={diagStyles.shortcutLink}
                            >
                              🎬 微观动画
                            </Link>
                            <Link
                              to={`/learn/${topicSlug}#mini-game`}
                              className={diagStyles.shortcutLink}
                            >
                              🎮 互动小游戏
                            </Link>
                            <Link
                              to={`/learn/${topicSlug}#resources`}
                              className={diagStyles.shortcutLink}
                            >
                              🎥 视频与实验
                            </Link>
                          </div>

                          <div className={diagStyles.inlinePreviewRow}>
                            {item.pack.animation && (
                              <button
                                type="button"
                                className={diagStyles.inlinePreviewBtn}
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
                                className={diagStyles.inlinePreviewBtn}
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
                                className={diagStyles.inlinePreviewBtn}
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
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {activeInlineWidget && (
                  <div style={{ marginTop: 8 }}>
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
          </section>

          {triggeredMisconceptionIds.length > 0 && (
            <section className={styles.card} aria-labelledby="misconceptions-title">
              <h3 id="misconceptions-title" className={styles.cardTitle}>
                识别到的典型错误类型（共 {triggeredMisconceptionIds.length} 项）
              </h3>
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
            </section>
          )}

          <section className={styles.card} aria-labelledby="review-title">
            <div className={diagStyles.reviewToggleBar}>
              <div>
                <h3 id="review-title" className={styles.cardTitle}>
                  本次诊断答题逐题解析（共 {activeQuestions.length} 题）
                </h3>
                <p className={styles.cardText}>
                  如需复盘具体错题与标准解析，可展开查看每题作答情况。
                </p>
              </div>
              <button
                type="button"
                className={diagStyles.reviewToggleBtn}
                onClick={() => setShowAnswerReview((prev) => !prev)}
                aria-expanded={showAnswerReview}
              >
                {showAnswerReview ? '收起答题解析 ▲' : '展开查看答题解析 ▼'}
              </button>
            </div>

            {showAnswerReview && (
              <div className={styles.page} style={{ marginTop: 12 }}>
                {activeQuestions.map((question, idx) => {
                  const isMulti = question.type === 'MULTIPLE_CHOICE';
                  const attempt = submittedSession.attempts.find(
                    (a) => a.questionId === question.id,
                  );
                  return (
                    <div key={question.id} className={styles.questionCard}>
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
                      <h4 className={styles.cardTitle}>
                        第 {idx + 1} 题：{question.stem}
                      </h4>
                      <QuestionImages images={question.images} />
                      <QuestionTable table={question.table} />
                      <div
                        className={`${styles.explanationBox} ${
                          attempt?.isCorrect ? '' : styles.explanationWrong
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
                    </div>
                  );
                })}
              </div>
            )}
          </section>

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
        </>
      ) : (
        <>
          <section className={styles.card} aria-labelledby="topic-filter-title">
            <h3 id="topic-filter-title" className={styles.cardTitle}>
              选择诊断范围（已选 {selectedTopicIds.length} 个知识点，共 {activeQuestions.length}{' '}
              题）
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

          {activeQuestions.length === 0 ? (
            <div className={styles.cardSoft} role="note">
              <p className={styles.cardText}>请至少选择一个知识点以抽取诊断题目。</p>
            </div>
          ) : (
            <div className={styles.page}>
              {activeQuestions.map((question, idx) => {
                const isMulti = question.type === 'MULTIPLE_CHOICE';
                const currentVal = answers[question.id];

                return (
                  <section key={question.id} className={styles.questionCard}>
                    <div className={styles.badgeRow}>
                      <span className={styles.badge}>{question.knowledgePointId}</span>
                      <span className={`${styles.badge} ${styles.badgeMuted}`}>
                        {isMulti ? '多选题' : '单选题'} · {question.scoringRule.maxScore} 分
                      </span>
                    </div>
                    <h3 className={styles.cardTitle}>
                      第 {idx + 1} 题：{question.stem}
                    </h3>
                    <QuestionImages images={question.images} />
                    <QuestionTable table={question.table} />
                    <div
                      className={
                        question.optionLayout === 'GRID_2'
                          ? styles.optionListGrid2
                          : styles.optionList
                      }
                    >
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
                              <strong>{opt.id}.</strong> <ChemText text={opt.text} />
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </section>
                );
              })}

              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => void handleSubmit()}
                >
                  提交诊断并生成分析报告
                </button>
                <Link to="/path" className={styles.secondaryBtn}>
                  暂不诊断，直接查看学习路径
                </Link>
              </div>
            </div>
          )}
        </>
      )}
    </article>
  );
}
