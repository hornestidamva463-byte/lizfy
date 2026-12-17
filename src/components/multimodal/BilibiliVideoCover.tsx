import type { DeepReadonly, Resource } from '../../domain/content/types';
import styles from './BilibiliVideoCover.module.css';

interface BilibiliVideoCoverProps {
  video: DeepReadonly<Resource>;
  topicId: string;
  variantIndex: number;
  isPlaying: boolean;
  onPlay: () => void;
}

const TOPIC_THEMES: Record<
  string,
  {
    readonly gradients: readonly [string, string, string];
    readonly accent: string;
    readonly formula: string;
    readonly tag: string;
  }
> = {
  K1: {
    gradients: [
      'linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #0ea5e9 100%)',
      'linear-gradient(135deg, #0c192c 0%, #0369a1 55%, #06b6d4 100%)',
      'linear-gradient(135deg, #172554 0%, #2563eb 55%, #38bdf8 100%)',
    ],
    accent: '#38bdf8',
    formula: 'NaCl(aq) → Na⁺ + Cl⁻',
    tag: '导电性与电解质',
  },
  K2: {
    gradients: [
      'linear-gradient(135deg, #0f172a 0%, #0f766e 55%, #14b8a6 100%)',
      'linear-gradient(135deg, #132a2e 0%, #0d9488 55%, #2dd4bf 100%)',
      'linear-gradient(135deg, #042f2e 0%, #115e59 55%, #22d3ee 100%)',
    ],
    accent: '#2dd4bf',
    formula: 'H₂SO₄ = 2H⁺ + SO₄²⁻',
    tag: '电解质的电离',
  },
  K3: {
    gradients: [
      'linear-gradient(135deg, #1e1b4b 0%, #4338ca 55%, #6366f1 100%)',
      'linear-gradient(135deg, #172554 0%, #4f46e5 55%, #818cf8 100%)',
      'linear-gradient(135deg, #2e1065 0%, #6d28d9 55%, #8b5cf6 100%)',
    ],
    accent: '#a5b4fc',
    formula: 'Ba²⁺ + SO₄²⁻ = BaSO₄↓',
    tag: '离子反应实质',
  },
  K4: {
    gradients: [
      'linear-gradient(135deg, #1c1917 0%, #b45309 55%, #f59e0b 100%)',
      'linear-gradient(135deg, #291509 0%, #c2410c 55%, #fb923c 100%)',
      'linear-gradient(135deg, #1f1625 0%, #9a3412 55%, #f59e0b 100%)',
    ],
    accent: '#fcd34d',
    formula: '沉淀↓ · 气体↑ · H₂O',
    tag: '反应发生条件',
  },
  K5: {
    gradients: [
      'linear-gradient(135deg, #4c0519 0%, #be123c 55%, #fb7185 100%)',
      'linear-gradient(135deg, #3b0764 0%, #9d174d 55%, #f43f5e 100%)',
      'linear-gradient(135deg, #1f1635 0%, #be185d 55%, #fb7185 100%)',
    ],
    accent: '#fda4af',
    formula: '色 · 酸碱 · 沉气水',
    tag: '离子共存',
  },
  K6: {
    gradients: [
      'linear-gradient(135deg, #064e3b 0%, #047857 55%, #10b981 100%)',
      'linear-gradient(135deg, #052e16 0%, #15803d 55%, #34d399 100%)',
      'linear-gradient(135deg, #0f2922 0%, #059669 55%, #2dd4bf 100%)',
    ],
    accent: '#6ee7b7',
    formula: '写 → 拆 → 删 → 查',
    tag: '离子方程式书写',
  },
  K7: {
    gradients: [
      'linear-gradient(135deg, #3b0764 0%, #9333ea 55%, #ec4899 100%)',
      'linear-gradient(135deg, #4c0519 0%, #be123c 55%, #f43f5e 100%)',
      'linear-gradient(135deg, #311042 0%, #a21caf 55%, #f472b6 100%)',
    ],
    accent: '#f9a8d4',
    formula: '原子守恒 · 电荷守恒',
    tag: '意义与正误判断',
  },
};

function extractBvid(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/bilibili\.com\/video\/(BV[A-Za-z0-9]+)/i);
  return match?.[1] ?? null;
}

export function BilibiliVideoCover({
  video,
  topicId,
  variantIndex,
  isPlaying,
  onPlay,
}: BilibiliVideoCoverProps) {
  const theme = TOPIC_THEMES[topicId] ?? TOPIC_THEMES.K1;
  const gradient = theme.gradients[variantIndex % theme.gradients.length];
  const bvid = extractBvid(video.sourceUrl);

  return (
    <button
      type="button"
      className={`${styles.coverBtn} ${isPlaying ? styles.coverBtnPlaying : ''}`}
      style={{ background: gradient }}
      onClick={onPlay}
      aria-label={`站内播放视频封面：${video.title}`}
    >
      {/* 装饰性化学微观粒子背景 SVG */}
      <svg className={styles.decorSvg} viewBox="0 0 320 180" aria-hidden="true">
        <circle cx="268" cy="42" r="46" fill={theme.accent} opacity="0.14" />
        <circle cx="52" cy="146" r="38" fill="#ffffff" opacity="0.08" />
        <circle
          cx="240"
          cy="128"
          r="18"
          stroke={theme.accent}
          strokeWidth="1.5"
          fill="none"
          opacity="0.35"
        />
        <circle cx="278" cy="108" r="10" fill={theme.accent} opacity="0.28" />
        <line
          x1="254"
          y1="120"
          x2="269"
          y2="112"
          stroke={theme.accent}
          strokeWidth="1.5"
          opacity="0.35"
        />
        <circle
          cx="72"
          cy="52"
          r="12"
          stroke="#ffffff"
          strokeWidth="1.2"
          fill="none"
          opacity="0.25"
        />
        <circle cx="102" cy="64" r="7" fill="#ffffff" opacity="0.18" />
        <line x1="83" y1="56" x2="95" y2="61" stroke="#ffffff" strokeWidth="1.2" opacity="0.22" />
      </svg>

      <div className={styles.topBar}>
        <span className={styles.biliTag}>📺 哔哩哔哩 · {topicId}</span>
        {isPlaying ? (
          <span className={styles.playingTag}>▶ 正在播放</span>
        ) : bvid ? (
          <span className={styles.bvidTag}>{bvid}</span>
        ) : null}
      </div>

      <div className={styles.centerStage}>
        <span className={styles.playCircle} aria-hidden="true">
          <span className={styles.playTriangle} />
        </span>
        <span className={styles.formulaChip}>{theme.formula}</span>
      </div>

      <div className={styles.bottomBar}>
        <span className={styles.topicTag}>{theme.tag}</span>
        <span className={styles.coverHint}>{isPlaying ? '正在站内播放' : '点击站内播放'}</span>
      </div>
    </button>
  );
}
