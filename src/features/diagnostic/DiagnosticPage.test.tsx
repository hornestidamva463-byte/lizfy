import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { DiagnosticPage } from './DiagnosticPage';

describe('DiagnosticPage 诊断测试与专属课堂推荐界面 (LIZ-MVP-017)', () => {
  it('完成诊断测试提交后自动切换至专属诊断界面，隐藏试题列表并优先推荐对应学习课堂', async () => {
    render(
      <MemoryRouter initialEntries={['/diagnostic']}>
        <DiagnosticPage />
      </MemoryRouter>,
    );

    // 仅保留 K1 进行快速诊断
    for (const label of [
      'K2 电解质的电离',
      'K3 离子反应的概念与实质',
      'K4 离子反应发生的条件',
      'K5 离子共存',
      'K6 离子方程式的书写',
      'K7 离子方程式的意义与正误判断',
    ]) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(label) }));
    }

    expect(screen.getByRole('button', { name: '提交诊断并生成分析报告' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '提交诊断并生成分析报告' }));

    await waitFor(() => {
      expect(screen.getByText(/诊断结果：答对/)).toBeInTheDocument();
    });

    // 已切换至专属诊断视图，提交按钮不再显示
    expect(
      screen.queryByRole('button', { name: '提交诊断并生成分析报告' }),
    ).not.toBeInTheDocument();

    // 推荐对应 K1 学习课堂及四大快捷模块入口
    const classroomLink = screen.getByRole('link', { name: '进入 K1 知识课堂 →' });
    expect(classroomLink).toHaveAttribute('href', '/learn/k1');
    expect(screen.getByRole('link', { name: '📖 知识点精讲' })).toHaveAttribute(
      'href',
      '/learn/k1#knowledge',
    );
    expect(screen.getByRole('link', { name: '🎬 微观动画' })).toHaveAttribute(
      'href',
      '/learn/k1#animation',
    );
    expect(screen.getByRole('link', { name: '🎮 互动小游戏' })).toHaveAttribute(
      'href',
      '/learn/k1#mini-game',
    );
    expect(screen.getByRole('link', { name: '🎥 视频与实验' })).toHaveAttribute(
      'href',
      '/learn/k1#resources',
    );

    // 默认折叠逐题解析，点击可展开
    const toggleBtn = screen.getByRole('button', { name: /展开查看答题解析/ });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggleBtn);
    expect(screen.getByRole('button', { name: /收起答题解析/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );

    // 点击「重新诊断」返回测试界面
    fireEvent.click(screen.getAllByRole('button', { name: '重新诊断' })[0]);
    expect(screen.getByRole('button', { name: '提交诊断并生成分析报告' })).toBeInTheDocument();
  });
});
