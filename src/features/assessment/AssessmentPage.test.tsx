import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { courseRepository } from '../../domain/content/repository';
import {
  applyQuizSessionToState,
  buildQuizSession,
  createInitialLearningState,
} from '../../domain/learning/engine';
import { buildPostTestPlan } from '../../domain/learning/postTest';
import { saveLearningState } from '../../domain/learning/storage';
import { renderApp } from '../../test/renderApp';

describe('学后定向后测与变式抽题引擎 (LIZ-MVP-025)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('前测全部 14 题答错时，后测仍能为每道错题生成同知识点新题且与前测 0 重复', () => {
    const allQuestions = courseRepository.listQuestions();
    const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
    const preTestQuestions = knowledgePoints.flatMap((kp) =>
      allQuestions.filter((q) => q.knowledgePointId === kp.id).slice(0, 2),
    );
    expect(preTestQuestions).toHaveLength(14);

    // 全部故意答错
    const wrongAnswers: Record<string, string> = {};
    for (const q of preTestQuestions) {
      const wrongOpt = q.options.find((opt) => opt.id !== q.correctAnswer)?.id ?? 'A';
      wrongAnswers[q.id] = wrongOpt;
    }

    const preSession = buildQuizSession({
      kind: 'DIAGNOSTIC',
      targetKnowledgePointIds: knowledgePoints.map((kp) => kp.id),
      questions: preTestQuestions,
      answers: wrongAnswers,
      startedAt: '2026-12-18T00:00:00.000Z',
    });

    const state = applyQuizSessionToState(createInitialLearningState(), preSession);
    const plan = buildPostTestPlan(state, allQuestions, knowledgePoints);

    expect(plan.hasPreTest).toBe(true);
    expect(plan.mode).toBe('TARGETED_FROM_PRETEST');
    expect(plan.items).toHaveLength(14);

    const preIdSet = new Set(preTestQuestions.map((q) => q.id));
    const postIdSet = new Set(plan.items.map((item) => item.question.id));
    expect(postIdSet.size).toBe(14);

    for (const item of plan.items) {
      expect(preIdSet.has(item.question.id)).toBe(false);
      expect(item.question.knowledgePointId).toBe(item.sourceKnowledgePointId);
    }
  });

  it('前测全对时，后测抽取未在前测中出现过的进阶变式新题且 0 重复', () => {
    const allQuestions = courseRepository.listQuestions();
    const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
    const preTestQuestions = knowledgePoints.flatMap((kp) =>
      allQuestions.filter((q) => q.knowledgePointId === kp.id).slice(0, 2),
    );

    const rightAnswers: Record<string, string | readonly string[]> = {};
    for (const q of preTestQuestions) {
      rightAnswers[q.id] = q.correctAnswer;
    }

    const preSession = buildQuizSession({
      kind: 'DIAGNOSTIC',
      targetKnowledgePointIds: knowledgePoints.map((kp) => kp.id),
      questions: preTestQuestions,
      answers: rightAnswers,
      startedAt: '2026-12-18T00:00:00.000Z',
    });

    const state = applyQuizSessionToState(createInitialLearningState(), preSession);
    const plan = buildPostTestPlan(state, allQuestions, knowledgePoints);

    expect(plan.mode).toBe('ADVANCED_AFTER_PERFECT_PRETEST');
    expect(plan.items).toHaveLength(7);

    const preIdSet = new Set(preTestQuestions.map((q) => q.id));
    for (const item of plan.items) {
      expect(preIdSet.has(item.question.id)).toBe(false);
    }
  });

  it('尚未进行前测时，/post-test 页面给出清晰前测引导并支持切换至全章综合测试', async () => {
    const user = userEvent.setup();
    renderApp('/post-test');

    expect(screen.getByRole('heading', { level: 1, name: '学后测试' })).toBeInTheDocument();
    expect(screen.getByText(/尚未检测到前测（知识诊断）记录/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '先去做知识诊断（前测）' })).toHaveAttribute(
      'href',
      '/diagnostic',
    );

    await user.click(screen.getByRole('button', { name: '直接进入全章综合测试' }));
    expect(screen.getByRole('button', { name: '提交试卷并评分' })).toBeInTheDocument();
  });

  it('完成前测并有错题后，/post-test 自动生成同考点不重复变式新题，提交后展示前后测对比', async () => {
    const user = userEvent.setup();
    const qK1 = courseRepository.getQuestion('Q-K1-01')!;
    const qK6 = courseRepository.getQuestion('Q-K6-01')!;

    // 模拟前测：K1 错、K6 错
    const preSession = buildQuizSession({
      kind: 'DIAGNOSTIC',
      targetKnowledgePointIds: ['K1', 'K6'],
      questions: [qK1, qK6],
      answers: {
        'Q-K1-01': 'A', // 错误（正确为 C）
        'Q-K6-01': 'A', // 错误（正确为 B）
      },
      startedAt: '2026-12-18T00:00:00.000Z',
    });
    const seededState = applyQuizSessionToState(createInitialLearningState(), preSession);
    await saveLearningState(seededState);

    renderApp('/post-test');

    expect(
      await screen.findByText(/已根据前测错题定向组卷（共 2 道变式新题）/),
    ).toBeInTheDocument();
    expect(screen.getByText(/已自动排除前测原题 · 0 重复/)).toBeInTheDocument();

    // 不应出现前测原题题干
    expect(screen.queryByText(/下列物质中，属于电解质的是哪一项/)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/碳酸钙固体与稀盐酸反应的离子方程式书写正确的是/),
    ).not.toBeInTheDocument();

    // 应出现同考点变式新题并可提交生成前后测对比
    await user.click(screen.getByRole('button', { name: '提交后测并生成前后测对比' }));
    expect(await screen.findByText(/本次学后定向后测结果/)).toBeInTheDocument();
    expect(screen.getByText(/前测正确率/)).toBeInTheDocument();
    expect(screen.getByText(/后测变式正确率/)).toBeInTheDocument();
  });
});
