import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseRepository } from '../../domain/content/repository';
import { getMultimodalPackForTopic } from '../../domain/learning/recommendations';
import type { DiagnosticReport, TopicMasteryStatus } from '../../domain/learning/types';
import styles from '../../styles/multimodal.module.css';

const STATUS_META: Record<TopicMasteryStatus, { label: string; nodeClass: string }> = {
  MASTERED: { label: '已掌握', nodeClass: styles.graphNodeMastered },
  NEEDS_REVIEW: { label: '薄弱·需补学', nodeClass: styles.graphNodeWeak },
  IN_PROGRESS: { label: '学习中', nodeClass: styles.graphNodeProgress },
  NOT_STARTED: { label: '未开始', nodeClass: '' },
};

export interface KnowledgeGraphViewProps {
  readonly report: DiagnosticReport;
  readonly completedResourceIds?: readonly string[];
}

export function KnowledgeGraphView({ report, completedResourceIds = [] }: KnowledgeGraphViewProps) {
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
  const initialSelected = report.weakTopicIds[0] ?? knowledgePoints[0]?.id ?? 'K1';
  const [selectedTopicId, setSelectedTopicId] = useState<string>(initialSelected);

  const selectedKp = courseRepository.getKnowledgePoint(selectedTopicId) ?? knowledgePoints[0];
  const selectedSummary = report.byTopic.find((item) => item.knowledgePointId === selectedKp.id);
  const pack = useMemo(
    () => getMultimodalPackForTopic(selectedKp.id, courseRepository),
    [selectedKp.id],
  );

  return (
    <section className={styles.graphCard} aria-labelledby="kg-title">
      <div>
        <h3 id="kg-title" className={styles.packTitle}>
          诊断驱动 · K1—K6 交互式知识图谱与多模态学习包
        </h3>
        <p className={styles.packDesc}>
          点击任意知识节点，即可查看该知识点的诊断状态，并一键直达专属微观动画、互动小游戏、名师精讲视频与虚拟实验室。
        </p>
      </div>

      <div className={styles.graphChain} role="tablist" aria-label="K1到K6知识图谱节点">
        {knowledgePoints.map((kp) => {
          const summary = report.byTopic.find((item) => item.knowledgePointId === kp.id);
          const status = summary?.status ?? 'NOT_STARTED';
          const meta = STATUS_META[status];
          const isSelected = kp.id === selectedKp.id;

          return (
            <button
              key={kp.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`${styles.graphNode} ${meta.nodeClass} ${
                isSelected ? styles.graphNodeSelected : ''
              }`}
              onClick={() => setSelectedTopicId(kp.id)}
            >
              <span className={styles.graphNodeId}>{kp.id}</span>
              <span className={styles.graphNodeTitle}>{kp.title}</span>
              <span className={styles.graphNodeStatus}>{meta.label}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.graphDetailPanel} aria-live="polite">
        <div>
          <h4 className={styles.packTitle}>
            {selectedKp.id} {selectedKp.title} · 专属多模态学习包
          </h4>
          <p className={styles.packDesc}>
            {selectedSummary && selectedSummary.answeredCount > 0
              ? `当前实测：答对 ${selectedSummary.correctCount} / ${selectedSummary.answeredCount} 题。`
              : '尚未完成该知识点诊断，可先观看下方多模态资源或进入课堂学习。'}
          </p>
        </div>

        <div className={styles.packGrid}>
          {pack.animation && (
            <div className={styles.packItem}>
              <div>
                <h5 className={styles.packTitle}>原创微观动画</h5>
                <p className={styles.packDesc}>{pack.animation.title}</p>
              </div>
              <Link
                to={`/learn/${selectedKp.id.toLowerCase()}#animation`}
                className={styles.packBtnPrimary}
              >
                {completedResourceIds.includes(pack.animation.id) ? '重温微观动画' : '观看微观动画'}
              </Link>
            </div>
          )}

          {pack.game && (
            <div className={styles.packItem}>
              <div>
                <h5 className={styles.packTitle}>互动闯关小游戏</h5>
                <p className={styles.packDesc}>{pack.game.title}</p>
              </div>
              <Link
                to={`/learn/${selectedKp.id.toLowerCase()}#mini-game`}
                className={styles.packLink}
              >
                {completedResourceIds.includes(pack.game.id) ? '再次挑战小游戏' : '开始小游戏闯关'}
              </Link>
            </div>
          )}

          {pack.video && (
            <div className={styles.packItem}>
              <div>
                <h5 className={styles.packTitle}>外部精讲视频（新窗口）</h5>
                <p className={styles.packDesc}>{pack.video.title}</p>
              </div>
              <a
                href={pack.video.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.packLink}
              >
                前往国家中小学智慧教育平台
              </a>
            </div>
          )}

          <div className={styles.packItem}>
            <div>
              <h5 className={styles.packTitle}>配套虚拟实验</h5>
              <p className={styles.packDesc}>结合 {pack.labLabel} 亲手操作验证微观结论。</p>
            </div>
            <Link to={pack.labRoute} className={styles.packLink}>
              进入{pack.labLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
