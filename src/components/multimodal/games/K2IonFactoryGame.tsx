import { useEffect, useRef, useState } from 'react';
import { drawLabBackdrop, drawWaterDipole } from '../molecularRenderer';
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

interface IonFactoryOrder {
  readonly id: string;
  readonly title: string;
  readonly formula: string;
  readonly note: string;
  readonly cationLabel: string;
  readonly cationCharge: number;
  readonly cationTarget: number;
  readonly anionLabel: string;
  readonly anionCharge: number;
  readonly anionTarget: number;
  readonly shieldReason: string;
  readonly finalEquation: string;
}

const ORDERS: readonly IonFactoryOrder[] = [
  {
    id: 'O1',
    title: '强酸电离车间：硫酸（H₂SO₄）',
    formula: 'H₂SO₄',
    note: '移动鼠标瞄准中央青色“可电离键”发射水分子炮弹！若击中右侧琥珀色 SO₄²⁻ 护盾会被反弹。',
    cationLabel: 'H⁺',
    cationCharge: 1,
    cationTarget: 2,
    anionLabel: 'SO₄²⁻',
    anionCharge: -2,
    anionTarget: 1,
    shieldReason: '共价键护盾反弹！SO₄²⁻ 是完整原子团，水合炮弹无法拆开内部的 S—O 共价键。',
    finalEquation: 'H₂SO₄ === 2H⁺ + SO₄²⁻',
  },
  {
    id: 'O2',
    title: '强碱电离车间：氢氧化钡（Ba(OH)₂）',
    formula: 'Ba(OH)₂',
    note: '精准击中 Ba²⁺ 与 OH⁻ 之间的离子键靶心，避开 OH⁻ 内部共价键护盾，再调节离子比例！',
    cationLabel: 'Ba²⁺',
    cationCharge: 2,
    cationTarget: 1,
    anionLabel: 'OH⁻',
    anionCharge: -1,
    anionTarget: 2,
    shieldReason: '共价键护盾反弹！OH⁻ 是整体原子团，不能拆成 O²⁻ 和 H⁺。',
    finalEquation: 'Ba(OH)₂ === Ba²⁺ + 2OH⁻',
  },
  {
    id: 'O3',
    title: '高频易错车间：碳酸氢钠（NaHCO₃）',
    formula: 'NaHCO₃',
    note: '弱酸酸式盐经典考法：只能击断 Na⁺—HCO₃⁻ 离子键，严禁轰击 HCO₃⁻ 内部共价键！',
    cationLabel: 'Na⁺',
    cationCharge: 1,
    cationTarget: 1,
    anionLabel: 'HCO₃⁻',
    anionCharge: -1,
    anionTarget: 1,
    shieldReason:
      '共价键护盾反弹！NaHCO₃ 是弱酸酸式盐，水溶液中 HCO₃⁻ 极难继续电离，必须整体写为 HCO₃⁻！',
    finalEquation: 'NaHCO₃ === Na⁺ + HCO₃⁻',
  },
];

