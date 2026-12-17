import { ionicReactionCourseBundle } from '../../content/courses/ionic-reaction/v1';
import { courseRepository, createCourseRepository } from './repository';
import { CourseSchema, CourseBundleSchema, KnowledgePointSchema, ResourceSchema } from './schemas';
import type { CourseBundle, LearningActivity, Question, Resource } from './types';
import {
  assertResourceEligibleForFormalPath,
  ContentValidationError,
  evaluateResourceGates,
  findUnverifiedSources,
  getResourceAccessPolicy,
  isResourceEligibleForFormalPath,
  parseCourseBundle,
  ResourceGateError,
  validateCourseBundle,
} from './validate';

function cloneBundle(): CourseBundle {
  return JSON.parse(JSON.stringify(ionicReactionCourseBundle)) as CourseBundle;
}

function makeResource(overrides: Partial<Resource> = {}): Resource {
  return {
    id: 'RES-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointIds: ['K1'],
    title: '测试资源（仅测试夹具）',
    modality: 'interactive',
    contentLayer: 'TEXTBOOK_CORE',
    // 仅用于自动化测试的明确占位值，不代表任何真实资源的许可或署名。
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
    id: 'Q-K1-001',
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
    explanation: '测试解析',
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
    id: 'ACT-TEST-001',
    courseId: 'ionic-reaction',
    knowledgePointId: 'K1',
    order: 1,
    title: '测试学习活动',
    description: '仅用于校验器测试',
    activityType: 'INTERACT',
    pathScope: 'FORMAL',
    resourceIds: ['RES-TEST-001'],
    contentStatus: 'UNDER_CONSTRUCTION',
    contentLayer: 'TEXTBOOK_CORE',
    sourceIds: ['SRC-INTERNAL-LEARNING-SCOPE'],
    ...overrides,
  };
}

