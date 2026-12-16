/**
 * High-craft 2D Canvas scientific molecular & laboratory apparatus renderer.
 * Models relative ionic radii (e.g. Na+ 102 pm vs Cl- 181 pm), bent 104.5 deg H2O dipoles,
 * 3D rotating tetrahedral SO4^2- / MnO4-, trigonal planar CO3^2-, linear O=C=O,
 * double-ring sucrose (C12H22O11), faceted micro-crystals, and realistic glassware/circuits.
 */

export function drawLabBackdrop(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.25,
    20,
    width * 0.5,
    height * 0.55,
    Math.max(width, height) * 0.85,
  );
  bg.addColorStop(0, '#13274c');
  bg.addColorStop(0.55, '#0b1730');
  bg.addColorStop(1, '#060c1b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle laboratory coordinate grid
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
  ctx.lineWidth = 1;
  for (let gx = 24; gx < width; gx += 36) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 24; gy < height; gy += 36) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGlassBeaker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  liquidRatio: number,
  phase: number,
  liquidTint = 'rgba(56, 189, 248, 0.14)',
  surfaceTint = 'rgba(125, 211, 252, 0.34)',
) {
  const liqTop = y + h * (1 - liquidRatio);
  const wave = Math.sin(phase * Math.PI * 2) * 2.2;

  ctx.save();
  // Liquid body with subtle vertical depth gradient
  ctx.beginPath();
  ctx.moveTo(x + 3, liqTop + wave);
  ctx.quadraticCurveTo(x + w * 0.25, liqTop - wave, x + w * 0.5, liqTop + wave * 0.5);
  ctx.quadraticCurveTo(x + w * 0.75, liqTop + wave * 1.4, x + w - 3, liqTop - wave * 0.6);
  ctx.lineTo(x + w - 3, y + h - 10);
  ctx.quadraticCurveTo(x + w - 3, y + h - 2, x + w - 12, y + h - 2);
  ctx.lineTo(x + 12, y + h - 2);
  ctx.quadraticCurveTo(x + 3, y + h - 2, x + 3, y + h - 10);
  ctx.closePath();

  const liqGrad = ctx.createLinearGradient(x, liqTop, x, y + h);
  liqGrad.addColorStop(0, surfaceTint);
  liqGrad.addColorStop(0.2, liquidTint);
  liqGrad.addColorStop(1, 'rgba(15, 23, 42, 0.32)');
  ctx.fillStyle = liqGrad;
  ctx.fill();

  // Animated curved meniscus highlight
  ctx.beginPath();
  ctx.moveTo(x + 4, liqTop + wave);
  ctx.quadraticCurveTo(x + w * 0.5, liqTop + 5 - wave * 0.5, x + w - 4, liqTop - wave * 0.6);
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.62)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Outer glass walls (open top with flared lip)
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 5, y);
  ctx.lineTo(x, y + 6);
  ctx.lineTo(x, y + h - 12);
  ctx.quadraticCurveTo(x, y + h, x + 12, y + h);
  ctx.lineTo(x + w - 12, y + h);
  ctx.quadraticCurveTo(x + w, y + h, x + w, y + h - 12);
  ctx.lineTo(x + w, y + 6);
  ctx.lineTo(x + w + 5, y);
  ctx.stroke();

  // Left & right glass specular reflection streaks
  const leftSpec = ctx.createLinearGradient(x + 5, y, x + 14, y);
  leftSpec.addColorStop(0, 'rgba(255,255,255,0.2)');
  leftSpec.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = leftSpec;
  ctx.fillRect(x + 5, y + 12, 9, h - 26);

  // Volumetric graduation ticks
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    const ty = y + h - i * (h * 0.18);
    ctx.beginPath();
    ctx.moveTo(x + w - 14, ty);
    ctx.lineTo(x + w - 4, ty);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawIonSphere(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  colors: {
    readonly light: string;
    readonly mid: string;
    readonly dark: string;
    readonly glow: string;
  },
  label: string,
  showLabel = true,
  alpha = 1,
) {
  ctx.save();
  ctx.globalAlpha = alpha;

  // Soft electrostatic aura
  const aura = ctx.createRadialGradient(x, y, radius * 0.35, x, y, radius * 1.95);
  aura.addColorStop(0, colors.glow);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.95, 0, Math.PI * 2);
  ctx.fill();

  // 3D sphere shading
  const sphere = ctx.createRadialGradient(
    x - radius * 0.34,
    y - radius * 0.34,
    radius * 0.08,
    x,
    y,
    radius,
  );
  sphere.addColorStop(0, colors.light);
  sphere.addColorStop(0.5, colors.mid);
  sphere.addColorStop(1, colors.dark);
  ctx.fillStyle = sphere;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Crisp specular glint
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.beginPath();
  ctx.ellipse(
    x - radius * 0.32,
    y - radius * 0.34,
    radius * 0.24,
    radius * 0.14,
    -Math.PI / 4,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  if (showLabel && label) {
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(2, 6, 23, 0.85)';
    ctx.shadowBlur = 4;
    ctx.font = `700 ${Math.max(10, Math.round(radius * 0.66))}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 0.5);
  }
  ctx.restore();
}

export const ION_PALETTES = {
  Na: { light: '#e0f2fe', mid: '#0284c7', dark: '#0c4a6e', glow: 'rgba(56, 189, 248, 0.42)' },
  Cl: { light: '#dcfce7', mid: '#16a34a', dark: '#14532d', glow: 'rgba(74, 222, 128, 0.38)' },
  Ba: { light: '#fef3c7', mid: '#d97706', dark: '#78350f', glow: 'rgba(251, 191, 36, 0.44)' },
  Ca: { light: '#ccfbf1', mid: '#0d9488', dark: '#134e4a', glow: 'rgba(45, 212, 191, 0.4)' },
  H: { light: '#fee2e2', mid: '#ef4444', dark: '#7f1d1d', glow: 'rgba(248, 113, 113, 0.52)' },
  Ag: { light: '#f8fafc', mid: '#94a3b8', dark: '#334155', glow: 'rgba(226, 232, 240, 0.42)' },
  Cu: { light: '#dbeafe', mid: '#2563eb', dark: '#1e3a8a', glow: 'rgba(59, 130, 246, 0.58)' },
  Fe3: { light: '#fef3c7', mid: '#b45309', dark: '#451a03', glow: 'rgba(217, 119, 6, 0.5)' },
  Fe2: { light: '#d1fae5', mid: '#10b981', dark: '#064e3b', glow: 'rgba(52, 211, 153, 0.45)' },
  K: { light: '#ede9fe', mid: '#7c3aed', dark: '#4c1d95', glow: 'rgba(167, 139, 250, 0.36)' },
} as const;

/**
 * Draw realistic bent V-shaped H2O dipole (104.5 deg angle).
 * angle = 0 means Oxygen is at (0,0) and the two Hydrogens point toward +X.
 */
export function drawWaterDipole(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale = 1,
  showPolarity = false,
  alpha = 0.94,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const bondLen = 11.5;
  const halfAngle = (52.25 * Math.PI) / 180;
  const hx1 = Math.cos(halfAngle) * bondLen;
  const hy1 = Math.sin(halfAngle) * bondLen;
  const hx2 = Math.cos(-halfAngle) * bondLen;
  const hy2 = Math.sin(-halfAngle) * bondLen;

  // Covalent O-H bond cylinders
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(hx1, hy1);
  ctx.moveTo(0, 0);
  ctx.lineTo(hx2, hy2);
  ctx.stroke();

  // Oxygen atom (red, delta-)
  const oGrad = ctx.createRadialGradient(-2.4, -2.4, 0.8, 0, 0, 8.2);
  oGrad.addColorStop(0, '#fecaca');
  oGrad.addColorStop(0.55, '#ef4444');
  oGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = oGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
  ctx.fill();

  // Two Hydrogen atoms (white/ice-blue, delta+)
  for (const [hx, hy] of [
    [hx1, hy1],
    [hx2, hy2],
  ]) {
    const hGrad = ctx.createRadialGradient(hx - 1.2, hy - 1.2, 0.5, hx, hy, 5);
    hGrad.addColorStop(0, '#ffffff');
    hGrad.addColorStop(0.65, '#cbd5e1');
    hGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.arc(hx, hy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (showPolarity) {
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('δ⁻', -1, 0.5);
  }
  ctx.restore();
}

export function drawElectrostaticLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = 'rgba(250, 204, 21, 0.65)',
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

/**
 * 3D rotating tetrahedral SO4^2- (central yellow S + 4 red O atoms depth-sorted).
 */
export function drawSulfateTetrahedron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotY: number,
  scale = 1,
  showLabel = true,
  alpha = 1,
) {
  const d = 15.5 * scale;
  const rawVerts: readonly [number, number, number][] = [
    [0, -d, 0],
    [d * 0.94, d * 0.33, 0],
    [-d * 0.47, d * 0.33, d * 0.81],
    [-d * 0.47, d * 0.33, -d * 0.81],
  ];

  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const tiltX = 0.32;
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);

  type AtomNode = {
    readonly kind: 'S' | 'O';
    readonly px: number;
    readonly py: number;
    readonly pz: number;
  };
  const nodes: AtomNode[] = [{ kind: 'S', px: 0, py: 0, pz: 0 }];

  for (const [vx, vy, vz] of rawVerts) {
    const rx = vx * cosY - vz * sinY;
    const rz1 = vx * sinY + vz * cosY;
    const ry = vy * cosX - rz1 * sinX;
    const rz = vy * sinX + rz1 * cosX;
    nodes.push({ kind: 'O', px: rx, py: ry, pz: rz });
  }

  nodes.sort((a, b) => a.pz - b.pz);

  ctx.save();
  ctx.globalAlpha = alpha;
  // Negative charge halo
  const halo = ctx.createRadialGradient(x, y, 6 * scale, x, y, 28 * scale);
  halo.addColorStop(0, 'rgba(168, 85, 247, 0.32)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, 28 * scale, 0, Math.PI * 2);
  ctx.fill();

  for (const n of nodes) {
    if (n.kind === 'O') {
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.lineWidth = 2.4 * scale;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + n.px, y + n.py);
      ctx.stroke();
    }
    const r = (n.kind === 'S' ? 10.5 : 7.2) * scale * (1 + n.pz / (85 * scale));
    const grad = ctx.createRadialGradient(
      x + n.px - r * 0.3,
      y + n.py - r * 0.3,
      r * 0.1,
      x + n.px,
      y + n.py,
      r,
    );
    if (n.kind === 'S') {
      grad.addColorStop(0, '#fef9c3');
      grad.addColorStop(0.55, '#eab308');
      grad.addColorStop(1, '#854d0e');
    } else {
      grad.addColorStop(0, '#fecaca');
      grad.addColorStop(0.55, '#ef4444');
      grad.addColorStop(1, '#7f1d1d');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x + n.px, y + n.py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (showLabel) {
    ctx.fillStyle = '#f3e8ff';
    ctx.shadowColor = 'rgba(2, 6, 23, 0.9)';
    ctx.shadowBlur = 4;
    ctx.font = `700 ${Math.round(11 * scale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('SO₄²⁻', x, y + 26 * scale);
  }
  ctx.restore();
}

/**
 * 3D rotating tetrahedral MnO4- (purple Mn + 4 red O).
 */
export function drawPermanganateTetrahedron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotY: number,
  scale = 1,
) {
  const d = 14 * scale;
  const rawVerts: readonly [number, number, number][] = [
    [0, -d, 0],
    [d * 0.94, d * 0.33, 0],
    [-d * 0.47, d * 0.33, d * 0.81],
    [-d * 0.47, d * 0.33, -d * 0.81],
  ];
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);

  ctx.save();
  const halo = ctx.createRadialGradient(x, y, 4, x, y, 28 * scale);
  halo.addColorStop(0, 'rgba(192, 38, 211, 0.5)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, 28 * scale, 0, Math.PI * 2);
  ctx.fill();

  for (const [vx, vy, vz] of rawVerts) {
    const rx = vx * cosY - vz * sinY;
    ctx.strokeStyle = 'rgba(240, 171, 252, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + rx, y + vy);
    ctx.stroke();

    const oGrad = ctx.createRadialGradient(x + rx - 2, y + vy - 2, 1, x + rx, y + vy, 6.5 * scale);
    oGrad.addColorStop(0, '#fecaca');
    oGrad.addColorStop(0.6, '#ef4444');
    oGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = oGrad;
    ctx.beginPath();
    ctx.arc(x + rx, y + vy, 6.5 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  const mnGrad = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, 10 * scale);
  mnGrad.addColorStop(0, '#f5d0fe');
  mnGrad.addColorStop(0.55, '#c026d3');
  mnGrad.addColorStop(1, '#701a75');
  ctx.fillStyle = mnGrad;
  ctx.beginPath();
  ctx.arc(x, y, 10 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fae8ff';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MnO₄⁻', x, y + 25 * scale);
  ctx.restore();
}

/**
 * Trigonal planar CO3^2- (120 deg, dark carbon + 3 red oxygens).
 */
export function drawCarbonatePlanar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  scale = 1,
  showLabel = true,
) {
  ctx.save();
  ctx.translate(x, y);

  const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 26 * scale);
  halo.addColorStop(0, 'rgba(56, 189, 248, 0.3)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 26 * scale, 0, Math.PI * 2);
  ctx.fill();

  const bond = 14 * scale;
  for (let i = 0; i < 3; i++) {
    const a = rot + (i * Math.PI * 2) / 3;
    const ox = Math.cos(a) * bond;
    const oy = Math.sin(a) * bond;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.8)';
    ctx.lineWidth = 2.6 * scale;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(ox, oy);
    ctx.stroke();

    const oGrad = ctx.createRadialGradient(ox - 2, oy - 2, 1, ox, oy, 7 * scale);
    oGrad.addColorStop(0, '#fecaca');
    oGrad.addColorStop(0.55, '#ef4444');
    oGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = oGrad;
    ctx.beginPath();
    ctx.arc(ox, oy, 7 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  const cGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, 8.2 * scale);
  cGrad.addColorStop(0, '#cbd5e1');
  cGrad.addColorStop(0.55, '#475569');
  cGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 8.2 * scale, 0, Math.PI * 2);
  ctx.fill();

  if (showLabel) {
    ctx.fillStyle = '#e0f2fe';
    ctx.font = `700 ${Math.round(10.5 * scale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('CO₃²⁻', 0, 24 * scale);
  }
  ctx.restore();
}

/**
 * Linear O=C=O (180 deg) with double bond lines.
 */
export function drawLinearCO2(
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

  // Double bond lines
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(12, -2);
  ctx.moveTo(-12, 2);
  ctx.lineTo(12, 2);
  ctx.stroke();

  // Left & Right Oxygen
  for (const ox of [-13, 13]) {
    const oGrad = ctx.createRadialGradient(ox - 1.5, -1.5, 0.5, ox, 0, 6.2);
    oGrad.addColorStop(0, '#fecaca');
    oGrad.addColorStop(0.55, '#ef4444');
    oGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = oGrad;
    ctx.beginPath();
    ctx.arc(ox, 0, 6.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Center Carbon
  const cGrad = ctx.createRadialGradient(-1.5, -1.5, 0.5, 0, 0, 6.8);
  cGrad.addColorStop(0, '#cbd5e1');
  cGrad.addColorStop(0.55, '#475569');
  cGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 6.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawHydroxide(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  showLabel = true,
) {
  ctx.save();
  ctx.translate(x, y);
  const hx = Math.cos(angle) * 11;
  const hy = Math.sin(angle) * 11;

  const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 22);
  halo.addColorStop(0, 'rgba(96, 165, 250, 0.42)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(hx, hy);
  ctx.stroke();

  const oGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, 9.5);
  oGrad.addColorStop(0, '#fecaca');
  oGrad.addColorStop(0.55, '#ef4444');
  oGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = oGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();

  const hGrad = ctx.createRadialGradient(hx - 1, hy - 1, 0.5, hx, hy, 5.5);
  hGrad.addColorStop(0, '#ffffff');
  hGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
  ctx.fill();

  if (showLabel) {
    ctx.fillStyle = '#bfdbfe';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OH⁻', 0, 20);
  }
  ctx.restore();
}

/**
 * Authentic double-ring Sucrose disaccharide (6-ring glucose + O bridge + 5-ring fructose).
 */
export function drawSucroseDisaccharide(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  scale = 1,
  showLabel = true,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // 6-membered glucose ring (left)
  ctx.strokeStyle = '#d8b4fe';
  ctx.fillStyle = 'rgba(168, 85, 247, 0.28)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const rx = -13 + Math.cos(a) * 10;
    const ry = Math.sin(a) * 10;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glycosidic oxygen bridge
  ctx.strokeStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-3, 0);
  ctx.lineTo(4, 0);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(0.5, -2, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // 5-membered fructose ring (right)
  ctx.strokeStyle = '#c4b5fd';
  ctx.fillStyle = 'rgba(139, 92, 246, 0.28)';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    const rx = 13 + Math.cos(a) * 9;
    const ry = Math.sin(a) * 9;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Peripheral -OH oxygen dots
  ctx.fillStyle = '#f87171';
  for (const [ox, oy] of [
    [-24, -6],
    [-14, 13],
    [14, -12],
    [24, 5],
  ]) {
    ctx.beginPath();
    ctx.arc(ox, oy, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (showLabel) {
    ctx.save();
    ctx.fillStyle = '#e9d5ff';
    ctx.font = '600 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('C₁₂H₂₂O₁₁', x, y + 21 * scale);
    ctx.restore();
  }
}

export function drawGasBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  withCO2 = true,
) {
  ctx.save();
  const grad = ctx.createRadialGradient(
    x - radius * 0.3,
    y - radius * 0.3,
    radius * 0.1,
    x,
    y,
    radius,
  );
  grad.addColorStop(0, 'rgba(224, 242, 254, 0.55)');
  grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.18)');
  grad.addColorStop(1, 'rgba(186, 230, 253, 0.72)');
  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crescent specular highlight
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.beginPath();
  ctx.ellipse(
    x - radius * 0.34,
    y - radius * 0.34,
    radius * 0.24,
    radius * 0.12,
    -0.7,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  if (withCO2 && radius >= 14) {
    drawLinearCO2(ctx, x, y + 1, 0.15, radius / 26);
  }
  ctx.restore();
}

export function drawPrecipitateCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  tint: 'white' | 'blue' = 'white',
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Faceted orthorhombic / hexagonal micro-crystal polygon
  const pts: readonly [number, number][] = [
    [-size, -size * 0.35],
    [-size * 0.35, -size * 0.85],
    [size * 0.55, -size * 0.7],
    [size, 0],
    [size * 0.45, size * 0.8],
    [-size * 0.55, size * 0.65],
  ];

  const grad = ctx.createLinearGradient(-size, -size, size, size);
  if (tint === 'blue') {
    grad.addColorStop(0, '#bfdbfe');
    grad.addColorStop(0.5, '#60a5fa');
    grad.addColorStop(1, '#1d4ed8');
  } else {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, '#e2e8f0');
    grad.addColorStop(1, '#94a3b8');
  }
  ctx.fillStyle = grad;
  ctx.strokeStyle = tint === 'blue' ? '#dbeafe' : '#f8fafc';
  ctx.lineWidth = 1.2;

  ctx.beginPath();
  pts.forEach(([px, py], i) => {
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Internal crystal facet line
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-size * 0.35, -size * 0.85);
  ctx.lineTo(0, 0);
  ctx.lineTo(size * 0.45, size * 0.8);
  ctx.stroke();
  ctx.restore();
}

export function drawCircuitAndBulb(
  ctx: CanvasRenderingContext2D,
  leftX: number,
  rightX: number,
  topY: number,
  electrodeBottomY: number,
  isConducting: boolean,
  switchClosed: boolean,
  phase: number,
) {
  const midX = (leftX + rightX) / 2;

  ctx.save();
  // Graphite electrodes immersed in solution
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.2;
  ctx.fillRect(leftX - 5, topY + 42, 10, electrodeBottomY - (topY + 42));
  ctx.strokeRect(leftX - 5, topY + 42, 10, electrodeBottomY - (topY + 42));
  ctx.fillRect(rightX - 5, topY + 42, 10, electrodeBottomY - (topY + 42));
  ctx.strokeRect(rightX - 5, topY + 42, 10, electrodeBottomY - (topY + 42));

  // Electrode polarity signs
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('阴极 (−)', leftX, topY + 34);
  ctx.fillStyle = '#f87171';
  ctx.fillText('阳极 (+)', rightX, topY + 34);

  // Copper wires
  ctx.strokeStyle = isConducting ? '#fbbf24' : '#94a3b8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(leftX, topY + 42);
  ctx.lineTo(leftX, topY);
  ctx.lineTo(midX - 24, topY);
  ctx.moveTo(midX + 24, topY);
  ctx.lineTo(rightX, topY);
  ctx.lineTo(rightX, topY + 42);
  ctx.stroke();

  // Animated electron dots along top wire when conducting
  if (isConducting) {
    ctx.fillStyle = '#fde047';
    for (let i = 0; i < 6; i++) {
      const p = (phase + i / 6) % 1;
      const ex = rightX - p * (rightX - leftX);
      if (Math.abs(ex - midX) > 22) {
        ctx.beginPath();
        ctx.arc(ex, topY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Realistic glass bulb at center
  const bulbY = topY;
  if (isConducting) {
    const bloom = ctx.createRadialGradient(midX, bulbY, 4, midX, bulbY, 44);
    bloom.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
    bloom.addColorStop(0.45, 'rgba(250, 204, 21, 0.35)');
    bloom.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(midX, bulbY, 44, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = isConducting ? 'rgba(254, 240, 138, 0.9)' : 'rgba(51, 65, 85, 0.72)';
  ctx.strokeStyle = isConducting ? '#fef08a' : '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(midX, bulbY, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Coiled tungsten filament
  ctx.strokeStyle = isConducting ? '#ffffff' : '#64748b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(midX - 8, bulbY + 7);
  ctx.lineTo(midX - 5, bulbY - 4);
  ctx.lineTo(midX - 2, bulbY + 2);
  ctx.lineTo(midX + 2, bulbY - 4);
  ctx.lineTo(midX + 5, bulbY + 2);
  ctx.lineTo(midX + 8, bulbY + 7);
  ctx.stroke();

  // Switch badge
  ctx.fillStyle = switchClosed ? '#4ade80' : '#94a3b8';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(switchClosed ? '开关：闭合' : '开关：断开', midX, topY + 28);
  ctx.restore();
}
