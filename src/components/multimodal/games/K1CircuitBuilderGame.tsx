import { useState } from 'react';
import styles from './games.module.css';

type PhysicalState = 'SOLID' | 'AQUEOUS' | 'MOLTEN';
type Verdict = 'ELECTROLYTE' | 'NON_ELECTROLYTE' | 'NEITHER';

interface CircuitMission {
  readonly id: string;
  readonly sampleName: string;
  readonly formula: string;
  readonly goalText: string;
  readonly allowedStates: readonly PhysicalState[];
  readonly conductsIn: readonly PhysicalState[];
  readonly carrierType: 'IONS' | 'ELECTRONS' | 'MOLECULES';
  readonly verdict: Verdict;
  readonly stateHint: Record<PhysicalState, string>;
  readonly conclusion: string;
}

const STATE_LABELS: Record<PhysicalState, string> = {
  SOLID: '固态 / 纯态',
  AQUEOUS: '加入纯水溶解',
  MOLTEN: '高温熔融',
};

const MISSIONS: readonly CircuitMission[] = [
  {
    id: 'M1',
    sampleName: '氯化钠晶体',
    formula: 'NaCl',
    goalText: '先用开关测试固态 NaCl，再改变状态让灯泡亮起，最后锁定它的物质类别。',
    allowedStates: ['SOLID', 'AQUEOUS', 'MOLTEN'],
    conductsIn: ['AQUEOUS', 'MOLTEN'],
    carrierType: 'IONS',
    verdict: 'ELECTROLYTE',
    stateHint: {
      SOLID: '固态晶格中 Na⁺ 和 Cl⁻ 被紧紧束缚，不能自由移动，灯泡不亮！',
      AQUEOUS: '水分子拆开晶格释放出自由移动的 Na⁺ 和 Cl⁻，电流表偏转，灯泡明亮！',
      MOLTEN: '高温破坏离子键，熔融态出现自由移动的 Na⁺ 和 Cl⁻，灯泡明亮！',
    },
    conclusion: 'NaCl 属于化合物，在水溶液或熔融状态下能自身电离出自由移动的离子，因此是电解质。',
  },
  {
    id: 'M2',
    sampleName: '蔗糖晶体',
    formula: 'C₁₂H₂₂O₁₁',
    goalText: '动手加水溶解并闭合开关，观察电流表与烧杯微粒，验证非电解质本质。',
    allowedStates: ['SOLID', 'AQUEOUS', 'MOLTEN'],
    conductsIn: [],
    carrierType: 'MOLECULES',
    verdict: 'NON_ELECTROLYTE',
    stateHint: {
      SOLID: '固态蔗糖由中性分子构成，无自由离子，灯泡熄灭。',
      AQUEOUS: '蔗糖虽能溶于水，但在水中只以完整分子分散，没有自由离子，灯泡依然熄灭！',
      MOLTEN: '熔融蔗糖仍由中性分子组成，不导电，灯泡熄灭。',
    },
    conclusion: '蔗糖是化合物，在水溶液和熔融状态下均不能自身电离导电，因此是非电解质。',
  },
  {
    id: 'M3',
    sampleName: '金属铜丝',
    formula: 'Cu',
    goalText: '闭合开关观察铜丝导电现象与内部载流子，小心“能导电=电解质”陷阱！',
    allowedStates: ['SOLID'],
    conductsIn: ['SOLID'],
    carrierType: 'ELECTRONS',
    verdict: 'NEITHER',
    stateHint: {
      SOLID: '铜丝内有大量自由电子定向移动，灯泡极亮！但它属于金属单质，不是化合物。',
      AQUEOUS: '铜不溶于水。',
      MOLTEN: '熔融铜仍依靠自由电子导电。',
    },
    conclusion: '金属铜虽能导电，但它是单质而非化合物，既不是电解质，也不是非电解质！',
  },
  {
    id: 'M4',
    sampleName: '氯化氢（纯液态 / 溶于水）',
    formula: 'HCl',
    goalText: '先测纯态液态 HCl，再加水制成盐酸，观察共价化合物的电离条件。',
    allowedStates: ['SOLID', 'AQUEOUS'],
    conductsIn: ['AQUEOUS'],
    carrierType: 'IONS',
    verdict: 'ELECTROLYTE',
    stateHint: {
      SOLID: '纯液态 HCl 只存在共价分子，没有自由移动的离子，灯泡不亮！',
      AQUEOUS: 'HCl 溶于水后在水分子作用下完全电离出 H⁺ 和 Cl⁻，电流飙升、灯泡亮起！',
      MOLTEN: '共价分子熔融态不电离。',
    },
    conclusion: '只要在水溶液“或”熔融状态下能自身电离的化合物就是电解质，HCl 属于强电解质。',
  },
];

