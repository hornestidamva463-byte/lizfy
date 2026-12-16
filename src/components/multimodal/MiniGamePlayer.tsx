import { useState } from 'react';
import type { MiniGameId } from '../../domain/learning/recommendations';
import styles from '../../styles/multimodal.module.css';

interface ClassifyRound {
  readonly id: string;
  readonly substance: string;
  readonly hint: string;
  readonly answer: 'ELECTROLYTE' | 'NON_ELECTROLYTE' | 'NEITHER';
  readonly explanation: string;
}

const CLASSIFY_ROUNDS: readonly ClassifyRound[] = [
  {
    id: 'C1',
    substance: 'NaCl 固体',
    hint: '离子化合物，溶于水或熔融状态下能电离出 Na⁺ 和 Cl⁻',
    answer: 'ELECTROLYTE',
    explanation:
      'NaCl 固体虽然本身不导电，但它属于化合物，溶于水或熔融时能自身电离，因此是电解质。',
  },
  {
    id: 'C2',
    substance: '金属铜（Cu）',
    hint: '常见导电金属导线材料',
    answer: 'NEITHER',
    explanation:
      '铜是单质，不是化合物；电解质和非电解质的前提必须是化合物，因此铜既不是电解质也不是非电解质。',
  },
  {
    id: 'C3',
    substance: '蔗糖（C₁₂H₂₂O₁₁）',
    hint: '常见有机化合物，易溶于水',
    answer: 'NON_ELECTROLYTE',
    explanation: '蔗糖是化合物，在水溶液和熔融状态下均以分子形式存在，不能电离，属于非电解质。',
  },
  {
    id: 'C4',
    substance: 'CO₂ 气体',
    hint: '溶于水后溶液能导电',
    answer: 'NON_ELECTROLYTE',
    explanation:
      'CO₂ 溶于水导电是因为与水反应生成了 H₂CO₃，并非 CO₂ 自身电离，因此 CO₂ 属于非电解质。',
  },
  {
    id: 'C5',
    substance: '稀盐酸（HCl 溶液）',
    hint: 'HCl 气体溶于水形成的液体',
    answer: 'NEITHER',
    explanation:
      '稀盐酸是混合物，不是纯净的化合物，因此既不是电解质也不是非电解质（HCl 才是电解质）。',
  },
  {
    id: 'C6',
    substance: 'BaSO₄ 固体',
    hint: '难溶于水的白色沉淀',
    answer: 'ELECTROLYTE',
    explanation:
      'BaSO₄ 虽难溶于水，但熔融状态下能完全电离，且溶于水的极少部分也完全电离，属于电解质。',
  },
];

interface SpectatorRound {
  readonly id: string;
  readonly reactionTitle: string;
  readonly ions: readonly string[];
  readonly spectatorIons: readonly string[];
  readonly netEquation: string;
  readonly explanation: string;
}

const SPECTATOR_ROUNDS: readonly SpectatorRound[] = [
  {
    id: 'S1',
    reactionTitle: 'NaOH 溶液 + HCl 溶液',
    ions: ['Na⁺', 'OH⁻', 'H⁺', 'Cl⁻'],
    spectatorIons: ['Na⁺', 'Cl⁻'],
    netEquation: 'H⁺ + OH⁻ === H₂O',
    explanation: 'H⁺ 与 OH⁻ 结合生成水，Na⁺ 和 Cl⁻ 反应前后均自由游动，是旁观离子。',
  },
  {
    id: 'S2',
    reactionTitle: 'BaCl₂ 溶液 + Na₂SO₄ 溶液',
    ions: ['Ba²⁺', 'Cl⁻', 'Na⁺', 'SO₄²⁻'],
    spectatorIons: ['Cl⁻', 'Na⁺'],
    netEquation: 'Ba²⁺ + SO₄²⁻ === BaSO₄↓',
    explanation: 'Ba²⁺ 与 SO₄²⁻ 结合成白色沉淀，Na⁺ 和 Cl⁻ 未参与反应，应删去。',
  },
  {
    id: 'S3',
    reactionTitle: 'AgNO₃ 溶液 + KCl 溶液',
    ions: ['Ag⁺', 'NO₃⁻', 'K⁺', 'Cl⁻'],
    spectatorIons: ['NO₃⁻', 'K⁺'],
    netEquation: 'Ag⁺ + Cl⁻ === AgCl↓',
    explanation: 'Ag⁺ 与 Cl⁻ 生成 AgCl 白色沉淀，K⁺ 和 NO₃⁻ 是旁观离子。',
  },
  {
    id: 'S4',
    reactionTitle: 'Na₂CO₃ 溶液 + 稀盐酸（过量）',
    ions: ['Na⁺', 'CO₃²⁻', 'H⁺', 'Cl⁻'],
    spectatorIons: ['Na⁺', 'Cl⁻'],
    netEquation: 'CO₃²⁻ + 2H⁺ === H₂O + CO₂↑',
    explanation: 'CO₃²⁻ 与 H⁺ 反应放出 CO₂ 气体并生成水，Na⁺ 和 Cl⁻ 是旁观离子。',
  },
];

