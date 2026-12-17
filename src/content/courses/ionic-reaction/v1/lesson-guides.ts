export interface ConceptCardItem {
  readonly badge: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly tone: 'teal' | 'blue' | 'amber' | 'slate';
  readonly definition: string;
  readonly highlights: readonly string[];
  readonly examples: readonly string[];
}

export interface DecisionStepItem {
  readonly stepNumber: string;
  readonly title: string;
  readonly question: string;
  readonly outcome: string;
}

export interface ComparisonTableData {
  readonly title: string;
  readonly subtitle: string;
  readonly headers: readonly string[];
  readonly rows: readonly {
    readonly cells: readonly string[];
    readonly statusTone?: 'positive' | 'negative' | 'neutral';
  }[];
}

export interface TaxonomyGroup {
  readonly title: string;
  readonly tone: 'teal' | 'blue' | 'amber';
  readonly description: string;
  readonly categories: readonly {
    readonly label: string;
    readonly items: readonly string[];
  }[];
}

export interface LessonGuide {
  readonly knowledgePointId: string;
  readonly coreConcepts: readonly string[];
  readonly conceptCards?: readonly ConceptCardItem[];
  readonly decisionTitle?: string;
  readonly decisionSteps?: readonly DecisionStepItem[];
  readonly comparisonTable?: ComparisonTableData;
  readonly taxonomyTitle?: string;
  readonly substanceTaxonomy?: readonly TaxonomyGroup[];
  readonly microscopicInsight: string;
  readonly commonTraps: readonly { readonly trap: string; readonly correction: string }[];
  readonly quickFormula: string;
}

