import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChemText } from '../../components/ui/ChemText';
import labStyles from '../../styles/labs.module.css';
import styles from '../../styles/learning.module.css';

interface SpeciesSplitItem {
  readonly formula: string;
  readonly shouldSplit: boolean;
  readonly reason: string;
}

interface IonTokenItem {
  readonly id: string;
  readonly label: string;
  readonly isSpectator: boolean;
}

interface BuilderChallenge {
  readonly id: string;
  readonly title: string;
  readonly difficultyLabel: string;
  readonly chemicalEquation: string;
  readonly species: readonly SpeciesSplitItem[];
  readonly completeIonicEquation: string;
  readonly tokens: readonly IonTokenItem[];
  readonly netIonicEquation: string;
  readonly checkNotes: {
    readonly atoms: string;
    readonly charge: string;
    readonly ratio: string;
  };
}

const CHALLENGES: readonly BuilderChallenge[] = [
  {
    id: 'EB-01',
    title: '硫酸钠溶液与氯化钡溶液反应',
    difficultyLabel: '基础 · 沉淀型',
    chemicalEquation: 'Na2SO4 + BaCl2 = BaSO4↓ + 2 NaCl',
    species: [
      {
        formula: 'Na2SO4',
        shouldSplit: true,
        reason: '易溶性强电解质（钠盐），拆成 2 Na+ + SO4^2-',
      },
      { formula: 'BaCl2', shouldSplit: true, reason: '易溶性强电解质，拆成 Ba2+ + 2 Cl-' },
      { formula: 'BaSO4↓', shouldSplit: false, reason: '难溶性沉淀，必须保留化学式' },
      { formula: '2 NaCl', shouldSplit: true, reason: '易溶性强电解质，拆成 2 Na+ + 2 Cl-' },
    ],
    completeIonicEquation: '2 Na+ + SO4^2- + Ba2+ + 2 Cl- = BaSO4↓ + 2 Na+ + 2 Cl-',
    tokens: [
      { id: 'na', label: '2 Na+', isSpectator: true },
      { id: 'so4', label: 'SO4^2-', isSpectator: false },
      { id: 'ba', label: 'Ba2+', isSpectator: false },
      { id: 'cl', label: '2 Cl-', isSpectator: true },
    ],
    netIonicEquation: 'Ba2+ + SO4^2- = BaSO4↓',
    checkNotes: {
      atoms: '左右两侧均为 1 个 Ba、1 个 S、4 个 O，原子守恒。',
      charge: '左侧 (+2) + (-2) = 0，右侧 0，电荷守恒。',
      ratio: '计量系数 1:1:1 已是最简整数比。',
    },
  },
  {
    id: 'EB-02',
    title: '稀盐酸与氢氧化钠溶液中和反应',
    difficultyLabel: '基础 · 生成水',
    chemicalEquation: 'HCl + NaOH = NaCl + H2O',
    species: [
      { formula: 'HCl', shouldSplit: true, reason: '强酸，溶于水完全电离为 H+ + Cl-' },
      { formula: 'NaOH', shouldSplit: true, reason: '强碱，溶于水完全电离为 Na+ + OH-' },
      { formula: 'NaCl', shouldSplit: true, reason: '易溶性盐，拆成 Na+ + Cl-' },
      { formula: 'H2O', shouldSplit: false, reason: '难电离的纯液体，必须保留化学式' },
    ],
    completeIonicEquation: 'H+ + Cl- + Na+ + OH- = Na+ + Cl- + H2O',
    tokens: [
      { id: 'h', label: 'H+', isSpectator: false },
      { id: 'cl', label: 'Cl-', isSpectator: true },
      { id: 'na', label: 'Na+', isSpectator: true },
      { id: 'oh', label: 'OH-', isSpectator: false },
    ],
    netIonicEquation: 'H+ + OH- = H2O',
    checkNotes: {
      atoms: '左右两侧均为 2 个 H、1 个 O，原子守恒。',
      charge: '左侧 (+1) + (-1) = 0，右侧 0，电荷守恒。',
      ratio: '计量系数 1:1:1 已是最简整数比。',
    },
  },
  {
    id: 'EB-03',
    title: '碳酸钙固体与稀盐酸反应',
    difficultyLabel: '易错 · 难溶固体不拆',
    chemicalEquation: 'CaCO3 + 2 HCl = CaCl2 + H2O + CO2↑',
    species: [
      { formula: 'CaCO3', shouldSplit: false, reason: '难溶性固体，绝对不能拆成 Ca2+ + CO3^2-' },
      { formula: '2 HCl', shouldSplit: true, reason: '强酸，拆成 2 H+ + 2 Cl-' },
      { formula: 'CaCl2', shouldSplit: true, reason: '易溶性盐，拆成 Ca2+ + 2 Cl-' },
      { formula: 'H2O', shouldSplit: false, reason: '难电离物质，保留化学式' },
      { formula: 'CO2↑', shouldSplit: false, reason: '气体，保留化学式' },
    ],
    completeIonicEquation: 'CaCO3 + 2 H+ + 2 Cl- = Ca2+ + 2 Cl- + H2O + CO2↑',
    tokens: [
      { id: 'caco3', label: 'CaCO3', isSpectator: false },
      { id: 'h', label: '2 H+', isSpectator: false },
      { id: 'cl', label: '2 Cl-', isSpectator: true },
    ],
    netIonicEquation: 'CaCO3 + 2 H+ = Ca2+ + H2O + CO2↑',
    checkNotes: {
      atoms: '两侧均为 1 Ca、1 C、3 O、2 H，原子守恒。',
      charge: '左侧 2×(+1) = +2，右侧 +2，电荷守恒。',
      ratio: '计量系数 1:2:1:1:1 已是最简整数比。',
    },
  },
  {
    id: 'EB-04',
    title: '醋酸溶液与氢氧化钠溶液反应',
    difficultyLabel: '易错 · 弱酸不拆',
    chemicalEquation: 'CH3COOH + NaOH = CH3COONa + H2O',
    species: [
      {
        formula: 'CH3COOH',
        shouldSplit: false,
        reason: '弱酸（弱电解质），不可拆成 H+ 和 CH3COO-',
      },
      { formula: 'NaOH', shouldSplit: true, reason: '强碱，拆成 Na+ + OH-' },
      {
        formula: 'CH3COONa',
        shouldSplit: true,
        reason: '易溶性钠盐（强电解质），拆成 CH3COO- + Na+',
      },
      { formula: 'H2O', shouldSplit: false, reason: '难电离物质，保留化学式' },
    ],
    completeIonicEquation: 'CH3COOH + Na+ + OH- = CH3COO- + Na+ + H2O',
    tokens: [
      { id: 'hac', label: 'CH3COOH', isSpectator: false },
      { id: 'na', label: 'Na+', isSpectator: true },
      { id: 'oh', label: 'OH-', isSpectator: false },
    ],
    netIonicEquation: 'CH3COOH + OH- = CH3COO- + H2O',
    checkNotes: {
      atoms: '两侧 C、H、O 原子数完全相等，原子守恒。',
      charge: '左侧 -1，右侧 -1，电荷守恒。',
      ratio: '计量系数 1:1:1:1 已是最简整数比。',
    },
  },
  {
    id: 'EB-05',
    title: '稀硫酸与氢氧化钡溶液反应',
    difficultyLabel: '进阶 · 无旁观离子与系数核对',
    chemicalEquation: 'H2SO4 + Ba(OH)2 = BaSO4↓ + 2 H2O',
    species: [
      { formula: 'H2SO4', shouldSplit: true, reason: '强酸，拆成 2 H+ + SO4^2-' },
      { formula: 'Ba(OH)2', shouldSplit: true, reason: '可溶性强碱，拆成 Ba2+ + 2 OH-' },
      { formula: 'BaSO4↓', shouldSplit: false, reason: '难溶性沉淀，保留化学式' },
      { formula: '2 H2O', shouldSplit: false, reason: '难电离物质，保留化学式且保留系数 2' },
    ],
    completeIonicEquation: '2 H+ + SO4^2- + Ba2+ + 2 OH- = BaSO4↓ + 2 H2O',
    tokens: [
      { id: 'h', label: '2 H+', isSpectator: false },
      { id: 'so4', label: 'SO4^2-', isSpectator: false },
      { id: 'ba', label: 'Ba2+', isSpectator: false },
      { id: 'oh', label: '2 OH-', isSpectator: false },
    ],
    netIonicEquation: 'Ba2+ + 2 OH- + 2 H+ + SO4^2- = BaSO4↓ + 2 H2O',
    checkNotes: {
      atoms: '两侧均为 1 Ba、1 S、6 O、4 H，原子守恒。',
      charge: '左侧 (+2) + (-2) + (+2) + (-2) = 0，右侧 0，电荷守恒。',
      ratio: '不能约去系数 2，因为 Ba2+ 与 SO4^2- 系数为 1，已是最简整数比。',
    },
  },
];