interface WaterShot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  bounced: boolean;
}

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
  const [sfxOn, setSfxOn] = useState(true);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '第 1 步：在画布中瞄准中央青色“可电离键”点击发射水分子炮弹（或用下方快捷发射键）！',
  });

  const order = ORDERS[orderIdx];
  const totalPos = cationCount * order.cationCharge;
  const totalNeg = anionCount * order.anionCharge;
  const netCharge = totalPos + totalNeg;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const aimRef = useRef({ x: 410, y: 110 });
  const shotsRef = useRef<WaterShot[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const shakeRef = useRef(0);

  const liveRef = useRef({ order, phase, sfxOn });
  liveRef.current = { order, phase, sfxOn };

  const triggerSplitSuccess = (hitX: number, hitY: number) => {
    setPhase('BALANCE');
    setCationCount(1);
    setAnionCount(1);
    setScore((s) => s + 60);
    playGameSfx('combo', liveRef.current.sfxOn);
    spawnSparks(sparksRef.current, hitX, hitY, '#38bdf8', 24, 4.4, 0.06);
    ringsRef.current.push({
      x: hitX,
      y: hitY,
      radius: 14,
      maxRadius: 110,
      color: '#34d399',
      life: 32,
      maxLife: 32,
    });
    popupsRef.current.push({
      x: hitX,
      y: hitY - 12,
      text: '+60 水合断键成功!',
      color: '#6ee7b7',
      life: 48,
      maxLife: 48,
    });
    setFeedback({
      kind: 'success',
      text: `水合断键成功！已释放出 ${liveRef.current.order.cationLabel} 和 ${liveRef.current.order.anionLabel}。现在调节下方离子个数使净电荷归零！`,
    });
  };

  const triggerShieldRebound = (hitX: number, hitY: number) => {
    shakeRef.current = 10;
    playGameSfx('shield', liveRef.current.sfxOn);
    spawnSparks(sparksRef.current, hitX, hitY, '#fbbf24', 18, 4.0, 0.09);
    ringsRef.current.push({
      x: hitX,
      y: hitY,
      radius: 16,
      maxRadius: 70,
      color: '#f59e0b',
      life: 24,
      maxLife: 24,
    });
    popupsRef.current.push({
      x: hitX,
      y: hitY - 16,
      text: '共价键护盾反弹!',
      color: '#fcd34d',
      life: 45,
      maxLife: 45,
    });
    setFeedback({
      kind: 'error',
      text: liveRef.current.order.shieldReason,
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frame = 0;
    const width = 820;
    const height = 270;
    const cannonX = 410;
    const cannonY = 236;

    const tick = () => {
      frame += 1;
      const t = frame * 0.025;
      const cur = liveRef.current;

      ctx.save();
      if (shakeRef.current > 0) {
        ctx.translate(
          (Math.random() - 0.5) * shakeRef.current,
          (Math.random() - 0.5) * shakeRef.current,
        );
        shakeRef.current *= 0.85;
        if (shakeRef.current < 0.4) shakeRef.current = 0;
      }

      drawLabBackdrop(ctx, width, height);

      // 靶标区域（随轻微正弦悬浮律动，增加射击趣味）
      const floatX = cur.phase === 'SPLIT' ? Math.sin(t * 0.9) * 34 : 0;
      const bondX = 410 + floatX;
      const bondY = 86;
      const catX = cur.phase === 'SPLIT' ? bondX - 115 : 270;
      const anX = cur.phase === 'SPLIT' ? bondX + 115 : 550;

      if (cur.phase === 'SPLIT') {
        // 离子键连杆（可击断靶心）
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(catX + 24, bondY);
        ctx.lineTo(anX - 28, bondY);
        ctx.stroke();
        ctx.setLineDash([]);

        // 青色发光靶心圆环
        const pulse = 18 + Math.sin(t * 3) * 3.5;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bondX, bondY, pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '800 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('可电离键靶心', bondX, bondY - 26);

        // 原子团共价键琥珀护盾（误射会弹开）
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
        ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(anX, bondY, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fcd34d';
        ctx.fillText('共价键护盾(勿拆)', anX, bondY - 46);
        ctx.restore();
      }

      // 渲染 3D 阳离子与 3D 阴离子原子团
      drawSpecies3D(ctx, cur.order.cationLabel, catX, bondY, t, 1.25);
      drawSpecies3D(ctx, cur.order.anionLabel, anX, bondY, t, 1.25);

      // 底部水分子弹弓炮台与虚线瞄准线
      if (cur.phase === 'SPLIT') {
        const dx = aimRef.current.x - cannonX;
        const dy = Math.min(-30, aimRef.current.y - cannonY);
        const angle = Math.atan2(dy, dx);

        ctx.save();
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(cannonX, cannonY);
        ctx.lineTo(cannonX + Math.cos(angle) * 165, cannonY + Math.sin(angle) * 165);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#1e3a5f';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cannonX, cannonY, 26, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        drawWaterDipole(ctx, cannonX, cannonY - 12, angle, 1.2, false, 0.96);
      }

      // 更新飞行中的水分子炮弹
      const nextShots: WaterShot[] = [];
      for (const s of shotsRef.current) {
        s.x += s.vx;
        s.y += s.vy;
        s.spin += 0.22;

        if (!s.bounced && cur.phase === 'SPLIT') {
          if (Math.hypot(s.x - bondX, s.y - bondY) < 30) {
            triggerSplitSuccess(bondX, bondY);
            continue;
          }
          if (Math.hypot(s.x - anX, s.y - bondY) < 42) {
            s.bounced = true;
            s.vx = -s.vx * 0.7 + (Math.random() - 0.5) * 3;
            s.vy = Math.abs(s.vy) * 0.65;
            triggerShieldRebound(anX, bondY);
          }
        }

        if (s.x < -30 || s.x > width + 30 || s.y < -30 || s.y > height + 30) continue;
        drawWaterDipole(ctx, s.x, s.y, s.spin, 1.05, false, 0.96);
        nextShots.push(s);
      }
      shotsRef.current = nextShots;

      sparksRef.current = stepAndDrawSparks(ctx, sparksRef.current);
      ringsRef.current = stepAndDrawRings(ctx, ringsRef.current);
      popupsRef.current = stepAndDrawPopups(ctx, popupsRef.current);
      ctx.restore();

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const fireWaterAt = (tx: number, ty: number) => {
    if (phase !== 'SPLIT') return;
    const cx = 410;
    const cy = 224;
    const dx = tx - cx;
    const dy = Math.min(-30, ty - cy);
    const dist = Math.hypot(dx, dy) || 1;
    playGameSfx('splash', sfxOn);
    shotsRef.current.push({
      x: cx,
      y: cy,
      vx: (dx / dist) * 11,
      vy: (dy / dist) * 11,
      spin: Math.atan2(dy, dx),
      bounced: false,
    });
  };

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    aimRef.current = {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    handleCanvasMove(e);
    fireWaterAt(aimRef.current.x, aimRef.current.y);
  };

  const handleVerifyBalance = () => {
    if (cationCount === order.cationTarget && anionCount === order.anionTarget) {
      setPhase('DONE');
      setScore((s) => s + 100);
      playGameSfx('combo', sfxOn);
      spawnSparks(sparksRef.current, 410, 120, '#34d399', 26, 4.5, 0.05);
      popupsRef.current.push({
        x: 410,
        y: 110,
        text: '+100 电荷归零!',
        color: '#6ee7b7',
        life: 52,
        maxLife: 52,
      });
      setFeedback({
        kind: 'success',
        text: `出厂校验通过！成功锻造电离方程式：${order.finalEquation}`,
      });
    } else if (netCharge !== 0) {
      playGameSfx('alarm', sfxOn);
      setFeedback({
        kind: 'error',
        text: `电荷尚未守恒！当前总正电荷 +${totalPos}，总负电荷 ${totalNeg}，净电荷为 ${netCharge > 0 ? `+${netCharge}` : netCharge}，请继续调节系数。`,
      });
    } else {
      playGameSfx('alarm', sfxOn);
      setFeedback({
        kind: 'error',
        text: `电荷虽为 0，但原子总数与化学式 ${order.formula} 不符，请调整为最简整数比。`,
      });
    }
  };

  const handleNext = () => {
    if (orderIdx + 1 >= ORDERS.length) {
      setFinished(true);
      playGameSfx('win', sfxOn);
      onMarkCompleted?.('RES-GAME-K2');
      return;
    }
    setOrderIdx((i) => i + 1);
    setPhase('SPLIT');
    setCationCount(1);
    setAnionCount(1);
    shotsRef.current = [];
    setFeedback({
      kind: 'info',
      text: '新工单已送入水分子弹弓靶场，请瞄准青色可电离键发射！',
    });
  };

  const handleRestart = () => {
    setOrderIdx(0);
    setPhase('SPLIT');
    setCationCount(1);
    setAnionCount(1);
    setScore(0);
    setFinished(false);
    shotsRef.current = [];
    setFeedback({
      kind: 'info',
      text: '水分子弹弓工厂已重置，请重新开工！',
    });
  };

  return (
    <section className={styles.shell} aria-label="K2 水合拆解工厂小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K2 3D 水分子弹弓射击游戏 · 晶格靶心与共价键护盾</p>
          <h3 className={styles.title}>互动小游戏 · 水合拆解工厂</h3>
          <p className={styles.subtitle}>
            用鼠标瞄准并向浮动的 3D 分子发射极性 H₂O
            水炮弹，精准击断可电离键、避开原子团共价键护盾。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            工单 {orderIdx + 1} / {ORDERS.length}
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
              {phase === 'SPLIT'
                ? '① 弹弓水合断键'
                : phase === 'BALANCE'
                  ? '② 计数配平'
                  : '③ 已出厂'}
            </span>
          </div>

          <div className={styles.stageCard}>
            <canvas
              ref={canvasRef}
              width={820}
              height={270}
              className={styles.canvasStage}
              style={{ height: 270 }}
              onMouseMove={handleCanvasMove}
              onClick={handleCanvasClick}
              aria-label="水分子弹弓拆解画布"
            />

            {phase === 'SPLIT' ? (
              <div
                className={styles.btnRow}
                style={{ marginTop: 10, justifyContent: 'space-between' }}
              >
                <div className={styles.btnRow}>
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnPrimary}`}
                    onClick={() => triggerSplitSuccess(410, 86)}
                  >
                    💧 水合拉断（瞄准可电离键）
                  </button>
                  <button
                    type="button"
                    className={styles.btn}
                    onClick={() => triggerShieldRebound(525, 86)}
                  >
                    💧 水合拉断（试射 {order.anionLabel} 原子团内部）
                  </button>
                </div>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>
                  提示：直接移动鼠标点击画布即可发射 3D 水分子炮弹！
                </span>
              </div>
            ) : (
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
            )}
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
