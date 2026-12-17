import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { courseRepository } from '../content/repository';
import { renderApp } from '../../test/renderApp';
import {
  applyQuizSessionToState,
  buildQuizSession,
  computeDiagnosticReport,
  createInitialLearningState,
  getRecommendedNextTopicId,
  isAnswerCorrect,
} from './engine';
import {
  clearLearningState,
  getSnapshotLearningState,
  loadLearningState,
  saveLearningState,
} from './storage';

describe('学习诊断引擎与本地学习记录闭环 (LIZ-MVP-003)', () => {
  beforeEach(async () => {
    await clearLearningState();
  });

  it('L01 isAnswerCorrect 正确判分单选题与多选题（含乱序、去重与缺选）', () => {
    const questions = courseRepository.listQuestions();
    const single = questions.find((q) => q.type === 'SINGLE_CHOICE');
    const multi = questions.find((q) => q.type === 'MULTIPLE_CHOICE');
    expect(single).toBeDefined();
    expect(multi).toBeDefined();

    if (single && typeof single.correctAnswer === 'string') {
      expect(isAnswerCorrect(single, single.correctAnswer)).toBe(true);
      expect(isAnswerCorrect(single, 'Z')).toBe(false);
      expect(isAnswerCorrect(single, [single.correctAnswer])).toBe(false);
    }

    if (multi && Array.isArray(multi.correctAnswer)) {
      const reversed = [...multi.correctAnswer].reverse();
      expect(isAnswerCorrect(multi, reversed)).toBe(true);
      expect(isAnswerCorrect(multi, [...multi.correctAnswer, multi.correctAnswer[0]])).toBe(true);
      expect(isAnswerCorrect(multi, [multi.correctAnswer[0]])).toBe(false);
      expect(isAnswerCorrect(multi, multi.correctAnswer[0])).toBe(false);
    }
  });

  it('L02 buildQuizSession、applyQuizSessionToState 与 computeDiagnosticReport 准确追踪错题、误区与复测销错', () => {
    const kps = courseRepository.getOrderedKnowledgePoints();
    const k1Questions = courseRepository.listQuestionsByKnowledgePoint('K1');
    expect(k1Questions.length).toBeGreaterThanOrEqual(2);

    const wrongOption = (q: (typeof k1Questions)[number]) =>
      q.options?.find((opt) =>
        typeof q.correctAnswer === 'string'
          ? opt.id !== q.correctAnswer
          : !q.correctAnswer.includes(opt.id),
      )?.id ?? 'Z';

    const firstSession = buildQuizSession({
      kind: 'DIAGNOSTIC',
      targetKnowledgePointIds: ['K1'],
      questions: k1Questions,
      answers: {
        [k1Questions[0].id]: wrongOption(k1Questions[0]),
        [k1Questions[1].id]: k1Questions[1].correctAnswer,
      },
      startedAt: '2026-12-16T10:00:00.000Z',
      completedAt: '2026-12-16T10:02:00.000Z',
    });

    expect(firstSession.totalQuestions).toBe(k1Questions.length);
    expect(firstSession.correctCount).toBe(1);

    let state = applyQuizSessionToState(createInitialLearningState(), firstSession);
    expect(state.wrongQuestionIds).toContain(k1Questions[0].id);
    expect(state.wrongQuestionIds).not.toContain(k1Questions[1].id);

    const firstReport = computeDiagnosticReport(state, kps);
    expect(firstReport.weakTopicIds).toContain('K1');
    expect(firstReport.topMisconceptionIds).toEqual(
      expect.arrayContaining([...k1Questions[0].misconceptionIds]),
    );
    expect(getRecommendedNextTopicId(state, kps)).toBe('K1');

    // 复测答对后，错题列表移除该题且 K1 状态更新为 MASTERED
    const retestSession = buildQuizSession({
      kind: 'RETEST',
      targetKnowledgePointIds: ['K1'],
      questions: k1Questions,
      answers: Object.fromEntries(k1Questions.map((q) => [q.id, q.correctAnswer])),
      startedAt: '2026-12-16T10:10:00.000Z',
      completedAt: '2026-12-16T10:12:00.000Z',
    });

    state = applyQuizSessionToState(state, retestSession);
    expect(state.wrongQuestionIds).not.toContain(k1Questions[0].id);

    const secondReport = computeDiagnosticReport(state, kps);
    expect(secondReport.weakTopicIds).not.toContain('K1');
    expect(secondReport.masteredTopicIds).toContain('K1');
    expect(getRecommendedNextTopicId(state, kps)).toBe('K2');
  });

  it('L03 本地存储支持保存、重新读取与彻底清除', async () => {
    const initial = createInitialLearningState();
    const updated = {
      ...initial,
      entryMode: 'DIAGNOSTIC_FIRST' as const,
      completedTopicIds: ['K1', 'K2'],
      updatedAt: '2026-12-16T11:00:00.000Z',
    };

    await saveLearningState(updated);
    expect(getSnapshotLearningState().entryMode).toBe('DIAGNOSTIC_FIRST');

    const reloaded = await loadLearningState();
    expect(reloaded.completedTopicIds).toEqual(['K1', 'K2']);

    const cleared = await clearLearningState();
    expect(cleared.entryMode).toBe('UNSELECTED');
    expect(cleared.completedTopicIds).toEqual([]);
    expect(cleared.sessions).toEqual([]);
  });

  it('L04 题库完整覆盖 K1—K7 与全部 10 个核心迷思概念标签', () => {
    const questions = courseRepository.listQuestions();
    expect(questions).toHaveLength(83);

    const coveredTopics = new Set(questions.map((q) => q.knowledgePointId));
    expect([...coveredTopics].sort()).toEqual(['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7']);

    const coveredMisconceptions = new Set(questions.flatMap((q) => q.misconceptionIds));
    for (const misconception of courseRepository.listMisconceptions()) {
      expect(
        coveredMisconceptions.has(misconception.id),
        `题库应覆盖迷思概念 ${misconception.id}`,
      ).toBe(true);
    }
  });

  it('L05 端到端交互：从学习入口选择路径 A -> 完成 K1 诊断 -> 学习报告真实反映结果', async () => {
    const user = userEvent.setup();
    renderApp('/start');

    await user.click(screen.getByRole('button', { name: '进入路径 A：开始知识诊断' }));
    expect(await screen.findByRole('heading', { level: 1, name: '知识诊断' })).toBeInTheDocument();

    // 取消选择 K2-K6，仅保留 K1（3 题）进行快速诊断
    for (const label of [
      /K2 电解质的电离/,
      /K3 离子反应的概念与实质/,
      /K4 离子反应发生的条件/,
      /K5 离子共存/,
      /K6 离子方程式的书写/,
      /K7 离子方程式的意义与正误判断/,
    ]) {
      await user.click(screen.getByRole('button', { name: label }));
    }

    expect(screen.getByText(/已选 1 个知识点，共 2 题/)).toBeInTheDocument();

    const radios = screen.getAllByRole('radio');
    if (radios.length > 0) {
      await user.click(radios[0]);
    }

    await user.click(screen.getByRole('button', { name: '提交诊断并生成分析报告' }));
    expect(await screen.findByText(/诊断结果：答对/)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: '查看完整学习报告' }));
    expect(await screen.findByRole('heading', { level: 1, name: '学习报告' })).toBeInTheDocument();
    expect(screen.queryByText('暂无学习与测评记录')).not.toBeInTheDocument();
    expect(screen.getByText(/K1—K7 知识点掌握明细/)).toBeInTheDocument();
  });
});
