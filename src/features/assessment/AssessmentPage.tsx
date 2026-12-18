import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChemText } from '../../components/ui/ChemText';
import { QuestionImages } from '../../components/ui/QuestionImages';
import { QuestionTable } from '../../components/ui/QuestionTable';
import { openGlobalAiAssistant } from '../../domain/ai-assistant/assistantEngine';
import {
  getEffectiveQuestions,
  useCustomQuestionOverlay,
} from '../../domain/content/customQuestions';
import { courseRepository } from '../../domain/content/repository';
import { buildQuizSession } from '../../domain/learning/engine';
import {
  buildPostTestPlan,
  computePrePostComparison,
  type PostTestQuestionItem,
} from '../../domain/learning/postTest';
import { DIFFICULTY_LABELS, useTeacherQuizConfig } from '../../domain/learning/quizConfig';
import type { QuizSessionRecord } from '../../domain/learning/types';
import { useLearningState } from '../../domain/learning/useLearningState';
import styles from '../../styles/learning.module.css';
import pageStyles from './AssessmentPage.module.css';

export type AssessmentMode = 'POST_TEST' | 'FINAL' | 'RETEST';

interface AssessmentPageProps {
  readonly defaultMode?: AssessmentMode;
}

const difficultyLabel: Record<string, string> = DIFFICULTY_LABELS;

