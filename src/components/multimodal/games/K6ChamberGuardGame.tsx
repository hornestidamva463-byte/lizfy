import { useState } from 'react';
import styles from './games.module.css';

interface IonCapsule {
  readonly ion: string;
  readonly safe: boolean;
  readonly alarmType?: 'COLOR' | 'GAS' | 'PRECIPITATE' | 'WATER';
  readonly dyeColor?: string;
  readonly reason: string;
}

interface ChamberMission {
  readonly id: string;
  readonly name: string;
  readonly conditionBadge: string;
  readonly baseDesc: string;
  readonly capsules: readonly IonCapsule[];
}

const MISSIONS: readonly ChamberMission[] = [
  {
    id: 'C1',
    name: '隔离舱 1 · 无色透明强酸性溶液（含大量 H⁺）',
    conditionBadge: '条件：无色透明 + 大量 H⁺',
    baseDesc: '放行安全无色且不与 H⁺ 反应的离子进舱，把有色离子或会与 H⁺ 反应的离子打入隔离区！',
    capsules: [
      {
        ion: 'Na⁺',
        safe: true,
        reason: 'Na⁺ 无色且不与 H⁺ 反应，安全进入溶液舱！',
      },
      {
        ion: 'Cu²⁺',
        safe: false,
        alarmType: 'COLOR',
        dyeColor: 'rgba(37, 99, 235, 0.42)',
        reason: '光学显色警报！Cu²⁺ 在水溶液中呈蓝色，违反“无色透明”舱体要求，必须隔离！',
      },
      {
        ion: 'CO₃²⁻',
        safe: false,
        alarmType: 'GAS',
        reason: '气压爆闪警报！CO₃²⁻ + 2H⁺ === H₂O + CO₂↑，在强酸舱内剧烈反应，必须隔离！',
      },
      {
        ion: 'NO₃⁻',
        safe: true,
        reason: 'NO₃⁻ 无色且在常规酸性条件下不产生沉淀或气体，安全入舱！',
      },
      {
        ion: 'OH⁻',
        safe: false,
        alarmType: 'WATER',
        reason: '中和冲突警报！H⁺ + OH⁻ === H₂O，酸碱不能大量共存，必须隔离！',
      },
    ],
  },
  {
    id: 'C2',
    name: '隔离舱 2 · 含大量 Ba²⁺ 的强碱性溶液（含大量 OH⁻）',
    conditionBadge: '条件：大量 Ba²⁺ + 大量 OH⁻',
    baseDesc: '警惕与 Ba²⁺ 生成沉淀或与 OH⁻ 反应沉淀/放热的离子，精准调度传送带！',
    capsules: [
      {
        ion: 'K⁺',
        safe: true,
        reason: 'K⁺ 不与 Ba²⁺ 或 OH⁻ 反应，安全共存！',
      },
      {
        ion: 'SO₄²⁻',
        safe: false,
        alarmType: 'PRECIPITATE',
        reason: '沉淀警报！Ba²⁺ + SO₄²⁻ === BaSO₄↓，瞬间生成白色沉淀，必须隔离！',
      },
      {
        ion: 'Fe³⁺',
        safe: false,
        alarmType: 'PRECIPITATE',
        dyeColor: 'rgba(180, 83, 9, 0.38)',
        reason: '红褐色沉淀警报！Fe³⁺ + 3OH⁻ === Fe(OH)₃↓，不能在强碱舱中共存！',
      },
      {
        ion: 'Cl⁻',
        safe: true,
        reason: 'Cl⁻ 与 Ba²⁺、OH⁻ 均不反应，安全入舱！',
      },
      {
        ion: 'HCO₃⁻',
        safe: false,
        alarmType: 'PRECIPITATE',
        reason: '连锁警报！HCO₃⁻ 与 OH⁻ 反应生成 CO₃²⁻ 和 H₂O，并进一步与 Ba²⁺ 生成 BaCO₃↓！',
      },
    ],
  },
];

