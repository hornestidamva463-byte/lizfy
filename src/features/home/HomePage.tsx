import { Link } from 'react-router-dom';
import { courseRepository } from '../../domain/content/repository';
import { getRecommendedNextTopicId } from '../../domain/learning/engine';
import { useLearningState } from '../../domain/learning/useLearningState';
import learningStyles from '../../styles/learning.module.css';
import styles from './HomePage.module.css';

const highlights = ['双路径精准起步', 'K1—K7 微观互动精讲', '全章刷题与 AI 助教'] as const;

export function HomePage() {
  const { state } = useLearningState();
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
  const hasRecords = state.sessions.length > 0 || state.completedTopicIds.length > 0;
  const recommendedTopicId = getRecommendedNextTopicId(state, knowledgePoints);

  return (
    <div className={styles.home}>
      <section className={styles.heroCard} aria-labelledby="home-title">
        <div className={styles.heroGlow} aria-hidden="true" />
        <p className={styles.eyebrow}>高中化学 · 必修第一册 · 第一章第二节《离子反应》</p>
        <h2 id="home-title" className={styles.title}>
          把宏观现象与微观离子变化连起来
        </h2>
        <p className={styles.lead}>
          离析课堂（LixiLab）是面向高中学生的《离子反应》多模态互动学习系统，集成双路径诊断、K1—K7
          精讲、微观动画与互动小游戏、全章题目练习中心及本地学习档案。
        </p>

        <div className={styles.actions}>
          <Link to="/start" className={styles.primaryAction}>
            <span>开始学习</span>
            <span className={styles.ctaArrow} aria-hidden="true">
              →
            </span>
          </Link>
          <Link to="/path" className={styles.secondaryAction}>
            查看学习路径
          </Link>
        </div>

        <ul className={styles.highlights} aria-label="系统核心特点">
          {highlights.map((item) => (
            <li key={item} className={styles.highlightItem}>
              <span className={styles.highlightDot} aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.stageNotice} aria-label="本机学习档案状态">
        {hasRecords ? (
          <div className={styles.stageNoticeRow}>
            <div className={styles.stageNoticeBody}>
              <p className={styles.stageNoticeTitle}>
                已加载你的本地学习档案：已完成 {state.completedTopicIds.length}{' '}
                个知识点学习，累计完成 {state.sessions.length} 次诊断/测评。
              </p>
              <p className={styles.stageNoticeText}>
                当前错题本待巩固 {state.wrongQuestionIds.length} 题。你可以直接继续学习推荐知识点{' '}
                {recommendedTopicId}，或前往学习报告查看明细。
              </p>
            </div>
            <div className={styles.stageNoticeActions}>
              <Link
                to={`/learn/${recommendedTopicId.toLowerCase()}`}
                className={learningStyles.primaryBtn}
              >
                继续学习 {recommendedTopicId}
              </Link>
              <Link to="/report" className={learningStyles.secondaryBtn}>
                查看学习报告
              </Link>
            </div>
          </div>
        ) : (
          <div className={styles.stageNoticeBody}>
            <p className={styles.stageNoticeTitle}>
              本机尚未产生学习记录（所有学习数据均保存在本地浏览器，无需登录）。
            </p>
            <p className={styles.stageNoticeText}>
              点击上方“开始学习”选择你的学习起点：已学过可先做知识诊断定位漏洞，尚未学习可从 K1
              开始循序学习，配合微观动画、互动小游戏与方程式构建器理解微观粒子变化。
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
