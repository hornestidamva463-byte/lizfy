import { ionicReactionCourseBundle } from '../../content/courses/ionic-reaction/v1';
import { createCourseRepository } from './repository';
import {
  ChemicalSpeciesSchema,
  IsoDateSchema,
  ReactionCaseSchema,
  ResourceSchema,
  SemverSchema,
} from './schemas';
import type {
  CourseBundle,
  KnowledgePoint,
  LearningActivity,
  Question,
  ReactionCase,
  Resource,
} from './types';
import {
  ContentValidationError,
  EMBED_DOMAIN_ALLOWLIST,
  evaluateResourceGates,
  getResourceAccessPolicy,
  isEmbedUrlAllowed,
  parseCourseBundle,
  validateCourseBundle,
} from './validate';

function cloneBundle(): CourseBundle {
  return JSON.parse(JSON.stringify(ionicReactionCourseBundle)) as CourseBundle;
}

function makeResource(overrides: Partial<Resource> = {}): Resource {
  return {
    id: 'RES-R1-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointIds: ['K1'],
    title: '测试资源（仅测试夹具）',
    modality: 'interactive',
    contentLayer: 'TEXTBOOK_CORE',
    // 仅用于测试夹具的明确占位许可信息，不代表任何真实资源。
    license: 'TEST-ONLY-LICENSE',
    attribution: 'TEST-ONLY-ATTRIBUTION',
    adaptationAllowed: 'no',
    redistributionAllowed: 'yes',
    commercialUseAllowed: 'no',
    intendedUse: 'embed',
    hostingMode: 'local',
    sourceStatus: 'APPROVED',
    rightsStatus: 'APPROVED',
    contentStatus: 'APPROVED',
    pedagogyStatus: 'APPROVED',
    technicalStatus: 'APPROVED',
    sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
    ...overrides,
  };
}

function makeQuestion(overrides: Partial<Question> = {}): Question {
  return {
    id: 'Q-R1-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointId: 'K1',
    type: 'SINGLE_CHOICE',
    difficulty: 'BASIC',
    stem: '测试题干（仅用于校验器测试）',
    options: [
      { id: 'A', text: '选项 A' },
      { id: 'B', text: '选项 B' },
    ],
    correctAnswer: 'A',
    explanation: '测试解析（仅用于校验器测试）',
    misconceptionIds: ['D1-CONDUCTIVITY'],
    scoringRule: { mode: 'EXACT', maxScore: 1 },
    contentStatus: 'UNDER_CONSTRUCTION',
    contentLayer: 'TEXTBOOK_CORE',
    sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
    ...overrides,
  };
}

function makeActivity(overrides: Partial<LearningActivity> = {}): LearningActivity {
  return {
    id: 'ACT-R1-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointId: 'K1',
    order: 1,
    title: '测试学习活动（仅测试夹具）',
    description: '仅用于校验器测试',
    activityType: 'INTERACT',
    pathScope: 'FORMAL',
    resourceIds: ['RES-R1-TEST-001'],
    contentStatus: 'UNDER_CONSTRUCTION',
    contentLayer: 'TEXTBOOK_CORE',
    sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
    ...overrides,
  };
}

function makeReactionCase(overrides: Partial<ReactionCase> = {}): ReactionCase {
  return {
    id: 'RC-R1-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointIds: ['K1'],
    title: '测试反应案例（仅测试夹具，不代表真实化学反应）',
    reactants: [
      {
        name: '测试反应物 A',
        formula: 'TEST-A',
        state: 'AQUEOUS',
        stoichiometricCoefficient: 1,
      },
    ],
    products: [
      {
        name: '测试生成物 B',
        formula: 'TEST-B',
        state: 'SOLID',
        stoichiometricCoefficient: 1,
      },
    ],
    predictionOptions: ['测试预测选项 A', '测试预测选项 B'],
    macroscopicPhenomenon: '测试宏观现象（仅夹具）',
    microscopicExplanation: '测试微观粒子变化说明（仅夹具）',
    chemicalEquation: 'TEST-A = TEST-B',
    completeIonicEquation: 'SPECTATOR-A + TEST-A = TEST-B + SPECTATOR-A',
    netIonicEquation: 'TEST-A = TEST-B',
    spectatorIons: [
      {
        formula: 'SPECTATOR-A',
        reactantSideCoefficient: 1,
        productSideCoefficient: 1,
      },
    ],
    reactionConditions: '测试反应条件（仅夹具）',
    misconceptionIds: ['D1-CONDUCTIVITY'],
    particleModelIsSchematic: true,
    contentStatus: 'UNDER_CONSTRUCTION',
    contentLayer: 'TEXTBOOK_CORE',
    sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
    ...overrides,
  };
}

