import { useEffect, useRef, useState } from 'react';
import { drawLabBackdrop } from '../molecularRenderer';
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

interface SplitItem {
  readonly id: string;
  readonly formula: string;
  readonly canSplit: boolean;
  readonly splitForm?: string;
  readonly previewIon: string;
  readonly lockReason?: string;
}

interface ForgeLevel {
  readonly id: string;
  readonly title: string;
  readonly chemicalEq: string;
  readonly splitItems: readonly SplitItem[];
  readonly leftSpectators: readonly string[];
  readonly netLeftSpecies: readonly {
    label: string;
    ion: string;
    charge: number;
    targetCoeff: number;
  }[];
  readonly netRightSpecies: readonly {
    label: string;
    ion: string;
    charge: number;
    targetCoeff: number;
  }[];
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
        previewIon: 'CO₃²⁻',
        lockReason: '金锁反弹！CaCO₃ 是难溶固体，必须保留化学式，不能拆！',
      },
      { id: 'hcl', formula: '2HCl(aq)', canSplit: true, splitForm: '2H⁺ + 2Cl⁻', previewIon: 'H⁺' },
      {
        id: 'cacl2',
        formula: 'CaCl₂(aq)',
        canSplit: true,
        splitForm: 'Ca²⁺ + 2Cl⁻',
        previewIon: 'Ca²⁺',
      },
      {
        id: 'h2o',
        formula: 'H₂O(l)',
        canSplit: false,
        previewIon: 'H₂O',
        lockReason: '金锁反弹！H₂O 是弱电解质（难电离），不能拆！',
      },
      {
        id: 'co2',
        formula: 'CO₂↑',
        canSplit: false,
        previewIon: 'CO₂',
        lockReason: '金锁反弹！CO₂ 是气体氧化物，不能拆！',
      },
    ],
    leftSpectators: ['2Cl⁻'],
    netLeftSpecies: [
      { label: 'CaCO₃', ion: 'CO₃²⁻', charge: 0, targetCoeff: 1 },
      { label: 'H⁺', ion: 'H⁺', charge: 1, targetCoeff: 2 },
    ],
    netRightSpecies: [
      { label: 'Ca²⁺', ion: 'Ca²⁺', charge: 2, targetCoeff: 1 },
      { label: 'H₂O + CO₂↑', ion: 'CO₂', charge: 0, targetCoeff: 1 },
    ],
    finalNetEq: 'CaCO₃ + 2H⁺ === Ca²⁺ + H₂O + CO₂↑',
  },
  {
    id: 'F2',
    title: '锻造单 2 · 硫酸铜溶液与氢氧化钠溶液',
    chemicalEq: 'CuSO₄ + 2NaOH === Cu(OH)₂↓ + Na₂SO₄',
    splitItems: [
      {
        id: 'cuso4',
        formula: 'CuSO₄(aq)',
        canSplit: true,
        splitForm: 'Cu²⁺ + SO₄²⁻',
        previewIon: 'Cu²⁺',
      },
      {
        id: 'naoh',
        formula: '2NaOH(aq)',
        canSplit: true,
        splitForm: '2Na⁺ + 2OH⁻',
        previewIon: 'OH⁻',
      },
      {
        id: 'cuoh2',
        formula: 'Cu(OH)₂↓',
        canSplit: false,
        previewIon: 'Cu²⁺',
        lockReason: '金锁反弹！Cu(OH)₂ 是难溶蓝色沉淀，严禁拆成离子！',
      },
      {
        id: 'na2so4',
        formula: 'Na₂SO₄(aq)',
        canSplit: true,
        splitForm: '2Na⁺ + SO₄²⁻',
        previewIon: 'SO₄²⁻',
      },
    ],
    leftSpectators: ['2Na⁺', 'SO₄²⁻'],
    netLeftSpecies: [
      { label: 'Cu²⁺', ion: 'Cu²⁺', charge: 2, targetCoeff: 1 },
      { label: 'OH⁻', ion: 'OH⁻', charge: -1, targetCoeff: 2 },
    ],
    netRightSpecies: [{ label: 'Cu(OH)₂↓', ion: 'Cu²⁺', charge: 0, targetCoeff: 1 }],
    finalNetEq: 'Cu²⁺ + 2OH⁻ === Cu(OH)₂↓',
  },
];

