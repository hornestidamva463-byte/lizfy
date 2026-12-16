import { PlaceholderPage } from '../../components/placeholder/PlaceholderPage';

export function AssessmentPage() {
  return (
    <PlaceholderPage
      title="章节测试"
      summary="章节测试将用于综合检查离子反应章节的学习情况，并在交卷后给出分项结果与复习入口。"
      note="本页面暂不提供测试题目、答题卡、计时或成绩评定。"
      plannedItems={[
        '覆盖各知识点的综合题与答题卡',
        '交卷前确认未答题',
        '交卷后的分项结果与复习建议',
      ]}
      relatedLinks={[
        { label: '学习报告', to: '/report' },
        { label: '知识诊断', to: '/diagnostic' },
      ]}
    />
  );
}
