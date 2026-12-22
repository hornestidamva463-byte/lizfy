import { useState, type FormEvent } from 'react';
import {
  DEFAULT_AI_CONFIG,
  loadAiConfig,
  saveAiConfig,
  type AiExternalConfig,
} from '../../domain/ai-assistant/assistantEngine';
import styles from './TeacherConsolePage.module.css';

export function AiAssistantSettings() {
  const [config, setConfig] = useState<AiExternalConfig>(() => loadAiConfig());
  const [showKey, setShowKey] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const isExternalActive = Boolean(config.enabled && config.apiKey.trim());

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned: AiExternalConfig = {
      enabled: Boolean(config.enabled && config.apiKey.trim()),
      apiBaseUrl: config.apiBaseUrl.trim() || DEFAULT_AI_CONFIG.apiBaseUrl,
      apiKey: config.apiKey.trim(),
      model: config.model.trim() || DEFAULT_AI_CONFIG.model,
    };
    setConfig(cleaned);
    saveAiConfig(cleaned);

    if (config.enabled && !cleaned.apiKey) {
      setNotice('未填写 API Key，已自动回退为本地内置《离子反应》知识库引擎。');
    } else if (cleaned.enabled) {
      setNotice(`已保存 AI 助教外部模型配置（${cleaned.model}），学生端已实时生效。`);
    } else {
      setNotice('已保存配置：当前使用本地内置《离子反应》离线知识库引擎，学生端已实时生效。');
    }
  };

  const handleReset = () => {
    setConfig(DEFAULT_AI_CONFIG);
    saveAiConfig(DEFAULT_AI_CONFIG);
    setNotice('已恢复为默认本地内置《离子反应》离线知识库引擎（已清除外部 API Key）。');
  };

  return (
    <section className={styles.panelCard} aria-label="AI 助教模型设置">
      <div className={styles.panelHeader}>
        <div>
          <h2 className={styles.panelTitle}>✨ 全局 AI 助教模型设置</h2>
          <p className={styles.panelSub}>
            仅教师可在后台自行接入外部 OpenAI 兼容大模型 API，学生端已隐藏设置入口，防止误改或泄露
            API Key。
          </p>
        </div>
        <span
          style={{
            padding: '4px 10px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            background: isExternalActive ? '#dcfce7' : '#f1f5f9',
            color: isExternalActive ? '#166534' : '#475569',
          }}
        >
          {isExternalActive ? `外部大模型已启用 · ${config.model}` : '当前模式：内置离线知识库引擎'}
        </span>
      </div>

      {notice ? (
        <div className={styles.statusBanner} role="status">
          {notice}
        </div>
      ) : null}

      <form
        onSubmit={handleSave}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          maxWidth: 620,
          marginTop: 12,
        }}
      >
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 600,
            fontSize: 14,
            color: '#0f172a',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={config.enabled}
            onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
          />
          <span>启用外部 OpenAI 兼容大模型 API（关闭或请求失败时自动回退本地内置引擎）</span>
        </label>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="teacher-ai-base-url" className={styles.label}>
            API Base URL
          </label>
          <input
            id="teacher-ai-base-url"
            type="url"
            className={styles.input}
            value={config.apiBaseUrl}
            onChange={(e) => setConfig({ ...config, apiBaseUrl: e.target.value })}
            placeholder="https://api.openai.com/v1"
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="teacher-ai-api-key" className={styles.label}>
            API Key（仅保存在本机浏览器，学生端不可见）
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              id="teacher-ai-api-key"
              type={showKey ? 'text' : 'password'}
              className={styles.input}
              style={{ flex: 1 }}
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              placeholder="sk-..."
            />
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => setShowKey((v) => !v)}
            >
              {showKey ? '隐藏' : '显示'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="teacher-ai-model" className={styles.label}>
            模型名称
          </label>
          <input
            id="teacher-ai-model"
            type="text"
            className={styles.input}
            value={config.model}
            onChange={(e) => setConfig({ ...config, model: e.target.value })}
            placeholder="gpt-4o-mini 或 deepseek-chat"
          />
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
          <button type="submit" className={styles.primaryBtn}>
            保存 AI 配置
          </button>
          <button type="button" className={styles.secondaryBtn} onClick={handleReset}>
            恢复内置离线引擎
          </button>
        </div>
      </form>
    </section>
  );
}
