import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChemText } from '../../components/ui/ChemText';
import { QuestionImages } from '../../components/ui/QuestionImages';
import { QuestionTable } from '../../components/ui/QuestionTable';
import {
  hasQuestionImages,
  hasQuestionTable,
  matchesQuestionSearch,
} from '../../domain/content/questionSearch';
import {
  getEffectiveQuestions,
  useCustomQuestionOverlay,
} from '../../domain/content/customQuestions';
import { courseRepository } from '../../domain/content/repository';
import type { DeepReadonly, Difficulty, Question } from '../../domain/content/types';
import { buildQuizSession, isAnswerCorrect } from '../../domain/learning/engine';
import type { QuizSessionRecord } from '../../domain/learning/types';
import { useLearningState } from '../../domain/learning/useLearningState';
import styles from '../../styles/learning.module.css';
import { EquationBuilderPage } from '../equation-builder/EquationBuilderPage';
import practiceStyles from './PracticePage.module.css';

type PracticeTab = 'bank' | 'wrong' | 'builder';
type DifficultyFilter = 'ALL' | Difficulty;
type MediaFilter = 'ALL' | 'WITH_IMAGES' | 'WITH_TABLE';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  BASIC: '简单',
  INTERMEDIATE: '中等',
  ADVANCED: '困难',
};

