import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { courseRepository } from '../../domain/content/repository';
import { computeDiagnosticReport } from '../../domain/learning/engine';
import {
  computePrePostComparison,
  getLatestPostTestSession,
  getLatestPreTestSession,
} from '../../domain/learning/postTest';
import { getDiagnosticRecommendations } from '../../domain/learning/recommendations';
import { useLearningState } from '../../domain/learning/useLearningState';
import styles from '../../styles/learning.module.css';
import mmStyles from '../../styles/multimodal.module.css';

const sessionKindLabel: Record<string, string> = {
  DIAGNOSTIC: '学习前诊断（前测）',
  PRACTICE: '随堂巩固自测',
  POST_TEST: '学后定向后测',
  FINAL: '全章综合测试',
  RETEST: '错题二次测评',
};

export function ReportPage() {
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
  const misconceptions = courseRepository.listMisconceptions();
  const misconceptionMap = useMemo(
    () => new Map(misconceptions.map((m) => [m.id, m])),
    [misconceptions],
  );
  const { state } = useLearningState();

  const report = useMemo(
    () => computeDiagnosticReport(state, knowledgePoints),
    [state, knowledgePoints],
  );
  const recommendations = useMemo(
    () => getDiagnosticRecommendations(report, courseRepository),
    [report],
  );
  const wrongQuestions = useMemo(
    () =>
      state.wrongQuestionIds
        .map((id) => courseRepository.getQuestion(id))
        .filter((q): q is NonNullable<typeof q> => Boolean(q)),
    [state.wrongQuestionIds],
  );

  const latestPreTest = useMemo(() => getLatestPreTestSession(state), [state]);
  const latestPostTest = useMemo(() => getLatestPostTestSession(state), [state]);
  const prePostComparison = useMemo(
    () =>
      latestPreTest && latestPostTest
        ? computePrePostComparison(latestPreTest, latestPostTest, knowledgePoints)
        : null,
    [latestPreTest, latestPostTest, knowledgePoints],
  );

  const hasData = state.sessions.length > 0 || state.completedTopicIds.length > 0;

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>学习评价 · 真实本地学习档案</p>
        <h2 id="page-title" className={styles.title}>
          学习报告
        </h2>
        <p className={styles.lead}>
          仅基于你在本机实际完成的诊断、随堂练习和章节测评生成学习评价、多模态补学包与错题本，不展示任何虚构统计数据。
        </p>
      </header>

      {!hasData ? (
        <section className={styles.cardSoft} aria-labelledby="empty-report-title">
          <h3 id="empty-report-title" className={styles.cardTitle}>
            暂无学习与测评记录
          </h3>
          <p className={styles.cardText}>
            完成一次知识诊断、随堂自测或章节测试后，这里将自动汇总你的 K1—K7
            知识点掌握情况、典型错因（D1—D10）、专属多模态查漏补缺资源包与错题本。
          </p>
          <div className={styles.actions}>
            <Link to="/start" className={styles.primaryBtn}>
              选择学习入口
            </Link>
            <Link to="/diagnostic" className={styles.secondaryBtn}>
              立即做知识诊断
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section className={styles.gridThree} aria-label="学习总览">
            <div className={styles.card}>
              <span className={styles.eyebrow}>已完成测评次数</span>
              <strong className={styles.title}>{state.sessions.length} 次</strong>
            </div>
            <div className={styles.card}>
              <span className={styles.eyebrow}>最近作答累计答对</span>
              <strong className={styles.title}>
                {report.totalCorrect} / {report.totalAnswered} 题
              </strong>
            </div>
            <div className={styles.card}>
              <span className={styles.eyebrow}>待攻克错题数</span>
              <strong className={styles.title}>{wrongQuestions.length} 题</strong>
            </div>
          </section>

          {prePostComparison ? (
            <section className={styles.cardSoft} aria-labelledby="pre-post-report-title">
              <h3 id="pre-post-report-title" className={styles.cardTitle}>
                前测 vs 后测成效对比（变式新题验收）
              </h3>
              <p className={styles.cardText}>
                前测正确率 <strong>{prePostComparison.preAccuracyPercent}%</strong>（答对{' '}
                {prePostComparison.preTest.correctCount} /{' '}
                {prePostComparison.preTest.totalQuestions} 题）→ 后测变式新题正确率{' '}
                <strong>{prePostComparison.postAccuracyPercent}%</strong>（答对{' '}
                {prePostComparison.postTest.correctCount} /{' '}
                {prePostComparison.postTest.totalQuestions} 题），变化{' '}
                <strong>
                  {prePostComparison.accuracyDeltaPercent >= 0 ? '+' : ''}
                  {prePostComparison.accuracyDeltaPercent}%
                </strong>
                。
              </p>
              <div className={styles.actions}>
                <Link to="/post-test" className={styles.primaryBtn}>
                  再次进入学后定向后测
                </Link>
              </div>
            </section>
          ) : (
            latestPreTest && (
              <section className={styles.cardSoft} aria-labelledby="go-post-test-title">
                <h3 id="go-post-test-title" className={styles.cardTitle}>
                  学完薄弱课堂后，记得参加学后定向后测
                </h3>
                <p className={styles.cardText}>
                  系统将依据你的前测错题自动抽取同考点/相近考点变式新题（严格排除前测原题），检验学习提升效果。
                </p>
                <div className={styles.actions}>
                  <Link to="/post-test" className={styles.primaryBtn}>
                    进入学后定向后测
                  </Link>
                </div>
              </section>
            )
          )}

          {recommendations.length > 0 && (
            <section className={styles.card} aria-labelledby="remediation-pack-title">
              <h3 id="remediation-pack-title" className={styles.cardTitle}>
                专属多模态查漏补缺资源包（{recommendations.length} 个薄弱知识点）
              </h3>
              <div className={mmStyles.packGrid}>
                {recommendations.map((item) => (
                  <div key={item.knowledgePointId} className={mmStyles.packItem}>
                    <div>
                      <h4 className={mmStyles.packTitle}>
                        {item.knowledgePointId} {item.title}
                      </h4>
                      <p className={mmStyles.packDesc}>
                        最近检测错 {item.wrongCount} 题，推荐先看微观动画再做互动小游戏巩固。
                      </p>
                    </div>
                    <div className={styles.actions}>
                      <Link
                        to={`/learn/${item.knowledgePointId.toLowerCase()}#animation`}
                        className={mmStyles.packBtnPrimary}
                      >
                        看微观动画
                      </Link>
                      <Link
                        to={`/learn/${item.knowledgePointId.toLowerCase()}#mini-game`}
                        className={mmStyles.packLink}
                      >
                        玩互动小游戏
                      </Link>
                      {item.pack.video && (
                        <a
                          href={item.pack.video.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={mmStyles.packLink}
                        >
                          看精讲视频
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className={styles.card} aria-labelledby="kp-summary-title">
            <h3 id="kp-summary-title" className={styles.cardTitle}>
              K1—K7 知识点掌握明细
            </h3>
            <div className={styles.gridTwo}>
              {report.byTopic.map((item) => {
                const kp = courseRepository.getKnowledgePoint(item.knowledgePointId);
                return (
                  <div key={item.knowledgePointId} className={styles.cardSoft}>
                    <div className={styles.pathHeader}>
                      <strong>
                        {item.knowledgePointId} {kp?.title ?? ''}
                      </strong>
                      <span
                        className={`${styles.badge} ${
                          item.status === 'MASTERED'
                            ? styles.badgeSuccess
                            : item.status === 'NEEDS_REVIEW'
                              ? styles.badgeWarn
                              : styles.badgeMuted
                        }`}
                      >
                        {item.status === 'MASTERED'
                          ? '已通过检测'
                          : item.status === 'NEEDS_REVIEW'
                            ? '需查漏补缺'
                            : item.status === 'IN_PROGRESS'
                              ? '已读待测'
                              : '尚未测试'}
                      </span>
                    </div>
                    <p className={styles.cardText}>
                      {item.answeredCount > 0
                        ? `最近实测答对 ${item.correctCount} / ${item.answeredCount} 题`
                        : '暂无该知识点答题记录'}
                    </p>
                    <Link
                      to={`/learn/${item.knowledgePointId.toLowerCase()}`}
                      className={styles.secondaryBtn}
                    >
                      进入 {item.knowledgePointId} 课堂
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>

          {report.topMisconceptionIds.length > 0 && (
            <section className={styles.card} aria-labelledby="misconception-title">
              <h3 id="misconception-title" className={styles.cardTitle}>
                需重点关注的高频错因（D1—D10）
              </h3>
              <ul className={styles.list}>
                {report.topMisconceptionIds.map((misId) => {
                  const mis = misconceptionMap.get(misId);
                  return (
                    <li key={misId}>
                      <strong>{misId}</strong>：{mis?.label ?? '典型错误'}（建议强化：
                      {mis?.remediationHint ?? '针对性练习'}）
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className={styles.card} aria-labelledby="wrong-book-title">
            <div className={styles.pathHeader}>
              <h3 id="wrong-book-title" className={styles.cardTitle}>
                本地错题本（{wrongQuestions.length} 题）
              </h3>
              {wrongQuestions.length > 0 && (
                <Link to="/assessment/final" className={styles.primaryBtn}>
                  前往错题二次测评
                </Link>
              )}
            </div>
            {wrongQuestions.length === 0 ? (
              <p className={styles.cardText}>当前错题本已清空，继续保持！</p>
            ) : (
              wrongQuestions.map((q) => (
                <div key={q.id} className={styles.questionCard}>
                  <div className={styles.badgeRow}>
                    <span className={styles.badge}>{q.knowledgePointId}</span>
                    <span className={`${styles.badge} ${styles.badgeWarn}`}>待重测</span>
                  </div>
                  <p className={styles.cardText}>
                    <strong>{q.stem}</strong>
                  </p>
                  <div className={styles.explanationBox}>
                    <strong>
                      正确答案：
                      {Array.isArray(q.correctAnswer)
                        ? q.correctAnswer.join('、')
                        : q.correctAnswer}
                    </strong>
                    <br />
                    {q.explanation}
                  </div>
                </div>
              ))
            )}
          </section>

          {state.sessions.length > 0 && (
            <section className={styles.card} aria-labelledby="history-title">
              <h3 id="history-title" className={styles.cardTitle}>
                历次测评记录
              </h3>
              <ul className={styles.list}>
                {[...state.sessions].reverse().map((s) => (
                  <li key={s.id}>
                    <strong>{sessionKindLabel[s.kind] ?? s.kind}</strong> · 答对 {s.correctCount} /{' '}
                    {s.totalQuestions} 题（得分 {s.earnedScore} / {s.maxScore}）· 范围：
                    {s.targetKnowledgePointIds.join('、')}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </article>
  );
}
