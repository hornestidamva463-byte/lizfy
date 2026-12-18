import { useState } from 'react';
import type { DeepReadonly, QuestionImage } from '../../domain/content/types';
import styles from './QuestionImages.module.css';

interface QuestionImagesProps {
  readonly images?: readonly DeepReadonly<QuestionImage>[];
  readonly compact?: boolean;
}

export function QuestionImages({ images, compact = false }: QuestionImagesProps) {
  const [zoomed, setZoomed] = useState<DeepReadonly<QuestionImage> | null>(null);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div className={compact ? styles.gridCompact : styles.grid}>
        {images.map((img) => {
          const customStyle = img.widthPx
            ? {
                width: `${compact ? Math.min(img.widthPx, 560) : img.widthPx}px`,
                maxWidth: '100%',
                maxHeight: 'none',
              }
            : undefined;
          return (
            <figure key={img.url} className={styles.figure}>
              <button
                type="button"
                className={styles.imageBtn}
                onClick={() => setZoomed(img)}
                aria-label={`点击放大查看：${img.alt}`}
              >
                <img
                  src={img.url}
                  alt={img.alt}
                  className={compact ? styles.imgCompact : styles.img}
                  style={customStyle}
                  loading="lazy"
                />
              </button>
              {img.caption && <figcaption className={styles.caption}>{img.caption}</figcaption>}
            </figure>
          );
        })}
      </div>

      {zoomed && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={zoomed.alt}
          onClick={() => setZoomed(null)}
        >
          <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.lightboxHeader}>
              <span>{zoomed.caption ?? zoomed.alt}</span>
              <button type="button" className={styles.closeBtn} onClick={() => setZoomed(null)}>
                关闭
              </button>
            </div>
            <img src={zoomed.url} alt={zoomed.alt} className={styles.lightboxImg} />
          </div>
        </div>
      )}
    </>
  );
}
