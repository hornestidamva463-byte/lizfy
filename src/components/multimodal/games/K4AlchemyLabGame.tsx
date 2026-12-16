import { useState } from 'react';
import styles from './games.module.css';

type DrivingForce = 'PRECIPITATE_WHITE' | 'PRECIPITATE_BLUE' | 'GAS' | 'WATER' | 'NONE';

interface Reagent {
  readonly id: string;
  readonly formula: string;
  readonly name: string;
  readonly tint: string;
}

const REAGENTS: readonly Reagent[] = [
  { id: 'AgNO3', formula: 'AgNO₃', name: '硝酸银', tint: 'rgba(148,163,184,0.22)' },
  { id: 'NaCl', formula: 'NaCl', name: '氯化钠', tint: 'rgba(148,163,184,0.18)' },
  { id: 'Na2CO3', formula: 'Na₂CO₃', name: '碳酸钠', tint: 'rgba(148,163,184,0.18)' },
  { id: 'HCl', formula: '稀 HCl', name: '稀盐酸', tint: 'rgba(248,113,113,0.18)' },
  { id: 'NaOH', formula: 'NaOH', name: '氢氧化钠', tint: 'rgba(56,189,248,0.18)' },
  { id: 'CuSO4', formula: 'CuSO₄', name: '硫酸铜', tint: 'rgba(59,130,246,0.38)' },
];

interface MixOutcome {
  readonly force: DrivingForce;
  readonly title: string;
  readonly equation: string;
  readonly detail: string;
  readonly tempC: number;
  readonly liquidColor: string;
}

function evaluateMix(a: string, b: string): MixOutcome {
  const pair = [a, b].sort().join('+');
  switch (pair) {
    case 'AgNO3+NaCl':
    case 'AgNO3+HCl':
      return {
        force: 'PRECIPITATE_WHITE',
        title: '生成白色凝乳状沉淀 AgCl↓',
        equation: 'Ag⁺ + Cl⁻ === AgCl↓',
        detail: 'Ag⁺ 与 Cl⁻ 结合生成难溶于水和稀酸的白色 AgCl 沉淀，满足沉淀驱动条件！',
        tempC: 25.4,
        liquidColor: 'rgba(226, 232, 240, 0.32)',
      };
    case 'AgNO3+Na2CO3':
      return {
        force: 'PRECIPITATE_WHITE',
        title: '生成浅黄色/白色沉淀 Ag₂CO₃↓',
        equation: '2Ag⁺ + CO₃²⁻ === Ag₂CO₃↓',
        detail: 'Ag⁺ 与 CO₃²⁻ 结合生成难溶碳酸银沉淀。',
        tempC: 25.3,
        liquidColor: 'rgba(254, 243, 199, 0.3)',
      };
    case 'CuSO4+NaOH':
      return {
        force: 'PRECIPITATE_BLUE',
        title: '生成蓝色絮状沉淀 Cu(OH)₂↓',
        equation: 'Cu²⁺ + 2OH⁻ === Cu(OH)₂↓',
        detail: '蓝色溶液中的 Cu²⁺ 与 OH⁻ 迅速聚沉，生成典型的蓝色絮状 Cu(OH)₂ 沉淀！',
        tempC: 25.6,
        liquidColor: 'rgba(59, 130, 246, 0.36)',
      };
    case 'HCl+Na2CO3':
      return {
        force: 'GAS',
        title: '剧烈冒出无色气泡 CO₂↑',
        equation: 'CO₃²⁻ + 2H⁺ === H₂O + CO₂↑',
        detail: 'CO₃²⁻ 与过量 H⁺ 生成不稳定的 H₂CO₃ 并迅速分解，放出大量 CO₂ 气体！',
        tempC: 26.2,
        liquidColor: 'rgba(56, 189, 248, 0.22)',
      };
    case 'HCl+NaOH':
      return {
        force: 'WATER',
        title: '无明显沉淀与气泡，但溶液温度显著上升！',
        equation: 'H⁺ + OH⁻ === H₂O',
        detail: '酸碱中和生成难电离的弱电解质 H₂O 并放出中和热，温度计读数上升！',
        tempC: 31.8,
        liquidColor: 'rgba(251, 146, 60, 0.22)',
      };
    default:
      return {
        force: 'NONE',
        title: '溶液保持澄清透明，无复分解驱动力',
        equation: '无离子反应发生',
        detail: '混合后既无沉淀、又无气体、也无难电离的水生成，各离子自由共存，不发生复分解反应。',
        tempC: 25.0,
        liquidColor: 'rgba(100, 116, 139, 0.16)',
      };
  }
}

interface AlchemyOrder {
  readonly id: string;
  readonly goal: string;
  readonly targetForce: DrivingForce;
  readonly hint: string;
}

