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
  readonly decisionSteps?: readonly DecisionStepItem[];
  readonly comparisonTable?: ComparisonTableData;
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
      '酸的电离实质：电离时生成的阳离子全部是 H+ 的化合物（如 HCl = H+ + Cl-，H2SO4 = 2 H+ + SO4^2-）。',
      '碱的电离实质：电离时生成的阴离子全部是 OH- 的化合物（如 NaOH = Na+ + OH-，Ba(OH)2 = Ba2+ + 2 OH-）。',
      '盐的电离实质：电离时生成金属阳离子（或 NH4+）和酸根阴离子的化合物（如 Na2CO3 = 2 Na+ + CO3^2-）。',
    ],
    microscopicInsight:
      '以 NaCl 溶于水为例：水分子具有极性，水分子围绕在 Na+ 和 Cl- 周围，削弱了离子间的静电作用，使离子脱离晶体表面进入溶液成为自由移动的水合离子。整个过程不需要通电。',
    commonTraps: [
      {
        trap: '“电离必须在通电条件下才会发生”',
        correction: '电离是通电导电的前提，不是通电的结果；通电只是让已存在的自由离子定向移动。',
      },
      {
        trap: '“把多原子离子拆散或漏写电荷/系数，如 NaHCO3 = Na+ + H+ + CO3^2-”',
        correction:
          '常见酸根（SO4^2-、CO3^2-、NO3-、OH-、NH4+）整体书写；弱酸酸式根 HCO3- 在水中保留整体：NaHCO3 = Na+ + HCO3-。',
      },
    ],
    quickFormula: '电离无需通电；写式子盯紧原子个数、离子符号与电荷总和为零。',
  },
  K3: {
    knowledgePointId: 'K3',
    coreConcepts: [
      '离子反应：有离子参加或有离子生成的化学反应称为离子反应。',
      '实际参加反应的离子：混合后相互结合形成新物质（沉淀、气体或水等），导致溶液中该离子数目显著减少。',
      '旁观离子：反应前后在溶液中的存在形式和数目都没有发生变化的离子。',
    ],
    microscopicInsight:
      '将 Na2SO4 溶液与 BaCl2 溶液混合时，溶液中共有 Na+、SO4^2-、Ba2+、Cl- 四种离子。显微镜视角下，只有 Ba2+ 与 SO4^2- 碰撞并结合形成白色 BaSO4 晶体沉降，Na+ 和 Cl- 继续在水中自由游动。',
    commonTraps: [
      {
        trap: '“两种电解质溶液一混合，所有离子都会互相反应”',
        correction: '只有能结合成沉淀、气体或难电离物质的离子才实际参与反应，其余离子是旁观离子。',
      },
    ],
    quickFormula: '对照反应前后溶液里的离子清单：减少的是主角，不变的是旁观离子。',
  },
  K4: {
    knowledgePointId: 'K4',
    coreConcepts: [
      '复分解型离子反应发生的三个常见条件：生成难溶物（沉淀）、生成气体（易挥发物质）或生成难电离物质（如水、弱酸、弱碱）。',
      '离子共存判断本质：若两种离子能发生上述任一反应，则不能大量共存；否则可大量共存。',
      '审题隐含条件：无色溶液排除 Cu2+(蓝)、Fe3+(棕黄)、Fe2+(浅绿)、MnO4-(紫红)；强酸性溶液含大量 H+；强碱性溶液含大量 OH-。',
    ],
    microscopicInsight:
      '溶液中离子反应的自发方向是“使某些自由移动离子的浓度减小”。只要能把游离离子锁定进难溶固体、逸出气体或难电离分子中，反应就能发生。',
    commonTraps: [
      {
        trap: '“只看选项里的离子，忘了题干给出的强酸性、强碱性或无色条件”',
        correction:
          '先列出题干隐含离子（如 H+ 或 OH-）和颜色限制，再逐一排查两两组合是否生成沉淀、气体或水。',
      },
    ],
    quickFormula: '共存判断三步走：先看颜色，再查酸碱隐含离子，最后排查沉淀/气体/水。',
  },
  K5: {
    knowledgePointId: 'K5',
    coreConcepts: [
      '书写四步法：① 写（写出配平的化学方程式）→ ② 拆（把易溶于水且易电离的强酸、强碱、可溶性盐拆成离子）→ ③ 删（删去两侧相同的旁观离子）→ ④ 查（检查原子守恒与电荷守恒）。',
      '必须保留化学式（不可拆）的物质：单质、氧化物、难溶固体（如 CaCO3、BaSO4、AgCl、Cu(OH)2）、气体（如 CO2）、水及弱酸/弱碱（如 CH3COOH、NH3·H2O）。',
    ],
    microscopicInsight:
      '净离子方程式去除了旁观离子的干扰，直接呈现微观世界中真正发生化学键重组的那一对或几对粒子。',
    commonTraps: [
      {
        trap: '“把 CaCO3、Cu(OH)2 等难溶固体拆成离子，或者忘记删净两侧相同的旁观离子”',
        correction: '记住“易溶且强电离才拆”；删旁观离子时必须两侧以相同计量数成对消去。',
      },
      {
        trap: '“只检查原子守恒，忽略电荷守恒（如 Fe + 2 H+ = Fe3+ + H2↑）”',
        correction: '写完立刻分别计算左右两侧电荷代数和，两者必须完全相等。',
      },
    ],
    quickFormula: '写—拆—删—查；难溶、气体、水、弱电解质一律留化学式。',
  },
  K6: {
    knowledgePointId: 'K6',
    coreConcepts: [
      '离子方程式不仅表示某一个具体的化学反应，还可以表示所有同一类型的离子反应。',
      '例如 H+ + OH- = H2O 表示“强酸与强碱在溶液中反应生成可溶性盐和水”的这一类中和反应。',
      '正误判断六查：查客观事实、查拆写规则、查旁观离子是否删净、查原子守恒、查电荷守恒、查阴阳离子配比是否符合化学式组成。',
    ],
    microscopicInsight:
      '如果除 H+ + OH- = H2O 之外还伴随沉淀生成（如 H2SO4 与 Ba(OH)2 生成 BaSO4），或反应物本身不可拆（如 Cu(OH)2 或 CH3COOH），那么微观粒子变化不同，就不能套用 H+ + OH- = H2O。',
    commonTraps: [
      {
        trap: '“认为所有酸碱中和反应都能写成 H+ + OH- = H2O”',
        correction: '必须同时满足：强酸 + 强碱 + 生成可溶性盐 + 水，缺一不可。',
      },
    ],
    quickFormula: '一个离子方程式代表一类反应，套用前必须核对拆写与是否伴生沉淀。',
  },
};
