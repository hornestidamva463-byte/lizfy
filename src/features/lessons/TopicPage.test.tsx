import { fireEvent, screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';
import { courseRepository } from '../../domain/content/repository';

describe('TopicPage 数据驱动知识课堂', () => {
  it.each(courseRepository.getOrderedKnowledgePoints())(
    'T12 正确显示 $id $title 的学习目标、核心概念精讲、易错辨析与随堂巩固自测',
    (knowledgePoint) => {
      renderApp(`/learn/${knowledgePoint.id.toLowerCase()}`);

      expect(screen.getByRole('heading', { level: 2, name: '知识课堂' })).toBeInTheDocument();
      expect(screen.getByText(`${knowledgePoint.id} ${knowledgePoint.title}`)).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: '学习目标' })).toBeInTheDocument();
      for (const objective of knowledgePoint.objectives) {
        expect(screen.getByText(objective)).toBeInTheDocument();
      }
      expect(screen.getByRole('heading', { level: 3, name: '核心概念精讲' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: '高频易错点辨析' })).toBeInTheDocument();
      expect(screen.getByText(/微观视角解释：/)).toBeInTheDocument();
      expect(screen.getByText(/随堂巩固自测/)).toBeInTheDocument();
    },
  );

  it('T13 不存在的 topicId 显示安全错误状态，不静默回退到其他知识点', () => {
    renderApp('/learn/not-a-topic');

    expect(screen.getByRole('heading', { level: 2, name: '知识课堂' })).toBeInTheDocument();
    expect(screen.getByText('未找到对应知识点')).toBeInTheDocument();
    expect(screen.getByText(/当前主题标识为「not-a-topic」无效/)).toBeInTheDocument();
    expect(screen.getByText(/页面不会自动回退到其他知识点/)).toBeInTheDocument();

    for (const point of courseRepository.getOrderedKnowledgePoints()) {
      expect(screen.queryByText(`${point.id} ${point.title}`)).not.toBeInTheDocument();
      expect(screen.queryByText(point.objectives[0])).not.toBeInTheDocument();
    }
  });

  it('T14 涉及离子反应的知识点展示结构化化学方程式、完整离子方程式、净离子方程式与旁观离子对照', () => {
    renderApp('/learn/k4');

    expect(screen.getByText(/典型离子反应结构化对照/)).toBeInTheDocument();
    expect(screen.getAllByText('化学方程式').length).toBeGreaterThan(0);
    expect(screen.getAllByText('完整离子方程式').length).toBeGreaterThan(0);
    expect(screen.getAllByText('净离子方程式').length).toBeGreaterThan(0);
    expect(screen.getAllByText('旁观离子').length).toBeGreaterThan(0);
    expect(screen.queryByText(/已审核通过/)).not.toBeInTheDocument();
  });

  it('T15 主题标识中的 HTML 或脚本文本仅按纯文本渲染，不注入可执行元素', () => {
    const { container } = renderApp('/learn/%3Cscript%3Ealert(1)%3C%2Fscript%3E');

    expect(screen.getByRole('heading', { level: 2, name: '知识课堂' })).toBeInTheDocument();
    expect(screen.getByText(/未找到对应知识点/)).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.textContent).toContain('alert(1)');
  });

  it('T16 提供知识课堂顶部导航栏、返回键与四模块分页切换，并支持锚点直达对应标签', () => {
    renderApp('/learn/k2');

    expect(screen.getByRole('button', { name: /返回/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /知识点精讲/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.queryByText('NaCl 晶体水合电离微观剧场')).not.toBeInTheDocument();
    expect(screen.queryByText('互动小游戏 · 水合拆解工厂')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /微观动画/ }));
    expect(screen.getByText('NaCl 晶体水合电离微观剧场')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { level: 3, name: '核心概念精讲' }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /互动小游戏/ }));
    expect(screen.getByText('互动小游戏 · 水合拆解工厂')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /配套视频/ }));
    expect(screen.getByRole('heading', { level: 3, name: '配套视频精讲' })).toBeInTheDocument();
    expect(screen.queryByText(/配套虚拟实验/)).not.toBeInTheDocument();
  });

  it('T17 视频卡片展示视频封面与「站内播放」主按钮，点开后在右上角提供无法播放时跳转 B 站的提示按钮', () => {
    renderApp('/learn/k2#resources');

    const coverButtons = screen.getAllByRole('button', { name: /站内播放视频封面/ });
    expect(coverButtons.length).toBeGreaterThanOrEqual(3);

    const playButtons = screen.getAllByRole('button', { name: '▶ 站内播放' });
    expect(playButtons.length).toBeGreaterThanOrEqual(3);

    // 未点开站内播放前，卡片本身不直接暴露外跳链接
    expect(screen.queryByRole('link', { name: /哔哩哔哩|B 站/ })).not.toBeInTheDocument();

    fireEvent.click(playButtons[0]);

    const iframe = document.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('src')).toMatch(
      /^https:\/\/player\.bilibili\.com\/player\.html\?bvid=BV[A-Za-z0-9]+/,
    );

    const fallbackLink = screen.getByRole('link', { name: /如无法播放，点击跳转至哔哩哔哩/ });
    expect(fallbackLink).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/www\.bilibili\.com\/video\/BV[A-Za-z0-9]+/),
    );
    expect(screen.getByRole('button', { name: '收起播放器' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '收起播放器' }));
    expect(document.querySelector('iframe')).toBeNull();
    expect(
      screen.queryByRole('link', { name: /如无法播放，点击跳转至哔哩哔哩/ }),
    ).not.toBeInTheDocument();
  });

  it('T18 K1—K7 全部知识点精讲均展示结构化概念卡片、解题步骤、对比表格与速查表，且顶部导航固定展示当前知识点大标题', () => {
    const expectedByTopic: Record<string, { decision: string; table: string }> = {
      k1: {
        decision: '三步速判：如何判断一种物质是不是电解质？',
        table: '典型物质导电实验与微观粒子对照表',
      },
      k2: {
        decision: '三步写准：电离方程式规范书写流程',
        table: '典型酸、碱、盐及酸式盐电离方程式对照表',
      },
      k3: {
        decision: '三步看透：如何识别离子反应的实质与旁观离子？',
        table: '典型溶液混合前后微观离子变化对照表',
      },
      k4: {
        decision: '三步秒判：离子共存选择题实战流程',
        table: '不能大量共存的经典离子对速查表',
      },
      k5: {
        decision: '三步秒判：离子共存选择题实战流程',
        table: '高中高频“不能大量共存”离子对速查表',
      },
      k6: {
        decision: '四步规范：离子方程式书写（写 → 拆 → 删 → 查）',
        table: '离子方程式“拆与不拆”黄金规则对照表',
      },
      k7: {
        decision: '六查口诀：离子方程式正误判断排查流程',
        table: '高频易错离子方程式正误诊断对照表',
      },
    };

    for (const [slug, expected] of Object.entries(expectedByTopic)) {
      const { unmount } = renderApp(`/learn/${slug}`);
      expect(screen.getByRole('navigation', { name: '知识课堂顶部导航' })).toBeInTheDocument();
      expect(screen.getByText(expected.decision)).toBeInTheDocument();
      expect(screen.getByText(expected.table)).toBeInTheDocument();
      unmount();
    }
  });
});
