import { useMemo, useState, type FormEvent } from 'react';
import { ChemText } from '../../components/ui/ChemText';
import { QuestionImages } from '../../components/ui/QuestionImages';
import { QuestionTable } from '../../components/ui/QuestionTable';
import {
  countQuestionImages,
  hasQuestionTable,
  matchesQuestionSearch,
} from '../../domain/content/questionSearch';
import {
  deleteOrHideQuestion,
  getEffectiveQuestions,
  getQuestionSourceLabel,
  resetAllCustomQuestions,
  restoreBuiltinQuestion,
  upsertCustomQuestion,
  useCustomQuestionOverlay,
} from '../../domain/content/customQuestions';
import { courseRepository } from '../../domain/content/repository';
import type {
  DeepReadonly,
  Difficulty,
  Question,
  QuestionImage,
  QuestionOptionLayout,
  QuestionTable as QuestionTableData,
  QuestionType,
} from '../../domain/content/types';
import styles from './QuestionBankManager.module.css';

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  BASIC: '简单',
  INTERMEDIATE: '中等',
  ADVANCED: '困难',
};

const DIFFICULTY_BADGE_STYLE: Record<
  Difficulty,
  { background: string; color: string; border: string }
> = {
  BASIC: { background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' },
  INTERMEDIATE: { background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' },
  ADVANCED: { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' },
};

const SOURCE_LABEL = {
  BUILTIN: '内置核心',
  IMPORTED: '专项题库导入',
  EDITED: '已修改内置题',
  CUSTOM: '教师新增',
} as const;

const DEFAULT_MISCONCEPTION_BY_KP: Record<string, string[]> = {
  K1: ['D1-CONDUCTIVITY', 'D2-ELECTROLYTE'],
  K2: ['D3-DISSOCIATION', 'D4-IONIZATION-EQUATION'],
  K3: ['D5-REACTION-ESSENCE'],
  K4: ['D6-REACTION-CONDITION'],
  K5: ['D6-REACTION-CONDITION'],
  K6: ['D7-SPLITTING-RULE', 'D8-SPECTATOR-ION'],
  K7: ['D10-EQUATION-MEANING'],
};

interface DraftForm {
  id: string;
  isEditingBuiltin: boolean;
  knowledgePointId: string;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE';
  difficulty: Difficulty;
  stem: string;
  optA: string;
  optB: string;
  optC: string;
  optD: string;
  correctAnswer: string;
  explanation: string;
  images?: readonly DeepReadonly<QuestionImage>[];
  table?: DeepReadonly<QuestionTableData>;
  optionLayout?: QuestionOptionLayout;
}

function createEmptyDraft(defaultKp = 'K1'): DraftForm {
  return {
    id: `Q-CUSTOM-${Date.now().toString(36).toUpperCase().slice(-5)}`,
    isEditingBuiltin: false,
    knowledgePointId: defaultKp,
    type: 'SINGLE_CHOICE',
    difficulty: 'INTERMEDIATE',
    stem: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctAnswer: 'A',
    explanation: '',
  };
}

export function QuestionBankManager() {
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
  const baseQuestions = courseRepository.listQuestions();
  const baseIds = useMemo(() => new Set(baseQuestions.map((q) => q.id)), [baseQuestions]);
  const overlay = useCustomQuestionOverlay();

  const [kpFilter, setKpFilter] = useState<string>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('ALL');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showHidden, setShowHidden] = useState(true);
  const [draft, setDraft] = useState<DraftForm | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const effectiveActive = useMemo(
    () => getEffectiveQuestions(baseQuestions, overlay),
    [baseQuestions, overlay],
  );

  // 管理视图可包含已隐藏的内置题，方便教师随时恢复
  const allManagedQuestions = useMemo(() => {
    const activeMap = new Map(effectiveActive.map((q) => [q.id, q]));
    const hiddenList = baseQuestions.filter(
      (q) => overlay.hiddenIds.includes(q.id) && !activeMap.has(q.id),
    );
    return [...effectiveActive, ...hiddenList];
  }, [effectiveActive, baseQuestions, overlay.hiddenIds]);

  const stats = useMemo(() => {
    let importedCount = 0;
    let customCount = 0;
    let editedCount = 0;
    const byKp: Record<string, number> = {};
    const byDifficulty: Record<Difficulty, number> = { BASIC: 0, INTERMEDIATE: 0, ADVANCED: 0 };
    for (const kp of knowledgePoints) byKp[kp.id] = 0;

    for (const q of effectiveActive) {
      byKp[q.knowledgePointId] = (byKp[q.knowledgePointId] ?? 0) + 1;
      byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] ?? 0) + 1;
      const src = getQuestionSourceLabel(q.id, baseIds, overlay);
      if (src === 'IMPORTED') importedCount += 1;
      else if (src === 'CUSTOM') customCount += 1;
      else if (src === 'EDITED') editedCount += 1;
    }

    return {
      activeTotal: effectiveActive.length,
      importedCount,
      customCount,
      editedCount,
      hiddenCount: overlay.hiddenIds.length,
      byKp,
      byDifficulty,
    };
  }, [effectiveActive, knowledgePoints, baseIds, overlay]);

  const filteredQuestions = useMemo(() => {
    return allManagedQuestions.filter((item) => {
      const isHidden = overlay.hiddenIds.includes(item.id);
      if (!showHidden && isHidden) return false;
      if (kpFilter !== 'ALL' && item.knowledgePointId !== kpFilter) return false;
      if (difficultyFilter !== 'ALL' && item.difficulty !== difficultyFilter) return false;
      const src = getQuestionSourceLabel(item.id, baseIds, overlay);
      if (sourceFilter !== 'ALL' && src !== sourceFilter) return false;
      if (!matchesQuestionSearch(item, searchQuery)) return false;
      return true;
    });
  }, [
    allManagedQuestions,
    overlay,
    showHidden,
    kpFilter,
    difficultyFilter,
    sourceFilter,
    searchQuery,
    baseIds,
  ]);

  const startCreate = () => {
    setDraft(createEmptyDraft(kpFilter === 'ALL' ? 'K1' : kpFilter));
    setFormError(null);
  };

  const startEdit = (q: (typeof allManagedQuestions)[number]) => {
    const optMap = new Map(q.options.map((o) => [o.id, o.text]));
    setDraft({
      id: q.id,
      isEditingBuiltin: baseIds.has(q.id),
      knowledgePointId: q.knowledgePointId,
      type: q.type === 'MULTIPLE_CHOICE' ? 'MULTIPLE_CHOICE' : 'SINGLE_CHOICE',
      difficulty: q.difficulty,
      stem: q.stem,
      optA: optMap.get('A') ?? '',
      optB: optMap.get('B') ?? '',
      optC: optMap.get('C') ?? '',
      optD: optMap.get('D') ?? '',
      correctAnswer:
        typeof q.correctAnswer === 'string' ? q.correctAnswer : q.correctAnswer.join(','),
      explanation: q.explanation,
      images: q.images,
      table: q.table,
      optionLayout: q.optionLayout,
    });
    setFormError(null);
  };

  const handleSaveDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft) return;

    const cleanId = draft.id.trim();
    const cleanStem = draft.stem.trim();
    const cleanExplain = draft.explanation.trim();
    const options = [
      { id: 'A', text: draft.optA.trim() },
      { id: 'B', text: draft.optB.trim() },
      { id: 'C', text: draft.optC.trim() },
      { id: 'D', text: draft.optD.trim() },
    ];

    if (!cleanId || !/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(cleanId)) {
      setFormError('题目编号仅支持字母、数字、点、下划线或连字符。');
      return;
    }
    if (!cleanStem) {
      setFormError('请填写题干内容。');
      return;
    }
    if (options.some((o) => !o.text)) {
      setFormError('请完整填写 A、B、C、D 四个选项内容。');
      return;
    }
    if (!cleanExplain) {
      setFormError('请填写题目解析。');
      return;
    }

    const answerTokens = draft.correctAnswer
      .toUpperCase()
      .split(/[,，、\s]+/)
      .filter((t) => ['A', 'B', 'C', 'D'].includes(t));

    if (answerTokens.length === 0) {
      setFormError('请填写有效的正确答案（A / B / C / D，多选用逗号分隔）。');
      return;
    }

    const correctAnswer: string | string[] =
      draft.type === 'MULTIPLE_CHOICE' ? [...new Set(answerTokens)].sort() : answerTokens[0];

    const question: Question = {
      id: cleanId,
      courseId: 'ionic-reaction',
      knowledgePointId: draft.knowledgePointId,
      type: draft.type as QuestionType,
      difficulty: draft.difficulty,
      stem: cleanStem,
      ...(draft.images && draft.images.length > 0
        ? { images: draft.images.map((im) => ({ ...im })) }
        : {}),
      ...(draft.table
        ? {
            table: {
              headers: [...draft.table.headers],
              rows: draft.table.rows.map((r) => [...r]),
              ...(draft.table.caption ? { caption: draft.table.caption } : {}),
              ...(draft.table.trailingPrompt ? { trailingPrompt: draft.table.trailingPrompt } : {}),
            },
          }
        : {}),
      ...(draft.optionLayout ? { optionLayout: draft.optionLayout } : {}),
      options,
      correctAnswer,
      explanation: cleanExplain,
      misconceptionIds: DEFAULT_MISCONCEPTION_BY_KP[draft.knowledgePointId] ?? [],
      scoringRule: {
        mode: 'EXACT',
        maxScore: draft.type === 'MULTIPLE_CHOICE' ? 2 : 1,
      },
      contentStatus: 'APPROVED',
      contentLayer: 'TEXTBOOK_CORE',
      sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
    };

    upsertCustomQuestion(question);
    setDraft(null);
    setFormError(null);
    setStatusMessage(
      draft.isEditingBuiltin
        ? `已保存对「${cleanId}」的修改，学生端已同步生效。`
        : `已新增题目「${cleanId}」至 ${draft.knowledgePointId}，学生端已同步生效。`,
    );
  };

  const handleExportJson = () => {
    const json = JSON.stringify(effectiveActive, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lixilab-question-bank-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage(`已导出当前生效的 ${effectiveActive.length} 道题目（JSON）。`);
  };

  const handleResetAll = () => {
    resetAllCustomQuestions();
    setConfirmReset(false);
    setDraft(null);
    setStatusMessage('已恢复全部默认内置与期末导入题库，清空所有教师自定义修改。');
  };

  return (
    <section className={styles.container} aria-label="题库管理">
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>当前生效总题数</span>
          <strong className={styles.statValue}>{stats.activeTotal} 题</strong>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>专项导入题</span>
          <strong className={styles.statValue}>{stats.importedCount} 题</strong>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>教师新增 / 修改</span>
          <strong className={styles.statValue}>
            {stats.customCount} / {stats.editedCount}
          </strong>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>已停用（可恢复）</span>
          <strong className={styles.statValue}>{stats.hiddenCount} 题</strong>
        </div>
      </div>

      <div className={styles.kpBar} role="group" aria-label="按知识点分类筛选">
        <button
          type="button"
          className={kpFilter === 'ALL' ? styles.kpChipActive : styles.kpChip}
          onClick={() => setKpFilter('ALL')}
        >
          全部（{stats.activeTotal}）
        </button>
        {knowledgePoints.map((kp) => (
          <button
            key={kp.id}
            type="button"
            className={kpFilter === kp.id ? styles.kpChipActive : styles.kpChip}
            onClick={() => setKpFilter(kp.id)}
          >
            {kp.id}（{stats.byKp[kp.id] ?? 0}）
          </button>
        ))}
      </div>

      <div className={styles.kpBar} role="group" aria-label="按难度分类筛选">
        <button
          type="button"
          className={difficultyFilter === 'ALL' ? styles.kpChipActive : styles.kpChip}
          onClick={() => setDifficultyFilter('ALL')}
        >
          全部难度（{stats.activeTotal}）
        </button>
        {(['BASIC', 'INTERMEDIATE', 'ADVANCED'] as const).map((diff) => (
          <button
            key={diff}
            type="button"
            className={difficultyFilter === diff ? styles.kpChipActive : styles.kpChip}
            onClick={() => setDifficultyFilter(diff)}
          >
            {DIFFICULTY_LABEL[diff]}（{stats.byDifficulty[diff]}）
          </button>
        ))}
      </div>

      <div className={styles.toolbar}>
        <div className={styles.filterGroup}>
          <input
            type="search"
            className={styles.searchInput}
            placeholder="搜索题号、题干、选项、表格或解析（如 Q-IMP-51、水合氯离子、表格）..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="搜索题库"
          />
          {searchQuery.trim() && (
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => setSearchQuery('')}
            >
              清空搜索
            </button>
          )}
          <select
            className={styles.select}
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            aria-label="按难度筛选"
          >
            <option value="ALL">全部难度</option>
            <option value="BASIC">简单</option>
            <option value="INTERMEDIATE">中等</option>
            <option value="ADVANCED">困难</option>
          </select>
          <select
            className={styles.select}
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            aria-label="按来源筛选"
          >
            <option value="ALL">全部来源</option>
            <option value="BUILTIN">内置核心</option>
            <option value="IMPORTED">专项题库导入</option>
            <option value="EDITED">已修改内置题</option>
            <option value="CUSTOM">教师新增</option>
          </select>
          <label className={styles.fieldLabel} style={{ display: 'inline-flex', gap: 4 }}>
            <input
              type="checkbox"
              checked={showHidden}
              onChange={(e) => setShowHidden(e.target.checked)}
            />
            显示已停用
          </label>
        </div>

        <div className={styles.actionRow}>
          <button type="button" className={styles.primaryBtn} onClick={startCreate}>
            + 新增题目
          </button>
          <button type="button" className={styles.secondaryBtn} onClick={handleExportJson}>
            导出题库 JSON
          </button>
          {confirmReset ? (
            <>
              <button type="button" className={styles.dangerBtn} onClick={handleResetAll}>
                确认恢复默认题库
              </button>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setConfirmReset(false)}
              >
                取消
              </button>
            </>
          ) : (
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => setConfirmReset(true)}
            >
              恢复默认内置题库
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <p className={styles.statusText} role="status">
          {statusMessage}
        </p>
      )}

      {draft && (
        <form className={styles.editorCard} onSubmit={handleSaveDraft}>
          <h3 style={{ margin: 0, fontSize: 16 }}>
            {draft.isEditingBuiltin ? `编辑题目：${draft.id}` : '新增题目'}
          </h3>
          <div className={styles.editorGrid}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>题目编号</span>
              <input
                className={styles.searchInput}
                style={{ minWidth: 0 }}
                value={draft.id}
                disabled={draft.isEditingBuiltin}
                onChange={(e) => setDraft({ ...draft, id: e.target.value })}
              />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>所属知识点</span>
              <select
                className={styles.select}
                value={draft.knowledgePointId}
                onChange={(e) => setDraft({ ...draft, knowledgePointId: e.target.value })}
              >
                {knowledgePoints.map((kp) => (
                  <option key={kp.id} value={kp.id}>
                    {kp.id} {kp.title}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>题型</span>
              <select
                className={styles.select}
                value={draft.type}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    type: e.target.value as 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE',
                  })
                }
              >
                <option value="SINGLE_CHOICE">单选题</option>
                <option value="MULTIPLE_CHOICE">多选题</option>
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>难度</span>
              <select
                className={styles.select}
                value={draft.difficulty}
                onChange={(e) => setDraft({ ...draft, difficulty: e.target.value as Difficulty })}
              >
                <option value="BASIC">简单</option>
                <option value="INTERMEDIATE">中等</option>
                <option value="ADVANCED">困难</option>
              </select>
            </label>
          </div>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>
              题干（支持自动上下标，如 Na2CO3、SO4^2-、Ba2+、CO2↑、BaSO4↓）
            </span>
            <textarea
              className={styles.textarea}
              value={draft.stem}
              onChange={(e) => setDraft({ ...draft, stem: e.target.value })}
              placeholder="请输入题干..."
            />
          </label>
          {draft.stem.trim() && (
            <div className={styles.previewBox}>
              预览：
              <ChemText text={draft.stem} />
            </div>
          )}

          <div className={styles.field}>
            <span className={styles.fieldLabel}>选项内容</span>
            <div className={styles.optionRow}>
              <span className={styles.optionKey}>A</span>
              <input
                className={styles.searchInput}
                value={draft.optA}
                onChange={(e) => setDraft({ ...draft, optA: e.target.value })}
              />
            </div>
            <div className={styles.optionRow}>
              <span className={styles.optionKey}>B</span>
              <input
                className={styles.searchInput}
                value={draft.optB}
                onChange={(e) => setDraft({ ...draft, optB: e.target.value })}
              />
            </div>
            <div className={styles.optionRow}>
              <span className={styles.optionKey}>C</span>
              <input
                className={styles.searchInput}
                value={draft.optC}
                onChange={(e) => setDraft({ ...draft, optC: e.target.value })}
              />
            </div>
            <div className={styles.optionRow}>
              <span className={styles.optionKey}>D</span>
              <input
                className={styles.searchInput}
                value={draft.optD}
                onChange={(e) => setDraft({ ...draft, optD: e.target.value })}
              />
            </div>
          </div>

          <div className={styles.editorGrid}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>
                正确答案（单选填 A/B/C/D，多选用逗号分隔如 A,C）
              </span>
              <input
                className={styles.searchInput}
                style={{ minWidth: 0 }}
                value={draft.correctAnswer}
                onChange={(e) => setDraft({ ...draft, correctAnswer: e.target.value })}
              />
            </label>
          </div>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>详细解析</span>
            <textarea
              className={styles.textarea}
              value={draft.explanation}
              onChange={(e) => setDraft({ ...draft, explanation: e.target.value })}
              placeholder="请输入答案解析..."
            />
          </label>

          {formError && (
            <p className={styles.errorText} role="alert">
              {formError}
            </p>
          )}

          <div className={styles.actionRow}>
            <button type="submit" className={styles.primaryBtn}>
              保存题目并同步至学生端
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => {
                setDraft(null);
                setFormError(null);
              }}
            >
              取消
            </button>
          </div>
        </form>
      )}

      <div className={styles.list}>
        <p className={styles.statLabel} style={{ margin: 0 }}>
          当前筛选共 {filteredQuestions.length} 道题
        </p>
        {filteredQuestions.map((q) => {
          const isBuiltin = baseIds.has(q.id);
          const isHidden = overlay.hiddenIds.includes(q.id);
          const source = getQuestionSourceLabel(q.id, baseIds, overlay);
          const correctSet = new Set(
            Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer],
          );

          return (
            <article key={q.id} className={`${styles.qCard} ${isHidden ? styles.qCardHidden : ''}`}>
              <div className={styles.qHeader}>
                <div className={styles.badgeRow}>
                  <span className={styles.badge}>{q.knowledgePointId}</span>
                  <span className={`${styles.badge} ${styles.badgeMuted}`}>{q.id}</span>
                  <span className={`${styles.badge} ${styles.badgeMuted}`}>
                    {q.type === 'MULTIPLE_CHOICE' ? '多选' : '单选'}
                  </span>
                  <span className={styles.badge} style={DIFFICULTY_BADGE_STYLE[q.difficulty]}>
                    {DIFFICULTY_LABEL[q.difficulty]}
                  </span>
                  <span
                    className={`${styles.badge} ${
                      source === 'IMPORTED'
                        ? styles.badgeImported
                        : source === 'CUSTOM' || source === 'EDITED'
                          ? styles.badgeCustom
                          : styles.badgeMuted
                    }`}
                  >
                    {SOURCE_LABEL[source]}
                  </span>
                  {countQuestionImages(q) > 0 && (
                    <span
                      className={styles.badge}
                      style={{
                        background: '#eff6ff',
                        color: '#1d4ed8',
                        border: '1px solid #bfdbfe',
                      }}
                    >
                      🖼️ 带图（{countQuestionImages(q)}）
                    </span>
                  )}
                  {hasQuestionTable(q) && (
                    <span
                      className={styles.badge}
                      style={{
                        background: '#f5f3ff',
                        color: '#6d28d9',
                        border: '1px solid #ddd6fe',
                      }}
                    >
                      📊 含表格
                    </span>
                  )}
                  {isHidden && (
                    <span className={`${styles.badge} ${styles.badgeWarn}`}>已停用</span>
                  )}
                </div>

                <div className={styles.actionRow}>
                  {!isHidden && (
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => startEdit(q)}
                    >
                      编辑
                    </button>
                  )}
                  {isHidden ? (
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={() => {
                        restoreBuiltinQuestion(q.id);
                        setStatusMessage(`已恢复题目「${q.id}」。`);
                      }}
                    >
                      恢复启用
                    </button>
                  ) : (
                    <>
                      {source === 'EDITED' && (
                        <button
                          type="button"
                          className={styles.secondaryBtn}
                          onClick={() => {
                            restoreBuiltinQuestion(q.id);
                            setStatusMessage(`已将「${q.id}」还原为默认内容。`);
                          }}
                        >
                          还原默认
                        </button>
                      )}
                      <button
                        type="button"
                        className={styles.dangerBtn}
                        onClick={() => {
                          deleteOrHideQuestion(q.id, isBuiltin);
                          setStatusMessage(
                            isBuiltin
                              ? `已停用内置题「${q.id}」（可随时点击恢复启用）。`
                              : `已删除自定义题目「${q.id}」。`,
                          );
                        }}
                      >
                        {isBuiltin ? '停用' : '删除'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <p className={styles.qStem}>
                <ChemText text={q.stem} />
              </p>
              <QuestionImages images={q.images} compact />
              <QuestionTable table={q.table} compact />

              <div className={q.optionLayout === 'GRID_2' ? styles.qOptionsGrid2 : styles.qOptions}>
                {q.options.map((opt) => (
                  <div
                    key={opt.id}
                    className={correctSet.has(opt.id) ? styles.qOptCorrect : undefined}
                  >
                    <strong>{opt.id}.</strong> <ChemText text={opt.text} />
                    {correctSet.has(opt.id) ? ' ✓' : ''}
                  </div>
                ))}
              </div>

              <p className={styles.qExplain}>
                <strong>解析：</strong>
                <ChemText text={q.explanation} />
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
