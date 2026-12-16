import { PlaceholderPage } from '../../components/placeholder/PlaceholderPage';

export function DiagnosticPage() {
  return (
    <PlaceholderPage
      title="知识诊断"
      summary="知识诊断将用于初步了解你在离子反应相关知识点上的学习起点，并提供可解释的反馈。"
      note="本页面暂不提供诊断题目、作答、评分或掌握度判断。"
      plannedItems={['分层诊断题目与提交后的作答反馈', '知识点状态展示与后续学习建议']}
      relatedLinks={[
        { label: '学习入口', to: '/start' },
        { label: '学习路径', to: '/path' },
      ]}
    />
  );
}
