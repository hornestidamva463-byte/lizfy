import {
  drawCarbonatePlanar,
  drawCircuitAndBulb,
  drawElectrostaticLine,
  drawGasBubble,
  drawGlassBeaker,
  drawHydroxide,
  drawIonSphere,
  drawLabBackdrop,
  drawPermanganateTetrahedron,
  drawPrecipitateCrystal,
  drawSucroseDisaccharide,
  drawSulfateTetrahedron,
  drawWaterDipole,
  ION_PALETTES,
} from './molecularRenderer';

export interface SceneRenderOptions {
  readonly width: number;
  readonly height: number;
  readonly topicId: string;
  readonly act: number;
  readonly phase: number;
  readonly showHydration: boolean;
  readonly showLabels: boolean;
}

function drawHydrationShell(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  count: number,
  oxygenInward: boolean,
  rotOffset: number,
  showPolarity = false,
) {
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI * 2) / count + rotOffset;
    const wx = cx + Math.cos(a) * radius;
    const wy = cy + Math.sin(a) * radius;
    // drawWaterDipole has O at origin and H toward +X:
    // oxygenInward=true (for cations like Na+) -> H points outward (+a)
    // oxygenInward=false (for anions like Cl-) -> H points inward (a + PI)
    const orient = oxygenInward ? a : a + Math.PI;
    drawWaterDipole(ctx, wx, wy, orient, 0.78, showPolarity, 0.88);
  }
}

export function renderScientificScene(ctx: CanvasRenderingContext2D, opts: SceneRenderOptions) {
  const { width, height, topicId, act, phase, showHydration, showLabels } = opts;
  drawLabBackdrop(ctx, width, height);
  const t = phase * Math.PI * 2;

  if (topicId === 'K1') {
    renderK1Conductivity(ctx, width, height, act, phase, t, showHydration, showLabels);
  } else if (topicId === 'K2') {
    renderK2HydrationLattice(ctx, width, height, act, phase, t, showHydration, showLabels);
  } else if (topicId === 'K3') {
    renderK3Precipitation(ctx, width, height, act, phase, t, showHydration, showLabels);
  } else if (topicId === 'K4') {
    renderK4ThreeConditions(ctx, width, height, act, phase, t, showLabels);
  } else if (topicId === 'K5') {
    renderK6CoexistenceLab(ctx, width, height, act, phase, t, showLabels);
  } else if (topicId === 'K6') {
    renderK5MarbleInterface(ctx, width, height, act, phase, t, showLabels);
  } else {
    renderK7EquationAuditLab(ctx, width, height, act, phase, t, showLabels);
  }
}

