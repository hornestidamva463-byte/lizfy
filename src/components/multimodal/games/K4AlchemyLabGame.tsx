import { useEffect, useRef, useState } from 'react';
import {
  drawGasBubble,
  drawGlassBeaker,
  drawLabBackdrop,
  drawPrecipitateCrystal,
} from '../molecularRenderer';
import {
  type FloatingPopup,
  type ShockRing,
  type Spark,
  playGameSfx,
  spawnSparks,
  stepAndDrawPopups,
  stepAndDrawRings,
  stepAndDrawSparks,
} from './gameEngine';
import styles from './games.module.css';

type DrivingForce = 'PRECIPITATE_WHITE' | 'PRECIPITATE_BLUE' | 'GAS' | 'WATER' | 'NONE';

interface Reagent {
  readonly id: string;
  readonly formula: string;
  readonly name: string;
  readonly jetColor: string;
}

const REAGENTS: readonly Reagent[] = [
  { id: 'AgNO3', formula: 'AgNO₃', name: '硝酸银', jetColor: '#cbd5e1' },
  { id: 'NaCl', formula: 'NaCl', name: '氯化钠', jetColor: '#e2e8f0' },
  { id: 'Na2CO3', formula: 'Na₂CO₃', name: '碳酸钠', jetColor: '#bae6fd' },
  { id: 'HCl', formula: '稀 HCl', name: '稀盐酸', jetColor: '#fca5a5' },
  { id: 'NaOH', formula: 'NaOH', name: '氢氧化钠', jetColor: '#7dd3fc' },
  { id: 'CuSO4', formula: 'CuSO₄', name: '硫酸铜', jetColor: '#3b82f6' },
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
        liquidColor: 'rgba(226, 232, 240, 0.25)',
      };
    case 'AgNO3+Na2CO3':
      return {
        force: 'PRECIPITATE_WHITE',
        title: '生成浅黄色/白色沉淀 Ag₂CO₃↓',
        equation: '2Ag⁺ + CO₃²⁻ === Ag₂CO₃↓',
        detail: 'Ag⁺ 与 CO₃²⁻ 结合生成难溶碳酸银沉淀。',
        tempC: 25.3,
        liquidColor: 'rgba(254, 243, 199, 0.25)',
      };
    case 'CuSO4+NaOH':
      return {
        force: 'PRECIPITATE_BLUE',
        title: '生成蓝色絮状沉淀 Cu(OH)₂↓',
        equation: 'Cu²⁺ + 2OH⁻ === Cu(OH)₂↓',
        detail: '蓝色溶液中的 Cu²⁺ 与 OH⁻ 迅速聚沉，生成典型的蓝色絮状 Cu(OH)₂ 沉淀！',
        tempC: 25.6,
        liquidColor: 'rgba(59, 130, 246, 0.34)',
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
        liquidColor: 'rgba(251, 146, 60, 0.24)',
      };
    default:
      return {
        force: 'NONE',
        title: '溶液保持澄清透明，无复分解驱动力',
        equation: '无离子反应发生',
        detail: '混合后既无沉淀、又无气体、也无难电离的水生成，各离子自由共存，不发生复分解反应。',
        tempC: 25.0,
        liquidColor: 'rgba(100, 116, 139, 0.14)',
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
    hint: '挑选含 Ag⁺ 与 Cl⁻（或 CO₃²⁻）的两瓶试剂倒入 3D 反应烧杯混合。',
  },
  {
    id: 'L2',
    goal: '任务 2 · 合成【蓝色絮状沉淀】（特征沉淀驱动）',
    targetForce: 'PRECIPITATE_BLUE',
    hint: '将蓝色硫酸铜溶液与强碱溶液混合，观察烧杯底部的蓝色絮状沉降。',
  },
  {
    id: 'L3',
    goal: '任务 3 · 合成【持续冒气泡的气体反应】（气体驱动）',
    targetForce: 'GAS',
    hint: '让碳酸根与强酸相遇，触发 CO₂ 气体沸腾逸出！',
  },
  {
    id: 'L4',
    goal: '任务 4 · 触发【无沉淀无气泡但放热的水生成反应】（难电离物质驱动）',
    targetForce: 'WATER',
    hint: '强酸 + 强碱发生中和反应生成 H₂O，紧盯右侧水银温度计迅速升温！',
  },
];

