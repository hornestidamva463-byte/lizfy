import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { courseRepository } from '../../domain/content/repository';
import {
  applyQuizSessionToState,
  buildQuizSession,
  createInitialLearningState,
} from '../../domain/learning/engine';
import { buildPostTestPlan } from '../../domain/learning/postTest';
import { loadTeacherQuizConfig, saveTeacherQuizConfig } from '../../domain/learning/quizConfig';
import { renderApp } from '../../test/renderApp';

describe('教师后台题库难度分类与知识点精讲/后测出题配置', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('题库管理支持按简单（30）、中等（33）、困难（20）分类展示与一键筛选', async () => {
    const user = userEvent.setup();
    renderApp('/teacher-console');

    await user.type(screen.getByLabelText('访问口令'), '2026');
    await user.click(screen.getByRole('button', { name: '进入教师后台' }));
    await user.click(screen.getByRole('tab', { name: /题库管理/ }));

    expect(screen.getByRole('button', { name: '全部难度（83）' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '简单（30）' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '中等（33）' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '困难（20）' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '困难（20）' }));
    expect(screen.getByText('当前筛选共 20 道题')).toBeInTheDocument();
  });

  it('教师可在后台保存知识点精讲与后测的题数及难度分布，并实时作用于知识课堂随堂自测', async () => {
    const user = userEvent.setup();
    renderApp('/teacher-console');

    await user.type(screen.getByLabelText('访问口令'), '2026');
    await user.click(screen.getByRole('button', { name: '进入教师后台' }));
    await user.click(screen.getByRole('tab', { name: /出题与难度配置/ }));

    // 修改知识点精讲：简单 1、中等 2、困难 1（共 4 题）
    fireEvent.change(document.getElementById('lessonPractice-BASIC')!, { target: { value: '1' } });
    fireEvent.change(document.getElementById('lessonPractice-INTERMEDIATE')!, {
      target: { value: '2' },
    });
    fireEvent.change(document.getElementById('lessonPractice-ADVANCED')!, {
      target: { value: '1' },
    });

    // 修改后测：简单 2、中等 2、困难 2（共 6 题）
    fireEvent.change(document.getElementById('postTest-BASIC')!, { target: { value: '2' } });
    fireEvent.change(document.getElementById('postTest-INTERMEDIATE')!, { target: { value: '2' } });
    fireEvent.change(document.getElementById('postTest-ADVANCED')!, { target: { value: '2' } });

    await user.click(screen.getByRole('button', { name: '保存出题配置并同步学生端' }));

    expect(
      screen.getByText(/已保存知识点精讲与后测的出题数量及难度分布，学生端已同步生效/),
    ).toBeInTheDocument();

    const saved = loadTeacherQuizConfig();
    expect(saved.lessonPractice.enabled).toBe(true);
    expect(saved.lessonPractice.totalCount).toBe(4);
    expect(saved.lessonPractice.distribution).toEqual({ BASIC: 1, INTERMEDIATE: 2, ADVANCED: 1 });
    expect(saved.postTest.enabled).toBe(true);
    expect(saved.postTest.totalCount).toBe(6);
    expect(saved.postTest.distribution).toEqual({ BASIC: 2, INTERMEDIATE: 2, ADVANCED: 2 });

    // 验证学生端 K1 知识点精讲随堂巩固自测立即生效为 4 题（简单 1 / 中等 2 / 困难 1）
    renderApp('/learn/k1');
    expect(
      screen.getByRole('heading', { level: 3, name: '随堂巩固自测（4 题）' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/已按教师配置出题：简单 1 题 · 中等 2 题 · 困难 1 题/),
    ).toBeInTheDocument();
  });

  it('后测抽题引擎在启用教师配置后严格按目标题数与简单/中等/困难分布组卷，且与前测 0 重复', () => {
    const allQuestions = courseRepository.listQuestions();
    const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
    const preTestQuestions = knowledgePoints.flatMap((kp) =>
      allQuestions.filter((q) => q.knowledgePointId === kp.id).slice(0, 2),
    );
    const wrongAnswers: Record<string, string> = {};
    for (const q of preTestQuestions) {
      wrongAnswers[q.id] = q.options.find((opt) => opt.id !== q.correctAnswer)?.id ?? 'A';
    }
    const preSession = buildQuizSession({
      kind: 'DIAGNOSTIC',
      targetKnowledgePointIds: knowledgePoints.map((kp) => kp.id),
      questions: preTestQuestions,
      answers: wrongAnswers,
      startedAt: '2026-12-18T00:00:00.000Z',
    });
    const state = applyQuizSessionToState(createInitialLearningState(), preSession);

    const cfg = saveTeacherQuizConfig({
      lessonPractice: {
        enabled: false,
        totalCount: 5,
        distribution: { BASIC: 2, INTERMEDIATE: 2, ADVANCED: 1 },
      },
      postTest: {
        enabled: true,
        totalCount: 6,
        distribution: { BASIC: 2, INTERMEDIATE: 2, ADVANCED: 2 },
      },
    });

    const plan = buildPostTestPlan(state, allQuestions, knowledgePoints, cfg.postTest);
    expect(plan.items).toHaveLength(6);

    const preIdSet = new Set(preTestQuestions.map((q) => q.id));
    const counts = { BASIC: 0, INTERMEDIATE: 0, ADVANCED: 0 };
    for (const item of plan.items) {
      expect(preIdSet.has(item.question.id)).toBe(false);
      counts[item.question.difficulty] += 1;
    }
    expect(counts).toEqual({ BASIC: 2, INTERMEDIATE: 2, ADVANCED: 2 });
  });
});
