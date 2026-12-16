import { describe, expect, it } from 'vitest';
import { ionicReactionCourseBundle } from '../../content/courses/ionic-reaction/v1';
import { normalizeSpeciesFormula, parseIonicEquation } from './equationParser';
import { createCourseRepository } from './repository';
import { CONTENT_SCHEMA_VERSION } from './schemas';
import type { CourseBundle, LearningActivity, ReactionCase, Resource } from './types';
import {
  evaluateResourceGates,
  getResourceAccessPolicy,
  isResourceEligibleForFormalPath,
  validateCourseBundle,
} from './validate';

function cloneBundle(): CourseBundle {
  return JSON.parse(JSON.stringify(ionicReactionCourseBundle)) as CourseBundle;
}

function makeResource(overrides: Partial<Resource> = {}): Resource {
  return {
    id: 'RES-R1.1F-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointIds: ['K1'],
    title: 'R1.1 Follow-up 测试资源夹具',
    modality: 'interactive',
    contentLayer: 'TEXTBOOK_CORE',
    license: 'TEST-ONLY-LICENSE',
    attribution: 'TEST-ONLY-ATTRIBUTION',
    adaptationAllowed: 'no',
    redistributionAllowed: 'yes',
    commercialUseAllowed: 'no',
    intendedUse: 'embed',
    hostingMode: 'local',
    sourceUrl: 'https://resource.example.invalid/item',
    sourceStatus: 'APPROVED',
    rightsStatus: 'APPROVED',
    contentStatus: 'APPROVED',
    pedagogyStatus: 'APPROVED',
    technicalStatus: 'APPROVED',
    sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
    ...overrides,
  };
}

function makeActivity(overrides: Partial<LearningActivity> = {}): LearningActivity {
  return {
    id: 'ACT-R1.1F-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointId: 'K1',
    order: 1,
    title: 'R1.1 Follow-up 测试活动夹具',
    description: '仅用于本地嵌入门控与 Repository 一致性校验',
    activityType: 'INTERACT',
    pathScope: 'FORMAL',
    resourceIds: ['RES-R1.1F-TEST-001'],
    contentStatus: 'UNDER_CONSTRUCTION',
    contentLayer: 'TEXTBOOK_CORE',
    sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
    ...overrides,
  };
}

function makeReactionCase(overrides: Partial<ReactionCase> = {}): ReactionCase {
  return {
    id: 'REACT-R1.1F-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointIds: ['K1'],
    title: 'R1.1 Follow-up 反应案例测试夹具',
    reactants: [
      { name: '测试反应物 A', formula: 'TEST-A', state: 'AQUEOUS', stoichiometricCoefficient: 1 },
    ],
    products: [
      { name: '测试生成物 B', formula: 'TEST-B', state: 'SOLID', stoichiometricCoefficient: 1 },
    ],
    predictionOptions: ['选项 A', '选项 B'],
    macroscopicPhenomenon: '测试现象描述',
    microscopicExplanation: '测试微观解释',
    chemicalEquation: 'TEST-A = TEST-B',
    completeIonicEquation: '2 Na+ + SO4^2- + Ba2+ + 2 Cl- = BaSO4↓ + 2 Na+ + 2 Cl-',
    netIonicEquation: 'Ba2+ + SO4^2- = BaSO4↓',
    spectatorIons: [
      { formula: 'Na+', reactantSideCoefficient: 2, productSideCoefficient: 2 },
      { formula: 'Cl-', reactantSideCoefficient: 2, productSideCoefficient: 2 },
    ],
    reactionConditions: '常温水溶液',
    misconceptionIds: ['D1-CONDUCTIVITY'],
    particleModelIsSchematic: true,
    contentStatus: 'UNDER_CONSTRUCTION',
    contentLayer: 'TEXTBOOK_CORE',
    sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
    ...overrides,
  };
}