interface SnowCrystal {
  x: number;
  y: number;
  vy: number;
  rot: number;
  size: number;
  tint: 'white' | 'blue';
}

interface GasRise {
  x: number;
  y: number;
  vy: number;
  r: number;
}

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
  const [sfxOn, setSfxOn] = useState(true);
  const [finished, setFinished] = useState(false);

  const order = ORDERS[orderIdx];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snowRef = useRef<SnowCrystal[]>([]);
  const bubblesRef = useRef<GasRise[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const pourTimerRef = useRef(0);
  const pourColorsRef = useRef<[string, string]>(['#7dd3fc', '#bae6fd']);
  const tempCurRef = useRef(25.0);
  const outcomeRef = useRef<MixOutcome | null>(null);
  outcomeRef.current = outcome;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frame = 0;
    const width = 420;
    const height = 270;

    const tick = () => {
      frame += 1;
      const phase = frame * 0.024;
      const cur = outcomeRef.current;

      drawLabBackdrop(ctx, width, height);

      // 双液流倾倒特效
      if (pourTimerRef.current > 0) {
        pourTimerRef.current -= 1;
        ctx.save();
        ctx.strokeStyle = pourColorsRef.current[0];
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(95, 22);
        ctx.quadraticCurveTo(145, 55, 165, 118);
        ctx.stroke();

        ctx.strokeStyle = pourColorsRef.current[1];
        ctx.beginPath();
        ctx.moveTo(265, 22);
        ctx.quadraticCurveTo(215, 55, 195, 118);
        ctx.stroke();
        ctx.restore();
      }

      // 3D 烧杯
      const bx = 66;
      const by = 66;
      const bw = 228;
      const bh = 180;
      drawGlassBeaker(
        ctx,
        bx,
        by,
        bw,
        bh,
        cur ? 0.76 : 0.28,
        phase,
        cur ? cur.liquidColor : 'rgba(56, 189, 248, 0.12)',
      );

      // 持续沉淀雪落粒子
      if (cur && (cur.force === 'PRECIPITATE_WHITE' || cur.force === 'PRECIPITATE_BLUE')) {
        const tint = cur.force === 'PRECIPITATE_BLUE' ? 'blue' : 'white';
        if (snowRef.current.length < 36 && frame % 3 === 0) {
          snowRef.current.push({
            x: bx + 26 + Math.random() * (bw - 52),
            y: by + 56 + Math.random() * 45,
            vy: 0.7 + Math.random() * 0.9,
            rot: Math.random() * Math.PI,
            size: 6 + Math.random() * 4,
            tint,
          });
        }
      }
      for (const s of snowRef.current) {
        if (s.y < by + bh - 14) {
          s.y += s.vy;
          s.rot += 0.02;
        }
        drawPrecipitateCrystal(ctx, s.x, s.y, s.size, s.rot, s.tint);
      }

      // 持续气泡沸腾
      if (cur?.force === 'GAS' && frame % 5 === 0) {
        bubblesRef.current.push({
          x: bx + 32 + Math.random() * (bw - 64),
          y: by + bh - 20,
          vy: 1.5 + Math.random() * 1.4,
          r: 5 + Math.random() * 6,
        });
      }
      const nextBubbles: GasRise[] = [];
      for (const b of bubblesRef.current) {
        b.y -= b.vy;
        b.x += Math.sin(phase * 3 + b.y * 0.05) * 0.5;
        if (b.y < by + 40) continue;
        drawGasBubble(ctx, b.x, b.y, b.r, true);
        nextBubbles.push(b);
      }
      bubblesRef.current = nextBubbles;

      // 中和放热热浪波纹
      if (cur?.force === 'WATER') {
        ctx.save();
        for (let k = 0; k < 3; k += 1) {
          const wy = by + 135 - ((frame * 0.9 + k * 34) % 85);
          ctx.globalAlpha = Math.max(0, 1 - (by + 135 - wy) / 90);
          ctx.strokeStyle = '#fb923c';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(bx + 36, wy);
          ctx.quadraticCurveTo(bx + bw / 2, wy - 12, bx + bw - 36, wy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 动态水银温度计（带平滑热传导过渡）
      const targetTemp = cur ? cur.tempC : 25.0;
      tempCurRef.current += (targetTemp - tempCurRef.current) * 0.08;
      const mercH = Math.min(132, Math.max(26, (tempCurRef.current - 20) * 10.2));

      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(342, 62, 18, 148, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(351, 218, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cur?.force === 'WATER' ? '#f97316' : '#ef4444';
      ctx.beginPath();
      ctx.roundRect(346, 208 - mercH, 10, mercH, 5);
      ctx.fill();
      ctx.fillStyle = cur?.force === 'WATER' ? '#fdba74' : '#e2e8f0';
      ctx.font = '800 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${tempCurRef.current.toFixed(1)} °C`, 351, 46);
      ctx.restore();

      sparksRef.current = stepAndDrawSparks(ctx, sparksRef.current);
      ringsRef.current = stepAndDrawRings(ctx, ringsRef.current);
      popupsRef.current = stepAndDrawPopups(ctx, popupsRef.current);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePickReagent = (id: string) => {
    if (orderPassed) return;
    playGameSfx('hit', sfxOn);
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleMix = () => {
    if (selected.length !== 2) return;
    const rA = REAGENTS.find((r) => r.id === selected[0]);
    const rB = REAGENTS.find((r) => r.id === selected[1]);
    pourColorsRef.current = [rA?.jetColor ?? '#7dd3fc', rB?.jetColor ?? '#bae6fd'];
    pourTimerRef.current = 30;
    snowRef.current = [];
    bubblesRef.current = [];

    const result = evaluateMix(selected[0], selected[1]);
    setOutcome(result);
    spawnSparks(sparksRef.current, 180, 128, '#7dd3fc', 16, 3.2, 0.07);

    if (result.force === order.targetForce) {
      setOrderPassed(true);
      setScore((s) => s + 100);
      playGameSfx('combo', sfxOn);
      ringsRef.current.push({
        x: 180,
        y: 165,
        radius: 16,
        maxRadius: 105,
        color: '#34d399',
        life: 32,
        maxLife: 32,
      });
      popupsRef.current.push({
        x: 180,
        y: 140,
        text: '+100 合成达标!',
        color: '#6ee7b7',
        life: 48,
        maxLife: 48,
      });
    } else {
      playGameSfx(result.force === 'NONE' ? 'shield' : 'splash', sfxOn);
    }
  };

  const handleNext = () => {
    if (orderIdx + 1 >= ORDERS.length) {
      setFinished(true);
      playGameSfx('win', sfxOn);
      onMarkCompleted?.('RES-GAME-K4');
      return;
    }
    setOrderIdx((i) => i + 1);
    setSelected([]);
    setOutcome(null);
    setOrderPassed(false);
    snowRef.current = [];
    bubblesRef.current = [];
  };

  const handleRestart = () => {
    setOrderIdx(0);
    setSelected([]);
    setOutcome(null);
    setOrderPassed(false);
    setScore(0);
    setFinished(false);
    snowRef.current = [];
    bubblesRef.current = [];
  };

  return (
    <section className={styles.shell} aria-label="K4 三驱动炼金反应站小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>
            K4 3D 流体倾倒炼金沙盒 · 沉淀雪落 × 沸腾气泡 × 热敏温度计
          </p>
          <h3 className={styles.title}>互动小游戏 · 三驱动炼金反应站</h3>
          <p className={styles.subtitle}>
            从试剂架任选两瓶试剂倾倒入 3D 烧杯，实时观测双液流混合、晶体沉降、气泡沸腾与水银升温。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            合成单 {orderIdx + 1} / {ORDERS.length}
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
                    snowRef.current = [];
                    bubblesRef.current = [];
                  }}
                >
                  清空重配
                </button>
              </div>
            </div>

            <div className={styles.stageCard}>
              <canvas
                ref={canvasRef}
                width={420}
                height={270}
                className={styles.svgStage}
                aria-label="3D 反应烧杯与实时温度计画布"
              />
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
