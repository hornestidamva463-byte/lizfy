import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { courseRepository } from '../../domain/content/repository';
import { buildQuizSession, computeDiagnosticReport } from '../../domain/learning/engine';
import {
  getDiagnosticRecommendations,
  getMultimodalPackForTopic,
} from '../../domain/learning/recommendations';
import { getSnapshotLearningState } from '../../domain/learning/storage';
import { KnowledgeGraphView } from './KnowledgeGraphView';
import { MicroscopicAnimationPlayer } from './MicroscopicAnimationPlayer';
import { MiniGamePlayer } from './MiniGamePlayer';

describe('多模态学习资源、精致微观动画、互动小游戏与知识图谱', () => {
  it('K1—K6 均配置完整的微观动画、互动小游戏、外部视频与实验室多模态学习包', () => {
    for (const id of ['K1', 'K2', 'K3', 'K4', 'K5', 'K6']) {
      const pack = getMultimodalPackForTopic(id, courseRepository);
      expect(pack.animation?.id).toBe(`RES-ANIM-${id}`);
      expect(pack.game).toBeDefined();
      expect(pack.video?.id).toBe(`RES-VIDEO-${id}`);
      expect(pack.video?.intendedUse).toBe('link');
      expect(pack.video?.hostingMode).toBe('external-link');
      expect(pack.labRoute).toMatch(/^\/(lab|practice)\//);
    }
  });

  it('MicroscopicAnimationPlayer 支持切换教学分幕、倍速、暂停与标记完成观看', () => {
    const onMark = vi.fn();
    render(<MicroscopicAnimationPlayer topicId="K2" onMarkCompleted={onMark} />);

    expect(screen.getByText('NaCl 晶体水合电离微观剧场')).toBeInTheDocument();
    expect(screen.getByText('第 1 / 4 幕')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: '第 3 幕 · 拉扯脱离' }));
    expect(screen.getByText('第 3 / 4 幕')).toBeInTheDocument();
    expect(screen.getByText(/电离不需要通电/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '1.5x' }));
    expect(screen.getByRole('button', { name: '1.5x' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: '暂停动画' }));
    expect(screen.getByRole('button', { name: '播放动画' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '隐藏水合壳层' }));
    expect(screen.getByRole('button', { name: '显示水合壳层' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '隐藏微粒标注' }));
    expect(screen.getByRole('button', { name: '显示微粒标注' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '标记已完成观看' }));
    expect(onMark).toHaveBeenCalledWith('RES-ANIM-K2');
  });

  it('三款互动小游戏可正常交互并给出即时化学错因反馈', () => {
    const onDone = vi.fn();
    const { rerender } = render(
      <MiniGamePlayer gameId="RES-GAME-CLASSIFY" onMarkCompleted={onDone} />,
    );
    expect(screen.getByText('互动小游戏 · 电解质分类快闪赛')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '电解质' }));
    expect(screen.getByText(/判断正确/)).toBeInTheDocument();

    rerender(<MiniGamePlayer gameId="RES-GAME-SPECTATOR" onMarkCompleted={onDone} />);
    expect(screen.getByText('互动小游戏 · 旁观离子狙击手')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Na⁺' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cl⁻' }));
    expect(screen.getByText(/狙击成功/)).toBeInTheDocument();

    rerender(<MiniGamePlayer gameId="RES-GAME-COEXIST" onMarkCompleted={onDone} />);
    expect(screen.getByText('互动小游戏 · 离子共存排雷大挑战')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ba²⁺' }));
    fireEvent.click(screen.getByRole('button', { name: 'SO₄²⁻' }));
    expect(screen.getByText(/排雷成功/)).toBeInTheDocument();
  });

  it('诊断错题自动生成靶向多模态补学推荐，且 KnowledgeGraphView 可切换节点', () => {
    const kps = courseRepository.getOrderedKnowledgePoints();
    const k1Questions = courseRepository.listQuestionsByKnowledgePoint('K1').slice(0, 1);
    const wrongAnswer = k1Questions[0].correctAnswer === 'A' ? 'B' : 'A';
    const session = buildQuizSession({
      kind: 'DIAGNOSTIC',
      targetKnowledgePointIds: ['K1'],
      questions: k1Questions,
      answers: { [k1Questions[0].id]: wrongAnswer },
      startedAt: '2026-12-16T08:00:00.000Z',
    });

    const state = {
      ...getSnapshotLearningState(),
      sessions: [session],
    };
    const report = computeDiagnosticReport(state, kps);
    const recs = getDiagnosticRecommendations(report, courseRepository);

    expect(recs).toHaveLength(1);
    expect(recs[0].knowledgePointId).toBe('K1');
    expect(recs[0].pack.animation?.id).toBe('RES-ANIM-K1');
    expect(recs[0].pack.game?.id).toBe('RES-GAME-CLASSIFY');
    expect(recs[0].pack.video?.id).toBe('RES-VIDEO-K1');

    render(
      <MemoryRouter>
        <KnowledgeGraphView report={report} completedResourceIds={['RES-ANIM-K1']} />
      </MemoryRouter>,
    );
    expect(screen.getByText(/K1 物质导电性与电解质概念 · 专属多模态学习包/)).toBeInTheDocument();
    expect(screen.getByText('重温微观动画')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /K5/ }));
    expect(screen.getByText(/K5 离子方程式的书写 · 专属多模态学习包/)).toBeInTheDocument();
  });
});
