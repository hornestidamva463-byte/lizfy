import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { BilibiliVideoPlayer } from '../../components/multimodal/BilibiliVideoPlayer';
import { MicroscopicAnimationPlayer } from '../../components/multimodal/MicroscopicAnimationPlayer';
import { MiniGamePlayer } from '../../components/multimodal/MiniGamePlayer';
import placeholderStyles from '../../components/placeholder/PlaceholderPage.module.css';
import { lessonGuides } from '../../content/courses/ionic-reaction/v1/lesson-guides';
import { courseRepository } from '../../domain/content/repository';
import { buildQuizSession } from '../../domain/learning/engine';
import { getMultimodalPackForTopic, type MiniGameId } from '../../domain/learning/recommendations';
import type { QuizSessionRecord } from '../../domain/learning/types';
import { useLearningState } from '../../domain/learning/useLearningState';
import { CLASSROOM_TAB_EVENT } from '../../domain/tracking/useSilentTimeTracker';
import styles from '../../styles/learning.module.css';
import mmStyles from '../../styles/multimodal.module.css';
import navStyles from './TopicPage.module.css';

type ClassroomTab = 'knowledge' | 'animation' | 'game' | 'resources';

function resolveTabFromHash(hash: string): ClassroomTab {
  switch (hash) {
    case '#animation':
      return 'animation';
    case '#mini-game':
      return 'game';
    case '#resources':
      return 'resources';
    default:
      return 'knowledge';
  }
}