interface CoexistRound {
  readonly id: string;
  readonly condition: string;
  readonly ionPool: readonly string[];
  readonly minePair: readonly [string, string];
  readonly explanation: string;
}

const COEXIST_ROUNDS: readonly CoexistRound[] = [
  {
    id: 'M1',
    condition: '中性澄清溶液',
    ionPool: ['Na⁺', 'Ba²⁺', 'NO₃⁻', 'SO₄²⁻', 'K⁺'],
    minePair: ['Ba²⁺', 'SO₄²⁻'],
    explanation: 'Ba²⁺ 与 SO₄²⁻ 会迅速结合生成难溶的 BaSO₄ 白色沉淀，不能大量共存。',
  },
  {
    id: 'M2',
    condition: '强酸性溶液（含大量 H⁺）',
    ionPool: ['H⁺', 'K⁺', 'Cl⁻', 'CO₃²⁻', 'Na⁺'],
    minePair: ['H⁺', 'CO₃²⁻'],
    explanation: '强酸性溶液中 H⁺ 与 CO₃²⁻ 会反应生成 H₂O 和 CO₂↑ 气体，不能大量共存。',
  },
  {
    id: 'M3',
    condition: '强碱性溶液（含大量 OH⁻）',
    ionPool: ['OH⁻', 'Na⁺', 'Cu²⁺', 'NO₃⁻', 'K⁺'],
    minePair: ['OH⁻', 'Cu²⁺'],
    explanation: 'OH⁻ 与 Cu²⁺ 结合生成蓝色 Cu(OH)₂ 沉淀，不能大量共存。',
  },
  {
    id: 'M4',
    condition: '中性澄清溶液',
    ionPool: ['Ag⁺', 'Na⁺', 'NO₃⁻', 'Cl⁻', 'K⁺'],
    minePair: ['Ag⁺', 'Cl⁻'],
    explanation: 'Ag⁺ 与 Cl⁻ 会结合生成不溶于酸的 AgCl 白色沉淀，不能大量共存。',
  },
];

