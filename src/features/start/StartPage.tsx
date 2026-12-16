import { PlaceholderPage } from '../../components/placeholder/PlaceholderPage';

export function StartPage() {
  return (
    <PlaceholderPage
      title="学习入口"
      summary="这里将根据你此前是否学过离子反应相关知识，帮助你选择合适的起点：知识诊断或顺序学习。"
      note="本页面暂不提供学习经历选择、路径推荐或进入知识诊断的操作。"
      plannedItems={[
        '选择“我学过”“我没学过”或“我还不确定”',
        '根据选择进入知识诊断或学习路径（后续任务实现）',
      ]}
      relatedLinks={[
        { label: '知识诊断', to: '/diagnostic' },
        { label: '学习路径', to: '/path' },
        { label: '返回首页', to: '/' },
      ]}
    />
  );
}
