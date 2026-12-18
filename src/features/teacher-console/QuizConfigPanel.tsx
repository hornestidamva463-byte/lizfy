import { useMemo, useState, type FormEvent } from 'react';
import {
  getEffectiveQuestions,
  useCustomQuestionOverlay,
} from '../../domain/content/customQuestions';
import { courseRepository } from '../../domain/content/repository';
import type { Difficulty } from '../../domain/content/types';
import {
  DIFFICULTY_LABELS,
  DIFFICULTY_ORDER,
  loadTeacherQuizConfig,
  resetTeacherQuizConfig,
  saveTeacherQuizConfig,
  type DifficultyDistribution,
  type QuizSectionConfig,
  type TeacherQuizConfig,
} from '../../domain/learning/quizConfig';
import styles from './QuestionBankManager.module.css';

type SectionKey = 'lessonPractice' | 'postTest';

const DIFF_COLORS: Record<Difficulty, { bg: string; border: string; text: string; bar: string }> = {
  BASIC: { bg: '#ecfdf5', border: '#6ee7b7', text: '#047857', bar: '#10b981' },
  INTERMEDIATE: { bg: '#fffbeb', border: '#fcd34d', text: '#b45309', bar: '#f59e0b' },
  ADVANCED: { bg: '#fef2f2', border: '#fca5a5', text: '#b91c1c', bar: '#ef4444' },
};

const LESSON_PRESETS: readonly { label: string; distribution: DifficultyDistribution }[] = [
  { label: '基础巩固（4题）', distribution: { BASIC: 3, INTERMEDIATE: 1, ADVANCED: 0 } },
  { label: '均衡推荐（5题）', distribution: { BASIC: 2, INTERMEDIATE: 2, ADVANCED: 1 } },
  { label: '进阶拔高（6题）', distribution: { BASIC: 1, INTERMEDIATE: 3, ADVANCED: 2 } },
];

const POST_TEST_PRESETS: readonly { label: string; distribution: DifficultyDistribution }[] = [
  { label: '基础验收（5题）', distribution: { BASIC: 3, INTERMEDIATE: 2, ADVANCED: 0 } },
  { label: '均衡诊断（6题）', distribution: { BASIC: 2, INTERMEDIATE: 3, ADVANCED: 1 } },
  { label: '综合挑战（8题）', distribution: { BASIC: 2, INTERMEDIATE: 3, ADVANCED: 3 } },
];

function buildSectionFromDistribution(
  enabled: boolean,
  distribution: DifficultyDistribution,
): QuizSectionConfig {
  const BASIC = Math.max(0, Math.round(distribution.BASIC));
  const INTERMEDIATE = Math.max(0, Math.round(distribution.INTERMEDIATE));
  const ADVANCED = Math.max(0, Math.round(distribution.ADVANCED));
  return {
    enabled,
    totalCount: BASIC + INTERMEDIATE + ADVANCED,
    distribution: { BASIC, INTERMEDIATE, ADVANCED },
  };
}

