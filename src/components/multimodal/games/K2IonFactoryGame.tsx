import { useState } from 'react';
import styles from './games.module.css';

interface BondSegment {
  readonly id: string;
  readonly leftLabel: string;
  readonly rightLabel: string;
  readonly breakable: boolean;
  readonly rejectReason?: string;
}

interface IonFactoryOrder {
  readonly id: string;
  readonly title: string;
  readonly formula: string;
  readonly note: string;
  readonly segments: readonly BondSegment[];
  readonly cationLabel: string;
  readonly cationCharge: number;
  readonly cationTarget: number;
  readonly anionLabel: string;
  readonly anionCharge: number;
  readonly anionTarget: number;
  readonly finalEquation: string;
}

const ORDERS: readonly IonFactoryOrder[] = [
  {
    id: 'O1',
    title: '强酸电离车间：硫酸（H₂SO₄）',
    formula: 'H₂SO₄',
    note: '小心！硫酸根 SO₄²⁻ 内部是共价键连接的整体原子团，水分子不能把 S—O 键拆散！',
    segments: [
      { id: 's1', leftLabel: 'H₂', rightLabel: 'SO₄', breakable: true },
      {
        id: 's2',
        leftLabel: 'S',
        rightLabel: 'O₄（原子团内部）',
        breakable: false,
        rejectReason: '共价键护盾反弹！SO₄²⁻ 是完整原子团，水合过程不会拆开内部的 S—O 键。',
      },
    ],
    cationLabel: 'H⁺',
    cationCharge: 1,
    cationTarget: 2,
    anionLabel: 'SO₄²⁻',
    anionCharge: -2,
    anionTarget: 1,
    finalEquation: 'H₂SO₄ === 2H⁺ + SO₄²⁻',
  },
  {
    id: 'O2',
    title: '强碱电离车间：氢氧化钡（Ba(OH)₂）',
    formula: 'Ba(OH)₂',
    note: '将钡离子与氢氧根的离子键拉断，但保留完整的 OH⁻ 原子团，再调节离子数目使净电荷归零。',
    segments: [
      { id: 's1', leftLabel: 'Ba', rightLabel: '(OH)₂', breakable: true },
      {
        id: 's2',
        leftLabel: 'O',
        rightLabel: 'H（氢氧根内部）',
        breakable: false,
        rejectReason: '共价键护盾反弹！OH⁻ 是整体原子团，不能拆成 O²⁻ 和 H⁺。',
      },
    ],
    cationLabel: 'Ba²⁺',
    cationCharge: 2,
    cationTarget: 1,
    anionLabel: 'OH⁻',
    anionCharge: -1,
    anionTarget: 2,
    finalEquation: 'Ba(OH)₂ === Ba²⁺ + 2OH⁻',
  },
  {
    id: 'O3',
    title: '高频易错车间：碳酸氢钠（NaHCO₃）',
    formula: 'NaHCO₃',
    note: '弱酸酸式盐经典考法：只能断开 Na⁺ 与 HCO₃⁻ 之间的离子键，严禁把 HCO₃⁻ 拆开！',
    segments: [
      { id: 's1', leftLabel: 'Na', rightLabel: 'HCO₃', breakable: true },
      {
        id: 's2',
        leftLabel: 'H',
        rightLabel: 'CO₃（碳酸氢根内部）',
        breakable: false,
        rejectReason:
          '共价键护盾反弹！NaHCO₃ 是弱酸酸式盐，水溶液中 HCO₃⁻ 极难继续电离，必须整体写为 HCO₃⁻！',
      },
    ],
    cationLabel: 'Na⁺',
    cationCharge: 1,
    cationTarget: 1,
    anionLabel: 'HCO₃⁻',
    anionCharge: -1,
    anionTarget: 1,
    finalEquation: 'NaHCO₃ === Na⁺ + HCO₃⁻',
  },
];

