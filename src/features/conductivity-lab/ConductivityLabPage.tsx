import { PlaceholderPage } from '../../components/placeholder/PlaceholderPage';

export function ConductivityLabPage() {
  return (
    <PlaceholderPage
      title="导电性实验室"
      summary="导电性实验室将用于比较不同物质或状态下的导电现象，并结合粒子模型进行观察和解释。"
      note="本页面暂不提供物质选择、实验操作、粒子模型或结果判断。"
      plannedItems={[
        '选择物质与状态，并在观察前先作出预测',
        '观察导电现象与粒子模型（明确标注为虚拟模拟）',
        '解释现象并指出关键粒子',
      ]}
      relatedLinks={[
        { label: '离子反应实验室', to: '/lab/ionic-reaction' },
        { label: '学习路径', to: '/path' },
      ]}
    />
  );
}
