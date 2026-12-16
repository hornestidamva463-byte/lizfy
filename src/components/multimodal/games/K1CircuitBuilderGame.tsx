import { useEffect, useRef, useState } from 'react';
import {
  drawCircuitAndBulb,
  drawGlassBeaker,
  drawLabBackdrop,
  drawSucroseDisaccharide,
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
  readonly cation: string;
  readonly anion: string;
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
    goalText:
      '先撒入样品并闭合开关测固态，再切换“加入纯水溶解”或“高温熔融”点亮灯泡，最后锁定归类。',
    allowedStates: ['SOLID', 'AQUEOUS', 'MOLTEN'],
    conductsIn: ['AQUEOUS', 'MOLTEN'],
    carrierType: 'IONS',
    cation: 'Na⁺',
    anion: 'Cl⁻',
    verdict: 'ELECTROLYTE',
    stateHint: {
      SOLID: '固态晶格中 Na⁺ 和 Cl⁻ 被紧紧束缚，不能自由移动，灯泡不亮！',
      AQUEOUS: '水分子拆开晶格释放自由移动的 Na⁺ 和 Cl⁻，电流表偏转，灯泡明亮！',
      MOLTEN: '高温破坏离子键，熔融态出现自由移动的 Na⁺ 和 Cl⁻，灯泡明亮！',
    },
    conclusion: 'NaCl 属于化合物，在水溶液或熔融状态下能自身电离出自由移动的离子，因此是电解质。',
  },
  {
    id: 'M2',
    sampleName: '蔗糖晶体',
    formula: 'C₁₂H₂₂O₁₁',
    goalText: '撒入蔗糖并加水溶解、闭合开关，观察 3D 双环蔗糖分子是否电离，验证非电解质本质。',
    allowedStates: ['SOLID', 'AQUEOUS', 'MOLTEN'],
    conductsIn: [],
    carrierType: 'MOLECULES',
    cation: 'C₁₂H₂₂O₁₁',
    anion: 'C₁₂H₂₂O₁₁',
    verdict: 'NON_ELECTROLYTE',
    stateHint: {
      SOLID: '固态蔗糖由中性分子构成，无自由离子，灯泡熄灭。',
      AQUEOUS: '蔗糖虽能溶于水，但在水中仍以完整双环分子分散，没有自由离子，灯泡依然熄灭！',
      MOLTEN: '熔融蔗糖仍由中性分子组成，不导电，灯泡熄灭。',
    },
    conclusion: '蔗糖是化合物，在水溶液和熔融状态下均不能自身电离导电，因此是非电解质。',
  },
  {
    id: 'M3',
    sampleName: '金属铜丝',
    formula: 'Cu',
    goalText: '闭合开关观察铜丝内部高速定向流动的自由电子，识破“能导电=电解质”高频陷阱！',
    allowedStates: ['SOLID'],
    conductsIn: ['SOLID'],
    carrierType: 'ELECTRONS',
    cation: 'Cu²⁺',
    anion: 'e⁻',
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
    goalText: '先测纯态 HCl，再加入纯水制成盐酸，观察共价分子在水中瞬间电离点亮灯泡！',
    allowedStates: ['SOLID', 'AQUEOUS'],
    conductsIn: ['AQUEOUS'],
    carrierType: 'IONS',
    cation: 'H⁺',
    anion: 'Cl⁻',
    verdict: 'ELECTROLYTE',
    stateHint: {
      SOLID: '纯液态 HCl 只存在共价分子，没有自由移动的离子，灯泡不亮！',
      AQUEOUS: 'HCl 溶于水后在水分子作用下完全电离出 H⁺ 和 Cl⁻，电流飙升、灯泡亮起！',
      MOLTEN: '共价分子熔融态不电离。',
    },
    conclusion: '只要在水溶液“或”熔融状态下能自身电离的化合物就是电解质，HCl 属于强电解质。',
  },
];

