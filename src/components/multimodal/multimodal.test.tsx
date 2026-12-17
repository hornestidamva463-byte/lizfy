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

describe('多模态学习资源、精致微观动画、六款原创互动小游戏与知识图谱', () => {
  it('K1—K6 均配置专属的微观动画、专属互动小游戏、外部视频与实验室多模态学习包', () => {
    for (const id of ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7']) {
      const pack = getMultimodalPackForTopic(id, courseRepository);
      expect(pack.animation?.id).toBe(`RES-ANIM-${id}`);
      expect(pack.game?.id).toBe(`RES-GAME-${id}`);
      expect(pack.video?.id).toBe(`RES-VIDEO-${id}`);
      expect(pack.video?.intendedUse).toBe('link');
      expect(pack.video?.hostingMode).toBe('external-link');
      expect(pack.videos.length).toBeGreaterThanOrEqual(3);
      expect(
        pack.videos.every((v) => v.sourceUrl?.startsWith('https://www.bilibili.com/video/BV')),
      ).toBe(true);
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

  it('K1—K6 六款非刷题互动小游戏均可真实操控并给出即时化学机制反馈', () => {
    const onDone = vi.fn();
    const { rerender } = render(<MiniGamePlayer gameId="RES-GAME-K1" onMarkCompleted={onDone} />);
    // K1: 导电电路点亮师 —— 切换状态 + 闭合开关 + 锁定电解质
    expect(screen.getByText('互动小游戏 · 导电电路点亮师')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '加入纯水溶解' }));
    fireEvent.click(screen.getByRole('button', { name: /闭合开关通电测试/ }));
    expect(screen.getByText(/灯泡状态：明亮发光/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '锁定：电解质' }));
    expect(screen.getByText(/实验判定正确/)).toBeInTheDocument();

    // K2: 水合拆解工厂（捕鱼达人风格）—— 不可拆护盾反弹 + 强电解质水合捕获 + 炮台威力切换
    rerender(<MiniGamePlayer gameId="RES-GAME-K2" onMarkCompleted={onDone} />);
    expect(screen.getByText('互动小游戏 · 水合拆解工厂')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /试探不可拆护盾/ }));
    expect(screen.getByText(/护盾反弹/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /快捷水合捕获/ }));
    expect(screen.getByText(/水合断键成功/)).toBeInTheDocument();

    // K3: 微观粒子捕获场 —— 试探旁观离子弹开 + 牵引配对成功
    rerender(<MiniGamePlayer gameId="RES-GAME-K3" onMarkCompleted={onDone} />);
    expect(screen.getByText('互动小游戏 · 微观粒子捕获场')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /试探旁观离子/ }));
    expect(screen.getByText(/护盾弹开/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '锁定游动 Ba²⁺' }));
    fireEvent.click(screen.getByRole('button', { name: '锁定游动 SO₄²⁻' }));
    expect(screen.getByText(/碰撞成功/)).toBeInTheDocument();

    // K4: 三驱动炼金反应站 —— 选两瓶试剂混合生成白色沉淀
    rerender(<MiniGamePlayer gameId="RES-GAME-K4" onMarkCompleted={onDone} />);
    expect(screen.getByText('互动小游戏 · 三驱动炼金反应站')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /AgNO₃/ }));
    fireEvent.click(screen.getByRole('button', { name: /NaCl/ }));
    fireEvent.click(screen.getByRole('button', { name: '倒入烧瓶混合反应' }));
    expect(screen.getByText(/合成达标/)).toBeInTheDocument();

    // K5: 离子共存隔离舱 —— 安全入舱 + 有色离子隔离
    rerender(<MiniGamePlayer gameId="RES-GAME-K5" onMarkCompleted={onDone} />);
    expect(screen.getByText('互动小游戏 · 离子共存隔离舱')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '注入溶液舱（可共存）' }));
    expect(screen.getByText(/调度正确/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '打入隔离区（冲突/显色）' }));
    expect(screen.getByText(/光学显色警报/)).toBeInTheDocument();

    // K6: 方程式锻造天平 —— 难溶物金锁反弹 + 拆解强电解质 + 激光删旁观 + 天平配平
    rerender(<MiniGamePlayer gameId="RES-GAME-K6" onMarkCompleted={onDone} />);
    expect(screen.getByText('互动小游戏 · 方程式锻造天平')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /CaCO₃\(s\)/ }));
    expect(screen.getByText(/金锁反弹/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /2HCl\(aq\)/ }));
    fireEvent.click(screen.getByRole('button', { name: /CaCl₂\(aq\)/ }));
    fireEvent.click(screen.getByRole('button', { name: /双边消除 2Cl⁻/ }));
    fireEvent.click(screen.getByRole('button', { name: '增加左 H⁺' }));
    fireEvent.click(screen.getByRole('button', { name: '锁定天平检验' }));
    expect(screen.getByText(/天平锁定水平/)).toBeInTheDocument();

    // K7: 离子方程式正误质检台 —— 合格放行即时反馈
    rerender(<MiniGamePlayer gameId="RES-GAME-K7" onMarkCompleted={onDone} />);
    expect(screen.getByText('离子方程式正误质检台')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '✅ 合格放行' }));
    expect(screen.getByText(/质检判定准确/)).toBeInTheDocument();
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
    expect(recs[0].pack.game?.id).toBe('RES-GAME-K1');
    expect(recs[0].pack.video?.id).toBe('RES-VIDEO-K1');

    render(
      <MemoryRouter>
        <KnowledgeGraphView report={report} completedResourceIds={['RES-ANIM-K1']} />
      </MemoryRouter>,
    );
    expect(screen.getByText(/K1 物质导电性与电解质概念 · 专属多模态学习包/)).toBeInTheDocument();
    expect(screen.getByText('重温微观动画')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /K5/ }));
    expect(screen.getByText(/K5 离子共存 · 专属多模态学习包/)).toBeInTheDocument();
  });
});