function renderK1Conductivity(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  act: number,
  phase: number,
  t: number,
  showHydration: boolean,
  showLabels: boolean,
) {
  const mid = w / 2;
  const beakerW = Math.min(310, mid - 38);
  const beakerH = h - 146;
  const beakerY = 104;
  const leftX = (mid - beakerW) / 2;
  const rightX = mid + (mid - beakerW) / 2;
  const switchClosed = act >= 1;

  // Left: NaCl(aq) conducting beaker + circuit
  drawGlassBeaker(ctx, leftX, beakerY, beakerW, beakerH, 0.82, phase);
  drawCircuitAndBulb(
    ctx,
    leftX + 36,
    leftX + beakerW - 36,
    36,
    beakerY + beakerH - 36,
    switchClosed,
    switchClosed,
    phase,
  );

  // Right: Sucrose(aq) non-conducting beaker + circuit
  drawGlassBeaker(
    ctx,
    rightX,
    beakerY,
    beakerW,
    beakerH,
    0.82,
    phase,
    'rgba(168, 85, 247, 0.12)',
    'rgba(192, 132, 252, 0.28)',
  );
  drawCircuitAndBulb(
    ctx,
    rightX + 36,
    rightX + beakerW - 36,
    36,
    beakerY + beakerH - 36,
    false,
    switchClosed,
    phase,
  );

  // Electric field direction arrows inside left beaker when switchClosed
  if (switchClosed) {
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1.4;
    for (let row = 0; row < 3; row++) {
      const ay = beakerY + 86 + row * 68;
      ctx.beginPath();
      ctx.moveTo(leftX + beakerW - 60, ay);
      ctx.lineTo(leftX + 64, ay);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(leftX + 64, ay);
      ctx.lineTo(leftX + 73, ay - 4);
      ctx.lineTo(leftX + 73, ay + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Left beaker: hydrated Na+ (small, migrates left -> cathode) & Cl- (large, migrates right -> anode)
  const drift = switchClosed ? ((phase * 1.4) % 1) * (beakerW - 130) : 0;
  for (let i = 0; i < 4; i++) {
    const rowY = beakerY + 76 + i * 52;
    const baseNa = leftX + beakerW - 72 - ((drift + i * 42) % (beakerW - 130));
    const naY = rowY + Math.sin(t + i * 1.3) * 6;
    if (showHydration) {
      drawHydrationShell(ctx, baseNa, naY, 24, 4, true, t * 0.25 + i);
    }
    drawIonSphere(ctx, baseNa, naY, 12, ION_PALETTES.Na, 'Na⁺', showLabels);

    const baseCl = leftX + 68 + ((drift + i * 48) % (beakerW - 130));
    const clY = rowY + 18 + Math.cos(t + i * 1.1) * 6;
    if (showHydration) {
      drawHydrationShell(ctx, baseCl, clY, 31, 4, false, -t * 0.22 + i);
    }
    drawIonSphere(ctx, baseCl, clY, 17, ION_PALETTES.Cl, 'Cl⁻', showLabels);
  }

  // Right beaker: double-ring sucrose molecules in well-spaced lanes (no overlap)
  const sucrosePos: readonly [number, number][] = [
    [0.28, 0.3],
    [0.7, 0.32],
    [0.48, 0.56],
    [0.28, 0.78],
    [0.72, 0.78],
  ];
  sucrosePos.forEach(([fx, fy], i) => {
    const sx = rightX + beakerW * fx + Math.sin(t * 0.9 + i * 1.7) * 8;
    const sy = beakerY + beakerH * fy + Math.cos(t * 0.8 + i * 1.2) * 7;
    drawSucroseDisaccharide(ctx, sx, sy, t * 0.35 + i, 0.9, showLabels);
  });

  // Bottom captions
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    switchClosed
      ? 'NaCl(aq)：水合离子定向迁移 → 形成电流，灯泡亮起'
      : 'NaCl(aq)：存在自由移动水合离子（无规则热运动）',
    leftX + beakerW / 2,
    h - 14,
  );
  ctx.fillText('蔗糖水溶液：中性双环分子不定向迁移 → 灯泡不亮', rightX + beakerW / 2, h - 14);
}

function renderK2HydrationLattice(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  act: number,
  phase: number,
  t: number,
  showHydration: boolean,
  showLabels: boolean,
) {
  // Large single beaker containing 3D isometric NaCl rock-salt crystal on the left
  const bx = 28;
  const by = 24;
  const bw = w - 56;
  const bh = h - 52;
  drawGlassBeaker(ctx, bx, by, bw, bh, act === 0 ? 0.08 : 0.88, phase);

  // 3D isometric 3x3x2 NaCl lattice (back layer z=0, front layer z=1)
  const originX = bx + bw * 0.25;
  const originY = by + bh * 0.56;
  const spacing = 44;

  const dissolveGlobal = act === 0 ? 0 : act === 1 ? 0.06 : act === 2 ? 0.15 + phase * 0.72 : 1;

  interface LatticeIon {
    readonly r: number;
    readonly c: number;
    readonly z: number;
    readonly isNa: boolean;
    readonly peelOrder: number;
  }

  const ions: LatticeIon[] = [];
  for (let z = 0; z < 2; z++) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        // Outer right & top corner ions peel first (authentic low-coordination dissolution!)
        const peelOrder = (2 - c) * 0.24 + (r === 1 ? 0.14 : 0) + (1 - z) * 0.18;
        ions.push({ r, c, z, isNa: (r + c + z) % 2 === 0, peelOrder });
      }
    }
  }

  // Draw back layer first, then front layer
  for (const ion of ions) {
    const jitter = Math.sin(t * 2 + ion.r * 2 + ion.c * 3) * (act === 0 ? 1.5 : 2.8);
    const lx = originX + (ion.c - 1) * spacing + ion.z * 16 + jitter;
    const ly = originY + (ion.r - 1) * spacing - ion.z * 14 + jitter * 0.7;

    const localP = Math.max(0, Math.min(1, (dissolveGlobal - ion.peelOrder * 0.65) / 0.45));

    // Destination position in solution on a clean 4x3 right-side grid (minimal hydration crowding)
    const idx = ion.z * 9 + ion.r * 3 + ion.c;
    const gridCol = idx % 4;
    const gridRow = Math.floor(idx / 4) % 3;
    const destX =
      bx +
      bw * 0.45 +
      gridCol * ((bw * 0.5 - 32) / 3) +
      (ion.z === 1 ? 12 : -10) +
      Math.sin(t + idx) * 7;
    const destY =
      by + 92 + gridRow * ((bh - 156) / 2) + (ion.z === 1 ? 10 : -8) + Math.cos(t * 0.9 + idx) * 6;

    // Smooth ease-out interpolation
    const ease = 1 - Math.pow(1 - localP, 2.2);
    const ix = lx + (destX - lx) * ease;
    const iy = ly + (destY - ly) * ease;
    const radius = ion.isNa ? 12.5 : 19.5; // Realistic Na+ (102 pm) vs Cl- (181 pm) ratio!

    // In Act 1 & 2, show polar H2O dipoles approaching & pulling edge ions with dashed electrostatic lines
    if (act >= 1 && showHydration) {
      if (localP > 0.12) {
        const shellCount = ion.isNa ? 5 : 6;
        const shellR = ion.isNa ? 27 : 35;
        drawHydrationShell(ctx, ix, iy, shellR, shellCount, ion.isNa, t * 0.25 + idx, act === 2);
      } else if (ion.c === 2 && ion.z === 1) {
        // Approaching water dipole locking onto crystal surface ion
        const wx = ix + 48 - phase * 10;
        const wy = iy + Math.sin(t + ion.r) * 8;
        drawElectrostaticLine(ctx, ix + radius, iy, wx - 8, wy);
        drawWaterDipole(ctx, wx, wy, ion.isNa ? 0 : Math.PI, 0.92, true);
      }
    }

    drawIonSphere(
      ctx,
      ix,
      iy,
      radius,
      ion.isNa ? ION_PALETTES.Na : ION_PALETTES.Cl,
      ion.isNa ? 'Na⁺' : 'Cl⁻',
      showLabels,
      ion.z === 0 && localP < 0.2 ? 0.72 : 1,
    );
  }

  // Ambient bulk water molecules in solution (acts 1..3)
  if (act >= 1 && showHydration) {
    for (let i = 0; i < 7; i++) {
      const wx = bx + bw * 0.56 + Math.cos(t * 0.5 + i * 1.2) * (bw * 0.3);
      const wy = by + 76 + i * 44 + Math.sin(t + i) * 9;
      drawWaterDipole(ctx, wx, wy, t * 0.3 + i * 1.4, 0.74, false, 0.58);
    }
  }

  // Scientific annotation callout
  ctx.fillStyle = '#bae6fd';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const note =
    act === 0
      ? 'NaCl 离子晶体：小半径 Na⁺(102 pm) 与大半径 Cl⁻(181 pm) 交替排列，静电束缚不导电'
      : act === 1
        ? '极性水分子靠近晶格边缘：O(δ⁻) 朝向 Na⁺，H(δ⁺) 朝向 Cl⁻（虚线示静电引力）'
        : act === 2
          ? '表层低配位离子被水分子逐个拉离晶格，形成 5—6 配位水合壳层'
          : '完全电离为自由移动的水合 Na⁺ 与水合 Cl⁻（电离无需通电）';
  ctx.fillText(note, bx + 16, by + 22);
}