interface FallingGrain {
  x: number;
  y: number;
  vy: number;
}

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
  const [doseLevel, setDoseLevel] = useState(2);
  const [testedLitOrObserved, setTestedLitOrObserved] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [sfxOn, setSfxOn] = useState(true);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '点击「撒入样品」增加浓度、切换物理状态并点击「闭合开关通电测试」，观察 3D 烧杯与实时灯泡！',
  });
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);

  const mission = MISSIONS[missionIdx];
  const isConducting = switchClosed && mission.conductsIn.includes(physState) && doseLevel > 0;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const grainsRef = useRef<FallingGrain[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const needleRef = useRef(-55);

  const stateRef = useRef({
    mission,
    physState,
    switchClosed,
    isConducting,
    doseLevel,
  });
  stateRef.current = { mission, physState, switchClosed, isConducting, doseLevel };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const width = 560;
    const height = 320;
    let frame = 0;

    const tick = () => {
      frame += 1;
      const phase = frame * 0.018;
      const cur = stateRef.current;

      drawLabBackdrop(ctx, width, height);

      // 真实玻璃烧杯
      const bx = 115;
      const by = 116;
      const bw = 310;
      const bh = 182;
      const liqTint =
        cur.physState === 'AQUEOUS'
          ? 'rgba(14, 165, 233, 0.18)'
          : cur.physState === 'MOLTEN'
            ? 'rgba(249, 115, 22, 0.22)'
            : 'rgba(51, 65, 85, 0.12)';
      const surfTint =
        cur.physState === 'MOLTEN' ? 'rgba(251, 146, 60, 0.45)' : 'rgba(125, 211, 252, 0.42)';

      drawGlassBeaker(
        ctx,
        bx,
        by,
        bw,
        bh,
        cur.physState === 'SOLID' ? 0.14 : 0.78,
        phase,
        liqTint,
        surfTint,
      );

      // 真实电路与发光灯泡（复用 molecularRenderer.ts）
      drawCircuitAndBulb(
        ctx,
        bx + 44,
        bx + bw - 44,
        46,
        by + bh - 26,
        cur.isConducting,
        cur.switchClosed,
        phase,
      );

      // 实时模拟电流表（带物理阻尼指针）
      const targetAngle = cur.isConducting
        ? cur.mission.carrierType === 'ELECTRONS'
          ? 52
          : Math.min(48, -10 + cur.doseLevel * 18)
        : -55;
      needleRef.current += (targetAngle - needleRef.current) * 0.12;
      const wobble = cur.isConducting ? Math.sin(frame * 0.25) * 1.4 : 0;

      ctx.save();
      ctx.translate(492, 92);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = cur.isConducting ? '#38bdf8' : '#475569';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 6, 22, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      ctx.save();
      ctx.translate(0, 6);
      ctx.rotate(((needleRef.current + wobble) * Math.PI) / 180);
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -22);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(0, 6, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cur.isConducting ? '#6ee7b7' : '#94a3b8';
      ctx.font = '700 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        cur.isConducting
          ? `${(0.35 * cur.doseLevel + (cur.mission.carrierType === 'ELECTRONS' ? 0.6 : 0)).toFixed(2)} A`
          : '0.00 A',
        0,
        24,
      );
      ctx.restore();

      // 撒落晶体颗粒物理下落
      const nextGrains: FallingGrain[] = [];
      for (const g of grainsRef.current) {
        g.y += g.vy;
        g.vy += 0.25;
        if (g.y >= by + 62) {
          spawnSparks(sparksRef.current, g.x, by + 62, '#7dd3fc', 6, 2.2, 0.06);
          continue;
        }
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(g.x - 3, g.y - 3, 6, 6);
        nextGrains.push(g);
      }
      grainsRef.current = nextGrains;

      // 烧杯内 3D 化学粒子建模
      const pairCount = Math.min(4, cur.doseLevel + 1);
      if (cur.mission.carrierType === 'ELECTRONS') {
        // 铜丝金属棒与高速定向移动自由电子
        ctx.save();
        const barGrad = ctx.createLinearGradient(bx + 44, 210, bx + bw - 44, 236);
        barGrad.addColorStop(0, '#92400e');
        barGrad.addColorStop(0.5, '#f59e0b');
        barGrad.addColorStop(1, '#78350f');
        ctx.fillStyle = barGrad;
        ctx.strokeStyle = '#fcd34d';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(bx + 44, 210, bw - 88, 28, 8);
        ctx.fill();
        ctx.stroke();

        for (let i = 0; i < 6; i += 1) {
          const offset = cur.isConducting ? (frame * 2.2 + i * 36) % (bw - 108) : i * 34;
          const ex = bx + 56 + offset;
          ctx.fillStyle = '#fef08a';
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = cur.isConducting ? 8 : 0;
          ctx.beginPath();
          ctx.arc(ex, 224, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (cur.mission.carrierType === 'MOLECULES') {
        // 3D 双环蔗糖分子漂浮（无自由离子）
        for (let i = 0; i < pairCount; i += 1) {
          const sx = bx + 88 + (i % 2) * 126 + Math.sin(phase + i * 1.4) * 14;
          const sy =
            cur.physState === 'SOLID'
              ? by + bh - 26 - Math.floor(i / 2) * 20
              : by + 76 + Math.floor(i / 2) * 56 + Math.cos(phase * 1.2 + i) * 10;
          drawSucroseDisaccharide(ctx, sx, sy, phase * 0.4 + i, 0.72, i === 0);
        }
      } else if (cur.physState === 'SOLID') {
        // 固态紧锁晶格（轻微热振动，不定向移动）
        const startX = bx + 106;
        const startY = by + bh - 56;
        for (let r = 0; r < 2; r += 1) {
          for (let c = 0; c < 3; c += 1) {
            const vibX = Math.sin(frame * 0.2 + r * 3 + c) * 1.1;
            const vibY = Math.cos(frame * 0.22 + c * 2) * 1.1;
            const isCat = (r + c) % 2 === 0;
            drawSpecies3D(
              ctx,
              isCat ? cur.mission.cation : cur.mission.anion,
              startX + c * 46 + vibX,
              startY + r * 32 + vibY,
              phase,
              0.78,
            );
          }
        }
      } else {
        // 水溶液 / 熔融态自由离子（闭合开关时分别向阴/阳极定向迁移！）
        for (let i = 0; i < pairCount; i += 1) {
          const drift = cur.isConducting ? (frame * 0.9 + i * 28) % 58 : Math.sin(phase + i) * 16;
          const catX = cur.isConducting ? bx + 145 - drift : bx + 115 + (i % 2) * 85 + drift;
          const catY = by + 72 + i * 28;
          const anX = cur.isConducting ? bx + 165 + drift : bx + 145 + ((i + 1) % 2) * 80 - drift;
          const anY = by + 84 + i * 26;
          drawSpecies3D(ctx, cur.mission.cation, catX, catY, phase + i, 0.84);
          drawSpecies3D(ctx, cur.mission.anion, anX, anY, phase + i, 0.84);
        }
      }

      // 粒子特效层
      sparksRef.current = stepAndDrawSparks(ctx, sparksRef.current);
      ringsRef.current = stepAndDrawRings(ctx, ringsRef.current);
      popupsRef.current = stepAndDrawPopups(ctx, popupsRef.current);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleShakeSample = () => {
    const nextDose = Math.min(4, doseLevel + 1);
    setDoseLevel(nextDose);
    playGameSfx('splash', sfxOn);
    for (let i = 0; i < 8; i += 1) {
      grainsRef.current.push({
        x: 245 + (Math.random() - 0.5) * 70,
        y: 92 - Math.random() * 24,
        vy: 1.5 + Math.random() * 1.5,
      });
    }
    popupsRef.current.push({
      x: 270,
      y: 120,
      text: `浓度提升 Lv.${nextDose}`,
      color: '#7dd3fc',
      life: 38,
      maxLife: 38,
    });
  };

  const handleStateChange = (next: PhysicalState) => {
    setPhysState(next);
    playGameSfx('splash', sfxOn);
    ringsRef.current.push({
      x: 270,
      y: 205,
      radius: 16,
      maxRadius: 95,
      color: next === 'MOLTEN' ? '#fb923c' : '#38bdf8',
      life: 28,
      maxLife: 28,
    });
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
      const willConduct = mission.conductsIn.includes(physState);
      playGameSfx(willConduct ? 'hit' : 'splash', sfxOn);
      if (willConduct) {
        spawnSparks(sparksRef.current, 270, 46, '#fde047', 16, 3.2, 0.04);
      }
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
      playGameSfx('shield', sfxOn);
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
      playGameSfx('combo', sfxOn);
      spawnSparks(sparksRef.current, 270, 180, '#34d399', 24, 4.2, 0.06);
      popupsRef.current.push({
        x: 270,
        y: 165,
        text: '+100 判定精准!',
        color: '#6ee7b7',
        life: 48,
        maxLife: 48,
      });
      setFeedback({
        kind: 'success',
        text: `实验判定正确！${mission.conclusion}`,
      });
    } else {
      setStreak(0);
      playGameSfx('alarm', sfxOn);
      setFeedback({
        kind: 'error',
        text: `再结合 3D 烧杯里的微粒想想：${mission.stateHint[physState]}（提示：电解质/非电解质前提必须是“化合物”！）`,
      });
    }
  };

  const handleNext = () => {
    if (missionIdx + 1 >= MISSIONS.length) {
      setFinished(true);
      playGameSfx('win', sfxOn);
      onMarkCompleted?.('RES-GAME-K1');
      return;
    }
    setMissionIdx((i) => i + 1);
    setPhysState('SOLID');
    setSwitchClosed(false);
    setDoseLevel(2);
    setTestedLitOrObserved(false);
    setLocked(false);
    setFeedback({
      kind: 'info',
      text: '新样品已装入 3D 烧杯，请撒入样品、切换状态并闭合开关实测。',
    });
  };

  const handleRestart = () => {
    setMissionIdx(0);
    setPhysState('SOLID');
    setSwitchClosed(false);
    setDoseLevel(2);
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

  return (
    <section className={styles.shell} aria-label="K1 导电电路点亮师小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K1 3D 实时物理电路沙盒 · PhET 风格导电实验</p>
          <h3 className={styles.title}>互动小游戏 · 导电电路点亮师</h3>
          <p className={styles.subtitle}>
            撒入 3D 晶体、切换物理状态并闭合开关，实时观测灯泡光芒、弹簧电流表与微观离子/电子迁移。
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            关卡 {missionIdx + 1} / {MISSIONS.length}
          </span>
          <span className={`${styles.hudPill} ${styles.hudPillWarn}`}>得分 {score}</span>
          <span className={styles.hudPill}>连击 ×{streak}</span>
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
            <div className={styles.stageCard}>
              <canvas
                ref={canvasRef}
                width={560}
                height={320}
                className={styles.svgStage}
                aria-label={`${mission.sampleName} 3D 实时导电实验画布`}
              />
            </div>

            <div className={styles.panelCard}>
              <div>
                <p className={styles.sectionLabel}>步骤 1 · 撒入样品与调节状态</p>
                <div className={styles.btnRow} style={{ marginTop: 8 }}>
                  <button type="button" className={styles.btn} onClick={handleShakeSample}>
                    🧂 撒入样品（Lv.{doseLevel}）
                  </button>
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
                <p className={styles.sectionLabel}>步骤 2 · 操作电路闸刀开关</p>
                <div className={styles.btnRow} style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className={`${styles.btn} ${switchClosed ? styles.btnAmber : styles.btnPrimary}`}
                    onClick={handleToggleSwitch}
                  >
                    {switchClosed ? '⚡ 断开开关' : '⚡ 闭合开关通电测试'}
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
