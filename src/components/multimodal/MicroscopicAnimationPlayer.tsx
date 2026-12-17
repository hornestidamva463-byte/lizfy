import { useEffect, useMemo, useRef, useState } from 'react';
import styles from '../../styles/multimodal.module.css';
import { renderScientificScene } from './sceneEngines';

interface ActConfig {
  readonly index: number;
  readonly label: string;
  readonly subtitle: string;
  readonly formula: string;
}

interface TopicSceneConfig {
  readonly title: string;
  readonly eyebrow: string;
  readonly resourceId: string;
  readonly hasHydrationToggle: boolean;
  readonly legend: readonly { readonly label: string; readonly color: string }[];
  readonly acts: readonly ActConfig[];
}

const SCENE_CONFIGS: Readonly<Record<string, TopicSceneConfig>> = {
  K1: {
    title: '电解质与非电解质导电微观对比剧场',
    eyebrow: 'K1 真实机理微观动画 · 离子迁移与外电路电子流',
    resourceId: 'RES-ANIM-K1',
    hasHydrationToggle: true,
    legend: [
      { label: 'Na⁺ 水合阳离子（r≈102 pm，向阴极迁移）', color: '#38bdf8' },
      { label: 'Cl⁻ 水合阴离子（r≈181 pm，向阳极迁移）', color: '#4ade80' },
      { label: '蔗糖双环分子 C₁₂H₂₂O₁₁（中性无定向迁移）', color: '#c084fc' },
      { label: '外电路自由电子 e⁻', color: '#fde047' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 断开开关',
        subtitle:
          '左侧烧杯为 NaCl 水溶液（存在自由移动的水合 Na⁺ 与水合 Cl⁻），右侧烧杯为蔗糖水溶液（双环中性分子）。断开开关时两杯微粒均仅做无规则热运动。',
        formula: '对比体系：NaCl(aq) 电解质溶液 vs C₁₂H₂₂O₁₁(aq) 非电解质溶液',
      },
      {
        index: 1,
        label: '第 2 幕 · 闭合导电',
        subtitle:
          '闭合开关形成电场：左侧水合 Na⁺ 定向移向阴极（−）、水合 Cl⁻ 定向移向阳极（+），外电路形成持续电子流，钨丝灯泡瞬间点亮！',
        formula: '溶液导电本质 = 存在自由移动的离子并在电场下定向迁移',
      },
      {
        index: 2,
        label: '第 3 幕 · 非电解质',
        subtitle:
          '右侧蔗糖（C₁₂H₂₂O₁₁）由六元葡萄糖环与五元果糖环构成，在水中仍以完整中性分子存在，无法电离出离子，外电路无电流，灯泡不亮。',
        formula: 'C₁₂H₂₂O₁₁(aq)：分子完整分散，不电离、不导电',
      },
      {
        index: 3,
        label: '第 4 幕 · 概念辨析',
        subtitle:
          '牢记两大前提：电解质必须是化合物，且能在水溶液或熔融状态下“自身电离”。金属铜是单质、NaCl 溶液是混合物，均不属于电解质。',
        formula: '判定公式：化合物 + 水溶液或熔融态自身电离 = 电解质',
      },
    ],
  },
  K2: {
    title: 'NaCl 晶体水合电离微观剧场',
    eyebrow: 'K2 真实机理微观动画 · 三维晶格与极性水合壳层',
    resourceId: 'RES-ANIM-K2',
    hasHydrationToggle: true,
    legend: [
      { label: 'Na⁺ 钠离子（r≈102 pm，O 端朝内水合）', color: '#38bdf8' },
      { label: 'Cl⁻ 氯离子（r≈181 pm，H 端朝内水合）', color: '#4ade80' },
      { label: 'H₂O 折线型极性分子（104.5°，O δ⁻ / H δ⁺）', color: '#ef4444' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 立体晶格',
        subtitle:
          '干燥 NaCl 晶体中，半径较小的 Na⁺（约 102 pm）与较大的 Cl⁻（约 181 pm）按 1:1 交替排列成三维立方晶格，仅在平衡位置微幅热振动，无法自由移动。',
        formula: 'NaCl(s)：阴阳离子被强静电引力束缚在晶格中，固体不导电',
      },
      {
        index: 1,
        label: '第 2 幕 · 偶极靠近',
        subtitle:
          '加入水后，键角约 104.5° 的极性水分子包围晶格边角：带部分负电（δ⁻）的氧端朝向 Na⁺，带部分正电（δ⁺）的氢端朝向 Cl⁻，产生离子-偶极静电吸引。',
        formula: '离子-偶极作用削弱晶格表层低配位离子的静电束缚',
      },
      {
        index: 2,
        label: '第 3 幕 · 拉扯脱离',
        subtitle:
          '晶格棱角处配位数最低的离子率先被水分子逐个拉离晶格表面，并迅速被 5—6 个定向排列的水分子严密包裹，形成稳定的水合钠离子与水合氯离子。',
        formula: '电离不需要通电！溶于水或受热熔融即可自发发生',
      },
      {
        index: 3,
        label: '第 4 幕 · 自由扩散',
        subtitle:
          '晶体完全溶解，水合离子在溶液中自由扩散移动，溶液因此能够导电。书写电离方程式时省略水合壳层，直接写出自由移动的离子。',
        formula: 'NaCl === Na⁺ + Cl⁻',
      },
    ],
  },
  K3: {
    title: 'BaCl₂ 与 Na₂SO₄ 离子反应微观实质',
    eyebrow: 'K3 真实机理微观动画 · 四面体 SO₄²⁻ 碰撞与晶核沉降',
    resourceId: 'RES-ANIM-K3',
    hasHydrationToggle: true,
    legend: [
      { label: 'Ba²⁺ 钡离子（参与反应）', color: '#f59e0b' },
      { label: 'SO₄²⁻ 正四面体硫酸根（中心硫 + 4 氧）', color: '#eab308' },
      { label: 'Na⁺ / Cl⁻ 旁观离子（数目不变）', color: '#38bdf8' },
      { label: 'BaSO₄ 白色多面体微晶沉淀', color: '#f8fafc' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 混合前',
        subtitle:
          '混合前，BaCl₂ 溶液提供自由移动的 Ba²⁺ 和 Cl⁻，Na₂SO₄ 溶液提供自由移动的 Na⁺ 和正四面体构型的 SO₄²⁻，两溶液均澄清透明。',
        formula: 'BaCl₂ === Ba²⁺ + 2Cl⁻ ；Na₂SO₄ === 2Na⁺ + SO₄²⁻',
      },
      {
        index: 1,
        label: '第 2 幕 · 碰撞成核',
        subtitle:
          '两溶液混合瞬间，Ba²⁺ 与正四面体 SO₄²⁻ 在强静电吸引下脱去部分水合层并碰撞结合，形成 BaSO₄ 离子对与初级晶核。',
        formula: 'Ba²⁺ + SO₄²⁻ === BaSO₄↓',
      },
      {
        index: 2,
        label: '第 3 幕 · 晶体沉降',
        subtitle:
          '微晶核不断聚集生长为难溶的白色 BaSO₄ 多面体晶体颗粒，在重力作用下沉降到烧杯底部；上方溶液中 Ba²⁺ 和 SO₄²⁻ 浓度骤降。',
        formula: '宏观现象（人教版实验 1-3）：迅速生成白色沉淀',
      },
      {
        index: 3,
        label: '第 4 幕 · 旁观离子',
        subtitle:
          '对比反应前后自由离子计数：Ba²⁺ 和 SO₄²⁻ 由 4 降至 0，而水合 Na⁺ 和水合 Cl⁻ 始终保持 4→4 自由游动，它们是不参与反应的“旁观离子”。',
        formula: '净离子方程式只保留真正发生变化的离子：Ba²⁺ + SO₄²⁻ === BaSO₄↓',
      },
    ],
  },
  K4: {
    title: '离子反应发生的三大条件微观总览',
    eyebrow: 'K4 真实机理微观动画 · 沉淀 / 气泡 / 中和放热',
    resourceId: 'RES-ANIM-K4',
    hasHydrationToggle: false,
    legend: [
      { label: 'AgCl↓ 白色微晶沉淀', color: '#e2e8f0' },
      { label: 'CO₃²⁻ 平面三角形 + H⁺ → 直线型 CO₂↑ 气泡', color: '#38bdf8' },
      { label: 'H⁺ + OH⁻ → 折线型 H₂O（放热波纹）', color: '#ef4444' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 生成沉淀',
        subtitle:
          '条件一：生成难溶物。Ag⁺ 与 Cl⁻ 结合成不溶于酸的白色 AgCl 微晶并持续沉降，使自由离子浓度显著减小。',
        formula: 'Ag⁺ + Cl⁻ === AgCl↓',
      },
      {
        index: 1,
        label: '第 2 幕 · 放出气体',
        subtitle:
          '条件二：生成气体。两个 H⁺ 质子进攻平面三角形 CO₃²⁻ 生成不稳定 H₂CO₃，迅速分解为 H₂O 与直线型 O=C=O 分子，聚集成气泡上浮逸出。',
        formula: 'CO₃²⁻ + 2H⁺ === H₂O + CO₂↑',
      },
      {
        index: 2,
        label: '第 3 幕 · 生成水',
        subtitle:
          '条件三：生成难电离的物质（如水）。H⁺ 质子直接与 OH⁻ 结合形成稳定的折线型 H₂O 分子，并伴随中和放热波纹。',
        formula: 'H⁺ + OH⁻ === H₂O',
      },
      {
        index: 3,
        label: '第 4 幕 · 本质规律',
        subtitle:
          '三支反应管共同揭示同一微观规律：只要能让溶液中某些自由移动离子的浓度显著减小，复分解型离子反应就能发生！',
        formula: '总规律：向着某些离子浓度减小的方向进行',
      },
    ],
  },
  K6: {
    title: 'CaCO₃ 与稀盐酸固液界面反应 & 写拆删查联动',
    eyebrow: 'K6 真实机理微观动画 · 固液界面实景对照四步法',
    resourceId: 'RES-ANIM-K6',
    hasHydrationToggle: false,
    legend: [
      { label: '固体 CaCO₃ 晶格（难溶不拆）', color: '#2dd4bf' },
      { label: 'H⁺ 进攻表层 CO₃²⁻ 生成 CO₂↑ 气泡', color: '#ef4444' },
      { label: 'Cl⁻ 全程游离（第 3 步删去）', color: '#4ade80' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 写',
        subtitle:
          '观察烧杯底部：大理石 CaCO₃ 以固体晶格形式存在，H⁺ 直接进攻表层 CO₃²⁻ 产生大量 CO₂ 气泡。先写出配平的化学方程式。',
        formula: 'CaCO₃ + 2HCl === CaCl₂ + H₂O + CO₂↑',
      },
      {
        index: 1,
        label: '第 2 幕 · 拆',
        subtitle:
          '对照固液界面理解“拆”：固体 CaCO₃、H₂O、CO₂↑ 在溶液中均不以自由离子存在，必须保留化学式；强酸 HCl 和可溶盐 CaCl₂ 拆成离子。',
        formula: 'CaCO₃ + 2H⁺ + 2Cl⁻ === Ca²⁺ + 2Cl⁻ + H₂O + CO₂↑',
      },
      {
        index: 2,
        label: '第 3 幕 · 删',
        subtitle:
          '注意上方被淡化的绿色 Cl⁻：它在液相中全程游离、未参与界面反应，将左右两侧的 2Cl⁻ 等量删去。',
        formula: 'CaCO₃ + 2H⁺ === Ca²⁺ + H₂O + CO₂↑',
      },
      {
        index: 3,
        label: '第 4 幕 · 查',
        subtitle:
          '最后核对双守恒：原子守恒（Ca:1, C:1, O:3, H:2）且电荷守恒（左 +2 = 右 +2），并确认气体符号 ↑ 无误！',
        formula: '左电荷 +2 === 右电荷 +2（原子与电荷双守恒 ✓）',
      },
    ],
  },
  K5: {
    title: '离子共存微观冲突与有色水合离子实景',
    eyebrow: 'K5 真实机理微观动画 · 冲突反应与典型有色离子',
    resourceId: 'RES-ANIM-K5',
    hasHydrationToggle: false,
    legend: [
      { label: 'K⁺ / Na⁺ / Cl⁻ 安全共存', color: '#4ade80' },
      { label: 'Ba²⁺+SO₄²⁻ 沉淀 / H⁺+CO₃²⁻ 气泡冲突', color: '#f87171' },
      { label: 'Cu²⁺(蓝) / Fe³⁺(黄) / Fe²⁺(浅绿) / MnO₄⁻(紫红)', color: '#60a5fa' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 和平共存',
        subtitle:
          '在无色中性溶液中，K⁺、Na⁺、Cl⁻、NO₃⁻ 之间既不生成沉淀，也不产生气体或难电离物质，能够长期稳定大量共存。',
        formula: '共存前提：任意两两组合均不发生离子反应',
      },
      {
        index: 1,
        label: '第 2 幕 · 沉淀冲突',
        subtitle:
          '当 Ba²⁺ 与正四面体 SO₄²⁻ 同处一溶液，静电力驱使二者迅速结合并析出白色 BaSO₄↓ 微晶，不能大量共存。',
        formula: '高频沉淀冲突：Ba²⁺+SO₄²⁻、Ag⁺+Cl⁻、Cu²⁺+OH⁻',
      },
      {
        index: 2,
        label: '第 3 幕 · 酸碱气体',
        subtitle:
          '强酸性溶液（含大量 H⁺）中若加入 CO₃²⁻ 或 HCO₃⁻，质子立刻进攻产生直线型 CO₂↑ 气泡逸出，不能大量共存。',
        formula: 'H⁺ + CO₃²⁻ → H₂O + CO₂↑ ；H⁺ + OH⁻ → H₂O',
      },
      {
        index: 3,
        label: '第 4 幕 · 有色离子',
        subtitle:
          '审题见到“无色透明溶液”时，必须直接排除四类特征有色离子：蓝色 [Cu(H₂O)₆]²⁺、棕黄色 Fe³⁺、浅绿色 Fe²⁺ 与紫红色四面体 MnO₄⁻！',
        formula: '无色溶液必排：Cu²⁺(蓝)、Fe³⁺(黄)、Fe²⁺(浅绿)、MnO₄⁻(紫红)',
      },
    ],
  },
  K7: {
    title: '“一式代一类”实质与六维正误诊断透视',
    eyebrow: 'K7 真实机理微观动画 · 强酸强碱中和边界与守恒校验',
    resourceId: 'RES-ANIM-K7',
    hasHydrationToggle: false,
    legend: [
      { label: '合格：H⁺ + OH⁻ = H₂O（强酸强碱生成可溶盐）', color: '#4ade80' },
      { label: '拦截：Ba(OH)₂ + H₂SO₄ 漏写 BaSO₄↓ 与配比', color: '#f87171' },
      { label: '电荷与原子双守恒天平实时扫描', color: '#38bdf8' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 一式代一类',
        subtitle:
          '对比 HCl+NaOH 与 HNO₃+KOH 两个烧杯：虽然溶质不同，但实际反应粒子都是 H⁺ 与 OH⁻ 结合成 H₂O，故同用 H⁺ + OH⁻ = H₂O 表示。',
        formula: 'H⁺ + OH⁻ === H₂O（强酸 + 强碱 → 可溶性盐 + H₂O）',
      },
      {
        index: 1,
        label: '第 2 幕 · 边界反例',
        subtitle:
          '若换成 Ba(OH)₂ 与稀 H₂SO₄，除了生成水外，Ba²⁺ 与 SO₄²⁻ 还会同步析出白色 BaSO₄↓，因此绝不能简化成 H⁺ + OH⁻ = H₂O！',
        formula: 'Ba²⁺ + 2OH⁻ + 2H⁺ + SO₄²⁻ === BaSO₄↓ + 2H₂O',
      },
      {
        index: 2,
        label: '第 3 幕 · 拆写透视',
        subtitle:
          '弱酸（CH₃COOH）、难溶碱（Cu(OH)₂）和难溶盐（CaCO₃）在溶液中几乎不以自由离子存在，若强行拆写立即触发红灯拦截。',
        formula: 'CH₃COOH + OH⁻ === CH₃COO⁻ + H₂O（弱酸保留分子式）',
      },
      {
        index: 3,
        label: '第 4 幕 · 双守恒终检',
        subtitle:
          '最后把方程式放上原子与电荷双天平：Fe + 2H⁺ = Fe³⁺ + H₂↑ 左电荷 +2 ≠ 右电荷 +3 且违背事实，修正为 Fe²⁺ 后天平完全水平！',
        formula: 'Fe + 2H⁺ === Fe²⁺ + H₂↑（左 +2 === 右 +2 ✓）',
      },
    ],
  },
};

