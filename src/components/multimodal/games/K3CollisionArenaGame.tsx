import { useEffect, useRef, useState } from 'react';
import {
  drawElectrostaticLine,
  drawGlassBeaker,
  drawLabBackdrop,
  drawPrecipitateCrystal,
} from '../molecularRenderer';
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

interface ArenaStage {
  readonly id: string;
  readonly title: string;
  readonly reactionDesc: string;
  readonly activeCation: string;
  readonly activeAnion: string;
  readonly spectatorCation: string;
  readonly spectatorAnion: string;
  readonly productLabel: string;
  readonly productTint: 'white' | 'blue' | 'water';
  readonly pairTarget: number;
  readonly netEquation: string;
}

const ARENA_STAGES: readonly ArenaStage[] = [
  {
    id: 'A1',
    title: '沉淀捕获场：BaCl₂ + Na₂SO₄',
    reactionDesc:
      '在 3D 烧杯中点击游动的 Ba²⁺ 与立体正四面体 SO₄²⁻ 发射静电牵引光束，生成雪落 BaSO₄↓ 晶核！',
    activeCation: 'Ba²⁺',
    activeAnion: 'SO₄²⁻',
    spectatorCation: 'Na⁺',
    spectatorAnion: 'Cl⁻',
    productLabel: 'BaSO₄↓',
    productTint: 'white',
    pairTarget: 3,
    netEquation: 'Ba²⁺ + SO₄²⁻ === BaSO₄↓',
  },
  {
    id: 'A2',
    title: '中和捕获场：稀盐酸 + NaOH',
    reactionDesc: '精准锁定并牵引 H⁺ 与 OH⁻ 碰撞合成 H₂O，紧盯右上角实时导电率示波器曲线下降！',
    activeCation: 'H⁺',
    activeAnion: 'OH⁻',
    spectatorCation: 'Na⁺',
    spectatorAnion: 'Cl⁻',
    productLabel: 'H₂O',
    productTint: 'water',
    pairTarget: 3,
    netEquation: 'H⁺ + OH⁻ === H₂O',
  },
  {
    id: 'A3',
    title: '蓝色絮状沉淀场：CuSO₄ + NaOH',
    reactionDesc: '牵引亮蓝色的 Cu²⁺ 与 OH⁻ 聚沉蓝色絮状 Cu(OH)₂↓，避开旁观离子 Na⁺ 与 SO₄²⁻！',
    activeCation: 'Cu²⁺',
    activeAnion: 'OH⁻',
    spectatorCation: 'Na⁺',
    spectatorAnion: 'SO₄²⁻',
    productLabel: 'Cu(OH)₂↓',
    productTint: 'blue',
    pairTarget: 3,
    netEquation: 'Cu²⁺ + 2OH⁻ === Cu(OH)₂↓',
  },
];

interface Particle {
  id: number;
  label: string;
  role: 'ACTIVE_CAT' | 'ACTIVE_AN' | 'SPECTATOR';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alive: boolean;
}

interface SettlingCrystal {
  x: number;
  y: number;
  vy: number;
  rot: number;
  tint: 'white' | 'blue';
}

function createStageParticles(stage: ArenaStage): Particle[] {
  const list: Particle[] = [];
  let pid = 1;
  const push = (label: string, role: Particle['role'], count: number) => {
    for (let i = 0; i < count; i += 1) {
      const angle = (pid * 1.85) % (Math.PI * 2);
      list.push({
        id: pid,
        label,
        role,
        x: 110 + ((pid * 119) % 590),
        y: 95 + ((pid * 61) % 145),
        vx: Math.cos(angle) * 0.95,
        vy: Math.sin(angle) * 0.78,
        radius: 24,
        alive: true,
      });
      pid += 1;
    }
  };
  push(stage.activeCation, 'ACTIVE_CAT', stage.pairTarget);
  push(stage.activeAnion, 'ACTIVE_AN', stage.pairTarget);
  push(stage.spectatorCation, 'SPECTATOR', 2);
  push(stage.spectatorAnion, 'SPECTATOR', 2);
  return list;
}

