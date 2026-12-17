import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { KnowledgeGraphView } from '../../components/multimodal/KnowledgeGraphView';
import { courseRepository } from '../../domain/content/repository';
import { computeDiagnosticReport, getRecommendedNextTopicId } from '../../domain/learning/engine';
import type { TopicMasteryStatus } from '../../domain/learning/types';
import { useLearningState } from '../../domain/learning/useLearningState';
import styles from '../../styles/learning.module.css';

const statusLabels: Record<TopicMasteryStatus, { label: string; className: string }> = {
  NOT_STARTED: { label: '尚未测试', className: styles.badgeMuted },
  IN_PROGRESS: { label: '已读待测', className: styles.badge },
  NEEDS_REVIEW: { label: '需重点查漏补缺', className: styles.badgeWarn },
  MASTERED: { label: '已通过检测', className: styles.badgeSuccess },
};

export function LearningPathPage() {
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
  const misconceptions = courseRepository.listMisconceptions();
  const { state } = useLearningState();

  const report = useMemo(
    () => computeDiagnosticReport(state, knowledgePoints),
    [state, knowledgePoints],
  );
  const recommendedTopicId = useMemo(
    () => getRecommendedNextTopicId(state, knowledgePoints),
    [state, knowledgePoints],
  );

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>知识图谱 · K1 → K7 前置学习路径</p>
        <h2 id="page-title" className={styles.title}>
          学习路径
        </h2>
        <p className={styles.lead}>
          围绕人教版高中化学必修一《离子反应》建立 K1—K7
          知识进阶链。系统仅根据你真实的作答与学习记录标记各节点状态，并为每个知识点匹配多模态学习资源包。
        </p>
      </header>

      <KnowledgeGraphView report={report} completedResourceIds={state.completedResourceIds ?? []} />

      <section className={styles.cardSoft} aria-labelledby="next-step-title">
        <h3 id="next-step-title" className={styles.cardTitle}>
          当前推荐下一步：{recommendedTopicId}{' '}
          {courseRepository.getKnowledgePoint(recommendedTopicId)?.title ?? ''}
        </h3>
        <p className={styles.cardText}>
          {report.weakTopicIds.length > 0
            ? `诊断或测评中发现 ${report.weakTopicIds.join('、')} 存在错题，建议优先进入薄弱知识点补学。`
            : report.totalAnswered === 0
              ? '当前尚未有作答记录：你可以直接从 K1 顺序学习，或先前往知识诊断定位起点。'
              : '已测试知识点表现良好，可继续推进下一未完成知识点或进入章节综合测试。'}
        </p>
        <div className={styles.actions}>
          <Link to={`/learn/${recommendedTopicId.toLowerCase()}`} className={styles.primaryBtn}>
            进入 {recommendedTopicId} 知识课堂
          </Link>
          <Link to="/diagnostic" className={styles.secondaryBtn}>
            去做知识诊断
          </Link>
          <Link to="/post-test" className={styles.secondaryBtn}>
            前往学后定向后测
          </Link>
          <Link to="/assessment/final" className={styles.secondaryBtn}>
            前往章节测试
          </Link>
        </div>
      </section>

      <div className={styles.page}>
        {knowledgePoints.map((kp, index) => {
          const summary = report.byTopic.find((item) => item.knowledgePointId === kp.id);
          const status = summary?.status ?? 'NOT_STARTED';
          const badgeMeta = statusLabels[status];
          const relatedMisconceptions = misconceptions.filter((item) =>
            item.relatedKnowledgePointIds.includes(kp.id),
          );
          const isRecommended = kp.id === recommendedTopicId;

          return (
            <section
              key={kp.id}
              className={`${styles.pathNode} ${isRecommended ? styles.pathNodeHighlight : ''}`}
              aria-labelledby={`node-${kp.id}`}
            >
              <div className={styles.pathHeader}>
                <div className={styles.badgeRow}>
                  <span className={styles.badge}>
                    第 {kp.order} 节 · {kp.id}
                  </span>
                  <span className={`${styles.badge} ${badgeMeta.className}`}>
                    {badgeMeta.label}
                  </span>
                  {isRecommended && <span className={styles.badge}>推荐下一步</span>}
                </div>
                {index > 0 && (
                  <span className={styles.cardText}>
                    前置知识：{knowledgePoints[index - 1].id} {knowledgePoints[index - 1].title}
                  </span>
                )}
              </div>

              <h3 id={`node-${kp.id}`} className={styles.cardTitle}>
                {kp.id} {kp.title}
              </h3>
              <p className={styles.cardText}>{kp.summary}</p>

              <div className={styles.badgeRow}>
                {relatedMisconceptions.map((mis) => (
                  <span key={mis.id} className={`${styles.badge} ${styles.badgeMuted}`}>
                    易错点 {mis.id}：{mis.label}
                  </span>
                ))}
              </div>

              {summary && summary.answeredCount > 0 && (
                <p className={styles.cardText}>
                  最近实测：答对 {summary.correctCount} / {summary.answeredCount} 题
                  {summary.completedLesson ? ' · 已完成课堂学习' : ''}
                </p>
              )}

              <div className={styles.actions}>
                <Link to={`/learn/${kp.id.toLowerCase()}`} className={styles.primaryBtn}>
                  进入课堂学习
                </Link>
              </div>
            </section>
          );
        })}
      </div>
    </article>
  );
}