function makeEnrichedBundle(): CourseBundle {
  const bundle = cloneBundle();
  bundle.questions = [makeQuestion()];
  bundle.resources = [makeResource()];
  bundle.learningActivities = [makeActivity()];
  bundle.reactionCases = [makeReactionCase()];
  return bundle;
}

function errorCodes(bundle: CourseBundle): string[] {
  return validateCourseBundle(bundle).errors.map((issue) => issue.code);
}

describe('LIZ-MVP-002-R1 数据契约对齐与资源门控', () => {
  it('R1-P1-01 license=未明确/unknown 时禁止 rightsStatus=APPROVED', () => {
    for (const license of ['未明确', 'unknown']) {
      const resource = makeResource({ license });
      const evaluation = evaluateResourceGates(resource);
      expect(evaluation.rightsApproved).toBe(false);
      expect(evaluation.rightsDataComplete).toBe(false);
      expect(evaluation.eligibleForFormalPath).toBe(false);
      expect(evaluation.failedGates).toEqual(
        expect.arrayContaining(['rightsStatus:APPROVED', 'rightsData:INCOMPLETE']),
      );
      expect(getResourceAccessPolicy(resource).eligibleForFormalPath).toBe(false);

      const bundle = cloneBundle();
      bundle.resources = [resource];
      const result = validateCourseBundle(bundle);
      expect(result.valid).toBe(false);
      expect(
        result.errors.some(
          (issue) => issue.code === 'RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL',
        ),
      ).toBe(true);
      expect(result.errors.some((issue) => issue.code === 'RESOURCE_RIGHTS_DATA_INCOMPLETE')).toBe(
        true,
      );
      expect(() => createCourseRepository(bundle)).toThrow(ContentValidationError);
    }
  });

  it('R1-P1-01 rightsStatus=APPROVED 时署名与许可权限字段必须完整', () => {
    const incompleteCases: Array<Partial<Resource>> = [
      { attribution: 'unknown' },
      { adaptationAllowed: 'unknown' },
      { redistributionAllowed: 'unknown' },
      { commercialUseAllowed: 'unknown' },
    ];
    for (const incompleteCase of incompleteCases) {
      const resource = makeResource(incompleteCase);
      const evaluation = evaluateResourceGates(resource);
      expect(evaluation.rightsApproved).toBe(false);
      expect(evaluation.rightsDataComplete).toBe(false);
      expect(evaluation.eligibleForFormalPath).toBe(false);

      const bundle = cloneBundle();
      bundle.resources = [resource];
      expect(errorCodes(bundle)).toContain('RESOURCE_RIGHTS_DATA_INCOMPLETE');
    }
  });

  it('R1-P1-01 资源来源审核状态必须与 SourceReference 状态一致', () => {
    const approvedWithPendingSource = cloneBundle();
    approvedWithPendingSource.resources = [
      makeResource({ sourceStatus: 'APPROVED', sourceIds: ['SRC-TEXTBOOK-BASELINE'] }),
    ];
    expect(errorCodes(approvedWithPendingSource)).toContain('RESOURCE_SOURCE_STATUS_MISMATCH');

    const pendingWithVerifiedSource = cloneBundle();
    pendingWithVerifiedSource.resources = [
      makeResource({
        sourceStatus: 'PENDING',
        rightsStatus: 'RIGHTS_PENDING',
        sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
      }),
    ];
    expect(errorCodes(pendingWithVerifiedSource)).toContain('RESOURCE_SOURCE_STATUS_MISMATCH');

    const pendingWithPendingSource = cloneBundle();
    pendingWithPendingSource.resources = [
      makeResource({
        sourceStatus: 'PENDING',
        rightsStatus: 'RIGHTS_PENDING',
        sourceIds: ['SRC-TEXTBOOK-BASELINE'],
      }),
    ];
    const result = validateCourseBundle(pendingWithPendingSource);
    expect(result.errors.some((issue) => issue.code === 'RESOURCE_SOURCE_STATUS_MISMATCH')).toBe(
      false,
    );
    expect(result.valid).toBe(true);
  });

  it('R1-P1-01 来源 REJECTED 时禁止外链、下载、嵌入、改编与托管', () => {
    for (const intendedUse of ['link', 'embed', 'download', 'adapt', 'host'] as const) {
      const resource = makeResource({
        sourceStatus: 'REJECTED',
        sourceIds: ['SRC-TEXTBOOK-BASELINE'],
        sourceUrl: 'https://resource.example.invalid/item',
        intendedUse,
        hostingMode: intendedUse === 'host' ? 'local' : 'external-link',
        adaptationAllowed: 'yes',
        redistributionAllowed: 'yes',
      });
      const policy = getResourceAccessPolicy(resource);
      expect(policy.eligibleForFormalPath).toBe(false);
      expect(policy.allowExternalLink).toBe(false);
      expect(policy.allowEmbed).toBe(false);
      expect(policy.allowDownload).toBe(false);
      expect(policy.allowAdapt).toBe(false);
      expect(policy.allowHost).toBe(false);
    }

    const bundle = cloneBundle();
    bundle.resources = [
      makeResource({
        sourceStatus: 'REJECTED',
        sourceIds: ['SRC-TEXTBOOK-BASELINE'],
      }),
    ];
    bundle.learningActivities = [makeActivity()];
    expect(errorCodes(bundle)).toContain('RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH');
  });

  it('R1-P1-01 RIGHTS_PENDING 时禁止正式路径、下载、嵌入、改编与托管，仅保留来源链接', () => {
    for (const intendedUse of ['link', 'embed', 'download', 'adapt', 'host'] as const) {
      const resource = makeResource({
        rightsStatus: 'RIGHTS_PENDING',
        sourceUrl: 'https://resource.example.invalid/item',
        intendedUse,
        hostingMode: intendedUse === 'host' ? 'local' : 'embed',
        adaptationAllowed: 'yes',
        redistributionAllowed: 'yes',
      });
      const evaluation = evaluateResourceGates(resource);
      expect(evaluation.eligibleForFormalPath).toBe(false);
      expect(evaluation.rightsPending).toBe(true);
      const policy = getResourceAccessPolicy(resource, ['https://resource.example.invalid']);
      expect(policy.eligibleForFormalPath).toBe(false);
      expect(policy.allowExternalLink).toBe(false);
      expect(policy.allowDownload).toBe(false);
      expect(policy.allowEmbed).toBe(false);
      expect(policy.allowAdapt).toBe(false);
      expect(policy.allowHost).toBe(false);
      expect(policy.allowCommercialUse).toBe(false);
      expect(policy.allowSourceLink).toBe(true);
    }

    const bundle = cloneBundle();
    bundle.resources = [makeResource({ rightsStatus: 'RIGHTS_PENDING' })];
    bundle.learningActivities = [makeActivity()];
    expect(errorCodes(bundle)).toContain('RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH');
  });

  it('R1-P1-01 外链、嵌入、下载、改编与托管区分各自许可条件', () => {
    const linkOnly = makeResource({
      intendedUse: 'link',
      hostingMode: 'external-link',
      sourceUrl: 'https://resource.example.invalid/item',
    });
    expect(getResourceAccessPolicy(linkOnly)).toMatchObject({
      eligibleForFormalPath: true,
      allowExternalLink: true,
      allowEmbed: false,
      allowDownload: false,
      allowAdapt: false,
      allowHost: false,
    });

    const downloadAllowed = makeResource({
      intendedUse: 'download',
      redistributionAllowed: 'yes',
    });
    expect(getResourceAccessPolicy(downloadAllowed)).toMatchObject({
      allowDownload: true,
      allowEmbed: false,
      allowAdapt: false,
      allowHost: false,
    });

    const downloadDenied = makeResource({
      intendedUse: 'download',
      redistributionAllowed: 'conditional',
    });
    expect(getResourceAccessPolicy(downloadDenied).allowDownload).toBe(false);

    const adaptAllowed = makeResource({
      intendedUse: 'adapt',
      adaptationAllowed: 'yes',
    });
    expect(getResourceAccessPolicy(adaptAllowed)).toMatchObject({
      allowAdapt: true,
      allowDownload: false,
      allowEmbed: false,
      allowHost: false,
    });

    const adaptDenied = makeResource({
      intendedUse: 'adapt',
      adaptationAllowed: 'no',
    });
    expect(getResourceAccessPolicy(adaptDenied).allowAdapt).toBe(false);

    const hostAllowed = makeResource({
      intendedUse: 'host',
      hostingMode: 'local',
      redistributionAllowed: 'yes',
    });
    expect(getResourceAccessPolicy(hostAllowed)).toMatchObject({
      allowHost: true,
      allowDownload: false,
      allowEmbed: false,
      allowAdapt: false,
    });

    const hostDenied = makeResource({
      intendedUse: 'host',
      hostingMode: 'third-party-host',
      redistributionAllowed: 'yes',
    });
    expect(getResourceAccessPolicy(hostDenied).allowHost).toBe(false);

    const commercialDenied = makeResource({ commercialUseAllowed: 'no' });
    expect(getResourceAccessPolicy(commercialDenied).allowCommercialUse).toBe(false);
    const commercialAllowed = makeResource({ commercialUseAllowed: 'yes' });
    expect(getResourceAccessPolicy(commercialAllowed).allowCommercialUse).toBe(true);
  });

  it('R1-P1-01 外部嵌入必须匹配 HTTPS 域名白名单，不能仅凭 HTTPS URL 允许', () => {
    expect(EMBED_DOMAIN_ALLOWLIST).toEqual([]);
    expect(isEmbedUrlAllowed('https://trusted.example/embed')).toBe(false);
    expect(isEmbedUrlAllowed('https://trusted.example/embed', ['https://trusted.example'])).toBe(
      true,
    );
    expect(isEmbedUrlAllowed('https://trusted.example/embed', ['https://other.example'])).toBe(
      false,
    );
    expect(isEmbedUrlAllowed('http://trusted.example/embed', ['http://trusted.example'])).toBe(
      false,
    );

    const approvedRemoteEmbed = makeResource({
      intendedUse: 'embed',
      hostingMode: 'embed',
      sourceUrl: 'https://trusted.example/embed',
    });
    expect(getResourceAccessPolicy(approvedRemoteEmbed)).toMatchObject({
      eligibleForFormalPath: false,
      allowEmbed: false,
    });
    expect(getResourceAccessPolicy(approvedRemoteEmbed, ['https://trusted.example'])).toMatchObject(
      {
        eligibleForFormalPath: true,
        allowEmbed: true,
      },
    );
    expect(getResourceAccessPolicy(approvedRemoteEmbed, ['https://other.example'])).toMatchObject({
      eligibleForFormalPath: false,
      allowEmbed: false,
    });

    const localEmbed = makeResource({ intendedUse: 'embed', hostingMode: 'local' });
    expect(getResourceAccessPolicy(localEmbed).allowEmbed).toBe(true);
  });

  it('R1-P1-01 Resource Schema 映射署名与改编/再分发/商业使用许可字段', () => {
    expect(ResourceSchema.safeParse(makeResource()).success).toBe(true);

    const missingAttribution = makeResource();
    const withoutAttribution = { ...missingAttribution };
    delete (withoutAttribution as Partial<Resource>).attribution;
    expect(ResourceSchema.safeParse(withoutAttribution).success).toBe(false);

    expect(
      ResourceSchema.safeParse({
        ...makeResource(),
        adaptationAllowed: 'maybe',
      }).success,
    ).toBe(false);
    expect(
      ResourceSchema.safeParse(
        makeResource({
          discoveredAt: '2026-02-29',
        }),
      ).success,
    ).toBe(false);
    expect(
      ResourceSchema.safeParse(
        makeResource({
          discoveredAt: '2026-02-28',
          lastCheckedAt: '2026-03-01',
        }),
      ).success,
    ).toBe(true);
  });

  it('R1-P1-02 Repository 深层不可变，且不冻结调用方输入', () => {
    const input = makeEnrichedBundle();
    expect(Object.isFrozen(input)).toBe(false);
    expect(Object.isFrozen(input.course)).toBe(false);
    expect(Object.isFrozen(input.knowledgePoints[0].objectives)).toBe(false);
    expect(Object.isFrozen(input.resources[0])).toBe(false);

    const parsed = parseCourseBundle(input);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed.course)).toBe(true);
    expect(Object.isFrozen(input)).toBe(false);

    const repository = createCourseRepository(input);
    expect(Object.isFrozen(input)).toBe(false);
    expect(Object.isFrozen(input.course)).toBe(false);
    expect(Object.isFrozen(input.knowledgePoints[0].objectives)).toBe(false);

    const course = repository.getCourse();
    expect(Object.isFrozen(course)).toBe(true);
    expect(Object.isFrozen(course.textbook)).toBe(true);
    expect(Object.isFrozen(course.knowledgePointIds)).toBe(true);
    const mutableCourse = course as unknown as { title: string; knowledgePointIds: string[] };
    expect(() => {
      mutableCourse.title = 'MUTATED';
    }).toThrow(TypeError);
    expect(() => {
      mutableCourse.knowledgePointIds.push('K9');
    }).toThrow(TypeError);

    const knowledgePoint = repository.getKnowledgePoint('K1');
    expect(knowledgePoint).toBeDefined();
    expect(Object.isFrozen(knowledgePoint)).toBe(true);
    expect(Object.isFrozen(knowledgePoint?.objectives)).toBe(true);
    expect(Object.isFrozen(knowledgePoint?.sourceIds)).toBe(true);
    const mutableKnowledgePoint = knowledgePoint as unknown as {
      title: string;
      objectives: string[];
    };
    expect(() => {
      mutableKnowledgePoint.title = 'MUTATED';
    }).toThrow(TypeError);
    expect(() => {
      mutableKnowledgePoint.objectives.push('MUTATED');
    }).toThrow(TypeError);

    const points = repository.listKnowledgePoints() as unknown as KnowledgePoint[];
    expect(Object.isFrozen(points)).toBe(true);
    expect(() => points.push(points[0])).toThrow(TypeError);
    const orderedPoints = repository.getOrderedKnowledgePoints() as unknown as KnowledgePoint[];
    expect(Object.isFrozen(orderedPoints)).toBe(true);
    expect(() => orderedPoints.pop()).toThrow(TypeError);

    const misconceptions = repository.listMisconceptions();
    expect(Object.isFrozen(misconceptions)).toBe(true);
    expect(Object.isFrozen(misconceptions[0])).toBe(true);
    expect(Object.isFrozen(misconceptions[0].relatedKnowledgePointIds)).toBe(true);

    const questionsByKp = repository.listQuestionsByKnowledgePoint('K1');
    expect(questionsByKp).toHaveLength(1);
    expect(Object.isFrozen(questionsByKp)).toBe(true);
    expect(Object.isFrozen(questionsByKp[0])).toBe(true);
    expect(Object.isFrozen(questionsByKp[0].options)).toBe(true);
    expect(() => {
      (questionsByKp as unknown as unknown[]).push({});
    }).toThrow(TypeError);

    const question = repository.getQuestion('Q-R1-TEST-001');
    expect(Object.isFrozen(question)).toBe(true);
    expect(Object.isFrozen(question?.options[0])).toBe(true);

    const resources = repository.listResources();
    expect(Object.isFrozen(resources)).toBe(true);
    expect(Object.isFrozen(resources[0])).toBe(true);
    const resource = repository.getResource('RES-R1-TEST-001');
    expect(Object.isFrozen(resource)).toBe(true);
    const eligibleResources = repository.listEligibleFormalPathResources();
    expect(eligibleResources).toHaveLength(1);
    expect(Object.isFrozen(eligibleResources)).toBe(true);
    expect(() => {
      (eligibleResources as unknown as Resource[]).pop();
    }).toThrow(TypeError);

    const activities = repository.listLearningActivities();
    expect(Object.isFrozen(activities)).toBe(true);
    const activitiesByKp = repository.listLearningActivitiesByKnowledgePoint('K1');
    expect(activitiesByKp).toHaveLength(1);
    expect(Object.isFrozen(activitiesByKp)).toBe(true);
    expect(Object.isFrozen(activitiesByKp[0])).toBe(true);
    expect(() => {
      (activitiesByKp as unknown as LearningActivity[]).pop();
    }).toThrow(TypeError);

    const reactionCases = repository.listReactionCases();
    expect(Object.isFrozen(reactionCases)).toBe(true);
    expect(Object.isFrozen(reactionCases[0])).toBe(true);
    expect(Object.isFrozen(reactionCases[0].reactants)).toBe(true);
    expect(Object.isFrozen(reactionCases[0].reactants[0])).toBe(true);

    const sourceReferences = repository.listSourceReferences();
    expect(Object.isFrozen(sourceReferences)).toBe(true);
    expect(Object.isFrozen(sourceReferences[0])).toBe(true);

    const validation = repository.getValidationResult();
    expect(Object.isFrozen(validation)).toBe(true);
    expect(Object.isFrozen(validation.issues)).toBe(true);
    expect(Object.isFrozen(validation.errors)).toBe(true);
    expect(Object.isFrozen(validation.warnings)).toBe(true);
    expect(Object.isFrozen(validation.warnings[0])).toBe(true);
    expect(() => {
      (validation.warnings as unknown as unknown[]).push({});
    }).toThrow(TypeError);

    input.course.title = 'MUTATED INPUT';
    input.knowledgePoints[0].objectives.push('MUTATED INPUT');
    input.resources[0].title = 'MUTATED INPUT';
    input.reactionCases[0].title = 'MUTATED INPUT';
    expect(repository.getCourse().title).toBe(ionicReactionCourseBundle.course.title);
    expect(repository.getKnowledgePoint('K1')?.objectives).toEqual(
      ionicReactionCourseBundle.knowledgePoints[0].objectives,
    );
    expect(repository.getResource('RES-R1-TEST-001')?.title).toBe('测试资源（仅测试夹具）');
    expect(repository.listReactionCases()[0].title).toBe(
      '测试反应案例（仅测试夹具，不代表真实化学反应）',
    );
  });

  it('R1-P1-03 ReactionCase 结构化计量与完整/净离子方程式语义', () => {
    expect(
      ChemicalSpeciesSchema.safeParse({
        name: '测试物种',
        formula: 'TEST-A',
        state: 'AQUEOUS',
      }).success,
    ).toBe(false);
    expect(
      ChemicalSpeciesSchema.safeParse({
        name: '测试物种',
        formula: 'TEST-A',
        state: 'AQUEOUS',
        stoichiometricCoefficient: 0,
      }).success,
    ).toBe(false);
    expect(
      ChemicalSpeciesSchema.safeParse({
        name: '测试物种',
        formula: 'TEST-A',
        state: 'AQUEOUS',
        stoichiometricCoefficient: 1.5,
      }).success,
    ).toBe(false);
    expect(
      ChemicalSpeciesSchema.safeParse({
        name: '测试物种',
        formula: 'TEST-A',
        state: 'AQUEOUS',
        stoichiometricCoefficient: 2,
      }).success,
    ).toBe(true);

    const validReactionCase = makeReactionCase();
    expect(ReactionCaseSchema.safeParse(validReactionCase).success).toBe(true);
    expect(
      ReactionCaseSchema.safeParse({
        ...validReactionCase,
        ionicEquation: 'TEST-A = TEST-B',
      }).success,
    ).toBe(false);

    const validBundle = makeEnrichedBundle();
    const validErrors = validateCourseBundle(validBundle).errors.filter((issue) =>
      issue.path.startsWith('reactionCases'),
    );
    expect(validErrors).toEqual([]);

    const missingSpectatorBundle = makeEnrichedBundle();
    missingSpectatorBundle.reactionCases = [
      makeReactionCase({ completeIonicEquation: 'TEST-A = TEST-B' }),
    ];
    expect(errorCodes(missingSpectatorBundle)).toContain('REACTION_SPECTATOR_ION_MISMATCH');

    const netContainsSpectatorBundle = makeEnrichedBundle();
    netContainsSpectatorBundle.reactionCases = [
      makeReactionCase({ netIonicEquation: 'SPECTATOR-A + TEST-A = TEST-B + SPECTATOR-A' }),
    ];
    expect(errorCodes(netContainsSpectatorBundle)).toContain(
      'REACTION_NET_IONIC_CONTAINS_SPECTATOR',
    );

    const identicalEquationsBundle = makeEnrichedBundle();
    identicalEquationsBundle.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'SPECTATOR-A + TEST-A = TEST-B',
        netIonicEquation: 'SPECTATOR-A + TEST-A = TEST-B',
      }),
    ];
    expect(errorCodes(identicalEquationsBundle)).toContain('REACTION_EQUATIONS_NOT_DISTINGUISHED');

    expect(ionicReactionCourseBundle.reactionCases).toHaveLength(6);
  });

  it('R1-P2 SemVer 完整校验与真实日历日期校验', () => {
    for (const version of [
      '1.0.0',
      '0.1.0',
      '1.2.3-alpha.1',
      '1.2.3+build.5',
      '1.2.3-rc.1+exp.sha.5114f85',
    ]) {
      expect(SemverSchema.safeParse(version).success, version).toBe(true);
    }
    for (const version of ['01.0.0', '1.0', '1.0.0.0', 'v1.0.0', '1.0.0-', '1.0.0+', '1.0.0-01']) {
      expect(SemverSchema.safeParse(version).success, version).toBe(false);
    }

    for (const date of ['2026-12-16', '2024-02-29', '2026-04-30']) {
      expect(IsoDateSchema.safeParse(date).success, date).toBe(true);
    }
    for (const date of [
      '2026-02-29',
      '2026-02-30',
      '2026-04-31',
      '2026-13-01',
      '2026-00-10',
      '2026-1-01',
    ]) {
      expect(IsoDateSchema.safeParse(date).success, date).toBe(false);
    }
  });

  it('R1-P2 题目选项 ID 唯一且选择题答案引用真实选项', () => {
    const duplicateOptionBundle = cloneBundle();
    duplicateOptionBundle.questions = [
      makeQuestion({
        options: [
          { id: 'A', text: '选项 A' },
          { id: 'A', text: '重复选项 A' },
        ],
      }),
    ];
    expect(errorCodes(duplicateOptionBundle)).toContain('QUESTION_OPTION_DUPLICATE_ID');

    const singleInvalidBundle = cloneBundle();
    singleInvalidBundle.questions = [makeQuestion({ correctAnswer: 'C' })];
    expect(errorCodes(singleInvalidBundle)).toContain('QUESTION_CORRECT_ANSWER_INVALID');

    const singleArrayAnswerBundle = cloneBundle();
    singleArrayAnswerBundle.questions = [makeQuestion({ correctAnswer: ['A'] })];
    expect(errorCodes(singleArrayAnswerBundle)).toContain('QUESTION_CORRECT_ANSWER_INVALID');

    const multipleValidBundle = cloneBundle();
    multipleValidBundle.questions = [
      makeQuestion({ type: 'MULTIPLE_CHOICE', correctAnswer: ['A', 'B'] }),
    ];
    expect(
      validateCourseBundle(multipleValidBundle).errors.filter((issue) =>
        issue.path.startsWith('questions'),
      ),
    ).toEqual([]);

    const multipleInvalidReferenceBundle = cloneBundle();
    multipleInvalidReferenceBundle.questions = [
      makeQuestion({ type: 'MULTIPLE_CHOICE', correctAnswer: ['A', 'C'] }),
    ];
    expect(errorCodes(multipleInvalidReferenceBundle)).toContain('QUESTION_CORRECT_ANSWER_INVALID');

    const multipleDuplicateAnswerBundle = cloneBundle();
    multipleDuplicateAnswerBundle.questions = [
      makeQuestion({ type: 'MULTIPLE_CHOICE', correctAnswer: ['A', 'A'] }),
    ];
    expect(errorCodes(multipleDuplicateAnswerBundle)).toContain('QUESTION_CORRECT_ANSWER_INVALID');

    const insufficientOptionsBundle = cloneBundle();
    insufficientOptionsBundle.questions = [
      makeQuestion({
        options: [{ id: 'A', text: '唯一选项' }],
        correctAnswer: 'A',
      }),
    ];
    expect(errorCodes(insufficientOptionsBundle)).toContain('QUESTION_OPTIONS_INSUFFICIENT');

    // 尚未定义结构化答案契约的题型只保留通用文本/评分字段，不编造复杂评分规则。
    const shortAnswerBundle = cloneBundle();
    shortAnswerBundle.questions = [
      makeQuestion({
        type: 'SHORT_ANSWER',
        options: [],
        correctAnswer: '测试答案（仅夹具）',
      }),
    ];
    expect(
      validateCourseBundle(shortAnswerBundle).errors.filter((issue) =>
        issue.path.startsWith('questions'),
      ),
    ).toEqual([]);
  });

  it('R1-P2 K1 表述消除“蒸馏水及其水溶液”歧义', () => {
    const k1 = ionicReactionCourseBundle.knowledgePoints.find((point) => point.id === 'K1');
    expect(k1).toBeDefined();
    expect(k1?.objectives).toContain(
      '通过实验比较干燥的离子化合物固体、蒸馏水、该离子化合物的水溶液等物质的导电现象。',
    );
    expect(k1?.objectives.join('')).not.toContain('蒸馏水及其水溶液');
  });
});
