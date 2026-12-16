import { screen } from '@testing-library/react';
import { renderApp } from '../../test/renderApp';
import { courseRepository } from '../../domain/content/repository';

describe('TopicPage 数据驱动课程骨架', () => {
  it.each(courseRepository.getOrderedKnowledgePoints())(
    'T12 正确显示 $id $title 的标题、学习目标与建设中状态',
    (knowledgePoint) => {
      renderApp(`/learn/${knowledgePoint.id.toLowerCase()}`);

      expect(screen.getByRole('heading', { level: 2, name: '知识课堂' })).toBeInTheDocument();
      expect(screen.getByText(`${knowledgePoint.id} ${knowledgePoint.title}`)).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: '学习目标' })).toBeInTheDocument();
      for (const objective of knowledgePoint.objectives) {
        expect(screen.getByText(objective)).toBeInTheDocument();
      }
      expect(screen.getByText(/内容状态：建设中/)).toBeInTheDocument();
      expect(
        screen.getByText('当前为页面框架，具体学习功能将在后续阶段实现。'),
      ).toBeInTheDocument();
      expect(
        screen.getByText(new RegExp(`当前主题标识为「${knowledgePoint.id.toLowerCase()}」`)),
      ).toBeInTheDocument();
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

  it('T14 未完成内容明确显示建设中，不伪装成已完成课程', () => {
    renderApp('/learn/k4');

    expect(screen.getByText(/课程骨架 · 内容建设中/)).toBeInTheDocument();
    expect(screen.getByText(/内容状态：建设中/)).toBeInTheDocument();
    expect(
      screen.getByText(/本阶段仅提供课程骨架与数据契约，不提供课程讲解、资源播放或随堂检测/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/已审核通过/)).not.toBeInTheDocument();
    expect(screen.queryByText(/已完成课程/)).not.toBeInTheDocument();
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
});
