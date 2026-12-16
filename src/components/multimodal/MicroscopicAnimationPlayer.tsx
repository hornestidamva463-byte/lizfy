import { useEffect, useMemo, useRef, useState } from 'react';
import styles from '../../styles/multimodal.module.css';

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
  readonly legend: readonly { readonly label: string; readonly color: string }[];
  readonly acts: readonly ActConfig[];
}

const SCENE_CONFIGS: Readonly<Record<string, TopicSceneConfig>> = {
  K1: {
    title: '电解质与非电解质导电微观对比剧场',
    eyebrow: 'K1 原创微观动画 · 60fps 粒子引擎',
    resourceId: 'RES-ANIM-K1',
    legend: [
      { label: 'Na⁺ 阳离子（向负极移动）', color: '#38bdf8' },
      { label: 'Cl⁻ 阴离子（向正极移动）', color: '#4ade80' },
      { label: '蔗糖中性分子（不定向移动）', color: '#c084fc' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 对比实验',
        subtitle:
          '左侧为 NaCl 水溶液（电解质），右侧为蔗糖水溶液（非电解质），接通电源前两杯液体粒子均做无规则热运动。',
        formula: '对比体系：NaCl(aq) vs C₁₂H₂₂O₁₁(aq)',
      },
      {
        index: 1,
        label: '第 2 幕 · 接通电源',
        subtitle:
          '闭合开关形成电场：左侧 Na⁺ 向阴极定向迁移、Cl⁻ 向阳极定向迁移，形成持续电流，灯泡亮起！',
        formula: '导电条件 = 存在自由移动的离子（或自由电子）',
      },
      {
        index: 2,
        label: '第 3 幕 · 非电解质',
        subtitle:
          '右侧蔗糖分子在水中以中性分子形式分散，无法电离出自由离子，在电场中不发生定向迁移，灯泡不亮。',
        formula: 'C₁₂H₂₂O₁₁（水溶液中以分子形式存在，不导电）',
      },
      {
        index: 3,
        label: '第 4 幕 · 易错辨析',
        subtitle:
          '注意：电解质必须是化合物，且自身能电离；金属铜能导电但它是单质，NaCl 溶液能导电但它是混合物，二者均不属于电解质。',
        formula: '核心判定：化合物 + 水溶液或熔融状态下自身电离',
      },
    ],
  },
  K2: {
    title: 'NaCl 晶体水合电离微观剧场',
    eyebrow: 'K2 原创微观动画 · 水分子偶极水合',
    resourceId: 'RES-ANIM-K2',
    legend: [
      { label: 'Na⁺ 钠离子', color: '#38bdf8' },
      { label: 'Cl⁻ 氯离子', color: '#4ade80' },
      { label: 'H₂O 极性水分子（O δ⁻ / H δ⁺）', color: '#f87171' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 整齐晶格',
        subtitle:
          '干燥的 NaCl 固体中，Na⁺ 和 Cl⁻ 依靠强烈的静电作用整齐排列在晶格中，不能自由移动，因此固体食盐不导电。',
        formula: 'NaCl(s)：离子被束缚在晶格中，不导电',
      },
      {
        index: 1,
        label: '第 2 幕 · 水分子靠近',
        subtitle:
          '加入水后，极性水分子（氧端带 δ⁻、氢端带 δ⁺）从四周定向包围晶体表面：氧端朝向 Na⁺，氢端朝向 Cl⁻。',
        formula: 'H₂O 偶极相互作用削弱晶格静电引力',
      },
      {
        index: 2,
        label: '第 3 幕 · 拉扯脱离',
        subtitle:
          '水分子的热运动和静电吸引将表层离子逐个“拉出”晶格，形成被水分子层层包裹的水合钠离子和水合氯离子。',
        formula: '电离不需要通电！溶于水或受热熔融即可自发发生',
      },
      {
        index: 3,
        label: '第 4 幕 · 自由扩散',
        subtitle:
          '水合离子在溶液中自由扩散，可自由移动，因此 NaCl 溶液具备导电能力。写出电离方程式时简写为自由离子。',
        formula: 'NaCl === Na⁺ + Cl⁻',
      },
    ],
  },
  K3: {
    title: 'BaCl₂ 与 Na₂SO₄ 离子反应微观实质',
    eyebrow: 'K3 原创微观动画 · 离子碰撞与沉降',
    resourceId: 'RES-ANIM-K3',
    legend: [
      { label: 'Ba²⁺ 钡离子（参与反应）', color: '#f59e0b' },
      { label: 'SO₄²⁻ 硫酸根（参与反应）', color: '#a855f7' },
      { label: 'Na⁺ / Cl⁻ 旁观离子', color: '#38bdf8' },
      { label: 'BaSO₄ 白色沉淀晶体', color: '#f8fafc' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 混合前',
        subtitle:
          '左侧 BaCl₂ 溶液含自由移动的 Ba²⁺ 和 Cl⁻，右侧 Na₂SO₄ 溶液含自由移动的 Na⁺ 和 SO₄²⁻，两溶液均澄清透明。',
        formula: 'BaCl₂ === Ba²⁺ + 2Cl⁻ ；Na₂SO₄ === 2Na⁺ + SO₄²⁻',
      },
      {
        index: 1,
        label: '第 2 幕 · 碰撞结合',
        subtitle:
          '两溶液混合后，Ba²⁺ 与 SO₄²⁻ 在热运动中相遇碰撞，迅速结合形成难溶于水的 BaSO₄ 微晶核，伴随结合闪光。',
        formula: 'Ba²⁺ + SO₄²⁻ === BaSO₄↓',
      },
      {
        index: 2,
        label: '第 3 幕 · 沉淀沉降',
        subtitle:
          '生成的白色 BaSO₄ 固体颗粒逐渐聚集并沉降到容器底部，溶液中自由移动的 Ba²⁺ 和 SO₄²⁻ 数量急剧减少。',
        formula: '宏观现象：迅速产生白色沉淀',
      },
      {
        index: 3,
        label: '第 4 幕 · 旁观离子',
        subtitle:
          '观察上方溶液：Na⁺ 和 Cl⁻ 始终保持自由游动状态，数目和形态毫无变化，它们是不参与反应的“旁观离子”。',
        formula: '净离子方程式只保留真正发生变化的粒子：Ba²⁺ + SO₄²⁻ === BaSO₄↓',
      },
    ],
  },
  K4: {
    title: '离子反应发生的三大条件微观总览',
    eyebrow: 'K4 原创微观动画 · 沉淀 / 气体 / 水',
    resourceId: 'RES-ANIM-K4',
    legend: [
      { label: '白色 AgCl↓ 沉淀', color: '#e2e8f0' },
      { label: 'CO₂↑ 气泡上浮', color: '#38bdf8' },
      { label: 'H₂O 难电离分子', color: '#60a5fa' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 生成沉淀',
        subtitle:
          '条件一：生成难溶物。如 Ag⁺ 与 Cl⁻ 结合生成白色 AgCl 沉淀沉降，使溶液中自由离子浓度明显降低。',
        formula: 'Ag⁺ + Cl⁻ === AgCl↓',
      },
      {
        index: 1,
        label: '第 2 幕 · 放出气体',
        subtitle:
          '条件二：生成挥发性气体。CO₃²⁻ 与 2H⁺ 结合先生成不稳定 H₂CO₃，迅速分解为 H₂O 和向上冒出的 CO₂ 气泡。',
        formula: 'CO₃²⁻ + 2H⁺ === H₂O + CO₂↑',
      },
      {
        index: 2,
        label: '第 3 幕 · 生成水',
        subtitle:
          '条件三：生成难电离的物质（如水）。强酸中的 H⁺ 与强碱中的 OH⁻ 迅速结合成稳定的中性 H₂O 分子。',
        formula: 'H⁺ + OH⁻ === H₂O',
      },
      {
        index: 3,
        label: '第 4 幕 · 本质规律',
        subtitle:
          '三大条件背后有同一个微观本质：只要反应能让溶液中某些自由移动离子的浓度显著减小，复分解型离子反应就能发生！',
        formula: '总规律：向着某些离子浓度减小的方向进行',
      },
    ],
  },
  K5: {
    title: '离子方程式书写四步法（写·拆·删·查）',
    eyebrow: 'K5 原创微观动画 · 分步动态拆解',
    resourceId: 'RES-ANIM-K5',
    legend: [
      { label: '强酸/可溶盐（可拆）', color: '#38bdf8' },
      { label: '难溶物/气体/水（保留化学式）', color: '#f59e0b' },
      { label: '旁观离子（双边划去）', color: '#94a3b8' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 写',
        subtitle: '第一步「写」：先写出正确的化学方程式并配平。以大理石（CaCO₃）与稀盐酸反应为例。',
        formula: 'CaCO₃ + 2HCl === CaCl₂ + H₂O + CO₂↑',
      },
      {
        index: 1,
        label: '第 2 幕 · 拆',
        subtitle:
          '第二步「拆」：只拆易溶于水且易电离的强酸、强碱、可溶性盐；难溶物 CaCO₃、H₂O、CO₂ 必须保留化学式！',
        formula: 'CaCO₃ + 2H⁺ + 2Cl⁻ === Ca²⁺ + 2Cl⁻ + H₂O + CO₂↑',
      },
      {
        index: 2,
        label: '第 3 幕 · 删',
        subtitle:
          '第三步「删」：将方程式左右两边完全相同的旁观离子（2Cl⁻）等量删去，聚焦真正参与反应的微粒。',
        formula: 'CaCO₃ + 2H⁺ === Ca²⁺ + H₂O + CO₂↑',
      },
      {
        index: 3,
        label: '第 4 幕 · 查',
        subtitle:
          '第四步「查」：核对原子守恒（Ca:1, C:1, O:3, H:2）与电荷守恒（左 +2 = 右 +2），并检查 ↑/↓ 标注无误！',
        formula: '左电荷 +2 === 右电荷 +2（原子与电荷双守恒 ✓）',
      },
    ],
  },
  K6: {
    title: '离子共存“冲突扫描仪”微观推演',
    eyebrow: 'K6 原创微观动画 · 冲突配对与隐含条件',
    resourceId: 'RES-ANIM-K6',
    legend: [
      { label: '安全共存离子', color: '#4ade80' },
      { label: '反应冲突警报', color: '#f87171' },
      { label: '有色离子（无色题排除）', color: '#60a5fa' },
    ],
    acts: [
      {
        index: 0,
        label: '第 1 幕 · 自由离子池',
        subtitle:
          '所谓“大量共存”，是指溶液中的离子之间不会发生生成沉淀、气体或难电离物质的反应，能够和平共处。',
        formula: '共存核心：任意两种离子间均不发生离子反应',
      },
      {
        index: 1,
        label: '第 2 幕 · 沉淀雷达',
        subtitle:
          '雷达扫描沉淀冲突：Ba²⁺ 遇 SO₄²⁻/CO₃²⁻、Ag⁺ 遇 Cl⁻、Ca²⁺ 遇 CO₃²⁻ 会瞬间结合成沉淀，不能大量共存！',
        formula: '高频沉淀冲突：Ba²⁺+SO₄²⁻、Ag⁺+Cl⁻、Cu²⁺+OH⁻',
      },
      {
        index: 2,
        label: '第 3 幕 · 酸碱/气体',
        subtitle:
          '扫描酸碱与气体冲突：强酸性（含大量 H⁺）中 OH⁻、CO₃²⁻、HCO₃⁻ 不能共存；强碱性（含大量 OH⁻）中 H⁺、NH₄⁺、HCO₃⁻ 不能共存。',
        formula: 'H⁺ + OH⁻ → H₂O ；H⁺ + CO₃²⁻ → CO₂↑ + H₂O',
      },
      {
        index: 3,
        label: '第 4 幕 · 隐含条件',
        subtitle:
          '审题必看“隐含条件”：若题干强调“无色透明溶液”，必须直接排除蓝色 Cu²⁺、棕黄色 Fe³⁺、浅绿色 Fe²⁺、紫红色 MnO₄⁻。',
        formula: '无色溶液排除：Cu²⁺(蓝)、Fe³⁺(黄)、Fe²⁺(浅绿)、MnO₄⁻(紫红)',
      },
    ],
  },
};