export function PracticePage() {
  const knowledgePoints = courseRepository.getOrderedKnowledgePoints();
  const questionOverlay = useCustomQuestionOverlay();
  const allQuestions = useMemo(
    () => getEffectiveQuestions(courseRepository.listQuestions(), questionOverlay),
    [questionOverlay],
  );
  const { state, recordQuizSession } = useLearningState();

  const [activeTab, setActiveTab] = useState<PracticeTab>('bank');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('ALL');
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [startedAt, setStartedAt] = useState<string>(() => new Date().toISOString());
  const [latestSession, setLatestSession] = useState<QuizSessionRecord | null>(null);

  const wrongQuestions = useMemo(
    () => allQuestions.filter((q) => state.wrongQuestionIds.includes(q.id)),
    [allQuestions, state.wrongQuestionIds],
  );

  const filteredBankQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (selectedTopicId !== 'ALL' && q.knowledgePointId !== selectedTopicId) {
        return false;
      }
      if (difficultyFilter !== 'ALL' && q.difficulty !== difficultyFilter) {
        return false;
      }
      if (mediaFilter === 'WITH_IMAGES' && !hasQuestionImages(q)) {
        return false;
      }
      if (mediaFilter === 'WITH_TABLE' && !hasQuestionTable(q)) {
        return false;
      }
      if (!matchesQuestionSearch(q, searchQuery)) {
        return false;
      }
      return true;
    });
  }, [allQuestions, selectedTopicId, difficultyFilter, mediaFilter, searchQuery]);

  const activeQuestions: readonly DeepReadonly<Question>[] =
    activeTab === 'wrong' ? wrongQuestions : filteredBankQuestions;

  const answeredCount = useMemo(
    () =>
      activeQuestions.filter((q) => {
        const val = answers[q.id];
        return Array.isArray(val) ? val.length > 0 : Boolean(val);
      }).length,
    [activeQuestions, answers],
  );

  const resetProgress = () => {
    setAnswers({});
    setCheckedIds({});
    setLatestSession(null);
    setStartedAt(new Date().toISOString());
  };

  const handleTabChange = (nextTab: PracticeTab) => {
    setActiveTab(nextTab);
    setLatestSession(null);
    setStartedAt(new Date().toISOString());
  };

  const selectSingle = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const toggleMulti = (questionId: string, optionId: string) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[questionId]) ? prev[questionId] : [];
      const next = current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId];
      return { ...prev, [questionId]: next };
    });
  };

  const handleCheckSingle = (questionId: string) => {
    setCheckedIds((prev) => ({ ...prev, [questionId]: true }));
  };

  const handleSubmitGroup = async () => {
    if (activeQuestions.length === 0) return;
    const session = buildQuizSession({
      kind: activeTab === 'wrong' ? 'RETEST' : 'PRACTICE',
      targetKnowledgePointIds: [...new Set(activeQuestions.map((q) => q.knowledgePointId))],
      questions: activeQuestions,
      answers,
      startedAt,
    });
    await recordQuizSession(session);
    const allChecked: Record<string, boolean> = {};
    for (const q of activeQuestions) {
      allChecked[q.id] = true;
    }
    setCheckedIds((prev) => ({ ...prev, ...allChecked }));
    setLatestSession(session);
  };

  const getCorrectLabel = (q: DeepReadonly<Question>) =>
    Array.isArray(q.correctAnswer) ? q.correctAnswer.join('、') : q.correctAnswer;

  const renderQuestionList = (questions: readonly DeepReadonly<Question>[], submitText: string) => (
    <>
      {latestSession && (
        <section className={styles.cardSoft} aria-labelledby="practice-result-title">
          <h3 id="practice-result-title" className={styles.cardTitle}>
            本次练习结果：答对 {latestSession.correctCount} / {latestSession.totalQuestions}{' '}
            题（得分 {latestSession.earnedScore} / {latestSession.maxScore}）
          </h3>
          <p className={styles.cardText}>
            已自动同步至本地学习报告与错题本；下方每道题均已展开答案解析，可结合知识点课堂查漏补缺。
          </p>
          <div className={styles.actions}>
            <Link to="/report" className={styles.primaryBtn}>
              查看学习报告
            </Link>
            <button type="button" className={styles.secondaryBtn} onClick={resetProgress}>
              清空作答重新练习
            </button>
          </div>
        </section>
      )}

      {questions.map((question, index) => {
        const isMulti = question.type === 'MULTIPLE_CHOICE';
        const currentVal = answers[question.id];
        const hasAnswered = Array.isArray(currentVal) ? currentVal.length > 0 : Boolean(currentVal);
        const isChecked = Boolean(checkedIds[question.id]);
        const correct = isChecked
          ? isAnswerCorrect(question, currentVal ?? (isMulti ? [] : ''))
          : false;
        const kp = knowledgePoints.find((k) => k.id === question.knowledgePointId);

        return (
          <section key={question.id} className={styles.card} aria-label={`第 ${index + 1} 题`}>
            <div className={practiceStyles.questionHeader}>
              <div className={styles.badgeRow}>
                <span className={styles.badge}>
                  {question.knowledgePointId} {kp ? kp.title : ''}
                </span>
                <span className={styles.badge}>{question.id}</span>
                <span className={styles.badge}>{DIFFICULTY_LABELS[question.difficulty]}</span>
                <span className={styles.badge}>{isMulti ? '多选题' : '单选题'}</span>
              </div>
              <Link
                to={`/learn/${question.knowledgePointId.toLowerCase()}`}
                className={styles.secondaryBtn}
              >
                去 {question.knowledgePointId} 课堂复习
              </Link>
            </div>

            <p className={styles.questionStem}>
              {index + 1}. <ChemText text={question.stem} />
            </p>
            <QuestionImages images={question.images} />
            <QuestionTable table={question.table} />

            <div
              className={
                question.optionLayout === 'GRID_2' ? styles.optionListGrid2 : styles.optionList
              }
            >
              {question.options.map((opt) => {
                const checked = isMulti
                  ? Array.isArray(currentVal) && currentVal.includes(opt.id)
                  : currentVal === opt.id;
                return (
                  <label key={opt.id} className={styles.optionItem}>
                    <input
                      type={isMulti ? 'checkbox' : 'radio'}
                      name={`practice-${question.id}`}
                      checked={checked}
                      onChange={() =>
                        isMulti
                          ? toggleMulti(question.id, opt.id)
                          : selectSingle(question.id, opt.id)
                      }
                    />
                    <span>
                      <strong>{opt.id}.</strong> <ChemText text={opt.text} />
                    </span>
                  </label>
                );
              })}
            </div>

            <div className={practiceStyles.questionFooter}>
              <button
                type="button"
                className={styles.secondaryBtn}
                disabled={!hasAnswered}
                onClick={() => handleCheckSingle(question.id)}
              >
                {isChecked ? '已核对本题' : '核对本题'}
              </button>
              {!hasAnswered && (
                <span className={styles.cardText}>选择答案后可即时核对，或全部答完统一提交。</span>
              )}
            </div>

            {isChecked && (
              <div
                className={
                  correct ? practiceStyles.resultBannerCorrect : practiceStyles.resultBannerWrong
                }
                role="status"
              >
                <p className={practiceStyles.resultTitle}>
                  {correct
                    ? `✓ 回答正确（正确答案：${getCorrectLabel(question)}）`
                    : `✗ 回答有误（正确答案：${getCorrectLabel(question)}）`}
                </p>
                <p className={practiceStyles.resultExplain}>
                  <strong>解析：</strong>
                  <ChemText text={question.explanation} />
                </p>
              </div>
            )}
          </section>
        );
      })}

      <section className={styles.card}>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={() => void handleSubmitGroup()}
          >
            {submitText}（已作答 {answeredCount} / {questions.length} 题）
          </button>
          <button type="button" className={styles.secondaryBtn} onClick={resetProgress}>
            重置当前作答
          </button>
          <Link to="/assessment/final" className={styles.secondaryBtn}>
            前往章节综合测试
          </Link>
        </div>
      </section>
    </>
  );

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>全章题库训练 · 覆盖 K1—K7 全部知识点</p>
        <h2 id="page-title" className={styles.title}>
          题目练习
        </h2>
        <p className={styles.lead}>
          覆盖《离子反应》K1—K7
          全章精选习题，支持按知识点与难度专项刷题、错题本定向巩固，以及离子方程式四步构建实操训练。
        </p>
      </header>

      <div className={practiceStyles.modeTabs} role="tablist" aria-label="题目练习模式">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'bank'}
          className={`${practiceStyles.modeTab} ${
            activeTab === 'bank' ? practiceStyles.modeTabActive : ''
          }`}
          onClick={() => handleTabChange('bank')}
        >
          📝 全章题库练习（K1—K7 · {allQuestions.length} 题）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'wrong'}
          className={`${practiceStyles.modeTab} ${
            activeTab === 'wrong' ? practiceStyles.modeTabActive : ''
          }`}
          onClick={() => handleTabChange('wrong')}
        >
          🎯 错题本巩固（{wrongQuestions.length} 题）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'builder'}
          className={`${practiceStyles.modeTab} ${
            activeTab === 'builder' ? practiceStyles.modeTabActive : ''
          }`}
          onClick={() => handleTabChange('builder')}
        >
          ⚗️ 离子方程式构建器（四步实操）
        </button>
      </div>

      {activeTab === 'bank' && (
        <>
          <section className={styles.card} aria-labelledby="practice-filter-title">
            <h3 id="practice-filter-title" className={styles.cardTitle}>
              题库搜索与按知识点与难度筛选练习范围
            </h3>
            <div className={practiceStyles.filterGroup}>
              <div className={practiceStyles.searchRow}>
                <input
                  type="search"
                  className={practiceStyles.searchInput}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setLatestSession(null);
                  }}
                  placeholder="搜索题号、题干、选项、表格内容或解析（如 Q-IMP-51、水合氯离子、表格）..."
                  aria-label="搜索题库题目"
                />
                {searchQuery.trim() && (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      setSearchQuery('');
                      setLatestSession(null);
                    }}
                  >
                    清空搜索
                  </button>
                )}
                <span className={practiceStyles.searchMeta}>
                  当前匹配 {filteredBankQuestions.length} / {allQuestions.length} 题
                </span>
              </div>
              <div className={practiceStyles.filterRow} role="group" aria-label="知识点筛选">
                <span className={practiceStyles.filterLabel}>知识点：</span>
                <button
                  type="button"
                  className={`${styles.chip} ${selectedTopicId === 'ALL' ? styles.chipActive : ''}`}
                  aria-pressed={selectedTopicId === 'ALL'}
                  onClick={() => {
                    setSelectedTopicId('ALL');
                    setLatestSession(null);
                  }}
                >
                  全部 K1—K7（{allQuestions.length}）
                </button>
                {knowledgePoints.map((kp) => {
                  const count = allQuestions.filter((q) => q.knowledgePointId === kp.id).length;
                  const active = selectedTopicId === kp.id;
                  return (
                    <button
                      key={kp.id}
                      type="button"
                      className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedTopicId(kp.id);
                        setLatestSession(null);
                      }}
                    >
                      {kp.id} {kp.title}（{count}）
                    </button>
                  );
                })}
              </div>

              <div className={practiceStyles.filterRow} role="group" aria-label="难度筛选">
                <span className={practiceStyles.filterLabel}>难度：</span>
                {(
                  [
                    { id: 'ALL', label: '全部难度' },
                    { id: 'BASIC', label: '简单' },
                    { id: 'INTERMEDIATE', label: '中等' },
                    { id: 'ADVANCED', label: '困难' },
                  ] as const
                ).map((item) => {
                  const active = difficultyFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                      aria-pressed={active}
                      onClick={() => {
                        setDifficultyFilter(item.id);
                        setLatestSession(null);
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <span className={practiceStyles.filterLabel} style={{ marginLeft: 8 }}>
                  形式：
                </span>
                {(
                  [
                    { id: 'ALL', label: '全部题型' },
                    { id: 'WITH_IMAGES', label: '🖼️ 带图题' },
                    { id: 'WITH_TABLE', label: '📊 表格题' },
                  ] as const
                ).map((item) => {
                  const active = mediaFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                      aria-pressed={active}
                      onClick={() => {
                        setMediaFilter(item.id);
                        setLatestSession(null);
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {filteredBankQuestions.length > 0 ? (
            renderQuestionList(filteredBankQuestions, '提交本组练习并记入学习档案')
          ) : (
            <section className={styles.card}>
              <div className={practiceStyles.emptyBox}>
                <p className={styles.cardText}>
                  当前筛选条件下暂无匹配习题，请放宽难度或知识点筛选。
                </p>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => {
                      setSelectedTopicId('ALL');
                      setDifficultyFilter('ALL');
                      setMediaFilter('ALL');
                      setSearchQuery('');
                    }}
                  >
                    显示全部 K1—K7 习题
                  </button>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {activeTab === 'wrong' &&
        (wrongQuestions.length > 0 ? (
          renderQuestionList(wrongQuestions, '提交错题复测并更新错题本')
        ) : (
          <section className={styles.card}>
            <div className={practiceStyles.emptyBox}>
              <h3 className={styles.cardTitle}>当前错题本暂无待巩固错题</h3>
              <p className={styles.cardText}>
                在「全章题库练习」或「知识诊断」中做错的题目会自动收录到这里，方便你随时定向复测。
              </p>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => handleTabChange('bank')}
                >
                  去刷 K1—K7 全章题库
                </button>
                <Link to="/diagnostic" className={styles.secondaryBtn}>
                  去做知识诊断
                </Link>
              </div>
            </div>
          </section>
        ))}

      {activeTab === 'builder' && (
        <div className={practiceStyles.embeddedWrap}>
          <EquationBuilderPage embedded />
        </div>
      )}
    </article>
  );
}