export interface MicroscopicAnimationPlayerProps {
  readonly topicId: string;
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

export function MicroscopicAnimationPlayer({
  topicId,
  completed = false,
  onMarkCompleted,
}: MicroscopicAnimationPlayerProps) {
  const normalized = topicId.trim().toUpperCase();
  const scene = useMemo(() => SCENE_CONFIGS[normalized] ?? SCENE_CONFIGS.K2, [normalized]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [actIndex, setActIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [phase, setPhase] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showHydration, setShowHydration] = useState(true);
  const [showLabels, setShowLabels] = useState(true);

  useEffect(() => {
    setActIndex(0);
    setPhase(0);
    setIsPlaying(true);
  }, [normalized]);

  useEffect(() => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const act = scene.acts[actIndex];
      const utter = new SpeechSynthesisUtterance(`${act.label}。${act.subtitle}`);
      utter.lang = 'zh-CN';
      utter.rate = speed;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors in restricted environments
    }
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [voiceEnabled, actIndex, scene, speed]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (currentPhase: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      let ctx: CanvasRenderingContext2D | null;
      try {
        ctx = canvas.getContext('2d');
      } catch {
        ctx = null;
      }
      if (!ctx) return;

      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      const cssWidth = canvas.clientWidth || 760;
      const cssHeight = canvas.clientHeight || 440;
      if (
        canvas.width !== Math.round(cssWidth * dpr) ||
        canvas.height !== Math.round(cssHeight * dpr)
      ) {
        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      renderScientificScene(ctx, {
        width: cssWidth,
        height: cssHeight,
        topicId: normalized,
        act: actIndex,
        phase: currentPhase,
        showHydration,
        showLabels,
      });
      ctx.restore();
    };

    drawFrame(phase);

    if (!isPlaying) {
      return undefined;
    }

    let localPhase = phase;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      localPhase += dt * 0.18 * speed;
      if (localPhase >= 1) {
        localPhase = 0;
        setActIndex((prev) => (prev + 1) % scene.acts.length);
      }
      setPhase(localPhase);
      drawFrame(localPhase);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed, actIndex, normalized, scene.acts.length, showHydration, showLabels]);

  const currentAct = scene.acts[actIndex] ?? scene.acts[0];

  const handleReplay = () => {
    setActIndex(0);
    setPhase(0);
    setIsPlaying(true);
  };

  return (
    <section className={styles.stageCard} aria-label={scene.title}>
      <div className={styles.stageHeader}>
        <div>
          <p className={styles.stageEyebrow}>{scene.eyebrow}</p>
          <h3 className={styles.stageTitle}>{scene.title}</h3>
        </div>
        <div className={styles.stageMetaRow}>
          <span className={styles.stageBadge}>
            第 {actIndex + 1} / {scene.acts.length} 幕
          </span>
          {completed && (
            <span className={`${styles.stageBadge} ${styles.stageBadgeDone}`}>已完成观看</span>
          )}
        </div>
      </div>

      <div className={styles.canvasShell}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          role="img"
          aria-label={`${scene.title}动态微观演示画布`}
        />
      </div>

      <div className={styles.subtitleBar} aria-live="polite">
        <span className={styles.subtitleAct}>{currentAct.label}</span>
        <p className={styles.subtitleText}>{currentAct.subtitle}</p>
        <span className={styles.formulaTag}>{currentAct.formula}</span>
      </div>

      <div className={styles.actTabs} role="tablist" aria-label="动画教学分幕">
        {scene.acts.map((act) => (
          <button
            key={act.label}
            type="button"
            role="tab"
            aria-selected={actIndex === act.index}
            className={`${styles.actTab} ${actIndex === act.index ? styles.actTabActive : ''}`}
            onClick={() => {
              setActIndex(act.index);
              setPhase(0);
            }}
          >
            {act.label}
          </button>
        ))}
      </div>

      <div className={styles.controlsRow}>
        <div className={styles.controlGroup}>
          <button
            type="button"
            className={`${styles.controlBtn} ${styles.controlBtnPrimary}`}
            onClick={() => setIsPlaying((prev) => !prev)}
          >
            {isPlaying ? '暂停动画' : '播放动画'}
          </button>
          <button type="button" className={styles.controlBtn} onClick={handleReplay}>
            从第 1 幕重播
          </button>
          {([0.5, 1, 1.5] as const).map((rate) => (
            <button
              key={rate}
              type="button"
              className={`${styles.controlBtn} ${speed === rate ? styles.controlBtnActive : ''}`}
              aria-pressed={speed === rate}
              onClick={() => setSpeed(rate)}
            >
              {rate}x
            </button>
          ))}
          {scene.hasHydrationToggle && (
            <button
              type="button"
              className={`${styles.controlBtn} ${showHydration ? styles.controlBtnActive : ''}`}
              aria-pressed={showHydration}
              onClick={() => setShowHydration((prev) => !prev)}
            >
              {showHydration ? '隐藏水合壳层' : '显示水合壳层'}
            </button>
          )}
          <button
            type="button"
            className={`${styles.controlBtn} ${showLabels ? styles.controlBtnActive : ''}`}
            aria-pressed={showLabels}
            onClick={() => setShowLabels((prev) => !prev)}
          >
            {showLabels ? '隐藏微粒标注' : '显示微粒标注'}
          </button>
          <button
            type="button"
            className={`${styles.controlBtn} ${voiceEnabled ? styles.controlBtnActive : ''}`}
            aria-pressed={voiceEnabled}
            onClick={() => setVoiceEnabled((prev) => !prev)}
          >
            {voiceEnabled ? '关闭语音讲解' : '开启语音讲解'}
          </button>
        </div>

        <div className={styles.scrubberWrap}>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(phase * 100)}
            aria-label="当前分幕时间轴"
            className={styles.scrubber}
            onChange={(e) => {
              setIsPlaying(false);
              setPhase(Number(e.target.value) / 100);
            }}
          />
          {onMarkCompleted && !completed && (
            <button
              type="button"
              className={styles.controlBtn}
              onClick={() => onMarkCompleted(scene.resourceId)}
            >
              标记已完成观看
            </button>
          )}
        </div>
      </div>

      <div className={styles.legendRow} aria-label="粒子图例">
        {scene.legend.map((item) => (
          <span key={item.label} className={styles.legendItem}>
            <span className={styles.legendDot} style={{ backgroundColor: item.color }} />
            {item.label}
          </span>
        ))}
      </div>
    </section>
  );
}
