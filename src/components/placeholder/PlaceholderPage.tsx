import { Link } from 'react-router-dom';
import styles from './PlaceholderPage.module.css';

export interface RelatedLink {
  label: string;
  to: string;
}

interface PlaceholderPageProps {
  title: string;
  summary: string;
  note: string;
  plannedItems: readonly string[];
  relatedLinks: readonly RelatedLink[];
}

export function PlaceholderPage({
  title,
  summary,
  note,
  plannedItems,
  relatedLinks,
}: PlaceholderPageProps) {
  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>页面框架 · 后续任务实现</p>
        <h2 id="page-title" className={styles.title}>
          {title}
        </h2>
        <p className={styles.summary}>{summary}</p>
      </header>

      <div className={styles.notice} role="note">
        <p className={styles.noticeTitle}>当前为页面框架，具体学习功能将在后续阶段实现。</p>
        <p className={styles.noticeText}>{note}</p>
      </div>

      <section aria-labelledby="planned-title">
        <h3 id="planned-title" className={styles.sectionTitle}>
          后续规划内容
        </h3>
        <ul className={styles.plannedList}>
          {plannedItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <nav className={styles.related} aria-label="相关页面">
        <h3 className={styles.relatedTitle}>相关页面</h3>
        <ul className={styles.relatedList}>
          {relatedLinks.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className={styles.relatedLink}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
