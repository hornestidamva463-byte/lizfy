import { useNavigate } from 'react-router-dom';
import { useLearningState } from '../../domain/learning/useLearningState';
import styles from '../../styles/learning.module.css';

export function StartPage() {
  const navigate = useNavigate();
  const { state, setEntryMode } = useLearningState();

  const handleChooseDiagnostic = async () => {
    await setEntryMode('DIAGNOSTIC_FIRST');
    navigate('/diagnostic');
  };

  const handleChooseSequential = async () => {
    await setEntryMode('SEQUENTIAL');
    navigate('/learn/k1');
  };

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>双学习入口 · 个性化起点</p>
        <h2 id="page-title" className={styles.title}>
          学习入口
        </h2>
        <p className={styles.lead}>
          根据你目前对人教版高中化学必修一《离子反应》的掌握情况，选择适合自己的学习路径。系统会把你的学习进度保存在本地浏览器中。
        </p>
      </header>

      {state.entryMode !== 'UNSELECTED' && (
        <div className={styles.cardSoft} role="status">
          <p className={styles.cardText}>
            当前已选路径：
            <strong>
              {state.entryMode === 'DIAGNOSTIC_FIRST'
                ? '路径 A（学过相关知识 → 先诊断查漏补缺）'
                : '路径 B（尚未学习 → 从 K1 顺序学习）'}
            </strong>
            ，可随时重新切换。
          </p>
        </div>
      )}

      <div className={styles.gridTwo}>
        <section className={styles.card} aria-labelledby="path-a-title">
          <div className={styles.badgeRow}>
            <span className={styles.badge}>路径 A · 诊断查漏</span>
            <span className={`${styles.badge} ${styles.badgeMuted}`}>适合已学过或复习巩固</span>
          </div>
          <h3 id="path-a-title" className={styles.cardTitle}>
            我已经学过《离子反应》，先做知识诊断
          </h3>
          <p className={styles.cardText}>
            自选已学知识点或全章抽题，快速定位电解质辨析、电离书写、离子共存与离子方程式中的薄弱环节和典型错因（D1—D10），直接跳转到对应知识点补学并二次复测。
          </p>
          <ul className={styles.list}>
            <li>支持勾选已学过的 K1—K7 知识点抽题</li>
            <li>提交后立即生成错因诊断与查漏补缺建议</li>
            <li>错题自动记入本地错题本，便于二次测评</li>
          </ul>
          <div className={styles.actions}>
            <button type="button" className={styles.primaryBtn} onClick={handleChooseDiagnostic}>
              进入路径 A：开始知识诊断
            </button>
          </div>
        </section>

        <section className={styles.card} aria-labelledby="path-b-title">
          <div className={styles.badgeRow}>
            <span className={styles.badge}>路径 B · 顺序系统学</span>
            <span className={`${styles.badge} ${styles.badgeMuted}`}>适合初次学习</span>
          </div>
          <h3 id="path-b-title" className={styles.cardTitle}>
            我还没有学过，从基础概念按顺序学起
          </h3>
          <p className={styles.cardText}>
            按照教材认知顺序，从 K1
            物质导电性与电解质出发，依次完成电离、离子反应实质、发生条件、离子方程式书写与意义正误判断，边学边做随堂自测，最后完成章节测试。
          </p>
          <ul className={styles.list}>
            <li>K1 → K7 循序渐进，配有微观解释与高频易错辨析</li>
            <li>内置 6 个结构化典型反应案例对照</li>
            <li>每节附随堂自测题，学完衔接全章综合测试</li>
          </ul>
          <div className={styles.actions}>
            <button type="button" className={styles.primaryBtn} onClick={handleChooseSequential}>
              进入路径 B：从 K1 开始学习
            </button>
          </div>
        </section>
      </div>
    </article>
  );
}
