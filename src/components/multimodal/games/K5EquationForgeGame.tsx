import { useState } from 'react';
import styles from './games.module.css';

interface SplitItem {
  readonly id: string;
  readonly formula: string;
  readonly canSplit: boolean;
  readonly splitForm?: string;
  readonly lockReason?: string;
}

interface ForgeLevel {
  readonly id: string;
  readonly title: string;
  readonly chemicalEq: string;
  readonly splitItems: readonly SplitItem[];
  readonly leftSpectators: readonly string[];
  readonly rightSpectators: readonly string[];
  readonly netLeftSpecies: readonly { label: string; charge: number; targetCoeff: number }[];
  readonly netRightSpecies: readonly { label: string; charge: number; targetCoeff: number }[];
  readonly finalNetEq: string;
}

const LEVELS: readonly ForgeLevel[] = [
  {
    id: 'F1',
    title: '锻造单 1 · 大理石与稀盐酸反应',
    chemicalEq: 'CaCO₃ + 2HCl === CaCl₂ + H₂O + CO₂↑',
    splitItems: [
      {
        id: 'caco3',
        formula: 'CaCO₃(s)',
        canSplit: false,
        lockReason: '金锁反弹！CaCO₃ 是难溶固体，必须保留化学式，不能拆！',
      },
      { id: 'hcl', formula: '2HCl(aq)', canSplit: true, splitForm: '2H⁺ + 2Cl⁻' },
      { id: 'cacl2', formula: 'CaCl₂(aq)', canSplit: true, splitForm: 'Ca²⁺ + 2Cl⁻' },
      {
        id: 'h2o',
        formula: 'H₂O(l)',
        canSplit: false,
        lockReason: '金锁反弹！H₂O 是弱电解质（难电离），不能拆！',
      },
      {
        id: 'co2',
        formula: 'CO₂↑',
        canSplit: false,
        lockReason: '金锁反弹！CO₂ 是气体氧化物，不能拆！',
      },
    ],
    leftSpectators: ['2Cl⁻'],
    rightSpectators: ['2Cl⁻'],
    netLeftSpecies: [
      { label: 'CaCO₃', charge: 0, targetCoeff: 1 },
      { label: 'H⁺', charge: 1, targetCoeff: 2 },
    ],
    netRightSpecies: [
      { label: 'Ca²⁺', charge: 2, targetCoeff: 1 },
      { label: 'H₂O + CO₂↑', charge: 0, targetCoeff: 1 },
    ],
    finalNetEq: 'CaCO₃ + 2H⁺ === Ca²⁺ + H₂O + CO₂↑',
  },
  {
    id: 'F2',
    title: '锻造单 2 · 硫酸铜溶液与氢氧化钠溶液',
    chemicalEq: 'CuSO₄ + 2NaOH === Cu(OH)₂↓ + Na₂SO₄',
    splitItems: [
      { id: 'cuso4', formula: 'CuSO₄(aq)', canSplit: true, splitForm: 'Cu²⁺ + SO₄²⁻' },
      { id: 'naoh', formula: '2NaOH(aq)', canSplit: true, splitForm: '2Na⁺ + 2OH⁻' },
      {
        id: 'cuoh2',
        formula: 'Cu(OH)₂↓',
        canSplit: false,
        lockReason: '金锁反弹！Cu(OH)₂ 是难溶蓝色沉淀，严禁拆成离子！',
      },
      { id: 'na2so4', formula: 'Na₂SO₄(aq)', canSplit: true, splitForm: '2Na⁺ + SO₄²⁻' },
    ],
    leftSpectators: ['2Na⁺', 'SO₄²⁻'],
    rightSpectators: ['2Na⁺', 'SO₄²⁻'],
    netLeftSpecies: [
      { label: 'Cu²⁺', charge: 2, targetCoeff: 1 },
      { label: 'OH⁻', charge: -1, targetCoeff: 2 },
    ],
    netRightSpecies: [{ label: 'Cu(OH)₂↓', charge: 0, targetCoeff: 1 }],
    finalNetEq: 'Cu²⁺ + 2OH⁻ === Cu(OH)₂↓',
  },
];

