import type { DeepReadonly, Resource } from '../../domain/content/types';
import styles from './BilibiliVideoPlayer.module.css';

function extractBilibiliBvid(sourceUrl?: string): string | null {
  if (!sourceUrl) return null;
  const match = sourceUrl.match(/bilibili\.com\/video\/(BV[A-Za-z0-9]+)/i);
  return match?.[1] ?? null;
}

function extractBilibiliPage(sourceUrl?: string): string {
  if (!sourceUrl) return '1';
  try {
    const parsed = new URL(sourceUrl);
    const p = parsed.searchParams.get('p');
    if (p && /^\d+$/.test(p) && Number(p) >= 1) {
      return p;
    }
  } catch {
    // Fallback to page 1 for malformed URLs
  }
  return '1';
}

function buildBilibiliEmbedUrl(bvid: string, page = '1'): string {
  const params = new URLSearchParams({
    bvid,
    page,
    high_quality: '1',
    danmaku: '0',
    autoplay: '0',
  });
  return `https://player.bilibili.com/player.html?${params.toString()}`;
}

interface BilibiliVideoPlayerProps {
  video: DeepReadonly<Resource>;
  onClose: () => void;
}

export function BilibiliVideoPlayer({ video, onClose }: BilibiliVideoPlayerProps) {
  const bvid = extractBilibiliBvid(video.sourceUrl);
  const page = extractBilibiliPage(video.sourceUrl);
  const embedUrl = bvid ? buildBilibiliEmbedUrl(bvid, page) : null;

  return (
    <div className={styles.theater} role="region" aria-label={`站内视频播放器：${video.title}`}>
      <div className={styles.theaterHeader}>
        <div className={styles.titleBlock}>
          <span className={styles.liveBadge}>▶ 站内播放</span>
          <h4 className={styles.title}>{video.title}</h4>
        </div>
        <div className={styles.controls}>
          {video.sourceUrl ? (
            <a
              href={video.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.fallbackPromptBtn}
            >
              如无法播放，点击跳转至哔哩哔哩 ↗
            </a>
          ) : null}
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            收起播放器
          </button>
        </div>
      </div>

      {embedUrl ? (
        <div className={styles.stage}>
          <iframe
            key={embedUrl}
            src={embedUrl}
            title={video.title}
            className={styles.iframe}
            allow="fullscreen; autoplay"
            allowFullScreen
            referrerPolicy="no-referrer"
          />
        </div>
      ) : (
        <div className={styles.fallback}>
          <p>当前视频链接暂不支持站内嵌入播放，请点击右上角跳转至哔哩哔哩观看。</p>
        </div>
      )}

      {video.notes ? <p className={styles.notes}>课程要点：{video.notes}</p> : null}
    </div>
  );
}
