import { PlaceholderPage } from '../../components/placeholder/PlaceholderPage';

export function LearningPathPage() {
  return (
    <PlaceholderPage
      title="学习路径"
      summary="学习路径将展示离子反应章节的知识点地图，以及各知识点的学习状态与推荐顺序。"
      note="本页面暂不展示知识点地图、学习状态或推荐路线。"
      plannedItems={['知识点地图与学习顺序', '各知识点学习状态与进入知识课堂的入口']}
      relatedLinks={[
        { label: '知识课堂', to: '/learn/k1' },
        { label: '知识诊断', to: '/diagnostic' },
      ]}
    />
  );
}