interface SlashPoint {
  x: number;
  y: number;
  life: number;
}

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
  const [sfxOn, setSfxOn] = useState(true);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '阶段 ① 分子光刃切切乐：在画布中挥动光刃点击【易溶强电解质】将它劈开（难溶物/水/气体会触发金锁反弹）！',
  });

  const level = LEVELS[levelIdx];
  const requiredSplitIds = level.splitItems.filter((item) => item.canSplit).map((item) => item.id);

  const leftCharge = level.netLeftSpecies.reduce(
    (sum, sp, idx) => sum + sp.charge * (leftCoeffs[idx] ?? 1),
    0,
  );
  const rightCharge = level.netRightSpecies.reduce(
    (sum, sp, idx) => sum + sp.charge * (rightCoeffs[idx] ?? 1),
    0,
  );
  const chargeDiff = leftCharge - rightCharge;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const slashRef = useRef<SlashPoint[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const shakeRef = useRef(0);
  const tiltRef = useRef(0);
  const tiltVelRef = useRef(0);
  const laserFlashRef = useRef(0);

  const liveRef = useRef({
    level,
    stage,
    splitIds,
    deletedSpecs,
    leftCharge,
    rightCharge,
    chargeDiff,
  });
  liveRef.current = { level, stage, splitIds, deletedSpecs, leftCharge, rightCharge, chargeDiff };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frame = 0;
    const width = 820;
    const height = 240;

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
        shakeRef.current *= 0.84;
        if (shakeRef.current < 0.4) shakeRef.current = 0;
      }

      drawLabBackdrop(ctx, width, height);

      if (cur.stage === 'SPLIT') {
        const items = cur.level.splitItems;
        const gap = width / (items.length + 1);
        items.forEach((item, idx) => {
          const cx = gap * (idx + 1);
          const cy = 122 + Math.sin(t * 1.4 + idx * 1.2) * 10;
          const isSplit = cur.splitIds.includes(item.id);
          ctx.save();
          ctx.fillStyle = isSplit ? 'rgba(6, 78, 59, 0.55)' : 'rgba(23, 37, 68, 0.9)';
          ctx.strokeStyle = isSplit ? '#34d399' : '#38bdf8';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(cx - 64, cy - 42, 128, 84, 14);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          drawSpecies3D(ctx, item.previewIon, cx, cy - 12, t + idx, 0.85);
          ctx.fillStyle = isSplit ? '#6ee7b7' : '#f8fafc';
          ctx.font = '800 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(isSplit ? (item.splitForm ?? item.formula) : item.formula, cx, cy + 28);
        });
      } else if (cur.stage === 'DELETE') {
        // 左右激光狙击场
        ctx.save();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(44, 34, 320, 172, 12);
        ctx.roundRect(456, 34, 320, 172, 12);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.font = '800 22px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('===', 410, 126);
        ctx.restore();

        cur.level.leftSpectators.forEach((spec, idx) => {
          const gone = cur.deletedSpecs.includes(spec);
          const y = 92 + idx * 64;
          const ionKey = spec.includes('Cl') ? 'Cl⁻' : spec.includes('Na') ? 'Na⁺' : 'SO₄²⁻';
          ctx.save();
          ctx.globalAlpha = gone ? 0.25 : 1;
          drawSpecies3D(ctx, ionKey, 204, y, t + idx, 1.0);
          drawSpecies3D(ctx, ionKey, 616, y, t + idx, 1.0);
          if (gone) {
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 5]);
            ctx.beginPath();
            ctx.moveTo(226, y);
            ctx.lineTo(594, y);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          ctx.restore();
        });

        if (laserFlashRef.current > 0) {
          laserFlashRef.current -= 1;
          ctx.save();
          ctx.strokeStyle = '#f87171';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 16;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(204, 118);
          ctx.lineTo(616, 118);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        // 阶段 3：物理弹簧阻尼电荷天平
        const targetTilt = Math.max(-13, Math.min(13, cur.chargeDiff * -5.5));
        tiltVelRef.current += (targetTilt - tiltRef.current) * 0.09;
        tiltVelRef.current *= 0.82;
        tiltRef.current += tiltVelRef.current;

        const cx = 410;
        const pivotY = 158;
        ctx.save();
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, pivotY);
        ctx.lineTo(cx - 24, pivotY + 52);
        ctx.lineTo(cx + 24, pivotY + 52);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.translate(cx, pivotY);
        ctx.rotate((tiltRef.current * Math.PI) / 180);
        ctx.strokeStyle = cur.chargeDiff === 0 ? '#10b981' : '#f59e0b';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-250, 0);
        ctx.lineTo(250, 0);
        ctx.stroke();

        // 左托盘 + 3D 离子
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = cur.chargeDiff === 0 ? '#34d399' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-270, -72, 180, 62, 12);
        ctx.fill();
        ctx.stroke();
        cur.level.netLeftSpecies.forEach((sp, i) => {
          drawSpecies3D(ctx, sp.ion, -220 + i * 74, -42, t + i, 0.78);
        });
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '800 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          `左总电荷：${cur.leftCharge >= 0 ? `+${cur.leftCharge}` : cur.leftCharge}`,
          -180,
          -80,
        );

        // 右托盘 + 3D 离子
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = cur.chargeDiff === 0 ? '#34d399' : '#38bdf8';
        ctx.beginPath();
        ctx.roundRect(90, -72, 180, 62, 12);
        ctx.fill();
        ctx.stroke();
        cur.level.netRightSpecies.forEach((sp, i) => {
          drawSpecies3D(ctx, sp.ion, 145 + i * 70, -42, t + i, 0.78);
        });
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(
          `右总电荷：${cur.rightCharge >= 0 ? `+${cur.rightCharge}` : cur.rightCharge}`,
          180,
          -80,
        );
        ctx.restore();
      }

      // 分子光刃拖尾渲染
      const nextSlash: SlashPoint[] = [];
      for (let i = 0; i < slashRef.current.length; i += 1) {
        const pt = slashRef.current[i];
        pt.life -= 1;
        if (pt.life <= 0) continue;
        if (i > 0) {
          const prev = slashRef.current[i - 1];
          ctx.save();
          ctx.globalAlpha = pt.life / 12;
          ctx.strokeStyle = '#38bdf8';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 10;
          ctx.lineWidth = (pt.life / 12) * 5;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
          ctx.restore();
        }
        nextSlash.push(pt);
      }
      slashRef.current = nextSlash;

      sparksRef.current = stepAndDrawSparks(ctx, sparksRef.current);
      ringsRef.current = stepAndDrawRings(ctx, ringsRef.current);
      popupsRef.current = stepAndDrawPopups(ctx, popupsRef.current);
      ctx.restore();

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleClickSplit = (item: SplitItem, cx = 410, cy = 120) => {
    if (stage !== 'SPLIT') return;
    if (!item.canSplit) {
      shakeRef.current = 10;
      playGameSfx('shield', sfxOn);
      spawnSparks(sparksRef.current, cx, cy, '#fbbf24', 18, 4.0, 0.08);
      popupsRef.current.push({
        x: cx,
        y: cy - 20,
        text: '金锁反弹!',
        color: '#fcd34d',
        life: 40,
        maxLife: 40,
      });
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
    playGameSfx('hit', sfxOn);
    spawnSparks(sparksRef.current, cx, cy, '#38bdf8', 22, 4.2, 0.06);
    ringsRef.current.push({
      x: cx,
      y: cy,
      radius: 12,
      maxRadius: 72,
      color: '#34d399',
      life: 24,
      maxLife: 24,
    });
    popupsRef.current.push({
      x: cx,
      y: cy - 16,
      text: `+30 ${item.splitForm}`,
      color: '#6ee7b7',
      life: 42,
      maxLife: 42,
    });
    if (requiredSplitIds.every((id) => next.includes(id))) {
      setStage('DELETE');
      setFeedback({
        kind: 'success',
        text: '拆解完成！进入阶段 ② 激光删旁观：点击左右两侧完全相同的旁观离子将其配对消除。',
      });
    } else {
      setFeedback({
        kind: 'success',
        text: `成功劈开 ${item.formula} → ${item.splitForm}，还有易溶强电解质等待拆解！`,
      });
    }
  };

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (stage !== 'SPLIT') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    slashRef.current.push({
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
      life: 12,
    });
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (stage !== 'SPLIT') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const y = ((e.clientY - rect.top) * canvas.height) / rect.height;
    const items = level.splitItems;
    const gap = canvas.width / (items.length + 1);
    items.forEach((item, idx) => {
      const cx = gap * (idx + 1);
      if (Math.abs(x - cx) < 66 && Math.abs(y - 122) < 55) {
        handleClickSplit(item, cx, 122);
      }
    });
  };

  const handleDeleteSpectator = (spec: string) => {
    if (stage !== 'DELETE' || deletedSpecs.includes(spec)) return;
    const next = [...deletedSpecs, spec];
    setDeletedSpecs(next);
    setScore((s) => s + 40);
    laserFlashRef.current = 14;
    playGameSfx('combo', sfxOn);
    spawnSparks(sparksRef.current, 410, 118, '#f87171', 24, 4.6, 0.05);
    popupsRef.current.push({
      x: 410,
      y: 96,
      text: `⚡ 激光消除 ${spec}`,
      color: '#fca5a5',
      life: 42,
      maxLife: 42,
    });
    if (next.length >= level.leftSpectators.length) {
      setStage('BALANCE');
      setLeftCoeffs(level.netLeftSpecies.map(() => 1));
      setRightCoeffs(level.netRightSpecies.map(() => 1));
      setFeedback({
        kind: 'success',
        text: '旁观离子已全部激光消除！进入阶段 ③ 物理弹簧电荷天平：调节系数让天平锁定水平！',
      });
    } else {
      setFeedback({
        kind: 'success',
        text: `已对消双边旁观离子 ${spec}，继续消除剩余旁观离子！`,
      });
    }
  };

  const handleVerifyScale = () => {
    const leftOk = level.netLeftSpecies.every((sp, i) => (leftCoeffs[i] ?? 1) === sp.targetCoeff);
    const rightOk = level.netRightSpecies.every(
      (sp, i) => (rightCoeffs[i] ?? 1) === sp.targetCoeff,
    );
    if (leftOk && rightOk && chargeDiff === 0) {
      setStage('DONE');
      setScore((s) => s + 100);
      playGameSfx('combo', sfxOn);
      spawnSparks(sparksRef.current, 410, 140, '#34d399', 28, 4.8, 0.05);
      popupsRef.current.push({
        x: 410,
        y: 110,
        text: '+100 双守恒达成!',
        color: '#6ee7b7',
        life: 52,
        maxLife: 52,
      });
      setFeedback({
        kind: 'success',
        text: `天平锁定水平！原子与电荷双守恒，锻造成功：${level.finalNetEq}`,
      });
    } else {
      shakeRef.current = 8;
      playGameSfx('alarm', sfxOn);
      setFeedback({
        kind: 'error',
        text: `天平尚未完全达标（左电荷 ${leftCharge >= 0 ? `+${leftCharge}` : leftCharge}，右电荷 ${rightCharge >= 0 ? `+${rightCharge}` : rightCharge}），请微调系数满足原子与电荷双守恒！`,
      });
    }
  };

  const handleNext = () => {
    if (levelIdx + 1 >= LEVELS.length) {
      setFinished(true);
      playGameSfx('win', sfxOn);
      onMarkCompleted?.('RES-GAME-K5');
      return;
    }
    setLevelIdx((i) => i + 1);
    setStage('SPLIT');
    setSplitIds([]);
    setDeletedSpecs([]);
    setFeedback({
      kind: 'info',
      text: '新锻造单已就绪！请在画布中用分子光刃只劈开易溶强电解质。',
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
      text: '锻造台已重置，请重新开始三段锻造！',
    });
  };

  return (
    <section className={styles.shell} aria-label="K5 方程式锻造天平小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K5 3D 分子光刃切切乐 × 激光对消 × 弹簧物理电荷天平</p>
          <h3 className={styles.title}>互动小游戏 · 方程式锻造天平</h3>
          <p className={styles.subtitle}>
            在 60fps 锻造台中挥动光刃劈开强电解质、发射双边激光删旁观，并在弹簧电荷天平上精准配平。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            锻造单 {levelIdx + 1} / {LEVELS.length}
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
          <h4 className={styles.completeTitle}>方程式锻造大师通关！总分 {score}</h4>
          <p className={styles.completeText}>
            你已熟练通过“光刃拆解—激光删消—物理天平核查”三步亲手锻造出规范的净离子方程式。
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
                  ? '① 光刃拆解（直接点击画布或下方物质卡，仅拆易溶强电解质）'
                  : stage === 'DELETE'
                    ? '② 激光消除双边旁观离子'
                    : stage === 'BALANCE'
                      ? '③ 调节系数使物理弹簧天平水平'
                      : '④ 锻造完成'}
              </p>
            </div>
          </div>

          <div className={styles.stageCard}>
            <canvas
              ref={canvasRef}
              width={820}
              height={240}
              className={styles.canvasStage}
              style={{ height: 240 }}
              onMouseMove={handleCanvasMove}
              onClick={handleCanvasClick}
              aria-label="K5 方程式锻造实时物理画布"
            />

            {stage === 'SPLIT' && (
              <div className={styles.btnRow} style={{ marginTop: 10 }}>
                {level.splitItems.map((item) => {
                  const isSplit = splitIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.btn} ${isSplit ? styles.btnSuccess : ''}`}
                      onClick={() => handleClickSplit(item)}
                    >
                      {isSplit ? `${item.splitForm} ✓` : `✂ ${item.formula}`}
                    </button>
                  );
                })}
              </div>
            )}

            {stage === 'DELETE' && (
              <div className={styles.btnRow} style={{ marginTop: 10 }}>
                {level.leftSpectators.map((spec) => {
                  const gone = deletedSpecs.includes(spec);
                  return (
                    <button
                      key={spec}
                      type="button"
                      className={`${styles.btn} ${gone ? '' : styles.btnDanger}`}
                      disabled={gone}
                      onClick={() => handleDeleteSpectator(spec)}
                    >
                      {gone ? `已消除 ${spec}` : `⚡ 双边消除 ${spec}`}
                    </button>
                  );
                })}
              </div>
            )}

            {(stage === 'BALANCE' || stage === 'DONE') && (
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
