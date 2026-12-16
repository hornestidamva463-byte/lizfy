import { PlaceholderPage } from '../../components/placeholder/PlaceholderPage';

export function IonicReactionLabPage() {
  return (
    <PlaceholderPage
      title="离子反应实验室"
      summary="离子反应实验室将围绕预设混合场景，支持先预测，再观察宏观现象和微观离子变化。"
      note="本页面暂不提供试剂混合、模拟实验、粒子动画或结论判断。"
      plannedItems={[
        '选择预设场景，并在操作前先作出预测',
        '观察实验现象与离子变化（明确标注为虚拟模拟）',
        '标记反应离子与旁观离子',
      ]}
      relatedLinks={[
        { label: '导电性实验室', to: '/lab/conductivity' },
        { label: '离子方程式构建器', to: '/practice/equation-builder' },
      ]}
    />
  );
}