function drawIon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  baseColor: string,
  highlightColor: string,
  label: string,
  alpha = 1,
) {
  ctx.save();
  ctx.globalAlpha = alpha;

  // Outer glow
  const glow = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 1.9);
  glow.addColorStop(0, `${baseColor}55`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.9, 0, Math.PI * 2);
  ctx.fill();

  // 3D sphere shading
  const sphere = ctx.createRadialGradient(
    x - radius * 0.32,
    y - radius * 0.32,
    radius * 0.12,
    x,
    y,
    radius,
  );
  sphere.addColorStop(0, highlightColor);
  sphere.addColorStop(0.55, baseColor);
  sphere.addColorStop(1, '#0f172a');
  ctx.fillStyle = sphere;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.max(10, Math.round(radius * 0.68))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 0.5);
  ctx.restore();
}

function drawWaterDipole(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Two H atoms at ~104.5 deg (pointing towards +x)
  const hOffset = 10;
  const halfAngle = (52.25 * Math.PI) / 180;
  const hx1 = Math.cos(halfAngle) * hOffset;
  const hy1 = Math.sin(halfAngle) * hOffset;
  const hx2 = Math.cos(-halfAngle) * hOffset;
  const hy2 = Math.sin(-halfAngle) * hOffset;

  ctx.strokeStyle = 'rgba(226,232,240,0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(hx1, hy1);
  ctx.moveTo(0, 0);
  ctx.lineTo(hx2, hy2);
  ctx.stroke();

  // Oxygen atom (red)
  const oGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, 7.5);
  oGrad.addColorStop(0, '#fecaca');
  oGrad.addColorStop(0.6, '#ef4444');
  oGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = oGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Hydrogen atoms (white/cyan tint)
  for (const [hx, hy] of [
    [hx1, hy1],
    [hx2, hy2],
  ]) {
    const hGrad = ctx.createRadialGradient(hx - 1, hy - 1, 0.5, hx, hy, 4.5);
    hGrad.addColorStop(0, '#ffffff');
    hGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function renderScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  topicId: string,
  act: number,
  phase: number,
) {
  ctx.clearRect(0, 0, width, height);

  // Subtle scientific grid background
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 0; gy < height; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }
  ctx.restore();

  const t = phase * Math.PI * 2;

  if (topicId === 'K1') {
    // Split beaker comparison: Left NaCl(aq) vs Right Sucrose(aq)
    const mid = width / 2;
    const beakerY = 72;
    const beakerH = height - 96;
    const beakerW = mid - 44;

    // Draw two beakers
    for (const side of [0, 1]) {
      const bx = side === 0 ? 24 : mid + 20;
      ctx.save();
      ctx.fillStyle = side === 0 ? 'rgba(14, 165, 233, 0.12)' : 'rgba(168, 85, 247, 0.1)';
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, beakerY, beakerW, beakerH, 10);
      ctx.fill();
      ctx.stroke();

      // Electrodes
      ctx.fillStyle = '#64748b';
      ctx.fillRect(bx + 18, beakerY - 12, 10, beakerH * 0.72);
      ctx.fillRect(bx + beakerW - 28, beakerY - 12, 10, beakerH * 0.72);

      // Bulb indicator
      const bulbOn = side === 0 && act >= 1;
      const bulbX = bx + beakerW / 2;
      const bulbY = 32;
      if (bulbOn) {
        const glow = ctx.createRadialGradient(bulbX, bulbY, 4, bulbX, bulbY, 34);
        glow.addColorStop(0, 'rgba(250, 204, 21, 0.95)');
        glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(bulbX, bulbY, 34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = bulbOn ? '#fde047' : '#334155';
      ctx.strokeStyle = bulbOn ? '#fef08a' : '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bulbX, bulbY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        side === 0
          ? bulbOn
            ? 'NaCl 水溶液 · 灯泡亮起'
            : 'NaCl 水溶液（电解质）'
          : '蔗糖水溶液（非电解质·不亮）',
        bulbX,
        height - 8,
      );
      ctx.restore();
    }

    // Left ions (Na+ drifting left when act>=1, Cl- drifting right)
    const drift = act >= 1 ? phase * 55 : 0;
    for (let i = 0; i < 5; i++) {
      const baseX = 72 + ((i * 55) % Math.max(80, beakerW - 88));
      const baseY = beakerY + 34 + i * 32;
      const nx = Math.max(54, baseX - drift * 0.45 + Math.sin(t + i) * 6);
      const ny = baseY + Math.cos(t + i * 1.3) * 5;
      drawIon(ctx, nx, ny, 14, '#0284c7', '#bae6fd', 'Na⁺');

      const cx = Math.min(24 + beakerW - 44, baseX + 26 + drift * 0.45 + Math.cos(t + i) * 6);
      const cy = baseY + 12 + Math.sin(t + i * 1.1) * 5;
      drawIon(ctx, cx, cy, 15, '#16a34a', '#bbf7d0', 'Cl⁻');
    }

    // Right neutral sucrose molecules (random thermal motion only)
    for (let i = 0; i < 6; i++) {
      const sx = mid + 64 + ((i * 58) % Math.max(80, beakerW - 92)) + Math.sin(t + i * 1.7) * 9;
      const sy = beakerY + 40 + (i % 3) * 52 + Math.cos(t + i * 1.2) * 8;
      drawIon(ctx, sx, sy, 16, '#9333ea', '#e9d5ff', '蔗糖');
    }
    return;
  }

  if (topicId === 'K2') {
    // NaCl crystal hydration & dissociation
    const centerX = width * 0.34;
    const centerY = height * 0.54;
    const grid = 3;
    const spacing = 36;
    const dissolveProgress = act === 0 ? 0 : act === 1 ? 0.15 : act === 2 ? 0.35 + phase * 0.55 : 1;

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const isNa = (r + c) % 2 === 0;
        const latticeX = centerX + (c - 1) * spacing;
        const latticeY = centerY + (r - 1) * spacing;

        // Outer ions peel off first
        const isEdge = c === 2 || r === 0 || r === 2;
        const localDissolve = isEdge
          ? Math.min(1, dissolveProgress * 1.2)
          : Math.max(0, (dissolveProgress - 0.35) * 1.5);

        const targetX = width * 0.64 + ((r * 3 + c) % 3) * 76 + Math.sin(t + r + c) * 10;
        const targetY = 64 + ((r * 2 + c) % 3) * 82 + Math.cos(t + r * 1.4) * 10;

        const ix = latticeX + (targetX - latticeX) * localDissolve;
        const iy = latticeY + (targetY - latticeY) * localDissolve;

        // Hydration shell around dissolved ions
        if (localDissolve > 0.25) {
          const shellCount = 4;
          for (let w = 0; w < shellCount; w++) {
            const wAngle = (w * Math.PI * 2) / shellCount + t * 0.35;
            const wx = ix + Math.cos(wAngle) * 30;
            const wy = iy + Math.sin(wAngle) * 30;
            // For Na+, oxygen faces inward (angle points outward); for Cl-, H faces inward
            const orient = isNa ? wAngle : wAngle + Math.PI;
            drawWaterDipole(ctx, wx, wy, orient, 0.88);
          }
        }

        drawIon(
          ctx,
          ix,
          iy,
          isNa ? 14 : 16,
          isNa ? '#0284c7' : '#16a34a',
          isNa ? '#bae6fd' : '#bbf7d0',
          isNa ? 'Na⁺' : 'Cl⁻',
        );
      }
    }

    // Free ambient water molecules approaching in act >= 1
    if (act >= 1) {
      for (let i = 0; i < 6; i++) {
        const wx = width * 0.56 + Math.cos(t * 0.6 + i * 1.1) * 110;
        const wy = 48 + i * 44 + Math.sin(t + i) * 8;
        drawWaterDipole(ctx, wx, wy, t * 0.4 + i, 0.82);
      }
    }

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      act === 0 ? 'NaCl 离子晶体（静止晶格）' : '极性水分子形成水合层，拉离晶格',
      20,
      26,
    );
    return;
  }

  if (topicId === 'K3') {
    // BaCl2 + Na2SO4 -> BaSO4 precipitate + spectator Na+ / Cl-
    const settle = act === 0 ? 0 : act === 1 ? phase * 0.45 : act === 2 ? 0.5 + phase * 0.5 : 1;

    // Container outline
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(26, 28, width - 52, height - 52, 14);
    ctx.stroke();
    ctx.restore();

    // 4 Ba2+ + SO4^2- pairs forming BaSO4 crystals at bottom
    for (let i = 0; i < 4; i++) {
      const startBaX = 95 + i * 52;
      const startSoX = width - 95 - i * 52;
      const startY = 78 + (i % 2) * 54;

      const meetX = width * 0.24 + i * (width * 0.17);
      const meetY = 128 + (i % 2) * 20;
      const bottomY = height - 46;

      if (settle < 0.45) {
        const p = settle / 0.45;
        const bx = startBaX + (meetX - startBaX) * p;
        const sx = startSoX + (meetX - startSoX) * p;
        const y = startY + (meetY - startY) * p;
        drawIon(ctx, bx, y, 15, '#d97706', '#fde68a', 'Ba²⁺');
        drawIon(ctx, sx, y, 16, '#9333ea', '#e9d5ff', 'SO₄²⁻');
      } else {
        const p = (settle - 0.45) / 0.55;
        const cy = meetY + (bottomY - meetY) * p;

        // Collision flash near p=0
        if (p < 0.25) {
          const flash = ctx.createRadialGradient(meetX, cy, 4, meetX, cy, 38);
          flash.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
          flash.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = flash;
          ctx.beginPath();
          ctx.arc(meetX, cy, 38, 0, Math.PI * 2);
          ctx.fill();
        }

        // White BaSO4 crystal cluster
        ctx.save();
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(meetX - 28, cy - 13, 56, 26, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BaSO₄↓', meetX, cy);
        ctx.restore();
      }
    }

    // Spectator ions Na+ & Cl- freely swimming in upper zone
    for (let i = 0; i < 4; i++) {
      const nx = 90 + i * ((width - 180) / 3) + Math.sin(t + i * 1.4) * 22;
      const ny = 74 + Math.cos(t * 1.1 + i) * 18;
      drawIon(ctx, nx, ny, 13, '#0284c7', '#bae6fd', 'Na⁺', act === 3 ? 1 : 0.85);

      const cx = 130 + i * ((width - 240) / 3) + Math.cos(t + i * 1.2) * 24;
      const cy = 128 + Math.sin(t * 0.9 + i) * 16;
      drawIon(ctx, cx, cy, 14, '#16a34a', '#bbf7d0', 'Cl⁻', act === 3 ? 1 : 0.85);
    }

    if (act === 3) {
      ctx.fillStyle = '#7dd3fc';
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('上方自由游动的 Na⁺、Cl⁻ 数量不变 = 旁观离子', width / 2, 48);
    }
    return;
  }

  if (topicId === 'K4') {
    // 3 conditions: Precipitate / Gas bubbles / H2O formation
    const colW = (width - 64) / 3;
    const labels = ['① 生成沉淀 (AgCl↓)', '② 放出气体 (CO₂↑)', '③ 生成水 (H₂O)'];

    for (let col = 0; col < 3; col++) {
      const x0 = 20 + col * (colW + 12);
      const isFocus = act === col || act === 3;
      ctx.save();
      ctx.fillStyle = isFocus ? 'rgba(56, 189, 248, 0.12)' : 'rgba(15, 23, 42, 0.45)';
      ctx.strokeStyle = isFocus ? '#38bdf8' : 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = isFocus ? 2 : 1;
      ctx.beginPath();
      ctx.roundRect(x0, 24, colW, height - 48, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isFocus ? '#f8fafc' : '#94a3b8';
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[col], x0 + colW / 2, 46);
      ctx.restore();

      const cx = x0 + colW / 2;
      if (col === 0) {
        // Settling AgCl crystals
        for (let i = 0; i < 4; i++) {
          const y = 92 + ((phase * 140 + i * 38) % 145);
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.roundRect(cx - 32 + (i % 2) * 32, y, 30, 16, 4);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('AgCl', cx - 17 + (i % 2) * 32, y + 11);
        }
      } else if (col === 1) {
        // Rising CO2 bubbles
        for (let i = 0; i < 5; i++) {
          const progress = (phase + i * 0.2) % 1;
          const by = height - 48 - progress * 165;
          const bx = cx + Math.sin(t + i * 1.6) * 26;
          ctx.save();
          ctx.strokeStyle = '#7dd3fc';
          ctx.fillStyle = 'rgba(125, 211, 252, 0.24)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(bx, by, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.font = '700 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('CO₂', bx, by);
          ctx.restore();
        }
      } else {
        // H+ + OH- -> H2O dipoles
        const merge = (Math.sin(t) + 1) / 2;
        drawIon(ctx, cx - 34 * (1 - merge * 0.65), 115, 13, '#ef4444', '#fecaca', 'H⁺');
        drawIon(ctx, cx + 34 * (1 - merge * 0.65), 115, 14, '#3b82f6', '#bfdbfe', 'OH⁻');
        drawWaterDipole(ctx, cx - 22, 188 + Math.sin(t) * 6, 0.3, 1.15);
        drawWaterDipole(ctx, cx + 24, 198 + Math.cos(t) * 6, -0.5, 1.15);
      }
    }
    return;
  }

  if (topicId === 'K5') {
    // 4-step equation builder animated board
    const steps = ['写', '拆', '删', '查'];
    const pillW = (width - 80) / 4;
    for (let i = 0; i < 4; i++) {
      const px = 22 + i * (pillW + 12);
      const active = i === act;
      const done = i < act;
      ctx.save();
      ctx.fillStyle = active
        ? 'rgba(14, 165, 233, 0.34)'
        : done
          ? 'rgba(34, 197, 94, 0.2)'
          : 'rgba(30, 41, 59, 0.65)';
      ctx.strokeStyle = active ? '#38bdf8' : done ? '#4ade80' : 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, 24, pillW, 42, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`第 ${i + 1} 步 · ${steps[i]}`, px + pillW / 2, 45);
      ctx.restore();
    }

    // Center equation stage
    const cy = 152;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(26, 92, width - 52, 132, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 19px ui-monospace, SFMono-Regular, monospace';
    if (act === 0) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('CaCO₃(难溶) + 2HCl(强酸) === CaCl₂ + H₂O + CO₂↑', width / 2, cy);
    } else if (act === 1) {
      ctx.fillStyle = '#fde68a';
      ctx.fillText('CaCO₃（不拆）', width * 0.22, cy - 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('+ 2H⁺ + 2Cl⁻  ===  Ca²⁺ + 2Cl⁻ +', width * 0.56, cy - 18);
      ctx.fillStyle = '#fde68a';
      ctx.fillText('H₂O + CO₂↑（均不拆）', width * 0.5, cy + 22);
    } else if (act === 2) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('CaCO₃ + 2H⁺  ===  Ca²⁺ + H₂O + CO₂↑', width / 2, cy - 14);
      ctx.fillStyle = `rgba(148, 163, 184, ${0.85 - phase * 0.55})`;
      ctx.font = '600 14px ui-monospace, monospace';
      ctx.fillText('已等量删去两侧旁观离子：2Cl⁻  ✗', width / 2, cy + 26);
    } else {
      ctx.fillStyle = '#4ade80';
      ctx.fillText('CaCO₃ + 2H⁺ === Ca²⁺ + H₂O + CO₂↑', width / 2, cy - 18);
      ctx.font = '600 14px system-ui, sans-serif';
      ctx.fillStyle = '#bbf7d0';
      ctx.fillText(
        '✓ 原子守恒 (Ca:1 C:1 O:3 H:2)    ✓ 电荷守恒 (左 +2 = 右 +2)',
        width / 2,
        cy + 24,
      );
    }
    ctx.restore();
    return;
  }

  // K6: Ion coexistence scanner
  const ions = [
    { label: 'Ba²⁺', x: width * 0.2, y: 112, color: '#d97706', hi: '#fde68a', conflictAct: 1 },
    { label: 'SO₄²⁻', x: width * 0.42, y: 112, color: '#9333ea', hi: '#e9d5ff', conflictAct: 1 },
    { label: 'H⁺', x: width * 0.62, y: 112, color: '#ef4444', hi: '#fecaca', conflictAct: 2 },
    { label: 'CO₃²⁻', x: width * 0.82, y: 112, color: '#0284c7', hi: '#bae6fd', conflictAct: 2 },
    { label: 'K⁺', x: width * 0.26, y: 215, color: '#16a34a', hi: '#bbf7d0', conflictAct: 0 },
    { label: 'NO₃⁻', x: width * 0.5, y: 215, color: '#16a34a', hi: '#bbf7d0', conflictAct: 0 },
    { label: 'Cu²⁺', x: width * 0.75, y: 215, color: '#2563eb', hi: '#93c5fd', conflictAct: 3 },
  ];

  // Radar sweep line
  const sweepX = 24 + ((phase * (width - 48)) % (width - 48));
  ctx.save();
  const sweepGrad = ctx.createLinearGradient(sweepX - 24, 0, sweepX + 24, 0);
  sweepGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
  sweepGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.28)');
  sweepGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = sweepGrad;
  ctx.fillRect(sweepX - 24, 24, 48, height - 48);
  ctx.restore();

  // Conflict laser lines
  if (act === 1) {
    ctx.save();
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(ions[0].x, ions[0].y);
    ctx.lineTo(ions[1].x, ions[1].y);
    ctx.stroke();
    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('沉淀冲突：BaSO₄↓', (ions[0].x + ions[1].x) / 2, 74);
    ctx.restore();
  } else if (act === 2) {
    ctx.save();
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(ions[2].x, ions[2].y);
    ctx.lineTo(ions[3].x, ions[3].y);
    ctx.stroke();
    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('气体冲突：CO₂↑ + H₂O', (ions[2].x + ions[3].x) / 2, 74);
    ctx.restore();
  } else if (act === 3) {
    ctx.save();
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ions[6].x, ions[6].y, 30 + Math.sin(t) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('蓝色离子 · 无色溶液排除', ions[6].x, ions[6].y + 44);
    ctx.restore();
  }

  ions.forEach((ion, idx) => {
    const jitterX = Math.sin(t + idx) * 6;
    const jitterY = Math.cos(t * 0.9 + idx) * 5;
    drawIon(ctx, ion.x + jitterX, ion.y + jitterY, 17, ion.color, ion.hi, ion.label);
  });
}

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

  // Reset when switching topic
  useEffect(() => {
    setActIndex(0);
    setPhase(0);
    setIsPlaying(true);
  }, [normalized]);

  // Optional browser speech synthesis narration when enabled by user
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

  // 60fps animation loop with automatic act progression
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
      const cssWidth = canvas.clientWidth || 720;
      const cssHeight = canvas.clientHeight || 310;
      if (
        canvas.width !== Math.round(cssWidth * dpr) ||
        canvas.height !== Math.round(cssHeight * dpr)
      ) {
        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      renderScene(ctx, cssWidth, cssHeight, normalized, actIndex, currentPhase);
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
      localPhase += dt * 0.22 * speed;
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
  }, [isPlaying, speed, actIndex, normalized, scene.acts.length]);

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
