import {
  CourseBundleSchema,
  CONTENT_SCHEMA_VERSION,
  REQUIRED_KNOWLEDGE_POINT_IDS,
} from './schemas';
import type {
  CourseBundle,
  Resource,
  ResourceAccessPolicy,
  ResourceGateEvaluation,
  SourceReference,
  ValidationIssue,
  ValidationResult,
} from './types';

export class ContentValidationError extends Error {
  readonly issues: ValidationIssue[];

  constructor(message: string, issues: ValidationIssue[]) {
    super(message);
    this.name = 'ContentValidationError';
    this.issues = issues;
  }
}

export class ResourceGateError extends Error {
  readonly resourceId: string;
  readonly failedGates: string[];

  constructor(resourceId: string, failedGates: string[]) {
    super(`资源「${resourceId}」未通过正式学习路径门控：${failedGates.join(', ')}`);
    this.name = 'ResourceGateError';
    this.resourceId = resourceId;
    this.failedGates = failedGates;
  }
}

function buildResult(issues: ValidationIssue[]): ValidationResult {
  const errors = issues.filter((issue) => issue.severity === 'error');
  const warnings = issues.filter((issue) => issue.severity === 'warning');
  return {
    valid: errors.length === 0,
    issues,
    errors,
    warnings,
  };
}

function schemaIssues(error: {
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string; code: string }>;
}): ValidationIssue[] {
  return error.issues.map((issue) => ({
    severity: 'error' as const,
    code: 'SCHEMA_INVALID',
    path: issue.path.length > 0 ? issue.path.map(String).join('.') : '<root>',
    message: `${issue.code}: ${issue.message}`,
  }));
}

export function parseCourseBundle(input: unknown): CourseBundle {
  const result = CourseBundleSchema.safeParse(input);
  if (!result.success) {
    const issues = schemaIssues(result.error);
    throw new ContentValidationError('课程数据未通过 Schema 校验', issues);
  }
  return result.data;
}

export function evaluateResourceGates(resource: Resource): ResourceGateEvaluation {
  const sourceApproved = resource.sourceStatus === 'APPROVED';
  const rightsApproved = resource.rightsStatus === 'APPROVED';
  const contentApproved = resource.contentStatus === 'APPROVED';
  const pedagogyApproved = resource.pedagogyStatus === 'APPROVED';
  const technicalApproved = resource.technicalStatus === 'APPROVED';

  const failedGates: string[] = [];
  if (!sourceApproved) failedGates.push(`sourceStatus:${resource.sourceStatus}`);
  if (!rightsApproved) failedGates.push(`rightsStatus:${resource.rightsStatus}`);
  if (!contentApproved) failedGates.push(`contentStatus:${resource.contentStatus}`);
  if (!pedagogyApproved) failedGates.push(`pedagogyStatus:${resource.pedagogyStatus}`);
  if (!technicalApproved) failedGates.push(`technicalStatus:${resource.technicalStatus}`);

  return {
    sourceApproved,
    rightsApproved,
    contentApproved,
    pedagogyApproved,
    technicalApproved,
    eligibleForFormalPath: failedGates.length === 0,
    failedGates,
    rightsPending: resource.rightsStatus === 'RIGHTS_PENDING',
  };
}

export function isResourceEligibleForFormalPath(resource: Resource): boolean {
  return evaluateResourceGates(resource).eligibleForFormalPath;
}

export function assertResourceEligibleForFormalPath(resource: Resource): void {
  const evaluation = evaluateResourceGates(resource);
  if (!evaluation.eligibleForFormalPath) {
    throw new ResourceGateError(resource.id, evaluation.failedGates);
  }
}

export function getResourceAccessPolicy(resource: Resource): ResourceAccessPolicy {
  const eligibleForFormalPath = isResourceEligibleForFormalPath(resource);
  return {
    eligibleForFormalPath,
    allowExternalLink: Boolean(resource.sourceUrl),
    allowDownload: eligibleForFormalPath && resource.intendedUse === 'download',
    allowEmbed: eligibleForFormalPath && resource.intendedUse === 'embed',
  };
}

export function findUnverifiedSources(
  sourceReferences: readonly SourceReference[],
): SourceReference[] {
  return sourceReferences.filter((source) => source.verificationStatus !== 'VERIFIED');
}

