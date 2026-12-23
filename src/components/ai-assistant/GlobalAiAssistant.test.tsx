import { render, screen, within } from '@testing-library/react';
import { AiMarkdownContent } from './AiMarkdownContent';
import userEvent from '@testing-library/user-event';
import { loadAiConfig } from '../../domain/ai-assistant/assistantEngine';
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
    renderApp('/post-test');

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

  it('学生端 AI 助教隐藏模型设置入口，教师后台保存后服务端加密托管且本地零明文密钥', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/ai-status') {
        return new Response(
          JSON.stringify({
            storageAvailable: true,
            configured: false,
            enabled: false,
            hasApiKey: false,
            baseUrl: '',
            model: '',
            updatedAt: '',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url === '/api/ai-config' && init?.method === 'POST') {
        return new Response(
          JSON.stringify({
            ok: true,
            storageAvailable: true,
            configured: true,
            enabled: true,
            hasApiKey: true,
            baseUrl: 'https://api.deepseek.com/v1',
            model: 'deepseek-chat',
            updatedAt: '2026-12-23T06:00:00.000Z',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('Not Found', { status: 404 });
    });

    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('button', { name: '打开离析 AI 助教' }));
    expect(screen.queryByRole('button', { name: '模型设置' })).not.toBeInTheDocument();
    expect(screen.queryByText('设置')).not.toBeInTheDocument();

    // 进入教师后台配置 AI 助教
    window.sessionStorage.clear();
    renderApp('/teacher-console');
    await user.type(screen.getByLabelText('访问口令'), '2026');
    await user.click(screen.getByRole('button', { name: '进入教师后台' }));

    await user.click(screen.getByRole('tab', { name: '✨ AI 助教设置' }));
    await user.click(screen.getByRole('button', { name: 'DeepSeek 官方' }));
    await user.click(screen.getByRole('checkbox'));
    const apiKeyInput = screen.getByLabelText(/API Key/) as HTMLInputElement;
    await user.type(apiKeyInput, 'sk-teacher-demo-key');
    const modelInput = screen.getByLabelText('模型名称');
    await user.clear(modelInput);
    await user.type(modelInput, 'deepseek-chat');
    await user.click(screen.getByRole('button', { name: '保存 AI 配置' }));

    expect(await screen.findByText(/已保存 AI 助教外部模型配置/)).toBeInTheDocument();
    expect(apiKeyInput.value).toBe('');
    expect(loadAiConfig().apiKey).toBe('');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/ai-config',
      expect.objectContaining({ method: 'POST' }),
    );
    fetchMock.mockRestore();
  });
});
