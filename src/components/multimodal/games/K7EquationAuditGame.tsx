import { useState } from 'react';
import styles from './K7EquationAuditGame.module.css';

type VerdictCode = 'PASS' | 'FACT_CHARGE' | 'SPLIT_ERROR' | 'RATIO_ERROR';

interface AuditCase {
  readonly id: string;
  readonly reactionTitle: string;
  readonly equation: string;
  readonly leftCharge: string;
  readonly rightCharge: string;
  readonly splitHint: string;
  readonly expected: VerdictCode;
  readonly explanation: string;
  readonly correctEquation: string;
}

const AUDIT_CASES: readonly AuditCase[] = [
  {
    id: 'CASE-1',
    reactionTitle: '稀硝酸与氢氧化钾溶液中和反应',
    equation: 'H⁺ + OH⁻ = H₂O',
    leftCharge: '+1 + (-1) = 0',
    rightCharge: '0',
    splitHint: 'HNO₃、KOH、KNO₃ 均为易溶强电解质，水保留分子式',
    expected: 'PASS',
    explanation: '该式精准代表“强酸 + 强碱 → 可溶性盐 + 水”这一类反应，原子、电荷与拆写全部合格！',
    correctEquation: 'H⁺ + OH⁻ = H₂O（合格）',
  },
  {
    id: 'CASE-2',
    reactionTitle: '稀硫酸与氢氧化钡溶液反应',
    equation: 'Ba²⁺ + OH⁻ + H⁺ + SO₄²⁻ = BaSO₄↓ + H₂O',
    leftCharge: '+2 + (-1) + (+1) + (-2) = 0',
    rightCharge: '0',
    splitHint: 'H₂SO₄ 与 Ba(OH)₂ 均按 1:2 比例提供 H⁺ 与 OH⁻',
    expected: 'RATIO_ERROR',
    explanation:
      '虽然电荷碰巧凑成 0，但违背了物质组成比！1 个 Ba(OH)₂ 含 2 个 OH⁻、1 个 H₂SO₄ 含 2 个 H⁺，系数漏配了 2。',
    correctEquation: 'Ba²⁺ + 2OH⁻ + 2H⁺ + SO₄²⁻ = BaSO₄↓ + 2H₂O',
  },
  {
    id: 'CASE-3',
    reactionTitle: '大理石（CaCO₃）与稀盐酸反应',
    equation: 'CO₃²⁻ + 2H⁺ = H₂O + CO₂↑',
    leftCharge: '-2 + (+2) = 0',
    rightCharge: '0',
    splitHint: 'CaCO₃ 为难溶固体，在反应体系中不是自由离子',
    expected: 'SPLIT_ERROR',
    explanation:
      '典型“错拆难溶物”陷阱！CaCO₃ 难溶于水，在离子方程式中必须保留化学式，不能拆成 CO₃²⁻。',
    correctEquation: 'CaCO₃ + 2H⁺ = Ca²⁺ + H₂O + CO₂↑',
  },
  {
    id: 'CASE-4',
    reactionTitle: '铁粉与稀盐酸反应',
    equation: 'Fe + 2H⁺ = Fe³⁺ + H₂↑',
    leftCharge: '+2',
    rightCharge: '+3（不等！）',
    splitHint: '金属单质 Fe 与气体 H₂ 均保留化学式',
    expected: 'FACT_CHARGE',
    explanation:
      '既违背客观化学事实（稀盐酸只能把 Fe 氧化为 Fe²⁺），又违背电荷守恒（左 +2 ≠ 右 +3）！',
    correctEquation: 'Fe + 2H⁺ = Fe²⁺ + H₂↑',
  },
  {
    id: 'CASE-5',
    reactionTitle: '醋酸溶液与氢氧化钠溶液中和',
    equation: 'CH₃COOH + OH⁻ = CH₃COO⁻ + H₂O',
    leftCharge: '-1',
    rightCharge: '-1',
    splitHint: '醋酸为弱酸保留分子式，NaOH 与 CH₃COONa 易溶强电解质拆写',
    expected: 'PASS',
    explanation:
      '醋酸正确保留了分子式，原子与电荷均守恒（左 -1 = 右 -1），是完全规范的离子方程式！',
    correctEquation: 'CH₃COOH + OH⁻ = CH₃COO⁻ + H₂O（合格）',
  },
];

