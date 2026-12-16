import { normalizeSpeciesFormula, parseIonicEquation } from './equationParser';
import {
  CourseBundleSchema,
  CONTENT_SCHEMA_VERSION,
  REQUIRED_KNOWLEDGE_POINT_IDS,
} from './schemas';
import type {
  CourseBundle,
  DeepReadonly,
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

/**
 * 技术架构要求外部 iframe 使用域名白名单；仓库现有基线文档未给出任何已批准域名，
 * 因此默认白名单为空：外部 URL 即使使用 HTTPS 也不得自动允许嵌入，必须在审核后
 * 显式配置具体 origin。`hostingMode = local` 的本地资源不受外部域名白名单约束，但因涉及本地复制与托管，仍必须显式获得再分发许可（redistributionAllowed = 'yes'）。
 */
export const EMBED_DOMAIN_ALLOWLIST: readonly string[] = [];

const INCOMPLETE_TEXT_VALUES = new Set(['未明确', 'unknown', '待核验', '未核验']);

export function isLicenseUnclear(license: string): boolean {
  const normalized = license.trim().toLowerCase();
  return normalized === '未明确' || normalized === 'unknown';
}

export function isLicenseStatusConsistent(
  resource: Pick<DeepReadonly<Resource>, 'license' | 'rightsStatus'>,
): boolean {
  // 资源目录契约要求：许可不明确时，版权审核状态必须保持 RIGHTS_PENDING。
  return !isLicenseUnclear(resource.license) || resource.rightsStatus === 'RIGHTS_PENDING';
}

export function isAttributionIncomplete(attribution: string): boolean {
  return INCOMPLETE_TEXT_VALUES.has(attribution.trim().toLowerCase());
}

export function isRightsDataComplete(
  resource: Pick<
    DeepReadonly<Resource>,
    | 'license'
    | 'attribution'
    | 'adaptationAllowed'
    | 'redistributionAllowed'
    | 'commercialUseAllowed'
  >,
): boolean {
  return (
    !isLicenseUnclear(resource.license) &&
    !isAttributionIncomplete(resource.attribution) &&
    resource.adaptationAllowed !== 'unknown' &&
    resource.redistributionAllowed !== 'unknown' &&
    resource.commercialUseAllowed !== 'unknown'
  );
}

export function isEmbedUrlAllowed(
  sourceUrl: string | undefined,
  allowlist: readonly string[] = EMBED_DOMAIN_ALLOWLIST,
): boolean {
  if (!sourceUrl) {
    return false;
  }
  try {
    const url = new URL(sourceUrl);
    if (url.protocol !== 'https:') {
      return false;
    }
    return allowlist.some((origin) => {
      try {
        return new URL(origin).origin === url.origin && new URL(origin).protocol === 'https:';
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}

export function isIntendedUsePermissionAllowed(
  resource: Pick<
    DeepReadonly<Resource>,
    'intendedUse' | 'hostingMode' | 'sourceUrl' | 'redistributionAllowed' | 'adaptationAllowed'
  >,
  embedDomainAllowlist: readonly string[] = EMBED_DOMAIN_ALLOWLIST,
): boolean {
  switch (resource.intendedUse) {
    case 'link':
      return Boolean(resource.sourceUrl);
    case 'download':
      return resource.redistributionAllowed === 'yes';
    case 'adapt':
      return resource.adaptationAllowed === 'yes';
    case 'host':
      return resource.hostingMode === 'local' && resource.redistributionAllowed === 'yes';
    case 'embed':
      return (
        (resource.hostingMode === 'local' && resource.redistributionAllowed === 'yes') ||
        ((resource.hostingMode === 'embed' || resource.hostingMode === 'third-party-host') &&
          isEmbedUrlAllowed(resource.sourceUrl, embedDomainAllowlist))
      );
  }
}

export function deepFreeze<T>(value: T): T {
  const seen = new WeakSet<object>();
  const freeze = (current: unknown): unknown => {
    if (current === null || typeof current !== 'object') {
      return current;
    }
    if (seen.has(current)) {
      return current;
    }
    seen.add(current);
    for (const key of Reflect.ownKeys(current)) {
      freeze(Reflect.get(current, key));
    }
    return Object.freeze(current);
  };
  return freeze(value) as T;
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

export function parseCourseBundle(input: unknown): DeepReadonly<CourseBundle> {
  const result = CourseBundleSchema.safeParse(input);
  if (!result.success) {
    const issues = schemaIssues(result.error);
    throw new ContentValidationError('课程数据未通过 Schema 校验', issues);
  }
  // 克隆解析结果后再深层冻结，确保既不冻结调用方输入，也不与调用方共享引用。
  return deepFreeze(structuredClone(result.data));
}

export function evaluateResourceGates(
  resource: DeepReadonly<Resource>,
  embedDomainAllowlist: readonly string[] = EMBED_DOMAIN_ALLOWLIST,
): ResourceGateEvaluation {
  const sourceApproved = resource.sourceStatus === 'APPROVED';
  const rightsDataComplete = isRightsDataComplete(resource);
  const licenseStatusConsistent = isLicenseStatusConsistent(resource);
  const rightsApproved =
    resource.rightsStatus === 'APPROVED' && rightsDataComplete && licenseStatusConsistent;
  const contentApproved = resource.contentStatus === 'APPROVED';
  const pedagogyApproved = resource.pedagogyStatus === 'APPROVED';
  const technicalApproved = resource.technicalStatus === 'APPROVED';

  const failedGates: string[] = [];
  if (!sourceApproved) failedGates.push(`sourceStatus:${resource.sourceStatus}`);
  if (!licenseStatusConsistent) failedGates.push('licenseStatus:INCONSISTENT');
  if (!rightsApproved) {
    failedGates.push(`rightsStatus:${resource.rightsStatus}`);
    if (resource.rightsStatus === 'APPROVED' && !rightsDataComplete) {
      failedGates.push('rightsData:INCOMPLETE');
    }
  }
  if (!contentApproved) failedGates.push(`contentStatus:${resource.contentStatus}`);
  if (!pedagogyApproved) failedGates.push(`pedagogyStatus:${resource.pedagogyStatus}`);
  if (!technicalApproved) failedGates.push(`technicalStatus:${resource.technicalStatus}`);

  const baseGatesApproved = failedGates.length === 0;
  const intendedUsePermissionAllowed = isIntendedUsePermissionAllowed(
    resource,
    embedDomainAllowlist,
  );
  if (baseGatesApproved && !intendedUsePermissionAllowed) {
    failedGates.push(`usePermission:${resource.intendedUse}:DENIED`);
  }

  return {
    sourceApproved,
    rightsApproved,
    rightsDataComplete,
    licenseStatusConsistent,
    contentApproved,
    pedagogyApproved,
    technicalApproved,
    intendedUsePermissionAllowed,
    eligibleForFormalPath: baseGatesApproved && intendedUsePermissionAllowed,
    failedGates,
    rightsPending: resource.rightsStatus === 'RIGHTS_PENDING',
  };
}

export function isResourceEligibleForFormalPath(
  resource: DeepReadonly<Resource>,
  embedDomainAllowlist: readonly string[] = EMBED_DOMAIN_ALLOWLIST,
): boolean {
  return evaluateResourceGates(resource, embedDomainAllowlist).eligibleForFormalPath;
}

export function assertResourceEligibleForFormalPath(
  resource: DeepReadonly<Resource>,
  embedDomainAllowlist: readonly string[] = EMBED_DOMAIN_ALLOWLIST,
): void {
  const evaluation = evaluateResourceGates(resource, embedDomainAllowlist);
  if (!evaluation.eligibleForFormalPath) {
    throw new ResourceGateError(resource.id, evaluation.failedGates);
  }
}

export function getResourceAccessPolicy(
  resource: DeepReadonly<Resource>,
  embedDomainAllowlist: readonly string[] = EMBED_DOMAIN_ALLOWLIST,
): ResourceAccessPolicy {
  const evaluation = evaluateResourceGates(resource, embedDomainAllowlist);
  const eligible = evaluation.eligibleForFormalPath;

  // 正式使用权限与正式学习路径资格共用 evaluateResourceGates -> isIntendedUsePermissionAllowed 单一判定源：
  // 仅当五项审核门控、许可证一致性与声明用途许可全部成立（eligible === true）时，对应声明用途权限才为 true。
  // 来源参考链接单独由 allowSourceLink 表达，不属于正式使用权限。
  const allowExternalLink = eligible && resource.intendedUse === 'link';
  const allowDownload = eligible && resource.intendedUse === 'download';
  const allowAdapt = eligible && resource.intendedUse === 'adapt';
  const allowHost = eligible && resource.intendedUse === 'host';
  const allowEmbed = eligible && resource.intendedUse === 'embed';
  const allowCommercialUse = eligible && resource.commercialUseAllowed === 'yes';

  // 版权状态未确认的资源可按技术架构只保留来源链接，但资源来源或版权已拒绝、
  // 许可证状态自相矛盾，或声称版权已通过却数据不完整时，不保留来源链接。
  const allowSourceLink =
    Boolean(resource.sourceUrl) &&
    resource.sourceStatus !== 'REJECTED' &&
    resource.rightsStatus !== 'REJECTED' &&
    evaluation.licenseStatusConsistent &&
    !(resource.rightsStatus === 'APPROVED' && !evaluation.rightsDataComplete);

  return {
    eligibleForFormalPath: eligible,
    allowExternalLink,
    allowEmbed,
    allowDownload,
    allowAdapt,
    allowHost,
    allowCommercialUse,
    allowSourceLink,
  };
}

export function findUnverifiedSources(
  sourceReferences: readonly DeepReadonly<SourceReference>[],
): DeepReadonly<SourceReference>[] {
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
    const optionIds = question.options.map((option) => option.id);
    const optionIdSet = new Set(optionIds);
    if (optionIdSet.size !== optionIds.length) {
      addError(
        'QUESTION_OPTION_DUPLICATE_ID',
        `questions[${index}].options`,
        '题目选项 ID 必须唯一',
      );
    }
    if (question.type === 'SINGLE_CHOICE' || question.type === 'MULTIPLE_CHOICE') {
      if (question.options.length < 2) {
        addError(
          'QUESTION_OPTIONS_INSUFFICIENT',
          `questions[${index}].options`,
          '单选题或多选题至少需要两个选项',
        );
      }
      if (question.type === 'SINGLE_CHOICE') {
        if (
          typeof question.correctAnswer !== 'string' ||
          !optionIdSet.has(question.correctAnswer)
        ) {
          addError(
            'QUESTION_CORRECT_ANSWER_INVALID',
            `questions[${index}].correctAnswer`,
            '单选题正确答案必须是现有选项 ID 之一',
          );
        }
      } else {
        const answerIds = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
        if (
          !Array.isArray(question.correctAnswer) ||
          answerIds.length === 0 ||
          new Set(answerIds).size !== answerIds.length ||
          answerIds.some((answerId) => !optionIdSet.has(answerId))
        ) {
          addError(
            'QUESTION_CORRECT_ANSWER_INVALID',
            `questions[${index}].correctAnswer`,
            '多选题正确答案必须是非空、无重复且全部存在的选项 ID',
          );
        }
      }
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

    const referencedSources = resource.sourceIds
      .map((sourceId) => sourceMap.get(sourceId))
      .filter((source): source is SourceReference => Boolean(source));
    const allSourcesVerified =
      resource.sourceIds.length > 0 &&
      referencedSources.length === resource.sourceIds.length &&
      referencedSources.every((source) => source.verificationStatus === 'VERIFIED');
    if (resource.sourceStatus === 'APPROVED' && !allSourcesVerified) {
      addError(
        'RESOURCE_SOURCE_STATUS_MISMATCH',
        `resources[${index}].sourceStatus`,
        '资源来源审核状态为 APPROVED，但引用的来源并非全部为 VERIFIED',
      );
    }
    if (resource.sourceStatus !== 'APPROVED' && allSourcesVerified) {
      addError(
        'RESOURCE_SOURCE_STATUS_MISMATCH',
        `resources[${index}].sourceStatus`,
        `资源来源审核状态为 ${resource.sourceStatus}，但引用的来源已全部为 VERIFIED，状态相互矛盾`,
      );
    }

    if (!isLicenseStatusConsistent(resource)) {
      addError(
        'RESOURCE_LICENSE_RIGHTS_STATUS_MISMATCH',
        `resources[${index}].rightsStatus`,
        `许可证为“未明确”或 unknown 时，rightsStatus 必须为 RIGHTS_PENDING，当前为 ${resource.rightsStatus}`,
      );
    }

    if (resource.rightsStatus === 'APPROVED') {
      if (isLicenseUnclear(resource.license)) {
        addError(
          'RESOURCE_LICENSE_UNCLEAR_FOR_RIGHTS_APPROVAL',
          `resources[${index}].license`,
          '许可证为“未明确”或 unknown 时，不允许 rightsStatus=APPROVED',
        );
      }
      if (!isRightsDataComplete(resource)) {
        addError(
          'RESOURCE_RIGHTS_DATA_INCOMPLETE',
          `resources[${index}].rightsStatus`,
          'rightsStatus=APPROVED 时，许可证、署名以及改编/再分发/商业使用许可不得为不完整或 unknown 状态',
        );
      }
    }

    if (
      resource.discoveredAt &&
      resource.lastCheckedAt &&
      resource.lastCheckedAt < resource.discoveredAt
    ) {
      addError(
        'RESOURCE_DATE_ORDER_INVALID',
        `resources[${index}].lastCheckedAt`,
        'lastCheckedAt 不得早于 discoveredAt',
      );
    }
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
          `正式学习路径引用了未通过资源准入与使用权限门控的资源 ${resourceId}：${evaluation.failedGates.join(', ')}`,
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
    const completeEquationParsed = parseIonicEquation(reactionCase.completeIonicEquation);
    if (!completeEquationParsed.ok) {
      addError(
        'REACTION_EQUATION_FORMAT_INVALID',
        `reactionCases[${index}].completeIonicEquation`,
        `完整离子方程式格式无法结构化解析：${completeEquationParsed.reason}`,
      );
    }

    const netEquationParsed = parseIonicEquation(reactionCase.netIonicEquation);
    if (!netEquationParsed.ok) {
      addError(
        'REACTION_EQUATION_FORMAT_INVALID',
        `reactionCases[${index}].netIonicEquation`,
        `净离子方程式格式无法结构化解析：${netEquationParsed.reason}`,
      );
    }

    if (reactionCase.spectatorIons.length > 0) {
      const normalizedSpectators = reactionCase.spectatorIons.map((ion) => ({
        ion,
        normalizedFormula: normalizeSpeciesFormula(ion.formula),
      }));

      const seenSpectators = new Set<string>();
      const duplicateSpectators: string[] = [];
      normalizedSpectators.forEach(({ ion, normalizedFormula }) => {
        if (seenSpectators.has(normalizedFormula)) {
          duplicateSpectators.push(ion.formula);
        } else {
          seenSpectators.add(normalizedFormula);
        }
      });
      if (duplicateSpectators.length > 0) {
        addError(
          'REACTION_SPECTATOR_ION_DUPLICATE',
          `reactionCases[${index}].spectatorIons`,
          `旁观离子不得重复声明：${duplicateSpectators.join('、')}`,
        );
      }

      const missingSpectators: string[] = [];
      const spectatorsMissingOneSide: string[] = [];
      const spectatorsInNet: string[] = [];

      normalizedSpectators.forEach(({ ion, normalizedFormula }, spectatorIndex) => {
        if (ion.reactantSideCoefficient !== ion.productSideCoefficient) {
          addError(
            'REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH',
            `reactionCases[${index}].spectatorIons[${spectatorIndex}].productSideCoefficient`,
            `旁观离子 ${ion.formula} 在反应物侧与生成物侧的声明计量系数必须一致：${ion.reactantSideCoefficient} ≠ ${ion.productSideCoefficient}`,
          );
        }

        if (completeEquationParsed.ok) {
          const actualReactant =
            completeEquationParsed.equation.reactants.get(normalizedFormula) ?? 0;
          const actualProduct =
            completeEquationParsed.equation.products.get(normalizedFormula) ?? 0;

          if (actualReactant === 0 && actualProduct === 0) {
            missingSpectators.push(ion.formula);
          } else if (actualReactant === 0 || actualProduct === 0) {
            spectatorsMissingOneSide.push(ion.formula);
          } else if (actualReactant !== actualProduct) {
            addError(
              'REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH',
              `reactionCases[${index}].completeIonicEquation`,
              `完整离子方程式中旁观离子 ${ion.formula} 两侧实际计量系数不一致：反应物侧 ${actualReactant} ≠ 生成物侧 ${actualProduct}`,
            );
          } else if (
            actualReactant !== ion.reactantSideCoefficient ||
            actualProduct !== ion.productSideCoefficient
          ) {
            addError(
              'REACTION_SPECTATOR_ION_COEFFICIENT_MISMATCH',
              `reactionCases[${index}].spectatorIons[${spectatorIndex}]`,
              `旁观离子 ${ion.formula} 声明计量系数（${ion.reactantSideCoefficient} / ${ion.productSideCoefficient}）与完整离子方程式实际计量系数（反应物侧 ${actualReactant} / 生成物侧 ${actualProduct}）不一致`,
            );
          }
        }

        if (netEquationParsed.ok) {
          const netReactant = netEquationParsed.equation.reactants.get(normalizedFormula) ?? 0;
          const netProduct = netEquationParsed.equation.products.get(normalizedFormula) ?? 0;
          if (netReactant > 0 || netProduct > 0) {
            spectatorsInNet.push(ion.formula);
          }
        }
      });

      if (missingSpectators.length > 0) {
        addError(
          'REACTION_SPECTATOR_ION_MISMATCH',
          `reactionCases[${index}].completeIonicEquation`,
          `完整离子方程式未包含旁观离子：${missingSpectators.join('、')}`,
        );
      }

      if (spectatorsMissingOneSide.length > 0) {
        addError(
          'REACTION_SPECTATOR_ION_BOTH_SIDES_MISSING',
          `reactionCases[${index}].completeIonicEquation`,
          `旁观离子必须在完整离子方程式的反应物侧与生成物侧同时出现：${spectatorsMissingOneSide.join('、')}`,
        );
      }

      if (spectatorsInNet.length > 0) {
        addError(
          'REACTION_NET_IONIC_CONTAINS_SPECTATOR',
          `reactionCases[${index}].netIonicEquation`,
          `净离子方程式不应包含旁观离子：${spectatorsInNet.join('、')}`,
        );
      }
      if (reactionCase.completeIonicEquation.trim() === reactionCase.netIonicEquation.trim()) {
        addError(
          'REACTION_EQUATIONS_NOT_DISTINGUISHED',
          `reactionCases[${index}].completeIonicEquation`,
          '存在旁观离子时，完整离子方程式与净离子方程式不得相同',
        );
      }
    }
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

export function assertValidCourseBundle(input: unknown): DeepReadonly<CourseBundle> {
  const bundle = parseCourseBundle(input);
  const result = validateCourseBundle(bundle);
  if (!result.valid) {
    throw new ContentValidationError('课程数据未通过完整性与引用校验', result.errors);
  }
  return bundle;
}
