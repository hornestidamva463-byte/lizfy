import { useEffect, useState, type FormEvent } from 'react';
import {
  AI_PROVIDER_TEMPLATES,
  clearLegacyLocalAiKey,
  deleteServerAiConfig,
  fetchServerAiStatus,
  sanitizeAiBaseUrl,
  saveServerAiConfig,
  type AiProviderTemplate,
  type ServerAiStatus,
} from '../../domain/ai-assistant/assistantEngine';
import styles from './TeacherConsolePage.module.css';

function detectTemplateId(baseUrl: string): AiProviderTemplate['id'] {
  const clean = sanitizeAiBaseUrl(baseUrl);
  const matched = AI_PROVIDER_TEMPLATES.find((t) => t.baseUrl && t.baseUrl === clean);
  if (matched) return matched.id;
  if (!clean) return 'aliyun';
  return 'custom';
}

export function AiAssistantSettings() {
  const [serverStatus, setServerStatus] = useState<ServerAiStatus>({
    storageAvailable: true,
    configured: false,
    enabled: false,
    hasApiKey: false,
    baseUrl: '',
    model: '',
    updatedAt: '',
  });
  const [selectedTemplate, setSelectedTemplate] = useState<AiProviderTemplate['id']>('aliyun');
  const [enabled, setEnabled] = useState(false);
  const [baseUrl, setBaseUrl] = useState(AI_PROVIDER_TEMPLATES[0].baseUrl);
  const [model, setModel] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    clearLegacyLocalAiKey();
    let active = true;
    void fetchServerAiStatus(true).then((status) => {
      if (!active) return;
      setServerStatus(status);
      setEnabled(status.enabled);
      if (status.baseUrl) {
        setBaseUrl(status.baseUrl);
        setSelectedTemplate(detectTemplateId(status.baseUrl));
      }
      if (status.model) {
        setModel(status.model);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const currentTemplate =
    AI_PROVIDER_TEMPLATES.find((t) => t.id === selectedTemplate) ?? AI_PROVIDER_TEMPLATES[0];

  const handleSelectTemplate = (template: AiProviderTemplate) => {
    setSelectedTemplate(template.id);
    if (template.baseUrl) {
      setBaseUrl(template.baseUrl);
    } else if (selectedTemplate !== 'custom') {
      setBaseUrl('');
    }
    setNotice(null);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const cleanUrl = sanitizeAiBaseUrl(baseUrl);
    const cleanModel = model.trim();
    const cleanKey = apiKeyInput.trim();

    if (!cleanUrl || (!cleanUrl.startsWith('https://') && !cleanUrl.startsWith('http://'))) {
      setNotice({
        kind: 'error',
        text: '请选择上方模板或填写以 https:// 开头的正确 API Base URL。',
      });
      return;
    }
    if (!cleanModel) {
      setNotice({ kind: 'error', text: '请填写模型名称。' });
      return;
    }
    if (enabled && !cleanKey && !serverStatus.hasApiKey) {
      setNotice({ kind: 'error', text: '首次启用外部大模型时，请先粘贴你的 API Key。' });
      return;
    }

    setBaseUrl(cleanUrl);
    setSaving(true);
    setNotice(null);

    const result = await saveServerAiConfig({
      enabled,
      baseUrl: cleanUrl,
      model: cleanModel,
      apiKey: cleanKey,
    });

    setSaving(false);
    // 无论成功或失败，都不保留输入框中的明文密钥
    setApiKeyInput('');

    if (!result.ok) {
      setNotice({ kind: 'error', text: result.message });
      return;
    }

    setServerStatus(result.status);
    setEnabled(result.status.enabled);
    setBaseUrl(result.status.baseUrl);
    setModel(result.status.model);

    if (result.status.configured) {
      setNotice({
        kind: 'ok',
        text: `已保存 AI 助教外部模型配置（${result.status.model}），API Key 已加密托管在服务端并从输入框清空，任何页面与抓包均不可见。`,
      });
    } else {
      setNotice({
        kind: 'ok',
        text: '已保存配置：当前使用本地内置《离子反应》离线知识库引擎。',
      });
    }
  };

  const handleReset = async () => {
    if (saving) return;
    setSaving(true);
    setApiKeyInput('');
    const result = await deleteServerAiConfig();
    setSaving(false);
    if (!result.ok) {
      setNotice({ kind: 'error', text: result.message });
      return;
    }
    setServerStatus(result.status);
    setEnabled(false);
    setModel('');
    setNotice({
      kind: 'ok',
      text: '已彻底清除服务端加密托管的 API Key，并恢复为默认本地内置《离子反应》离线知识库引擎。',
    });
  };

  const badgeText = serverStatus.configured
    ? `🔒 外部大模型已加密托管 · ${serverStatus.model}`
    : '当前模式：内置离线知识库引擎';

  return (
    <section className={styles.panelCard} aria-label="AI 助教模型设置">
      <div className={styles.panelHeader}>
        <div>
          <h2 className={styles.panelTitle}>✨ 全局 AI 助教模型设置</h2>
          <p className={styles.panelSub}>
            仅教师可在后台自行接入外部大模型 API；提交后 API Key 通过 AES-256-GCM
            加密托管在服务端，不回显、不存浏览器本地，学生端与 F12 抓包均不可见。
          </p>
        </div>
        <span
          style={{
            padding: '4px 10px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            background: serverStatus.configured ? '#dcfce7' : '#f1f5f9',
            color: serverStatus.configured ? '#166534' : '#475569',
          }}
        >
          {badgeText}
        </span>
      </div>

      {!serverStatus.storageAvailable ? (
        <div
          role="alert"
          style={{
            marginTop: 12,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#fffbeb',
            border: '1px solid #fde68a',
            color: '#92400e',
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          提示：当前环境尚未检测到服务端加密存储（AI_CONFIG_KV / AI_CONFIG_SECRET），保存 API Key
          前需先完成 Cloudflare KV 绑定与密钥配置。
        </div>
      ) : null}

      {notice ? (
        <div
          className={styles.statusBanner}
          role="status"
          style={
            notice.kind === 'error'
              ? { background: '#fef2f2', borderColor: '#fecaca', color: '#991b1b' }
              : undefined
          }
        >
          {notice.text}
        </div>
      ) : null}

      <form
        onSubmit={(e) => void handleSave(e)}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          maxWidth: 660,
          marginTop: 14,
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
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          <span>启用外部 OpenAI 兼容大模型 API（关闭或请求失败时自动回退本地内置引擎）</span>
        </label>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className={styles.label}>快捷选择平台 URL 模板</span>
          <div
            style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
            role="group"
            aria-label="AI 平台 URL 模板"
          >
            {AI_PROVIDER_TEMPLATES.map((tpl) => {
              const active = selectedTemplate === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    fontSize: 13,
                    fontWeight: active ? 700 : 500,
                    border: active ? '1.5px solid #0f766e' : '1px solid #cbd5e1',
                    background: active ? '#ecfdf5' : '#ffffff',
                    color: active ? '#0f766e' : '#334155',
                    cursor: 'pointer',
                  }}
                >
                  {tpl.label}
                </button>
              );
            })}
          </div>
          <span style={{ fontSize: 12, color: '#64748b' }}>{currentTemplate.hint}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="teacher-ai-base-url" className={styles.label}>
            API Base URL（选好模板后已自动填充）
          </label>
          <input
            id="teacher-ai-base-url"
            type="text"
            className={styles.input}
            value={baseUrl}
            onChange={(e) => {
              const next = e.target.value;
              setBaseUrl(next);
              setSelectedTemplate(detectTemplateId(next));
            }}
            placeholder="https://dashscope.aliyuncs.com/compatible-mode/v1"
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="teacher-ai-api-key" className={styles.label}>
            API Key（只写不读，提交后服务端加密保存且永不回显）
          </label>
          <input
            id="teacher-ai-api-key"
            type="password"
            autoComplete="new-password"
            className={styles.input}
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder={
              serverStatus.hasApiKey
                ? '已加密保存（留空保留原密钥，如需更换请粘贴新密钥）'
                : '粘贴 sk-... 密钥（保存后立即清空且不可查看）'
            }
          />
          {serverStatus.hasApiKey ? (
            <span style={{ fontSize: 12, color: '#065f46', fontWeight: 500 }}>
              🔒 服务端已加密托管 API Key，任何方式（页面/存储/F12 抓包）均无法查看明文。
            </span>
          ) : null}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="teacher-ai-model" className={styles.label}>
            模型名称
          </label>
          <input
            id="teacher-ai-model"
            type="text"
            className={styles.input}
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder={currentTemplate.modelPlaceholder}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
          <button type="submit" className={styles.primaryBtn} disabled={saving}>
            {saving ? '正在加密保存…' : '保存 AI 配置'}
          </button>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => void handleReset()}
            disabled={saving}
          >
            清除密钥并恢复离线引擎
          </button>
        </div>
      </form>
    </section>
  );
}