export function TopicPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const rawTopicId = topicId ?? '';
  const knowledgePoint = rawTopicId ? courseRepository.getKnowledgePoint(rawTopicId) : undefined;
  const displayTopicId = rawTopicId || '未指定';

  const { state, markTopicCompleted, markResourceCompleted, recordQuizSession } =
    useLearningState();
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [practiceSession, setPracticeSession] = useState<QuizSessionRecord | null>(null);
  const [activeTab, setActiveTab] = useState<ClassroomTab>(() => resolveTabFromHash(location.hash));
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  useEffect(() => {
    setAnswers({});
    setPracticeSession(null);
    setPlayingVideoId(null);
    setActiveTab(resolveTabFromHash(location.hash));
  }, [rawTopicId, location.hash]);

  useEffect(() => {
    if (!rawTopicId || typeof window === 'undefined') return;
    window.dispatchEvent(
      new CustomEvent(CLASSROOM_TAB_EVENT, {
        detail: { topicId: rawTopicId, tab: activeTab },
      }),
    );
  }, [rawTopicId, activeTab]);

  const orderedTopics = useMemo(() => courseRepository.getOrderedKnowledgePoints(), []);
  const multimodalPack = useMemo(
    () => (knowledgePoint ? getMultimodalPackForTopic(knowledgePoint.id, courseRepository) : null),
    [knowledgePoint],
  );

  const handleGoBack = () => {
    const historyIdx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof historyIdx === 'number' && historyIdx > 0) {
      navigate(-1);
    } else {
      navigate('/path');
    }
  };

  const handleSwitchTab = (tab: ClassroomTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      try {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        // jsdom does not implement smooth scrollTo
      }
    }
  };

  if (!knowledgePoint) {
    return (
      <article className={placeholderStyles.page} aria-labelledby="page-title">
        <div className={navStyles.topRow}>
          <button type="button" className={navStyles.backBtn} onClick={handleGoBack}>
            ← 返回
          </button>
        </div>
        <header className={placeholderStyles.header}>
          <p className={placeholderStyles.eyebrow}>课程数据 · 安全错误状态</p>
          <h2 id="page-title" className={placeholderStyles.title}>
            知识课堂
          </h2>
          <p className={placeholderStyles.summary}>
            未找到与当前主题标识匹配的知识点，无法加载课程内容。
          </p>
        </header>

        <div className={placeholderStyles.notice} role="note">
          <p className={placeholderStyles.noticeTitle}>未找到对应知识点</p>
          <p className={placeholderStyles.noticeText}>
            当前主题标识为「{displayTopicId}」无效，未匹配 K1—K6
            中的任何知识点；页面不会自动回退到其他知识点。
          </p>
        </div>

        <section aria-labelledby="error-next-title">
          <h3 id="error-next-title" className={placeholderStyles.sectionTitle}>
            可选操作
          </h3>
          <ul className={placeholderStyles.plannedList}>
            <li>请通过学习路径选择有效的 K1—K6 知识点。</li>
            <li>无效主题标识不会显示其他知识点的内容或学习目标。</li>
          </ul>
        </section>

        <nav className={placeholderStyles.related} aria-label="相关页面">
          <h3 className={placeholderStyles.relatedTitle}>相关页面</h3>
          <ul className={placeholderStyles.relatedList}>
            <li>
              <Link to="/path" className={placeholderStyles.relatedLink}>
                学习路径
              </Link>
            </li>
            <li>
              <Link to="/" className={placeholderStyles.relatedLink}>
                返回首页
              </Link>
            </li>
          </ul>
        </nav>
      </article>
    );
  }

  const guide = lessonGuides[knowledgePoint.id];
  const topicQuestions = courseRepository.listQuestionsByKnowledgePoint(knowledgePoint.id);
  const relatedReactions = courseRepository
    .listReactionCases()
    .filter((rc) => rc.knowledgePointIds.includes(knowledgePoint.id));
  const prevTopic = courseRepository.getKnowledgePointByOrder(knowledgePoint.order - 1);
  const nextTopic = courseRepository.getKnowledgePointByOrder(knowledgePoint.order + 1);
  const isCompleted = state.completedTopicIds.includes(knowledgePoint.id);
  const completedRes = state.completedResourceIds ?? [];

  const animDone = multimodalPack?.animation
    ? completedRes.includes(multimodalPack.animation.id)
    : false;
  const gameDone = multimodalPack?.game ? completedRes.includes(multimodalPack.game.id) : false;
  const videoDone = multimodalPack
    ? multimodalPack.videos.some((v) => completedRes.includes(v.id))
    : false;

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

  const handleSubmitPractice = async () => {
    if (topicQuestions.length === 0) return;
    const session = buildQuizSession({
      kind: 'PRACTICE',
      targetKnowledgePointIds: [knowledgePoint.id],
      questions: topicQuestions,
      answers,
      startedAt: new Date().toISOString(),
    });
    await recordQuizSession(session);
    await markTopicCompleted(knowledgePoint.id);
    setPracticeSession(session);
  };

  const tabs: readonly {
    id: ClassroomTab;
    label: string;
    done: boolean;
  }[] = [
    { id: 'knowledge', label: '📖 知识点精讲', done: isCompleted },
    { id: 'animation', label: '🎬 微观动画', done: animDone },
    { id: 'game', label: '🎮 互动小游戏', done: gameDone },
    { id: 'resources', label: '🎥 视频与实验室', done: videoDone },
  ];

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <nav className={navStyles.classroomNav} aria-label="知识课堂顶部导航">
        <div className={navStyles.topRow}>
          <div className={navStyles.leftGroup}>
            <button type="button" className={navStyles.backBtn} onClick={handleGoBack}>
              ← 返回
            </button>
            <span className={navStyles.crumbTitle}>
              第 {knowledgePoint.order} 节 · {knowledgePoint.id} {knowledgePoint.title}
            </span>
          </div>

          <div className={navStyles.lessonSwitcher} aria-label="快速切换知识点">
            {orderedTopics.map((kp) => {
              const isCurrent = kp.id === knowledgePoint.id;
              const kpDone = state.completedTopicIds.includes(kp.id);
              return (
                <Link
                  key={kp.id}
                  to={`/learn/${kp.id.toLowerCase()}`}
                  className={`${navStyles.lessonPill} ${
                    isCurrent ? navStyles.lessonPillActive : kpDone ? navStyles.lessonPillDone : ''
                  }`}
                  aria-current={isCurrent ? 'page' : undefined}
                >
                  {kp.id}
                  {kpDone && !isCurrent ? ' ✓' : ''}
                </Link>
              );
            })}
          </div>
        </div>

        <div className={navStyles.tabRow} role="tablist" aria-label="知识课堂模块导航">
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`classroom-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`classroom-panel-${tab.id}`}
                className={`${navStyles.tabBtn} ${selected ? navStyles.tabBtnActive : ''}`}
                onClick={() => handleSwitchTab(tab.id)}
              >
                <span>{tab.label}</span>
                {tab.done && (
                  <span className={navStyles.doneDot} aria-label="已完成">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <header className={styles.header}>
        <div className={styles.badgeRow}>
          <span className={styles.badge}>
            第 {knowledgePoint.order} 节 · {knowledgePoint.id}
          </span>
          {isCompleted && (
            <span className={`${styles.badge} ${styles.badgeSuccess}`}>本节已学习</span>
          )}
        </div>
        <h2 id="page-title" className={styles.title}>
          知识课堂
        </h2>
        <p className={styles.lead}>
          <strong>
            {knowledgePoint.id} {knowledgePoint.title}
          </strong>
          ：{knowledgePoint.summary}
        </p>
      </header>

      {activeTab === 'knowledge' && (
        <div
          id="classroom-panel-knowledge"
          role="tabpanel"
          aria-labelledby="classroom-tab-knowledge"
          className={styles.page}
        >
          <section className={styles.card} aria-labelledby="objectives-title">
            <h3 id="objectives-title" className={styles.cardTitle}>
              学习目标
            </h3>
            <ul className={styles.list}>
              {knowledgePoint.objectives.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          </section>

          {guide && (
            <>
              <section className={styles.card} aria-labelledby="concepts-title">
                <h3 id="concepts-title" className={styles.cardTitle}>
                  核心概念精讲
                </h3>
                <ul className={styles.list}>
                  {guide.coreConcepts.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className={styles.explanationBox}>
                  <strong>微观视角解释：</strong>
                  {guide.microscopicInsight}
                </div>
                <p className={styles.cardText}>
                  <strong>一句话口诀：</strong>
                  {guide.quickFormula}
                </p>
              </section>

              <section className={styles.card} aria-labelledby="traps-title">
                <h3 id="traps-title" className={styles.cardTitle}>
                  高频易错点辨析
                </h3>
                <div className={styles.gridTwo}>
                  {guide.commonTraps.map((item) => (
                    <div key={item.trap} className={styles.cardSoft}>
                      <p className={styles.cardText}>
                        <strong>常见误区：</strong>
                        {item.trap}
                      </p>
                      <p className={styles.cardText}>
                        <strong>正确理解：</strong>
                        {item.correction}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {relatedReactions.length > 0 && (
            <section className={styles.card} aria-labelledby="reactions-title">
              <h3 id="reactions-title" className={styles.cardTitle}>
                典型离子反应结构化对照（共 {relatedReactions.length} 例）
              </h3>
              {relatedReactions.map((rc) => (
                <div key={rc.id} className={styles.cardSoft}>
                  <h4 className={styles.cardTitle}>{rc.title}</h4>
                  <p className={styles.cardText}>
                    <strong>宏观现象：</strong>
                    {rc.macroscopicPhenomenon}
                  </p>
                  <div className={styles.equationGrid}>
                    <span className={styles.equationLabel}>化学方程式</span>
                    <span className={styles.equationFormula}>{rc.chemicalEquation}</span>
                    <span className={styles.equationLabel}>完整离子方程式</span>
                    <span className={styles.equationFormula}>{rc.completeIonicEquation}</span>
                    <span className={styles.equationLabel}>净离子方程式</span>
                    <span className={styles.equationFormula}>{rc.netIonicEquation}</span>
                    <span className={styles.equationLabel}>旁观离子</span>
                    <span className={styles.equationFormula}>
                      {rc.spectatorIons
                        .map((ion) => `${ion.reactantSideCoefficient} ${ion.formula}`)
                        .join('，')}
                    </span>
                  </div>
                  <p className={styles.cardText}>
                    <strong>微观实质：</strong>
                    {rc.microscopicExplanation}
                  </p>
                </div>
              ))}
            </section>
          )}

          {topicQuestions.length > 0 && (
            <section className={styles.card} aria-labelledby="practice-title">
              <h3 id="practice-title" className={styles.cardTitle}>
                随堂巩固自测（{topicQuestions.length} 题）
              </h3>
              {practiceSession && (
                <div className={styles.cardSoft} role="status">
                  <p className={styles.cardText}>
                    本节自测结果：答对{' '}
                    <strong>
                      {practiceSession.correctCount} / {practiceSession.totalQuestions}
                    </strong>{' '}
                    题（得分 {practiceSession.earnedScore} / {practiceSession.maxScore}
                    ），学习记录已自动保存。
                  </p>
                </div>
              )}

              {topicQuestions.map((question, idx) => {
                const isMulti = question.type === 'MULTIPLE_CHOICE';
                const currentVal = answers[question.id];
                const attempt = practiceSession?.attempts.find((a) => a.questionId === question.id);
                return (
                  <div key={question.id} className={styles.questionCard}>
                    <div className={styles.badgeRow}>
                      <span className={styles.badge}>
                        第 {idx + 1} 题 · {isMulti ? '多选' : '单选'}
                      </span>
                      {attempt && (
                        <span
                          className={`${styles.badge} ${
                            attempt.isCorrect ? styles.badgeSuccess : styles.badgeWarn
                          }`}
                        >
                          {attempt.isCorrect ? '回答正确' : '需要回顾'}
                        </span>
                      )}
                    </div>
                    <p className={styles.cardText}>
                      <strong>{question.stem}</strong>
                    </p>
                    <div className={styles.optionList}>
                      {question.options?.map((opt) => {
                        const checked = isMulti
                          ? Array.isArray(currentVal) && currentVal.includes(opt.id)
                          : currentVal === opt.id;
                        return (
                          <label
                            key={opt.id}
                            className={`${styles.optionLabel} ${checked ? styles.optionSelected : ''}`}
                          >
                            <input
                              type={isMulti ? 'checkbox' : 'radio'}
                              name={`practice-${question.id}`}
                              value={opt.id}
                              checked={checked}
                              onChange={() =>
                                isMulti
                                  ? toggleMulti(question.id, opt.id)
                                  : selectSingle(question.id, opt.id)
                              }
                            />
                            <span>
                              <strong>{opt.id}.</strong> {opt.text}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {attempt && (
                      <div
                        className={`${styles.explanationBox} ${
                          attempt.isCorrect ? '' : styles.explanationWrong
                        }`}
                      >
                        <strong>
                          参考答案：
                          {Array.isArray(question.correctAnswer)
                            ? question.correctAnswer.join('、')
                            : question.correctAnswer}
                        </strong>
                        <br />
                        {question.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className={styles.actions}>
                <button type="button" className={styles.primaryBtn} onClick={handleSubmitPractice}>
                  提交随堂自测并查看解析
                </button>
                {!isCompleted && (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => void markTopicCompleted(knowledgePoint.id)}
                  >
                    标记本节已学习
                  </button>
                )}
              </div>
            </section>
          )}

          <div className={navStyles.panelHint}>
            <span>学完本节概念后，可以切换到「微观动画」观察离子真实变化过程。</span>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => handleSwitchTab('animation')}
            >
              前往观看本节微观动画 →
            </button>
          </div>
        </div>
      )}

      {activeTab === 'animation' && (
        <div
          id="classroom-panel-animation"
          role="tabpanel"
          aria-labelledby="classroom-tab-animation"
          className={styles.page}
        >
          <div id="animation">
            <MicroscopicAnimationPlayer
              topicId={knowledgePoint.id}
              completed={animDone}
              onMarkCompleted={(resId) => void markResourceCompleted(resId)}
            />
          </div>
          <div className={navStyles.panelHint}>
            <span>看完微观动画后，立刻用本节专属互动小游戏检验手感！</span>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => handleSwitchTab('game')}
            >
              进入本节互动小游戏 →
            </button>
          </div>
        </div>
      )}

      {activeTab === 'game' && (
        <div
          id="classroom-panel-game"
          role="tabpanel"
          aria-labelledby="classroom-tab-game"
          className={styles.page}
        >
          {multimodalPack?.game && (
            <div id="mini-game">
              <MiniGamePlayer
                gameId={multimodalPack.game.id as MiniGameId}
                completed={gameDone}
                onMarkCompleted={(resId) => void markResourceCompleted(resId)}
              />
            </div>
          )}
          <div className={navStyles.panelHint}>
            <span>通关互动小游戏后，还可以观看名师视频精讲或进入虚拟实验室动手探究。</span>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => handleSwitchTab('resources')}
            >
              查看配套视频与实验室 →
            </button>
          </div>
        </div>
      )}

      {activeTab === 'resources' && (
        <div
          id="classroom-panel-resources"
          role="tabpanel"
          aria-labelledby="classroom-tab-resources"
          className={styles.page}
        >
          {multimodalPack && (
            <section className={styles.card} aria-labelledby="ext-resources-title">
              <h3 id="ext-resources-title" className={styles.cardTitle}>
                配套视频精讲与虚拟实验室
              </h3>
              <p className={styles.cardText}>
                已为{' '}
                <strong>
                  {knowledgePoint.id} {knowledgePoint.title}
                </strong>{' '}
                精选 <strong>{multimodalPack.videos.length} 组</strong>{' '}
                哔哩哔哩名师教学视频，点击「站内播放视频」即可直接在本页面观看（无需离开当前课堂）。
              </p>
              {(() => {
                const activeVideo = multimodalPack.videos.find((v) => v.id === playingVideoId);
                return activeVideo ? (
                  <BilibiliVideoPlayer
                    video={activeVideo}
                    onClose={() => setPlayingVideoId(null)}
                  />
                ) : null;
              })()}
              <div className={mmStyles.packGrid}>
                {multimodalPack.videos.map((vid) => {
                  const watched = completedRes.includes(vid.id);
                  const isPlaying = playingVideoId === vid.id;
                  return (
                    <div key={vid.id} className={mmStyles.packItem}>
                      <div>
                        <div className={styles.badgeRow} style={{ marginBottom: '6px' }}>
                          <span className={styles.badge}>📺 哔哩哔哩 Bilibili</span>
                          {isPlaying && (
                            <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                              ▶ 正在播放
                            </span>
                          )}
                          {!isPlaying && watched && (
                            <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                              ✓ 已观看
                            </span>
                          )}
                        </div>
                        <h4 className={mmStyles.packTitle}>{vid.title}</h4>
                        <p className={mmStyles.packDesc}>{vid.notes ?? vid.attribution}</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <button
                          type="button"
                          className={mmStyles.packBtnPrimary}
                          onClick={() => {
                            setPlayingVideoId(vid.id);
                            void markResourceCompleted(vid.id);
                          }}
                        >
                          {isPlaying ? '正在站内播放' : '▶ 站内播放视频'}
                        </button>
                        <a
                          href={vid.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={mmStyles.packLink}
                          onClick={() => void markResourceCompleted(vid.id)}
                        >
                          B 站原页观看 ↗
                        </a>
                      </div>
                    </div>
                  );
                })}

                <div className={mmStyles.packItem}>
                  <div>
                    <div className={styles.badgeRow} style={{ marginBottom: '6px' }}>
                      <span className={styles.badge}>🧪 LIZFY 交互实验室</span>
                    </div>
                    <h4 className={mmStyles.packTitle}>配套虚拟实验：{multimodalPack.labLabel}</h4>
                    <p className={mmStyles.packDesc}>
                      结合本节视频与微观动画结论，前往虚拟实验室亲手切换溶液、观察现象与离子方程式变化。
                    </p>
                  </div>
                  <Link to={multimodalPack.labRoute} className={mmStyles.packBtnPrimary}>
                    进入{multimodalPack.labLabel}
                  </Link>
                </div>
              </div>
            </section>
          )}
        </div>
      )}

      <nav className={styles.actions} aria-label="章节导航">
        {prevTopic && (
          <Link to={`/learn/${prevTopic.id.toLowerCase()}`} className={styles.secondaryBtn}>
            上一节：{prevTopic.id} {prevTopic.title}
          </Link>
        )}
        <Link to="/path" className={styles.secondaryBtn}>
          返回学习路径
        </Link>
        {nextTopic ? (
          <Link to={`/learn/${nextTopic.id.toLowerCase()}`} className={styles.primaryBtn}>
            下一节：{nextTopic.id} {nextTopic.title}
          </Link>
        ) : (
          <Link to="/assessment/final" className={styles.primaryBtn}>
            学完 K6，进入章节综合测试
          </Link>
        )}
      </nav>
    </article>
  );
}