export interface K6ChamberGuardGameProps {
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

export function K6ChamberGuardGame({
  completed = false,
  onMarkCompleted,
}: K6ChamberGuardGameProps) {
  const [missionIdx, setMissionIdx] = useState(0);
  const [capIdx, setCapIdx] = useState(0);
  const [inChamber, setInChamber] = useState<string[]>([]);
  const [quarantined, setQuarantined] = useState<string[]>([]);
  const [chamberTint, setChamberTint] = useState<string>('rgba(14, 116, 144, 0.22)');
  const [alarm, setAlarm] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '传送带上的首个离子胶囊已就位，请决定「注入溶液舱」还是「打入隔离区」！',
  });

  const mission = MISSIONS[missionIdx];
  const current = mission.capsules[capIdx];
  const missionDone = capIdx >= mission.capsules.length;

  const handleDispatch = (action: 'INJECT' | 'QUARANTINE') => {
    if (missionDone || !current) return;
    const isCorrect =
      (action === 'INJECT' && current.safe) || (action === 'QUARANTINE' && !current.safe);

    if (isCorrect) {
      setAlarm(null);
      setScore((s) => s + 60);
      if (action === 'INJECT') {
        setInChamber((prev) => [...prev, current.ion]);
      } else {
        setQuarantined((prev) => [...prev, current.ion]);
      }
      setCapIdx((i) => i + 1);
      setFeedback({
        kind: 'success',
        text: `调度正确！${current.reason}`,
      });
    } else {
      if (action === 'INJECT' && current.dyeColor) {
        setChamberTint(current.dyeColor);
      }
      setAlarm(current.alarmType ?? 'PRECIPITATE');
      setFeedback({
        kind: 'error',
        text: `调度失误！${current.reason}`,
      });
    }
  };

  const handleNext = () => {
    if (missionIdx + 1 >= MISSIONS.length) {
      setFinished(true);
      onMarkCompleted?.('RES-GAME-K6');
      return;
    }
    setMissionIdx((i) => i + 1);
    setCapIdx(0);
    setInChamber([]);
    setQuarantined([]);
    setChamberTint('rgba(14, 116, 144, 0.22)');
    setAlarm(null);
    setFeedback({
      kind: 'info',
      text: '已切换至新溶液舱，请根据舱内环境条件继续调度离子胶囊！',
    });
  };

  const handleRestart = () => {
    setMissionIdx(0);
    setCapIdx(0);
    setInChamber([]);
    setQuarantined([]);
    setChamberTint('rgba(14, 116, 144, 0.22)');
    setAlarm(null);
    setScore(0);
    setFinished(false);
    setFeedback({
      kind: 'info',
      text: '隔离舱已重置，请重新开始离子共存调度！',
    });
  };

  return (
    <section className={styles.shell} aria-label="K6 离子共存隔离舱小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K6 专属传送带调度游戏 · 显色与冲突实时警报舱</p>
          <h3 className={styles.title}>互动小游戏 · 离子共存隔离舱</h3>
          <p className={styles.subtitle}>
            根据溶液舱的颜色与酸碱/离子条件，实时操控闸门放行可共存离子、拦截有色或冲突离子。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            舱室 {missionIdx + 1} / {MISSIONS.length}
          </span>
          <span className={`${styles.hudPill} ${styles.hudPillWarn}`}>得分 {score}</span>
          {completed && (
            <span className={`${styles.hudPill} ${styles.hudPillSuccess}`}>已通关</span>
          )}
        </div>
      </div>

      {finished ? (
        <div className={styles.completeBox}>
          <h4 className={styles.completeTitle}>离子共存总调度官通关！总分 {score}</h4>
          <p className={styles.completeText}>
            你已精准掌握无色限制、强酸/强碱环境及特征沉淀冲突的离子共存判断法则。
          </p>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={handleRestart}
          >
            重新调度闯关
          </button>
        </div>
      ) : (
        <div className={styles.stageFull}>
          <div className={styles.missionBanner}>
            <div>
              <p className={styles.missionTitle}>{mission.name}</p>
              <p className={styles.missionHint}>{mission.baseDesc}</p>
            </div>
            <span className={styles.hudPill}>{mission.conditionBadge}</span>
          </div>

          <div className={styles.stageGrid}>
            {/* 左侧：实时玻璃溶液舱 */}
            <div className={styles.stageCard}>
              <p className={styles.sectionLabel}>
                主溶液舱（已安全入舱：{inChamber.length} 种 ｜ 已拦截隔离：{quarantined.length} 种）
              </p>
              <div
                style={{
                  marginTop: 10,
                  minHeight: 150,
                  borderRadius: 12,
                  border: alarm ? '2px solid #ef4444' : '2px solid #38bdf8',
                  background: chamberTint,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{ fontSize: 12, fontWeight: 700, color: alarm ? '#fca5a5' : '#bae6fd' }}
                >
                  {alarm
                    ? `⚠️ 警报触发（${alarm === 'COLOR' ? '光学显色违禁' : alarm === 'GAS' ? '剧烈冒气泡' : alarm === 'WATER' ? '酸碱中和放热' : '沉淀浑浊'}）`
                    : '● 舱内溶液澄清稳定 · 无冲突反应'}
                </div>
                <div className={styles.conveyor} style={{ marginTop: 12 }}>
                  {inChamber.length === 0 ? (
                    <span style={{ fontSize: 12.5, color: '#94a3b8' }}>
                      等待放行安全离子入舱...
                    </span>
                  ) : (
                    inChamber.map((ion) => (
                      <span
                        key={ion}
                        className={`${styles.speciesChip} ${styles.speciesChipSplit}`}
                      >
                        {ion}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* 右侧：传送带与双闸门操控台 */}
            <div className={styles.panelCard}>
              <p className={styles.sectionLabel}>离子胶囊传送带队列</p>
              <div className={styles.conveyor}>
                {mission.capsules.map((cap, idx) => (
                  <span
                    key={cap.ion}
                    className={`${styles.capsule} ${
                      idx === capIdx
                        ? styles.capsuleCurrent
                        : idx < capIdx
                          ? styles.capsuleDone
                          : ''
                    }`}
                  >
                    {cap.ion}
                  </span>
                ))}
              </div>

              {!missionDone && current ? (
                <div
                  style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#fde68a' }}>
                    当前待检胶囊：{current.ion}
                  </div>
                  <div className={styles.btnRow}>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnSuccess}`}
                      onClick={() => handleDispatch('INJECT')}
                    >
                      注入溶液舱（可共存）
                    </button>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnDanger}`}
                      onClick={() => handleDispatch('QUARANTINE')}
                    >
                      打入隔离区（冲突/显色）
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: 'auto' }}>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnPrimary}`}
                    onClick={handleNext}
                  >
                    {missionIdx + 1 >= MISSIONS.length ? '完成隔离舱挑战' : '进入下一个溶液舱 →'}
                  </button>
                </div>
              )}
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
          </div>
        </div>
      )}
    </section>
  );
}