export function validateCourseBundle(input: unknown): ValidationResult {
  const parsed = CourseBundleSchema.safeParse(input);
  if (!parsed.success) {
    return buildResult(schemaIssues(parsed.error));
  }

  const bundle = parsed.data;
  const issues: ValidationIssue[] = [];

  const addError = (code: string, path: string, message: string) => {
    issues.push({ severity: 'error', code, path, message });
  };
  const addWarning = (code: string, path: string, message: string) => {
    issues.push({ severity: 'warning', code, path, message });
  };

  const sourceMap = new Map(bundle.sourceReferences.map((source) => [source.id, source]));
  const knowledgePointMap = new Map(bundle.knowledgePoints.map((point) => [point.id, point]));
  const misconceptionMap = new Map(bundle.misconceptions.map((item) => [item.id, item]));
  const resourceMap = new Map(bundle.resources.map((resource) => [resource.id, resource]));

  const checkSourceIds = (sourceIds: string[], path: string) => {
    if (sourceIds.length === 0) {
      addError('SOURCE_MISSING', path, '缺少至少一个来源引用');
      return;
    }
    sourceIds.forEach((sourceId, index) => {
      if (!sourceMap.has(sourceId)) {
        addError('REFERENCE_NOT_FOUND', `${path}[${index}]`, `来源引用不存在：${sourceId}`);
      }
    });
  };

  // 全实体 ID 唯一性校验（同时覆盖同集合重复与跨集合冲突）。
  const collections: Array<[string, ReadonlyArray<{ id: string }>]> = [
    ['course', [bundle.course]],
    ['knowledgePoints', bundle.knowledgePoints],
    ['misconceptions', bundle.misconceptions],
    ['questions', bundle.questions],
    ['resources', bundle.resources],
    ['learningActivities', bundle.learningActivities],
    ['reactionCases', bundle.reactionCases],
    ['sourceReferences', bundle.sourceReferences],
  ];
  const seenIds = new Map<string, string>();
  for (const [collectionName, items] of collections) {
    items.forEach((item, index) => {
      const location = `${collectionName}[${index}]`;
      const firstLocation = seenIds.get(item.id);
      if (firstLocation) {
        addError(
          'DUPLICATE_ID',
          `${location}.id`,
          `实体 ID 重复：${item.id}（首次出现于 ${firstLocation}）`,
        );
      } else {
        seenIds.set(item.id, location);
      }
    });
  }

  // 版本与课程级引用校验。
  if (bundle.course.schemaVersion !== CONTENT_SCHEMA_VERSION) {
    addError(
      'SCHEMA_VERSION_UNSUPPORTED',
      'course.schemaVersion',
      `Schema 版本 ${bundle.course.schemaVersion} 与当前契约版本 ${CONTENT_SCHEMA_VERSION} 不一致`,
    );
  }
  checkSourceIds(bundle.course.sourceIds, 'course.sourceIds');
  if (!bundle.course.knowledgePointIds.includes(bundle.course.defaultEntryPointId)) {
    addError(
      'DEFAULT_ENTRY_POINT_INVALID',
      'course.defaultEntryPointId',
      `默认入口知识点不存在于课程知识点列表：${bundle.course.defaultEntryPointId}`,
    );
  }

  // K1—K6 完整性与顺序校验。
  const expectedIds = [...REQUIRED_KNOWLEDGE_POINT_IDS];
  const actualIds = bundle.knowledgePoints.map((point) => point.id);
  const missingIds = expectedIds.filter((id) => !actualIds.includes(id));
  const unexpectedIds = actualIds.filter(
    (id) => !expectedIds.includes(id as (typeof expectedIds)[number]),
  );
  if (missingIds.length > 0) {
    addError('KNOWLEDGE_POINT_MISSING', 'knowledgePoints', `缺少知识点：${missingIds.join(', ')}`);
  }
  if (unexpectedIds.length > 0) {
    addError(
      'KNOWLEDGE_POINT_UNEXPECTED',
      'knowledgePoints',
      `存在 K1—K6 之外的知识点：${unexpectedIds.join(', ')}`,
    );
  }
  if (
    bundle.course.knowledgePointIds.length !== expectedIds.length ||
    bundle.course.knowledgePointIds.some((id, index) => id !== expectedIds[index])
  ) {
    addError(
      'KNOWLEDGE_POINT_ORDER_INVALID',
      'course.knowledgePointIds',
      `课程知识点顺序必须严格为 ${expectedIds.join(' → ')}`,
    );
  }
  const sortedPoints = [...bundle.knowledgePoints].sort((a, b) => a.order - b.order);
  sortedPoints.forEach((point, index) => {
    const expectedId = expectedIds[index];
    const expectedOrder = index + 1;
    if (point.id !== expectedId || point.order !== expectedOrder) {
      addError(
        'KNOWLEDGE_POINT_ORDER_INVALID',
        'knowledgePoints',
        `第 ${expectedOrder} 个知识点应为 ${expectedId ?? '无'}（order=${expectedOrder}），实际为 ${point.id}（order=${point.order}）`,
      );
    }
  });
  const orderSet = new Set<number>();
  bundle.knowledgePoints.forEach((point, index) => {
    if (orderSet.has(point.order)) {
      addError(
        'KNOWLEDGE_POINT_ORDER_INVALID',
        `knowledgePoints[${index}].order`,
        `知识点顺序号重复：${point.order}`,
      );
    }
    orderSet.add(point.order);
  });

  bundle.knowledgePoints.forEach((point, index) => {
    if (point.courseId !== bundle.course.id) {
      addError(
        'COURSE_MISMATCH',
        `knowledgePoints[${index}].courseId`,
        `知识点所属课程 ${point.courseId} 与课程 ${bundle.course.id} 不一致`,
      );
    }
    checkSourceIds(point.sourceIds, `knowledgePoints[${index}].sourceIds`);
  });

  bundle.misconceptions.forEach((item, index) => {
    if (item.courseId !== bundle.course.id) {
      addError(
        'COURSE_MISMATCH',
        `misconceptions[${index}].courseId`,
        `错误标签所属课程 ${item.courseId} 与课程 ${bundle.course.id} 不一致`,
      );
    }
    item.relatedKnowledgePointIds.forEach((knowledgePointId, refIndex) => {
      if (!knowledgePointMap.has(knowledgePointId)) {
        addError(
          'REFERENCE_NOT_FOUND',
          `misconceptions[${index}].relatedKnowledgePointIds[${refIndex}]`,
          `错误标签引用了不存在的知识点：${knowledgePointId}`,
        );
      }
    });
    checkSourceIds(item.sourceIds, `misconceptions[${index}].sourceIds`);
  });

  bundle.questions.forEach((question, index) => {
    if (question.courseId !== bundle.course.id) {
      addError(
        'COURSE_MISMATCH',
        `questions[${index}].courseId`,
        `题目所属课程 ${question.courseId} 与课程 ${bundle.course.id} 不一致`,
      );
    }
    if (!knowledgePointMap.has(question.knowledgePointId)) {
      addError(
        'REFERENCE_NOT_FOUND',
        `questions[${index}].knowledgePointId`,
        `题目引用了不存在的知识点：${question.knowledgePointId}`,
      );
    }
    if (question.misconceptionIds.length === 0) {
      addError(
        'QUESTION_MISCONCEPTION_MISSING',
        `questions[${index}].misconceptionIds`,
        '题目至少需要关联一个错误标签',
      );
    }
    question.misconceptionIds.forEach((misconceptionId, refIndex) => {
      const misconception = misconceptionMap.get(misconceptionId);
      if (!misconception) {
        addError(
          'REFERENCE_NOT_FOUND',
          `questions[${index}].misconceptionIds[${refIndex}]`,
          `题目引用了不存在的错误标签：${misconceptionId}`,
        );
        return;
      }
      if (!misconception.relatedKnowledgePointIds.includes(question.knowledgePointId)) {
        addError(
          'QUESTION_MISCONCEPTION_MISMATCH',
          `questions[${index}].misconceptionIds[${refIndex}]`,
          `错误标签 ${misconceptionId} 未关联题目所属知识点 ${question.knowledgePointId}`,
        );
      }
    });
    checkSourceIds(question.sourceIds, `questions[${index}].sourceIds`);
  });

  bundle.resources.forEach((resource, index) => {
    if (resource.courseId !== bundle.course.id) {
      addError(
        'COURSE_MISMATCH',
        `resources[${index}].courseId`,
        `资源所属课程 ${resource.courseId} 与课程 ${bundle.course.id} 不一致`,
      );
    }
    if (resource.knowledgePointIds.length === 0) {
      addError(
        'RESOURCE_KNOWLEDGE_POINT_MISSING',
        `resources[${index}].knowledgePointIds`,
        '资源至少需要关联一个知识点',
      );
    }
    resource.knowledgePointIds.forEach((knowledgePointId, refIndex) => {
      if (!knowledgePointMap.has(knowledgePointId)) {
        addError(
          'REFERENCE_NOT_FOUND',
          `resources[${index}].knowledgePointIds[${refIndex}]`,
          `资源引用了不存在的知识点：${knowledgePointId}`,
        );
      }
    });
    checkSourceIds(resource.sourceIds, `resources[${index}].sourceIds`);
  });

  bundle.learningActivities.forEach((activity, index) => {
    if (activity.courseId !== bundle.course.id) {
      addError(
        'COURSE_MISMATCH',
        `learningActivities[${index}].courseId`,
        `学习活动所属课程 ${activity.courseId} 与课程 ${bundle.course.id} 不一致`,
      );
    }
    if (!knowledgePointMap.has(activity.knowledgePointId)) {
      addError(
        'REFERENCE_NOT_FOUND',
        `learningActivities[${index}].knowledgePointId`,
        `学习活动引用了不存在的知识点：${activity.knowledgePointId}`,
      );
    }
    activity.resourceIds.forEach((resourceId, refIndex) => {
      const resource = resourceMap.get(resourceId);
      if (!resource) {
        addError(
          'REFERENCE_NOT_FOUND',
          `learningActivities[${index}].resourceIds[${refIndex}]`,
          `学习活动引用了不存在的资源：${resourceId}`,
        );
        return;
      }
      if (activity.pathScope === 'FORMAL' && !isResourceEligibleForFormalPath(resource)) {
        const evaluation = evaluateResourceGates(resource);
        addError(
          'RESOURCE_NOT_ELIGIBLE_FOR_FORMAL_PATH',
          `learningActivities[${index}].resourceIds[${refIndex}]`,
          `正式学习路径引用了未通过五项审核门控的资源 ${resourceId}：${evaluation.failedGates.join(', ')}`,
        );
      }
    });
    checkSourceIds(activity.sourceIds, `learningActivities[${index}].sourceIds`);
  });

  bundle.reactionCases.forEach((reactionCase, index) => {
    if (reactionCase.courseId !== bundle.course.id) {
      addError(
        'COURSE_MISMATCH',
        `reactionCases[${index}].courseId`,
        `反应案例所属课程 ${reactionCase.courseId} 与课程 ${bundle.course.id} 不一致`,
      );
    }
    if (reactionCase.knowledgePointIds.length === 0) {
      addError(
        'REACTION_CASE_KNOWLEDGE_POINT_MISSING',
        `reactionCases[${index}].knowledgePointIds`,
        '反应案例至少需要关联一个知识点',
      );
    }
    reactionCase.knowledgePointIds.forEach((knowledgePointId, refIndex) => {
      if (!knowledgePointMap.has(knowledgePointId)) {
        addError(
          'REFERENCE_NOT_FOUND',
          `reactionCases[${index}].knowledgePointIds[${refIndex}]`,
          `反应案例引用了不存在的知识点：${knowledgePointId}`,
        );
      }
    });
    reactionCase.misconceptionIds.forEach((misconceptionId, refIndex) => {
      const misconception = misconceptionMap.get(misconceptionId);
      if (!misconception) {
        addError(
          'REFERENCE_NOT_FOUND',
          `reactionCases[${index}].misconceptionIds[${refIndex}]`,
          `反应案例引用了不存在的错误标签：${misconceptionId}`,
        );
        return;
      }
      const linked = reactionCase.knowledgePointIds.some((knowledgePointId) =>
        misconception.relatedKnowledgePointIds.includes(knowledgePointId),
      );
      if (!linked) {
        addError(
          'REACTION_CASE_MISCONCEPTION_MISMATCH',
          `reactionCases[${index}].misconceptionIds[${refIndex}]`,
          `错误标签 ${misconceptionId} 与反应案例知识点无关联`,
        );
      }
    });
    checkSourceIds(reactionCase.sourceIds, `reactionCases[${index}].sourceIds`);
  });

  bundle.sourceReferences.forEach((source, index) => {
    if (source.verificationStatus !== 'VERIFIED') {
      addWarning(
        'SOURCE_UNVERIFIED',
        `sourceReferences[${index}].verificationStatus`,
        `来源「${source.id} / ${source.title}」状态为 ${source.verificationStatus}，尚未完成独立核实`,
      );
    }
  });

  return buildResult(issues);
}

export function assertValidCourseBundle(input: unknown): CourseBundle {
  const bundle = parseCourseBundle(input);
  const result = validateCourseBundle(bundle);
  if (!result.valid) {
    throw new ContentValidationError('课程数据未通过完整性与引用校验', result.errors);
  }
  return bundle;
}
