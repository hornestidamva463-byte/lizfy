import { Link } from 'react-router-dom';
import styles from './HomePage.module.css';

const plannedModules = [
  {
    index: '01',
    title: '知识诊断与学习路径',
    description: '通过分层诊断了解学习起点，并查看后续需要补充的知识点。',
  },
  {
    index: '02',
    title: '知识课堂与互动实验室',
    description: '围绕离子反应开展多模态学习、模拟实验与离子方程式构建练习。',
  },
  {
    index: '03',
    title: '章节测试与学习报告',
    description: '完成章节综合测试，查看分项结果与针对性的复习建议。',
  },
] as const;

export function HomePage() {
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        <p className={styles.eyebrow}>高中化学 · 必修第一册 · 离子反应</p>
        <h2 id="home-title" className={styles.title}>
          把宏观现象与微观离子变化连起来
        </h2>
        <p className={styles.lead}>
          lizfy
          是面向高中学生的《离子反应》多模态互动学习系统，计划通过知识诊断、互动实验、离子方程式构建与章节测试，支持循序学习和针对性复习。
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

      <section className={styles.stageNotice} aria-label="当前版本说明">
        <p className={styles.stageNoticeTitle}>当前为页面框架，具体学习功能将在后续阶段实现。</p>
        <p className={styles.stageNoticeText}>
          本版本仅提供桌面端应用外壳、页面导航与占位页面；知识诊断、互动实验、章节测试、学习报告和本地数据管理尚未开放。
        </p>
      </section>

      <section className={styles.overview} aria-labelledby="planned-modules-title">
        <h2 id="planned-modules-title" className={styles.overviewTitle}>
          后续学习模块
        </h2>
        <p className={styles.overviewHint}>
          以下模块均为规划中内容，当前页面不提供实际答题、实验、评分或学习记录。
        </p>
        <ol className={styles.moduleList}>
          {plannedModules.map((module) => (
            <li key={module.index} className={styles.moduleItem}>
              <span className={styles.moduleIndex} aria-hidden="true">
                {module.index}
              </span>
              <div>
                <h3 className={styles.moduleTitle}>{module.title}</h3>
                <p className={styles.moduleDescription}>{module.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
