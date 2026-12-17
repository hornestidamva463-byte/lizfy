import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AI_ASSISTANT_OPEN_EVENT,
  askAiAssistant,
  buildPostTestDiagnosis,
  loadAiConfig,
  saveAiConfig,
  type AiExternalConfig,
  type AiMessage,
} from '../../domain/ai-assistant/assistantEngine';
import { useLearningState } from '../../domain/learning/useLearningState';
import { ChemText } from '../ui/ChemText';
import { AiMarkdownContent } from './AiMarkdownContent';
import styles from './GlobalAiAssistant.module.css';

interface GlobalAiAssistantProps {
  studentName?: string;
}

const QUICK_PROMPTS = [
  { label: '电解质怎么判断？', query: '电解质与非电解质怎么判断？' },
  { label: '离子共存陷阱', query: '离子共存有哪些常见有色离子和隐含条件？' },
  { label: '哪些物质不能拆？', query: '写离子方程式时哪些物质不能拆？' },
] as const;

function createWelcomeMessage(studentName?: string): AiMessage {
  const name = studentName ? `${studentName}同学` : '同学';
  return {
    id: 'welcome',
    role: 'assistant',
    badge: '离析 AI 助教',
    createdAt: new Date().toISOString(),
    content: `${name}，你好！我是你的《离子反应》专属 AI 助教。学习过程中遇到概念疑惑、方程式拆写或题号（如 Q-K5-01）都可以随时向我提问；完成「学后测试」后，点下方按钮我还能结合你的对错题和知识点为你做学情诊断。`,
  };
}

