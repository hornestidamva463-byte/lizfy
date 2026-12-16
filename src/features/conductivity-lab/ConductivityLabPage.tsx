import { useState } from 'react';
import { Link } from 'react-router-dom';
import labStyles from '../../styles/labs.module.css';
import styles from '../../styles/learning.module.css';

type ConductivityLevel = 'NONE' | 'WEAK' | 'BRIGHT';
type ParticleMode = 'LATTICE' | 'FREE_IONS' | 'MOLECULES' | 'ELECTRONS' | 'WATER';

interface ConductivitySample {
  readonly id: string;
  readonly name: string;
  readonly formula: string;
  readonly stateLabel: string;
  readonly category: '电解质' | '非电解质' | '单质（既不是电解质也不是非电解质）';
  readonly conductivityWhenPowered: ConductivityLevel;
  readonly particleMode: ParticleMode;
  readonly carrierSummary: string;
  readonly ionizationEquation: string;
  readonly microscopicExplanation: string;
  readonly misconceptionTip: string;
}

const SAMPLES: readonly ConductivitySample[] = [
  {
    id: 'nacl-solid',
    name: '干燥氯化钠固体',
    formula: 'NaCl(s)',
    stateLabel: '固态晶体',
    category: '电解质',
    conductivityWhenPowered: 'NONE',
    particleMode: 'LATTICE',
    carrierSummary: 'Na+ 与 Cl- 紧密排列在晶格中，不能自由移动',
    ionizationEquation: '固态未电离（溶于水或熔融时电离为 Na+ 和 Cl-）',
    microscopicExplanation:
      '氯化钠固体本身由 Na+ 和 Cl- 构成，但离子间静电作用强，被束缚在固定位置无法自由移动，因此接通电源后灯泡不亮。',
    misconceptionTip: '切勿误以为“不导电就不是电解质”——NaCl 固体本身就是电解质！',
  },
  {
    id: 'nacl-aq',
    name: '氯化钠水溶液',
    formula: 'NaCl(aq)',
    stateLabel: '水溶液',
    category: '电解质',
    conductivityWhenPowered: 'BRIGHT',
    particleMode: 'FREE_IONS',
    carrierSummary: '大量自由移动的水合 Na+ 与 Cl-',
    ionizationEquation: 'NaCl = Na+ + Cl-',
    microscopicExplanation:
      '氯化钠溶于水时，在水分子作用下即自发电离出自由移动的 Na+ 和 Cl-（无需通电）；闭合开关后，阳离子移向负极、阴离子移向正极形成电流，灯泡明亮。',
    misconceptionTip: '电离在水溶时已发生，通电只是让自由离子定向移动，而不是导致电离的原因。',
  },
  {
    id: 'nacl-molten',
    name: '熔融氯化钠',
    formula: 'NaCl(l)',
    stateLabel: '高温熔融态',
    category: '电解质',
    conductivityWhenPowered: 'BRIGHT',
    particleMode: 'FREE_IONS',
    carrierSummary: '高温下脱离晶格束缚、可自由移动的 Na+ 与 Cl-',
    ionizationEquation: 'NaCl(熔融) = Na+ + Cl-',
    microscopicExplanation:
      '加热至熔点以上时，离子热运动克服静电束缚，形成自由移动的 Na+ 与 Cl-，因此熔融 NaCl 也能导电。',
    misconceptionTip: '电解质的定义包含“在水溶液里或熔融状态下”两个条件，满足其一即可。',
  },
  {
    id: 'hcl-aq',
    name: '稀盐酸',
    formula: 'HCl(aq)',
    stateLabel: '水溶液',
    category: '电解质',
    conductivityWhenPowered: 'BRIGHT',
    particleMode: 'FREE_IONS',
    carrierSummary: 'HCl 在水中完全电离出自由移动的 H+ 与 Cl-',
    ionizationEquation: 'HCl = H+ + Cl-',
    microscopicExplanation:
      '氯化氢是共价化合物，液态时不导电，但溶于水时在水分子作用下完全电离出自由移动的 H+ 和 Cl-，因此稀盐酸导电性强。',
    misconceptionTip: 'HCl 是电解质，但“盐酸”是混合物，不能说“盐酸是电解质”，只能说 HCl 是电解质。',
  },
  {
    id: 'sucrose-solid',
    name: '蔗糖固体',
    formula: 'C12H22O11(s)',
    stateLabel: '固态',
    category: '非电解质',
    conductivityWhenPowered: 'NONE',
    particleMode: 'MOLECULES',
    carrierSummary: '全部为电中性的蔗糖分子，无自由移动离子',
    ionizationEquation: '不发生电离',
    microscopicExplanation: '蔗糖晶体由中性分子构成，既无自由电子也无自由移动的离子，因此不导电。',
    misconceptionTip: '蔗糖在水溶液和熔融状态下均不能自身电离出离子，属于典型非电解质。',
  },
  {
    id: 'sucrose-aq',
    name: '蔗糖水溶液',
    formula: 'C12H22O11(aq)',
    stateLabel: '水溶液',
    category: '非电解质',
    conductivityWhenPowered: 'NONE',
    particleMode: 'MOLECULES',
    carrierSummary: '溶解后仍以完整的蔗糖分子分散在水中',
    ionizationEquation: '不发生电离',
    microscopicExplanation:
      '蔗糖易溶于水，但水分子不能使蔗糖电离成离子，溶液中几乎只有中性分子，因此灯泡不亮。',
    misconceptionTip: '“易溶于水”不等于“是电解质”，判断依据是能否自身电离出自由移动的离子。',
  },
  {
    id: 'copper-wire',
    name: '铜丝',
    formula: 'Cu(s)',
    stateLabel: '金属单质',
    category: '单质（既不是电解质也不是非电解质）',
    conductivityWhenPowered: 'BRIGHT',
    particleMode: 'ELECTRONS',
    carrierSummary: '金属内部存在大量自由移动的电子（e-）',
    ionizationEquation: '金属单质不讨论电离方程式',
    microscopicExplanation:
      '金属铜靠自由电子定向移动导电，闭合开关后灯泡非常明亮；但电解质与非电解质仅针对“化合物”而言。',
    misconceptionTip: '高频陷阱：能导电的铜丝是单质，既不是电解质，也不是非电解质！',
  },
  {
    id: 'distilled-water',
    name: '纯净蒸馏水',
    formula: 'H2O(l)',
    stateLabel: '液态纯水',
    category: '电解质',
    conductivityWhenPowered: 'WEAK',
    particleMode: 'WATER',
    carrierSummary: '绝大部分为 H2O 分子，仅含极微量的 H+ 和 OH-',
    ionizationEquation: 'H2O ⇌ H+ + OH-（极微弱电离）',
    microscopicExplanation:
      '纯水只能极其微弱地电离，自由离子浓度极低，常规灯泡实验观察不到明显发光。',
    misconceptionTip: '水是极弱电解质，但在离子方程式中必须保留化学式 H2O，不能拆写。',
  },
];

