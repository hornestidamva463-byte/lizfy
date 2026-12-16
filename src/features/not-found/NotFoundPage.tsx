import { Link } from 'react-router-dom';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <article className={styles.notFound} aria-labelledby="not-found-title">
      <p className={styles.code} aria-hidden="true">
        404
      </p>
      <p className={styles.eyebrow}>页面未找到</p>
      <h2 id="not-found-title" className={styles.title}>
        没有找到这个页面
      </h2>
      <p className={styles.text}>
        你访问的地址不存在，或者该页面尚未在本版本中提供。请检查网址，或返回首页继续浏览。
      </p>
      <Link to="/" className={styles.homeLink}>
        返回首页
      </Link>
    </article>
  );
}