export interface K2IonFactoryGameProps {
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

export function K2IonFactoryGame({ completed = false, onMarkCompleted }: K2IonFactoryGameProps) {
  const [orderIdx, setOrderIdx] = useState(0);
  const [phase, setPhase] = useState<'SPLIT' | 'BALANCE' | 'DONE'>('SPLIT');
  const [cationCount, setCationCount] = useState(1);
  const [anionCount, setAnionCount] = useState(1);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '第 1 步：点击正确的化学键位置注入极性水分子，拉断可电离的键（切勿误拆原子团内部共价键）。',
  });

  const order = ORDERS[orderIdx];
  const totalPos = cationCount * order.cationCharge;
  const totalNeg = anionCount * order.anionCharge;
  const netCharge = totalPos + totalNeg;

  const handleCutBond = (seg: BondSegment) => {
    if (phase !== 'SPLIT') return;
    if (seg.breakable) {
      setPhase('BALANCE');
      setCationCount(1);
      setAnionCount(1);
      setScore((s) => s + 50);
      setFeedback({
        kind: 'success',
        text: `水合断键成功！已释放出 ${order.cationLabel} 和 ${order.anionLabel}。现在调节下方离子个数使原子与电荷同时守恒。`,
      });
    } else {
      setFeedback({
        kind: 'error',
        text: seg.rejectReason ?? '此处为原子团内部共价键，不可拆分！',
      });
    }
  };

  const handleVerifyBalance = () => {
    if (cationCount === order.cationTarget && anionCount === order.anionTarget) {
      setPhase('DONE');
      setScore((s) => s + 100);
      setFeedback({
        kind: 'success',
        text: `出厂校验通过！成功锻造电离方程式：${order.finalEquation}`,
      });
    } else if (netCharge !== 0) {
      setFeedback({
        kind: 'error',
        text: `电荷尚未守恒！当前总正电荷 +${totalPos}，总负电荷 ${totalNeg}，净电荷为 ${netCharge > 0 ? `+${netCharge}` : netCharge}，请继续调节系数。`,
      });
    } else {
      setFeedback({
        kind: 'error',
        text: `电荷虽为 0，但原子总数与化学式 ${order.formula} 不符，请调整为最简整数比。`,
      });
    }
  };

  const handleNext = () => {
    if (orderIdx + 1 >= ORDERS.length) {
      setFinished(true);
      onMarkCompleted?.('RES-GAME-K2');
      return;
    }
    setOrderIdx((i) => i + 1);
    setPhase('SPLIT');
    setCationCount(1);
    setAnionCount(1);
    setFeedback({
      kind: 'info',
      text: '新工单已送入水合拆解舱，请识别可断键位置！',
    });
  };

  const handleRestart = () => {
    setOrderIdx(0);
    setPhase('SPLIT');
    setCationCount(1);
    setAnionCount(1);
    setScore(0);
    setFinished(false);
    setFeedback({
      kind: 'info',
      text: '水合拆解工厂已重置，请重新开工！',
    });
  };

  return (
    <section className={styles.shell} aria-label="K2 水合拆解工厂小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K2 专属互动拼装游戏 · 原子团护盾与电荷配平</p>
          <h3 className={styles.title}>互动小游戏 · 水合拆解工厂</h3>
          <p className={styles.subtitle}>
            用极性水分子精准拉断可电离化学键，避开原子团共价键陷阱，并调节离子计数器让电荷仪表归零。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            工单 {orderIdx + 1} / {ORDERS.length}
          </span>
          <span className={`${styles.hudPill} ${styles.hudPillWarn}`}>得分 {score}</span>
          {completed && (
            <span className={`${styles.hudPill} ${styles.hudPillSuccess}`}>已通关</span>
          )}
        </div>
      </div>

      {finished ? (
        <div className={styles.completeBox}>
          <h4 className={styles.completeTitle}>水合拆解工厂全部达标！总分 {score}</h4>
          <p className={styles.completeText}>
            你已熟练掌握强酸、强碱及弱酸酸式盐（NaHCO₃）的水合电离边界与电荷守恒配平。
          </p>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={handleRestart}
          >
            重新开工挑战
          </button>
        </div>
      ) : (
        <div className={styles.stageFull}>
          <div className={styles.missionBanner}>
            <div>
              <p className={styles.missionTitle}>{order.title}</p>
              <p className={styles.missionHint}>{order.note}</p>
            </div>
            <span className={styles.hudPill}>
              阶段：
              {phase === 'SPLIT' ? '① 水合断键' : phase === 'BALANCE' ? '② 计数配平' : '③ 已出厂'}
            </span>
          </div>

          {phase === 'SPLIT' ? (
            <div className={styles.stageCard}>
              <p className={styles.sectionLabel}>
                点击下方化学键按钮，注入极性水分子实施水合拉扯：
              </p>
              <div className={styles.bondRow}>
                {order.segments.map((seg) => (
                  <div
                    key={seg.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'rgba(15, 23, 42, 0.75)',
                      border: '1px solid #2d446e',
                    }}
                  >
                    <span className={styles.speciesChip}>{seg.leftLabel}</span>
                    <button
                      type="button"
                      className={styles.bondCutBtn}
                      onClick={() => handleCutBond(seg)}
                    >
                      💧 水合拉断
                    </button>
                    <span className={styles.speciesChip}>{seg.rightLabel}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className={styles.stageCard}>
              <p className={styles.sectionLabel}>
                实时电离产物拼装台：{order.formula} === {cationCount > 1 ? cationCount : ''}
                {order.cationLabel} + {anionCount > 1 ? anionCount : ''}
                {order.anionLabel}
              </p>

              <div className={styles.counterRow} style={{ marginTop: 12 }}>
                <div className={styles.counterCard}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{order.cationLabel}</div>
                    <div style={{ fontSize: 12, color: '#93c5fd' }}>正电荷贡献：+{totalPos}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      className={styles.stepperBtn}
                      aria-label={`减少 ${order.cationLabel} 系数`}
                      disabled={phase === 'DONE'}
                      onClick={() => setCationCount((c) => Math.max(1, c - 1))}
                    >
                      −
                    </button>
                    <span className={styles.counterValue}>{cationCount}</span>
                    <button
                      type="button"
                      className={styles.stepperBtn}
                      aria-label={`增加 ${order.cationLabel} 系数`}
                      disabled={phase === 'DONE'}
                      onClick={() => setCationCount((c) => Math.min(4, c + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className={styles.counterCard}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{order.anionLabel}</div>
                    <div style={{ fontSize: 12, color: '#93c5fd' }}>负电荷贡献：{totalNeg}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      className={styles.stepperBtn}
                      aria-label={`减少 ${order.anionLabel} 系数`}
                      disabled={phase === 'DONE'}
                      onClick={() => setAnionCount((c) => Math.max(1, c - 1))}
                    >
                      −
                    </button>
                    <span className={styles.counterValue}>{anionCount}</span>
                    <button
                      type="button"
                      className={styles.stepperBtn}
                      aria-label={`增加 ${order.anionLabel} 系数`}
                      disabled={phase === 'DONE'}
                      onClick={() => setAnionCount((c) => Math.min(4, c + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className={styles.counterCard}>
                  <div>
                    <div style={{ fontSize: 12, color: '#93c5fd' }}>实时净电荷仪表</div>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 800,
                        color: netCharge === 0 ? '#34d399' : '#f87171',
                      }}
                    >
                      {netCharge === 0
                        ? '0（已守恒 ✓）'
                        : netCharge > 0
                          ? `+${netCharge}`
                          : `${netCharge}`}
                    </div>
                  </div>
                  {phase === 'BALANCE' && (
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnSuccess}`}
                      onClick={handleVerifyBalance}
                    >
                      出厂校验
                    </button>
                  )}
                </div>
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
            {phase === 'DONE' && (
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={handleNext}
              >
                {orderIdx + 1 >= ORDERS.length ? '完成工厂挑战' : '下一张工单 →'}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
