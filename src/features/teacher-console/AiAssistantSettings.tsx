import { useEffect, useState, type FormEvent } from 'react';
import {
  DEFAULT_AI_CONFIG,
  fetchServerAiStatus,
  loadAiConfig,
  saveAiConfig,
  type AiExternalConfig,
  type ServerAiStatus,
} from '../../domain/ai-assistant/assistantEngine';
import styles from './TeacherConsolePage.module.css';

export function AiAssistantSettings() {
  const [config, setConfig] = useState<AiExternalConfig>(() => loadAiConfig());
  const [serverStatus, setServerStatus] = useState<ServerAiStatus>({
    configured: false,
    model: '',
  });
  const [showKey, setShowKey] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetchServerAiStatus(true).then((status) => {
      if (active) setServerStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const hasLocalOverride = Boolean(config.enabled && config.apiKey.trim());
  const isCloudActive = !hasLocalOverride && serverStatus.configured;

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
      setNotice(
        serverStatus.configured
          ? `未填写本机 API Key，将继续使用 Cloudflare 云端代理模型（${serverStatus.model || '在线'}）。`
          : '未填写 API Key，已自动回退为本地内置《离子反应》知识库引擎。',
      );
    } else if (cleaned.enabled) {
      setNotice(
        `已保存 AI 助教外部模型配置（本机临时覆盖：${cleaned.model}），当前浏览器学生端已实时生效。`,
      );
    } else if (serverStatus.configured) {
      setNotice(
        `已关闭本机覆盖：当前恢复使用 Cloudflare 云端代理模型（${serverStatus.model || '在线'}）。`,
      );
    } else {
      setNotice('已保存配置：当前使用本地内置《离子反应》离线知识库引擎，学生端已实时生效。');
    }
  };

  const handleReset = () => {
    setConfig(DEFAULT_AI_CONFIG);
    saveAiConfig(DEFAULT_AI_CONFIG);
    setNotice(
      serverStatus.configured
        ? `已清除本机覆盖配置，当前自动使用 Cloudflare 云端代理模型（${serverStatus.model || '在线'}）。`
        : '已恢复为默认本地内置《离子反应》离线知识库引擎（已清除外部 API Key）。',
    );
  };

  const badgeText = hasLocalOverride
    ? `本机覆盖模型已启用 · ${config.model}`
    : isCloudActive
      ? `☁️ 云端代理已启用 · ${serverStatus.model || '在线'}`
      : '当前模式：内置离线知识库引擎';

  return (
    <section className={styles.panelCard} aria-label="AI 助教模型设置">
      <div className={styles.panelHeader}>
        <div>
          <h2 className={styles.panelTitle}>✨ 全局 AI 助教模型设置</h2>
          <p className={styles.panelSub}>
            仅教师可在后台查看云端代理状态或配置本机临时覆盖模型，学生端已隐藏设置入口，防止误改或泄露
            API Key。
          </p>
        </div>
        <span
          style={{
            padding: '4px 10px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            background: hasLocalOverride || isCloudActive ? '#dcfce7' : '#f1f5f9',
            color: hasLocalOverride || isCloudActive ? '#166534' : '#475569',
          }}
        >
          {badgeText}
        </span>
      </div>

      {serverStatus.configured ? (
        <div
          role="region"
          aria-label="Cloudflare 云端代理状态"
          style={{
            marginTop: 12,
            padding: '12px 14px',
            borderRadius: 10,
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 4 }}>
            ☁️ Cloudflare 服务端云端代理已生效 · 当前模型：{serverStatus.model || '在线'}
          </div>
          <div>
            API Key 已以加密 Secret
            形式安全托管在服务端，不会回显到浏览器；全班学生跨设备打开即可直接使用云端模型，无需在下方重复填写。如需临时在当前浏览器测试其他模型，可勾选下方“本机临时覆盖”。
          </div>
        </div>
      ) : null}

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
          <span>
            {serverStatus.configured
              ? '启用本机浏览器临时覆盖外部大模型 API（仅作用于当前浏览器，关闭后恢复云端代理）'
              : '启用外部 OpenAI 兼容大模型 API（关闭或请求失败时自动回退本地内置引擎）'}
          </span>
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
            {serverStatus.configured ? '清除本机覆盖（恢复云端代理）' : '恢复内置离线引擎'}
          </button>
        </div>
      </form>
    </section>
  );
}
