import { useEffect, useRef, useState } from 'react';
import { drawWaterDipole } from '../molecularRenderer';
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

type SpeciesCategory =
  'STRONG_ELECTROLYTE' | 'POLYATOMIC' | 'NON_ELECTROLYTE' | 'WEAK' | 'INSOLUBLE';

interface SwimSpeciesDef {
  readonly id: string;
  readonly formula: string;
  readonly name: string;
  readonly canSplit: boolean;
  readonly category: SpeciesCategory;
  readonly points: number;
  readonly radius: number;
  readonly speed: number;
  readonly wave: 1 | 2 | 3;
  readonly products?: readonly string[];
  readonly equation?: string;
  readonly shieldReason?: string;
  readonly renderParts: readonly { species: string; dx: number; dy: number; scale: number }[];
  readonly isCrystal?: boolean;
}

const SPECIES_CATALOG: readonly SwimSpeciesDef[] = [
  // ===== 可拆：强电解质（10种） =====
  {
    id: 'nacl',
    formula: 'NaCl',
    name: '氯化钠',
    canSplit: true,
    category: 'STRONG_ELECTROLYTE',
    points: 100,
    radius: 30,
    speed: 1.35,
    wave: 1,
    products: ['Na⁺', 'Cl⁻'],
    equation: 'NaCl === Na⁺ + Cl⁻',
    renderParts: [
      { species: 'Na⁺', dx: -13, dy: 0, scale: 0.85 },
      { species: 'Cl⁻', dx: 13, dy: 0, scale: 0.85 },
    ],
  },
  {
    id: 'hcl',
    formula: 'HCl',
    name: '氯化氢（强酸）',
    canSplit: true,
    category: 'STRONG_ELECTROLYTE',
    points: 100,
    radius: 28,
    speed: 1.55,
    wave: 1,
    products: ['H⁺', 'Cl⁻'],
    equation: 'HCl === H⁺ + Cl⁻',
    renderParts: [
      { species: 'H⁺', dx: -13, dy: 0, scale: 0.88 },
      { species: 'Cl⁻', dx: 11, dy: 0, scale: 0.85 },
    ],
  },
  {
    id: 'naoh',
    formula: 'NaOH',
    name: '氢氧化钠（强碱）',
    canSplit: true,
    category: 'STRONG_ELECTROLYTE',
    points: 110,
    radius: 30,
    speed: 1.3,
    wave: 1,
    products: ['Na⁺', 'OH⁻'],
    equation: 'NaOH === Na⁺ + OH⁻',
    renderParts: [
      { species: 'Na⁺', dx: -14, dy: 0, scale: 0.82 },
      { species: 'OH⁻', dx: 14, dy: 0, scale: 0.82 },
    ],
  },
  {
    id: 'h2so4',
    formula: 'H₂SO₄',
    name: '硫酸（二元强酸）',
    canSplit: true,
    category: 'STRONG_ELECTROLYTE',
    points: 150,
    radius: 34,
    speed: 1.18,
    wave: 1,
    products: ['H⁺', 'H⁺', 'SO₄²⁻'],
    equation: 'H₂SO₄ === 2H⁺ + SO₄²⁻',
    renderParts: [
      { species: 'SO₄²⁻', dx: 4, dy: 0, scale: 0.78 },
      { species: 'H⁺', dx: -21, dy: -10, scale: 0.82 },
      { species: 'H⁺', dx: -21, dy: 10, scale: 0.82 },
    ],
  },
  {
    id: 'baoh2',
    formula: 'Ba(OH)₂',
    name: '氢氧化钡（强碱）',
    canSplit: true,
    category: 'STRONG_ELECTROLYTE',
    points: 150,
    radius: 34,
    speed: 1.15,
    wave: 1,
    products: ['Ba²⁺', 'OH⁻', 'OH⁻'],
    equation: 'Ba(OH)₂ === Ba²⁺ + 2OH⁻',
    renderParts: [
      { species: 'Ba²⁺', dx: 0, dy: 0, scale: 0.82 },
      { species: 'OH⁻', dx: -24, dy: -6, scale: 0.72 },
      { species: 'OH⁻', dx: 24, dy: 6, scale: 0.72 },
    ],
  },
  {
    id: 'na2so4',
    formula: 'Na₂SO₄',
    name: '硫酸钠',
    canSplit: true,
    category: 'STRONG_ELECTROLYTE',
    points: 150,
    radius: 35,
    speed: 1.15,
    wave: 1,
    products: ['Na⁺', 'Na⁺', 'SO₄²⁻'],
    equation: 'Na₂SO₄ === 2Na⁺ + SO₄²⁻',
    renderParts: [
      { species: 'SO₄²⁻', dx: 0, dy: 0, scale: 0.78 },
      { species: 'Na⁺', dx: -24, dy: -8, scale: 0.76 },
      { species: 'Na⁺', dx: 24, dy: 8, scale: 0.76 },
    ],
  },
  {
    id: 'k2co3',
    formula: 'K₂CO₃',
    name: '碳酸钾',
    canSplit: true,
    category: 'STRONG_ELECTROLYTE',
    points: 150,
    radius: 34,
    speed: 1.25,
    wave: 2,
    products: ['K⁺', 'K⁺', 'CO₃²⁻'],
    equation: 'K₂CO₃ === 2K⁺ + CO₃²⁻',
    renderParts: [
      { species: 'CO₃²⁻', dx: 0, dy: 0, scale: 0.78 },
      { species: 'K⁺', dx: -24, dy: -6, scale: 0.75 },
      { species: 'K⁺', dx: 24, dy: 6, scale: 0.75 },
    ],
  },
  {
    id: 'nahco3',
    formula: 'NaHCO₃',
    name: '碳酸氢钠（酸式盐）',
    canSplit: true,
    category: 'STRONG_ELECTROLYTE',
    points: 160,
    radius: 32,
    speed: 1.28,
    wave: 2,
    products: ['Na⁺', 'HCO₃⁻'],
    equation: 'NaHCO₃ === Na⁺ + HCO₃⁻',
    renderParts: [
      { species: 'Na⁺', dx: -15, dy: 0, scale: 0.82 },
      { species: 'HCO₃⁻', dx: 14, dy: 0, scale: 0.85 },
    ],
  },
  {
    id: 'cuso4',
    formula: 'CuSO₄',
    name: '硫酸铜',
    canSplit: true,
    category: 'STRONG_ELECTROLYTE',
    points: 150,
    radius: 33,
    speed: 1.22,
    wave: 3,
    products: ['Cu²⁺', 'SO₄²⁻'],
    equation: 'CuSO₄ === Cu²⁺ + SO₄²⁻',
    renderParts: [
      { species: 'Cu²⁺', dx: -15, dy: 0, scale: 0.85 },
      { species: 'SO₄²⁻', dx: 15, dy: 0, scale: 0.78 },
    ],
  },
  {
    id: 'fecl3',
    formula: 'FeCl₃',
    name: '氯化铁（高分金鱼）',
    canSplit: true,
    category: 'STRONG_ELECTROLYTE',
    points: 200,
    radius: 36,
    speed: 1.48,
    wave: 3,
    products: ['Fe³⁺', 'Cl⁻', 'Cl⁻', 'Cl⁻'],
    equation: 'FeCl₃ === Fe³⁺ + 3Cl⁻',
    renderParts: [
      { species: 'Fe³⁺', dx: 0, dy: 0, scale: 0.86 },
      { species: 'Cl⁻', dx: -22, dy: -12, scale: 0.68 },
      { species: 'Cl⁻', dx: 22, dy: -12, scale: 0.68 },
      { species: 'Cl⁻', dx: 0, dy: 21, scale: 0.68 },
    ],
  },

  // ===== 不可拆：原子团 / 非电解质 / 弱电解质 / 难溶物（10种） =====
  {
    id: 'so4',
    formula: 'SO₄²⁻',
    name: '硫酸根原子团',
    canSplit: false,
    category: 'POLYATOMIC',
    points: -50,
    radius: 30,
    speed: 1.25,
    wave: 1,
    shieldReason: '共价键护盾反弹！SO₄²⁻ 是完整原子团，内部 S—O 共价键牢固，绝对不能拆开！',
    renderParts: [{ species: 'SO₄²⁻', dx: 0, dy: 0, scale: 0.95 }],
  },
  {
    id: 'co3',
    formula: 'CO₃²⁻',
    name: '碳酸根原子团',
    canSplit: false,
    category: 'POLYATOMIC',
    points: -50,
    radius: 29,
    speed: 1.35,
    wave: 1,
    shieldReason: '共价键护盾反弹！CO₃²⁻ 是平面三角形原子团，电离时保持整体，不可拆！',
    renderParts: [{ species: 'CO₃²⁻', dx: 0, dy: 0, scale: 0.95 }],
  },
  {
    id: 'oh',
    formula: 'OH⁻',
    name: '氢氧根原子团',
    canSplit: false,
    category: 'POLYATOMIC',
    points: -50,
    radius: 27,
    speed: 1.45,
    wave: 1,
    shieldReason: '共价键护盾反弹！OH⁻ 内部 O—H 为共价键，不能拆成 O²⁻ 和 H⁺！',
    renderParts: [{ species: 'OH⁻', dx: 0, dy: 0, scale: 0.96 }],
  },
  {
    id: 'hco3',
    formula: 'HCO₃⁻',
    name: '碳酸氢根',
    canSplit: false,
    category: 'POLYATOMIC',
    points: -50,
    radius: 29,
    speed: 1.32,
    wave: 2,
    shieldReason: '酸式根护盾反弹！HCO₃⁻ 是弱酸酸式根，在水中极难继续拆成 H⁺ 和 CO₃²⁻！',
    renderParts: [{ species: 'HCO₃⁻', dx: 0, dy: 0, scale: 0.98 }],
  },
  {
    id: 'no3',
    formula: 'NO₃⁻',
    name: '硝酸根原子团',
    canSplit: false,
    category: 'POLYATOMIC',
    points: -50,
    radius: 28,
    speed: 1.4,
    wave: 2,
    shieldReason: '共价键护盾反弹！NO₃⁻ 是整体酸根原子团，水中不可拆分！',
    renderParts: [{ species: 'NO₃⁻', dx: 0, dy: 0, scale: 0.98 }],
  },
  {
    id: 'sucrose',
    formula: 'C₁₂H₂₂O₁₁',
    name: '蔗糖（非电解质）',
    canSplit: false,
    category: 'NON_ELECTROLYTE',
    points: -50,
    radius: 34,
    speed: 1.05,
    wave: 1,
    shieldReason: '非电解质护盾反弹！蔗糖溶于水仍以完整分子游动，不会电离出离子！',
    renderParts: [{ species: 'C₁₂H₂₂O₁₁', dx: 0, dy: 0, scale: 0.95 }],
  },
  {
    id: 'ethanol',
    formula: 'C₂H₅OH',
    name: '乙醇（非电解质）',
    canSplit: false,
    category: 'NON_ELECTROLYTE',
    points: -50,
    radius: 30,
    speed: 1.28,
    wave: 2,
    shieldReason: '非电解质护盾反弹！乙醇（酒精）是非电解质，不能电离出 OH⁻！',
    renderParts: [
      { species: 'CO₂', dx: -8, dy: 0, scale: 0.72 },
      { species: 'OH⁻', dx: 15, dy: 0, scale: 0.74 },
    ],
  },
  {
    id: 'ch3cooh',
    formula: 'CH₃COOH',
    name: '醋酸（弱电解质）',
    canSplit: false,
    category: 'WEAK',
    points: -50,
    radius: 31,
    speed: 1.24,
    wave: 3,
    shieldReason: '弱电解质护盾反弹！醋酸在水中主要以分子形式存在，不能按强电解质完全拆开！',
    renderParts: [
      { species: 'CO₃²⁻', dx: -8, dy: 0, scale: 0.75 },
      { species: 'H⁺', dx: 17, dy: 0, scale: 0.8 },
    ],
  },
  {
    id: 'baso4',
    formula: 'BaSO₄(s)',
    name: '硫酸钡（难溶盐）',
    canSplit: false,
    category: 'INSOLUBLE',
    points: -50,
    radius: 32,
    speed: 0.95,
    wave: 1,
    shieldReason: '难溶沉淀护盾反弹！BaSO₄ 极难溶于水，水中几乎不电离，不能拆写！',
    renderParts: [{ species: 'Ba²⁺', dx: 0, dy: 0, scale: 0.85 }],
    isCrystal: true,
  },
  {
    id: 'caco3',
    formula: 'CaCO₃(s)',
    name: '碳酸钙（难溶盐）',
    canSplit: false,
    category: 'INSOLUBLE',
    points: -50,
    radius: 31,
    speed: 1.0,
    wave: 3,
    shieldReason: '难溶沉淀护盾反弹！CaCO₃ 难溶于水，不能拆成自由移动的离子！',
    renderParts: [{ species: 'Ca²⁺', dx: 0, dy: 0, scale: 0.85 }],
    isCrystal: true,
  },
];

