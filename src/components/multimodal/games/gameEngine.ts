import {
  ION_PALETTES,
  drawCarbonatePlanar,
  drawGasBubble,
  drawHydroxide,
  drawIonSphere,
  drawLinearCO2,
  drawPermanganateTetrahedron,
  drawSucroseDisaccharide,
  drawSulfateTetrahedron,
  drawWaterDipole,
} from '../molecularRenderer';

export interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

export interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

export function spawnSparks(
  list: Spark[],
  x: number,
  y: number,
  color: string,
  count = 16,
  speed = 3.6,
  gravity = 0.08,
) {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const spd = speed * (0.45 + Math.random() * 0.85);
    list.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - gravity * 8,
      radius: 2 + Math.random() * 3.2,
      color,
      life: 28 + Math.floor(Math.random() * 20),
      maxLife: 48,
      gravity,
    });
  }
}

export function stepAndDrawSparks(ctx: CanvasRenderingContext2D, list: Spark[]): Spark[] {
  const next: Spark[] = [];
  for (const s of list) {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += s.gravity;
    s.vx *= 0.97;
    s.life -= 1;
    if (s.life <= 0) continue;

    ctx.save();
    ctx.globalAlpha = Math.min(1, s.life / (s.maxLife * 0.65));
    ctx.fillStyle = s.color;
    ctx.shadowColor = s.color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    next.push(s);
  }
  return next;
}

export function stepAndDrawRings(ctx: CanvasRenderingContext2D, list: ShockRing[]): ShockRing[] {
  const next: ShockRing[] = [];
  for (const r of list) {
    r.life -= 1;
    if (r.life <= 0) continue;
    const progress = 1 - r.life / r.maxLife;
    const curR = r.radius + (r.maxRadius - r.radius) * progress;

    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 3 * (1 - progress) + 1;
    ctx.beginPath();
    ctx.arc(r.x, r.y, curR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    next.push(r);
  }
  return next;
}

export function stepAndDrawPopups(
  ctx: CanvasRenderingContext2D,
  list: FloatingPopup[],
): FloatingPopup[] {
  const next: FloatingPopup[] = [];
  for (const p of list) {
    p.y -= 0.9;
    p.life -= 1;
    if (p.life <= 0) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life / 18);
    ctx.font = '800 15px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
    ctx.restore();
    next.push(p);
  }
  return next;
}

/**
 * 统一 3D 化学微粒精灵渲染器（复用 molecularRenderer.ts 的真实球面光照与多面体构型）
 */
export function drawSpecies3D(
  ctx: CanvasRenderingContext2D,
  species: string,
  x: number,
  y: number,
  phase: number,
  scale = 1,
) {
  switch (species) {
    case 'Na⁺':
      drawIonSphere(ctx, x, y, 16 * scale, ION_PALETTES.Na, 'Na⁺', true);
      return;
    case 'Cl⁻':
      drawIonSphere(ctx, x, y, 19 * scale, ION_PALETTES.Cl, 'Cl⁻', true);
      return;
    case 'Ba²⁺':
      drawIonSphere(ctx, x, y, 20 * scale, ION_PALETTES.Ba, 'Ba²⁺', true);
      return;
    case 'Ca²⁺':
      drawIonSphere(ctx, x, y, 18 * scale, ION_PALETTES.Ca, 'Ca²⁺', true);
      return;
    case 'H⁺':
      drawIonSphere(ctx, x, y, 13 * scale, ION_PALETTES.H, 'H⁺', true);
      return;
    case 'Ag⁺':
      drawIonSphere(ctx, x, y, 18 * scale, ION_PALETTES.Ag, 'Ag⁺', true);
      return;
    case 'Cu²⁺':
      drawIonSphere(ctx, x, y, 18 * scale, ION_PALETTES.Cu, 'Cu²⁺', true);
      return;
    case 'Fe³⁺':
      drawIonSphere(ctx, x, y, 18 * scale, ION_PALETTES.Fe3, 'Fe³⁺', true);
      return;
    case 'K⁺':
      drawIonSphere(ctx, x, y, 18 * scale, ION_PALETTES.K, 'K⁺', true);
      return;
    case 'SO₄²⁻':
      drawSulfateTetrahedron(ctx, x, y, phase * 1.4, 0.92 * scale, true);
      return;
    case 'MnO₄⁻':
      drawPermanganateTetrahedron(ctx, x, y, phase * 1.3, 0.92 * scale);
      return;
    case 'CO₃²⁻':
      drawCarbonatePlanar(ctx, x, y, phase * 0.9, 0.95 * scale, true);
      return;
    case 'OH⁻':
      drawHydroxide(ctx, x, y, phase * 0.6, true);
      return;
    case 'H₂O':
      drawWaterDipole(ctx, x, y, Math.sin(phase * 2) * 0.35, 1.05 * scale, true, 0.96);
      return;
    case 'CO₂':
      drawGasBubble(ctx, x, y, 18 * scale, false);
      drawLinearCO2(ctx, x, y, 0.15, 0.72 * scale);
      return;
    case 'C₁₂H₂₂O₁₁':
      drawSucroseDisaccharide(ctx, x, y, Math.sin(phase) * 0.15, 0.72 * scale, true);
      return;
    case 'NO₃⁻':
      drawIonSphere(
        ctx,
        x,
        y,
        18 * scale,
        { light: '#e0e7ff', mid: '#6366f1', dark: '#312e81', glow: 'rgba(129, 140, 248, 0.4)' },
        'NO₃⁻',
        true,
      );
      return;
    case 'HCO₃⁻':
      drawIonSphere(
        ctx,
        x,
        y,
        19 * scale,
        { light: '#fef3c7', mid: '#f59e0b', dark: '#78350f', glow: 'rgba(251, 191, 36, 0.45)' },
        'HCO₃⁻',
        true,
      );
      return;
    default:
      drawIonSphere(ctx, x, y, 17 * scale, ION_PALETTES.Na, species, true);
  }
}

export type SfxType = 'hit' | 'combo' | 'shield' | 'splash' | 'win' | 'alarm';

let sharedAudioCtx: AudioContext | null = null;

/**
 * 轻量级 Web Audio 合成音效（无需外部音频文件，不支持的环境自动静默跳过）
 */
export function playGameSfx(type: SfxType, enabled = true) {
  if (!enabled || typeof window === 'undefined') return;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return;

  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtor();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);

    if (type === 'hit' || type === 'splash') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(type === 'splash' ? 420 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'splash' ? 760 : 880, now + 0.11);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'combo' || type === 'win') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(783.99, now + 0.08);
      osc.frequency.setValueAtTime(1046.5, now + 0.16);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.34);
    } else if (type === 'shield' || type === 'alarm') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(type === 'alarm' ? 240 : 310, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.22);
    }
  } catch {
    // 浏览器未解锁音频或无头测试环境下安全忽略
  }
}
