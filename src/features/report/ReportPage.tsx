import { PlaceholderPage } from '../../components/placeholder/PlaceholderPage';

export function ReportPage() {
  return (
    <PlaceholderPage
      title="学习报告"
      summary="学习报告将汇总知识点状态、练习情况与复习建议；按架构规划，学习记录将仅保存在本地浏览器中。"
      note="本页面暂不展示学习统计、掌握率或成绩，当前版本尚无学习数据。"
      plannedItems={[
        '知识点状态与已完成学习节点汇总',
        '常见错误标签与建议复习的知识点',
        '本地数据导出入口',
      ]}
      relatedLinks={[
        { label: '本地数据管理', to: '/settings/data' },
        { label: '章节测试', to: '/assessment/final' },
      ]}
    />
  );
}