const ORDERS: readonly AlchemyOrder[] = [
  {
    id: 'L1',
    goal: '任务 1 · 合成【白色沉淀】（沉淀驱动）',
    targetForce: 'PRECIPITATE_WHITE',
    hint: '挑选含 Ag⁺ 与 Cl⁻（或 CO₃²⁻）的两瓶试剂倒入烧瓶混合。',
  },
  {
    id: 'L2',
    goal: '任务 2 · 合成【蓝色絮状沉淀】（特征沉淀驱动）',
    targetForce: 'PRECIPITATE_BLUE',
    hint: '将蓝色硫酸铜溶液与强碱溶液混合，观察烧瓶底部的蓝色絮状沉降。',
  },
  {
    id: 'L3',
    goal: '任务 3 · 合成【持续冒气泡的气体反应】（气体驱动）',
    targetForce: 'GAS',
    hint: '让碳酸根与强酸相遇，触发 CO₂ 气体逸出！',
  },
  {
    id: 'L4',
    goal: '任务 4 · 触发【无沉淀无气泡但放热的水生成反应】（难电离物质驱动）',
    targetForce: 'WATER',
    hint: '强酸 + 强碱发生中和反应生成 H₂O，紧盯右侧温度计读数变化！',
  },
];

export interface K4AlchemyLabGameProps {
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

export function K4AlchemyLabGame({ completed = false, onMarkCompleted }: K4AlchemyLabGameProps) {
  const [orderIdx, setOrderIdx] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<MixOutcome | null>(null);
  const [orderPassed, setOrderPassed] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const order = ORDERS[orderIdx];

  const handlePickReagent = (id: string) => {
    if (orderPassed) return;
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleMix = () => {
    if (selected.length !== 2) return;
    const result = evaluateMix(selected[0], selected[1]);
    setOutcome(result);
    if (result.force === order.targetForce) {
      setOrderPassed(true);
      setScore((s) => s + 100);
    }
  };

  const handleNext = () => {
    if (orderIdx + 1 >= ORDERS.length) {
      setFinished(true);
      onMarkCompleted?.('RES-GAME-K4');
      return;
    }
    setOrderIdx((i) => i + 1);
    setSelected([]);
    setOutcome(null);
    setOrderPassed(false);
  };

  const handleRestart = () => {
    setOrderIdx(0);
    setSelected([]);
    setOutcome(null);
    setOrderPassed(false);
    setScore(0);
    setFinished(false);
  };

  const tempHeight = outcome ? Math.min(120, Math.max(30, (outcome.tempC - 20) * 9)) : 45;

  return (
    <section className={styles.shell} aria-label="K4 三驱动炼金反应站小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K4 专属自由调配实验游戏 · 沉淀 / 气体 / 水三驱动</p>
          <h3 className={styles.title}>互动小游戏 · 三驱动炼金反应站</h3>
          <p className={styles.subtitle}>
            从试剂架自由任选两瓶试剂倒入反应烧瓶，实时观测沉淀、气泡与温度计读数，验证复分解发生条件。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            合成单 {orderIdx + 1} / {ORDERS.length}
          </span>
          <span className={`${styles.hudPill} ${styles.hudPillWarn}`}>得分 {score}</span>
          {completed && (
            <span className={`${styles.hudPill} ${styles.hudPillSuccess}`}>已通关</span>
          )}
        </div>
      </div>

      {finished ? (
        <div className={styles.completeBox}>
          <h4 className={styles.completeTitle}>三驱动炼金师通关！总分 {score}</h4>
          <p className={styles.completeText}>
            你已亲手调配并验证了沉淀、气体与难电离的水三大复分解离子反应驱动力！
          </p>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={handleRestart}
          >
            重新开启炼金站
          </button>
        </div>
      ) : (
        <>
          <div className={styles.missionBanner}>
            <div>
              <p className={styles.missionTitle}>{order.goal}</p>
              <p className={styles.missionHint}>提示：{order.hint}</p>
            </div>
            <span className={styles.hudPill}>已选试剂：{selected.length} / 2</span>
          </div>

          <div className={styles.stageGrid}>
            {/* 左侧：6 瓶试剂架 */}
            <div className={styles.panelCard}>
              <p className={styles.sectionLabel}>步骤 1 · 从试剂架任选 2 瓶试剂</p>
              <div className={styles.reagentGrid}>
                {REAGENTS.map((r) => {
                  const isPicked = selected.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      className={`${styles.reagentBottle} ${isPicked ? styles.reagentBottleSelected : ''}`}
                      onClick={() => handlePickReagent(r.id)}
                    >
                      <span className={styles.reagentFormula}>{r.formula}</span>
                      <span className={styles.reagentNote}>{r.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className={styles.btnRow} style={{ marginTop: 'auto' }}>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnPrimary}`}
                  disabled={selected.length !== 2 || orderPassed}
                  onClick={handleMix}
                >
                  倒入烧瓶混合反应
                </button>
                <button
                  type="button"
                  className={styles.btn}
                  onClick={() => {
                    setSelected([]);
                    setOutcome(null);
                  }}
                >
                  清空重配
                </button>
              </div>
            </div>

            {/* 右侧：实时可视化反应烧瓶 + 温度计 */}
            <div className={styles.stageCard}>
              <svg
                viewBox="0 0 360 220"
                className={styles.svgStage}
                role="img"
                aria-label="反应烧瓶实时现象图"
              >
                {/* 锥形烧瓶 */}
                <path
                  d="M 125 28 L 125 76 L 68 186 Q 62 198 76 198 L 224 198 Q 238 198 232 186 L 175 76 L 175 28"
                  fill={outcome ? outcome.liquidColor : 'rgba(30, 41, 59, 0.35)'}
                  stroke="#94a3b8"
                  strokeWidth="3"
                />
                <line
                  x1="115"
                  y1="28"
                  x2="185"
                  y2="28"
                  stroke="#cbd5e1"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* 沉淀视觉 */}
                {outcome?.force === 'PRECIPITATE_WHITE' && (
                  <g>
                    <ellipse cx="150" cy="186" rx="64" ry="9" fill="#f8fafc" opacity="0.92" />
                    <circle cx="122" cy="176" r="5" fill="#e2e8f0" />
                    <circle cx="152" cy="172" r="6" fill="#f8fafc" />
                    <circle cx="180" cy="177" r="5" fill="#e2e8f0" />
                  </g>
                )}
                {outcome?.force === 'PRECIPITATE_BLUE' && (
                  <g>
                    <ellipse cx="150" cy="186" rx="64" ry="10" fill="#3b82f6" opacity="0.9" />
                    <circle cx="125" cy="173" r="6" fill="#60a5fa" />
                    <circle cx="155" cy="168" r="7" fill="#3b82f6" />
                    <circle cx="178" cy="175" r="5" fill="#93c5fd" />
                  </g>
                )}

                {/* 气泡视觉 */}
                {outcome?.force === 'GAS' && (
                  <g>
                    {[
                      [132, 155, 7],
                      [156, 132, 9],
                      [145, 102, 8],
                      [162, 74, 7],
                      [146, 46, 6],
                    ].map(([cx, cy, r], idx) => (
                      <circle
                        key={idx}
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="rgba(186, 230, 253, 0.35)"
                        stroke="#7dd3fc"
                        strokeWidth="2"
                      />
                    ))}
                  </g>
                )}

                {/* 放热波纹 */}
                {outcome?.force === 'WATER' && (
                  <g>
                    <path
                      d="M 110 135 Q 150 120 190 135"
                      fill="none"
                      stroke="#fb923c"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M 118 112 Q 150 98 182 112"
                      fill="none"
                      stroke="#fdba74"
                      strokeWidth="2"
                    />
                    <text
                      x="150"
                      y="160"
                      textAnchor="middle"
                      fill="#fed7aa"
                      fontSize="12"
                      fontWeight="800"
                    >
                      中和放热 → 生成 H₂O
                    </text>
                  </g>
                )}

                {/* 温度计 */}
                <rect
                  x="288"
                  y="42"
                  width="16"
                  height="130"
                  rx="8"
                  fill="#1e293b"
                  stroke="#64748b"
                  strokeWidth="2"
                />
                <circle cx="296" cy="180" r="14" fill="#ef4444" stroke="#fca5a5" strokeWidth="2" />
                <rect
                  x="292"
                  y={172 - tempHeight}
                  width="8"
                  height={tempHeight}
                  rx="4"
                  fill={outcome?.force === 'WATER' ? '#f97316' : '#ef4444'}
                />
                <text
                  x="296"
                  y="30"
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="12"
                  fontWeight="800"
                >
                  {outcome ? `${outcome.tempC.toFixed(1)} °C` : '25.0 °C'}
                </text>
              </svg>
            </div>
          </div>

          {outcome && (
            <div
              className={`${styles.feedback} ${
                orderPassed
                  ? styles.feedbackSuccess
                  : outcome.force === 'NONE'
                    ? styles.feedbackError
                    : styles.feedbackInfo
              }`}
            >
              <div>
                <strong>
                  {orderPassed ? '合成达标！' : '实测结果：'}
                  {outcome.title}（{outcome.equation}）
                </strong>
                <div style={{ marginTop: 4 }}>{outcome.detail}</div>
              </div>
              {orderPassed && (
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnPrimary}`}
                  onClick={handleNext}
                >
                  {orderIdx + 1 >= ORDERS.length ? '完成炼金挑战' : '下一张合成单 →'}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
