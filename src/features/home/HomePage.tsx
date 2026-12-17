import { Link } from 'react-router-dom';
import { courseRepository } from '../../domain/content/repository';
import { getRecommendedNextTopicId } from '../../domain/learning/engine';
import { useLearningState } from '../../domain/learning/useLearningState';
import labStyles from '../../styles/labs.module.css';
import learningStyles from '../../styles/learning.module.css';
import styles from './HomePage.module.css';

const coreModules = [
  {
    index: '01',
    title: '双路径学习入口',
    description: '已学过可先做知识诊断查漏，未学过可按 K1—K7 顺序系统入门。',
    to: '/start',
    actionLabel: '选择学习入口',
  },
  {
    index: '02',
    title: '知识诊断与学习路径',
    description: '覆盖 K1—K7 与 D1—D10 核心迷思概念，自动识别薄弱环节并生成补学路径。',
    to: '/diagnostic',
    actionLabel: '进入知识诊断',
  },
  {
    index: '03',
    title: 'K1—K7 知识课堂',
    description: '精讲核心概念、微观视角解释、高频易错辨析、典型离子反应对照与随堂自测。',
    to: '/learn/k1',
    actionLabel: '进入知识课堂',
  },
  {
    index: '04',
    title: '导电性实验室',
    description: '切换 8 种物质与电源开关，对比宏观灯泡亮度与微观自由离子/分子/自由电子。',
    to: '/lab/conductivity',
    actionLabel: '打开导电性实验室',
  },
  {
    index: '05',
    title: '离子反应实验室',
    description: '混合常见试剂与不反应对照组，直击沉淀、气体、生成水与旁观离子变化。',
    to: '/lab/ionic-reaction',
    actionLabel: '打开离子反应实验室',
  },
  {
    index: '06',
    title: '离子方程式构建器',
    description: '按“写 → 拆 → 删 → 查”四步亲手训练拆写原则、旁观离子删去与守恒检验。',
    to: '/practice/equation-builder',
    actionLabel: '进入方程式构建器',
  },
] as const;

export function HomePage() {
  const { state } = useLearningState();
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
  const hasRecords = state.sessions.length > 0 || state.completedTopicIds.length > 0;
  const recommendedTopicId = getRecommendedNextTopicId(state, knowledgePoints);

  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        <p className={styles.eyebrow}>高中化学 · 必修第一册 · 第一章第二节《离子反应》</p>
        <h2 id="home-title" className={styles.title}>
          把宏观现象与微观离子变化连起来
        </h2>
        <p className={styles.lead}>
          lizfy 是面向高中学生的《离子反应》多模态互动学习系统，集成双路径诊断、K1—K7
          精讲、导电性与离子反应互动实验、四步方程式构建器及本地学习档案。
        </p>
        <div className={styles.actions}>
          <Link to="/start" className={styles.primaryAction}>
            开始学习
          </Link>
          <Link to="/path" className={styles.secondaryAction}>
            查看学习路径
          </Link>
        </div>
      </section>

      <section className={styles.stageNotice} aria-label="本机学习档案状态">
        {hasRecords ? (
          <>
            <p className={styles.stageNoticeTitle}>
              已加载你的本地学习档案：已完成 {state.completedTopicIds.length} 个知识点学习，累计完成{' '}
              {state.sessions.length} 次诊断/测评。
            </p>
            <p className={styles.stageNoticeText}>
              当前错题本待巩固 {state.wrongQuestionIds.length} 题。你可以直接继续学习推荐知识点{' '}
              {recommendedTopicId}，或前往学习报告查看明细。
            </p>
            <div className={learningStyles.actions}>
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
          </>
        ) : (
          <>
            <p className={styles.stageNoticeTitle}>
              本机尚未产生学习记录（所有学习数据均保存在本地浏览器，无需登录）。
            </p>
            <p className={styles.stageNoticeText}>
              点击上方“开始学习”选择你的学习起点：已学过可先做知识诊断定位漏洞，尚未学习可从 K1
              开始循序学习并配合互动实验室理解微观粒子变化。
            </p>
          </>
        )}
      </section>

      <section className={styles.overview} aria-labelledby="planned-modules-title">
        <h2 id="planned-modules-title" className={styles.overviewTitle}>
          核心学习与实验模块
        </h2>
        <p className={styles.overviewHint}>全部模块已开放，可按左侧导航或下方卡片自由进入。</p>
        <div className={labStyles.homeCardGrid}>
          {coreModules.map((module) => (
            <div key={module.index} className={labStyles.homeModuleCard}>
              <div>
                <span className={styles.moduleIndex} aria-hidden="true">
                  {module.index}
                </span>
                <h3 className={styles.moduleTitle}>{module.title}</h3>
                <p className={styles.moduleDescription}>{module.description}</p>
              </div>
              <Link to={module.to} className={learningStyles.secondaryBtn}>
                {module.actionLabel}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
