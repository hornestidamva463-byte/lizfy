import { ionicReactionCourseBundle } from '../../content/courses/ionic-reaction/v1';
import { createCourseRepository } from './repository';
import {
  CONTENT_SCHEMA_VERSION,
  ReactionCaseSchema,
  ResourceSchema,
  SpectatorIonSchema,
} from './schemas';
import type {
  CourseBundle,
  LearningActivity,
  ReactionCase,
  Resource,
  ResourceAccessPolicy,
} from './types';
import {
  ContentValidationError,
  EMBED_DOMAIN_ALLOWLIST,
  ResourceGateError,
  assertResourceEligibleForFormalPath,
  evaluateResourceGates,
  getResourceAccessPolicy,
  isLicenseStatusConsistent,
  isResourceEligibleForFormalPath,
  parseCourseBundle,
  validateCourseBundle,
} from './validate';

const FORMAL_PERMISSION_KEYS = [
  'allowExternalLink',
  'allowEmbed',
  'allowDownload',
  'allowAdapt',
  'allowHost',
] as const;

type FormalPermissionKey = (typeof FORMAL_PERMISSION_KEYS)[number];

function cloneBundle(): CourseBundle {
  return JSON.parse(JSON.stringify(ionicReactionCourseBundle)) as CourseBundle;
}

function makeResource(overrides: Partial<Resource> = {}): Resource {
  return {
    id: 'RES-R1.1-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointIds: ['K1'],
    title: '测试资源（仅 R1.1 测试夹具）',
    modality: 'interactive',
    contentLayer: 'TEXTBOOK_CORE',
    // 仅用于测试夹具的明确占位信息，不代表任何真实资源或许可。
    license: 'TEST-ONLY-LICENSE',
    attribution: 'TEST-ONLY-ATTRIBUTION',
    adaptationAllowed: 'no',
    redistributionAllowed: 'yes',
    commercialUseAllowed: 'no',
    intendedUse: 'link',
    hostingMode: 'external-link',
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
    id: 'ACT-R1.1-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointId: 'K1',
    order: 1,
    title: '测试学习活动（仅 R1.1 测试夹具）',
    description: '仅用于 R1.1 校验器测试',
    activityType: 'INTERACT',
    pathScope: 'FORMAL',
    resourceIds: ['RES-R1.1-TEST-001'],
    contentStatus: 'UNDER_CONSTRUCTION',
    contentLayer: 'TEXTBOOK_CORE',
    sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
    ...overrides,
  };
}