export interface K3CollisionArenaGameProps {
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

export function K3CollisionArenaGame({
  completed = false,
  onMarkCompleted,
}: K3CollisionArenaGameProps) {
  const [stageIdx, setStageIdx] = useState(0);
  const [capturedPairs, setCapturedPairs] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [sfxOn, setSfxOn] = useState(true);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '在 3D 烧杯中点击一个反应阳离子，拖动光标发射静电牵引光束点击异性反应离子完成碰撞！',
  });

  const stage = ARENA_STAGES[stageIdx];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>(createStageParticles(stage));
  const crystalsRef = useRef<SettlingCrystal[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const selectedIdRef = useRef<number | null>(null);
  const capturedRef = useRef(0);

  useEffect(() => {
    particlesRef.current = createStageParticles(stage);
    crystalsRef.current = [];
    selectedIdRef.current = null;
    capturedRef.current = 0;
    setSelectedId(null);
    setCapturedPairs(0);
  }, [stage]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    capturedRef.current = capturedPairs;
  }, [capturedPairs]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frame = 0;
    const width = 840;
    const height = 310;

    const tick = () => {
      frame += 1;
      const phase = frame * 0.022;

      drawLabBackdrop(ctx, width, height);
      drawGlassBeaker(ctx, 48, 32, 744, 260, 0.85, phase);

      // 实时导电率示波器（右上角）
      const condPct = 1 - (capturedRef.current / stage.pairTarget) * 0.58;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(625, 44, 152, 46, 8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 120; i += 4) {
        const wy = 68 + Math.sin(i * 0.25 + frame * 0.16) * (10 * condPct);
        if (i === 0) ctx.moveTo(638 + i, wy);
        else ctx.lineTo(638 + i, wy);
      }
      ctx.stroke();
      ctx.fillStyle = '#93c5fd';
      ctx.font = '700 10px system-ui, sans-serif';
      ctx.fillText(`实时导电率 ${Math.round(condPct * 100)}%`, 638, 56);
      ctx.restore();

      // 沉降的 3D 晶体沉淀
      for (const cr of crystalsRef.current) {
        if (cr.y < 276) {
          cr.y += cr.vy;
          cr.rot += 0.03;
        }
        drawPrecipitateCrystal(ctx, cr.x, cr.y, 11, cr.rot, cr.tint);
      }

      const particles = particlesRef.current;
      const selectedParticle = particles.find((p) => p.alive && p.id === selectedIdRef.current);

      // 若已锁定粒子且鼠标在画布内，渲染实时静电牵引光束！
      if (selectedParticle && pointerRef.current) {
        drawElectrostaticLine(
          ctx,
          selectedParticle.x,
          selectedParticle.y,
          pointerRef.current.x,
          pointerRef.current.y,
          '#fde047',
        );
      }

      for (const p of particles) {
        if (!p.alive) continue;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 78 || p.x > 760) p.vx *= -1;
        if (p.y < 86 || p.y > 260) p.vy *= -1;

        const isSel = selectedIdRef.current === p.id;
        if (isSel) {
          ctx.save();
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 28 + Math.sin(phase * 4) * 3, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        drawSpecies3D(ctx, p.label, p.x, p.y, phase + p.id, 1.05);
      }

      sparksRef.current = stepAndDrawSparks(ctx, sparksRef.current);
      ringsRef.current = stepAndDrawRings(ctx, ringsRef.current);
      popupsRef.current = stepAndDrawPopups(ctx, popupsRef.current);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [stage.pairTarget, stageIdx]);

  const handleSelectParticle = (p: Particle) => {
    if (!p.alive) return;
    if (p.role === 'SPECTATOR') {
      setCombo(0);
      setSelectedId(null);
      playGameSfx('shield', sfxOn);
      ringsRef.current.push({
        x: p.x,
        y: p.y,
        radius: 16,
        maxRadius: 56,
        color: '#94a3b8',
        life: 22,
        maxLife: 22,
      });
      popupsRef.current.push({
        x: p.x,
        y: p.y - 20,
        text: '旁观护盾!',
        color: '#cbd5e1',
        life: 36,
        maxLife: 36,
      });
      setFeedback({
        kind: 'error',
        text: `护盾弹开！${p.label} 是旁观离子，在反应前后浓度不变，不参与实质离子反应！`,
      });
      return;
    }

    if (selectedId === null) {
      setSelectedId(p.id);
      playGameSfx('hit', sfxOn);
      setFeedback({
        kind: 'info',
        text: `已锁定 ${p.label}，拖动牵引光束点击对应的异性反应离子完成碰撞！`,
      });
      return;
    }

    const first = particlesRef.current.find((item) => item.id === selectedId && item.alive);
    if (!first || first.id === p.id) {
      setSelectedId(null);
      return;
    }

    if (first.role !== p.role) {
      first.alive = false;
      p.alive = false;
      const mx = (first.x + p.x) / 2;
      const my = (first.y + p.y) / 2;
      playGameSfx('combo', sfxOn);
      spawnSparks(
        sparksRef.current,
        mx,
        my,
        stage.productTint === 'blue'
          ? '#60a5fa'
          : stage.productTint === 'water'
            ? '#38bdf8'
            : '#f8fafc',
        22,
        4.2,
        0.07,
      );
      ringsRef.current.push({
        x: mx,
        y: my,
        radius: 12,
        maxRadius: 85,
        color: '#34d399',
        life: 30,
        maxLife: 30,
      });
      if (stage.productTint !== 'water') {
        for (let k = 0; k < 3; k += 1) {
          crystalsRef.current.push({
            x: mx + (k - 1) * 18,
            y: my,
            vy: 1.5 + Math.random() * 0.8,
            rot: Math.random() * Math.PI,
            tint: stage.productTint,
          });
        }
      }
      const nextCombo = combo + 1;
      popupsRef.current.push({
        x: mx,
        y: my - 16,
        text: `+100 ${stage.productLabel} ×${nextCombo}`,
        color: '#6ee7b7',
        life: 48,
        maxLife: 48,
      });

      const nextPairs = capturedPairs + 1;
      setCapturedPairs(nextPairs);
      setScore((s) => s + 100);
      setCombo(nextCombo);
      setSelectedId(null);
      if (nextPairs >= stage.pairTarget) {
        setFeedback({
          kind: 'success',
          text: `全部反应离子对捕获完毕！实质方程式：${stage.netEquation}，烧杯中只剩旁观离子 ${stage.spectatorCation}、${stage.spectatorAnion}。`,
        });
      } else {
        setFeedback({
          kind: 'success',
          text: `碰撞成功！生成 ${stage.productLabel}，溶液自由离子数减少，示波器导电率随之下降！`,
        });
      }
    } else {
      setSelectedId(p.id);
      playGameSfx('shield', sfxOn);
      setFeedback({
        kind: 'error',
        text: `同种离子（${first.label} 与 ${p.label}）带同种电荷相互排斥，请点击能结合生成 ${stage.productLabel} 的异性离子！`,
      });
    }
  };

  const handleCanvasMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerRef.current = {
      x: ((event.clientX - rect.left) * canvas.width) / rect.width,
      y: ((event.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * canvas.width) / rect.width;
    const y = ((event.clientY - rect.top) * canvas.height) / rect.height;

    const hit = particlesRef.current.find(
      (p) => p.alive && Math.hypot(p.x - x, p.y - y) <= p.radius + 10,
    );
    if (hit) {
      handleSelectParticle(hit);
    }
  };

  const handleQuickPair = (role: 'ACTIVE_CAT' | 'ACTIVE_AN' | 'SPECTATOR') => {
    const target = particlesRef.current.find((p) => p.alive && p.role === role);
    if (target) handleSelectParticle(target);
  };

  const handleNext = () => {
    if (stageIdx + 1 >= ARENA_STAGES.length) {
      setFinished(true);
      playGameSfx('win', sfxOn);
      onMarkCompleted?.('RES-GAME-K3');
      return;
    }
    setStageIdx((i) => i + 1);
    setFeedback({
      kind: 'info',
      text: '已切入新 3D 反应溶液，请继续牵引真正的反应离子对！',
    });
  };

  const handleRestart = () => {
    setStageIdx(0);
    setScore(0);
    setCombo(0);
    setFinished(false);
    particlesRef.current = createStageParticles(ARENA_STAGES[0]);
    crystalsRef.current = [];
    setCapturedPairs(0);
    setSelectedId(null);
    setFeedback({
      kind: 'info',
      text: '粒子捕获场已重置，请开始新一轮静电牵引！',
    });
  };

  const conductivityPct = Math.round(100 - (capturedPairs / stage.pairTarget) * 58);

  return (
    <section className={styles.shell} aria-label="K3 微观粒子捕获场小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K3 3D 静电牵引碰撞场 · 实时沉淀雪落与导电示波器</p>
          <h3 className={styles.title}>互动小游戏 · 微观粒子捕获场</h3>
          <p className={styles.subtitle}>
            用静电光束牵引 3D
            烧杯中游动的反应离子对完成碰撞，亲眼见证沉淀晶核雪落与示波器导电率下降。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            关卡 {stageIdx + 1} / {ARENA_STAGES.length}
          </span>
          <span className={`${styles.hudPill} ${styles.hudPillWarn}`}>得分 {score}</span>
          <span className={styles.hudPill}>连击 ×{combo}</span>
          <span className={styles.hudPill}>导电率 {conductivityPct}%</span>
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
          <h4 className={styles.completeTitle}>微观粒子捕获大师通关！总分 {score}</h4>
          <p className={styles.completeText}>
            你已通过实时微观碰撞验证：离子反应的实质是某些自由离子浓度减小，而旁观离子全程不变。
          </p>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={handleRestart}
          >
            再玩一局
          </button>
        </div>
      ) : (
        <div className={styles.stageFull}>
          <div className={styles.missionBanner}>
            <div>
              <p className={styles.missionTitle}>{stage.title}</p>
              <p className={styles.missionHint}>{stage.reactionDesc}</p>
            </div>
            <span className={styles.hudPill}>
              已捕获 {capturedPairs} / {stage.pairTarget} 对
            </span>
          </div>

          <div className={styles.stageCard}>
            <canvas
              ref={canvasRef}
              width={840}
              height={310}
              className={styles.canvasStage}
              style={{ height: 310 }}
              onMouseMove={handleCanvasMove}
              onMouseLeave={() => {
                pointerRef.current = null;
              }}
              onClick={handleCanvasClick}
              aria-label="实时游动离子捕获画布"
            />
            <div
              className={styles.btnRow}
              style={{ marginTop: 10, justifyContent: 'space-between' }}
            >
              <div className={styles.btnRow}>
                <button
                  type="button"
                  className={styles.btn}
                  disabled={capturedPairs >= stage.pairTarget}
                  onClick={() => handleQuickPair('ACTIVE_CAT')}
                >
                  锁定游动 {stage.activeCation}
                </button>
                <button
                  type="button"
                  className={styles.btn}
                  disabled={capturedPairs >= stage.pairTarget}
                  onClick={() => handleQuickPair('ACTIVE_AN')}
                >
                  锁定游动 {stage.activeAnion}
                </button>
                <button
                  type="button"
                  className={styles.btn}
                  disabled={capturedPairs >= stage.pairTarget}
                  onClick={() => handleQuickPair('SPECTATOR')}
                >
                  试探旁观离子（{stage.spectatorCation}/{stage.spectatorAnion}）
                </button>
              </div>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>
                提示：直接点击画布中的 3D 离子发射静电光束，或使用快捷锁定键
              </span>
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
            {capturedPairs >= stage.pairTarget && (
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={handleNext}
              >
                {stageIdx + 1 >= ARENA_STAGES.length ? '完成捕获挑战' : '进入下一溶液 →'}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