const VERDICT_OPTIONS: readonly { code: VerdictCode; label: string; isPass?: boolean }[] = [
  { code: 'PASS', label: '✅ 合格放行', isPass: true },
  { code: 'SPLIT_ERROR', label: '🚨 拦截：拆写规则错误' },
  { code: 'RATIO_ERROR', label: '🚨 拦截：组成配比错误' },
  { code: 'FACT_CHARGE', label: '🚨 拦截：事实/电荷守恒错误' },
];

export interface K7EquationAuditGameProps {
  readonly completed?: boolean;
  readonly onMarkCompleted?: (resourceId: string) => void;
}

export function K7EquationAuditGame({
  completed = false,
  onMarkCompleted,
}: K7EquationAuditGameProps) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<VerdictCode | null>(null);
  const [passedCount, setPassedCount] = useState(0);
  const [done, setDone] = useState(completed);

  const current = AUDIT_CASES[index];
  const isCorrect = selected !== null && selected === current.expected;

  const handleJudge = (code: VerdictCode) => {
    if (selected !== null) return;
    setSelected(code);
    if (code === current.expected) {
      const nextPassed = passedCount + 1;
      setPassedCount(nextPassed);
      if (nextPassed >= 3 && !done) {
        setDone(true);
        onMarkCompleted?.('RES-GAME-K7');
      }
    }
  };

  const handleNext = () => {
    setSelected(null);
    setIndex((prev) => (prev + 1) % AUDIT_CASES.length);
  };

  const handleReset = () => {
    setIndex(0);
    setSelected(null);
    setPassedCount(0);
  };

  return (
    <section className={styles.shell} aria-label="K7 离子方程式正误质检台小游戏">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>K7 离子方程式六维质检台 · 拆写、配比与双守恒实景排雷</p>
          <h4 className={styles.title}>离子方程式正误质检台</h4>
        </div>
        <div className={styles.hud}>
          <span className={styles.hudPill}>
            当前工单：{index + 1} / {AUDIT_CASES.length}
          </span>
          <span className={`${styles.hudPill} ${done ? styles.hudPillDone : ''}`}>
            质检准确：{passedCount} 次{done ? ' · 已达标 ✓' : '（答对 3 题解锁完成）'}
          </span>
        </div>
      </div>

      <div className={styles.workbench}>
        <div className={styles.caseMeta}>
          <span className={styles.caseBadge}>待检反应：{current.reactionTitle}</span>
          <span>请核对下方探针读数后决定“放行”或“拦截”</span>
        </div>

        <div className={styles.equationScreen}>
          <p className={styles.reactionDesc}>送检离子方程式</p>
          <p className={styles.equationText}>{current.equation}</p>
        </div>

        <div className={styles.meterGrid}>
          <div className={styles.meterCard}>
            <span className={styles.meterLabel}>左侧总电荷探针</span>
            <span className={styles.meterValue}>{current.leftCharge}</span>
          </div>
          <div className={styles.meterCard}>
            <span className={styles.meterLabel}>右侧总电荷探针</span>
            <span className={styles.meterValue}>{current.rightCharge}</span>
          </div>
          <div className={styles.meterCard}>
            <span className={styles.meterLabel}>物质形态与拆写提示</span>
            <span className={styles.meterValue}>{current.splitHint}</span>
          </div>
        </div>

        <div className={styles.actionRow}>
          {VERDICT_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              disabled={selected !== null}
              className={`${styles.actionBtn} ${opt.isPass ? styles.actionBtnPass : ''}`}
              onClick={() => handleJudge(opt.code)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {selected !== null && (
          <div
            className={`${styles.feedback} ${isCorrect ? styles.feedbackOk : styles.feedbackBad}`}
            role="status"
          >
            <p className={styles.feedbackTitle}>
              {isCorrect ? '✓ 质检判定准确！' : '✕ 质检判定有偏差，查看化学机理复核：'}
            </p>
            <p className={styles.feedbackText}>{current.explanation}</p>
            <p className={styles.feedbackText}>
              <strong>标准结论：</strong>
              {current.correctEquation}
            </p>
          </div>
        )}
      </div>

      <div className={styles.footerRow}>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          重置质检台
        </button>
        <button type="button" className={styles.nextBtn} onClick={handleNext}>
          下一条待检方程式 →
        </button>
      </div>
    </section>
  );
}