function makeReactionCase(overrides: Partial<ReactionCase> = {}): ReactionCase {
  return {
    id: 'RC-R1.1-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointIds: ['K1'],
    title: '测试反应案例（仅 R1.1 测试夹具，不代表真实化学反应）',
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

function errorCodes(bundle: CourseBundle): string[] {
  return validateCourseBundle(bundle).errors.map((issue) => issue.code);
}

describe('LIZ-MVP-002-R1.1 许可证一致性、资源权限矩阵与旁观离子计量', () => {
  it('R1.1-P1-01 许可证不明确时 rightsStatus 必须严格为 RIGHTS_PENDING', () => {
    for (const license of ['未明确', 'unknown', ' UNKNOWN ']) {
      for (const rightsStatus of ['APPROVED', 'REJECTED', 'UNVERIFIED'] as const) {
        const resource = makeResource({ license, rightsStatus });
        expect(isLicenseStatusConsistent(resource), `${license}/${rightsStatus}`).toBe(false);

        const evaluation = evaluateResourceGates(resource);
        expect(evaluation.licenseStatusConsistent).toBe(false);
        expect(evaluation.rightsApproved).toBe(false);
        expect(evaluation.eligibleForFormalPath).toBe(false);
        expect(evaluation.failedGates).toContain('licenseStatus:INCONSISTENT');

        const policy = getResourceAccessPolicy(resource);
        expect(policy.eligibleForFormalPath).toBe(false);
        for (const key of FORMAL_PERMISSION_KEYS) {
          expect(policy[key], `${license}/${rightsStatus}/${key}`).toBe(false);
        }
        expect(policy.allowCommercialUse).toBe(false);
        expect(policy.allowSourceLink).toBe(false);

        const bundle = cloneBundle();
        bundle.resources = [resource];
        const result = validateCourseBundle(bundle);
        expect(result.valid).toBe(false);
        expect(
          result.errors.some((issue) => issue.code === 'RESOURCE_LICENSE_RIGHTS_STATUS_MISMATCH'),
        ).toBe(true);
        if (rightsStatus === 'APPROVED') {
          expect(
            result.errors.some(
              (issue) => issue.code === 'RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL',
            ),
          ).toBe(true);
          expect(
            result.errors.some((issue) => issue.code === 'RESOURCE_RIGHTS_DATA_INCOMPLETE'),
          ).toBe(true);
        }
      }

      const pending = makeResource({ license, rightsStatus: 'RIGHTS_PENDING' });
      expect(isLicenseStatusConsistent(pending), `${license}/RIGHTS_PENDING`).toBe(true);
      const pendingEvaluation = evaluateResourceGates(pending);
      expect(pendingEvaluation.licenseStatusConsistent).toBe(true);
      expect(pendingEvaluation.rightsPending).toBe(true);
      expect(pendingEvaluation.rightsApproved).toBe(false);
      expect(pendingEvaluation.eligibleForFormalPath).toBe(false);
      expect(pendingEvaluation.failedGates).not.toContain('licenseStatus:INCONSISTENT');
      expect(pendingEvaluation.failedGates).toContain('rightsStatus:RIGHTS_PENDING');

      const pendingPolicy = getResourceAccessPolicy(pending);
      expect(pendingPolicy.eligibleForFormalPath).toBe(false);
      for (const key of FORMAL_PERMISSION_KEYS) {
        expect(pendingPolicy[key], `${license}/RIGHTS_PENDING/${key}`).toBe(false);
      }
      expect(pendingPolicy.allowCommercialUse).toBe(false);
      expect(pendingPolicy.allowSourceLink).toBe(true);

      const pendingBundle = cloneBundle();
      pendingBundle.resources = [pending];
      const pendingCodes = errorCodes(pendingBundle);
      expect(pendingCodes).not.toContain('RESOURCE_LICENSE_RIGHTS_STATUS_MISMATCH');
      expect(pendingCodes).not.toContain('RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL');
    }

    const clearLicensePendingRights = makeResource({
      rightsStatus: 'RIGHTS_PENDING',
      license: 'TEST-ONLY-LICENSE',
    });
    expect(isLicenseStatusConsistent(clearLicensePendingRights)).toBe(true);
    expect(getResourceAccessPolicy(clearLicensePendingRights)).toMatchObject({
      eligibleForFormalPath: false,
      allowExternalLink: false,
      allowEmbed: false,
      allowDownload: false,
      allowAdapt: false,
      allowHost: false,
      allowCommercialUse: false,
      allowSourceLink: true,
    });
  });

  it('R1.1-P1-01 资源正式使用权限与正式学习路径资格保持一致（权限矩阵）', () => {
    interface MatrixRow {
      name: string;
      overrides: Partial<Resource>;
      allowlist?: readonly string[];
      eligible: boolean;
      allowed?: Partial<Record<FormalPermissionKey, boolean>>;
      commercial?: boolean;
      sourceLink: boolean;
      expectedFailedGate?: string;
    }

    const rows: MatrixRow[] = [
      {
        name: 'link + sourceUrl',
        overrides: { intendedUse: 'link', hostingMode: 'external-link' },
        eligible: true,
        allowed: { allowExternalLink: true },
        sourceLink: true,
      },
      {
        name: 'link 缺少 sourceUrl',
        overrides: { intendedUse: 'link', sourceUrl: undefined },
        eligible: false,
        sourceLink: false,
        expectedFailedGate: 'usePermission:link:DENIED',
      },
      {
        name: 'download + redistribution=yes',
        overrides: { intendedUse: 'download', redistributionAllowed: 'yes' },
        eligible: true,
        allowed: { allowDownload: true },
        sourceLink: true,
      },
      {
        name: 'download + redistribution=no',
        overrides: { intendedUse: 'download', redistributionAllowed: 'no' },
        eligible: false,
        sourceLink: true,
        expectedFailedGate: 'usePermission:download:DENIED',
      },
      {
        name: 'download + redistribution=conditional',
        overrides: { intendedUse: 'download', redistributionAllowed: 'conditional' },
        eligible: false,
        sourceLink: true,
        expectedFailedGate: 'usePermission:download:DENIED',
      },
      {
        name: 'download + redistribution=unknown',
        overrides: { intendedUse: 'download', redistributionAllowed: 'unknown' },
        eligible: false,
        sourceLink: false,
        expectedFailedGate: 'rightsData:INCOMPLETE',
      },
      {
        name: 'adapt + adaptation=yes',
        overrides: { intendedUse: 'adapt', adaptationAllowed: 'yes' },
        eligible: true,
        allowed: { allowAdapt: true },
        sourceLink: true,
      },
      {
        name: 'adapt + adaptation=no',
        overrides: { intendedUse: 'adapt', adaptationAllowed: 'no' },
        eligible: false,
        sourceLink: true,
        expectedFailedGate: 'usePermission:adapt:DENIED',
      },
      {
        name: 'host + local + redistribution=yes',
        overrides: { intendedUse: 'host', hostingMode: 'local', redistributionAllowed: 'yes' },
        eligible: true,
        allowed: { allowHost: true },
        sourceLink: true,
      },
      {
        name: 'host + local + redistribution=no',
        overrides: { intendedUse: 'host', hostingMode: 'local', redistributionAllowed: 'no' },
        eligible: false,
        sourceLink: true,
        expectedFailedGate: 'usePermission:host:DENIED',
      },
      {
        name: 'host + third-party-host',
        overrides: {
          intendedUse: 'host',
          hostingMode: 'third-party-host',
          redistributionAllowed: 'yes',
        },
        eligible: false,
        sourceLink: true,
        expectedFailedGate: 'usePermission:host:DENIED',
      },
      {
        name: 'embed + local',
        overrides: { intendedUse: 'embed', hostingMode: 'local' },
        eligible: true,
        allowed: { allowEmbed: true },
        sourceLink: true,
      },
      {
        name: 'embed + remote 白名单内域名',
        overrides: {
          intendedUse: 'embed',
          hostingMode: 'embed',
          sourceUrl: 'https://trusted.example/embed',
        },
        allowlist: ['https://trusted.example'],
        eligible: true,
        allowed: { allowEmbed: true },
        sourceLink: true,
      },
      {
        name: 'embed + remote 默认空白名单',
        overrides: {
          intendedUse: 'embed',
          hostingMode: 'embed',
          sourceUrl: 'https://trusted.example/embed',
        },
        eligible: false,
        sourceLink: true,
        expectedFailedGate: 'usePermission:embed:DENIED',
      },
      {
        name: 'embed + remote 白名单外域名',
        overrides: {
          intendedUse: 'embed',
          hostingMode: 'embed',
          sourceUrl: 'https://other.example/embed',
        },
        allowlist: ['https://trusted.example'],
        eligible: false,
        sourceLink: true,
        expectedFailedGate: 'usePermission:embed:DENIED',
      },
      {
        name: 'embed + external-link 托管模式',
        overrides: { intendedUse: 'embed', hostingMode: 'external-link' },
        eligible: false,
        sourceLink: true,
        expectedFailedGate: 'usePermission:embed:DENIED',
      },
      {
        name: 'embed + third-party-host 白名单内域名',
        overrides: {
          intendedUse: 'embed',
          hostingMode: 'third-party-host',
          sourceUrl: 'https://trusted.example/embed',
        },
        allowlist: ['https://trusted.example'],
        eligible: true,
        allowed: { allowEmbed: true },
        sourceLink: true,
      },
      {
        name: 'commercial=yes 且 link 资格通过',
        overrides: { commercialUseAllowed: 'yes' },
        eligible: true,
        allowed: { allowExternalLink: true },
        commercial: true,
        sourceLink: true,
      },
      {
        name: 'commercial=no 且 link 资格通过',
        overrides: { commercialUseAllowed: 'no' },
        eligible: true,
        allowed: { allowExternalLink: true },
        commercial: false,
        sourceLink: true,
      },
      {
        name: 'commercial=yes 但 rights pending',
        overrides: {
          commercialUseAllowed: 'yes',
          rightsStatus: 'RIGHTS_PENDING',
          intendedUse: 'download',
          redistributionAllowed: 'yes',
        },
        eligible: false,
        sourceLink: true,
        expectedFailedGate: 'rightsStatus:RIGHTS_PENDING',
      },
      {
        name: 'source rejected',
        overrides: {
          sourceStatus: 'REJECTED',
          sourceIds: ['SRC-TEXTBOOK-BASELINE'],
          intendedUse: 'download',
          redistributionAllowed: 'yes',
        },
        eligible: false,
        sourceLink: false,
        expectedFailedGate: 'sourceStatus:REJECTED',
      },
      {
        name: 'rights rejected',
        overrides: { rightsStatus: 'REJECTED', redistributionAllowed: 'no', intendedUse: 'link' },
        eligible: false,
        sourceLink: false,
        expectedFailedGate: 'rightsStatus:REJECTED',
      },
    ];

    expect(EMBED_DOMAIN_ALLOWLIST).toEqual([]);
    for (const row of rows) {
      const resource = makeResource(row.overrides);
      const policy = getResourceAccessPolicy(resource, row.allowlist);
      const evaluation = evaluateResourceGates(resource, row.allowlist);

      expect(policy.eligibleForFormalPath, row.name).toBe(row.eligible);
      expect(evaluation.eligibleForFormalPath, row.name).toBe(row.eligible);
      expect(isResourceEligibleForFormalPath(resource, row.allowlist), row.name).toBe(row.eligible);

      for (const key of FORMAL_PERMISSION_KEYS) {
        const expected = row.eligible ? Boolean(row.allowed?.[key]) : false;
        expect(policy[key], `${row.name}/${key}`).toBe(expected);
      }
      expect(policy.allowCommercialUse, `${row.name}/allowCommercialUse`).toBe(
        row.eligible && Boolean(row.commercial),
      );
      expect(policy.allowSourceLink, `${row.name}/allowSourceLink`).toBe(row.sourceLink);

      if (row.expectedFailedGate) {
        expect(evaluation.failedGates, row.name).toContain(row.expectedFailedGate);
      }
      for (const key of Object.keys(policy) as Array<keyof ResourceAccessPolicy>) {
        expect(typeof policy[key], `${row.name}/${key}`).toBe('boolean');
      }
    }
  });

  it('R1.1-P1-01 未获声明用途许可的资源不得进入正式学习路径或 Repository 准入清单', () => {
    const deniedDownload = makeResource({
      id: 'RES-DENIED-DOWNLOAD',
      intendedUse: 'download',
      redistributionAllowed: 'no',
    });
    const allowedDownload = makeResource({
      id: 'RES-ALLOWED-DOWNLOAD',
      intendedUse: 'download',
      redistributionAllowed: 'yes',
    });
    const remoteEmbed = makeResource({
      id: 'RES-REMOTE-EMBED',
      intendedUse: 'embed',
      hostingMode: 'embed',
      sourceUrl: 'https://trusted.example/embed',
    });
    const localEmbed = makeResource({
      id: 'RES-LOCAL-EMBED',
      intendedUse: 'embed',
      hostingMode: 'local',
    });
    const pendingLink = makeResource({
      id: 'RES-PENDING-LINK',
      rightsStatus: 'RIGHTS_PENDING',
      intendedUse: 'link',
    });

    const invalidBundle = cloneBundle();
    invalidBundle.resources = [deniedDownload];
    invalidBundle.learningActivities = [makeActivity({ resourceIds: ['RES-DENIED-DOWNLOAD'] })];
    expect(errorCodes(invalidBundle)).toContain('RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH');
    expect(() => createCourseRepository(invalidBundle)).toThrow(ContentValidationError);

    const deniedPolicy = getResourceAccessPolicy(deniedDownload);
    expect(deniedPolicy.eligibleForFormalPath).toBe(false);
    expect(deniedPolicy.allowDownload).toBe(false);
    expect(() => assertResourceEligibleForFormalPath(deniedDownload)).toThrow(ResourceGateError);
    try {
      assertResourceEligibleForFormalPath(deniedDownload);
    } catch (error) {
      expect(error).toBeInstanceOf(ResourceGateError);
      expect((error as ResourceGateError).failedGates).toContain('usePermission:download:DENIED');
    }

    const validBundle = cloneBundle();
    validBundle.resources = [allowedDownload, remoteEmbed, localEmbed, pendingLink];
    validBundle.learningActivities = [
      makeActivity({
        id: 'ACT-VALID-DOWNLOAD',
        resourceIds: ['RES-ALLOWED-DOWNLOAD'],
      }),
      makeActivity({
        id: 'ACT-VALID-LOCAL-EMBED',
        order: 2,
        resourceIds: ['RES-LOCAL-EMBED'],
      }),
    ];
    expect(validateCourseBundle(validBundle).valid).toBe(true);
    const repository = createCourseRepository(validBundle);
    expect(repository.listEligibleFormalPathResources().map((resource) => resource.id)).toEqual([
      'RES-ALLOWED-DOWNLOAD',
      'RES-LOCAL-EMBED',
    ]);
    expect(repository.listResources()).toHaveLength(4);
    expect(getResourceAccessPolicy(deniedDownload).allowSourceLink).toBe(true);
    expect(getResourceAccessPolicy(pendingLink).allowSourceLink).toBe(true);
    expect(getResourceAccessPolicy(remoteEmbed).allowSourceLink).toBe(true);
  });

  it('R1.1-P1-03 旁观离子必须结构化声明计量系数且两侧一致', () => {
    expect(
      SpectatorIonSchema.safeParse({
        formula: 'SPECTATOR-A',
        reactantSideCoefficient: 2,
        productSideCoefficient: 2,
      }).success,
    ).toBe(true);
    for (const invalid of [
      { formula: 'SPECTATOR-A', reactantSideCoefficient: 1 },
      { formula: 'SPECTATOR-A', reactantSideCoefficient: 0, productSideCoefficient: 0 },
      { formula: 'SPECTATOR-A', reactantSideCoefficient: -1, productSideCoefficient: -1 },
      { formula: 'SPECTATOR-A', reactantSideCoefficient: 1.5, productSideCoefficient: 1.5 },
      { formula: 'SPECTATOR-A', reactantSideCoefficient: '1', productSideCoefficient: '1' },
      'SPECTATOR-A',
    ]) {
      expect(SpectatorIonSchema.safeParse(invalid).success).toBe(false);
    }
    expect(
      ReactionCaseSchema.safeParse({
        ...makeReactionCase(),
        spectatorIons: ['SPECTATOR-A'],
      }).success,
    ).toBe(false);

    const validBundle = cloneBundle();
    validBundle.reactionCases = [makeReactionCase()];
    expect(
      validateCourseBundle(validBundle).errors.filter((issue) =>
        issue.path.startsWith('reactionCases'),
      ),
    ).toEqual([]);

    const equalTwoBundle = cloneBundle();
    equalTwoBundle.reactionCases = [
      makeReactionCase({
        completeIonicEquation: '2 SPECTATOR-A + TEST-A = TEST-B + 2 SPECTATOR-A',
        spectatorIons: [
          {
            formula: 'SPECTATOR-A',
            reactantSideCoefficient: 2,
            productSideCoefficient: 2,
          },
        ],
      }),
    ];
    expect(
      validateCourseBundle(equalTwoBundle).errors.filter((issue) =>
        issue.path.startsWith('reactionCases'),
      ),
    ).toEqual([]);

    const unequalCoefficientBundle = cloneBundle();
    unequalCoefficientBundle.reactionCases = [
      makeReactionCase({
        spectatorIons: [
          {
            formula: 'SPECTATOR-A',
            reactantSideCoefficient: 1,
            productSideCoefficient: 2,
          },
        ],
      }),
    ];
    expect(errorCodes(unequalCoefficientBundle)).toContain(
      'REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH',
    );

    const oneSideOnlyBundle = cloneBundle();
    oneSideOnlyBundle.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'SPECTATOR-A + TEST-A = TEST-B',
      }),
    ];
    expect(errorCodes(oneSideOnlyBundle)).toContain('REACTION_SPECTATOR_ION_BOTH_SIDES_MISSING');

    const missingSpectatorBundle = cloneBundle();
    missingSpectatorBundle.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'TEST-A = TEST-B',
      }),
    ];
    expect(errorCodes(missingSpectatorBundle)).toContain('REACTION_SPECTATOR_ION_MISMATCH');

    const netContainsSpectatorBundle = cloneBundle();
    netContainsSpectatorBundle.reactionCases = [
      makeReactionCase({
        netIonicEquation: 'SPECTATOR-A + TEST-A = TEST-B + SPECTATOR-A',
      }),
    ];
    expect(errorCodes(netContainsSpectatorBundle)).toContain(
      'REACTION_NET_IONIC_CONTAINS_SPECTATOR',
    );

    const identicalEquationsBundle = cloneBundle();
    identicalEquationsBundle.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'SPECTATOR-A + TEST-A = TEST-B',
        netIonicEquation: 'SPECTATOR-A + TEST-A = TEST-B',
      }),
    ];
    expect(errorCodes(identicalEquationsBundle)).toContain('REACTION_EQUATIONS_NOT_DISTINGUISHED');

    const duplicateSpectatorBundle = cloneBundle();
    duplicateSpectatorBundle.reactionCases = [
      makeReactionCase({
        spectatorIons: [
          {
            formula: 'SPECTATOR-A',
            reactantSideCoefficient: 1,
            productSideCoefficient: 1,
          },
          {
            formula: 'SPECTATOR-A',
            reactantSideCoefficient: 1,
            productSideCoefficient: 1,
          },
        ],
      }),
    ];
    expect(errorCodes(duplicateSpectatorBundle)).toContain('REACTION_SPECTATOR_ION_DUPLICATE');

    const noSpectatorBundle = cloneBundle();
    noSpectatorBundle.reactionCases = [
      makeReactionCase({
        completeIonicEquation: 'TEST-A = TEST-B',
        netIonicEquation: 'TEST-A = TEST-B',
        spectatorIons: [],
      }),
    ];
    expect(
      validateCourseBundle(noSpectatorBundle).errors.filter((issue) =>
        issue.path.startsWith('reactionCases'),
      ),
    ).toEqual([]);

    expect(ionicReactionCourseBundle.reactionCases).toHaveLength(6);
  });

  it('R1.1-P2 保留 Schema 版本升级与 P1-02 深层不可变回归', () => {
    expect(CONTENT_SCHEMA_VERSION).toBe('3.0.0');
    expect(ionicReactionCourseBundle.course.schemaVersion).toBe('3.0.0');
    expect(ionicReactionCourseBundle.course.contentVersion).toBe('0.3.0');
    expect(ResourceSchema.safeParse(makeResource()).success).toBe(true);

    const input = cloneBundle();
    input.resources = [makeResource()];
    input.learningActivities = [makeActivity()];
    input.reactionCases = [makeReactionCase()];
    expect(Object.isFrozen(input)).toBe(false);
    expect(Object.isFrozen(input.resources[0])).toBe(false);

    const parsed = parseCourseBundle(input);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed.reactionCases[0].spectatorIons[0])).toBe(true);
    expect(Object.isFrozen(input)).toBe(false);

    const repository = createCourseRepository(input);
    expect(Object.isFrozen(input)).toBe(false);
    expect(Object.isFrozen(input.resources[0])).toBe(false);

    const eligible = repository.listEligibleFormalPathResources();
    expect(eligible).toHaveLength(1);
    expect(Object.isFrozen(eligible)).toBe(true);
    expect(Object.isFrozen(eligible[0])).toBe(true);
    expect(() => {
      (eligible as unknown as Resource[]).push(makeResource());
    }).toThrow(TypeError);

    const reactionCase = repository.listReactionCases()[0];
    expect(Object.isFrozen(reactionCase.spectatorIons)).toBe(true);
    expect(Object.isFrozen(reactionCase.spectatorIons[0])).toBe(true);
    expect(() => {
      (
        reactionCase.spectatorIons[0] as unknown as { productSideCoefficient: number }
      ).productSideCoefficient = 3;
    }).toThrow(TypeError);

    input.resources[0].title = 'MUTATED INPUT';
    input.reactionCases[0].spectatorIons[0].productSideCoefficient = 9;
    expect(repository.getResource('RES-R1.1-TEST-001')?.title).toBe('测试资源（仅 R1.1 测试夹具）');
    expect(repository.listReactionCases()[0].spectatorIons[0].productSideCoefficient).toBe(1);
  });
});