function renderK3Precipitation(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  act: number,
  phase: number,
  t: number,
  showHydration: boolean,
  showLabels: boolean,
) {
  const bx = 36;
  const by = 26;
  const bw = w - 72;
  const bh = h - 54;
  drawGlassBeaker(ctx, bx, by, bw, bh, 0.86, phase);

  const settleP = act === 0 ? 0 : act === 1 ? phase * 0.45 : act === 2 ? 0.45 + phase * 0.55 : 1;

  // 4 Ba2+ + tetrahedral SO4^2- reacting pairs
  for (let i = 0; i < 4; i++) {
    const startBaX = bx + 84 + (i % 2) * 68;
    const startSoX = bx + bw - 88 - (i % 2) * 76;
    const startY = by + 92 + i * 64;
    const meetX = bx + bw * 0.2 + i * (bw * 0.2);
    const meetY = by + bh * 0.46 + (i % 2) * 18;
    const floorY = by + bh - 26 - (i % 2) * 14;

    if (settleP < 0.45) {
      const p = settleP / 0.45;
      const bax = startBaX + (meetX - startBaX) * p + Math.sin(t + i) * 5;
      const sox = startSoX + (meetX - startSoX) * p - Math.sin(t + i) * 5;
      const py = startY + (meetY - startY) * p;
      if (p > 0.5) {
        drawElectrostaticLine(ctx, bax + 16, py, sox - 18, py, 'rgba(253, 224, 71, 0.85)');
      }
      drawIonSphere(ctx, bax, py, 16, ION_PALETTES.Ba, 'Ba²⁺', showLabels);
      drawSulfateTetrahedron(ctx, sox, py, t * 0.7 + i, 1.05, showLabels);
    } else {
      const p = (settleP - 0.45) / 0.55;
      const cy = meetY + (floorY - meetY) * Math.pow(p, 1.25);

      if (p < 0.28) {
        const flash = ctx.createRadialGradient(meetX, cy, 4, meetX, cy, 46);
        flash.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        flash.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = flash;
        ctx.beginPath();
        ctx.arc(meetX, cy, 46, 0, Math.PI * 2);
        ctx.fill();
      }

      // Faceted crystalline BaSO4 cluster
      drawPrecipitateCrystal(ctx, meetX - 10, cy, 15, i * 0.7, 'white');
      drawPrecipitateCrystal(ctx, meetX + 12, cy + 4, 13, -i * 0.5, 'white');
      if (showLabels && p > 0.6) {
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BaSO₄↓', meetX, cy + 3);
      }
    }
  }

  // Settled white precipitate sediment bed in Act 2..3
  if (act >= 2) {
    const bedAlpha = act === 2 ? phase * 0.7 : 0.85;
    ctx.save();
    ctx.globalAlpha = bedAlpha;
    for (let k = 0; k < 14; k++) {
      const cx = bx + 36 + (k * (bw - 72)) / 13;
      const cy = by + bh - 12 - (k % 3) * 5;
      drawPrecipitateCrystal(ctx, cx, cy, 11, k * 0.8, 'white');
    }
    ctx.restore();
  }

  // Spectator ions Na+ & Cl- freely swimming in clear upper solution
  for (let i = 0; i < 4; i++) {
    const nx = bx + 95 + i * ((bw - 190) / 3) + Math.sin(t * 0.9 + i * 1.4) * 24;
    const ny = by + 98 + Math.cos(t * 1.1 + i) * 18;
    if (showHydration) {
      drawHydrationShell(ctx, nx, ny, 22, 4, true, t * 0.2 + i);
    }
    drawIonSphere(ctx, nx, ny, 12, ION_PALETTES.Na, 'Na⁺', showLabels);

    const cx = bx + 135 + i * ((bw - 250) / 3) + Math.cos(t * 0.8 + i * 1.2) * 26;
    const cy = by + 162 + Math.sin(t * 0.9 + i) * 16;
    if (showHydration) {
      drawHydrationShell(ctx, cx, cy, 28, 4, false, -t * 0.2 + i);
    }
    drawIonSphere(ctx, cx, cy, 17, ION_PALETTES.Cl, 'Cl⁻', showLabels);
  }

  // Live ion-count comparison HUD
  const reacted = act >= 2 ? 0 : 4;
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '600 12px ui-monospace, SFMono-Regular, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    `溶液中自由离子计数：Ba²⁺(${reacted})  SO₄²⁻(${reacted})  |  旁观离子：Na⁺(4→4)  Cl⁻(4→4)`,
    bx + 16,
    by + 22,
  );
}