function renderParticles(mode: ParticleMode, powerOn: boolean) {
  if (mode === 'LATTICE') {
    const coords = [
      [55, 65, 'Na+', '#2563eb'],
      [115, 65, 'Cl-', '#16a34a'],
      [175, 65, 'Na+', '#2563eb'],
      [235, 65, 'Cl-', '#16a34a'],
      [55, 130, 'Cl-', '#16a34a'],
      [115, 130, 'Na+', '#2563eb'],
      [175, 130, 'Cl-', '#16a34a'],
      [235, 130, 'Na+', '#2563eb'],
    ] as const;
    return coords.map(([cx, cy, label, fill], idx) => (
      <g key={idx}>
        <circle cx={cx} cy={cy} r={20} fill={fill} opacity={0.85} />
        <text x={cx} y={cy + 4} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
          {label}
        </text>
      </g>
    ));
  }

  if (mode === 'FREE_IONS') {
    const ions = [
      [60, 55, '+', '#2563eb', powerOn ? '→' : '·'],
      [150, 85, '-', '#16a34a', powerOn ? '←' : '·'],
      [235, 60, '+', '#2563eb', powerOn ? '→' : '·'],
      [95, 145, '-', '#16a34a', powerOn ? '←' : '·'],
      [195, 140, '+', '#2563eb', powerOn ? '→' : '·'],
      [265, 130, '-', '#16a34a', powerOn ? '←' : '·'],
    ] as const;
    return ions.map(([cx, cy, charge, fill, dir], idx) => (
      <g key={idx}>
        <circle cx={cx} cy={cy} r={19} fill={fill} />
        <text x={cx} y={cy + 4} textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
          {charge === '+' ? '阳+' : '阴-'}
        </text>
        {powerOn && (
          <text x={cx} y={cy - 24} textAnchor="middle" fill={fill} fontSize="12" fontWeight="700">
            {dir}
          </text>
        )}
      </g>
    ));
  }

  if (mode === 'ELECTRONS') {
    const electrons = [65, 125, 185, 245];
    return electrons.map((cx, idx) => (
      <g key={idx}>
        <circle cx={cx} cy={65} r={14} fill="#b45309" />
        <text x={cx} y={69} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
          Cu2+
        </text>
        <circle cx={cx + 12} cy={135} r={11} fill="#0284c7" />
        <text x={cx + 12} y={139} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
          e-
        </text>
        {powerOn && (
          <text
            x={cx + 12}
            y={118}
            textAnchor="middle"
            fill="#0284c7"
            fontSize="12"
            fontWeight="700"
          >
            →
          </text>
        )}
      </g>
    ));
  }

  const label = mode === 'WATER' ? 'H2O' : '分子';
  const points = [
    [70, 65],
    [160, 60],
    [245, 75],
    [95, 140],
    [195, 145],
  ];
  return points.map(([cx, cy], idx) => (
    <g key={idx}>
      <circle cx={cx} cy={cy} r={20} fill="#64748b" opacity={0.8} />
      <text x={cx} y={cy + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
        {label}
      </text>
    </g>
  ));
}

export function ConductivityLabPage() {
  const [selectedId, setSelectedId] = useState<string>(SAMPLES[0].id);
  const [powerOn, setPowerOn] = useState<boolean>(true);

  const sample = SAMPLES.find((item) => item.id === selectedId) ?? SAMPLES[0];
  const currentBrightness: ConductivityLevel = powerOn ? sample.conductivityWhenPowered : 'NONE';

  const brightnessText = !powerOn
    ? '电源已断开（灯泡不亮，但已电离的粒子依然存在）'
    : currentBrightness === 'BRIGHT'
      ? '灯泡明亮（存在大量自由移动的带电粒子）'
      : currentBrightness === 'WEAK'
        ? '灯泡几乎不亮（自由离子极少）'
        : '灯泡不亮（缺乏自由移动的带电粒子）';

  return (
    <article className={styles.page} aria-labelledby="page-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>互动实验室 · 服务 K1 与 K2</p>
        <h2 id="page-title" className={styles.title}>
          导电性实验室
        </h2>
        <p className={styles.lead}>
          切换不同物质及其状态，并控制电源开关，对比宏观灯泡亮度与微观粒子运动，理解“导电条件”与“电解质判断”的核心区别。
        </p>
      </header>

      <section className={styles.card} aria-labelledby="sample-picker-title">
        <h3 id="sample-picker-title" className={styles.cardTitle}>
          1. 选择待测物质与状态
        </h3>
        <div className={styles.chipRow}>
          {SAMPLES.map((item) => {
            const active = item.id === sample.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                aria-pressed={active}
                onClick={() => setSelectedId(item.id)}
              >
                {item.name}（{item.formula}）
              </button>
            );
          })}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={powerOn ? styles.primaryBtn : styles.secondaryBtn}
            aria-pressed={powerOn}
            onClick={() => setPowerOn((prev) => !prev)}
          >
            {powerOn ? '电源开关：已闭合（点击断开）' : '电源开关：已断开（点击闭合）'}
          </button>
          <span
            className={`${labStyles.pill} ${
              currentBrightness === 'BRIGHT' ? labStyles.pillBright : labStyles.pillOff
            }`}
          >
            {brightnessText}
          </span>
        </div>
      </section>

      <section className={labStyles.labStage} aria-label="宏观电路与微观粒子对照">
        <div className={labStyles.visualPanel}>
          <h3 className={styles.cardTitle}>宏观电路与灯泡状态</h3>
          <svg
            viewBox="0 0 320 200"
            className={labStyles.svgFrame}
            role="img"
            aria-label={`${sample.name}导电性电路示意图`}
          >
            <rect x="25" y="135" width="70" height="36" rx="6" fill="#e2e8f0" stroke="#475569" />
            <text x="60" y="157" textAnchor="middle" fontSize="12" fill="#0f172a" fontWeight="700">
              直流电源
            </text>
            <line x1="60" y1="135" x2="60" y2="45" stroke="#475569" strokeWidth="3" />
            <line
              x1="60"
              y1="45"
              x2="135"
              y2="45"
              stroke={powerOn ? '#2563eb' : '#94a3b8'}
              strokeWidth="3"
              strokeDasharray={powerOn ? undefined : '6 4'}
            />
            <circle
              cx="165"
              cy="45"
              r="24"
              fill={currentBrightness === 'BRIGHT' ? '#facc15' : '#f1f5f9'}
              stroke={currentBrightness === 'BRIGHT' ? '#d97706' : '#64748b'}
              strokeWidth="3"
            />
            <text x="165" y="49" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
              {currentBrightness === 'BRIGHT' ? '亮' : '灭'}
            </text>
            <line x1="189" y1="45" x2="255" y2="45" stroke="#475569" strokeWidth="3" />
            <line x1="255" y1="45" x2="255" y2="120" stroke="#475569" strokeWidth="3" />
            <rect x="195" y="110" width="95" height="65" rx="8" fill="#dbeafe" stroke="#2563eb" />
            <text x="242" y="146" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e3a8a">
              {sample.formula}
            </text>
            <line x1="220" y1="120" x2="220" y2="155" stroke="#334155" strokeWidth="4" />
            <line x1="265" y1="120" x2="265" y2="155" stroke="#334155" strokeWidth="4" />
            <line x1="95" y1="155" x2="220" y2="155" stroke="#475569" strokeWidth="3" />
          </svg>
          <p className={styles.cardText}>
            <strong>当前样本：</strong>
            {sample.name}（{sample.stateLabel}）
          </p>
          <p className={styles.cardText}>
            <strong>物质分类：</strong>
            {sample.category}
          </p>
        </div>

        <div className={labStyles.visualPanel}>
          <h3 className={styles.cardTitle}>微观粒子视图</h3>
          <svg
            viewBox="0 0 320 200"
            className={labStyles.svgFrame}
            role="img"
            aria-label={`${sample.name}微观粒子分布图`}
          >
            {renderParticles(sample.particleMode, powerOn)}
          </svg>
          <p className={styles.cardText}>
            <strong>微观载流子：</strong>
            {sample.carrierSummary}
          </p>
          <p className={styles.cardText}>
            <strong>电离方程式：</strong>
            <code>{sample.ionizationEquation}</code>
          </p>
        </div>
      </section>

      <section className={styles.cardSoft} aria-labelledby="analysis-title">
        <h3 id="analysis-title" className={styles.cardTitle}>
          科学原理解析与易错辨析
        </h3>
        <p className={styles.cardText}>{sample.microscopicExplanation}</p>
        <div className={styles.explanationBox}>
          <strong>避坑提醒：</strong>
          {sample.misconceptionTip}
        </div>
        <div className={styles.actions}>
          <Link to="/learn/k1" className={styles.secondaryBtn}>
            回到 K1 知识课堂
          </Link>
          <Link to="/learn/k2" className={styles.secondaryBtn}>
            前往 K2 电离方程式
          </Link>
          <Link to="/lab/ionic-reaction" className={styles.primaryBtn}>
            下一步：进入离子反应实验室
          </Link>
        </div>
      </section>
    </article>
  );
}
