import { useParams } from 'react-router-dom';
import { PlaceholderPage } from '../../components/placeholder/PlaceholderPage';

export function TopicPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const displayTopicId = topicId ?? '未指定';

  return (
    <PlaceholderPage
      title="知识课堂"
      summary="知识课堂将承载离子反应相关知识点的讲解、多模态学习资源、互动任务和随堂检查。"
      note={`当前主题标识为「${displayTopicId}」。本页面暂不提供课程讲解、资源播放或随堂检测。`}
      plannedItems={['学习目标、情境问题与短讲解', '多模态资源与互动任务', '随堂检查与本节小结']}
      relatedLinks={[
        { label: '学习路径', to: '/path' },
        { label: '互动实验室', to: '/lab/ionic-reaction' },
      ]}
    />
  );
}