function renderK4ThreeConditions(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  act: number,
  phase: number,
  t: number,
  showLabels: boolean,
) {
  const gap = 18;
  const tubeW = (w - 56 - gap * 2) / 3;
  const tubeH = h - 84;
  const tubeY = 52;
  const titles = ['① 生成沉淀 · AgCl↓', '② 放出气体 · CO₂↑', '③ 生成难电离水 · H₂O'];

  for (let col = 0; col < 3; col++) {
    const x0 = 28 + col * (tubeW + gap);
    const isFocus = act === col || act === 3;
    ctx.save();
    ctx.globalAlpha = isFocus ? 1 : 0.45;
    drawGlassBeaker(
      ctx,
      x0,
      tubeY,
      tubeW,
      tubeH,
      0.84,
      phase,
      col === 1 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(56, 189, 248, 0.12)',
    );

    ctx.fillStyle = isFocus ? '#ffffff' : '#94a3b8';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(titles[col], x0 + tubeW / 2, 34);

    const cx = x0 + tubeW / 2;
    if (col === 0) {
      // Ag+ + Cl- -> AgCl cubic crystals settling
      drawIonSphere(
        ctx,
        cx - 38 + Math.sin(t) * 14,
        tubeY + 95,
        14,
        ION_PALETTES.Ag,
        'Ag⁺',
        showLabels,
      );
      drawIonSphere(
        ctx,
        cx + 38 - Math.sin(t) * 14,
        tubeY + 95,
        16,
        ION_PALETTES.Cl,
        'Cl⁻',
        showLabels,
      );
      for (let i = 0; i < 6; i++) {
        const y = tubeY + 130 + ((phase * 190 + i * 36) % (tubeH - 160));
        const px = cx - 42 + (i % 3) * 42;
        drawPrecipitateCrystal(ctx, px, y, 12, i * 0.6, 'white');
      }
    } else if (col === 1) {
      // CO3^2- + 2H+ -> rising CO2 bubbles with linear O=C=O inside
      drawCarbonatePlanar(ctx, cx, tubeY + tubeH - 72, t * 0.4, 0.95, showLabels);
      drawIonSphere(
        ctx,
        cx - 36 + Math.sin(t) * 10,
        tubeY + tubeH - 110,
        9,
        ION_PALETTES.H,
        'H⁺',
        showLabels,
      );
      drawIonSphere(
        ctx,
        cx + 36 - Math.sin(t) * 10,
        tubeY + tubeH - 110,
        9,
        ION_PALETTES.H,
        'H⁺',
        showLabels,
      );

      for (let i = 0; i < 5; i++) {
        const p = (phase + i * 0.2) % 1;
        const by = tubeY + tubeH - 115 - p * (tubeH - 165);
        const bx = cx + Math.sin(t * 1.4 + i * 1.9) * 34;
        const r = 13 + p * 7;
        drawGasBubble(ctx, bx, by, r, true);
      }
    } else {
      // H+ + OH- -> neutral H2O + exothermic heat ripple
      const merge = (Math.sin(t) + 1) / 2;
      const dist = 42 * (1 - merge * 0.72);
      drawIonSphere(ctx, cx - dist, tubeY + 112, 9.5, ION_PALETTES.H, 'H⁺', showLabels);
      drawHydroxide(ctx, cx + dist, tubeY + 112, Math.PI, showLabels);

      if (merge > 0.8) {
        ctx.strokeStyle = `rgba(251, 146, 60, ${1 - (merge - 0.8) * 5})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, tubeY + 112, 18 + (merge - 0.8) * 120, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawWaterDipole(ctx, cx - 28, tubeY + 215 + Math.sin(t) * 8, 0.35, 1.3, true);
      drawWaterDipole(ctx, cx + 32, tubeY + 235 + Math.cos(t) * 8, -0.45, 1.3, true);
    }
    ctx.restore();
  }
}

function renderK5MarbleInterface(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  act: number,
  phase: number,
  t: number,
  showLabels: boolean,
) {
  const bx = 28;
  const by = 16;
  const bw = w - 56;
  const bh = Math.round(h * 0.66);

  if (act === 0) {
    // 第 1 幕 · 写：宏观-微观固液界面实景（滴加稀盐酸与大理石剧烈冒气泡）
    drawGlassBeaker(ctx, bx, by + 18, bw, bh - 18, 0.84, phase);

    // 顶部玻璃滴管与滴落的 HCl 液滴
    const dropX = bx + bw * 0.5;
    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(dropX - 10, by - 2);
    ctx.lineTo(dropX - 4, by + 28);
    ctx.lineTo(dropX + 4, by + 28);
    ctx.lineTo(dropX + 10, by - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const dropY = by + 32 + ((phase * 2) % 1) * 34;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(dropX, dropY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bae6fd';
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('滴加稀盐酸 HCl(aq)', dropX + 16, by + 18);
    ctx.restore();

    // 底部大理石 CaCO3 固体层
    const slabTop = by + bh - 66;
    ctx.save();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.18)';
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.52)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx + 18, slabTop, bw - 36, 54, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const cols = 6;
    const colStep = (bw - 100) / (cols - 1);
    for (let i = 0; i < cols; i++) {
      const ux = bx + 50 + i * colStep;
      const uy = slabTop + 27;
      if (i % 2 === 0) {
        drawIonSphere(ctx, ux, uy, 12.5, ION_PALETTES.Ca, 'Ca²⁺', showLabels);
      } else {
        drawCarbonatePlanar(ctx, ux, uy, 0.2 + i * 0.3, 0.85, showLabels);
      }
    }

    // H+ 进攻固体表面并激起大量 CO2 气泡
    for (let i = 0; i < 4; i++) {
      const p = (phase + i * 0.25) % 1;
      const ax = bx + 92 + i * ((bw - 184) / 3);
      const hy = by + 84 + p * (slabTop - by - 102);
      drawIonSphere(ctx, ax + Math.sin(t + i) * 10, hy, 9, ION_PALETTES.H, 'H⁺', showLabels);

      const bubbleY = slabTop - 16 - p * (slabTop - by - 82);
      drawGasBubble(ctx, ax + 24 + Math.cos(t * 1.3 + i) * 12, bubbleY, 12 + p * 6, true);
    }

    // 液相游离 Cl- 与溶出的 Ca2+
    drawIonSphere(
      ctx,
      bx + bw * 0.24 + Math.sin(t) * 14,
      by + 118,
      15,
      ION_PALETTES.Cl,
      'Cl⁻',
      showLabels,
    );
    drawIonSphere(
      ctx,
      bx + bw * 0.76 + Math.cos(t) * 14,
      by + 122,
      15,
      ION_PALETTES.Cl,
      'Cl⁻',
      showLabels,
    );
    drawIonSphere(
      ctx,
      bx + bw * 0.5 + Math.sin(t * 0.8) * 18,
      by + 148,
      12.5,
      ION_PALETTES.Ca,
      'Ca²⁺',
      showLabels,
    );
  } else if (act === 1) {
    // 第 2 幕 · 拆：四分区“可拆 vs 不拆”动态分子拆解透视台
    const gap = 12;
    const cardW = (bw - gap * 3) / 4;
    const cardH = bh - 12;
    const cy = by + 6;
    const splitP = Math.min(1, phase * 1.4);

    const panels = [
      { title: 'CaCO₃（难溶固体）', tag: '晶格紧锁 · 不拆 ✗', split: false },
      { title: '2HCl（强酸）', tag: '完全电离 · 拆成离子 ✓', split: true },
      { title: 'CaCl₂（可溶盐）', tag: '完全电离 · 拆成离子 ✓', split: true },
      { title: 'H₂O + CO₂↑', tag: '弱电解质/气体 · 不拆 ✗', split: false },
    ];

    panels.forEach((panel, idx) => {
      const px = bx + idx * (cardW + gap);
      const cx = px + cardW / 2;
      ctx.save();
      ctx.fillStyle = panel.split ? 'rgba(14, 165, 233, 0.14)' : 'rgba(245, 158, 11, 0.12)';
      ctx.strokeStyle = panel.split ? 'rgba(56, 189, 248, 0.65)' : 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(px, cy, cardW, cardH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(panel.title, cx, cy + 24);

      ctx.fillStyle = panel.split ? '#7dd3fc' : '#fde68a';
      ctx.font = '700 11.5px system-ui, sans-serif';
      ctx.fillText(panel.tag, cx, cy + cardH - 16);
      ctx.restore();

      const midY = cy + cardH * 0.52;
      if (idx === 0) {
        // 锁定框内紧密结合的 CaCO3 固体单元
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(cx - 56, midY - 38, 112, 76);
        ctx.restore();
        drawIonSphere(ctx, cx - 26, midY, 13, ION_PALETTES.Ca, 'Ca²⁺', showLabels);
        drawCarbonatePlanar(ctx, cx + 24, midY, 0.25, 0.9, showLabels);
      } else if (idx === 1) {
        // 2HCl 动画拉开拆成 2H+ + 2Cl-
        const sep = 14 + splitP * 28;
        for (const rowOff of [-28, 28]) {
          if (splitP < 0.35) {
            drawElectrostaticLine(ctx, cx - sep, midY + rowOff, cx + sep, midY + rowOff, '#38bdf8');
          }
          drawIonSphere(ctx, cx - sep, midY + rowOff, 9.5, ION_PALETTES.H, 'H⁺', showLabels);
          drawIonSphere(ctx, cx + sep, midY + rowOff, 15, ION_PALETTES.Cl, 'Cl⁻', showLabels);
        }
      } else if (idx === 2) {
        // CaCl2 动画拉开拆成 Ca2+ + 2Cl-
        const sep = 18 + splitP * 28;
        drawIonSphere(ctx, cx, midY - 12, 13, ION_PALETTES.Ca, 'Ca²⁺', showLabels);
        drawIonSphere(ctx, cx - sep, midY + 28, 14.5, ION_PALETTES.Cl, 'Cl⁻', showLabels);
        drawIonSphere(ctx, cx + sep, midY + 28, 14.5, ION_PALETTES.Cl, 'Cl⁻', showLabels);
      } else {
        // 完整保留的 H2O 与 CO2 气泡分子
        drawWaterDipole(ctx, cx - 28, midY + 14 + Math.sin(t) * 4, 0.35, 1.25, true);
        drawGasBubble(ctx, cx + 26, midY - 14 + Math.cos(t) * 4, 20, true);
      }
    });
  } else if (act === 2) {
    // 第 3 幕 · 删：左右反应前后对比台，红线配对并动画划去两侧旁观离子 2Cl-
    const halfW = (bw - 44) / 2;
    const leftX = bx;
    const rightX = bx + halfW + 44;
    const boxY = by + 8;
    const boxH = bh - 16;

    for (const [x0, label] of [
      [leftX, '反应物一侧（左）'],
      [rightX, '生成物一侧（右）'],
    ] as const) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(x0, boxY, halfW, boxH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.font = '700 12.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x0 + halfW / 2, boxY + 22);
      ctx.restore();
    }

    // 中央等号分隔
    ctx.save();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '800 22px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('===', bx + bw / 2, boxY + boxH / 2);
    ctx.restore();

    // 保留的反应粒子（高亮）
    // 左侧：CaCO3 + 2H+
    drawIonSphere(
      ctx,
      leftX + halfW * 0.28,
      boxY + boxH * 0.66,
      13,
      ION_PALETTES.Ca,
      'Ca²⁺',
      showLabels,
    );
    drawCarbonatePlanar(ctx, leftX + halfW * 0.46, boxY + boxH * 0.66, 0.2, 0.9, showLabels);
    drawIonSphere(
      ctx,
      leftX + halfW * 0.72,
      boxY + boxH * 0.56,
      10,
      ION_PALETTES.H,
      'H⁺',
      showLabels,
    );
    drawIonSphere(
      ctx,
      leftX + halfW * 0.84,
      boxY + boxH * 0.72,
      10,
      ION_PALETTES.H,
      'H⁺',
      showLabels,
    );

    // 右侧：Ca2+ + H2O + CO2↑
    drawIonSphere(
      ctx,
      rightX + halfW * 0.24,
      boxY + boxH * 0.66,
      13.5,
      ION_PALETTES.Ca,
      'Ca²⁺',
      showLabels,
    );
    drawWaterDipole(ctx, rightX + halfW * 0.52, boxY + boxH * 0.68, 0.3, 1.3, true);
    drawGasBubble(ctx, rightX + halfW * 0.78, boxY + boxH * 0.64, 21, true);

    // 两侧待删去的旁观离子 2Cl-（上方配对，随 phase 划红叉并淡出上浮）
    const fade = Math.max(0.18, 1 - phase * 0.82);
    const lift = phase * 18;
    const lCl1 = [leftX + halfW * 0.34, boxY + 72 - lift] as const;
    const lCl2 = [leftX + halfW * 0.66, boxY + 72 - lift] as const;
    const rCl1 = [rightX + halfW * 0.34, boxY + 72 - lift] as const;
    const rCl2 = [rightX + halfW * 0.66, boxY + 72 - lift] as const;

    // 配对消除红虚弧线
    ctx.save();
    ctx.strokeStyle = `rgba(248, 113, 113, ${0.85 * fade + 0.15})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(lCl2[0] + 18, lCl2[1]);
    ctx.quadraticCurveTo(bx + bw / 2, boxY + 36 - lift, rCl1[0] - 18, rCl1[1]);
    ctx.stroke();
    ctx.restore();

    for (const [cx, cy] of [lCl1, lCl2, rCl1, rCl2]) {
      drawIonSphere(ctx, cx, cy, 15.5, ION_PALETTES.Cl, 'Cl⁻', showLabels, fade);
      if (phase > 0.2) {
        ctx.save();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 17, cy - 17);
        ctx.lineTo(cx + 17, cy + 17);
        ctx.moveTo(cx + 17, cy - 17);
        ctx.lineTo(cx - 17, cy + 17);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.save();
    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('双边等量删去旁观离子：2Cl⁻  ✕', bx + bw / 2, boxY + 46);
    ctx.restore();
  } else {
    // 第 4 幕 · 查：原子守恒计数条 + 电荷守恒水平天平动画
    const midX = bx + bw / 2;
    const fulcrumY = by + bh - 30;
    // 天平横梁从轻微倾斜平稳归零（精确水平）
    const tilt = Math.sin(phase * Math.PI * 2) * 0.04 * (1 - phase);

    // 顶部四个原子守恒逐项校验徽章
    const checks = ['Ca：1 = 1 ✓', 'C：1 = 1 ✓', 'O：3 = 3 ✓', 'H：2 = 2 ✓'];
    const chipW = (bw - 36) / 4;
    checks.forEach((label, idx) => {
      const active = phase >= idx * 0.18;
      const cx = bx + idx * (chipW + 12);
      ctx.save();
      ctx.fillStyle = active ? 'rgba(34, 197, 94, 0.22)' : 'rgba(30, 41, 59, 0.6)';
      ctx.strokeStyle = active ? '#4ade80' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(cx, by + 6, chipW, 34, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = active ? '#bbf7d0' : '#94a3b8';
      ctx.font = '700 13px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx + chipW / 2, by + 23);
      ctx.restore();
    });

    // 支点底座
    ctx.save();
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(midX, fulcrumY - 56);
    ctx.lineTo(midX - 24, fulcrumY);
    ctx.lineTo(midX + 24, fulcrumY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 天平横梁
    ctx.translate(midX, fulcrumY - 58);
    ctx.rotate(tilt);
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-bw * 0.36, 0);
    ctx.lineTo(bw * 0.36, 0);
    ctx.stroke();

    // 左托盘（CaCO3 + 2H+，总电荷 +2）与右托盘（Ca2+ + H2O + CO2↑，总电荷 +2）
    const panX = bw * 0.31;
    for (const side of [-1, 1] as const) {
      const px = side * panX;
      ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(px - 108, -112, 216, 102, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#4ade80';
      ctx.font = '800 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(side === -1 ? '反应物总电荷：+2' : '生成物总电荷：+2', px, -92);
    }

    // 左盘粒子
    drawIonSphere(ctx, -panX - 58, -46, 12, ION_PALETTES.Ca, 'Ca²⁺', showLabels);
    drawCarbonatePlanar(ctx, -panX - 10, -46, 0.2, 0.82, showLabels);
    drawIonSphere(ctx, -panX + 46, -54, 9.5, ION_PALETTES.H, 'H⁺', showLabels);
    drawIonSphere(ctx, -panX + 74, -36, 9.5, ION_PALETTES.H, 'H⁺', showLabels);

    // 右盘粒子
    drawIonSphere(ctx, panX - 64, -46, 12.5, ION_PALETTES.Ca, 'Ca²⁺', showLabels);
    drawWaterDipole(ctx, panX - 6, -46, 0.35, 1.15, true);
    drawGasBubble(ctx, panX + 58, -48, 19, true);

    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#4ade80';
    ctx.font = '700 12.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('电荷天平完全水平：左 (+2) === 右 (+2) ✓', midX, fulcrumY + 14);
    ctx.restore();
  }

  // Bottom 30%: Synchronized 4-step equation HUD
  const hudY = by + bh + 12;
  const hudH = h - hudY - 12;
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, hudY, bw, hudH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const midY = hudY + hudH * 0.44;
  ctx.font = '700 16.5px ui-monospace, SFMono-Regular, monospace';

  if (act === 0) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('① 写：CaCO₃(固体大理石) + 2HCl(aq) === CaCl₂(aq) + H₂O + CO₂↑', w / 2, midY);
  } else if (act === 1) {
    ctx.fillStyle = '#fde68a';
    ctx.fillText('② 拆：CaCO₃(不拆) + 2H⁺ + 2Cl⁻ === Ca²⁺ + 2Cl⁻ + H₂O + CO₂↑', w / 2, midY);
  } else if (act === 2) {
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('③ 删：CaCO₃ + 2H⁺ === Ca²⁺ + H₂O + CO₂↑  （已删去双边 2Cl⁻）', w / 2, midY);
  } else {
    ctx.fillStyle = '#4ade80';
    ctx.fillText('④ 查：CaCO₃ + 2H⁺ === Ca²⁺ + H₂O + CO₂↑  （原子与电荷双守恒 ✓）', w / 2, midY);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 12px system-ui, sans-serif';
  const footerNotes = [
    '第 1 步聚焦宏观反应事实：大理石与稀盐酸在固液界面反应并持续放出 CO₂ 气泡。',
    '第 2 步区分“可拆”与“不拆”：强酸与可溶盐拆成自由离子，难溶物、水与气体保留化学式。',
    '第 3 步聚焦反应实质：等量删去反应前后毫无变化的旁观离子 2Cl⁻。',
    '第 4 步核验守恒定律：确认原子种类数目与左右两侧总电荷（+2 = +2）完全相等。',
  ];
  ctx.fillText(footerNotes[act] ?? footerNotes[0], w / 2, hudY + hudH * 0.78);
  ctx.restore();
}

function renderK6CoexistenceLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  act: number,
  phase: number,
  t: number,
  showLabels: boolean,
) {
  if (act === 3) {
    // Act 4: Real colored hydrated ion showcase (4 realistic glass tubes)
    const gap = 14;
    const tubeW = (w - 56 - gap * 3) / 4;
    const tubeH = h - 86;
    const tubeY = 54;
    const tubes = [
      {
        title: 'Cu²⁺（蓝色）',
        tint: 'rgba(37, 99, 235, 0.38)',
        surface: 'rgba(96, 165, 250, 0.58)',
        kind: 'Cu' as const,
      },
      {
        title: 'Fe³⁺（棕黄色）',
        tint: 'rgba(217, 119, 6, 0.36)',
        surface: 'rgba(251, 191, 36, 0.55)',
        kind: 'Fe3' as const,
      },
      {
        title: 'Fe²⁺（浅绿色）',
        tint: 'rgba(16, 185, 129, 0.3)',
        surface: 'rgba(52, 211, 153, 0.48)',
        kind: 'Fe2' as const,
      },
      {
        title: 'MnO₄⁻（紫红色）',
        tint: 'rgba(192, 38, 211, 0.38)',
        surface: 'rgba(232, 121, 249, 0.55)',
        kind: 'MnO4' as const,
      },
    ];

    tubes.forEach((tb, idx) => {
      const x0 = 28 + idx * (tubeW + gap);
      drawGlassBeaker(ctx, x0, tubeY, tubeW, tubeH, 0.84, phase, tb.tint, tb.surface);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tb.title, x0 + tubeW / 2, 34);

      const cx = x0 + tubeW / 2;
      const cy = tubeY + tubeH * 0.52 + Math.sin(t + idx) * 10;
      if (tb.kind === 'MnO4') {
        drawPermanganateTetrahedron(ctx, cx, cy, t * 0.6 + idx, 1.15);
      } else {
        drawHydrationShell(ctx, cx, cy, 32, 6, true, t * 0.2 + idx);
        drawIonSphere(
          ctx,
          cx,
          cy,
          15,
          ION_PALETTES[tb.kind],
          tb.kind === 'Cu' ? 'Cu²⁺' : tb.kind === 'Fe3' ? 'Fe³⁺' : 'Fe²⁺',
          showLabels,
        );
      }
    });
    return;
  }

  // Acts 0..2: Real coexistence vs conflict reaction inside a glass beaker
  const bx = 36;
  const by = 24;
  const bw = w - 72;
  const bh = h - 52;
  drawGlassBeaker(ctx, bx, by, bw, bh, 0.86, phase);

  if (act === 0) {
    // Safe colorless solution: K+, Na+, Cl-, NO3- peacefully diffusing
    const safeIons = [
      { x: bx + bw * 0.22, y: by + 130, p: ION_PALETTES.K, r: 15, l: 'K⁺' },
      { x: bx + bw * 0.45, y: by + 220, p: ION_PALETTES.Na, r: 12, l: 'Na⁺' },
      { x: bx + bw * 0.68, y: by + 145, p: ION_PALETTES.Cl, r: 17, l: 'Cl⁻' },
      { x: bx + bw * 0.8, y: by + 250, p: ION_PALETTES.K, r: 15, l: 'K⁺' },
      { x: bx + bw * 0.3, y: by + 280, p: ION_PALETTES.Cl, r: 17, l: 'Cl⁻' },
    ];
    safeIons.forEach((ion, idx) => {
      const ix = ion.x + Math.sin(t + idx * 1.5) * 18;
      const iy = ion.y + Math.cos(t * 0.9 + idx) * 14;
      drawIonSphere(ctx, ix, iy, ion.r, ion.p, ion.l, showLabels);
    });
    ctx.fillStyle = '#86efac';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('安全共存状态：各离子彼此无沉淀、无气体、无弱电解质生成', bx + 18, by + 24);
  } else if (act === 1) {
    // Precipitation conflict: Ba2+ + SO4^2- crystallizing
    const p = phase;
    const cx = bx + bw * 0.5;
    const cy = by + bh * 0.48;
    const dist = Math.max(20, 120 * (1 - p));
    drawElectrostaticLine(ctx, cx - dist, cy, cx + dist, cy, 'rgba(248, 113, 113, 0.9)');
    drawIonSphere(ctx, cx - dist, cy, 16, ION_PALETTES.Ba, 'Ba²⁺', showLabels);
    drawSulfateTetrahedron(ctx, cx + dist, cy, t * 0.7, 1.1, showLabels);
    if (p > 0.65) {
      drawPrecipitateCrystal(ctx, cx, cy + (p - 0.65) * 180, 18, t * 0.3, 'white');
    }
    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('沉淀冲突警报：Ba²⁺ 与四面体 SO₄²⁻ 迅速结合生成白色 BaSO₄↓', bx + 18, by + 24);
  } else {
    // Acid-gas conflict: H+ + CO3^2- -> CO2 bubbles
    const cx = bx + bw * 0.5;
    drawCarbonatePlanar(ctx, cx, by + bh - 105, t * 0.5, 1.15, showLabels);
    drawIonSphere(
      ctx,
      cx - 52 + Math.sin(t) * 18,
      by + bh - 148,
      10,
      ION_PALETTES.H,
      'H⁺',
      showLabels,
    );
    drawIonSphere(
      ctx,
      cx + 52 - Math.sin(t) * 18,
      by + bh - 148,
      10,
      ION_PALETTES.H,
      'H⁺',
      showLabels,
    );
    for (let i = 0; i < 6; i++) {
      const p = (phase + i * 0.16) % 1;
      const gy = by + bh - 130 - p * (bh - 180);
      const gx = cx + Math.sin(t * 1.4 + i * 2) * 58;
      drawGasBubble(ctx, gx, gy, 14 + p * 6, true);
    }
    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('酸性气体冲突：强酸性（大量 H⁺）中 CO₃²⁻ 迅速逸出 CO₂↑ 气泡', bx + 18, by + 24);
  }
}

function renderK7EquationAuditLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  act: number,
  phase: number,
  t: number,
  showLabels: boolean,
) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 2);
  const leftX = w * 0.28;
  const rightX = w * 0.72;
  const centerY = h * 0.54;

  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(w * 0.08, h * 0.08, w * 0.84, h * 0.14, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const titles = [
    '第 1 幕：HCl+NaOH 与 HNO₃+KOH 同享净离子方程式 H⁺ + OH⁻ = H₂O',
    '第 2 幕：Ba(OH)₂ + H₂SO₄ 同时生成 BaSO₄↓ 与 2H₂O，不可漏写沉淀与系数',
    '第 3 幕：弱酸 CH₃COOH 与难溶物 CaCO₃ 在液相保持分子/晶格态，禁止拆写',
    '第 4 幕：电荷与原子双天平校验 — Fe + 2H⁺ = Fe²⁺ + H₂↑（左 +2 = 右 +2）',
  ];
  ctx.fillText(titles[act] ?? titles[0], w / 2, h * 0.15);
  ctx.restore();

  const drawChamber = (
    cx: number,
    title: string,
    formula: string,
    statusLabel: string,
    ok: boolean,
  ) => {
    const bw = w * 0.36;
    const bh = h * 0.56;
    const bx = cx - bw / 2;
    const by = centerY - bh / 2 + 12;

    ctx.save();
    ctx.fillStyle = ok ? 'rgba(6, 78, 59, 0.32)' : 'rgba(127, 29, 29, 0.32)';
    ctx.strokeStyle = ok ? 'rgba(52, 211, 153, 0.75)' : 'rgba(248, 113, 113, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, cx, by + 26);

    for (let i = 0; i < 6; i++) {
      const ang = t * 0.9 + i * 1.05;
      const px = cx + Math.cos(ang) * (bw * 0.28) * (0.6 + 0.3 * Math.sin(phase * Math.PI * 2 + i));
      const py = by + bh * 0.48 + Math.sin(ang * 1.2) * (bh * 0.16);
      ctx.beginPath();
      ctx.arc(px, py, 11 + pulse * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = ok
        ? i % 2 === 0
          ? '#38bdf8'
          : '#34d399'
        : i % 2 === 0
          ? '#f87171'
          : '#fbbf24';
      ctx.fill();
      if (showLabels) {
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lbl = ok ? (i % 2 === 0 ? 'H⁺' : 'OH⁻') : i % 2 === 0 ? 'Ba²⁺' : 'SO₄²⁻';
        ctx.fillText(lbl, px, py);
      }
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.fillText(formula, cx, by + bh - 44);

    ctx.fillStyle = ok ? '#6ee7b7' : '#fca5a5';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText(statusLabel, cx, by + bh - 20);
    ctx.restore();
  };

  if (act === 0) {
    drawChamber(leftX, '烧杯 A：HCl + NaOH', 'H⁺ + OH⁻ = H₂O', '✓ 强酸强碱生成可溶盐', true);
    drawChamber(rightX, '烧杯 B：HNO₃ + KOH', 'H⁺ + OH⁻ = H₂O', '✓ 相同净离子实质', true);
  } else if (act === 1) {
    drawChamber(leftX, '错误简写（漏沉淀）', 'H⁺ + OH⁻ = H₂O', '✕ 遗漏 BaSO₄↓ 与配比 2', false);
    drawChamber(
      rightX,
      '规范完整离子方程式',
      'Ba²⁺+2OH⁻+2H⁺+SO₄²⁻=BaSO₄↓+2H₂O',
      '✓ 沉淀与中和双全',
      true,
    );
  } else if (act === 2) {
    drawChamber(leftX, '错拆弱酸/难溶物', 'CO₃²⁻ + 2H⁺ = H₂O + CO₂↑', '✕ CaCO₃ 不可拆写', false);
    drawChamber(
      rightX,
      '保留分子/固体化学式',
      'CH₃COOH + OH⁻ = CH₃COO⁻ + H₂O',
      '✓ 拆写规则合规',
      true,
    );
  } else {
    drawChamber(
      leftX,
      '电荷不守恒（左+2 ≠ 右+3）',
      'Fe + 2H⁺ = Fe³⁺ + H₂↑',
      '✕ 违背事实且电荷失衡',
      false,
    );
    drawChamber(
      rightX,
      '原子与电荷双守恒',
      'Fe + 2H⁺ = Fe²⁺ + H₂↑',
      '✓ 左 +2 === 右 +2 放行',
      true,
    );
  }
}
