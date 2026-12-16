import { PlaceholderPage } from '../../components/placeholder/PlaceholderPage';

export function DataSettingsPage() {
  return (
    <PlaceholderPage
      title="本地数据管理"
      summary="本地数据管理将用于说明本地学习记录，并提供导出、导入和清除入口。"
      note="当前版本不保存、导出或清除任何学习记录，相关功能将在后续任务实现。"
      plannedItems={['本地学习记录说明', '导出与导入本地学习数据', '清除本地学习数据及风险提示']}
      relatedLinks={[
        { label: '学习报告', to: '/report' },
        { label: '返回首页', to: '/' },
      ]}
    />
  );
}