describe('内容数据模型与课程骨架', () => {
  it('T01 Course Schema 正确验证', () => {
    const parsedCourse = CourseSchema.safeParse(ionicReactionCourseBundle.course);
    expect(parsedCourse.success).toBe(true);

    const parsedBundle = parseCourseBundle(ionicReactionCourseBundle);
    expect(parsedBundle.course.id).toBe('ionic-reaction');
    expect(parsedBundle.course.textbook.sectionTitle).toBe('离子反应');

    const validation = validateCourseBundle(ionicReactionCourseBundle);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);

    const invalidCourse = CourseSchema.safeParse({
      ...ionicReactionCourseBundle.course,
      title: '',
    });
    expect(invalidCourse.success).toBe(false);

    const invalidBundle = validateCourseBundle({
      ...cloneBundle(),
      course: { ...ionicReactionCourseBundle.course, title: '' },
    });
    expect(invalidBundle.valid).toBe(false);
    expect(invalidBundle.errors.some((issue) => issue.code === 'SCHEMA_INVALID')).toBe(true);
  });

  it('T02 K1—K7 七个知识点完整', () => {
    const ids = ionicReactionCourseBundle.knowledgePoints.map((point) => point.id);
    expect(ids).toEqual(['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7']);
    expect(ionicReactionCourseBundle.knowledgePoints).toHaveLength(7);
    for (const point of ionicReactionCourseBundle.knowledgePoints) {
      expect(point.objectives.length).toBeGreaterThan(0);
      expect(point.sourceIds.length).toBeGreaterThan(0);
      expect(point.courseId).toBe('ionic-reaction');
    }

    const bundle = cloneBundle();
    bundle.knowledgePoints = bundle.knowledgePoints.filter((point) => point.id !== 'K3');
    bundle.course.knowledgePointIds = bundle.course.knowledgePointIds.filter((id) => id !== 'K3');
    const result = validateCourseBundle(bundle);
    expect(result.valid).toBe(false);
    expect(result.errors.some((issue) => issue.code === 'KNOWLEDGE_POINT_MISSING')).toBe(true);
  });

  it('T03 七个知识点顺序正确', () => {
    const ordered = courseRepository.getOrderedKnowledgePoints();
    expect(ordered.map((point) => `${point.id}:${point.order}`)).toEqual([
      'K1:1',
      'K2:2',
      'K3:3',
      'K4:4',
      'K5:5',
      'K6:6',
      'K7:7',
    ]);
    expect(ordered.map((point) => point.id)).toEqual(
      ionicReactionCourseBundle.course.knowledgePointIds,
    );

    const swappedOrder = cloneBundle();
    swappedOrder.knowledgePoints[1].order = 3;
    swappedOrder.knowledgePoints[2].order = 2;
    const result = validateCourseBundle(swappedOrder);
    expect(result.valid).toBe(false);
    expect(result.errors.some((issue) => issue.code === 'KNOWLEDGE_POINT_ORDER_INVALID')).toBe(
      true,
    );

    const reorderedCourse = cloneBundle();
    reorderedCourse.course.knowledgePointIds = ['K1', 'K3', 'K2', 'K4', 'K5', 'K6', 'K7'];
    const reorderedResult = validateCourseBundle(reorderedCourse);
    expect(reorderedResult.valid).toBe(false);
    expect(
      reorderedResult.errors.some(
        (issue) =>
          issue.code === 'KNOWLEDGE_POINT_ORDER_INVALID' &&
          issue.path === 'course.knowledgePointIds',
      ),
    ).toBe(true);
  });

  it('T04 重复 ID 能被检测', () => {
    const bundle = cloneBundle();
    const duplicate = JSON.parse(
      JSON.stringify(bundle.knowledgePoints[0]),
    ) as (typeof bundle.knowledgePoints)[number];
    bundle.knowledgePoints.push(duplicate);

    const result = validateCourseBundle(bundle);
    expect(result.valid).toBe(false);
    expect(result.errors.some((issue) => issue.code === 'DUPLICATE_ID')).toBe(true);
  });

  it('T05 无效知识点引用能被检测', () => {
    const bundle = cloneBundle();
    bundle.misconceptions[0].relatedKnowledgePointIds = ['K9'];
    bundle.questions = [makeQuestion({ knowledgePointId: 'K9' })];

    const result = validateCourseBundle(bundle);
    expect(result.valid).toBe(false);
    const notFoundIssues = result.errors.filter((issue) => issue.code === 'REFERENCE_NOT_FOUND');
    expect(notFoundIssues.length).toBeGreaterThanOrEqual(2);
    expect(notFoundIssues.some((issue) => issue.path.includes('misconceptions[0]'))).toBe(true);
    expect(notFoundIssues.some((issue) => issue.path.includes('questions[0]'))).toBe(true);
  });

  it('T06 题目与错误标签关联正确', () => {
    const validBundle = cloneBundle();
    validBundle.questions = [makeQuestion()];
    const validResult = validateCourseBundle(validBundle);
    expect(validResult.errors.filter((issue) => issue.path.startsWith('questions'))).toEqual([]);

    const mismatchBundle = cloneBundle();
    mismatchBundle.questions = [
      makeQuestion({ knowledgePointId: 'K1', misconceptionIds: ['D3-DISSOCIATION'] }),
    ];
    const mismatchResult = validateCourseBundle(mismatchBundle);
    expect(mismatchResult.valid).toBe(false);
    expect(
      mismatchResult.errors.some((issue) => issue.code === 'QUESTION_MISCONCEPTION_MISMATCH'),
    ).toBe(true);

    const missingTagBundle = cloneBundle();
    missingTagBundle.questions = [makeQuestion({ misconceptionIds: [] })];
    const missingTagResult = validateCourseBundle(missingTagBundle);
    expect(missingTagResult.valid).toBe(false);
    expect(
      missingTagResult.errors.some((issue) => issue.code === 'QUESTION_MISCONCEPTION_MISSING'),
    ).toBe(true);

    const unknownTagBundle = cloneBundle();
    unknownTagBundle.questions = [makeQuestion({ misconceptionIds: ['D99-UNKNOWN'] })];
    const unknownTagResult = validateCourseBundle(unknownTagBundle);
    expect(unknownTagResult.valid).toBe(false);
    expect(
      unknownTagResult.errors.some(
        (issue) =>
          issue.code === 'REFERENCE_NOT_FOUND' &&
          issue.path.includes('questions[0].misconceptionIds'),
      ),
    ).toBe(true);
  });

  it('T07 资源 RIGHTS_PENDING 时禁止进入正式学习路径', () => {
    const pendingResource = makeResource({
      rightsStatus: 'RIGHTS_PENDING',
      intendedUse: 'download',
    });
    const evaluation = evaluateResourceGates(pendingResource);
    expect(evaluation.eligibleForFormalPath).toBe(false);
    expect(evaluation.rightsPending).toBe(true);
    expect(evaluation.failedGates).toContain('rightsStatus:RIGHTS_PENDING');
    expect(isResourceEligibleForFormalPath(pendingResource)).toBe(false);
    expect(getResourceAccessPolicy(pendingResource)).toMatchObject({
      eligibleForFormalPath: false,
      allowDownload: false,
      allowEmbed: false,
    });

    expect(() => assertResourceEligibleForFormalPath(pendingResource)).toThrow(ResourceGateError);

    const bundle = cloneBundle();
    bundle.resources = [pendingResource];
    bundle.learningActivities = [makeActivity()];
    const result = validateCourseBundle(bundle);
    expect(result.valid).toBe(false);
    expect(
      result.errors.some((issue) => issue.code === 'RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH'),
    ).toBe(true);
    expect(() => createCourseRepository(bundle)).toThrow(ContentValidationError);
  });

  it('T08 资源审核条件全部通过时才允许准入', () => {
    const approvedEmbedResource = makeResource({
      id: 'RES-TEST-EMBED',
      intendedUse: 'embed',
    });
    expect(evaluateResourceGates(approvedEmbedResource)).toMatchObject({
      eligibleForFormalPath: true,
      failedGates: [],
      rightsPending: false,
    });
    expect(() => assertResourceEligibleForFormalPath(approvedEmbedResource)).not.toThrow();
    expect(getResourceAccessPolicy(approvedEmbedResource)).toMatchObject({
      eligibleForFormalPath: true,
      allowEmbed: true,
      allowDownload: false,
    });

    const approvedDownloadResource = makeResource({
      id: 'RES-TEST-DOWNLOAD',
      intendedUse: 'download',
    });
    expect(getResourceAccessPolicy(approvedDownloadResource)).toMatchObject({
      eligibleForFormalPath: true,
      allowDownload: true,
      allowEmbed: false,
    });

    const failedGateCases: Array<Partial<Resource>> = [
      { sourceStatus: 'PENDING' },
      { rightsStatus: 'RIGHTS_PENDING' },
      { contentStatus: 'REJECTED' },
      { pedagogyStatus: 'UNVERIFIED' },
      { technicalStatus: 'PENDING' },
    ];
    for (const failedCase of failedGateCases) {
      const resource = makeResource(failedCase);
      expect(evaluateResourceGates(resource).eligibleForFormalPath).toBe(false);
      expect(getResourceAccessPolicy(resource)).toMatchObject({
        eligibleForFormalPath: false,
        allowDownload: false,
        allowEmbed: false,
      });
    }

    const bundle = cloneBundle();
    bundle.resources = [approvedEmbedResource];
    bundle.learningActivities = [makeActivity({ resourceIds: [approvedEmbedResource.id] })];
    expect(validateCourseBundle(bundle).valid).toBe(true);

    const repository = createCourseRepository(bundle);
    expect(repository.listEligibleFormalPathResources().map((resource) => resource.id)).toEqual([
      approvedEmbedResource.id,
    ]);
  });

  it('T09 来源缺失或未核实状态能被识别', () => {
    const baseResult = validateCourseBundle(ionicReactionCourseBundle);
    expect(baseResult.valid).toBe(true);
    const unverifiedWarnings = baseResult.warnings.filter(
      (issue) => issue.code === 'SOURCE_UNVERIFIED',
    );
    expect(unverifiedWarnings.length).toBeGreaterThan(0);
    expect(
      unverifiedWarnings.some((issue) => issue.message.includes('SRC-TEXTBOOK-BASELINE')),
    ).toBe(true);

    const unverified = findUnverifiedSources(ionicReactionCourseBundle.sourceReferences);
    expect(unverified.map((source) => source.id)).toEqual(
      expect.arrayContaining(['SRC-INTERNAL-TEXTBOOK-MAPPING', 'SRC-TEXTBOOK-BASELINE']),
    );
    expect(unverified.map((source) => source.id)).not.toContain('SRC-INTERNAL-LEARNING-SCOPE');

    const missingSourceBundle = cloneBundle();
    missingSourceBundle.knowledgePoints[0].sourceIds = [];
    const missingResult = validateCourseBundle(missingSourceBundle);
    expect(missingResult.valid).toBe(false);
    expect(missingResult.errors.some((issue) => issue.code === 'SOURCE_MISSING')).toBe(true);

    const danglingSourceBundle = cloneBundle();
    danglingSourceBundle.knowledgePoints[0].sourceIds = ['SRC-NOT-EXIST'];
    const danglingResult = validateCourseBundle(danglingSourceBundle);
    expect(danglingResult.valid).toBe(false);
    expect(danglingResult.errors.some((issue) => issue.code === 'REFERENCE_NOT_FOUND')).toBe(true);
  });

  it('T10 内容版本与 Schema 版本分离', () => {
    const course = ionicReactionCourseBundle.course;
    expect(course.contentVersion).toBe('0.3.0');
    expect(course.schemaVersion).toBe('3.0.0');
    expect(course.contentVersion).not.toBe(course.schemaVersion);

    const contentVersionChanged = cloneBundle();
    contentVersionChanged.course.contentVersion = '0.4.0';
    const contentVersionResult = validateCourseBundle(contentVersionChanged);
    expect(contentVersionResult.valid).toBe(true);
    expect(contentVersionResult.errors).toEqual([]);

    const schemaVersionChanged = cloneBundle();
    schemaVersionChanged.course.schemaVersion = '1.0.0';
    const schemaVersionResult = validateCourseBundle(schemaVersionChanged);
    expect(schemaVersionResult.valid).toBe(false);
    expect(
      schemaVersionResult.errors.some((issue) => issue.code === 'SCHEMA_VERSION_UNSUPPORTED'),
    ).toBe(true);

    const invalidVersion = CourseSchema.safeParse({
      ...course,
      contentVersion: 'not-a-version',
    });
    expect(invalidVersion.success).toBe(false);
  });

  it('T11 七个知识点可以通过统一 Repository 查询', () => {
    const repository = createCourseRepository(ionicReactionCourseBundle);
    expect(repository.courseId).toBe('ionic-reaction');
    expect(repository.listKnowledgePoints().map((point) => point.id)).toEqual([
      'K1',
      'K2',
      'K3',
      'K4',
      'K5',
      'K6',
      'K7',
    ]);

    for (const point of ionicReactionCourseBundle.knowledgePoints) {
      const byUpper = repository.getKnowledgePoint(point.id);
      const byLower = repository.getKnowledgePoint(point.id.toLowerCase());
      expect(byUpper?.id).toBe(point.id);
      expect(byLower?.id).toBe(point.id);
      expect(repository.getKnowledgePointByOrder(point.order)?.id).toBe(point.id);
      expect(byUpper?.title).toBe(point.title);
      expect(byUpper?.objectives).toEqual(point.objectives);
    }

    expect(repository.getKnowledgePoint('K9')).toBeUndefined();
    expect(repository.getKnowledgePoint('unknown')).toBeUndefined();
    expect(repository.getKnowledgePoint('')).toBeUndefined();
    expect(repository.listSourceReferences().length).toBeGreaterThanOrEqual(4);
    expect(repository.listMisconceptions().length).toBe(10);
    expect(repository.listQuestions()).toHaveLength(35);
    expect(repository.listResources()).toHaveLength(35);
    expect(repository.listEligibleFormalPathResources()).toHaveLength(35);
    expect(repository.listLearningActivities()).toEqual([]);
    expect(repository.listReactionCases()).toHaveLength(6);
    expect(repository.getValidationResult().valid).toBe(true);
  });

  it('T14 未完成审核的内容在数据层不标记为 APPROVED', () => {
    expect(ionicReactionCourseBundle.course.contentStatus).toBe('READY_FOR_REVIEW');
    expect(ionicReactionCourseBundle.course.contentStatus).not.toBe('APPROVED');
    for (const point of ionicReactionCourseBundle.knowledgePoints) {
      expect(point.contentStatus).not.toBe('APPROVED');
    }
    expect(
      courseRepository
        .getOrderedKnowledgePoints()
        .every((point) => point.contentStatus !== 'APPROVED'),
    ).toBe(true);
    expect(ionicReactionCourseBundle.questions).toHaveLength(35);
    expect(ionicReactionCourseBundle.questions.every((q) => q.contentStatus === 'APPROVED')).toBe(
      true,
    );
    expect(ionicReactionCourseBundle.reactionCases).toHaveLength(6);
    expect(
      ionicReactionCourseBundle.reactionCases.every((rc) => rc.contentStatus === 'APPROVED'),
    ).toBe(true);
    expect(ionicReactionCourseBundle.resources).toHaveLength(35);
    expect(ionicReactionCourseBundle.learningActivities).toHaveLength(0);
  });

  it('T15 不存在任意 HTML 或动态脚本执行入口', () => {
    const htmlTextAttempt = KnowledgePointSchema.safeParse({
      ...ionicReactionCourseBundle.knowledgePoints[0],
      title: '<script>alert(1)</script>',
    });
    expect(htmlTextAttempt.success).toBe(false);

    const htmlDescriptionAttempt = CourseSchema.safeParse({
      ...ionicReactionCourseBundle.course,
      description: '<img src=x onerror=alert(1)>',
    });
    expect(htmlDescriptionAttempt.success).toBe(false);

    const scriptUrlResource = ResourceSchema.safeParse({
      ...makeResource(),
      sourceUrl: 'javascript:alert(1)',
    });
    expect(scriptUrlResource.success).toBe(false);

    const productionSources = import.meta.glob(
      [
        './schemas.ts',
        './types.ts',
        './validate.ts',
        './repository.ts',
        '../../content/courses/ionic-reaction/v1/*.ts',
        '../../features/lessons/TopicPage.tsx',
      ],
      { query: '?raw', import: 'default', eager: true },
    ) as Record<string, string>;
    expect(Object.keys(productionSources).length).toBeGreaterThanOrEqual(14);

    const forbiddenPatterns = [
      /dangerouslySetInnerHTML/,
      /\.innerHTML\b/,
      /\.outerHTML\b/,
      /insertAdjacentHTML/,
      /\beval\s*\(/,
      /new\s+Function\s*\(/,
      /document\.write\s*\(/,
    ];

    for (const [relativePath, source] of Object.entries(productionSources)) {
      for (const pattern of forbiddenPatterns) {
        expect(source, `${relativePath} 不应包含动态脚本或 HTML 注入入口: ${pattern}`).not.toMatch(
          pattern,
        );
      }
    }

    const parsed = CourseBundleSchema.safeParse(cloneBundle());
    expect(parsed.success).toBe(true);
  });
});