export function QuizConfigPanel() {
  const overlay = useCustomQuestionOverlay();
  const effectiveQuestions = useMemo(
    () => getEffectiveQuestions(courseRepository.listQuestions(), overlay),
    [overlay],
  );
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();

  const bankStats = useMemo(() => {
    const overall: Record<Difficulty, number> = { BASIC: 0, INTERMEDIATE: 0, ADVANCED: 0 };
    const perKpMin: Record<Difficulty, number> = { BASIC: 999, INTERMEDIATE: 999, ADVANCED: 999 };
    const perKpMap = new Map<string, Record<Difficulty, number>>();
    for (const kp of knowledgePoints) {
      perKpMap.set(kp.id, { BASIC: 0, INTERMEDIATE: 0, ADVANCED: 0 });
    }
    for (const q of effectiveQuestions) {
      overall[q.difficulty] += 1;
      const kpCount = perKpMap.get(q.knowledgePointId);
      if (kpCount) kpCount[q.difficulty] += 1;
    }
    for (const kpCount of perKpMap.values()) {
      for (const diff of DIFFICULTY_ORDER) {
        perKpMin[diff] = Math.min(perKpMin[diff], kpCount[diff]);
      }
    }
    return { total: effectiveQuestions.length, overall, perKpMin };
  }, [effectiveQuestions, knowledgePoints]);

  const [formConfig, setFormConfig] = useState<TeacherQuizConfig>(() => loadTeacherQuizConfig());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const updateSectionEnabled = (section: SectionKey, enabled: boolean) => {
    setFormConfig((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        enabled,
      },
    }));
    setStatusMessage(null);
    setFormError(null);
  };

  const updateDistribution = (section: SectionKey, diff: Difficulty, rawVal: string) => {
    const maxAllowed = section === 'lessonPractice' ? 15 : 25;
    const parsed = rawVal === '' ? 0 : Number.parseInt(rawVal, 10);
    const safeVal = Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(maxAllowed, parsed));
    setFormConfig((prev) => {
      const nextDist: DifficultyDistribution = {
        ...prev[section].distribution,
        [diff]: safeVal,
      };
      return {
        ...prev,
        [section]: buildSectionFromDistribution(true, nextDist),
      };
    });
    setStatusMessage(null);
    setFormError(null);
  };

  const applyPreset = (section: SectionKey, distribution: DifficultyDistribution) => {
    setFormConfig((prev) => ({
      ...prev,
      [section]: buildSectionFromDistribution(true, distribution),
    }));
    setStatusMessage(null);
    setFormError(null);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (formConfig.lessonPractice.enabled && formConfig.lessonPractice.totalCount <= 0) {
      setFormError('知识点精讲的题目总数至少需要 1 题。');
      return;
    }
    if (formConfig.postTest.enabled && formConfig.postTest.totalCount <= 0) {
      setFormError('学后测试（后测）的题目总数至少需要 1 题。');
      return;
    }
    const saved = saveTeacherQuizConfig(formConfig);
    setFormConfig(saved);
    setFormError(null);
    setStatusMessage('已保存知识点精讲与后测的出题数量及难度分布，学生端已同步生效。');
  };

  const handleReset = () => {
    const defaults = resetTeacherQuizConfig();
    setFormConfig(defaults);
    setFormError(null);
    setStatusMessage(
      '已恢复为系统默认出题策略（知识点精讲显示全量本节题，后测按前测错题自动配题）。',
    );
  };

  const renderSectionCard = (params: {
    section: SectionKey;
    title: string;
    subtitle: string;
    defaultHint: string;
    bankHint: string;
    presets: readonly { label: string; distribution: DifficultyDistribution }[];
  }) => {
    const cfg = formConfig[params.section];
    const total = cfg.totalCount;

    return (
      <div
        className={styles.editorCard}
        style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: 16, color: '#0f172a' }}>{params.title}</h3>
            <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>{params.subtitle}</p>
          </div>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13.5,
              fontWeight: 600,
              color: cfg.enabled ? '#0f5c53' : '#475569',
              cursor: 'pointer',
              padding: '6px 12px',
              borderRadius: 8,
              border: cfg.enabled ? '1px solid #0f5c53' : '1px solid #cbd5e1',
              background: cfg.enabled ? '#f0fdf9' : '#f8fafc',
            }}
          >
            <input
              type="checkbox"
              checked={cfg.enabled}
              onChange={(e) => updateSectionEnabled(params.section, e.target.checked)}
            />
            启用自定义题数与难度分布
          </label>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: '#475569' }}>
          {cfg.enabled ? params.bankHint : params.defaultHint}
        </p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 12.5, color: '#64748b', fontWeight: 600 }}>快捷方案：</span>
          {params.presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={styles.secondaryBtn}
              style={{ padding: '4px 10px', fontSize: 12.5 }}
              onClick={() => applyPreset(params.section, preset.distribution)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 12,
            opacity: cfg.enabled ? 1 : 0.72,
          }}
        >
          {DIFFICULTY_ORDER.map((diff) => {
            const palette = DIFF_COLORS[diff];
            const inputId = `${params.section}-${diff}`;
            return (
              <label
                key={diff}
                htmlFor={inputId}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: palette.bg,
                  border: `1px solid ${palette.border}`,
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 700, color: palette.text }}>
                  {DIFFICULTY_LABELS[diff]}题数
                </span>
                <input
                  id={inputId}
                  type="number"
                  min={0}
                  max={params.section === 'lessonPractice' ? 15 : 25}
                  value={cfg.distribution[diff]}
                  onChange={(e) => updateDistribution(params.section, diff, e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 8px',
                    borderRadius: 6,
                    border: '1px solid #cbd5e1',
                    fontSize: 15,
                    fontWeight: 700,
                    background: '#ffffff',
                    color: '#0f172a',
                  }}
                />
              </label>
            );
          })}

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 4,
              padding: '10px 12px',
              borderRadius: 10,
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
            }}
          >
            <span style={{ fontSize: 12.5, fontWeight: 600, color: '#475569' }}>目标总题数</span>
            <strong style={{ fontSize: 22, color: '#0f5c53' }}>{total} 题</strong>
          </div>
        </div>

        {total > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div
              style={{
                display: 'flex',
                height: 10,
                borderRadius: 999,
                overflow: 'hidden',
                background: '#e2e8f0',
              }}
              aria-hidden="true"
            >
              {DIFFICULTY_ORDER.map((diff) => {
                const pct = (cfg.distribution[diff] / total) * 100;
                if (pct <= 0) return null;
                return (
                  <div
                    key={diff}
                    style={{
                      width: `${pct}%`,
                      background: DIFF_COLORS[diff].bar,
                    }}
                  />
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 14, fontSize: 12, color: '#475569' }}>
              {DIFFICULTY_ORDER.map((diff) => {
                const count = cfg.distribution[diff];
                const pct = Math.round((count / total) * 100);
                return (
                  <span key={diff}>
                    {DIFFICULTY_LABELS[diff]}：{count} 题（{pct}%）
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className={styles.container} aria-label="知识点精讲与后测出题配置">
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>题库总题数</span>
          <strong className={styles.statValue}>{bankStats.total} 题</strong>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>简单题</span>
          <strong className={styles.statValue} style={{ color: '#047857' }}>
            {bankStats.overall.BASIC} 题
          </strong>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>中等题</span>
          <strong className={styles.statValue} style={{ color: '#b45309' }}>
            {bankStats.overall.INTERMEDIATE} 题
          </strong>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>困难题</span>
          <strong className={styles.statValue} style={{ color: '#b91c1c' }}>
            {bankStats.overall.ADVANCED} 题
          </strong>
        </div>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {renderSectionCard({
          section: 'lessonPractice',
          title: '📖 知识点精讲 · 随堂巩固自测配题',
          subtitle: '控制学生在 K1—K7 每个知识点精讲页面底部看到的随堂自测题数与难度分布。',
          defaultHint:
            '当前为系统默认模式：每个知识点展示该知识点下的全部有效习题。勾选上方开关或点击快捷方案即可自定义。',
          bankHint: `已启用自定义配题（单知识点最少可用：简单 ${bankStats.perKpMin.BASIC} / 中等 ${bankStats.perKpMin.INTERMEDIATE} / 困难 ${bankStats.perKpMin.ADVANCED} 题；若某难度不足将自动从同知识点相邻难度补齐）。`,
          presets: LESSON_PRESETS,
        })}

        {renderSectionCard({
          section: 'postTest',
          title: '📝 学后测试（后测）配题',
          subtitle:
            '控制学生完成前测与学习后进入 /post-test 时生成的变式后测总题数及简单/中等/困难分布。',
          defaultHint:
            '当前为系统默认模式：根据前测错题 1:1 定向匹配同考点变式新题（前测全对时每知识点抽 1 题），且严格 0 重复。',
          bankHint: `已启用自定义后测配题（全库共 ${bankStats.total} 题；系统将严格排除前测原题，按目标难度槽位优先从前测错题对应知识点抽题）。`,
          presets: POST_TEST_PRESETS,
        })}

        {formError && (
          <p role="alert" style={{ margin: 0, color: '#dc2626', fontSize: 13.5, fontWeight: 600 }}>
            {formError}
          </p>
        )}

        {statusMessage && (
          <p className={styles.statusText} role="status">
            {statusMessage}
          </p>
        )}

        <div className={styles.actionRow}>
          <button type="submit" className={styles.primaryBtn}>
            保存出题配置并同步学生端
          </button>
          <button type="button" className={styles.secondaryBtn} onClick={handleReset}>
            恢复系统默认出题策略
          </button>
        </div>
      </form>
    </section>
  );
}
