import { render, screen, within } from '@testing-library/react';
import { AiMarkdownContent } from './AiMarkdownContent';
import userEvent from '@testing-library/user-event';
import { saveLearningState } from '../../domain/learning/storage';
import type { LearningState } from '../../domain/learning/types';
import { renderApp } from '../../test/renderApp';

describe('全局 AI 助教与后测学情诊断 (LIZ-MVP-029)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('在学生端任意页面均可随时打开全局 AI 助教并提出化学问题', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const fab = screen.getByRole('button', { name: '打开离析 AI 助教' });
    await user.click(fab);

    expect(screen.getByRole('dialog', { name: '离析 AI 助教' })).toBeInTheDocument();

    const input = screen.getByLabelText('向 AI 助教提问');
    await user.type(input, '离子共存有哪些常见有色离子和隐含条件？');
    await user.click(screen.getByRole('button', { name: '发送' }));

    expect(await screen.findByText(/K5 离子共存 · 助教解答/)).toBeInTheDocument();
    expect(screen.getByText(/先看隐含条件，再查两两反应/)).toBeInTheDocument();
  });

  it('未完成后测时点击学情诊断会给出提示并引导前往学后测试', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('button', { name: '打开离析 AI 助教' }));
    await user.click(screen.getByRole('button', { name: '📊 诊断我的后测学情' }));

    expect(screen.getByText(/尚未检测到你的「学后测试」提交记录/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /前往学后测试/ })).toBeInTheDocument();
  });

  it('完成后测后可根据对错情况与知识点生成结构化 AI 学情诊断报告', async () => {
    const mockState: LearningState = {
      version: 1,
      entryMode: 'DIAGNOSTIC_FIRST',
      completedTopicIds: ['K1', 'K5'],
      wrongQuestionIds: ['Q-K5-02'],
      updatedAt: '2026-12-18T00:00:00.000Z',
      sessions: [
        {
          id: 'pre-1',
          kind: 'DIAGNOSTIC',
          startedAt: '2026-12-18T00:00:00.000Z',
          completedAt: '2026-12-18T00:02:00.000Z',
          targetKnowledgePointIds: ['K1', 'K5'],
          totalQuestions: 2,
          correctCount: 0,
          earnedScore: 0,
          maxScore: 2,
          attempts: [
            {
              questionId: 'Q-K1-01',
              knowledgePointId: 'K1',
              selectedAnswer: 'A',
              isCorrect: false,
              misconceptionIds: ['D2-ELECTROLYTE'],
              answeredAt: '2026-12-18T00:01:00.000Z',
            },
            {
              questionId: 'Q-K5-01',
              knowledgePointId: 'K5',
              selectedAnswer: 'A',
              isCorrect: false,
              misconceptionIds: ['D6-REACTION-CONDITION'],
              answeredAt: '2026-12-18T00:02:00.000Z',
            },
          ],
        },
        {
          id: 'post-1',
          kind: 'POST_TEST',
          startedAt: '2026-12-18T00:10:00.000Z',
          completedAt: '2026-12-18T00:15:00.000Z',
          targetKnowledgePointIds: ['K1', 'K5'],
          totalQuestions: 2,
          correctCount: 1,
          earnedScore: 1,
          maxScore: 2,
          attempts: [
            {
              questionId: 'Q-K1-02',
              knowledgePointId: 'K1',
              selectedAnswer: 'B',
              isCorrect: true,
              misconceptionIds: [],
              answeredAt: '2026-12-18T00:12:00.000Z',
            },
            {
              questionId: 'Q-K5-02',
              knowledgePointId: 'K5',
              selectedAnswer: 'A',
              isCorrect: false,
              misconceptionIds: ['D6-REACTION-CONDITION'],
              answeredAt: '2026-12-18T00:14:00.000Z',
            },
          ],
        },
      ],
    };
    await saveLearningState(mockState);

    const user = userEvent.setup();
    renderApp('/practice');

    await user.click(screen.getByRole('button', { name: '打开离析 AI 助教' }));
    await user.click(screen.getByRole('button', { name: '📊 诊断我的后测学情' }));

    expect(screen.getByText(/学后定向后测 AI 学情诊断报告/)).toBeInTheDocument();
    expect(screen.getAllByText(/正确率 50%/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/已稳固掌握：K1/)).toBeInTheDocument();
    expect(screen.getByText(/重点薄弱（优先补学）：K5/)).toBeInTheDocument();
    expect(screen.getByText(/题号 Q-K5-02/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /去复习 K5 离子共存/ })).toBeInTheDocument();
  });

  it('正确将外部大模型返回的 Markdown 表格、标题、加粗与化学式渲染为结构化表格与上下标', () => {
    const markdown = [
      '## 一张表理清楚（这就是 Q-K1-01 的核心）',
      '',
      '| 物质 | 是否导电 | 是否电解质 | 原因 |',
      '|---|---|---|---|',
      '| 干燥的 NaCl 固体 | 不导电 | **是** | 离子被束缚在晶格中，但溶于水或熔融时能导电 |',
      '| Na2SO4 溶液 | 导电 | **不是**（是混合物） | 含自由移动的 Na+ 和 SO4^2- |',
    ].join('\n');

    const { container } = render(<AiMarkdownContent content={markdown} />);

    expect(
      screen.getByRole('heading', { level: 3, name: '一张表理清楚（这就是 Q-K1-01 的核心）' }),
    ).toBeInTheDocument();

    const table = screen.getByRole('table');
    expect(within(table).getByText('物质')).toBeInTheDocument();
    expect(within(table).getByText('是否电解质')).toBeInTheDocument();
    expect(within(table).getByText('是').closest('strong')).not.toBeNull();
    expect(within(table).getByText('不是').closest('strong')).not.toBeNull();
    expect(container.querySelectorAll('sub').length).toBeGreaterThanOrEqual(2);
  });
});