export interface K5EquationForgeGameProps {
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

export function K5EquationForgeGame({
  completed = false,
  onMarkCompleted,
}: K5EquationForgeGameProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [stage, setStage] = useState<'SPLIT' | 'DELETE' | 'BALANCE' | 'DONE'>('SPLIT');
  const [splitIds, setSplitIds] = useState<string[]>([]);
  const [deletedSpecs, setDeletedSpecs] = useState<string[]>([]);
  const [leftCoeffs, setLeftCoeffs] = useState<number[]>([1, 1]);
  const [rightCoeffs, setRightCoeffs] = useState<number[]>([1, 1]);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '阶段 ① 剪刀拆解：只点击【易溶强电解质】将它们拆成离子，千万别碰难溶物、水或气体！',
  });

  const level = LEVELS[levelIdx];
  const requiredSplitIds = level.splitItems.filter((item) => item.canSplit).map((item) => item.id);

  const handleClickSplit = (item: SplitItem) => {
    if (stage !== 'SPLIT') return;
    if (!item.canSplit) {
      setFeedback({
        kind: 'error',
        text: item.lockReason ?? '该物质不能拆成离子！',
      });
      return;
    }
    if (splitIds.includes(item.id)) return;
    const next = [...splitIds, item.id];
    setSplitIds(next);
    setScore((s) => s + 30);
    if (requiredSplitIds.every((id) => next.includes(id))) {
      setStage('DELETE');
      setFeedback({
        kind: 'success',
        text: '拆解完成！进入阶段 ② 激光删旁观：点击左右两侧完全相同的旁观离子将其配对消除。',
      });
    } else {
      setFeedback({
        kind: 'success',
        text: `成功拆解 ${item.formula} → ${item.splitForm}，还有易溶强电解质等待拆解！`,
      });
    }
  };

  const handleDeleteSpectator = (spec: string) => {
    if (stage !== 'DELETE' || deletedSpecs.includes(spec)) return;
    const next = [...deletedSpecs, spec];
    setDeletedSpecs(next);
    setScore((s) => s + 40);
    if (next.length >= level.leftSpectators.length) {
      setStage('BALANCE');
      setLeftCoeffs(level.netLeftSpecies.map(() => 1));
      setRightCoeffs(level.netRightSpecies.map(() => 1));
      setFeedback({
        kind: 'success',
        text: '旁观离子已全部激光消除！进入阶段 ③ 物理电荷天平：调节系数让左右电荷天平完全水平！',
      });
    } else {
      setFeedback({
        kind: 'success',
        text: `已对消双边旁观离子 ${spec}，继续消除剩余旁观离子！`,
      });
    }
  };

  const leftCharge = level.netLeftSpecies.reduce(
    (sum, sp, idx) => sum + sp.charge * (leftCoeffs[idx] ?? 1),
    0,
  );
  const rightCharge = level.netRightSpecies.reduce(
    (sum, sp, idx) => sum + sp.charge * (rightCoeffs[idx] ?? 1),
    0,
  );
  const chargeDiff = leftCharge - rightCharge;
  const tiltDeg = Math.max(-12, Math.min(12, chargeDiff * -5));

  const handleVerifyScale = () => {
    const leftOk = level.netLeftSpecies.every((sp, i) => (leftCoeffs[i] ?? 1) === sp.targetCoeff);
    const rightOk = level.netRightSpecies.every(
      (sp, i) => (rightCoeffs[i] ?? 1) === sp.targetCoeff,
    );
    if (leftOk && rightOk && chargeDiff === 0) {
      setStage('DONE');
      setScore((s) => s + 100);
      setFeedback({
        kind: 'success',
        text: `天平锁定水平！原子与电荷双守恒，锻造成功：${level.finalNetEq}`,
      });
    } else {
      setFeedback({
        kind: 'error',
        text: `天平尚未完全达标（左电荷 ${leftCharge >= 0 ? `+${leftCharge}` : leftCharge}，右电荷 ${rightCharge >= 0 ? `+${rightCharge}` : rightCharge}），请微调系数满足原子与电荷双守恒！`,
      });
    }
  };

  const handleNext = () => {
    if (levelIdx + 1 >= LEVELS.length) {
      setFinished(true);
      onMarkCompleted?.('RES-GAME-K5');
      return;
    }
    setLevelIdx((i) => i + 1);
    setStage('SPLIT');
    setSplitIds([]);
    setDeletedSpecs([]);
    setFeedback({
      kind: 'info',
      text: '新锻造单已就绪！请先用分子剪刀只拆开易溶强电解质。',
    });
  };

  const handleRestart = () => {
    setLevelIdx(0);
    setStage('SPLIT');
    setSplitIds([]);
    setDeletedSpecs([]);
    setScore(0);
    setFinished(false);
    setFeedback({
      kind: 'info',
      text: '锻造台已重置，请重新开始四步锻造！',
    });
  };

  return (
    <section className={styles.shell} aria-label="K5 方程式锻造天平小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K5 专属三段操控游戏 · 剪刀拆解 × 激光删旁观 × 电荷天平</p>
          <h3 className={styles.title}>互动小游戏 · 方程式锻造天平</h3>
          <p className={styles.subtitle}>
            亲手完成“拆（剪开强电解质）→ 删（激光对消旁观离子）→ 查（物理天平调平电荷）”全流程。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            锻造单 {levelIdx + 1} / {LEVELS.length}
          </span>
          <span className={`${styles.hudPill} ${styles.hudPillWarn}`}>得分 {score}</span>
          {completed && (
            <span className={`${styles.hudPill} ${styles.hudPillSuccess}`}>已通关</span>
          )}
        </div>
      </div>

      {finished ? (
        <div className={styles.completeBox}>
          <h4 className={styles.completeTitle}>方程式锻造大师通关！总分 {score}</h4>
          <p className={styles.completeText}>
            你已熟练通过“剪拆—删消—天平核查”三步亲手锻造出规范的净离子方程式。
          </p>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={handleRestart}
          >
            再锻造一轮
          </button>
        </div>
      ) : (
        <div className={styles.stageFull}>
          <div className={styles.missionBanner}>
            <div>
              <p className={styles.missionTitle}>
                {level.title}：{level.chemicalEq}
              </p>
              <p className={styles.missionHint}>
                当前工序：
                {stage === 'SPLIT'
                  ? '① 剪刀拆解（仅拆易溶强电解质）'
                  : stage === 'DELETE'
                    ? '② 激光消除双边旁观离子'
                    : stage === 'BALANCE'
                      ? '③ 调节系数使电荷天平水平'
                      : '④ 锻造完成'}
              </p>
            </div>
          </div>

          {stage === 'SPLIT' && (
            <div className={styles.stageCard}>
              <p className={styles.sectionLabel}>点击下方物质卡片尝试“✂ 剪开拆成离子”：</p>
              <div className={styles.bondRow}>
                {level.splitItems.map((item) => {
                  const isSplit = splitIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.speciesChip} ${isSplit ? styles.speciesChipSplit : ''}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleClickSplit(item)}
                    >
                      {isSplit ? `${item.splitForm} ✓` : `✂ ${item.formula}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {stage === 'DELETE' && (
            <div className={styles.stageCard}>
              <p className={styles.sectionLabel}>点击双边完全相同的旁观离子发射配对消除激光：</p>
              <div className={styles.bondRow}>
                {level.leftSpectators.map((spec) => {
                  const gone = deletedSpecs.includes(spec);
                  return (
                    <button
                      key={spec}
                      type="button"
                      className={`${styles.speciesChip} ${gone ? styles.speciesChipGone : ''}`}
                      style={{ cursor: gone ? 'default' : 'pointer' }}
                      disabled={gone}
                      onClick={() => handleDeleteSpectator(spec)}
                    >
                      {gone ? `已消除 ${spec}` : `⚡ 双边消除 ${spec}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(stage === 'BALANCE' || stage === 'DONE') && (
            <div className={styles.stageCard}>
              {/* 动态物理倾斜天平 SVG */}
              <svg
                viewBox="0 0 520 150"
                className={styles.svgStage}
                role="img"
                aria-label="电荷守恒物理天平"
              >
                <polygon
                  points="260,82 242,128 278,128"
                  fill="#334155"
                  stroke="#64748b"
                  strokeWidth="2"
                />
                <g transform={`translate(260, 82) rotate(${tiltDeg})`}>
                  <line
                    x1="-175"
                    y1="0"
                    x2="175"
                    y2="0"
                    stroke={chargeDiff === 0 ? '#10b981' : '#f59e0b'}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <rect
                    x="-185"
                    y="-44"
                    width="130"
                    height="36"
                    rx="8"
                    fill="#1e293b"
                    stroke="#38bdf8"
                  />
                  <text
                    x="-120"
                    y="-21"
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="13"
                    fontWeight="800"
                  >
                    左总电荷：{leftCharge >= 0 ? `+${leftCharge}` : leftCharge}
                  </text>
                  <rect
                    x="55"
                    y="-44"
                    width="130"
                    height="36"
                    rx="8"
                    fill="#1e293b"
                    stroke="#38bdf8"
                  />
                  <text
                    x="120"
                    y="-21"
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="13"
                    fontWeight="800"
                  >
                    右总电荷：{rightCharge >= 0 ? `+${rightCharge}` : rightCharge}
                  </text>
                </g>
                <text
                  x="260"
                  y="144"
                  textAnchor="middle"
                  fill={chargeDiff === 0 ? '#34d399' : '#fcd34d'}
                  fontSize="12"
                  fontWeight="800"
                >
                  {chargeDiff === 0 ? '天平已水平：电荷守恒达成 ✓' : '天平倾斜：请调节下方离子系数'}
                </text>
              </svg>

              <div className={styles.counterRow} style={{ marginTop: 12 }}>
                {level.netLeftSpecies.map((sp, idx) => (
                  <div key={sp.label} className={styles.counterCard}>
                    <span style={{ fontWeight: 800 }}>左 · {sp.label}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        className={styles.stepperBtn}
                        aria-label={`减少左 ${sp.label}`}
                        disabled={stage === 'DONE'}
                        onClick={() =>
                          setLeftCoeffs((arr) =>
                            arr.map((v, i) => (i === idx ? Math.max(1, v - 1) : v)),
                          )
                        }
                      >
                        −
                      </button>
                      <span className={styles.counterValue}>{leftCoeffs[idx] ?? 1}</span>
                      <button
                        type="button"
                        className={styles.stepperBtn}
                        aria-label={`增加左 ${sp.label}`}
                        disabled={stage === 'DONE'}
                        onClick={() =>
                          setLeftCoeffs((arr) =>
                            arr.map((v, i) => (i === idx ? Math.min(4, v + 1) : v)),
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}

                {stage === 'BALANCE' && (
                  <div className={styles.counterCard} style={{ justifyContent: 'center' }}>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnSuccess}`}
                      onClick={handleVerifyScale}
                    >
                      锁定天平检验
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <div
            className={`${styles.feedback} ${
              feedback.kind === 'success'
                ? styles.feedbackSuccess
                : feedback.kind === 'error'
                  ? styles.feedbackError
                  : styles.feedbackInfo
            }`}
          >
            <span>{feedback.text}</span>
            {stage === 'DONE' && (
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={handleNext}
              >
                {levelIdx + 1 >= LEVELS.length ? '完成锻造挑战' : '下一张锻造单 →'}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