export const lessonGuides: Record<string, LessonGuide> = {
  K1: {
    knowledgePointId: 'K1',
    coreConcepts: [
      '电解质：在水溶液里或熔融状态下能够导电的化合物（如酸、碱、盐、活泼金属氧化物、水）。',
      '非电解质：在水溶液里和熔融状态下都不能导电的化合物（如蔗糖、乙醇、CO₂、SO₂ 等多数非金属氧化物）。',
      '前提条件：电解质与非电解质讨论的对象都必须是“化合物”，单质（如 Cu）和混合物（如盐酸、NaCl 溶液）既不是电解质也不是非电解质。',
    ],
    conceptCards: [
      {
        badge: '核心定义 01',
        title: '电解质（Electrolyte）',
        subtitle: '水溶「或」熔融 · 自身电离导电',
        tone: 'teal',
        definition: '在水溶液里或熔融状态下，能够自身电离出自由移动离子而导电的化合物。',
        highlights: ['条件是“或”（满足其一即可）', '必须是化合物', '必须由自身电离产生自由离子'],
        examples: [
          '酸：HCl、H₂SO₄',
          '碱：NaOH、Ba(OH)₂',
          '盐：NaCl、BaSO₄',
          '活泼金属氧化物：Na₂O、CaO',
          '水：H₂O',
        ],
      },
      {
        badge: '核心定义 02',
        title: '非电解质（Non-electrolyte）',
        subtitle: '水溶「和」熔融 · 均不能导电',
        tone: 'blue',
        definition: '在水溶液里和熔融状态下，自身都不能电离出自由移动离子、不能导电的化合物。',
        highlights: ['条件是“和”（两种状态均不导电）', '必须是化合物', '以电中性分子形式存在'],
        examples: [
          '非金属氧化物：CO₂、SO₂、SO₃',
          '非酸性氢化物：NH₃',
          '多数有机物：蔗糖、乙醇、葡萄糖',
        ],
      },
      {
        badge: '前提边界 03',
        title: '既不是电解质，也不是非电解质',
        subtitle: '单质与混合物一律不参与分类',
        tone: 'amber',
        definition:
          '电解质与非电解质是针对“纯净化合物”的分类。凡是单质或混合物，无论能否导电，都既不是电解质也不是非电解质。',
        highlights: ['单质不是化合物', '溶液属于混合物', '能导电 ≠ 电解质'],
        examples: [
          '金属单质：Cu、Fe、Al',
          '导电非金属：石墨',
          '溶液混合物：稀盐酸、NaCl 溶液、氨水',
        ],
      },
      {
        badge: '微观本质 04',
        title: '物质能够导电的根本原因',
        subtitle: '存在可自由移动的带电粒子',
        tone: 'slate',
        definition:
          '物质导电的微观前提是内部存在“能够自由移动的带电粒子”，并在外加电场作用下发生定向移动。',
        highlights: [
          '金属靠自由电子导电',
          '电解质靠自由阴、阳离子导电',
          '离子被束缚在晶格中时不导电',
        ],
        examples: [
          'Cu 导线：自由电子 e⁻',
          '熔融 NaCl：自由 Na⁺、Cl⁻',
          'NaCl 溶液：自由水合 Na⁺、Cl⁻',
        ],
      },
    ],
    decisionTitle: '三步速判：如何判断一种物质是不是电解质？',
    decisionSteps: [
      {
        stepNumber: 'STEP 1',
        title: '先看物质类别',
        question: '它是不是纯净的“化合物”？',
        outcome:
          '若是单质（Cu、石墨）或混合物（盐酸、NaCl 溶液）→ 直接排除（既不是电解质也不是非电解质）。',
      },
      {
        stepNumber: 'STEP 2',
        title: '再看导电条件',
        question: '溶于水「或」熔融状态下能否导电？',
        outcome:
          '满足其一即可！例如 BaSO₄、CaCO₃ 虽难溶于水，但熔融时能导电且溶解部分完全电离 → 仍是电解质。',
      },
      {
        stepNumber: 'STEP 3',
        title: '终查离子来源',
        question: '自由离子是不是由它“自身电离”产生？',
        outcome:
          'CO₂、SO₂、NH₃ 溶于水是与水反应生成 H₂CO₃、H₂SO₃、NH₃·H₂O 后电离，非自身电离 → 属于非电解质。',
      },
    ],
    comparisonTable: {
      title: '典型物质导电实验与微观粒子对照表',
      subtitle: '对照宏观灯泡亮灭与微观带电粒子状态，彻底理清“能导电”与“是电解质”的区别',
      headers: ['物质及状态', '灯泡现象', '微观粒子存在形式', '能否自由移动', '归类结论'],
      rows: [
        {
          cells: [
            '干燥 NaCl 固体',
            '不发光',
            '存在 Na⁺、Cl⁻，被束缚在晶格节点',
            '✗ 不能',
            '电解质（固态下暂不导电）',
          ],
          statusTone: 'neutral',
        },
        {
          cells: ['熔融 NaCl', '发光', '受热破坏离子键，产生自由 Na⁺、Cl⁻', '✓ 能', '电解质'],
          statusTone: 'positive',
        },
        {
          cells: [
            'NaCl 水溶液',
            '发光',
            '水分子作用解离出自由水合 Na⁺、Cl⁻',
            '✓ 能',
            '混合物（既不是也不是）',
          ],
          statusTone: 'neutral',
        },
        {
          cells: [
            '金属铜（Cu）',
            '发光',
            '金属阳离子与自由电子',
            '✓ 自由电子',
            '单质（既不是也不是）',
          ],
          statusTone: 'neutral',
        },
        {
          cells: [
            '蔗糖固体 / 蔗糖溶液',
            '不发光',
            '以电中性的蔗糖分子形式存在',
            '✗ 无自由离子',
            '非电解质',
          ],
          statusTone: 'negative',
        },
      ],
    },
    taxonomyTitle: '高中常见物质分类速查表',
    substanceTaxonomy: [
      {
        title: '常见电解质（必记 5 类）',
        tone: 'teal',
        description: '均属于化合物，水溶或熔融可自身电离',
        categories: [
          { label: '酸', items: ['HCl', 'H₂SO₄', 'HNO₃', 'CH₃COOH'] },
          { label: '碱', items: ['NaOH', 'KOH', 'Ba(OH)₂', 'NH₃·H₂O'] },
          { label: '盐（含难溶盐）', items: ['NaCl', 'Na₂CO₃', 'BaSO₄', 'CaCO₃', 'AgCl'] },
          { label: '活泼金属氧化物与水', items: ['Na₂O', 'CaO', 'MgO', 'H₂O'] },
        ],
      },
      {
        title: '常见非电解质（必记 3 类）',
        tone: 'blue',
        description: '均属于化合物，水溶和熔融均不自身电离',
        categories: [
          { label: '多数非金属氧化物', items: ['CO₂', 'SO₂', 'SO₃', 'NO₂'] },
          { label: '非酸性气态氢化物', items: ['NH₃', 'CH₄'] },
          { label: '多数有机物', items: ['蔗糖', '乙醇', '葡萄糖', '尿素'] },
        ],
      },
      {
        title: '既不是也不是（高频干扰项）',
        tone: 'amber',
        description: '单质或混合物，无论是否导电均不归入两类',
        categories: [
          { label: '金属与非金属单质', items: ['Cu', 'Fe', 'Al', '石墨', 'Cl₂'] },
          { label: '一切溶液与混合物', items: ['稀盐酸', 'NaCl 溶液', '氨水', '澄清石灰水'] },
        ],
      },
    ],
    microscopicInsight:
      '物质导电的微观前提是存在“能自由移动的带电粒子”。金属靠自由电子导电；电解质溶液或熔融电解质靠自由移动的阴、阳离子导电。干燥的 NaCl 固体中虽然存在 Na⁺ 和 Cl⁻，但离子被束缚在晶格位置不能自由移动，因此不导电；加入水或加热熔融后，离子摆脱束缚自由移动，回路立即导通。',
    commonTraps: [
      {
        trap: '“能导电的就是电解质，不能导电的就是非电解质”',
        correction:
          '金属铜、稀盐酸能导电但不是化合物；固态 NaCl 不导电但溶于水或熔融后能导电，仍是电解质。',
      },
      {
        trap: '“CO₂、SO₂、NH₃ 溶于水能导电，所以它们是电解质”',
        correction:
          '导电粒子来自它们与水反应生成的 H₂CO₃、H₂SO₃、NH₃·H₂O 的电离，而非自身电离，因此 CO₂、SO₂、NH₃ 均是非电解质。',
      },
      {
        trap: '“BaSO₄、CaCO₃ 难溶于水、水溶液几乎不导电，所以是非电解质”',
        correction:
          '判断电解质与溶解度大小无关！BaSO₄、CaCO₃ 在熔融状态下能导电，且溶于水的极少部分完全电离，属于电解质。',
      },
      {
        trap: '“NaCl 溶液能导电，所以 NaCl 溶液是电解质”',
        correction:
          'NaCl 溶液是混合物，既不是电解质也不是非电解质；溶质 NaCl 化合物本身才是电解质。',
      },
      {
        trap: '“必须先通电，电解质才能在水中产生自由移动的离子”',
        correction:
          '电解质溶于水或受热熔融时就已经自发电离出自由离子，通电只是让已存在的自由离子定向移动。',
      },
    ],
    quickFormula: '一查化合物，二看水溶或熔融，三辨是否自身电离；酸碱盐活金氧水多属电解质！',
  },

  K2: {
    knowledgePointId: 'K2',
    coreConcepts: [
      '电离：电解质溶于水或受热熔融时，形成自由移动离子的过程。',
      '酸的电离实质：电离时生成的阳离子全部是 H⁺ 的化合物（如 HCl = H⁺ + Cl⁻，H₂SO₄ = 2H⁺ + SO₄²⁻）。',
      '碱的电离实质：电离时生成的阴离子全部是 OH⁻ 的化合物（如 NaOH = Na⁺ + OH⁻，Ba(OH)₂ = Ba²⁺ + 2OH⁻）。',
      '盐的电离实质：电离时生成金属阳离子（或 NH₄⁺）和酸根阴离子的化合物（如 Na₂CO₃ = 2Na⁺ + CO₃²⁻）。',
    ],
    conceptCards: [
      {
        badge: '核心概念 01',
        title: '电离的本质（无需通电）',
        subtitle: '水合作用或受热熔融自发发生',
        tone: 'teal',
        definition:
          '电解质溶于水或受热熔融时，离解成能够自由移动的阴、阳离子的过程称为电离。电离不需要通电，它是导电的前提。',
        highlights: ['无需通电即可发生', '水分子极性削弱离子键', '通电只是让离子定向移动'],
        examples: ['NaCl = Na⁺ + Cl⁻', 'KNO₃ = K⁺ + NO₃⁻'],
      },
      {
        badge: '从电离看分类 02',
        title: '酸（阳离子全部是 H⁺）',
        subtitle: '强调“全部”二字，区别酸式盐',
        tone: 'blue',
        definition:
          '电离时生成的阳离子全部是 H⁺ 的化合物叫做酸。注意 NaHSO₄ 虽能电离出 H⁺，但同时生成 Na⁺，因此属于盐而非酸。',
        highlights: ['阳离子 100% 为 H⁺', '强酸在水中完全电离', '区分 NaHSO₄（酸式盐）'],
        examples: ['HCl = H⁺ + Cl⁻', 'HNO₃ = H⁺ + NO₃⁻', 'H₂SO₄ = 2H⁺ + SO₄²⁻'],
      },
      {
        badge: '从电离看分类 03',
        title: '碱（阴离子全部是 OH⁻）',
        subtitle: '强调阴离子唯一性',
        tone: 'amber',
        definition:
          '电离时生成的阴离子全部是 OH⁻ 的化合物叫做碱。书写多元碱电离方程式时，务必将 OH⁻ 个数写成前置计量数。',
        highlights: ['阴离子 100% 为 OH⁻', 'OH⁻ 原子团不可拆散', '系数写在离子符号前'],
        examples: ['NaOH = Na⁺ + OH⁻', 'KOH = K⁺ + OH⁻', 'Ba(OH)₂ = Ba²⁺ + 2OH⁻'],
      },
      {
        badge: '从电离看分类 04',
        title: '盐与酸式盐的电离差异',
        subtitle: '强酸酸式根拆，弱酸酸式根不拆',
        tone: 'slate',
        definition:
          '电离时生成金属阳离子（或 NH₄⁺）与酸根阴离子的化合物叫做盐。酸式盐在水溶液中是否拆出 H⁺ 取决于对应酸的强弱。',
        highlights: ['原子团整体保留', 'NaHSO₄ 水中拆出 H⁺', 'NaHCO₃ 水中保留 HCO₃⁻'],
        examples: [
          'Na₂CO₃ = 2Na⁺ + CO₃²⁻',
          'NaHSO₄(水) = Na⁺ + H⁺ + SO₄²⁻',
          'NaHCO₃ = Na⁺ + HCO₃⁻',
        ],
      },
    ],
    decisionTitle: '三步写准：电离方程式规范书写流程',
    decisionSteps: [
      {
        stepNumber: 'STEP 1',
        title: '辨明阴阳离子与原子团',
        question: '哪些是整体原子团、绝对不能拆散？',
        outcome: 'SO₄²⁻、CO₃²⁻、NO₃⁻、OH⁻、NH₄⁺、HCO₃⁻ 都是整体原子团，书写时不可拆成单个元素。',
      },
      {
        stepNumber: 'STEP 2',
        title: '标清电荷与前置系数',
        question: '电荷数与正负号位置是否规范？',
        outcome:
          '数字在前、正负号在后（如 SO₄²⁻、Ba²⁺，1 省略不写）；离子个数必须作为系数写在符号前（如 2H⁺，不能写成 H₂⁺）。',
      },
      {
        stepNumber: 'STEP 3',
        title: '双重守恒终检',
        question: '左右两侧原子个数与总电荷是否为零？',
        outcome:
          '检查每种原子个数完全相等，且右侧所有阳离子总正电荷 + 阴离子总负电荷 = 0（如 Al₂(SO₄)₃ = 2Al³⁺ + 3SO₄²⁻：+6 + (-6) = 0）。',
      },
    ],
    comparisonTable: {
      title: '典型酸、碱、盐及酸式盐电离方程式对照表',
      subtitle: '重点对比多元酸碱的计量数配平，以及 NaHSO₄ 与 NaHCO₃ 在水中的电离差异',
      headers: ['物质类别', '化学式', '规范电离方程式（水溶液）', '高频考点提示'],
      rows: [
        {
          cells: ['二元强酸', 'H₂SO₄', 'H₂SO₄ = 2H⁺ + SO₄²⁻', '2 写在 H⁺ 前面，不能写成 H₂⁺'],
          statusTone: 'positive',
        },
        {
          cells: ['二元强碱', 'Ba(OH)₂', 'Ba(OH)₂ = Ba²⁺ + 2OH⁻', 'OH⁻ 整体保留，系数为 2'],
          statusTone: 'positive',
        },
        {
          cells: [
            '正盐',
            'Al₂(SO₄)₃',
            'Al₂(SO₄)₃ = 2Al³⁺ + 3SO₄²⁻',
            '电荷校验：2×(+3) + 3×(-2) = 0',
          ],
          statusTone: 'positive',
        },
        {
          cells: [
            '强酸酸式盐',
            'NaHSO₄',
            'NaHSO₄ = Na⁺ + H⁺ + SO₄²⁻',
            '水溶液中完全拆出 H⁺；熔融时为 Na⁺ + HSO₄⁻',
          ],
          statusTone: 'neutral',
        },
        {
          cells: [
            '弱酸酸式盐',
            'NaHCO₃',
            'NaHCO₃ = Na⁺ + HCO₃⁻',
            'HCO₃⁻ 是弱酸酸式根，在水中不可拆成 H⁺ + CO₃²⁻',
          ],
          statusTone: 'negative',
        },
      ],
    },
    taxonomyTitle: '高频原子团与电离书写速查表',
    substanceTaxonomy: [
      {
        title: '必背整体阴离子团（不可拆散）',
        tone: 'teal',
        description: '书写电离与离子方程式时作为整体出现',
        categories: [
          { label: '-1 价常见阴离子', items: ['OH⁻', 'NO₃⁻', 'HCO₃⁻', 'ClO⁻', 'MnO₄⁻'] },
          { label: '-2 / -3 价常见阴离子', items: ['SO₄²⁻', 'CO₃²⁻', 'SO₃²⁻', 'PO₄³⁻'] },
        ],
      },
      {
        title: '常见阳离子电荷速查',
        tone: 'blue',
        description: '注意变价金属离子（Fe²⁺ vs Fe³⁺）',
        categories: [
          { label: '+1 价阳离子', items: ['H⁺', 'Na⁺', 'K⁺', 'Ag⁺', 'NH₄⁺'] },
          {
            label: '+2 / +3 价阳离子',
            items: ['Ba²⁺', 'Ca²⁺', 'Mg²⁺', 'Cu²⁺', 'Fe²⁺', 'Fe³⁺', 'Al³⁺'],
          },
        ],
      },
      {
        title: '酸式盐电离特例对比',
        tone: 'amber',
        description: '高中考试高频拉分点',
        categories: [
          { label: '水中拆出 H⁺', items: ['NaHSO₄（水中）', 'KHSO₄（水中）'] },
          { label: '水中保留整体', items: ['NaHCO₃', 'NaHSO₃', 'NaH₂PO₄', 'NaHSO₄（熔融）'] },
        ],
      },
    ],
    microscopicInsight:
      '以 NaCl 溶于水为例：水分子具有极性（氧端带微弱负电、氢端带微弱正电），大量水分子围拢在晶体表面的 Na⁺ 和 Cl⁻ 周围并施加水合引力，削弱了离子间的静电作用，使离子脱离晶体进入溶液成为自由移动的水合离子。整个电离过程自发完成，完全不需要通电。',
    commonTraps: [
      {
        trap: '“电离必须在通电条件下才会发生”',
        correction:
          '电离是通电导电的前提，不是通电的结果；通电只是让已存在的自由离子发生定向移动。',
      },
      {
        trap: '“把弱酸酸式根拆散，写成 NaHCO₃ = Na⁺ + H⁺ + CO₃²⁻”',
        correction: 'HCO₃⁻ 属于弱酸酸式根，在水中不能拆，正确写法为 NaHCO₃ = Na⁺ + HCO₃⁻。',
      },
      {
        trap: '“NaHSO₄ 水溶液能电离出 H⁺，所以 NaHSO₄ 属于酸”',
        correction: '酸要求电离出的阳离子“全部”是 H⁺；NaHSO₄ 还电离出 Na⁺，因此属于酸式盐。',
      },
      {
        trap: '“把下标直接带进离子符号，写成 H₂SO₄ = H₂⁺ + SO₄²⁻ 或 Ba(OH)₂ = Ba²⁺ + (OH)₂⁻”',
        correction: '原子团外或单原子离子的个数必须移到离子符号前面作计量数：2H⁺、2OH⁻。',
      },
    ],
    quickFormula: '电离无需通电；原子团整体留，系数写前头，原子与电荷总和必为零！',
  },

  K3: {
    knowledgePointId: 'K3',
    coreConcepts: [
      '离子反应：有离子参加或有离子生成的化学反应称为离子反应。',
      '实际参加反应的离子：混合后相互结合形成新物质（沉淀、气体或水等），导致溶液中该离子数目显著减少。',
      '旁观离子：反应前后在溶液中的存在形式和数目都没有发生变化的离子。',
    ],
    conceptCards: [
      {
        badge: '核心定义 01',
        title: '什么是离子反应？',
        subtitle: '有离子参加或有离子生成的反应',
        tone: 'teal',
        definition:
          '在溶液中（或熔融状态下）有离子参加，或者反应后有离子生成的化学反应统称为离子反应。中学阶段重点研究水溶液中的离子反应。',
        highlights: [
          '有离子参加或生成',
          '电解质溶液间反应多为离子反应',
          '实质是离子间直接相互作用',
        ],
        examples: ['Na₂SO₄ + BaCl₂', 'HCl + NaOH', 'Fe + CuSO₄', 'Na + H₂O'],
      },
      {
        badge: '核心角色 02',
        title: '实际参加反应的离子（主角）',
        subtitle: '反应前后离子数目显著减少',
        tone: 'blue',
        definition:
          '两种溶液混合后，能够相互碰撞并结合生成新物质（沉淀、气体或难电离分子）的离子，它们才是反应的真正参与者。',
        highlights: ['离子浓度显著下降', '结合形成新化学键', '决定反应的宏观现象'],
        examples: ['Ba²⁺ + SO₄²⁻ → BaSO₄↓', 'H⁺ + OH⁻ → H₂O', 'CO₃²⁻ + 2H⁺ → CO₂↑ + H₂O'],
      },
      {
        badge: '核心角色 03',
        title: '旁观离子（Spectator Ions）',
        subtitle: '反应前后形式与数目完全不变',
        tone: 'amber',
        definition:
          '混合前后始终以自由移动离子形式停留在溶液中，既未结合成新物质、数目也未增减的离子称为旁观离子。',
        highlights: ['反应前后完全不变', '不写入净离子方程式', '仍保留在反应后溶液中'],
        examples: ['Na₂SO₄ + BaCl₂ 中的 Na⁺、Cl⁻', 'HCl + NaOH 中的 Na⁺、Cl⁻'],
      },
      {
        badge: '实验思维 04',
        title: '对照实验验证离子反应实质',
        subtitle: '控制变量排除旁观离子干扰',
        tone: 'slate',
        definition:
          '教材通过比较 Na₂SO₄+BaCl₂（有白色沉淀）与 NaCl+KNO₃（无现象）或 Na₂SO₄+KCl（无现象），用控制变量法证明沉淀仅由 Ba²⁺ 与 SO₄²⁻ 结合产生。',
        highlights: ['控制变量思想', '排除 Na⁺、Cl⁻ 干扰', '从宏观现象推微观实质'],
        examples: ['Na₂SO₄ + KCl → 无沉淀', 'Na₂SO₄ + BaCl₂ → BaSO₄↓'],
      },
    ],
    decisionTitle: '三步看透：如何识别离子反应的实质与旁观离子？',
    decisionSteps: [
      {
        stepNumber: 'STEP 1',
        title: '列出混合前离子清单',
        question: '两种溶液混合瞬间，烧杯里有哪些自由离子？',
        outcome:
          '例如 Na₂SO₄ 溶液与 BaCl₂ 溶液混合瞬间，存在 Na⁺、SO₄²⁻、Ba²⁺、Cl⁻ 共 4 种自由离子。',
      },
      {
        stepNumber: 'STEP 2',
        title: '寻找“消失”的主角离子',
        question: '哪些离子结合成了沉淀、气体或水？',
        outcome:
          'Ba²⁺ 与 SO₄²⁻ 结合为白色 BaSO₄ 沉淀沉降，两者自由离子数目骤减 → 它们是实际反应离子。',
      },
      {
        stepNumber: 'STEP 3',
        title: '锁定不变的旁观离子',
        question: '反应后溶液里还自由游动着哪些离子？',
        outcome: 'Na⁺ 与 Cl⁻ 数量与形态毫无变化 → 它们就是旁观离子，书写净离子方程式时成对消去。',
      },
    ],
    comparisonTable: {
      title: '典型溶液混合前后微观离子变化对照表',
      subtitle: '对比“发生离子反应”与“仅物理混合不反应”的微观差异',
      headers: [
        '混合溶液组合',
        '宏观现象',
        '实际反应离子（减少）',
        '旁观离子（不变）',
        '净离子方程式',
      ],
      rows: [
        {
          cells: [
            'Na₂SO₄ + BaCl₂',
            '产生白色沉淀',
            'Ba²⁺、SO₄²⁻',
            'Na⁺、Cl⁻',
            'Ba²⁺ + SO₄²⁻ = BaSO₄↓',
          ],
          statusTone: 'positive',
        },
        {
          cells: ['HCl + NaOH', '放出热量，酚酞褪色', 'H⁺、OH⁻', 'Na⁺、Cl⁻', 'H⁺ + OH⁻ = H₂O'],
          statusTone: 'positive',
        },
        {
          cells: [
            'Na₂CO₃ + 稀 HCl',
            '产生大量气泡',
            'CO₃²⁻、H⁺',
            'Na⁺、Cl⁻',
            'CO₃²⁻ + 2H⁺ = H₂O + CO₂↑',
          ],
          statusTone: 'positive',
        },
        {
          cells: ['AgNO₃ + NaCl', '产生白色沉淀', 'Ag⁺、Cl⁻', 'Na⁺、NO₃⁻', 'Ag⁺ + Cl⁻ = AgCl↓'],
          statusTone: 'positive',
        },
        {
          cells: [
            'NaCl + KNO₃',
            '无明显现象',
            '无（均未减少）',
            'Na⁺、Cl⁻、K⁺、NO₃⁻',
            '不发生离子反应',
          ],
          statusTone: 'negative',
        },
      ],
    },
    taxonomyTitle: '离子反应类型与微观视角速查',
    substanceTaxonomy: [
      {
        title: '复分解型离子反应',
        tone: 'teal',
        description: '高中必修一最核心的一类离子反应',
        categories: [
          { label: '典型特征', items: ['酸碱中和', '盐与盐生成沉淀', '碳酸盐与酸产气'] },
          { label: '实质', items: ['某些自由离子浓度减小'] },
        ],
      },
      {
        title: '置换/氧化还原型离子反应',
        tone: 'blue',
        description: '同样属于离子反应，伴随电子转移',
        categories: [
          { label: '金属与酸', items: ['Zn + 2H⁺ = Zn²⁺ + H₂↑', 'Fe + 2H⁺ = Fe²⁺ + H₂↑'] },
          { label: '金属与盐溶液', items: ['Fe + Cu²⁺ = Fe²⁺ + Cu', 'Cu + 2Ag⁺ = Cu²⁺ + 2Ag'] },
        ],
      },
      {
        title: '不属于离子反应的常见案例',
        tone: 'amber',
        description: '无自由离子参与或生成的反应',
        categories: [
          {
            label: '气体/固体间直接反应',
            items: ['H₂ + Cl₂ 点燃', 'C + O₂ 点燃', 'CaCO₃ 高温分解'],
          },
          { label: '无离子减少的混合', items: ['NaCl 溶液 + KNO₃ 溶液'] },
        ],
      },
    ],
    microscopicInsight:
      '将 Na₂SO₄ 溶液与 BaCl₂ 溶液混合时，溶液中共有 Na⁺、SO₄²⁻、Ba²⁺、Cl⁻ 四种自由离子。显微镜视角下，只有 Ba²⁺ 与 SO₄²⁻ 碰撞并结合形成白色 BaSO₄ 晶体沉降，而 Na⁺ 和 Cl⁻ 像旁观者一样继续在水中自由游动。',
    commonTraps: [
      {
        trap: '“两种电解质溶液一混合，所有离子都会互相发生反应”',
        correction:
          '只有能结合成沉淀、气体或难电离物质的离子才实际参与反应，其余均为旁观离子；若无新物质生成则根本不反应。',
      },
      {
        trap: '“没有明显沉淀或气泡现象，就一定没有发生离子反应”',
        correction:
          '酸碱中和（H⁺ + OH⁻ = H₂O）虽无沉淀和气泡，但生成了难电离的水分子并伴随放热，同样是典型的离子反应！',
      },
      {
        trap: '“认为离子反应只能是复分解反应”',
        correction:
          '只要有离子参加或生成就是离子反应，如 Fe + Cu²⁺ = Fe²⁺ + Cu（置换/氧化还原反应）也属于离子反应。',
      },
      {
        trap: '“以为旁观离子在反应后从溶液中消失了”',
        correction: '旁观离子只是不写在净离子方程式里，它们依然完整存在于反应后的溶液中。',
      },
    ],
    quickFormula: '对照反应前后溶液里的离子清单：减少的是主角，不变的是旁观离子！',
  },

  K4: {
    knowledgePointId: 'K4',
    coreConcepts: [
      '复分解型离子反应发生的三个常见条件：生成难溶物（沉淀）、生成气体（易挥发物质）或生成难电离物质（如水、弱酸、弱碱）。',
      '离子共存判断本质：若两种离子能发生上述任一反应，则不能大量共存；否则可大量共存。',
      '审题隐含条件：无色溶液排除 Cu²⁺(蓝)、Fe³⁺(棕黄)、Fe²⁺(浅绿)、MnO₄⁻(紫红)；强酸性溶液含大量 H⁺；强碱性溶液含大量 OH⁻。',
    ],
    conceptCards: [
      {
        badge: '反应条件 01',
        title: '生成沉淀（难溶物）',
        subtitle: '游离离子被锁定进固体晶格',
        tone: 'teal',
        definition:
          '当溶液中的阴、阳离子能够结合生成难溶或微溶物质析出时，自由离子浓度大幅下降，反应得以发生。',
        highlights: ['白色沉淀居多', '记住特例有色沉淀', '溶解度表是关键'],
        examples: [
          'Ba²⁺ + SO₄²⁻ → BaSO₄↓(白)',
          'Ag⁺ + Cl⁻ → AgCl↓(白)',
          'Ca²⁺ + CO₃²⁻ → CaCO₃↓(白)',
          'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓(蓝)',
          'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓(红褐)',
        ],
      },
      {
        badge: '反应条件 02',
        title: '生成气体（挥发性物质）',
        subtitle: '离子转化为气体逸出体系',
        tone: 'blue',
        definition: '若离子结合生成易分解或易挥发的气体逸出溶液，反应向离子减少的方向自发进行。',
        highlights: ['酸与碳酸盐/碳酸氢盐', '铵盐与强碱共热', '酸与亚硫酸盐'],
        examples: [
          '2H⁺ + CO₃²⁻ → H₂O + CO₂↑',
          'H⁺ + HCO₃⁻ → H₂O + CO₂↑',
          'NH₄⁺ + OH⁻(△) → NH₃↑ + H₂O',
        ],
      },
      {
        badge: '反应条件 03',
        title: '生成水或其他难电离物质',
        subtitle: '自由离子结合成弱电解质分子',
        tone: 'amber',
        definition:
          '当自由离子结合生成水（H₂O）、弱酸（CH₃COOH、H₂CO₃）或弱碱（NH₃·H₂O）等难电离分子时，反应发生。',
        highlights: ['强酸强碱中和生成水', 'H⁺ 与弱酸根生成弱酸', 'OH⁻ 与 NH₄⁺ 生成 NH₃·H₂O'],
        examples: ['H⁺ + OH⁻ → H₂O', 'H⁺ + CH₃COO⁻ → CH₃COOH', 'NH₄⁺ + OH⁻ → NH₃·H₂O'],
      },
      {
        badge: '解题关键 04',
        title: '离子共存与题干隐含条件',
        subtitle: '不能反应 = 能大量共存',
        tone: 'slate',
        definition:
          '判断某组离子能否在同一溶液中大量共存，本质就是反向检查两两之间（以及与题干隐含离子之间）是否满足上述三大反应条件。',
        highlights: ['无色溶液排 4 种有色离子', '强酸性溶液含大量 H⁺', '强碱性溶液含大量 OH⁻'],
        examples: [
          '蓝 Cu²⁺ / 棕黄 Fe³⁺',
          '浅绿 Fe²⁺ / 紫红 MnO₄⁻',
          'pH=1（含 H⁺）/ 酚酞变红（含 OH⁻）',
        ],
      },
    ],
    decisionTitle: '三步秒判：离子共存选择题实战流程',
    decisionSteps: [
      {
        stepNumber: 'STEP 1',
        title: '先查“无色透明”限制',
        question: '题干有没有要求“无色溶液”？',
        outcome:
          '若要求无色，直接淘汰含 Cu²⁺(蓝)、Fe³⁺(棕黄)、Fe²⁺(浅绿)、MnO₄⁻(紫红) 的选项！（注意：透明 ≠ 无色）',
      },
      {
        stepNumber: 'STEP 2',
        title: '再补“酸碱隐含离子”',
        question: '题干有没有强酸性 / 强碱性提示？',
        outcome:
          '强酸性（pH=1、石蕊变红、与 Zn 产 H₂）→ 补入 H⁺（排 OH⁻、CO₃²⁻、HCO₃⁻、CH₃COO⁻）；强碱性 → 补入 OH⁻（排 H⁺、NH₄⁺、HCO₃⁻、Mg²⁺、Cu²⁺、Fe³⁺）。',
      },
      {
        stepNumber: 'STEP 3',
        title: '终查“两两结合”三条件',
        question: '选项内任意两种离子会不会生成沉淀、气体或水？',
        outcome:
          '重点扫描 Ba²⁺/Ca²⁺/Ag⁺ 与 SO₄²⁻/CO₃²⁻/Cl⁻ 的沉淀组合，以及 HCO₃⁻ 既怕 H⁺ 又怕 OH⁻ 的两性特征！',
      },
    ],
    comparisonTable: {
      title: '不能大量共存的经典离子对速查表',
      subtitle: '熟记以下高频“冤家离子对”，离子共存题一眼排错',
      headers: ['不共存类型', '典型离子组合', '生成产物', '常见考题特征'],
      rows: [
        {
          cells: [
            '生成难溶盐沉淀',
            'Ba²⁺ 与 SO₄²⁻ / CO₃²⁻；Ag⁺ 与 Cl⁻',
            'BaSO₄↓、BaCO₃↓、AgCl↓',
            '注意 BaSO₄ 与 AgCl 均不溶于稀硝酸',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '生成难溶碱沉淀',
            'OH⁻ 与 Mg²⁺ / Cu²⁺ / Fe²⁺ / Fe³⁺ / Al³⁺',
            'Mg(OH)₂↓、Cu(OH)₂↓、Fe(OH)₃↓',
            '强碱性溶液高频排错项',
          ],
          statusTone: 'negative',
        },
        {
          cells: ['生成气体', 'H⁺ 与 CO₃²⁻ / HCO₃⁻ / SO₃²⁻', 'CO₂↑、SO₂↑', '强酸性溶液高频排错项'],
          statusTone: 'negative',
        },
        {
          cells: [
            '生成水/弱电解质',
            'H⁺ 与 OH⁻ / CH₃COO⁻；OH⁻ 与 NH₄⁺',
            'H₂O、CH₃COOH、NH₃·H₂O',
            '无沉淀无气泡但仍不能共存',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '“两面怕”酸式根',
            'HCO₃⁻ 遇 H⁺ 或遇 OH⁻',
            'CO₂↑+H₂O 或 CO₃²⁻+H₂O',
            'HCO₃⁻ 在强酸、强碱中均不能共存！',
          ],
          statusTone: 'neutral',
        },
      ],
    },
    taxonomyTitle: '常见有色离子与隐含酸碱信号速查',
    substanceTaxonomy: [
      {
        title: '四大必背有色离子（无色题秒杀）',
        tone: 'blue',
        description: '“无色溶液”必须排除，“澄清透明”不排除',
        categories: [
          { label: '蓝色 / 浅绿色', items: ['Cu²⁺（蓝）', 'Fe²⁺（浅绿）'] },
          { label: '棕黄色 / 紫红色', items: ['Fe³⁺（棕黄）', 'MnO₄⁻（紫红）'] },
        ],
      },
      {
        title: '强酸性溶液隐含信号（含 H⁺）',
        tone: 'amber',
        description: '看到以下表述立刻在草稿纸补写 H⁺',
        categories: [
          {
            label: '常见表述',
            items: ['强酸性溶液', '使石蕊变红', '加入稀硫酸/盐酸', '与活泼金属产 H₂'],
          },
        ],
      },
      {
        title: '强碱性溶液隐含信号（含 OH⁻）',
        tone: 'teal',
        description: '看到以下表述立刻在草稿纸补写 OH⁻',
        categories: [
          { label: '常见表述', items: ['强碱性溶液', '使酚酞变红', '加入 NaOH/KOH', '使石蕊变蓝'] },
        ],
      },
    ],
    microscopicInsight:
      '溶液中复分解型离子反应的自发方向是“使某些自由移动离子的浓度减小”。只要能把游离离子锁定进难溶沉淀、逸出气体或难电离分子（如水、弱酸、弱碱）中，反应就能发生；反之，若所有离子都保持自由状态，就能大量共存。',
    commonTraps: [
      {
        trap: '“看到‘澄清透明溶液’就把 Cu²⁺、Fe³⁺ 等有色离子排除了”',
        correction:
          '澄清透明是指无沉淀、不浑浊，CuSO₄ 溶液（蓝色）也是澄清透明的！只有“无色透明”才排除有色离子。',
      },
      {
        trap: '“只看选项内部离子能否共存，漏掉题干给的强酸性或强碱性条件”',
        correction: '先提取题干隐含离子（H⁺ 或 OH⁻）写在选项旁边，再逐一配对排查。',
      },
      {
        trap: '“以为 HCO₃⁻ 只能与 H⁺ 反应，在强碱性溶液中可以共存”',
        correction:
          'HCO₃⁻ 遇 OH⁻ 会发生 HCO₃⁻ + OH⁻ = CO₃²⁻ + H₂O，因此在强酸、强碱溶液中均不能大量共存！',
      },
      {
        trap: '“以为 Ag⁺ 与 NO₃⁻ 或 Na⁺ 与 CO₃²⁻ 不能共存”',
        correction:
          '钾钠铵硝盐全可溶（K⁺、Na⁺、NH₄⁺、NO₃⁻），AgNO₃ 和 Na₂CO₃ 都是易溶强电解质，可以大量共存。',
      },
    ],
    quickFormula: '共存判断三步走：先看无色排四色，再补酸碱 H⁺/OH⁻，最后查沉淀、气体、水！',
  },

  K5: {
    knowledgePointId: 'K5',
    coreConcepts: [
      '离子大量共存的本质：溶液中任意两种离子之间不发生离子反应（不生成沉淀、气体或难电离物质）。',
      '限定条件优先审：遇到“无色透明溶液”必须先排除 Cu²⁺(蓝)、Fe³⁺(黄)、Fe²⁺(浅绿)、MnO₄⁻(紫红) 四大常见有色离子。',
      '强酸（大量 H⁺）与强碱（大量 OH⁻）是最常考的隐含条件，审题时要把 H⁺ 或 OH⁻ 写进选项离子组一起检查。',
      '弱酸的酸式根（如 HCO₃⁻、HSO₃⁻）属于“酸碱两不共存”微粒，既与 H⁺ 生成气体，又与 OH⁻ 生成正盐和水。',
    ],
    conceptCards: [
      {
        badge: '核心判据 01',
        title: '两两不反应才能共存',
        subtitle: '三大复分解冲突一次排雷',
        tone: 'teal',
        definition:
          '判断离子能否大量共存，本质就是判断任意两种离子相遇后是否会生成难溶物（沉淀）、挥发性物质（气体）或难电离物质（水、弱酸、弱碱）。只要有一对发生反应，整组就不能大量共存。',
        highlights: ['沉淀冲突必排除', '气体逸出必排除', '生成水/弱酸弱碱必排除'],
        examples: ['Ba²⁺ + SO₄²⁻ = BaSO₄↓', 'Ag⁺ + Cl⁻ = AgCl↓', 'H⁺ + OH⁻ = H₂O'],
      },
      {
        badge: '必背陷阱 02',
        title: '“无色透明”与有色离子',
        subtitle: '透明 ≠ 无色，四大有色离子秒排',
        tone: 'blue',
        definition:
          '溶液呈“透明”只说明澄清无浑浊（沉淀），有色溶液（如硫酸铜溶液）同样是透明的；只有题干明确写出“无色”或“无色透明”时，才必须立刻排除含 Cu²⁺、Fe³⁺、Fe²⁺、MnO₄⁻ 的选项。',
        highlights: ['透明允许有色', '无色必排四色离子', '先看颜色最快排除'],
        examples: ['Cu²⁺（蓝色）', 'Fe³⁺（棕黄）', 'Fe²⁺（浅绿）', 'MnO₄⁻（紫红）'],
      },
      {
        badge: '高频隐含 03',
        title: '强酸性与强碱性隐含条件',
        subtitle: '把隐含的 H⁺ 或 OH⁻ 加入离子组',
        tone: 'amber',
        definition:
          '题干常通过“pH=1”“使石蕊变红”“滴加酚酞变红”“呈强碱性”等方式隐含大量 H⁺ 或 OH⁻。解题时先把 H⁺ 或 OH⁻ 写在纸上，再逐一检查选项中哪些离子会与它发生冲突。',
        highlights: ['强酸 → 隐藏大量 H⁺', '强碱 → 隐藏大量 OH⁻', '逐个配对不遗漏'],
        examples: ['H⁺ 排：OH⁻、CO₃²⁻、HCO₃⁻、CH₃COO⁻', 'OH⁻ 排：H⁺、NH₄⁺、Cu²⁺、Fe³⁺、Mg²⁺'],
      },
      {
        badge: '压轴难点 04',
        title: '弱酸酸式根：酸碱两不共存',
        subtitle: 'HCO₃⁻、HSO₃⁻ 的双向反应',
        tone: 'slate',
        definition:
          '弱酸的酸式酸根离子（最常考 HCO₃⁻、HSO₃⁻）在强酸性与强碱性条件下均不能大量存在：遇 H⁺ 会结合质子生成气体和水，遇 OH⁻ 会被夺走质子生成正盐阴离子和水。',
        highlights: ['遇 H⁺ 放气体', '遇 OH⁻ 变正盐 + 水', '强酸强碱均排除'],
        examples: ['HCO₃⁻ + H⁺ = H₂O + CO₂↑', 'HCO₃⁻ + OH⁻ = CO₃²⁻ + H₂O'],
      },
    ],
    decisionTitle: '三步秒判：离子共存选择题实战流程',
    decisionSteps: [
      {
        stepNumber: 'STEP 1',
        title: '先抓“无色”排有色',
        question: '题干是否限定“无色溶液”？',
        outcome:
          '若出现“无色”二字，立即划掉含 Cu²⁺（蓝）、Fe³⁺（棕黄）、Fe²⁺（浅绿）、MnO₄⁻（紫红）的选项，通常 3 秒内就能先排掉 1—2 个干扰项。',
      },
      {
        stepNumber: 'STEP 2',
        title: '再挖“酸碱”加离子',
        question: '题干是否隐含大量 H⁺ 或 OH⁻？',
        outcome:
          '强酸（含大量 H⁺）中排除 OH⁻、CO₃²⁻、HCO₃⁻、CH₃COO⁻ 等弱酸根；强碱（含大量 OH⁻）中排除 H⁺、NH₄⁺、Cu²⁺、Fe³⁺、Mg²⁺、Al³⁺、HCO₃⁻ 等。',
      },
      {
        stepNumber: 'STEP 3',
        title: '最后两两查沉淀与气体',
        question: '剩余选项内部有无沉淀/气体/弱电解质冲突？',
        outcome:
          '重点扫视高频“冤家”组合：Ba²⁺/Ca²⁺ 配 SO₄²⁻/CO₃²⁻，Ag⁺ 配 Cl⁻/CO₃²⁻，Cu²⁺/Fe³⁺/Mg²⁺ 配 OH⁻，确认全部安全后锁定答案。',
      },
    ],
    comparisonTable: {
      title: '高中高频“不能大量共存”离子对速查表',
      subtitle: '按反应驱动类型归类整理，做离子共存题时对照快速排雷。',
      headers: ['冲突类型', '高频不共存离子对', '主要生成物', '典型现象/特征', '常见考查场景'],
      rows: [
        {
          cells: [
            '生成沉淀',
            'Ba²⁺ 与 SO₄²⁻ / CO₃²⁻',
            'BaSO₄↓ / BaCO₃↓',
            '白色沉淀',
            '中性/酸碱性综合排查',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '生成沉淀',
            'Ag⁺ 与 Cl⁻ / CO₃²⁻',
            'AgCl↓ / Ag₂CO₃↓',
            '白色沉淀',
            'Ag⁺ 几乎只与 NO₃⁻ 友好',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '沉淀（氢氧化物）',
            'Cu²⁺ / Fe³⁺ / Mg²⁺ 与 OH⁻',
            'Cu(OH)₂↓ / Fe(OH)₃↓ / Mg(OH)₂↓',
            '蓝/红褐/白沉淀',
            '强碱性溶液高频考点',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '生成气体',
            'H⁺ 与 CO₃²⁻ / HCO₃⁻ / SO₃²⁻',
            'CO₂↑ / SO₂↑ + H₂O',
            '无色气泡逸出',
            '强酸性溶液必考组合',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '生成弱电解质',
            'H⁺ 与 OH⁻ / CH₃COO⁻；NH₄⁺ 与 OH⁻',
            'H₂O / CH₃COOH / NH₃·H₂O',
            '离子浓度骤降',
            '酸碱中和与弱电解质陷阱',
          ],
          statusTone: 'neutral',
        },
      ],
    },
    taxonomyTitle: '离子共存三大核心速查库（颜色 · 隐含条件 · 酸式根）',
    substanceTaxonomy: [
      {
        title: '四大常见有色离子（无色必排）',
        tone: 'amber',
        description: '“澄清透明”允许有色，“无色透明”必须直接排除以下离子。',
        categories: [
          {
            label: '典型有色阳离子',
            items: ['Cu²⁺（蓝色）', 'Fe³⁺（棕黄色）', 'Fe²⁺（浅绿色）'],
          },
          {
            label: '典型有色阴离子',
            items: ['MnO₄⁻（紫红色）', '提示：透明 ≠ 无色'],
          },
        ],
      },
      {
        title: '强酸 / 强碱常见隐含表述',
        tone: 'teal',
        description: '遇到以下题干表述，先把隐藏的 H⁺ 或 OH⁻ 写进选项离子组。',
        categories: [
          {
            label: '强酸性（大量 H⁺）',
            items: ['pH = 1', '使紫色石蕊变红', '与活泼金属反应放 H₂'],
          },
          {
            label: '强碱性（大量 OH⁻）',
            items: ['pH = 13', '使酚酞变红', '烧碱 / 澄清石灰水'],
          },
        ],
      },
      {
        title: '稳定“百搭”离子与双冲突离子',
        tone: 'blue',
        description: '快速识别最不易反应的“安全牌”与最危险的“酸碱通吃”离子。',
        categories: [
          {
            label: '高稳定性共存离子',
            items: ['K⁺、Na⁺（极少沉淀）', 'NO₃⁻（硝酸盐均易溶）'],
          },
          {
            label: '酸碱两不共存（双冲突）',
            items: ['HCO₃⁻（遇酸放 CO₂、遇碱变 CO₃²⁻）', 'HSO₃⁻（遇酸放 SO₂、遇碱变 SO₃²⁻）'],
          },
        ],
      },
    ],
    microscopicInsight:
      '在微观水溶液中，自由移动的离子彼此做无规则热运动并不断碰撞。只有当任意两种离子碰撞后都无法结合成难溶固体、逸出气体或极难电离分子时，各离子才能各自保持游离态、维持原有浓度，这就是“大量共存”的微观实质。',
    quickFormula: '一查颜色二查酸碱，三查沉淀气体弱电解质，酸式根 HCO₃⁻ 酸碱两不沾！',
    commonTraps: [
      {
        trap: '看到题干写“澄清透明溶液”，就立刻排除含 Cu²⁺、Fe³⁺、MnO₄⁻ 的选项。',
        correction:
          '“透明”只表示溶液中没有悬浮沉淀（不浑浊），并不要求无色！CuSO₄ 溶液是蓝色透明溶液；只有明确写“无色”或“无色透明”时才排除有色离子。',
      },
      {
        trap: '以为 HCO₃⁻ 带有 H 呈酸性，所以在强酸性溶液（含大量 H⁺）中可以稳定共存。',
        correction:
          '大错特错！HCO₃⁻ 遇 H⁺ 会立刻反应生成 CO₂↑ 和 H₂O，遇 OH⁻ 会反应生成 CO₃²⁻ 和 H₂O，它在强酸和强碱溶液中都不能大量共存。',
      },
      {
        trap: '忽略 NH₄⁺ 与 OH⁻ 在常温下也能发生反应，误以为不加热就能共存。',
        correction:
          '常温下 NH₄⁺ 与 OH⁻ 即使不加热放出氨气，也会结合生成弱电解质 NH₃·H₂O，使离子浓度显著降低，因此不能大量共存。',
      },
      {
        trap: '在强酸性溶液中只检查了 CO₃²⁻，忘记了弱酸根 CH₃COO⁻、ClO⁻ 等也不能与大量 H⁺ 共存。',
        correction:
          '所有弱酸的酸根阴离子（如 CH₃COO⁻、CO₃²⁻、HCO₃⁻、SO₃²⁻ 等）遇到大量 H⁺ 都会结合成难电离的弱酸分子，因此都不能在强酸性溶液中大量共存。',
      },
    ],
  },
  K6: {
    knowledgePointId: 'K6',
    coreConcepts: [
      '书写四步法：① 写（写出配平的化学方程式）→ ② 拆（把易溶于水且易电离的强酸、强碱、可溶性盐拆成离子）→ ③ 删（删去两侧相同的旁观离子）→ ④ 查（检查原子守恒与电荷守恒）。',
      '必须保留化学式（不可拆）的物质：单质、氧化物、难溶固体（如 CaCO₃、BaSO₄、AgCl、Cu(OH)₂）、气体（如 CO₂）、水及弱酸/弱碱（如 CH₃COOH、NH₃·H₂O）。',
    ],
    conceptCards: [
      {
        badge: '核心规则 01',
        title: '“拆”的唯一标准：易溶且强电离',
        subtitle: '三大强酸 + 四大强碱 + 可溶性盐',
        tone: 'teal',
        definition:
          '只有同时满足“易溶于水”且“在水中完全电离”的强电解质，才能在离子方程式中拆写成自由离子形式。',
        highlights: [
          '易溶 + 强电离才拆',
          '三大强酸：HCl/H₂SO₄/HNO₃',
          '四大强碱：KOH/NaOH/Ba(OH)₂/Ca(OH)₂(澄清)',
        ],
        examples: ['HCl → H⁺ + Cl⁻', 'NaOH → Na⁺ + OH⁻', 'Na₂CO₃ → 2Na⁺ + CO₃²⁻'],
      },
      {
        badge: '核心规则 02',
        title: '“不拆”的五大类物质',
        subtitle: '一律保留完整化学式',
        tone: 'amber',
        definition:
          '凡是单质、氧化物、难溶物（沉淀）、气体、水及弱酸/弱碱，在离子方程式中都必须保留化学式，绝对不可拆。',
        highlights: ['单质与氧化物不拆', '难溶沉淀与气体不拆', '水与弱酸/弱碱不拆'],
        examples: ['Fe、CuO、CO₂、H₂O', 'CaCO₃、BaSO₄、AgCl、Cu(OH)₂', 'CH₃COOH、NH₃·H₂O'],
      },
      {
        badge: '必考特例 03',
        title: '微溶物 Ca(OH)₂ 的拆写规则',
        subtitle: '澄清石灰水可拆，石灰乳不拆',
        tone: 'blue',
        definition:
          '微溶物（如 Ca(OH)₂）作为反应物时：若为澄清溶液（澄清石灰水）则拆写成 Ca²⁺ + 2OH⁻；若为悬浊液（石灰乳）或作为生成物析出时，保留化学式 Ca(OH)₂。',
        highlights: ['澄清石灰水 → 拆', '石灰乳/悬浊液 → 不拆', '生成物析出 → 不拆'],
        examples: [
          '澄清石灰水 + 稀盐酸：OH⁻ + H⁺ = H₂O',
          '石灰乳 + 稀盐酸：Ca(OH)₂ + 2H⁺ = Ca²⁺ + 2H₂O',
        ],
      },
      {
        badge: '终极校验 04',
        title: '配平双保险：原子守恒 + 电荷守恒',
        subtitle: '缺一不可，最简整数比',
        tone: 'slate',
        definition:
          '删去旁观离子后，不仅要核对左右两侧每种元素的原子个数相等，还必须核对左右两侧的总电荷代数和相等，并将系数约至最简整数比。',
        highlights: ['左右原子数相等', '左右总电荷相等', '系数化为最简整数比'],
        examples: [
          '2H⁺ + CO₃²⁻ = H₂O + CO₂↑（左0 = 右0）',
          'Cu + 2Ag⁺ = Cu²⁺ + 2Ag（左+2 = 右+2）',
        ],
      },
    ],
    decisionTitle: '四步规范：离子方程式书写（写 → 拆 → 删 → 查）',
    decisionSteps: [
      {
        stepNumber: 'STEP 1 · 写',
        title: '写出配平的化学方程式',
        question: '反应事实与化学式配平是否准确？',
        outcome: '例如：CaCO₃ + 2HCl = CaCl₂ + H₂O + CO₂↑（先确保原化学方程式完全正确）。',
      },
      {
        stepNumber: 'STEP 2 · 拆',
        title: '把易溶强电解质拆成离子',
        question: '哪些该拆、哪些必须留化学式？',
        outcome:
          'CaCO₃(难溶)、H₂O、CO₂(气) 保留化学式；2HCl 与 CaCl₂ 拆开 → CaCO₃ + 2H⁺ + 2Cl⁻ = Ca²⁺ + 2Cl⁻ + H₂O + CO₂↑。',
      },
      {
        stepNumber: 'STEP 3 · 删',
        title: '删去两侧相同旁观离子',
        question: '左右两侧有哪些完全相同的离子？',
        outcome: '两边成对消去 2Cl⁻，得到 CaCO₃ + 2H⁺ = Ca²⁺ + H₂O + CO₂↑。',
      },
      {
        stepNumber: 'STEP 4 · 查',
        title: '查原子、电荷、符号与最简比',
        question: '原子守恒、电荷守恒、↓/↑ 符号都齐了吗？',
        outcome: '核对 Ca/C/O/H 原子数均相等；电荷左 +2 = 右 +2；气体标 ↑，系数最简 → 完成！',
      },
    ],
    comparisonTable: {
      title: '离子方程式“拆与不拆”黄金规则对照表',
      subtitle: '写错离子方程式 80% 源于“拆错”，考前务必熟记下表',
      headers: ['物质类别', '是否可拆', '典型代表物质', '书写示例 / 注意事项'],
      rows: [
        {
          cells: [
            '三大强酸',
            '✓ 必须拆',
            'HCl、H₂SO₄、HNO₃',
            '拆为 H⁺ 与对应酸根（浓硫酸特殊，必修一以稀酸为主）',
          ],
          statusTone: 'positive',
        },
        {
          cells: [
            '四大强碱（澄清）',
            '✓ 必须拆',
            'KOH、NaOH、Ba(OH)₂、澄清 Ca(OH)₂',
            '注意石灰乳（悬浊液）不可拆',
          ],
          statusTone: 'positive',
        },
        {
          cells: [
            '可溶性盐',
            '✓ 必须拆',
            'K⁺/Na⁺/NH₄⁺/NO₃⁻ 盐及多数 Cl⁻/SO₄²⁻ 盐',
            'NaHCO₃ 拆为 Na⁺ + HCO₃⁻（HCO₃⁻ 整体不拆）',
          ],
          statusTone: 'positive',
        },
        {
          cells: [
            '弱酸与弱碱',
            '✗ 不可拆',
            'CH₃COOH、H₂CO₃、NH₃·H₂O',
            '保留分子式：CH₃COOH + OH⁻ = CH₃COO⁻ + H₂O',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '单质、氧化物、沉淀、气体、水',
            '✗ 不可拆',
            'Fe、CuO、CaCO₃、BaSO₄、Cu(OH)₂、CO₂、H₂O',
            '难溶物即使属电解质，在水中仍以固体存在，一律不拆',
          ],
          statusTone: 'negative',
        },
      ],
    },
    taxonomyTitle: '易溶可拆 vs 难溶不拆速查口诀',
    substanceTaxonomy: [
      {
        title: '肯定可溶可拆（钾钠铵硝）',
        tone: 'teal',
        description: '见到以下离子的盐，几乎全部易溶可拆',
        categories: [
          { label: '全溶家族', items: ['钾盐 (K⁺)', '钠盐 (Na⁺)', '铵盐 (NH₄⁺)', '硝酸盐 (NO₃⁻)'] },
        ],
      },
      {
        title: '高频难溶沉淀（一律不拆）',
        tone: 'amber',
        description: '考试高频出现的难溶盐与难溶碱',
        categories: [
          { label: '难溶盐', items: ['AgCl↓', 'BaSO₄↓', 'CaCO₃↓', 'BaCO₃↓', 'Ag₂CO₃↓'] },
          { label: '难溶碱', items: ['Cu(OH)₂↓', 'Fe(OH)₃↓', 'Mg(OH)₂↓', 'Al(OH)₃↓'] },
        ],
      },
      {
        title: '弱电解质与氧化物（一律不拆）',
        tone: 'blue',
        description: '切忌把弱酸弱碱或金属氧化物拆成离子',
        categories: [
          { label: '弱酸弱碱与水', items: ['CH₃COOH', 'NH₃·H₂O', 'H₂O'] },
          { label: '氧化物', items: ['CuO', 'Fe₂O₃', 'CO₂', 'SO₂'] },
        ],
      },
    ],
    microscopicInsight:
      '净离子方程式去除了旁观离子的干扰，直接呈现微观世界中真正发生化学键重组的那一对或几对粒子。之所以难溶固体和弱电解质不能拆，是因为在微观水溶液中它们绝大多数仍以完整固体晶格或中性分子形式存在，并未形成大量自由离子。',
    commonTraps: [
      {
        trap: '“把 CaCO₃、Cu(OH)₂、CuO 等难溶固体或氧化物拆成离子”',
        correction:
          '记住“易溶且强电离才拆”；固体难溶物和氧化物在水中几乎无自由离子，一律保留化学式。',
      },
      {
        trap: '“只检查原子守恒，忽略电荷守恒（如 Cu + Ag⁺ = Cu²⁺ + Ag）”',
        correction:
          '写完立刻分别计算左右两侧电荷代数和：左侧 +1 ≠ 右侧 +2，必须配平为 Cu + 2Ag⁺ = Cu²⁺ + 2Ag。',
      },
      {
        trap: '“把弱酸 CH₃COOH 或弱碱 NH₃·H₂O 拆成 H⁺ 或 OH⁻”',
        correction:
          '弱酸弱碱在水中绝大多数以分子形式存在，必须写分子式，如 CH₃COOH + OH⁻ = CH₃COO⁻ + H₂O。',
      },
      {
        trap: '“忘记将系数化为最简整数比（如 2H⁺ + 2OH⁻ = 2H₂O）”',
        correction:
          '删去旁观离子后若各项系数有公约数，必须约分为最简整数比：H⁺ + OH⁻ = H₂O（注意不能破坏组成配比）。',
      },
    ],
    quickFormula: '写—拆—删—查；易溶强酸碱盐才拆，难溶气体水弱酸碱一律留化学式！',
  },

  K7: {
    knowledgePointId: 'K7',
    coreConcepts: [
      '离子方程式不仅表示某一个具体的化学反应，还可以表示所有同一类型的离子反应。',
      '例如 H⁺ + OH⁻ = H₂O 表示“强酸与强碱在溶液中反应生成可溶性盐和水”的这一类中和反应。',
      '正误判断六查：查客观事实、查拆写规则、查旁观离子是否删净、查原子守恒、查电荷守恒、查阴阳离子配比是否符合化学式组成。',
    ],
    conceptCards: [
      {
        badge: '核心意义 01',
        title: '“一式代表一类反应”',
        subtitle: '揭示不同化学反应背后的共同微观实质',
        tone: 'teal',
        definition:
          '化学方程式只表示一个具体反应，而离子方程式不仅表示某一个反应，还表示所有具有相同微观离子变化的同一类反应。',
        highlights: ['概括一类反应本质', 'H⁺ + OH⁻ = H₂O 有严格适用前提', '不是所有中和都写成它'],
        examples: ['HCl + NaOH', 'HNO₃ + KOH', 'H₂SO₄ + NaOH（均对应 H⁺ + OH⁻ = H₂O）'],
      },
      {
        badge: '高频考坑 02',
        title: 'H⁺ + OH⁻ = H₂O 的四大“禁区”',
        subtitle: '任一条件不满足就不能套用',
        tone: 'amber',
        definition:
          '只有“强酸 + 强碱 → 可溶性盐 + 水”才能写成 H⁺ + OH⁻ = H₂O。遇到弱酸、难溶碱、或同时生成沉淀的反应，均不可套用！',
        highlights: ['弱酸（CH₃COOH）不行', '弱碱/难溶碱（Cu(OH)₂）不行', '伴生沉淀（BaSO₄）不行'],
        examples: [
          'H₂SO₄ + Ba(OH)₂（生成 BaSO₄↓）',
          'CH₃COOH + NaOH（弱酸不拆）',
          'Cu(OH)₂ + HCl（沉淀不拆）',
        ],
      },
      {
        badge: '高频考坑 03',
        title: '查客观事实与产物价态',
        subtitle: '化学原理不能违背客观反应规律',
        tone: 'blue',
        definition:
          '即使原子和电荷都守恒，如果违背客观反应事实（如 Fe 与稀盐酸反应生成 Fe²⁺ 而非 Fe³⁺，Cu 不与稀盐酸反应），离子方程式仍然错误。',
        highlights: ['Fe + 稀酸只生成 Fe²⁺', 'Cu 在金属活动性中排 H 后', '不可漏掉同时发生的反应'],
        examples: ['错：2Fe + 6H⁺ = 2Fe³⁺ + 3H₂↑', '对：Fe + 2H⁺ = Fe²⁺ + H₂↑'],
      },
      {
        badge: '高频考坑 04',
        title: '查组成配比（不可乱约分）',
        subtitle: '同一物质拆出的阴阳离子比例必须固定',
        tone: 'slate',
        definition:
          '在 H₂SO₄ 与 Ba(OH)₂ 反应中，H⁺ 与 SO₄²⁻ 来自 H₂SO₄（2:1），Ba²⁺ 与 OH⁻ 来自 Ba(OH)₂（1:2），因此绝不能错误约分为 H⁺ + OH⁻ + Ba²⁺ + SO₄²⁻ = BaSO₄↓ + H₂O！',
        highlights: ['保持化学式组成比', 'H⁺:SO₄²⁻ = 2:1', 'Ba²⁺:OH⁻ = 1:2'],
        examples: ['对：2H⁺ + SO₄²⁻ + Ba²⁺ + 2OH⁻ = BaSO₄↓ + 2H₂O'],
      },
    ],
    decisionTitle: '六查口诀：离子方程式正误判断排查流程',
    decisionSteps: [
      {
        stepNumber: '一查 · 二查',
        title: '查客观事实 + 查拆写规则',
        question: '反应能不能发生？产物价态对不对？该拆的拆了吗？',
        outcome:
          '先排掉 Fe→Fe³⁺、Cu+H⁺ 等违背事实的选项，再查 CaCO₃、CH₃COOH、NH₃·H₂O、Cu(OH)₂ 有没有被误拆。',
      },
      {
        stepNumber: '三查 · 四查',
        title: '查漏写反应 + 查原子/电荷守恒',
        question: '有没有漏写沉淀？左右原子数与总电荷相等吗？',
        outcome: '例如 H₂SO₄ + Ba(OH)₂ 不能漏写 BaSO₄↓；Cu + Ag⁺ = Cu²⁺ + Ag 电荷不守恒直接判错。',
      },
      {
        stepNumber: '五查 · 六查',
        title: '查旁观离子 + 查阴阳离子组成配比',
        question: '旁观离子删干净了吗？系数约分有没有破坏组成比？',
        outcome:
          '确认两边无残留相同离子，且 H₂SO₄ + Ba(OH)₂ 中 2H⁺、2OH⁻、2H₂O 的系数 2 不可错误约去！',
      },
    ],
    comparisonTable: {
      title: '高频易错离子方程式正误诊断对照表',
      subtitle: '掌握这 5 道高中月考/期中必考经典错例，正误判断题稳拿满分',
      headers: ['反应场景', '常见错误写法（✗）', '错误诊断', '规范正确写法（✓）'],
      rows: [
        {
          cells: [
            '铁粉投入稀盐酸',
            '2Fe + 6H⁺ = 2Fe³⁺ + 3H₂↑',
            '违背客观事实（稀酸氧化性弱，生成 Fe²⁺）',
            'Fe + 2H⁺ = Fe²⁺ + H₂↑',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '石灰石与稀盐酸',
            'CO₃²⁻ + 2H⁺ = H₂O + CO₂↑',
            '拆写错误（CaCO₃ 难溶不可拆）',
            'CaCO₃ + 2H⁺ = Ca²⁺ + H₂O + CO₂↑',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '稀硫酸与 Ba(OH)₂',
            'Ba²⁺ + OH⁻ + H⁺ + SO₄²⁻ = BaSO₄↓ + H₂O',
            '组成配比错误（漏掉 2H⁺、2OH⁻、2H₂O）',
            '2H⁺ + SO₄²⁻ + Ba²⁺ + 2OH⁻ = BaSO₄↓ + 2H₂O',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '铜丝插入 AgNO₃ 溶液',
            'Cu + Ag⁺ = Cu²⁺ + Ag',
            '电荷不守恒（左 +1 ≠ 右 +2）',
            'Cu + 2Ag⁺ = Cu²⁺ + 2Ag',
          ],
          statusTone: 'negative',
        },
        {
          cells: [
            '醋酸与 NaOH 溶液',
            'H⁺ + OH⁻ = H₂O',
            '拆写错误（弱酸 CH₃COOH 不可拆）',
            'CH₃COOH + OH⁻ = CH₃COO⁻ + H₂O',
          ],
          statusTone: 'negative',
        },
      ],
    },
    taxonomyTitle: '离子方程式正误判断“六查清单”速记',
    substanceTaxonomy: [
      {
        title: '原理与拆写排查',
        tone: 'teal',
        description: '最容易一眼看出的两类硬伤',
        categories: [
          { label: '一查客观事实', items: ['Fe→Fe²⁺', 'Cu不与稀酸反应', '金属活动顺序'] },
          { label: '二查拆写规则', items: ['难溶物不拆', '弱酸弱碱不拆', '氧化物不拆'] },
        ],
      },
      {
        title: '守恒与完整排查',
        tone: 'blue',
        description: '必须动笔核对数字与符号',
        categories: [
          { label: '三查原子守恒', items: ['每种元素个数相等'] },
          { label: '四查电荷守恒', items: ['左右电荷代数和相等'] },
        ],
      },
      {
        title: '细节与配比排查',
        tone: 'amber',
        description: '压轴选项最常埋伏的隐蔽陷阱',
        categories: [
          { label: '五查漏写/旁观', items: ['不漏沉淀/气体', '旁观离子删净'] },
          { label: '六查组成配比', items: ['H₂SO₄+Ba(OH)₂ 配比 2:1:1:2'] },
        ],
      },
    ],
    microscopicInsight:
      '如果除 H⁺ + OH⁻ = H₂O 之外还伴随沉淀生成（如 H₂SO₄ 与 Ba(OH)₂ 同时生成 BaSO₄ 沉淀），或反应物本身不可拆（如 Cu(OH)₂ 或 CH₃COOH），那么微观层面的粒子变化已经完全不同，就绝不能简单套用 H⁺ + OH⁻ = H₂O。',
    commonTraps: [
      {
        trap: '“认为所有酸碱中和反应都能写成 H⁺ + OH⁻ = H₂O”',
        correction: '必须同时满足：强酸 + 强碱 + 生成可溶性盐 + 水，缺一不可！',
      },
      {
        trap: '“把 H₂SO₄ 与 Ba(OH)₂ 的反应简写成 H⁺ + OH⁻ = H₂O 或 Ba²⁺ + SO₄²⁻ = BaSO₄↓”',
        correction:
          '两个离子反应同时发生，漏写任何一个都错，且必须按组成配比写成 2H⁺ + SO₄²⁻ + Ba²⁺ + 2OH⁻ = BaSO₄↓ + 2H₂O。',
      },
      {
        trap: '“看到两边原子个数相等就认为配平了，忘了查电荷守恒”',
        correction:
          '例如 Fe + Fe³⁺ = 2Fe²⁺ 或 Cu + Ag⁺ = Cu²⁺ + Ag 原子看似守恒但电荷不守恒，必须逐项计算电荷和！',
      },
      {
        trap: '“忽略反应符号与状态标注（如漏写 ↓ 或 ↑）”',
        correction: '反应物中无固体而生成难溶物需标 ↓，反应物中无气体而生成气体需标 ↑。',
      },
    ],
    quickFormula: '一式代表一类反应；正误判断记六查：事实、拆写、漏写、原子、电荷、组成比！',
  },
};