export interface K1CircuitBuilderGameProps {
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

export function K1CircuitBuilderGame({
  completed = false,
  onMarkCompleted,
}: K1CircuitBuilderGameProps) {
  const [missionIdx, setMissionIdx] = useState(0);
  const [physState, setPhysState] = useState<PhysicalState>('SOLID');
  const [switchClosed, setSwitchClosed] = useState(false);
  const [testedLitOrObserved, setTestedLitOrObserved] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '先调节右侧“物质状态”并点击「闭合开关」实测电路，再在下方锁定分类结果。',
  });
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);

  const mission = MISSIONS[missionIdx];
  const isConducting = switchClosed && mission.conductsIn.includes(physState);

  const handleStateChange = (next: PhysicalState) => {
    setPhysState(next);
    if (switchClosed) {
      setTestedLitOrObserved(true);
      setFeedback({
        kind: 'info',
        text: `已切换至「${STATE_LABELS[next]}」：${mission.stateHint[next]}`,
      });
    }
  };

  const handleToggleSwitch = () => {
    const nextClosed = !switchClosed;
    setSwitchClosed(nextClosed);
    if (nextClosed) {
      setTestedLitOrObserved(true);
      setFeedback({
        kind: 'info',
        text: `开关已闭合：${mission.stateHint[physState]}`,
      });
    } else {
      setFeedback({
        kind: 'info',
        text: '开关已断开，电路无电流。',
      });
    }
  };

  const handleVerdict = (choice: Verdict) => {
    if (locked) return;
    if (!testedLitOrObserved) {
      setFeedback({
        kind: 'error',
        text: '请先闭合开关实测电路现象，再根据实验证据下结论！',
      });
      return;
    }
    if (choice === mission.verdict) {
      setScore((s) => s + 100);
      setStreak((st) => st + 1);
      setLocked(true);
      setFeedback({
        kind: 'success',
        text: `实验判定正确！${mission.conclusion}`,
      });
    } else {
      setStreak(0);
      setFeedback({
        kind: 'error',
        text: `再结合实验现象想想：${mission.stateHint[physState]}（提示：电解质/非电解质前提必须是“化合物”！）`,
      });
    }
  };

  const handleNext = () => {
    if (missionIdx + 1 >= MISSIONS.length) {
      setFinished(true);
      onMarkCompleted?.('RES-GAME-K1');
      return;
    }
    setMissionIdx((i) => i + 1);
    setPhysState('SOLID');
    setSwitchClosed(false);
    setTestedLitOrObserved(false);
    setLocked(false);
    setFeedback({
      kind: 'info',
      text: '新样品已装入烧杯，请动手切换状态并闭合开关进行实测。',
    });
  };

  const handleRestart = () => {
    setMissionIdx(0);
    setPhysState('SOLID');
    setSwitchClosed(false);
    setTestedLitOrObserved(false);
    setScore(0);
    setStreak(0);
    setLocked(false);
    setFinished(false);
    setFeedback({
      kind: 'info',
      text: '已重置电路实验台，请重新开始闯关！',
    });
  };

  // Ammeter needle angle (-55 deg = 0A, +50 deg = strong current)
  const needleAngle = isConducting ? (mission.carrierType === 'ELECTRONS' ? 52 : 38) : -55;

  return (
    <section className={styles.shell} aria-label="K1 导电电路点亮师小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K1 专属互动实验游戏 · 非刷题模式</p>
          <h3 className={styles.title}>互动小游戏 · 导电电路点亮师</h3>
          <p className={styles.subtitle}>
            动手切换样品物理状态并闭合闸刀开关，用实时电流表、灯泡与微观粒子迁移证据判定电解质。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            关卡 {missionIdx + 1} / {MISSIONS.length}
          </span>
          <span className={`${styles.hudPill} ${styles.hudPillWarn}`}>得分 {score}</span>
          <span className={styles.hudPill}>连击 ×{streak}</span>
          {completed && (
            <span className={`${styles.hudPill} ${styles.hudPillSuccess}`}>已通关</span>
          )}
        </div>
      </div>

      {finished ? (
        <div className={styles.completeBox}>
          <h4 className={styles.completeTitle}>电路点亮师通关！总分 {score}</h4>
          <p className={styles.completeText}>
            你已亲手实测离子化合物、共价化合物、非电解质与金属单质的导电机制，彻底掌握电解质判定本质。
          </p>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={handleRestart}
          >
            重新挑战实验台
          </button>
        </div>
      ) : (
        <>
          <div className={styles.missionBanner}>
            <div>
              <p className={styles.missionTitle}>
                当前样品：{mission.sampleName}（{mission.formula}）
              </p>
              <p className={styles.missionHint}>实验任务：{mission.goalText}</p>
            </div>
            <span className={styles.hudPill}>灯泡状态：{isConducting ? '明亮发光' : '熄灭'}</span>
          </div>

          <div className={styles.stageGrid}>
            {/* 左侧：实时 SVG 交互电路与微观烧杯 */}
            <div className={styles.stageCard}>
              <svg
                viewBox="0 0 540 270"
                className={styles.svgStage}
                role="img"
                aria-label={`${mission.sampleName} 实时导电实验电路图`}
              >
                {/* 背景网格 */}
                <defs>
                  <radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fde047" stopOpacity="0.95" />
                    <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* 导线回路 */}
                <path
                  d="M 70 155 L 70 50 L 185 50 M 245 50 L 350 50 M 410 50 L 470 50 L 470 155"
                  fill="none"
                  stroke={isConducting ? '#38bdf8' : '#475569'}
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* 电池电源 (左侧) */}
                <rect
                  x="44"
                  y="102"
                  width="52"
                  height="30"
                  rx="6"
                  fill="#1e293b"
                  stroke="#64748b"
                />
                <text
                  x="70"
                  y="121"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="11"
                  fontWeight="700"
                >
                  6V 电源
                </text>

                {/* 闸刀开关 */}
                <circle cx="185" cy="50" r="5" fill="#94a3b8" />
                <circle cx="245" cy="50" r="5" fill="#94a3b8" />
                <line
                  x1="185"
                  y1="50"
                  x2={switchClosed ? 245 : 236}
                  y2={switchClosed ? 50 : 24}
                  stroke={switchClosed ? '#22c55e' : '#f59e0b'}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <text x="215" y="72" textAnchor="middle" fill="#cbd5e1" fontSize="11">
                  {switchClosed ? '开关：闭合' : '开关：断开'}
                </text>

                {/* 灯泡 */}
                {isConducting && <circle cx="380" cy="50" r="40" fill="url(#bulbGlow)" />}
                <circle
                  cx="380"
                  cy="50"
                  r="20"
                  fill={isConducting ? '#fef08a' : '#1e293b'}
                  stroke={isConducting ? '#facc15' : '#64748b'}
                  strokeWidth="2.5"
                />
                <path
                  d="M 372 56 Q 380 38 388 56"
                  fill="none"
                  stroke={isConducting ? '#b45309' : '#64748b'}
                  strokeWidth="2.5"
                />

                {/* 电流表 (右上角) */}
                <g transform="translate(468, 98)">
                  <circle cx="0" cy="0" r="28" fill="#0f172a" stroke="#475569" strokeWidth="2" />
                  <path
                    d="M -18 4 A 18 18 0 0 1 18 4"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="3"
                  />
                  <g transform={`rotate(${needleAngle})`}>
                    <line x1="0" y1="4" x2="0" y2="-18" stroke="#f43f5e" strokeWidth="2.5" />
                  </g>
                  <circle cx="0" cy="4" r="3" fill="#e2e8f0" />
                  <text
                    x="0"
                    y="19"
                    textAnchor="middle"
                    fill="#93c5fd"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {isConducting ? '有电流' : '0.00 A'}
                  </text>
                </g>

                {/* 玻璃烧杯 / 样品槽 */}
                <rect
                  x="130"
                  y="112"
                  width="280"
                  height="136"
                  rx="14"
                  fill={
                    physState === 'AQUEOUS'
                      ? 'rgba(14, 116, 144, 0.25)'
                      : physState === 'MOLTEN'
                        ? 'rgba(234, 88, 12, 0.22)'
                        : 'rgba(30, 41, 59, 0.45)'
                  }
                  stroke="#64748b"
                  strokeWidth="2.5"
                />

                {/* 左右石墨电极 */}
                <rect
                  x="158"
                  y="102"
                  width="14"
                  height="118"
                  rx="3"
                  fill="#334155"
                  stroke="#94a3b8"
                />
                <rect
                  x="368"
                  y="102"
                  width="14"
                  height="118"
                  rx="3"
                  fill="#334155"
                  stroke="#94a3b8"
                />
                <path
                  d="M 70 155 L 158 155 M 382 155 L 470 155"
                  stroke={isConducting ? '#38bdf8' : '#475569'}
                  strokeWidth="4"
                />
                <text
                  x="165"
                  y="96"
                  textAnchor="middle"
                  fill="#f87171"
                  fontSize="11"
                  fontWeight="800"
                >
                  − 阴极
                </text>
                <text
                  x="375"
                  y="96"
                  textAnchor="middle"
                  fill="#60a5fa"
                  fontSize="11"
                  fontWeight="800"
                >
                  + 阳极
                </text>

                {/* 微观粒子可视化 */}
                {mission.carrierType === 'ELECTRONS' ? (
                  <g>
                    <rect
                      x="172"
                      y="168"
                      width="196"
                      height="24"
                      rx="8"
                      fill="#b45309"
                      stroke="#f59e0b"
                    />
                    <text
                      x="270"
                      y="184"
                      textAnchor="middle"
                      fill="#fef3c7"
                      fontSize="12"
                      fontWeight="800"
                    >
                      {isConducting
                        ? 'e⁻  →  e⁻  →  e⁻  →  e⁻（自由电子定向移动）'
                        : 'Cu 金属棒（自由电子待命）'}
                    </text>
                  </g>
                ) : mission.carrierType === 'MOLECULES' ? (
                  <g>
                    {[210, 270, 330].map((cx, i) => (
                      <g key={cx} transform={`translate(${cx}, ${165 + (i % 2) * 28})`}>
                        <circle r="15" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
                        <text
                          y="4"
                          textAnchor="middle"
                          fill="#f1f5f9"
                          fontSize="10"
                          fontWeight="700"
                        >
                          分子
                        </text>
                      </g>
                    ))}
                    <text x="270" y="232" textAnchor="middle" fill="#94a3b8" fontSize="11">
                      仅存在中性分子，无自由移动离子
                    </text>
                  </g>
                ) : physState === 'SOLID' ? (
                  <g>
                    <rect
                      x="205"
                      y="188"
                      width="130"
                      height="46"
                      rx="8"
                      fill="#1e293b"
                      stroke="#fbbf24"
                      strokeDasharray="5 4"
                    />
                    <text
                      x="270"
                      y="215"
                      textAnchor="middle"
                      fill="#fde68a"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {mission.formula === 'HCl'
                        ? '共价分子束缚（未电离）'
                        : '晶格紧锁：离子不可移动'}
                    </text>
                  </g>
                ) : (
                  <g>
                    {/* 自由离子（闭合开关时显示定向迁移箭头） */}
                    <circle
                      cx={isConducting ? 202 : 225}
                      cy="158"
                      r="14"
                      fill="#0284c7"
                      stroke="#7dd3fc"
                    />
                    <text
                      x={isConducting ? 202 : 225}
                      y="162"
                      textAnchor="middle"
                      fill="#fff"
                      fontSize="11"
                      fontWeight="800"
                    >
                      阳⁺
                    </text>
                    <circle
                      cx={isConducting ? 218 : 250}
                      cy="204"
                      r="14"
                      fill="#0284c7"
                      stroke="#7dd3fc"
                    />
                    <text
                      x={isConducting ? 218 : 250}
                      y="208"
                      textAnchor="middle"
                      fill="#fff"
                      fontSize="11"
                      fontWeight="800"
                    >
                      阳⁺
                    </text>
                    <circle
                      cx={isConducting ? 336 : 300}
                      cy="158"
                      r="14"
                      fill="#059669"
                      stroke="#6ee7b7"
                    />
                    <text
                      x={isConducting ? 336 : 300}
                      y="162"
                      textAnchor="middle"
                      fill="#fff"
                      fontSize="11"
                      fontWeight="800"
                    >
                      阴⁻
                    </text>
                    <circle
                      cx={isConducting ? 320 : 322}
                      cy="204"
                      r="14"
                      fill="#059669"
                      stroke="#6ee7b7"
                    />
                    <text
                      x={isConducting ? 320 : 322}
                      y="208"
                      textAnchor="middle"
                      fill="#fff"
                      fontSize="11"
                      fontWeight="800"
                    >
                      阴⁻
                    </text>
                    <text
                      x="270"
                      y="238"
                      textAnchor="middle"
                      fill="#6ee7b7"
                      fontSize="11"
                      fontWeight="700"
                    >
                      {isConducting
                        ? '← 阳离子移向阴极 ｜ 阴离子移向阳极 →'
                        : '已电离出自由离子（闭合开关后定向移动）'}
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* 右侧：实验操控面板 */}
            <div className={styles.panelCard}>
              <div>
                <p className={styles.sectionLabel}>步骤 1 · 改变样品物理状态</p>
                <div className={styles.btnRow} style={{ marginTop: 8 }}>
                  {mission.allowedStates.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`${styles.btn} ${physState === st ? styles.btnActive : ''}`}
                      onClick={() => handleStateChange(st)}
                    >
                      {STATE_LABELS[st]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className={styles.sectionLabel}>步骤 2 · 操作电路开关</p>
                <div className={styles.btnRow} style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className={`${styles.btn} ${switchClosed ? styles.btnAmber : styles.btnPrimary}`}
                    onClick={handleToggleSwitch}
                  >
                    {switchClosed ? '断开开关' : '闭合开关通电测试'}
                  </button>
                </div>
              </div>

              <div>
                <p className={styles.sectionLabel}>步骤 3 · 依据实测证据锁定归类</p>
                <div className={styles.btnRow} style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnSuccess}`}
                    disabled={locked}
                    onClick={() => handleVerdict('ELECTROLYTE')}
                  >
                    锁定：电解质
                  </button>
                  <button
                    type="button"
                    className={styles.btn}
                    disabled={locked}
                    onClick={() => handleVerdict('NON_ELECTROLYTE')}
                  >
                    锁定：非电解质
                  </button>
                  <button
                    type="button"
                    className={styles.btn}
                    disabled={locked}
                    onClick={() => handleVerdict('NEITHER')}
                  >
                    锁定：单质/混合物
                  </button>
                </div>
              </div>
            </div>
          </div>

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
            {locked && (
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={handleNext}
              >
                {missionIdx + 1 >= MISSIONS.length ? '完成电路挑战' : '进入下一关 →'}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