export function EquationBuilderPage({ embedded = false }: { embedded?: boolean } = {}) {
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [splitChoices, setSplitChoices] = useState<Record<string, boolean>>({});
  const [splitFeedback, setSplitFeedback] = useState<string | null>(null);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [deleteFeedback, setDeleteFeedback] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const challenge = CHALLENGES[challengeIndex];

  const switchChallenge = (index: number) => {
    setChallengeIndex(index);
    setStep(1);
    setSplitChoices({});
    setSplitFeedback(null);
    setRemovedIds([]);
    setDeleteFeedback(null);
  };

  const handleVerifySplit = () => {
    const unanswered = challenge.species.filter((s) => splitChoices[s.formula] === undefined);
    if (unanswered.length > 0) {
      setSplitFeedback(`请先完成全部 ${challenge.species.length} 种物质的拆写判断。`);
      return;
    }
    const wrong = challenge.species.filter((s) => splitChoices[s.formula] !== s.shouldSplit);
    if (wrong.length > 0) {
      setSplitFeedback(
        `拆写有误：${wrong.map((w) => `${w.formula}（${w.reason}）`).join('；')}。请修正后再次核对。`,
      );
      return;
    }
    setSplitFeedback(null);
    setStep(3);
  };

  const toggleToken = (tokenId: string) => {
    setRemovedIds((prev) =>
      prev.includes(tokenId) ? prev.filter((id) => id !== tokenId) : [...prev, tokenId],
    );
  };

  const handleVerifyDelete = () => {
    const expectedIds = challenge.tokens
      .filter((t) => t.isSpectator)
      .map((t) => t.id)
      .sort();
    const actualIds = [...removedIds].sort();
    const isExact =
      expectedIds.length === actualIds.length &&
      expectedIds.every((val, idx) => val === actualIds[idx]);

    if (!isExact) {
      if (expectedIds.length === 0) {
        setDeleteFeedback(
          '注意：该反应中所有离子都参与生成沉淀或水，没有旁观离子！请取消所有勾选后再核对。',
        );
      } else {
        setDeleteFeedback(
          '删去旁观离子不准确：请只勾选在完整离子方程式左右两侧形式与计量数完全相同的离子。',
        );
      }
      return;
    }

    setDeleteFeedback(null);
    setStep(4);
    if (!completedIds.includes(challenge.id)) {
      setCompletedIds((prev) => [...prev, challenge.id]);
    }
  };

  return (
    <article className={styles.page} aria-labelledby={embedded ? undefined : 'page-title'}>
      {!embedded && (
        <header className={styles.header}>
          <p className={styles.eyebrow}>专项实操 · 离子方程式书写四步法</p>
          <h2 id="page-title" className={styles.title}>
            离子方程式构建器
          </h2>
          <p className={styles.lead}>
            按照教材“写 → 拆 → 删 →
            查”四步法亲手构建离子方程式，重点训练易错物质（难溶物、弱酸、水、气体）的拆写与旁观离子删去规则。本轮已完成{' '}
            <strong>
              {completedIds.length} / {CHALLENGES.length}
            </strong>{' '}
            题。
          </p>
        </header>
      )}

      <section className={styles.card} aria-labelledby="challenge-select-title">
        <h3 id="challenge-select-title" className={styles.cardTitle}>
          选择构建题
        </h3>
        <div className={styles.chipRow}>
          {CHALLENGES.map((item, idx) => {
            const active = idx === challengeIndex;
            const done = completedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                aria-pressed={active}
                onClick={() => switchChallenge(idx)}
              >
                {done ? '✓ ' : ''}
                {item.title}（{item.difficultyLabel}）
              </button>
            );
          })}
        </div>

        <div className={labStyles.stepper} aria-label="四步构建进度">
          {(
            ['1. 写化学方程式', '2. 拆易溶强电解质', '3. 删旁观离子', '4. 查守恒与比例'] as const
          ).map((label, idx) => {
            const stepNum = (idx + 1) as 1 | 2 | 3 | 4;
            const cls =
              step > stepNum
                ? `${labStyles.stepBox} ${labStyles.stepBoxDone}`
                : step === stepNum
                  ? `${labStyles.stepBox} ${labStyles.stepBoxActive}`
                  : labStyles.stepBox;
            return (
              <div key={label} className={cls}>
                {label}
              </div>
            );
          })}
        </div>
      </section>

      {step === 1 && (
        <section className={styles.card} aria-labelledby="step1-title">
          <h3 id="step1-title" className={styles.cardTitle}>
            第 1 步（写）：确认配平的化学方程式
          </h3>
          <div className={labStyles.formulaBanner}>
            <ChemText text={challenge.chemicalEquation} />
          </div>
          <p className={styles.cardText}>
            请确认反应物、生成物化学式以及沉淀（↓）、气体（↑）符号与配平系数无误，然后进入拆写步骤。
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.primaryBtn} onClick={() => setStep(2)}>
              确认无误，进入第 2 步（拆）
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className={styles.card} aria-labelledby="step2-title">
          <h3 id="step2-title" className={styles.cardTitle}>
            第 2 步（拆）：判断哪些物质应拆写成离子
          </h3>
          <p className={styles.cardText}>
            规则：易溶于水的强酸、强碱和绝大多数可溶性盐拆成离子；难溶物、弱酸/弱碱、气体、水、单质与氧化物保留化学式。
          </p>
          {challenge.species.map((item) => {
            const val = splitChoices[item.formula];
            return (
              <div key={item.formula} className={labStyles.splitRow}>
                <div>
                  <span className={labStyles.speciesFormula}>
                    <ChemText text={item.formula} />
                  </span>
                </div>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={val === true ? styles.primaryBtn : styles.secondaryBtn}
                    aria-pressed={val === true}
                    onClick={() => setSplitChoices((prev) => ({ ...prev, [item.formula]: true }))}
                  >
                    拆成离子
                  </button>
                  <button
                    type="button"
                    className={val === false ? styles.primaryBtn : styles.secondaryBtn}
                    aria-pressed={val === false}
                    onClick={() => setSplitChoices((prev) => ({ ...prev, [item.formula]: false }))}
                  >
                    保留化学式
                  </button>
                </div>
              </div>
            );
          })}

          {splitFeedback && (
            <div className={styles.explanationBox} role="alert">
              {splitFeedback}
            </div>
          )}

          <div className={styles.actions}>
            <button type="button" className={styles.primaryBtn} onClick={handleVerifySplit}>
              核对拆写并进入第 3 步（删）
            </button>
            <button type="button" className={styles.secondaryBtn} onClick={() => setStep(1)}>
              返回第 1 步
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className={styles.card} aria-labelledby="step3-title">
          <h3 id="step3-title" className={styles.cardTitle}>
            第 3 步（删）：勾选并删去两侧相同的旁观离子
          </h3>
          <div className={labStyles.formulaBanner}>
            <ChemText text={challenge.completeIonicEquation} />
          </div>
          <p className={styles.cardText}>
            点击下方应被删去的旁观离子（如果不存在旁观离子，请保持全部不选直接核对）：
          </p>
          <div className={labStyles.tokenRow}>
            {challenge.tokens.map((token) => {
              const selected = removedIds.includes(token.id);
              return (
                <button
                  key={token.id}
                  type="button"
                  className={`${labStyles.ionToken} ${selected ? labStyles.ionTokenSelected : ''}`}
                  aria-pressed={selected}
                  onClick={() => toggleToken(token.id)}
                >
                  <ChemText text={token.label} />
                </button>
              );
            })}
          </div>

          {deleteFeedback && (
            <div className={styles.explanationBox} role="alert">
              {deleteFeedback}
            </div>
          )}

          <div className={styles.actions}>
            <button type="button" className={styles.primaryBtn} onClick={handleVerifyDelete}>
              核对删去并进入第 4 步（查）
            </button>
            <button type="button" className={styles.secondaryBtn} onClick={() => setStep(2)}>
              返回第 2 步
            </button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className={styles.cardSoft} aria-labelledby="step4-title">
          <h3 id="step4-title" className={styles.cardTitle}>
            第 4 步（查）：构建完成，核对守恒与最简整数比
          </h3>
          <div className={labStyles.formulaBanner}>
            <ChemText text={challenge.netIonicEquation} />
          </div>
          <div className={labStyles.checkGrid}>
            <div className={styles.card}>
              <h4 className={styles.cardTitle}>原子守恒</h4>
              <p className={styles.cardText}>{challenge.checkNotes.atoms}</p>
            </div>
            <div className={styles.card}>
              <h4 className={styles.cardTitle}>电荷守恒</h4>
              <p className={styles.cardText}>{challenge.checkNotes.charge}</p>
            </div>
            <div className={styles.card}>
              <h4 className={styles.cardTitle}>最简整数比</h4>
              <p className={styles.cardText}>{challenge.checkNotes.ratio}</p>
            </div>
          </div>
          <div className={styles.actions}>
            {challengeIndex + 1 < CHALLENGES.length && (
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => switchChallenge(challengeIndex + 1)}
              >
                挑战下一题：{CHALLENGES[challengeIndex + 1].title}
              </button>
            )}
            <Link to="/assessment/final" className={styles.secondaryBtn}>
              去做章节综合测试
            </Link>
            <Link to="/learn/k6" className={styles.secondaryBtn}>
              复习 K6 书写步骤
            </Link>
          </div>
        </section>
      )}
    </article>
  );
}