describe('LIZ-MVP-002-R1.1 Follow-up：P1-01-B 本地嵌入再分发门控', () => {
  it('embed + local 涉及本地复制与托管，仅当 redistributionAllowed=yes 时允许进入正式路径', () => {
    const allowedLocalEmbed = makeResource({
      id: 'RES-LOCAL-EMBED-YES',
      intendedUse: 'embed',
      hostingMode: 'local',
      redistributionAllowed: 'yes',
    });

    const evalYes = evaluateResourceGates(allowedLocalEmbed);
    const policyYes = getResourceAccessPolicy(allowedLocalEmbed);
    expect(evalYes.eligibleForFormalPath).toBe(true);
    expect(evalYes.intendedUsePermissionAllowed).toBe(true);
    expect(evalYes.failedGates).toEqual([]);
    expect(isResourceEligibleForFormalPath(allowedLocalEmbed)).toBe(true);
    expect(policyYes).toMatchObject({
      eligibleForFormalPath: true,
      allowEmbed: true,
      allowExternalLink: false,
      allowDownload: false,
      allowAdapt: false,
      allowHost: false,
      allowCommercialUse: false,
      allowSourceLink: true,
    });

    for (const status of ['no', 'conditional', 'unknown'] as const) {
      const deniedLocalEmbed = makeResource({
        id: `RES-LOCAL-EMBED-${status.toUpperCase()}`,
        intendedUse: 'embed',
        hostingMode: 'local',
        redistributionAllowed: status,
      });

      const evaluation = evaluateResourceGates(deniedLocalEmbed);
      const policy = getResourceAccessPolicy(deniedLocalEmbed);
      expect(evaluation.eligibleForFormalPath, status).toBe(false);
      expect(evaluation.intendedUsePermissionAllowed, status).toBe(false);
      if (status === 'unknown') {
        expect(evaluation.failedGates, status).toContain('rightsData:INCOMPLETE');
      } else {
        expect(evaluation.failedGates, status).toContain('usePermission:embed:DENIED');
      }
      expect(isResourceEligibleForFormalPath(deniedLocalEmbed), status).toBe(false);
      expect(policy, status).toMatchObject({
        eligibleForFormalPath: false,
        allowEmbed: false,
        allowExternalLink: false,
        allowDownload: false,
        allowAdapt: false,
        allowHost: false,
        allowCommercialUse: false,
        allowSourceLink: status !== 'unknown',
      });
    }
  });

  it('Repository、validateCourseBundle 与 getResourceAccessPolicy 对本地嵌入无再分发许可保持一致拦截', () => {
    const allowedLocalEmbed = makeResource({
      id: 'RES-LOCAL-OK',
      intendedUse: 'embed',
      hostingMode: 'local',
      redistributionAllowed: 'yes',
    });
    const deniedLocalEmbed = makeResource({
      id: 'RES-LOCAL-NO-REDIST',
      intendedUse: 'embed',
      hostingMode: 'local',
      redistributionAllowed: 'no',
    });

    // 正式学习活动引用禁止再分发的本地嵌入资源时必须报错
    const formalInvalidBundle = cloneBundle();
    formalInvalidBundle.resources = [allowedLocalEmbed, deniedLocalEmbed];
    formalInvalidBundle.learningActivities = [
      makeActivity({
        id: 'ACT-FORMAL-LOCAL-EMBED-DENIED',
        pathScope: 'FORMAL',
        resourceIds: [deniedLocalEmbed.id],
      }),
    ];
    const invalidResult = validateCourseBundle(formalInvalidBundle);
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.errors).toContainEqual(
      expect.objectContaining({
        code: 'RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH',
        path: 'learningActivities[0].resourceIds[0]',
      }),
    );

    // 仅在非正式路径保留时，Repository 正式路径资源列表必须排除该资源，仅返回合规资源
    const repoBundle = cloneBundle();
    repoBundle.resources = [allowedLocalEmbed, deniedLocalEmbed];
    repoBundle.learningActivities = [
      makeActivity({
        id: 'ACT-FORMAL-LOCAL-EMBED-OK',
        pathScope: 'FORMAL',
        resourceIds: [allowedLocalEmbed.id],
      }),
    ];
    const repository = createCourseRepository(repoBundle);
    expect(repository.listEligibleFormalPathResources().map((r) => r.id)).toEqual([
      allowedLocalEmbed.id,
    ]);
    expect(getResourceAccessPolicy(deniedLocalEmbed).allowEmbed).toBe(false);
  });

  it('远程嵌入不涉及本地复制，按显式 HTTPS 域名白名单控制且默认白名单为空', () => {
    const remoteEmbedNoRedist = makeResource({
      id: 'RES-REMOTE-EMBED-NO-REDIST',
      intendedUse: 'embed',
      hostingMode: 'embed',
      redistributionAllowed: 'no',
      sourceUrl: 'https://trusted.example/widget',
    });

    expect(evaluateResourceGates(remoteEmbedNoRedist).eligibleForFormalPath).toBe(false);
    expect(getResourceAccessPolicy(remoteEmbedNoRedist).allowEmbed).toBe(false);

    const allowlist = ['https://trusted.example'];
    expect(evaluateResourceGates(remoteEmbedNoRedist, allowlist).eligibleForFormalPath).toBe(true);
    expect(getResourceAccessPolicy(remoteEmbedNoRedist, allowlist).allowEmbed).toBe(true);
  });
});