export interface MiniGamePlayerProps {
  readonly gameId: MiniGameId;
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

export function MiniGamePlayer({
  gameId,
  completed = false,
  onMarkCompleted,
}: MiniGamePlayerProps) {
  if (gameId === 'RES-GAME-SPECTATOR') {
    return <SpectatorSniperGame completed={completed} onMarkCompleted={onMarkCompleted} />;
  }
  if (gameId === 'RES-GAME-COEXIST') {
    return <CoexistMinesweeperGame completed={completed} onMarkCompleted={onMarkCompleted} />;
  }
  return <ElectrolyteClassifyGame completed={completed} onMarkCompleted={onMarkCompleted} />;
}

function ElectrolyteClassifyGame({
  completed,
  onMarkCompleted,
}: {
  readonly completed: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);

  const current = CLASSIFY_ROUNDS[roundIdx];

  const handlePick = (choice: ClassifyRound['answer']) => {
    if (feedback || finished) return;
    const isOk = choice === current.answer;
    if (isOk) {
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
    } else {
      setCombo(0);
    }
    setFeedback({
      ok: isOk,
      text: `${isOk ? '判断正确！' : '落入易错陷阱：'}${current.explanation}`,
    });
  };

  const handleNext = () => {
    setFeedback(null);
    if (roundIdx + 1 >= CLASSIFY_ROUNDS.length) {
      setFinished(true);
      onMarkCompleted?.('RES-GAME-CLASSIFY');
    } else {
      setRoundIdx((i) => i + 1);
    }
  };

  const handleRestart = () => {
    setRoundIdx(0);
    setScore(0);
    setCombo(0);
    setFeedback(null);
    setFinished(false);
  };

  return (
    <section className={styles.gameCard} aria-label="电解质分类快闪赛小游戏">
      <div className={styles.gameHeader}>
        <div>
          <h3 className={styles.packTitle}>互动小游戏 · 电解质分类快闪赛</h3>
          <p className={styles.gameSubtext}>快速辨别电解质、非电解质以及“单质/混合物”高频陷阱。</p>
        </div>
        <div className={styles.gameStats}>
          <span className={styles.statPill}>
            关卡 {Math.min(roundIdx + 1, CLASSIFY_ROUNDS.length)} / {CLASSIFY_ROUNDS.length}
          </span>
          <span className={`${styles.statPill} ${styles.statPillAccent}`}>
            答对 {score} 题 · 连击 {combo}
          </span>
          {completed && <span className={styles.statPill}>已通关</span>}
        </div>
      </div>

      {finished ? (
        <div className={styles.feedbackOk} role="status">
          <strong>挑战完成！</strong>你答对了 {score} / {CLASSIFY_ROUNDS.length} 题。
          <div style={{ marginTop: 10 }}>
            <button type="button" className={styles.packBtnPrimary} onClick={handleRestart}>
              再玩一轮巩固手感
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.gamePromptBox}>
            <p className={styles.gameSubject}>{current.substance}</p>
            <p className={styles.gameSubtext}>提示：{current.hint}</p>
          </div>

          <div className={styles.choiceGrid}>
            <button
              type="button"
              className={styles.choiceBtn}
              disabled={Boolean(feedback)}
              onClick={() => handlePick('ELECTROLYTE')}
            >
              电解质
            </button>
            <button
              type="button"
              className={styles.choiceBtn}
              disabled={Boolean(feedback)}
              onClick={() => handlePick('NON_ELECTROLYTE')}
            >
              非电解质
            </button>
            <button
              type="button"
              className={styles.choiceBtn}
              disabled={Boolean(feedback)}
              onClick={() => handlePick('NEITHER')}
            >
              两者都不是（单质/混合物）
            </button>
          </div>

          {feedback && (
            <div className={feedback.ok ? styles.feedbackOk : styles.feedbackWarn} role="status">
              <p style={{ margin: '0 0 8px' }}>{feedback.text}</p>
              <button type="button" className={styles.packBtnPrimary} onClick={handleNext}>
                {roundIdx + 1 >= CLASSIFY_ROUNDS.length ? '查看本轮结算' : '下一题'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function SpectatorSniperGame({
  completed,
  onMarkCompleted,
}: {
  readonly completed: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [wrongIon, setWrongIon] = useState<string | null>(null);
  const [clearedCount, setClearedCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = SPECTATOR_ROUNDS[roundIdx];
  const roundDone = current.spectatorIons.every((ion) => eliminated.includes(ion));

  const handleClickIon = (ion: string) => {
    if (roundDone || finished || eliminated.includes(ion)) return;
    if (current.spectatorIons.includes(ion)) {
      const next = [...eliminated, ion];
      setEliminated(next);
      setWrongIon(null);
      if (current.spectatorIons.every((s) => next.includes(s))) {
        setClearedCount((c) => c + 1);
      }
    } else {
      setWrongIon(ion);
    }
  };

  const handleNext = () => {
    setEliminated([]);
    setWrongIon(null);
    if (roundIdx + 1 >= SPECTATOR_ROUNDS.length) {
      setFinished(true);
      onMarkCompleted?.('RES-GAME-SPECTATOR');
    } else {
      setRoundIdx((i) => i + 1);
    }
  };

  const handleRestart = () => {
    setRoundIdx(0);
    setEliminated([]);
    setWrongIon(null);
    setClearedCount(0);
    setFinished(false);
  };

  return (
    <section className={styles.gameCard} aria-label="旁观离子狙击手小游戏">
      <div className={styles.gameHeader}>
        <div>
          <h3 className={styles.packTitle}>互动小游戏 · 旁观离子狙击手</h3>
          <p className={styles.gameSubtext}>
            点击并划去不参与反应的“旁观离子”，保留真正反应的离子以揭示净离子方程式。
          </p>
        </div>
        <div className={styles.gameStats}>
          <span className={styles.statPill}>
            反应 {Math.min(roundIdx + 1, SPECTATOR_ROUNDS.length)} / {SPECTATOR_ROUNDS.length}
          </span>
          <span className={`${styles.statPill} ${styles.statPillAccent}`}>
            已解出 {clearedCount} 例
          </span>
          {completed && <span className={styles.statPill}>已通关</span>}
        </div>
      </div>

      {finished ? (
        <div className={styles.feedbackOk} role="status">
          <strong>全部反应通关！</strong>你已准确识别全部 {SPECTATOR_ROUNDS.length} 组旁观离子。
          <div style={{ marginTop: 10 }}>
            <button type="button" className={styles.packBtnPrimary} onClick={handleRestart}>
              重新挑战
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.gamePromptBox}>
            <p className={styles.gameSubject}>{current.reactionTitle}</p>
            <p className={styles.gameSubtext}>
              请点击下方的旁观离子（本轮需找出 {current.spectatorIons.length} 个）：
            </p>
          </div>

          <div className={styles.choiceGrid}>
            {current.ions.map((ion) => {
              const isElim = eliminated.includes(ion);
              const isWrong = wrongIon === ion;
              return (
                <button
                  key={ion}
                  type="button"
                  className={`${styles.choiceBtn} ${isElim ? styles.choiceBtnEliminated : ''} ${
                    isWrong ? styles.choiceBtnDanger : ''
                  }`}
                  onClick={() => handleClickIon(ion)}
                >
                  {ion}
                </button>
              );
            })}
          </div>

          {wrongIon && !roundDone && (
            <div className={styles.feedbackWarn} role="status">
              <strong>{wrongIon}</strong> 是真正参与反应的离子，不能删去！请重新寻找旁观离子。
            </div>
          )}

          {roundDone && (
            <div className={styles.feedbackOk} role="status">
              <p style={{ margin: '0 0 6px' }}>
                <strong>狙击成功！净离子方程式：{current.netEquation}</strong>
              </p>
              <p style={{ margin: '0 0 8px' }}>{current.explanation}</p>
              <button type="button" className={styles.packBtnPrimary} onClick={handleNext}>
                {roundIdx + 1 >= SPECTATOR_ROUNDS.length ? '完成全部关卡' : '下一组反应'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function CoexistMinesweeperGame({
  completed,
  onMarkCompleted,
}: {
  readonly completed: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [cleared, setCleared] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = COEXIST_ROUNDS[roundIdx];

  const handleToggleIon = (ion: string) => {
    if (feedback?.ok || finished) return;
    setFeedback(null);
    const next = selected.includes(ion)
      ? selected.filter((item) => item !== ion)
      : [...selected, ion].slice(0, 2);
    setSelected(next);

    if (next.length === 2) {
      const matched = current.minePair.includes(next[0]) && current.minePair.includes(next[1]);
      if (matched) {
        setCleared((c) => c + 1);
        setFeedback({
          ok: true,
          text: `排雷成功！${current.explanation}`,
        });
      } else {
        setFeedback({
          ok: false,
          text: `${next[0]} 与 ${next[1]} 可以和平共存，不是冲突组合，请重新选择 2 个不能共存的离子。`,
        });
        setSelected([]);
      }
    }
  };

  const handleNext = () => {
    setSelected([]);
    setFeedback(null);
    if (roundIdx + 1 >= COEXIST_ROUNDS.length) {
      setFinished(true);
      onMarkCompleted?.('RES-GAME-COEXIST');
    } else {
      setRoundIdx((i) => i + 1);
    }
  };

  const handleRestart = () => {
    setRoundIdx(0);
    setSelected([]);
    setFeedback(null);
    setCleared(0);
    setFinished(false);
  };

  return (
    <section className={styles.gameCard} aria-label="离子共存排雷大挑战小游戏">
      <div className={styles.gameHeader}>
        <div>
          <h3 className={styles.packTitle}>互动小游戏 · 离子共存排雷大挑战</h3>
          <p className={styles.gameSubtext}>
            在给定溶液条件中，选出 2 个会发生反应、无法大量共存的“雷区离子对”。
          </p>
        </div>
        <div className={styles.gameStats}>
          <span className={styles.statPill}>
            场景 {Math.min(roundIdx + 1, COEXIST_ROUNDS.length)} / {COEXIST_ROUNDS.length}
          </span>
          <span className={`${styles.statPill} ${styles.statPillAccent}`}>
            成功排雷 {cleared} 处
          </span>
          {completed && <span className={styles.statPill}>已通关</span>}
        </div>
      </div>

      {finished ? (
        <div className={styles.feedbackOk} role="status">
          <strong>全部排雷完成！</strong>你已掌握沉淀、酸碱与气体三大共存冲突判定。
          <div style={{ marginTop: 10 }}>
            <button type="button" className={styles.packBtnPrimary} onClick={handleRestart}>
              再练一轮
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.gamePromptBox}>
            <p className={styles.gameSubject}>溶液条件：{current.condition}</p>
            <p className={styles.gameSubtext}>
              请依次点击 2 个不能大量共存的离子（已选 {selected.length} / 2）：
            </p>
          </div>

          <div className={styles.choiceGrid}>
            {current.ionPool.map((ion) => {
              const isSel = selected.includes(ion);
              return (
                <button
                  key={ion}
                  type="button"
                  className={`${styles.choiceBtn} ${isSel ? styles.choiceBtnSelected : ''}`}
                  onClick={() => handleToggleIon(ion)}
                >
                  {ion}
                </button>
              );
            })}
          </div>

          {feedback && (
            <div className={feedback.ok ? styles.feedbackOk : styles.feedbackWarn} role="status">
              <p style={{ margin: '0 0 8px' }}>{feedback.text}</p>
              {feedback.ok && (
                <button type="button" className={styles.packBtnPrimary} onClick={handleNext}>
                  {roundIdx + 1 >= COEXIST_ROUNDS.length ? '完成排雷挑战' : '下一场景'}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
