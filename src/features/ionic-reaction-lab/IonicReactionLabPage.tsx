import { useState } from 'react';
import { Link } from 'react-router-dom';
import { courseRepository } from '../../domain/content/repository';
import labStyles from '../../styles/labs.module.css';
import styles from '../../styles/learning.module.css';

interface ReagentExperiment {
  readonly id: string;
  readonly label: string;
  readonly reagentA: string;
  readonly reagentB: string;
  readonly reacts: boolean;
  readonly drivingForce: string;
  readonly beforeIons: readonly string[];
  readonly reactingIons: readonly string[];
  readonly spectatorLabel: string;
  readonly macroscopicPhenomenon: string;
  readonly microscopicExplanation: string;
  readonly chemicalEquation: string;
  readonly completeIonicEquation: string;
  readonly netIonicEquation: string;
  readonly visualOutcome: 'PRECIPITATE_WHITE' | 'PRECIPITATE_BLUE' | 'GAS' | 'WATER' | 'NONE';
}

function buildExperiments(): readonly ReagentExperiment[] {
  const cases = courseRepository.listReactionCases();
  const mapped: ReagentExperiment[] = cases.map((rc) => {
    const spectatorLabel =
      rc.spectatorIons.length === 0
        ? '无旁观离子（所有离子均参与反应）'
        : rc.spectatorIons.map((ion) => `${ion.reactantSideCoefficient} ${ion.formula}`).join('、');
    const isGas = rc.netIonicEquation.includes('↑');
    const isBlue = rc.macroscopicPhenomenon.includes('蓝');
    const isPrecip = rc.netIonicEquation.includes('↓');
    return {
      id: rc.id,
      label: rc.title,
      reagentA: rc.reactants[0]
        ? `${rc.reactants[0].name}（${rc.reactants[0].formula}）`
        : '试剂 A',
      reagentB: rc.reactants[1]
        ? `${rc.reactants[1].name}（${rc.reactants[1].formula}）`
        : '试剂 B',
      reacts: true,
      drivingForce: isGas
        ? '生成气体（并伴随难电离物质 H2O）'
        : isPrecip
          ? '生成难溶性沉淀'
          : '生成难电离物质 H2O',
      beforeIons: rc.reactants.map((r) => `${r.name}（${r.formula}）`),
      reactingIons: [rc.netIonicEquation.split('=')[0]?.trim() ?? ''],
      spectatorLabel,
      macroscopicPhenomenon: rc.macroscopicPhenomenon,
      microscopicExplanation: rc.microscopicExplanation,
      chemicalEquation: rc.chemicalEquation,
      completeIonicEquation: rc.completeIonicEquation,
      netIonicEquation: rc.netIonicEquation,
      visualOutcome: isGas
        ? 'GAS'
        : isBlue
          ? 'PRECIPITATE_BLUE'
          : isPrecip
            ? 'PRECIPITATE_WHITE'
            : 'WATER',
    };
  });

  mapped.push({
    id: 'RC-CONTROL-NO-REACTION',
    label: '氯化钠溶液与硝酸钾溶液（对照组：不反应）',
    reagentA: 'NaCl 溶液',
    reagentB: 'KNO3 溶液',
    reacts: false,
    drivingForce: '无沉淀、无气体、无难电离物质生成',
    beforeIons: ['Na+、Cl-', 'K+、NO3-'],
    reactingIons: ['无实际参加反应的离子'],
    spectatorLabel: 'Na+、Cl-、K+、NO3- 全部保持自由移动状态',
    macroscopicPhenomenon: '溶液保持澄清透明，无沉淀、无气泡、无明显温度变化。',
    microscopicExplanation:
      '混合后溶液中任意阴阳离子组合（NaNO3、KCl）均为易溶强电解质，没有任何离子浓度显著减小，因此不发生离子反应，这四种离子可以大量共存。',
    chemicalEquation: 'NaCl + KNO3 — 不发生复分解反应',
    completeIonicEquation: 'Na+ + Cl- + K+ + NO3- — 离子种类与数目无变化',
    netIonicEquation: '不发生离子反应（可大量共存）',
    visualOutcome: 'NONE',
  });

  return mapped;
}