describe('LIZ-MVP-002-R1.1 Follow-up：P1-03-A 结构化离子方程式解析与旁观离子核验', () => {
  it('equationParser 正确拆分反应物/生成物、保护离子电荷 +、提取计量系数并累加同侧重复粒子', () => {
    expect(normalizeSpeciesFormula('  Na+(aq)  ')).toBe('Na+');
    expect(normalizeSpeciesFormula('BaSO4(s)↓')).toBe('BaSO4');
    expect(normalizeSpeciesFormula('CO2(g)↑')).toBe('CO2');

    const parsed = parseIonicEquation(
      '2 Na+(aq) + SO4^2-(aq) + Ba2+(aq) + 2Cl-(aq) → BaSO4↓ + 2Na+ + Cl- + Cl-',
    );
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.equation.reactants.get('Na+')).toBe(2);
      expect(parsed.equation.reactants.get('SO4^2-')).toBe(1);
      expect(parsed.equation.reactants.get('Ba2+')).toBe(1);
      expect(parsed.equation.reactants.get('Cl-')).toBe(2);
      expect(parsed.equation.products.get('BaSO4')).toBe(1);
      expect(parsed.equation.products.get('Na+')).toBe(2);
      expect(parsed.equation.products.get('Cl-')).toBe(2);
    }

    const reversible = parseIonicEquation('H+ + OH- ⇌ H2O');
    expect(reversible.ok).toBe(true);
    if (reversible.ok) {
      expect(reversible.equation.reactants.get('H+')).toBe(1);
      expect(reversible.equation.reactants.get('OH-')).toBe(1);
      expect(reversible.equation.products.get('H2O')).toBe(1);
    }

    // 非法方程式格式均应返回 ok=false
    for (const invalidEq of [
      'A + B',
      'A = B = C',
      'A + B =',
      '= C + D',
      'A + + B = C',
      '0 Na+ + H+ = H+',
      '-2 Na+ + H+ = H+',
      '1.5 Na+ + H+ = H+',
      'Na+ Cl- = NaCl',
    ]) {
      expect(parseIonicEquation(invalidEq).ok, invalidEq).toBe(false);
    }
  });

  it('拦截单侧重复欺骗、实际系数与声明系数不符、两侧实际系数不相等与非法格式', () => {
    // 1. 单侧重复欺骗：左侧出现 2 次 SPECTATOR-A，右侧缺失，旧 countOccurrences===2 会误放行
    const oneSideDuplicate = cloneBundle();
    oneSideDuplicate.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'SPECTATOR-A + SPECTATOR-A + TEST-A = TEST-B',
        netIonicEquation: 'TEST-A = TEST-B',
        spectatorIons: [
          { formula: 'SPECTATOR-A', reactantSideCoefficient: 1, productSideCoefficient: 1 },
        ],
      }),
    ];
    expect(validateCourseBundle(oneSideDuplicate).errors).toContainEqual(
      expect.objectContaining({
        code: 'REACTION_SPECTATOR_ION_BOTH_SIDES_MISSING',
        path: 'reactionCases[0].completeIonicEquation',
      }),
    );

    // 2. 完整离子方程式两侧实际系数不相等（左侧 2 Na+，右侧 1 Na+）
    const actualSidesUnequal = cloneBundle();
    actualSidesUnequal.reactionCases = [
      makeReactionCase({
        completeIonicEquation: '2 Na+ + H+ + OH- = H2O + Na+',
        netIonicEquation: 'H+ + OH- = H2O',
        spectatorIons: [{ formula: 'Na+', reactantSideCoefficient: 1, productSideCoefficient: 1 }],
      }),
    ];
    expect(validateCourseBundle(actualSidesUnequal).errors).toContainEqual(
      expect.objectContaining({
        code: 'REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH',
        path: 'reactionCases[0].completeIonicEquation',
      }),
    );

    // 3. 完整离子方程式两侧均为 2 Na+，但手工声明系数为 1 / 1
    const declaredVsActualMismatch = cloneBundle();
    declaredVsActualMismatch.reactionCases = [
      makeReactionCase({
        completeIonicEquation: '2 Na+ + H+ + OH- = H2O + 2 Na+',
        netIonicEquation: 'H+ + OH- = H2O',
        spectatorIons: [{ formula: 'Na+', reactantSideCoefficient: 1, productSideCoefficient: 1 }],
      }),
    ];
    expect(validateCourseBundle(declaredVsActualMismatch).errors).toContainEqual(
      expect.objectContaining({
        code: 'REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH',
        path: 'reactionCases[0].spectatorIons[0]',
      }),
    );

    // 4. 多旁观离子不同系数时，任一离子系数填错必须拦截
    const multiSpectatorMismatch = cloneBundle();
    multiSpectatorMismatch.reactionCases = [
      makeReactionCase({
        completeIonicEquation: '2 Na+ + SO4^2- + Ba2+ + 2 Cl- = BaSO4↓ + 2 Na+ + 2 Cl-',
        netIonicEquation: 'Ba2+ + SO4^2- = BaSO4↓',
        spectatorIons: [
          { formula: 'Na+', reactantSideCoefficient: 2, productSideCoefficient: 2 },
          { formula: 'Cl-', reactantSideCoefficient: 1, productSideCoefficient: 1 },
        ],
      }),
    ];
    expect(validateCourseBundle(multiSpectatorMismatch).errors).toContainEqual(
      expect.objectContaining({
        code: 'REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH',
        path: 'reactionCases[0].spectatorIons[1]',
      }),
    );

    // 5. 带状态标注重复声明同一旁观离子（Na+ 与 Na+(aq)）
    const normalizedDuplicate = cloneBundle();
    normalizedDuplicate.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'Na+ + H+ + OH- = H2O + Na+',
        netIonicEquation: 'H+ + OH- = H2O',
        spectatorIons: [
          { formula: 'Na+', reactantSideCoefficient: 1, productSideCoefficient: 1 },
          { formula: 'Na+(aq)', reactantSideCoefficient: 1, productSideCoefficient: 1 },
        ],
      }),
    ];
    expect(validateCourseBundle(normalizedDuplicate).errors).toContainEqual(
      expect.objectContaining({
        code: 'REACTION_SPECTATOR_ION_DUPLICATE',
        path: 'reactionCases[0].spectatorIons',
      }),
    );

    // 6. 无法结构化解析的方程式格式
    const invalidFormat = cloneBundle();
    invalidFormat.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'Na+ + Cl- 缺少等号',
        netIonicEquation: 'H+ + OH- = H2O',
        spectatorIons: [],
      }),
    ];
    expect(validateCourseBundle(invalidFormat).errors).toContainEqual(
      expect.objectContaining({
        code: 'REACTION_EQUATION_FORMAT_INVALID',
        path: 'reactionCases[0].completeIonicEquation',
      }),
    );
  });

  it('消除子串误判（Cl- vs ClO3-、H+ vs NH4+）并正确支持多旁观离子与同侧重复合并', () => {
    // 1. 完整离子方程式右侧仅含 ClO3- 不含 Cl-，不得被子串误判为存在 Cl-
    const substringTrickComplete = cloneBundle();
    substringTrickComplete.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'Cl- + Ag+ + ClO3- = AgCl↓ + ClO3-',
        netIonicEquation: 'Ag+ + Cl- = AgCl↓',
        spectatorIons: [{ formula: 'Cl-', reactantSideCoefficient: 1, productSideCoefficient: 1 }],
      }),
    ];
    const trickErrors = validateCourseBundle(substringTrickComplete).errors;
    expect(trickErrors).toContainEqual(
      expect.objectContaining({
        code: 'REACTION_SPECTATOR_ION_BOTH_SIDES_MISSING',
        path: 'reactionCases[0].completeIonicEquation',
      }),
    );
    expect(trickErrors).toContainEqual(
      expect.objectContaining({
        code: 'REACTION_NET_IONIC_CONTAINS_SPECTATOR',
        path: 'reactionCases[0].netIonicEquation',
      }),
    );

    // 2. 净离子方程式含 ClO3- 但不含旁观离子 Cl- 时，不得触发子串误报
    const substringSafeNet = cloneBundle();
    substringSafeNet.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'Na+ + Cl- + H+ + OH- + ClO3- = H2O + Na+ + Cl- + ClO3-',
        netIonicEquation: 'H+ + OH- + ClO3- = H2O + ClO3-',
        spectatorIons: [
          { formula: 'Na+', reactantSideCoefficient: 1, productSideCoefficient: 1 },
          { formula: 'Cl-', reactantSideCoefficient: 1, productSideCoefficient: 1 },
        ],
      }),
    ];
    expect(validateCourseBundle(substringSafeNet).valid).toBe(true);

    // 3. 多旁观离子、不同系数且同侧重复合并计数（Na+ + Na+ === 2 Na+）
    const validMultiAndRepeated = cloneBundle();
    validMultiAndRepeated.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'Na+ + Na+ + SO4^2- + Ba2+ + 2 Cl- = BaSO4↓ + 2 Na+ + 2 Cl-',
        netIonicEquation: 'Ba2+ + SO4^2- = BaSO4↓',
        spectatorIons: [
          { formula: 'Na+', reactantSideCoefficient: 2, productSideCoefficient: 2 },
          { formula: 'Cl-', reactantSideCoefficient: 2, productSideCoefficient: 2 },
        ],
      }),
    ];
    expect(validateCourseBundle(validMultiAndRepeated).valid).toBe(true);
    expect(CONTENT_SCHEMA_VERSION).toBe('3.0.0');
  });
});
