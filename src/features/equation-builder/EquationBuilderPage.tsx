import { PlaceholderPage } from '../../components/placeholder/PlaceholderPage';

export function EquationBuilderPage() {
  return (
    <PlaceholderPage
      title="离子方程式构建器"
      summary="离子方程式构建器将按步骤引导完成化学方程式书写、拆写、删去旁观离子与守恒检查。"
      note="本页面暂不提供题目、结构化输入、拖拽或自动判分。"
      plannedItems={[
        '分步完成方程式书写与拆写',
        '删去旁观离子，并检查原子守恒与电荷守恒',
        '针对预设题目的即时反馈',
      ]}
      relatedLinks={[
        { label: '离子反应实验室', to: '/lab/ionic-reaction' },
        { label: '章节测试', to: '/assessment/final' },
      ]}
    />
  );
}