export function GlobalAiAssistant({ studentName }: GlobalAiAssistantProps) {
  const location = useLocation();
  const { state: learningState } = useLearningState();
  const [open, setOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [config, setConfig] = useState<AiExternalConfig>(() => loadAiConfig());
  const [messages, setMessages] = useState<AiMessage[]>(() => [createWelcomeMessage(studentName)]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  const appendDiagnosis = () => {
    const userMsg: AiMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: '请根据我的后测对错情况，结合知识点诊断我的学习情况。',
      createdAt: new Date().toISOString(),
    };
    const diag = buildPostTestDiagnosis(learningState, studentName);
    const botMsg: AiMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      badge: diag.badge,
      content: diag.content,
      links: diag.links,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
  };

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ action?: string; prompt?: string }>).detail;
      setOpen(true);
      setShowSettings(false);
      if (detail?.action === 'diagnose-post-test') {
        const userMsg: AiMessage = {
          id: `u-${Date.now()}`,
          role: 'user',
          content: '请根据我的后测对错情况，结合知识点诊断我的学习情况。',
          createdAt: new Date().toISOString(),
        };
        const diag = buildPostTestDiagnosis(learningState, studentName);
        const botMsg: AiMessage = {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          badge: diag.badge,
          content: diag.content,
          links: diag.links,
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, userMsg, botMsg]);
      } else if (detail?.prompt) {
        setInput(detail.prompt);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    };

    window.addEventListener(AI_ASSISTANT_OPEN_EVENT, handler);
    return () => window.removeEventListener(AI_ASSISTANT_OPEN_EVENT, handler);
  }, [learningState, studentName]);

  const sendQuery = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;

    const userMsg: AiMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const result = await askAiAssistant(
        clean,
        nextHistory,
        {
          learningState,
          currentPath: location.pathname,
          studentName,
        },
        config,
      );
      const botMsg: AiMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        badge: result.badge,
        content: result.content,
        links: result.links,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendQuery(input);
  };

  const handleSaveConfig = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned: AiExternalConfig = {
      enabled: Boolean(config.enabled && config.apiKey.trim()),
      apiBaseUrl: config.apiBaseUrl.trim() || 'https://api.openai.com/v1',
      apiKey: config.apiKey.trim(),
      model: config.model.trim() || 'gpt-4o-mini',
    };
    setConfig(cleaned);
    saveAiConfig(cleaned);
    setShowSettings(false);
  };

  const hasPostTest = learningState.sessions.some(
    (s) => s.kind === 'POST_TEST' || s.kind === 'FINAL',
  );

  return (
    <div className={styles.root}>
      {!open ? (
        <button
          type="button"
          className={styles.fab}
          onClick={() => setOpen(true)}
          aria-label="打开离析 AI 助教"
          title="随时向 AI 助教提问，或诊断后测学情"
        >
          <span className={styles.fabSparkle} aria-hidden="true">
            ✨
          </span>
          <span>AI 助教</span>
          {hasPostTest ? <span className={styles.fabDot} title="可生成后测学情诊断" /> : null}
        </button>
      ) : (
        <section
          className={styles.panel}
          role="dialog"
          aria-modal="false"
          aria-label="离析 AI 助教"
        >
          <header className={styles.header}>
            <div className={styles.headerTitle}>
              <span aria-hidden="true">✨</span>
              <div>
                <h2 className={styles.title}>离析 AI 助教</h2>
                <span className={styles.subtitle}>
                  {config.enabled && config.apiKey
                    ? `已接入外部模型 · ${config.model}`
                    : '内置《离子反应》知识库与学情诊断引擎'}
                </span>
              </div>
            </div>
            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setShowSettings((v) => !v)}
                aria-label="模型设置"
                title="可选接入外部大模型 API"
              >
                设置
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setMessages([createWelcomeMessage(studentName)])}
                aria-label="清空对话"
                title="清空当前对话"
              >
                清空
              </button>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setOpen(false)}
                aria-label="关闭 AI 助教"
              >
                关闭
              </button>
            </div>
          </header>

          {showSettings ? (
            <form className={styles.settingsBox} onSubmit={handleSaveConfig}>
              <p className={styles.settingsHint}>
                默认使用本地内置《离子反应》知识库与学情诊断引擎（无需联网或 Key）。如需接入外部
                OpenAI 兼容大模型，可在此填写并保存至本机浏览器：
              </p>
              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={config.enabled}
                  onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
                />
                <span>启用外部大模型 API</span>
              </label>
              <label className={styles.field}>
                <span>API Base URL</span>
                <input
                  type="url"
                  value={config.apiBaseUrl}
                  onChange={(e) => setConfig({ ...config, apiBaseUrl: e.target.value })}
                  placeholder="https://api.openai.com/v1"
                />
              </label>
              <label className={styles.field}>
                <span>API Key（仅存本地）</span>
                <input
                  type="password"
                  value={config.apiKey}
                  onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                  placeholder="sk-..."
                />
              </label>
              <label className={styles.field}>
                <span>模型名称</span>
                <input
                  type="text"
                  value={config.model}
                  onChange={(e) => setConfig({ ...config, model: e.target.value })}
                  placeholder="gpt-4o-mini"
                />
              </label>
              <div className={styles.settingsActions}>
                <button type="submit" className={styles.primarySmallBtn}>
                  保存设置
                </button>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => setShowSettings(false)}
                >
                  取消
                </button>
              </div>
            </form>
          ) : null}

          <div className={styles.quickBar}>
            <button type="button" className={styles.diagnoseChip} onClick={appendDiagnosis}>
              📊 诊断我的后测学情
            </button>
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.label}
                type="button"
                className={styles.quickChip}
                onClick={() => void sendQuery(item.query)}
                disabled={loading}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className={styles.messageList} ref={listRef} aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={msg.role === 'user' ? styles.userBubble : styles.botBubble}
              >
                {msg.badge ? <div className={styles.msgBadge}>{msg.badge}</div> : null}
                {msg.role === 'assistant' ? (
                  <AiMarkdownContent content={msg.content} />
                ) : (
                  <div className={styles.msgBody}>
                    {msg.content.split('\n').map((line, idx) => (
                      <p key={idx} className={styles.msgLine}>
                        {line ? <ChemText text={line} /> : '\u00A0'}
                      </p>
                    ))}
                  </div>
                )}
                {msg.links && msg.links.length > 0 ? (
                  <div className={styles.msgLinks}>
                    {msg.links.map((link) => (
                      <Link
                        key={`${link.to}-${link.label}`}
                        to={link.to}
                        className={styles.msgLinkBtn}
                        onClick={() => setOpen(false)}
                      >
                        {link.label} →
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            {loading ? <div className={styles.loadingHint}>AI 助教正在思考中…</div> : null}
          </div>

          <form className={styles.inputBar} onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className={styles.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="输入化学问题或题号（如 Q-K5-01）..."
              aria-label="向 AI 助教提问"
            />
            <button type="submit" className={styles.sendBtn} disabled={loading || !input.trim()}>
              发送
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