export function AssessmentPage({ defaultMode = 'POST_TEST' }: AssessmentPageProps) {
  const questionOverlay = useCustomQuestionOverlay();
  const quizConfig = useTeacherQuizConfig();
  const allQuestions = useMemo(
    () => getEffectiveQuestions(courseRepository.listQuestions(), questionOverlay),
    [questionOverlay],
  );
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
  const { state, recordQuizSession } = useLearningState();

  const [mode, setMode] = useState<AssessmentMode>(defaultMode);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [startedAt, setStartedAt] = useState<string>(() => new Date().toISOString());
  const [latestSession, setLatestSession] = useState<QuizSessionRecord | null>(null);

  useEffect(() => {
    setMode(defaultMode);
    setAnswers({});
    setLatestSession(null);
    setStartedAt(new Date().toISOString());
  }, [defaultMode]);

  const postTestPlan = useMemo(
    () => buildPostTestPlan(state, allQuestions, knowledgePoints, quizConfig.postTest),
    [state, allQuestions, knowledgePoints, quizConfig.postTest],
  );

  const wrongQuestions = useMemo(
    () => allQuestions.filter((q) => state.wrongQuestionIds.includes(q.id)),
    [allQuestions, state.wrongQuestionIds],
  );

  const activeQuestions = useMemo(() => {
    if (mode === 'POST_TEST') {
      return postTestPlan.items.map((item) => item.question);
    }
    if (mode === 'RETEST') {
      return wrongQuestions;
    }
    return allQuestions;
  }, [mode, postTestPlan.items, wrongQuestions, allQuestions]);

  const postItemByQuestionId = useMemo(() => {
    const map = new Map<string, PostTestQuestionItem>();
    for (const item of postTestPlan.items) {
      map.set(item.question.id, item);
    }
    return map;
  }, [postTestPlan.items]);

  const prePostComparison = useMemo(() => {
    if (latestSession?.kind !== 'POST_TEST' || !postTestPlan.latestPreTest) {
      return null;
    }
    return computePrePostComparison(postTestPlan.latestPreTest, latestSession, knowledgePoints);
  }, [latestSession, postTestPlan.latestPreTest, knowledgePoints]);

  const previousAssessment = useMemo(() => {
    const history = state.sessions.filter(
      (s) => s.kind === 'FINAL' || s.kind === 'RETEST' || s.kind === 'POST_TEST',
    );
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
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const isPostRoute = defaultMode === 'POST_TEST';

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>
          {isPostRoute
            ? '学习闭环验收 · 基于前测错题的同考点变式后测'
            : '阶段验收 · 学后定向后测、全章综合测试与错题二次测评'}
        </p>
        <h2 id="page-title" className={styles.title}>
          {isPostRoute ? '学后测试' : '章节测试'}
        </h2>
        <p className={styles.lead}>
          完成课堂学习后，系统会根据你在知识诊断（前测）中的错题，自动匹配相同或相近知识点的变式新题进行后测验收，确保题目与前测完全不重复。
        </p>
      </header>

      <section className={styles.card} aria-labelledby="mode-switch-title">
        <h3 id="mode-switch-title" className={styles.cardTitle}>
          选择测试模式
        </h3>
        <div className={pageStyles.modeTabs} role="tablist" aria-label="测试模式切换">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'POST_TEST'}
            className={mode === 'POST_TEST' ? pageStyles.modeTabActive : pageStyles.modeTab}
            onClick={() => switchMode('POST_TEST')}
          >
            🎯 学后定向后测（{postTestPlan.items.length} 题 · 前测错题变式）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'FINAL'}
            className={mode === 'FINAL' ? pageStyles.modeTabActive : pageStyles.modeTab}
            onClick={() => switchMode('FINAL')}
          >
            📋 全章综合测试（{allQuestions.length} 题）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'RETEST'}
            className={mode === 'RETEST' ? pageStyles.modeTabActive : pageStyles.modeTab}
            onClick={() => switchMode('RETEST')}
          >
            🔁 错题本二次测评（{wrongQuestions.length} 题）
          </button>
        </div>
      </section>

      {mode === 'POST_TEST' && postTestPlan.hasPreTest && (
        <section className={pageStyles.postSummaryCard} aria-labelledby="post-plan-summary-title">
          <div className={pageStyles.postSummaryHeader}>
            <h3 id="post-plan-summary-title" className={styles.cardTitle}>
              {postTestPlan.mode === 'TARGETED_FROM_PRETEST'
                ? `已根据前测错题定向组卷（共 ${postTestPlan.items.length} 道变式新题）`
                : `前测全对 · 已生成进阶巩固后测（共 ${postTestPlan.items.length} 道变式新题）`}
            </h3>
            <span className={pageStyles.zeroOverlapBadge}>
              已自动排除前测原题 · 0 重复
              {quizConfig.postTest.enabled
                ? ` · 教师配置（简单 ${quizConfig.postTest.distribution.BASIC} / 中等 ${quizConfig.postTest.distribution.INTERMEDIATE} / 困难 ${quizConfig.postTest.distribution.ADVANCED}）`
                : ''}
            </span>
          </div>
          {postTestPlan.mode === 'TARGETED_FROM_PRETEST' ? (
            <p className={styles.cardText}>
              最近一次前测答错 {postTestPlan.preTestWrongAttempts.length} 题，涉及薄弱知识点{' '}
              <strong>{postTestPlan.targetKnowledgePointIds.join('、')}</strong>
              。下方每道后测题均围绕对应错题的知识点与易错点重新抽选，检验学后的真实迁移掌握度。
            </p>
          ) : (
            <p className={styles.cardText}>
              你在最近一次前测中全部答对！系统已为你从 K1—K7
              抽取未在前测中出现过的进阶变式新题，用于进一步巩固迁移能力。
            </p>
          )}
        </section>
      )}

      {latestSession && (
        <section className={styles.cardSoft} aria-labelledby="assessment-result-title">
          <h3 id="assessment-result-title" className={styles.cardTitle}>
            本次{latestSession.kind === 'POST_TEST' ? '学后定向后测' : '测评'}结果：答对{' '}
            {latestSession.correctCount} / {latestSession.totalQuestions} 题（得分{' '}
            {latestSession.earnedScore} / {latestSession.maxScore}）
          </h3>

          {prePostComparison ? (
            <>
              <div className={pageStyles.comparisonGrid}>
                <div className={pageStyles.comparisonStat}>
                  <span className={pageStyles.comparisonLabel}>前测正确率</span>
                  <span className={pageStyles.comparisonValue}>
                    {prePostComparison.preAccuracyPercent}%（
                    {prePostComparison.preTest.correctCount}/
                    {prePostComparison.preTest.totalQuestions}）
                  </span>
                </div>
                <div className={pageStyles.comparisonStat}>
                  <span className={pageStyles.comparisonLabel}>后测变式正确率</span>
                  <span className={pageStyles.comparisonValue}>
                    {prePostComparison.postAccuracyPercent}%（
                    {prePostComparison.postTest.correctCount}/
                    {prePostComparison.postTest.totalQuestions}）
                  </span>
                </div>
                <div className={pageStyles.comparisonStat}>
                  <span className={pageStyles.comparisonLabel}>学后提升幅度</span>
                  <span
                    className={`${pageStyles.comparisonValue} ${
                      prePostComparison.accuracyDeltaPercent >= 0
                        ? pageStyles.deltaPositive
                        : pageStyles.deltaNeutral
                    }`}
                  >
                    {prePostComparison.accuracyDeltaPercent >= 0 ? '+' : ''}
                    {prePostComparison.accuracyDeltaPercent}%
                  </span>
                </div>
              </div>

              {prePostComparison.targetedTopicDeltas.length > 0 && (
                <div className={pageStyles.topicDeltaList}>
                  {prePostComparison.targetedTopicDeltas.map((delta) => (
                    <span key={delta.knowledgePointId} className={pageStyles.topicDeltaChip}>
                      <strong>{delta.knowledgePointId}</strong>：前测错 {delta.preWrongCount} 题 →
                      后测新题答对 {delta.postCorrectCount}/{delta.postTotalCount} 题
                    </span>
                  ))}
                </div>
              )}
            </>
          ) : (
            previousAssessment && (
              <p className={styles.cardText}>
                对比上一次测评（答对 {previousAssessment.correctCount} /{' '}
                {previousAssessment.totalQuestions} 题，得分 {previousAssessment.earnedScore} /{' '}
                {previousAssessment.maxScore}），本次记录已同步更新至本地学习档案。
              </p>
            )
          )}

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => openGlobalAiAssistant('diagnose-post-test')}
            >
              ✨ AI 助教深度诊断本次学情
            </button>
            <Link to="/report" className={styles.secondaryBtn}>
              查看学习报告与前后测记录
            </Link>
            <Link to="/path" className={styles.secondaryBtn}>
              返回学习路径查漏补缺
            </Link>
          </div>
        </section>
      )}

      {mode === 'POST_TEST' && !postTestPlan.hasPreTest ? (
        <section className={pageStyles.emptyGuideCard} aria-labelledby="no-pretest-title">
          <h3 id="no-pretest-title" className={styles.cardTitle}>
            尚未检测到前测（知识诊断）记录
          </h3>
          <p className={styles.cardText}>
            学后定向后测需要依据你的前测错题自动出题，以保证知识点精准对应且题目与前测完全不重复。请先完成一次前测诊断，学完推荐课堂后再回来进行后测；如果你是按顺序直接学习的，也可以切换到「全章综合测试」检验掌握情况。
          </p>
          <div className={styles.actions}>
            <Link to="/diagnostic" className={styles.primaryBtn}>
              先去做知识诊断（前测）
            </Link>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => switchMode('FINAL')}
            >
              直接进入全章综合测试
            </button>
          </div>
        </section>
      ) : activeQuestions.length === 0 ? (
        <div className={styles.cardSoft} role="note">
          <p className={styles.cardText}>
            当前本地错题本为空，暂无待复测错题。你可以先进行学后定向后测、全章综合测试或前往知识诊断。
          </p>
        </div>
      ) : (
        <div className={styles.page}>
          {activeQuestions.map((question, idx) => {
            const isMulti = question.type === 'MULTIPLE_CHOICE';
            const currentVal = answers[question.id];
            const attempt = latestSession?.attempts.find((a) => a.questionId === question.id);
            const postMeta = mode === 'POST_TEST' ? postItemByQuestionId.get(question.id) : null;

            return (
              <section key={question.id} className={styles.questionCard}>
                <div className={styles.badgeRow}>
                  <span className={styles.badge}>{question.knowledgePointId}</span>
                  <span className={`${styles.badge} ${styles.badgeMuted}`}>
                    {isMulti ? '多选题' : '单选题'} ·{' '}
                    {difficultyLabel[question.difficulty] ?? question.difficulty} ·{' '}
                    {question.scoringRule.maxScore} 分
                  </span>
                  {postMeta && <span className={pageStyles.reasonTag}>{postMeta.reason}</span>}
                  {attempt && (
                    <span
                      className={`${styles.badge} ${
                        attempt.isCorrect ? styles.badgeSuccess : styles.badgeWarn
                      }`}
                    >
                      {attempt.isCorrect ? '回答正确' : '答错（已记入错题本）'}
                    </span>
                  )}
                </div>
                <h3 className={styles.cardTitle}>
                  第 {idx + 1} 题：
                  <ChemText text={question.stem} />
                </h3>
                <QuestionImages images={question.images} />
                <QuestionTable table={question.table} />
                <div
                  className={
                    question.optionLayout === 'GRID_2' ? styles.optionListGrid2 : styles.optionList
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
                          <strong>{opt.id}.</strong> <ChemText text={opt.text} />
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
                    <ChemText text={question.explanation} />
                    {!attempt.isCorrect && (
                      <div style={{ marginTop: 8 }}>
                        <Link
                          to={`/learn/${question.knowledgePointId.toLowerCase()}`}
                          className={styles.secondaryBtn}
                        >
                          去 {question.knowledgePointId} 课堂再复习一遍
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}

          <div className={styles.actions}>
            <button type="button" className={styles.primaryBtn} onClick={handleSubmit}>
              {mode === 'POST_TEST' ? '提交后测并生成前后测对比' : '提交试卷并评分'}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
