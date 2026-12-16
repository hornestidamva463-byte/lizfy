import { useEffect, useRef, useState } from 'react';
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
  readonly productColor: string;
  readonly pairTarget: number;
  readonly netEquation: string;
}

const ARENA_STAGES: readonly ArenaStage[] = [
  {
    id: 'A1',
    title: '沉淀捕获场：BaCl₂ + Na₂SO₄',
    reactionDesc:
      '在流动的溶液中依次点击游动的 Ba²⁺ 与 SO₄²⁻ 将它们牵引碰撞，避开旁观离子 Na⁺ 与 Cl⁻！',
    activeCation: 'Ba²⁺',
    activeAnion: 'SO₄²⁻',
    spectatorCation: 'Na⁺',
    spectatorAnion: 'Cl⁻',
    productLabel: 'BaSO₄↓',
    productColor: '#f8fafc',
    pairTarget: 3,
    netEquation: 'Ba²⁺ + SO₄²⁻ === BaSO₄↓',
  },
  {
    id: 'A2',
    title: '中和捕获场：稀盐酸 + NaOH',
    reactionDesc: '精准锁定并牵引 H⁺ 与 OH⁻ 碰撞合成水分子，观察溶液导电率如何随反应下降！',
    activeCation: 'H⁺',
    activeAnion: 'OH⁻',
    spectatorCation: 'Na⁺',
    spectatorAnion: 'Cl⁻',
    productLabel: 'H₂O',
    productColor: '#38bdf8',
    pairTarget: 3,
    netEquation: 'H⁺ + OH⁻ === H₂O',
  },
  {
    id: 'A3',
    title: '蓝色絮状沉淀场：CuSO₄ + NaOH',
    reactionDesc: '捕获蓝色的 Cu²⁺ 与 OH⁻ 触发沉淀结晶，不要误点旁观离子 Na⁺ 和 SO₄²⁻！',
    activeCation: 'Cu²⁺',
    activeAnion: 'OH⁻',
    spectatorCation: 'Na⁺',
    spectatorAnion: 'SO₄²⁻',
    productLabel: 'Cu(OH)₂↓',
    productColor: '#60a5fa',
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

interface Burst {
  x: number;
  y: number;
  label: string;
  color: string;
  ttl: number;
}

function createStageParticles(stage: ArenaStage): Particle[] {
  const list: Particle[] = [];
  let pid = 1;
  const push = (label: string, role: Particle['role'], count: number) => {
    for (let i = 0; i < count; i += 1) {
      const angle = (pid * 1.7) % (Math.PI * 2);
      list.push({
        id: pid,
        label,
        role,
        x: 70 + ((pid * 137) % 690),
        y: 55 + ((pid * 73) % 195),
        vx: Math.cos(angle) * 0.75,
        vy: Math.sin(angle) * 0.65,
        radius: 22,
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
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '在下方动态微观场中点击一个反应阳离子，再点击对应的反应阴离子完成牵引碰撞！',
  });

  const stage = ARENA_STAGES[stageIdx];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>(createStageParticles(stage));
  const burstsRef = useRef<Burst[]>([]);
  const selectedIdRef = useRef<number | null>(null);

  useEffect(() => {
    particlesRef.current = createStageParticles(stage);
    burstsRef.current = [];
    selectedIdRef.current = null;
    setSelectedId(null);
    setCapturedPairs(0);
  }, [stage]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const width = 840;
    const height = 300;

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      // 背景烧杯网格
      ctx.fillStyle = '#081122';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 40; gy < height; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      const particles = particlesRef.current;
      for (const p of particles) {
        if (!p.alive) continue;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < p.radius + 10 || p.x > width - p.radius - 10) p.vx *= -1;
        if (p.y < p.radius + 10 || p.y > height - p.radius - 10) p.vy *= -1;

        const isSel = selectedIdRef.current === p.id;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        if (p.role === 'ACTIVE_CAT') {
          ctx.fillStyle = '#0284c7';
          ctx.strokeStyle = isSel ? '#fde047' : '#7dd3fc';
        } else if (p.role === 'ACTIVE_AN') {
          ctx.fillStyle = '#059669';
          ctx.strokeStyle = isSel ? '#fde047' : '#6ee7b7';
        } else {
          ctx.fillStyle = '#334155';
          ctx.strokeStyle = '#94a3b8';
        }
        ctx.lineWidth = isSel ? 4 : 2;
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.label, p.x, p.y);
        ctx.restore();
      }

      // 碰撞产物爆闪
      burstsRef.current = burstsRef.current
        .map((b) => ({ ...b, ttl: b.ttl - 1 }))
        .filter((b) => b.ttl > 0);
      for (const b of burstsRef.current) {
        const alpha = Math.min(1, b.ttl / 30);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 34 - b.ttl * 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = b.color;
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, b.x, b.y - 4);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [stageIdx]);

  const handleSelectParticle = (p: Particle) => {
    if (!p.alive) return;
    if (p.role === 'SPECTATOR') {
      setCombo(0);
      setSelectedId(null);
      setFeedback({
        kind: 'error',
        text: `护盾弹开！${p.label} 是旁观离子，在反应前后浓度不变，不参与实质离子反应！`,
      });
      return;
    }

    if (selectedId === null) {
      setSelectedId(p.id);
      setFeedback({
        kind: 'info',
        text: `已锁定 ${p.label}，现在点击与它发生反应的异性离子完成牵引碰撞！`,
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
      burstsRef.current.push({
        x: (first.x + p.x) / 2,
        y: (first.y + p.y) / 2,
        label: stage.productLabel,
        color: stage.productColor,
        ttl: 55,
      });
      const nextPairs = capturedPairs + 1;
      setCapturedPairs(nextPairs);
      setScore((s) => s + 100);
      setCombo((c) => c + 1);
      setSelectedId(null);
      if (nextPairs >= stage.pairTarget) {
        setFeedback({
          kind: 'success',
          text: `全部反应离子对捕获完毕！实质方程式：${stage.netEquation}，烧杯中只剩旁观离子 ${stage.spectatorCation}、${stage.spectatorAnion}。`,
        });
      } else {
        setFeedback({
          kind: 'success',
          text: `碰撞成功！生成 ${stage.productLabel}，溶液自由离子数减少，导电率随之下降！`,
        });
      }
    } else {
      setSelectedId(p.id);
      setFeedback({
        kind: 'error',
        text: `同种离子（${first.label} 与 ${p.label}）带同种电荷相互排斥，请点击能结合生成 ${stage.productLabel} 的异性离子！`,
      });
    }
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;

    const hit = particlesRef.current.find(
      (p) => p.alive && Math.hypot(p.x - x, p.y - y) <= p.radius + 8,
    );
    if (hit) {
      handleSelectParticle(hit);
    }
  };

  const handleQuickPair = (role: 'ACTIVE_CAT' | 'ACTIVE_AN' | 'SPECTATOR') => {
    const target = particlesRef.current.find((p) => p.alive && p.role === role);
    if (target) {
      handleSelectParticle(target);
    }
  };

  const handleNext = () => {
    if (stageIdx + 1 >= ARENA_STAGES.length) {
      setFinished(true);
      onMarkCompleted?.('RES-GAME-K3');
      return;
    }
    setStageIdx((i) => i + 1);
    setFeedback({
      kind: 'info',
      text: '已切入新反应溶液，请继续牵引真正的反应离子对！',
    });
  };

  const handleRestart = () => {
    setStageIdx(0);
    setScore(0);
    setCombo(0);
    setFinished(false);
    particlesRef.current = createStageParticles(ARENA_STAGES[0]);
    setCapturedPairs(0);
    setSelectedId(null);
    setFeedback({
      kind: 'info',
      text: '粒子捕获场已重置，请开始新一轮牵引！',
    });
  };

  const conductivityPct = Math.round(100 - (capturedPairs / stage.pairTarget) * 58);

  return (
    <section className={styles.shell} aria-label="K3 微观粒子捕获场小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K3 专属实时 Canvas 物理互动游戏</p>
          <h3 className={styles.title}>互动小游戏 · 微观粒子捕获场</h3>
          <p className={styles.subtitle}>
            直接点击烧杯中游动的反应离子完成配对碰撞，亲眼见证离子浓度与导电率下降的反应实质。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            关卡 {stageIdx + 1} / {ARENA_STAGES.length}
          </span>
          <span className={`${styles.hudPill} ${styles.hudPillWarn}`}>得分 {score}</span>
          <span className={styles.hudPill}>连击 ×{combo}</span>
          <span className={styles.hudPill}>导电率 {conductivityPct}%</span>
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
              height={300}
              className={styles.canvasStage}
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
                提示：可直接点击画布中的粒子，也可使用快捷锁定键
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
