import { Link, useParams } from 'react-router-dom';
import styles from '../../components/placeholder/PlaceholderPage.module.css';
import { courseRepository } from '../../domain/content/repository';
import type { ContentStatus } from '../../domain/content/types';

const contentStatusLabels: Record<ContentStatus, string> = {
  UNDER_CONSTRUCTION: '建设中',
  READY_FOR_REVIEW: '待审核',
  APPROVED: '已审核通过',
};

export function TopicPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const rawTopicId = topicId ?? '';
  const knowledgePoint = rawTopicId ? courseRepository.getKnowledgePoint(rawTopicId) : undefined;
  const displayTopicId = rawTopicId || '未指定';

  if (!knowledgePoint) {
    return (
      <article className={styles.page} aria-labelledby="page-title">
        <header className={styles.header}>
          <p className={styles.eyebrow}>课程数据 · 安全错误状态</p>
          <h2 id="page-title" className={styles.title}>
            知识课堂
          </h2>
          <p className={styles.summary}>未找到与当前主题标识匹配的知识点，无法加载课程内容。</p>
        </header>

        <div className={styles.notice} role="note">
          <p className={styles.noticeTitle}>未找到对应知识点</p>
          <p className={styles.noticeText}>
            当前主题标识为「{displayTopicId}」无效，未匹配 K1—K6
            中的任何知识点；页面不会自动回退到其他知识点。
          </p>
        </div>

        <section aria-labelledby="error-next-title">
          <h3 id="error-next-title" className={styles.sectionTitle}>
            可选操作
          </h3>
          <ul className={styles.plannedList}>
            <li>请通过学习路径选择有效的 K1—K6 知识点。</li>
            <li>无效主题标识不会显示其他知识点的内容或学习目标。</li>
          </ul>
        </section>

        <nav className={styles.related} aria-label="相关页面">
          <h3 className={styles.relatedTitle}>相关页面</h3>
          <ul className={styles.relatedList}>
            <li>
              <Link to="/path" className={styles.relatedLink}>
                学习路径
              </Link>
            </li>
            <li>
              <Link to="/" className={styles.relatedLink}>
                返回首页
              </Link>
            </li>
          </ul>
        </nav>
      </article>
    );
  }

  const contentStatusLabel = contentStatusLabels[knowledgePoint.contentStatus];

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>课程骨架 · 内容建设中</p>
        <h2 id="page-title" className={styles.title}>
          知识课堂
        </h2>
        <p className={styles.summary}>
          {knowledgePoint.id} {knowledgePoint.title}
        </p>
      </header>

      <div className={styles.notice} role="note">
        <p className={styles.noticeTitle}>当前为页面框架，具体学习功能将在后续阶段实现。</p>
        <p className={styles.noticeText}>
          {`当前主题标识为「${displayTopicId}」。内容状态：${contentStatusLabel}；本阶段仅提供课程骨架与数据契约，不提供课程讲解、资源播放或随堂检测。`}
        </p>
      </div>

      <section aria-labelledby="topic-overview-title">
        <h3 id="topic-overview-title" className={styles.sectionTitle}>
          知识点概览
        </h3>
        <p className={styles.summary}>{knowledgePoint.summary}</p>
      </section>

      <section aria-labelledby="objectives-title">
        <h3 id="objectives-title" className={styles.sectionTitle}>
          学习目标
        </h3>
        <ul className={styles.plannedList}>
          {knowledgePoint.objectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
      </section>

      <nav className={styles.related} aria-label="相关页面">
        <h3 className={styles.relatedTitle}>相关页面</h3>
        <ul className={styles.relatedList}>
          <li>
            <Link to="/path" className={styles.relatedLink}>
              学习路径
            </Link>
          </li>
          <li>
            <Link to="/lab/ionic-reaction" className={styles.relatedLink}>
              互动实验室
            </Link>
          </li>
        </ul>
      </nav>
    </article>
  );
}