interface SwimTarget {
  uid: number;
  def: SwimSpeciesDef;
  x: number;
  y: number;
  baseY: number;
  vx: number;
  dir: 1 | -1;
  phase: number;
  amp: number;
  freq: number;
  shieldFlash: number;
}

interface WaterShell {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  power: 1 | 2 | 3;
  bounced: boolean;
  life: number;
}

interface HydrationNet {
  x: number;
  y: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

interface SplitFragment {
  species: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface AmbientBubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  wobble: number;
}

interface CaptureLogItem {
  readonly id: number;
  readonly formula: string;
  readonly equation: string;
  readonly points: number;
}

const TARGET_CAPTURES = 10;

export interface K2IonFactoryGameProps {
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

function drawCrystalRock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  phase: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(phase) * 0.12);
  const pts = [
    [-r * 0.9, -r * 0.2],
    [-r * 0.4, -r * 0.85],
    [r * 0.5, -r * 0.72],
    [r * 0.95, -r * 0.05],
    [r * 0.6, r * 0.78],
    [-r * 0.55, r * 0.75],
  ];
  const grad = ctx.createLinearGradient(-r, -r, r, r);
  grad.addColorStop(0, '#f8fafc');
  grad.addColorStop(0.5, '#cbd5e1');
  grad.addColorStop(1, '#64748b');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach(([px, py], i) => {
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 内部晶面折线
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.4, -r * 0.85);
  ctx.lineTo(0, 0);
  ctx.lineTo(r * 0.95, -r * 0.05);
  ctx.moveTo(0, 0);
  ctx.lineTo(-r * 0.55, r * 0.75);
  ctx.stroke();
  ctx.restore();
}

function drawHydrationNet(ctx: CanvasRenderingContext2D, net: HydrationNet) {
  const progress = 1 - net.life / net.maxLife;
  const r = net.maxRadius * (0.35 + 0.65 * Math.min(1, progress * 1.6));
  const alpha = Math.max(0, 1 - progress);

  ctx.save();
  ctx.translate(net.x, net.y);
  ctx.globalAlpha = alpha;

  // 外圈能量环
  const grad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
  grad.addColorStop(0.75, 'rgba(56, 189, 248, 0.25)');
  grad.addColorStop(1, 'rgba(34, 211, 238, 0.7)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // 渔网经纬网格
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 1.6;
  const spokes = 8;
  for (let i = 0; i < spokes; i += 1) {
    const a = (Math.PI * 2 * i) / spokes + progress * 0.35;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  for (const ringRatio of [0.42, 0.72, 1]) {
    ctx.beginPath();
    for (let i = 0; i <= spokes; i += 1) {
      const a = (Math.PI * 2 * i) / spokes + progress * 0.35;
      const px = Math.cos(a) * r * ringRatio;
      const py = Math.sin(a) * r * ringRatio;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function K2IonFactoryGame({ completed = false, onMarkCompleted }: K2IonFactoryGameProps) {
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [captures, setCaptures] = useState(0);
  const [cannonPower, setCannonPower] = useState<1 | 2 | 3>(1);
  const [xrayHint, setXrayHint] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [finished, setFinished] = useState(false);
  const [captureLog, setCaptureLog] = useState<CaptureLogItem[]>([]);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'success' | 'error'; text: string }>({
    kind: 'info',
    text: '移动鼠标瞄准游动的微粒，点击发射极性水分子炮弹！只捕获可完全电离的强电解质，避开原子团、非电解质、弱电解质与难溶物！',
  });

  const wave: 1 | 2 | 3 = captures < 3 ? 1 : captures < 7 ? 2 : 3;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const aimRef = useRef({ x: 410, y: 150 });
  const recoilRef = useRef(0);
  const shakeRef = useRef(0);
  const uidRef = useRef(1);
  const targetsRef = useRef<SwimTarget[]>([]);
  const shellsRef = useRef<WaterShell[]>([]);
  const netsRef = useRef<HydrationNet[]>([]);
  const fragmentsRef = useRef<SplitFragment[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const bubblesRef = useRef<AmbientBubble[]>(
    Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 37) % 800) + 10,
      y: ((i * 53) % 340) + 20,
      r: 2 + (i % 4) * 1.4,
      vy: 0.35 + (i % 5) * 0.14,
      wobble: i * 0.7,
    })),
  );

  const liveRef = useRef({
    wave,
    captures,
    combo,
    cannonPower,
    xrayHint,
    sfxOn,
    finished,
  });
  liveRef.current = { wave, captures, combo, cannonPower, xrayHint, sfxOn, finished };

  const spawnTarget = (
    forceSplittable?: boolean,
    initialX?: number,
    usedIds?: Set<string>,
  ): SwimTarget => {
    const curWave = liveRef.current.wave;
    const activeIds = usedIds ?? new Set(targetsRef.current.map((t) => t.def.id));
    const basePool = SPECIES_CATALOG.filter((s) => {
      if (s.wave > curWave) return false;
      if (forceSplittable !== undefined && s.canSplit !== forceSplittable) return false;
      return true;
    });
    const uniquePool = basePool.filter((s) => !activeIds.has(s.id));
    const pool = uniquePool.length > 0 ? uniquePool : basePool;
    const def = pool[Math.floor(Math.random() * pool.length)] ?? SPECIES_CATALOG[0];
    if (usedIds) usedIds.add(def.id);
    const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
    const baseY = 74 + Math.random() * 195;
    const x = initialX !== undefined ? initialX : dir === 1 ? -48 : 868;
    uidRef.current += 1;
    return {
      uid: uidRef.current,
      def,
      x,
      y: baseY,
      baseY,
      vx: def.speed * (0.88 + Math.random() * 0.28) * dir,
      dir,
      phase: Math.random() * Math.PI * 2,
      amp: 12 + Math.random() * 18,
      freq: 0.02 + Math.random() * 0.018,
      shieldFlash: 0,
    };
  };

  const resetPool = () => {
    const used = new Set<string>();
    const initial: SwimTarget[] = [
      spawnTarget(true, 130, used),
      spawnTarget(false, 250, used),
      spawnTarget(true, 390, used),
      spawnTarget(false, 520, used),
      spawnTarget(true, 650, used),
      spawnTarget(false, 740, used),
      spawnTarget(true, 200, used),
    ];
    targetsRef.current = initial;
  };

  useEffect(() => {
    resetPool();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCaptureSuccess = (target: SwimTarget) => {
    const { def } = target;
    const nextCombo = liveRef.current.combo + 1;
    const bonus = Math.min(100, (nextCombo - 1) * 20);
    const gained = def.points + bonus;
    const nextCaptures = liveRef.current.captures + 1;

    setCombo(nextCombo);
    setMaxCombo((m) => Math.max(m, nextCombo));
    setScore((s) => s + gained);
    setCaptures(nextCaptures);

    playGameSfx(nextCombo >= 3 ? 'combo' : 'hit', liveRef.current.sfxOn);
    spawnSparks(sparksRef.current, target.x, target.y, '#38bdf8', 24, 4.4, 0.05);
    ringsRef.current.push({
      x: target.x,
      y: target.y,
      radius: 14,
      maxRadius: 96,
      color: '#34d399',
      life: 30,
      maxLife: 30,
    });
    popupsRef.current.push({
      x: target.x,
      y: target.y - 16,
      text: `+${gained} ${nextCombo >= 2 ? `COMBO×${nextCombo}` : def.formula}`,
      color: '#6ee7b7',
      life: 52,
      maxLife: 52,
    });

    // 爆裂生成真实 3D 自由移动离子碎片
    const products = def.products ?? ['Na⁺', 'Cl⁻'];
    products.forEach((ion, i) => {
      const ang = (Math.PI * 2 * i) / products.length + (Math.random() - 0.5) * 0.4;
      fragmentsRef.current.push({
        species: ion,
        x: target.x,
        y: target.y,
        vx: Math.cos(ang) * (2.6 + Math.random() * 1.4),
        vy: Math.sin(ang) * (2.2 + Math.random() * 1.2) - 0.6,
        life: 62,
        maxLife: 62,
      });
    });

    const eq = def.equation ?? `${def.formula} 电离成功`;
    setCaptureLog((prev) => [
      { id: target.uid, formula: def.formula, equation: eq, points: gained },
      ...prev.slice(0, 3),
    ]);

    if (nextCaptures >= TARGET_CAPTURES && !liveRef.current.finished) {
      setFinished(true);
      onMarkCompleted?.('RES-GAME-K2');
      playGameSfx('win', liveRef.current.sfxOn);
      setFeedback({
        kind: 'success',
        text: `水合捕获达标！已完成 ${TARGET_CAPTURES} 次强电解质电离捕获（最新：${eq}），可继续畅玩刷高分或重新开局！`,
      });
    } else {
      setFeedback({
        kind: 'success',
        text: `水合断键成功！${def.name}（${def.formula}）完全电离：${eq}（+${gained} 分）`,
      });
    }
  };

  const handleShieldHit = (target: SwimTarget) => {
    target.shieldFlash = 26;
    shakeRef.current = 11;
    setCombo(0);
    setScore((s) => Math.max(0, s + target.def.points));
    playGameSfx('shield', liveRef.current.sfxOn);
    spawnSparks(sparksRef.current, target.x, target.y, '#fbbf24', 18, 4.1, 0.08);
    ringsRef.current.push({
      x: target.x,
      y: target.y,
      radius: 16,
      maxRadius: 68,
      color: '#f59e0b',
      life: 24,
      maxLife: 24,
    });
    popupsRef.current.push({
      x: target.x,
      y: target.y - 18,
      text: `${target.def.formula} 不可拆! ${target.def.points}`,
      color: '#fcd34d',
      life: 52,
      maxLife: 52,
    });
    setFeedback({
      kind: 'error',
      text:
        target.def.shieldReason ??
        `共价键护盾反弹！${target.def.formula} 不可拆成自由离子，请改瞄准强电解质！`,
    });
  };

  const fireTowards = (tx: number, ty: number) => {
    const cannonX = 410;
    const cannonY = 342;
    const dx = tx - cannonX;
    const dy = Math.min(-35, ty - cannonY);
    const angle = Math.atan2(dy, dx);
    const power = liveRef.current.cannonPower;
    const speed = power === 3 ? 9.5 : 11.5;

    recoilRef.current = 10;
    playGameSfx('splash', liveRef.current.sfxOn);

    if (power === 2) {
      // 双联水合炮弹
      for (const offset of [-0.07, 0.07]) {
        const a = angle + offset;
        shellsRef.current.push({
          x: cannonX + Math.cos(a) * 34,
          y: cannonY + Math.sin(a) * 34,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          spin: 0,
          power,
          bounced: false,
          life: 110,
        });
      }
    } else {
      shellsRef.current.push({
        x: cannonX + Math.cos(angle) * 34,
        y: cannonY + Math.sin(angle) * 34,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        spin: 0,
        power,
        bounced: false,
        life: 110,
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frame = 0;
    const width = 820;
    const height = 370;
    const cannonX = 410;
    const cannonY = 342;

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

      // 1. 深海实验舱背景 + 光柱
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#071b33');
      bgGrad.addColorStop(0.55, '#0b2b4a');
      bgGrad.addColorStop(1, '#082038');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 柔和顶光束（捕鱼达人水族箱氛围）
      ctx.save();
      for (let i = 0; i < 4; i += 1) {
        const beamX = 130 + i * 195 + Math.sin(t * 0.6 + i) * 28;
        const beamGrad = ctx.createLinearGradient(beamX, 0, beamX + 60, height * 0.85);
        beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
        beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(beamX - 24, 0);
        ctx.lineTo(beamX + 36, 0);
        ctx.lineTo(beamX + 120, height * 0.9);
        ctx.lineTo(beamX - 30, height * 0.9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 背景上升水泡
      for (const b of bubblesRef.current) {
        b.y -= b.vy;
        b.x += Math.sin(t * 1.4 + b.wobble) * 0.25;
        if (b.y < -10) {
          b.y = height + 8;
          b.x = 20 + Math.random() * (width - 40);
        }
        ctx.save();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.fillStyle = 'rgba(186, 230, 253, 0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 2. 维持鱼群数量（7~8个，保证场上既有可拆也有不可拆）
      const desiredCount = cur.wave === 3 ? 8 : 7;
      if (targetsRef.current.length < desiredCount) {
        const splittableCount = targetsRef.current.filter((item) => item.def.canSplit).length;
        const needSplittable = splittableCount < 3 ? true : splittableCount > 4 ? false : undefined;
        targetsRef.current.push(spawnTarget(needSplittable));
      }

      // 更新并绘制游动的 3D 微粒鱼群
      const remainingTargets: SwimTarget[] = [];
      for (const item of targetsRef.current) {
        item.x += item.vx;
        item.phase += item.freq;
        item.y = item.baseY + Math.sin(item.phase) * item.amp;
        if (item.shieldFlash > 0) item.shieldFlash -= 1;

        if (item.x < -90 || item.x > width + 90) {
          continue;
        }
        remainingTargets.push(item);

        // 游动尾流小泡泡
        ctx.save();
        ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
        ctx.beginPath();
        ctx.arc(item.x - item.dir * (item.def.radius + 8), item.y + 2, 3, 0, Math.PI * 2);
        ctx.arc(item.x - item.dir * (item.def.radius + 17), item.y - 2, 2, 0, Math.PI * 2);
        ctx.fill();

        // 可选辅助透视光环 / 受击护盾闪光
        if (item.shieldFlash > 0) {
          ctx.strokeStyle = `rgba(251, 191, 36, ${Math.min(1, item.shieldFlash / 14)})`;
          ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i < 6; i += 1) {
            const a = (Math.PI / 3) * i + t;
            const hx = item.x + Math.cos(a) * (item.def.radius + 9);
            const hy = item.y + Math.sin(a) * (item.def.radius + 9);
            if (i === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (cur.xrayHint) {
          ctx.strokeStyle = item.def.canSplit
            ? 'rgba(56, 189, 248, 0.85)'
            : 'rgba(251, 191, 36, 0.85)';
          ctx.fillStyle = item.def.canSplit
            ? 'rgba(56, 189, 248, 0.12)'
            : 'rgba(245, 158, 11, 0.12)';
          ctx.lineWidth = 2;
          ctx.setLineDash(item.def.canSplit ? [5, 4] : []);
          ctx.beginPath();
          ctx.arc(item.x, item.y, item.def.radius + 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          // 柔和自然水下微粒光晕
          ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
          ctx.beginPath();
          ctx.arc(item.x, item.y, item.def.radius + 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 绘制 3D 分子/晶体模型
        if (item.def.isCrystal) {
          drawCrystalRock(ctx, item.x, item.y, item.def.radius * 0.82, item.phase);
        } else {
          // 多组分强电解质画微弱离子键连线
          if (item.def.renderParts.length >= 2) {
            ctx.save();
            ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 3]);
            const p0 = item.def.renderParts[0];
            for (let i = 1; i < item.def.renderParts.length; i += 1) {
              const pi = item.def.renderParts[i];
              ctx.beginPath();
              ctx.moveTo(item.x + p0.dx, item.y + p0.dy);
              ctx.lineTo(item.x + pi.dx, item.y + pi.dy);
              ctx.stroke();
            }
            ctx.restore();
          }
          for (const part of item.def.renderParts) {
            drawSpecies3D(
              ctx,
              part.species,
              item.x + part.dx,
              item.y + part.dy,
              t + item.phase,
              part.scale,
            );
          }
        }

        // 高对比度化学式铭牌
        ctx.save();
        ctx.font = '800 12px system-ui, -apple-system, sans-serif';
        const labelText = item.def.formula;
        const tw = ctx.measureText(labelText).width + 14;
        const badgeY = item.y + item.def.radius + 11;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.strokeStyle = cur.xrayHint
          ? item.def.canSplit
            ? '#38bdf8'
            : '#f59e0b'
          : 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(item.x - tw / 2, badgeY - 9, tw, 18, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, item.x, badgeY);
        ctx.restore();
      }
      targetsRef.current = remainingTargets;

      // 3. 更新水合炮弹与碰撞判定
      const nextShells: WaterShell[] = [];
      for (const s of shellsRef.current) {
        s.x += s.vx;
        s.y += s.vy;
        s.spin += 0.25;
        s.life -= 1;
        if (s.life <= 0 || s.x < -30 || s.x > width + 30 || s.y < -30 || s.y > height + 30) {
          continue;
        }

        let consumed = false;
        if (!s.bounced) {
          for (let idx = targetsRef.current.length - 1; idx >= 0; idx -= 1) {
            const target = targetsRef.current[idx];
            const dist = Math.hypot(s.x - target.x, s.y - target.y);
            if (dist < target.def.radius + 12) {
              // 发射水合网动画
              const netRadius = s.power === 3 ? 88 : 54;
              netsRef.current.push({
                x: s.x,
                y: s.y,
                maxRadius: netRadius,
                life: 24,
                maxLife: 24,
              });

              if (target.def.canSplit) {
                consumed = true;
                // Lv.3 广域水合网可同时捕获网内所有强电解质（但不会误伤护盾目标，或只触发直接命中）
                const caughtIds = new Set<number>([target.uid]);
                if (s.power === 3) {
                  for (const other of targetsRef.current) {
                    if (
                      other.uid !== target.uid &&
                      other.def.canSplit &&
                      Math.hypot(other.x - s.x, other.y - s.y) <= netRadius
                    ) {
                      caughtIds.add(other.uid);
                    }
                  }
                }
                const caught = targetsRef.current.filter((item) => caughtIds.has(item.uid));
                targetsRef.current = targetsRef.current.filter((item) => !caughtIds.has(item.uid));
                caught.forEach((c) => handleCaptureSuccess(c));
              } else {
                // 不可拆护盾反弹
                s.bounced = true;
                s.vx = -s.vx * 0.65 + (Math.random() - 0.5) * 3;
                s.vy = Math.abs(s.vy) * 0.6 + 2;
                handleShieldHit(target);
              }
              break;
            }
          }
        }

        if (!consumed) {
          drawWaterDipole(ctx, s.x, s.y, s.spin, s.power === 3 ? 1.15 : 0.92, false, 0.96);
          nextShells.push(s);
        }
      }
      shellsRef.current = nextShells;

      // 4. 水合捕网与爆裂 3D 离子碎片
      const nextNets: HydrationNet[] = [];
      for (const net of netsRef.current) {
        net.life -= 1;
        if (net.life <= 0) continue;
        drawHydrationNet(ctx, net);
        nextNets.push(net);
      }
      netsRef.current = nextNets;

      const nextFrags: SplitFragment[] = [];
      for (const f of fragmentsRef.current) {
        f.x += f.vx;
        f.y += f.vy;
        f.vx *= 0.96;
        f.vy *= 0.96;
        f.life -= 1;
        if (f.life <= 0) continue;
        ctx.save();
        ctx.globalAlpha = Math.min(1, f.life / 22);
        drawSpecies3D(ctx, f.species, f.x, f.y, t * 1.6, 0.82);
        ctx.restore();
        nextFrags.push(f);
      }
      fragmentsRef.current = nextFrags;

      // 5. 瞄准线与底部旋转水合炮台
      const aimAngle = Math.atan2(
        Math.min(-35, aimRef.current.y - cannonY),
        aimRef.current.x - cannonX,
      );
      ctx.save();
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.42)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 7]);
      ctx.beginPath();
      ctx.moveTo(cannonX + Math.cos(aimAngle) * 34, cannonY + Math.sin(aimAngle) * 34);
      ctx.lineTo(aimRef.current.x, aimRef.current.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // 准星圆环
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(aimRef.current.x, aimRef.current.y, cur.cannonPower === 3 ? 22 : 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 旋转炮管 + 底座
      if (recoilRef.current > 0) recoilRef.current *= 0.78;
      ctx.save();
      ctx.translate(cannonX, cannonY);
      ctx.rotate(aimAngle + Math.PI / 2);
      const recoilOffset = recoilRef.current;
      // 炮管外框
      const barrelGrad = ctx.createLinearGradient(-16, -42, 16, 0);
      barrelGrad.addColorStop(0, '#0284c7');
      barrelGrad.addColorStop(0.5, '#38bdf8');
      barrelGrad.addColorStop(1, '#0369a1');
      ctx.fillStyle = barrelGrad;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      if (cur.cannonPower === 2) {
        ctx.beginPath();
        ctx.roundRect(-15, -42 + recoilOffset, 11, 38, 4);
        ctx.roundRect(4, -42 + recoilOffset, 11, 38, 4);
        ctx.fill();
        ctx.stroke();
      } else {
        const bw = cur.cannonPower === 3 ? 28 : 18;
        ctx.beginPath();
        ctx.roundRect(-bw / 2, -44 + recoilOffset, bw, 40, 6);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // 炮台半圆底座
      ctx.save();
      const baseGrad = ctx.createRadialGradient(cannonX, cannonY + 4, 4, cannonX, cannonY + 8, 44);
      baseGrad.addColorStop(0, '#38bdf8');
      baseGrad.addColorStop(0.55, '#0f172a');
      baseGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = baseGrad;
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cannonX, cannonY + 10, 36, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.font = '800 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`H₂O 水合炮 Lv.${cur.cannonPower}`, cannonX, cannonY + 4);
      ctx.restore();

      // 6. 火花、冲击波、飘字
      sparksRef.current = stepAndDrawSparks(ctx, sparksRef.current);
      ringsRef.current = stepAndDrawRings(ctx, ringsRef.current);
      popupsRef.current = stepAndDrawPopups(ctx, popupsRef.current);

      // 7. 顶部街机 HUD 状态条
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(14, 12, width - 28, 30, 10);
      ctx.fill();
      ctx.font = '700 12px system-ui, -apple-system, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(`第 ${cur.wave} / 3 波`, 26, 27);
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText(`电离捕获 ${cur.captures} / ${TARGET_CAPTURES}`, 114, 27);
      ctx.fillStyle = '#fde68a';
      ctx.fillText(`连击 ×${cur.combo}`, 248, 27);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('点击画面发射水合炮 · 捕强电解质 / 避不可拆护盾', width - 24, 27);
      ctx.restore();

      ctx.restore();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    aimRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 820,
      y: ((e.clientY - rect.top) / rect.height) * 370,
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 820;
    const y = ((e.clientY - rect.top) / rect.height) * 370;
    aimRef.current = { x, y };
    fireTowards(x, y);
  };

  const handleAutoAimTarget = (wantSplittable: boolean) => {
    const candidate =
      targetsRef.current.find((t) => t.def.canSplit === wantSplittable && t.x > 60 && t.x < 760) ??
      spawnTarget(wantSplittable, 410);
    if (!targetsRef.current.some((t) => t.uid === candidate.uid)) {
      targetsRef.current.push(candidate);
    }
    aimRef.current = { x: candidate.x, y: candidate.y };
    if (wantSplittable) {
      targetsRef.current = targetsRef.current.filter((t) => t.uid !== candidate.uid);
      netsRef.current.push({
        x: candidate.x,
        y: candidate.y,
        maxRadius: 64,
        life: 24,
        maxLife: 24,
      });
      handleCaptureSuccess(candidate);
    } else {
      handleShieldHit(candidate);
    }
  };

  const handleReset = () => {
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCaptures(0);
    setFinished(false);
    setCaptureLog([]);
    shellsRef.current = [];
    netsRef.current = [];
    fragmentsRef.current = [];
    resetPool();
    setFeedback({
      kind: 'info',
      text: '新鱼群已投放！瞄准可电离的强电解质发射水分子炮弹，小心避开原子团、非电解质、弱电解质与难溶物！',
    });
  };

  return (
    <section className={styles.shell} aria-label="K2 水合拆解工厂互动小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>互动小游戏 · 水合拆解工厂</p>
          <h3 className={styles.title}>水合捕手大作战：瞄准可拆强电解质，避开不可拆护盾</h3>
          <p className={styles.subtitle}>
            共 20 种 3D 微粒（强酸/强碱/盐 vs 原子团/非电解质/弱电解质/难溶物）分 3
            波游动，点击画布发射水合炮弹！
          </p>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            捕获 {captures}/{TARGET_CAPTURES}
          </span>
          <span className={`${styles.hudPill} ${styles.hudPillWarn}`}>最高连击 ×{maxCombo}</span>
          <span className={styles.hudPill}>得分 {score}</span>
          <button
            type="button"
            className={`${styles.btn} ${xrayHint ? styles.btnActive : ''}`}
            onClick={() => setXrayHint((v) => !v)}
            aria-pressed={xrayHint}
          >
            {xrayHint ? '🔍 透视辅助：开' : '🔍 透视辅助：关'}
          </button>
          <button
            type="button"
            className={styles.btn}
            onClick={() => setSfxOn((v) => !v)}
            aria-pressed={sfxOn}
          >
            {sfxOn ? '🔊 音效开' : '🔇 静音'}
          </button>
          {(completed || finished) && (
            <span className={`${styles.hudPill} ${styles.hudPillSuccess}`}>已通关</span>
          )}
        </div>
      </div>

      <div className={styles.stageFull}>
        <div className={styles.stageCard}>
          <canvas
            ref={canvasRef}
            width={820}
            height={370}
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              borderRadius: '10px',
              cursor: 'crosshair',
            }}
            onMouseMove={handleCanvasMove}
            onClick={handleCanvasClick}
            aria-label="K2 捕鱼达人风格 3D 离子水合捕获画布"
          />
        </div>

        <div className={styles.panelCard}>
          <div
            className={styles.btnRow}
            style={{ alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div className={styles.btnRow} style={{ alignItems: 'center' }}>
              <span className={styles.sectionLabel}>水合炮威力：</span>
              {([1, 2, 3] as const).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  className={`${styles.btn} ${cannonPower === lv ? styles.btnPrimary : ''}`}
                  onClick={() => setCannonPower(lv)}
                >
                  {lv === 1 ? 'Lv.1 精准单发' : lv === 2 ? 'Lv.2 双联水炮' : 'Lv.3 广域水合网'}
                </button>
              ))}
            </div>

            <div className={styles.btnRow}>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={() => handleAutoAimTarget(true)}
              >
                🎯 快捷水合捕获（可拆）
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnDanger}`}
                onClick={() => handleAutoAimTarget(false)}
              >
                🛡️ 试探不可拆护盾
              </button>
              <button type="button" className={styles.btn} onClick={handleReset}>
                🔄 重新开局
              </button>
            </div>
          </div>

          {captureLog.length > 0 && (
            <div className={styles.btnRow} style={{ alignItems: 'center' }}>
              <span className={styles.sectionLabel}>最新电离捕获记录：</span>
              {captureLog.map((item) => (
                <span key={item.id} className={`${styles.hudPill} ${styles.hudPillSuccess}`}>
                  {item.equation} (+{item.points})
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        className={`${styles.feedbackBanner} ${
          feedback.kind === 'success'
            ? styles.feedbackSuccess
            : feedback.kind === 'error'
              ? styles.feedbackError
              : styles.feedbackInfo
        }`}
        role="status"
      >
        {feedback.text}
      </div>
    </section>
  );
}
