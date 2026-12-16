import { useEffect, useRef, useState } from 'react';
import { drawGasBubble, drawGlassBeaker, drawLabBackdrop } from '../molecularRenderer';
import {
  type FloatingPopup,
  type ShockRing,
  type Spark,
  drawSpecies3D,
  playGameSfx,
  spawnSparks,
  stepAndDrawPopups,
  stepAndDrawRings,
  stepAndDrawSparks,
} from './gameEngine';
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
    baseDesc: '警惕与 Ba²⁺ 生成沉淀或与 OH⁻ 反应沉淀/放热的离子，精准调度机械传送带！',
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
  const [chamberTint, setChamberTint] = useState<string>('rgba(14, 165, 233, 0.16)');
  const [alarm, setAlarm] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [sfxOn, setSfxOn] = useState(true);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '机械传送带上的首个 3D 离子胶囊已到达闸门，请立即决定「注入溶液舱」还是「打入隔离区」！',
  });

  const mission = MISSIONS[missionIdx];
  const current = mission.capsules[capIdx];
  const missionDone = capIdx >= mission.capsules.length;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const shakeRef = useRef(0);

  const liveRef = useRef({
    inChamber,
    quarantined,
    chamberTint,
    alarm,
    current,
  });
  liveRef.current = { inChamber, quarantined, chamberTint, alarm, current };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frame = 0;
    const width = 540;
    const height = 260;

    const tick = () => {
      frame += 1;
      const phase = frame * 0.025;
      const cur = liveRef.current;

      ctx.save();
      if (shakeRef.current > 0) {
        ctx.translate(
          (Math.random() - 0.5) * shakeRef.current,
          (Math.random() - 0.5) * shakeRef.current,
        );
        shakeRef.current *= 0.84;
        if (shakeRef.current < 0.4) shakeRef.current = 0;
      }

      drawLabBackdrop(ctx, width, height);

      // 左侧：运转中的机械滚轮传送带
      ctx.save();
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(18, 134, 210, 26, 13);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 6; i += 1) {
        const rx = 38 + i * 34;
        ctx.save();
        ctx.translate(rx, 147);
        ctx.rotate(frame * 0.08);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.moveTo(-7, 0);
        ctx.lineTo(7, 0);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // 待检 3D 离子胶囊在传送带闸门前律动
      if (cur.current) {
        const hoverY = 104 + Math.sin(phase * 2.5) * 4;
        drawSpecies3D(ctx, cur.current.ion, 168, hoverY, phase, 1.25);
        ctx.fillStyle = '#fde68a';
        ctx.font = '800 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('待检胶囊', 168, 66);
      }

      // 右侧：3D 玻璃溶液隔离舱
      drawGlassBeaker(
        ctx,
        258,
        44,
        254,
        196,
        0.78,
        phase,
        cur.chamberTint,
        cur.alarm ? 'rgba(248, 113, 113, 0.5)' : 'rgba(125, 211, 252, 0.4)',
      );

      // 已安全入舱的 3D 漂浮离子
      cur.inChamber.forEach((ion, idx) => {
        const ix = 315 + (idx % 3) * 68 + Math.sin(phase + idx * 1.5) * 10;
        const iy = 128 + Math.floor(idx / 3) * 56 + Math.cos(phase * 1.2 + idx) * 8;
        drawSpecies3D(ctx, ion, ix, iy, phase + idx, 0.96);
      });

      // 气体冲突警报气泡特效
      if (cur.alarm === 'GAS') {
        for (let b = 0; b < 5; b += 1) {
          const by = 225 - ((frame * 2.2 + b * 36) % 130);
          drawGasBubble(ctx, 300 + b * 42, by, 7 + (b % 3) * 2, true);
        }
      }

      // 警报顶部红灯闪烁
      if (cur.alarm) {
        ctx.save();
        ctx.globalAlpha = 0.55 + Math.sin(frame * 0.35) * 0.4;
        ctx.fillStyle = '#ef4444';
        ctx.font = '800 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚠️ 舱内异常警报触发！', 385, 32);
        ctx.restore();
      }

      sparksRef.current = stepAndDrawSparks(ctx, sparksRef.current);
      ringsRef.current = stepAndDrawRings(ctx, ringsRef.current);
      popupsRef.current = stepAndDrawPopups(ctx, popupsRef.current);
      ctx.restore();

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleDispatch = (action: 'INJECT' | 'QUARANTINE') => {
    if (missionDone || !current) return;
    const isCorrect =
      (action === 'INJECT' && current.safe) || (action === 'QUARANTINE' && !current.safe);

    if (isCorrect) {
      setAlarm(null);
      setScore((s) => s + 60);
      playGameSfx('combo', sfxOn);
      if (action === 'INJECT') {
        setInChamber((prev) => [...prev, current.ion]);
        spawnSparks(sparksRef.current, 380, 130, '#34d399', 16, 3.4, 0.05);
        popupsRef.current.push({
          x: 380,
          y: 105,
          text: `+60 ${current.ion} 安全入舱`,
          color: '#6ee7b7',
          life: 44,
          maxLife: 44,
        });
      } else {
        setQuarantined((prev) => [...prev, current.ion]);
        spawnSparks(sparksRef.current, 168, 104, '#fbbf24', 16, 3.6, 0.07);
        popupsRef.current.push({
          x: 168,
          y: 80,
          text: `+60 成功隔离 ${current.ion}`,
          color: '#fde68a',
          life: 44,
          maxLife: 44,
        });
      }
      setCapIdx((i) => i + 1);
      setFeedback({
        kind: 'success',
        text: `调度正确！${current.reason}`,
      });
    } else {
      shakeRef.current = 11;
      playGameSfx('alarm', sfxOn);
      if (action === 'INJECT' && current.dyeColor) {
        setChamberTint(current.dyeColor);
      }
      setAlarm(current.alarmType ?? 'PRECIPITATE');
      ringsRef.current.push({
        x: 385,
        y: 145,
        radius: 16,
        maxRadius: 95,
        color: '#ef4444',
        life: 28,
        maxLife: 28,
      });
      setFeedback({
        kind: 'error',
        text: `调度失误！${current.reason}`,
      });
    }
  };

  const handleNext = () => {
    if (missionIdx + 1 >= MISSIONS.length) {
      setFinished(true);
      playGameSfx('win', sfxOn);
      onMarkCompleted?.('RES-GAME-K6');
      return;
    }
    setMissionIdx((i) => i + 1);
    setCapIdx(0);
    setInChamber([]);
    setQuarantined([]);
    setChamberTint('rgba(14, 165, 233, 0.16)');
    setAlarm(null);
    setFeedback({
      kind: 'info',
      text: '已切换至新 3D 溶液舱，请根据舱内环境条件继续调度离子胶囊！',
    });
  };

  const handleRestart = () => {
    setMissionIdx(0);
    setCapIdx(0);
    setInChamber([]);
    setQuarantined([]);
    setChamberTint('rgba(14, 165, 233, 0.16)');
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
          <p className={styles.eyebrow}>K6 3D 机械传送带塔防调度 · 光学显色与冲突实时警报</p>
          <h3 className={styles.title}>互动小游戏 · 离子共存隔离舱</h3>
          <p className={styles.subtitle}>
            根据溶液舱的颜色与酸碱/离子条件，在机械传送带闸门实时放行安全 3D 离子或拦截违禁离子。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            舱室 {missionIdx + 1} / {MISSIONS.length}
          </span>
          <span className={`${styles.hudPill} ${styles.hudPillWarn}`}>得分 {score}</span>
          <button
            type="button"
            className={styles.btn}
            style={{ padding: '4px 10px', fontSize: 12 }}
            onClick={() => setSfxOn((v) => !v)}
          >
            {sfxOn ? '🔊 音效开' : '🔇 静音'}
          </button>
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
            <div className={styles.stageCard}>
              <canvas
                ref={canvasRef}
                width={540}
                height={260}
                className={styles.svgStage}
                aria-label="K6 3D 机械传送带与溶液隔离舱画布"
              />
            </div>

            <div className={styles.panelCard}>
              <p className={styles.sectionLabel}>
                离子胶囊队列（已入舱 {inChamber.length} ｜ 已拦截 {quarantined.length}）
              </p>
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
                    当前到达闸门：{current.ion}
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