const EXPERIMENTS = buildExperiments();

export function IonicReactionLabPage() {
  const [selectedId, setSelectedId] = useState<string>(EXPERIMENTS[0].id);
  const [mixed, setMixed] = useState<boolean>(false);

  const experiment = EXPERIMENTS.find((item) => item.id === selectedId) ?? EXPERIMENTS[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setMixed(false);
  };

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>互动实验室 · 服务 K3 与 K4</p>
        <h2 id="page-title" className={styles.title}>
          离子反应实验室
        </h2>
        <p className={styles.lead}>
          选择一组常见试剂并点击混合，同步观察宏观现象、微观离子变化、旁观离子去向与三类方程式对照（含“不反应对照组”以检验离子共存条件）。
        </p>
      </header>

      <section className={styles.card} aria-labelledby="reagent-select-title">
        <h3 id="reagent-select-title" className={styles.cardTitle}>
          1. 选择试剂组合（含 {EXPERIMENTS.length} 组实验）
        </h3>
        <div className={styles.chipRow}>
          {EXPERIMENTS.map((item) => {
            const active = item.id === experiment.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                aria-pressed={active}
                onClick={() => handleSelect(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={() => setMixed(true)}
            disabled={mixed}
          >
            {mixed ? '已完成混合' : '混合试剂并观察现象'}
          </button>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => setMixed(false)}
            disabled={!mixed}
          >
            重置烧杯
          </button>
          <span
            className={`${labStyles.pill} ${
              !mixed
                ? labStyles.pillOff
                : experiment.reacts
                  ? labStyles.pillReaction
                  : labStyles.pillWarning
            }`}
          >
            {!mixed
              ? '待混合：请点击“混合试剂并观察现象”'
              : experiment.reacts
                ? `发生离子反应 · ${experiment.drivingForce}`
                : '未发生离子反应 · 离子可大量共存'}
          </span>
        </div>
      </section>

      <section className={labStyles.labStage} aria-label="烧杯实验视图与现象记录">
        <div className={labStyles.visualPanel}>
          <h3 className={styles.cardTitle}>实验装置视图</h3>
          <svg
            viewBox="0 0 320 200"
            className={labStyles.svgFrame}
            role="img"
            aria-label={`${experiment.label}实验烧杯图`}
          >
            <rect
              x="85"
              y="40"
              width="150"
              height="135"
              rx="10"
              fill="#f8fafc"
              stroke="#475569"
              strokeWidth="3"
            />
            <rect
              x="88"
              y="92"
              width="144"
              height="80"
              rx="6"
              fill={
                !mixed
                  ? '#e0f2fe'
                  : experiment.visualOutcome === 'PRECIPITATE_BLUE'
                    ? '#bae6fd'
                    : '#dbeafe'
              }
            />
            {!mixed ? (
              <>
                <text
                  x="160"
                  y="75"
                  textAnchor="middle"
                  fontSize="12"
                  fill="#334155"
                  fontWeight="700"
                >
                  待混合：{experiment.reagentA} + {experiment.reagentB}
                </text>
                <text x="160" y="136" textAnchor="middle" fontSize="12" fill="#1e3a8a">
                  点击上方按钮倒入混合
                </text>
              </>
            ) : (
              <>
                {experiment.visualOutcome === 'PRECIPITATE_WHITE' && (
                  <rect
                    x="94"
                    y="148"
                    width="132"
                    height="20"
                    rx="4"
                    fill="#ffffff"
                    stroke="#94a3b8"
                  />
                )}
                {experiment.visualOutcome === 'PRECIPITATE_BLUE' && (
                  <rect x="94" y="148" width="132" height="20" rx="4" fill="#2563eb" />
                )}
                {experiment.visualOutcome === 'GAS' && (
                  <>
                    <circle cx="135" cy="110" r="6" fill="#ffffff" stroke="#0284c7" />
                    <circle cx="165" cy="95" r="8" fill="#ffffff" stroke="#0284c7" />
                    <circle cx="185" cy="70" r="6" fill="#ffffff" stroke="#0284c7" />
                  </>
                )}
                <text
                  x="160"
                  y="75"
                  textAnchor="middle"
                  fontSize="12"
                  fill="#0f172a"
                  fontWeight="700"
                >
                  {experiment.reacts ? '混合后：发生离子反应' : '混合后：无明显反应'}
                </text>
                <text
                  x="160"
                  y="132"
                  textAnchor="middle"
                  fontSize="12"
                  fill="#1e3a8a"
                  fontWeight="700"
                >
                  {experiment.visualOutcome === 'PRECIPITATE_WHITE'
                    ? '底部生成白色沉淀 ↓'
                    : experiment.visualOutcome === 'PRECIPITATE_BLUE'
                      ? '底部生成蓝色絮状沉淀 ↓'
                      : experiment.visualOutcome === 'GAS'
                        ? '持续产生大量气泡 ↑'
                        : experiment.visualOutcome === 'WATER'
                          ? '生成 H2O 分子（放热）'
                          : '四种离子均自由共存'}
                </text>
              </>
            )}
          </svg>
        </div>

        <div className={labStyles.visualPanel}>
          <h3 className={styles.cardTitle}>{mixed ? '混合后微观离子分析' : '混合前试剂信息'}</h3>
          {!mixed ? (
            <>
              <p className={styles.cardText}>
                <strong>试剂 1：</strong>
                {experiment.reagentA}
              </p>
              <p className={styles.cardText}>
                <strong>试剂 2：</strong>
                {experiment.reagentB}
              </p>
              <p className={styles.cardText}>
                先预测一下：两种试剂混合后，有没有哪一组离子会结合成沉淀、气体或难电离的
                H2O？预测完再点击混合验证。
              </p>
            </>
          ) : (
            <>
              <p className={styles.cardText}>
                <strong>宏观现象：</strong>
                {experiment.macroscopicPhenomenon}
              </p>
              <p className={styles.cardText}>
                <strong>实际参与反应：</strong>
                {experiment.reactingIons.join('，')}
              </p>
              <p className={styles.cardText}>
                <strong>旁观离子：</strong>
                {experiment.spectatorLabel}
              </p>
              <p className={styles.cardText}>
                <strong>微观实质：</strong>
                {experiment.microscopicExplanation}
              </p>
            </>
          )}
        </div>
      </section>

      {mixed && (
        <section className={styles.card} aria-labelledby="equation-compare-title">
          <h3 id="equation-compare-title" className={styles.cardTitle}>
            三类方程式结构化对照
          </h3>
          <div className={styles.equationGrid}>
            <span className={styles.equationLabel}>化学方程式</span>
            <span className={styles.equationFormula}>{experiment.chemicalEquation}</span>
            <span className={styles.equationLabel}>完整离子方程式</span>
            <span className={styles.equationFormula}>{experiment.completeIonicEquation}</span>
            <span className={styles.equationLabel}>净离子方程式</span>
            <span className={styles.equationFormula}>{experiment.netIonicEquation}</span>
          </div>
          <div className={styles.actions}>
            <Link to="/practice/equation-builder" className={styles.primaryBtn}>
              去离子方程式构建器亲手练习“写拆删查”
            </Link>
            <Link to="/learn/k3" className={styles.secondaryBtn}>
              复习 K3 离子反应实质
            </Link>
            <Link to="/learn/k4" className={styles.secondaryBtn}>
              复习 K4 反应发生条件
            </Link>
          </div>
        </section>
      )}
    </article>
  );
}
