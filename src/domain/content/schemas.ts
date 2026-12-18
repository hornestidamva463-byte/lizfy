import { z } from 'zod';

export const CONTENT_SCHEMA_VERSION = '3.0.0';
export const REQUIRED_KNOWLEDGE_POINT_IDS = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7'] as const;
export const REQUIRED_KNOWLEDGE_POINT_ORDER = [1, 2, 3, 4, 5, 6, 7] as const;

const IdSchema = z
  .string()
  .min(1)
  .max(96)
  .regex(/^[A-Za-z0-9][A-Za-z0-9._:-]*$/, 'ID 只能包含字母、数字、点、下划线、冒号或连字符');

const PlainTextSchema = z
  .string()
  .trim()
  .min(1)
  .max(2000)
  .refine((value) => !/<[A-Za-z!/][^>]*>/.test(value), '纯文本字段不允许包含 HTML 标签');

// SemVer 2.0.0 官方语法：MAJOR.MINOR.PATCH[-PRERELEASE][+BUILD]。
const SEMVER_PATTERN =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

export const SemverSchema = z
  .string()
  .max(128)
  .regex(SEMVER_PATTERN, '版本号必须使用完整 SemVer 格式（MAJOR.MINOR.PATCH）');

export const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, '日期必须使用 YYYY-MM-DD 格式')
  .refine((value) => {
    const [yearText, monthText, dayText] = value.split('-');
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) {
      return false;
    }
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, '日期必须是真实存在的日历日期');

const HttpUrlSchema = z
  .string()
  .max(2048)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }, '仅允许 http 或 https URL');

export const ContentStatusSchema = z.enum(['UNDER_CONSTRUCTION', 'READY_FOR_REVIEW', 'APPROVED']);

export const ContentLayerSchema = z.enum(['TEXTBOOK_CORE', 'CURRICULUM_STANDARD', 'EXTENSION']);

export const SourceTypeSchema = z.enum([
  'TEXTBOOK',
  'CURRICULUM_STANDARD',
  'INTERNAL_BASELINE',
  'EXTENSION',
]);

export const SourceVerificationStatusSchema = z.enum(['VERIFIED', 'PENDING', 'UNVERIFIED']);

export const SourceReferenceSchema = z
  .object({
    id: IdSchema,
    title: PlainTextSchema,
    sourceType: SourceTypeSchema,
    citation: PlainTextSchema,
    locator: PlainTextSchema.optional(),
    url: HttpUrlSchema.optional(),
    versionLabel: PlainTextSchema,
    verificationStatus: SourceVerificationStatusSchema,
    notes: PlainTextSchema.optional(),
  })
  .strict();

export const TextbookBindingSchema = z
  .object({
    edition: PlainTextSchema,
    volume: PlainTextSchema,
    chapter: PlainTextSchema,
    section: PlainTextSchema,
    sectionTitle: PlainTextSchema,
  })
  .strict();

export const CourseSchema = z
  .object({
    id: IdSchema,
    title: PlainTextSchema,
    description: PlainTextSchema,
    textbook: TextbookBindingSchema,
    contentVersion: SemverSchema,
    schemaVersion: SemverSchema,
    contentStatus: ContentStatusSchema,
    defaultEntryPointId: IdSchema,
    knowledgePointIds: z.array(IdSchema),
    sourceIds: z.array(IdSchema),
  })
  .strict();

export const KnowledgePointSchema = z
  .object({
    id: IdSchema,
    courseId: IdSchema,
    order: z.number().int().min(1).max(7),
    title: PlainTextSchema,
    summary: PlainTextSchema,
    objectives: z.array(PlainTextSchema).min(1),
    contentStatus: ContentStatusSchema,
    contentLayer: ContentLayerSchema,
    sourceIds: z.array(IdSchema),
  })
  .strict();

export const MisconceptionSchema = z
  .object({
    id: IdSchema,
    courseId: IdSchema,
    label: PlainTextSchema,
    remediationHint: PlainTextSchema,
    relatedKnowledgePointIds: z.array(IdSchema).min(1),
    sourceIds: z.array(IdSchema),
  })
  .strict();

export const QuestionTypeSchema = z.enum([
  'SINGLE_CHOICE',
  'MULTIPLE_CHOICE',
  'TRUE_FALSE',
  'EQUATION_INPUT',
  'SHORT_ANSWER',
  'ORDERING',
  'MATCHING',
]);

export const DifficultySchema = z.enum(['BASIC', 'INTERMEDIATE', 'ADVANCED']);

export const QuestionOptionSchema = z
  .object({
    id: IdSchema,
    text: PlainTextSchema,
  })
  .strict();

export const ScoringRuleSchema = z
  .object({
    mode: z.enum(['EXACT', 'PARTIAL']),
    maxScore: z.number().int().positive(),
  })
  .strict();

export const QuestionImageSchema = z
  .object({
    url: z.string().min(1),
    alt: PlainTextSchema,
    caption: PlainTextSchema.optional(),
    widthPx: z.number().int().min(80).max(760).optional(),
  })
  .strict();

export const QuestionTableSchema = z
  .object({
    headers: z.array(z.string()).min(1),
    rows: z.array(z.array(z.string()).min(1)).min(1),
    caption: PlainTextSchema.optional(),
    trailingPrompt: PlainTextSchema.optional(),
  })
  .strict();

export const QuestionOptionLayoutSchema = z.enum(['STACK', 'GRID_2']);

export const QuestionSchema = z
  .object({
    id: IdSchema,
    courseId: IdSchema,
    knowledgePointId: IdSchema,
    type: QuestionTypeSchema,
    difficulty: DifficultySchema,
    stem: PlainTextSchema,
    images: z.array(QuestionImageSchema).optional(),
    table: QuestionTableSchema.optional(),
    optionLayout: QuestionOptionLayoutSchema.optional(),
    options: z.array(QuestionOptionSchema),
    correctAnswer: z.union([PlainTextSchema, z.array(PlainTextSchema).min(1)]),
    explanation: PlainTextSchema,
    misconceptionIds: z.array(IdSchema),
    scoringRule: ScoringRuleSchema,
    contentStatus: ContentStatusSchema,
    contentLayer: ContentLayerSchema,
    sourceIds: z.array(IdSchema),
  })
  .strict();

export const ResourceModalitySchema = z.enum([
  'video',
  'audio',
  'image',
  'animation',
  'simulation',
  'interactive',
  '3d',
  'text',
  'data',
  'other',
]);

export const ResourceIntendedUseSchema = z.enum(['link', 'embed', 'download', 'adapt', 'host']);

export const ResourceHostingModeSchema = z.enum([
  'external-link',
  'embed',
  'local',
  'third-party-host',
  'unknown',
]);

export const ResourceGateStatusSchema = z.enum(['APPROVED', 'PENDING', 'REJECTED', 'UNVERIFIED']);

export const ResourceRightsStatusSchema = z.enum([
  'APPROVED',
  'RIGHTS_PENDING',
  'REJECTED',
  'UNVERIFIED',
]);

export const PermissionStatusSchema = z.enum(['yes', 'no', 'conditional', 'unknown']);

export const ResourceSchema = z
  .object({
    id: IdSchema,
    courseId: IdSchema,
    knowledgePointIds: z.array(IdSchema),
    title: PlainTextSchema,
    modality: ResourceModalitySchema,
    contentLayer: ContentLayerSchema,
    sourceUrl: HttpUrlSchema.optional(),
    creator: PlainTextSchema.optional(),
    publicationOrVersion: PlainTextSchema.optional(),
    license: PlainTextSchema,
    licenseUrl: HttpUrlSchema.optional(),
    attribution: PlainTextSchema,
    adaptationAllowed: PermissionStatusSchema,
    redistributionAllowed: PermissionStatusSchema,
    commercialUseAllowed: PermissionStatusSchema,
    intendedUse: ResourceIntendedUseSchema,
    hostingMode: ResourceHostingModeSchema,
    format: PlainTextSchema.optional(),
    language: PlainTextSchema.optional(),
    accessibility: PlainTextSchema.optional(),
    discoveredAt: IsoDateSchema.optional(),
    lastCheckedAt: IsoDateSchema.optional(),
    sourceStatus: ResourceGateStatusSchema,
    rightsStatus: ResourceRightsStatusSchema,
    contentStatus: ResourceGateStatusSchema,
    pedagogyStatus: ResourceGateStatusSchema,
    technicalStatus: ResourceGateStatusSchema,
    reviewer: PlainTextSchema.optional(),
    reviewedAt: IsoDateSchema.optional(),
    sourceIds: z.array(IdSchema),
    evidencePath: PlainTextSchema.optional(),
    notes: PlainTextSchema.optional(),
  })
  .strict();

export const ActivityTypeSchema = z.enum([
  'EXPLAIN',
  'OBSERVE',
  'PREDICT',
  'INTERACT',
  'PRACTICE',
  'REFLECT',
  'CHECK',
]);

export const PathScopeSchema = z.enum(['FORMAL', 'SUPPLEMENTARY']);

export const LearningActivitySchema = z
  .object({
    id: IdSchema,
    courseId: IdSchema,
    knowledgePointId: IdSchema,
    order: z.number().int().positive(),
    title: PlainTextSchema,
    description: PlainTextSchema,
    activityType: ActivityTypeSchema,
    pathScope: PathScopeSchema,
    resourceIds: z.array(IdSchema),
    contentStatus: ContentStatusSchema,
    contentLayer: ContentLayerSchema,
    sourceIds: z.array(IdSchema),
  })
  .strict();

export const ChemicalSpeciesStateSchema = z.enum(['SOLID', 'LIQUID', 'AQUEOUS', 'MOLTEN', 'GAS']);

export const ChemicalSpeciesSchema = z
  .object({
    name: PlainTextSchema,
    formula: PlainTextSchema,
    state: ChemicalSpeciesStateSchema,
    stoichiometricCoefficient: z.number().int().positive(),
  })
  .strict();

export const SpectatorIonSchema = z
  .object({
    formula: PlainTextSchema,
    reactantSideCoefficient: z.number().int().positive(),
    productSideCoefficient: z.number().int().positive(),
  })
  .strict();

export const ReactionCaseSchema = z
  .object({
    id: IdSchema,
    courseId: IdSchema,
    knowledgePointIds: z.array(IdSchema),
    title: PlainTextSchema,
    reactants: z.array(ChemicalSpeciesSchema).min(1),
    products: z.array(ChemicalSpeciesSchema).min(1),
    predictionOptions: z.array(PlainTextSchema).min(1),
    macroscopicPhenomenon: PlainTextSchema,
    microscopicExplanation: PlainTextSchema,
    chemicalEquation: PlainTextSchema,
    completeIonicEquation: PlainTextSchema,
    netIonicEquation: PlainTextSchema,
    spectatorIons: z.array(SpectatorIonSchema),
    reactionConditions: PlainTextSchema,
    misconceptionIds: z.array(IdSchema),
    particleModelIsSchematic: z.boolean(),
    contentStatus: ContentStatusSchema,
    contentLayer: ContentLayerSchema,
    sourceIds: z.array(IdSchema),
  })
  .strict();

export const CourseBundleSchema = z
  .object({
    course: CourseSchema,
    knowledgePoints: z.array(KnowledgePointSchema),
    misconceptions: z.array(MisconceptionSchema),
    questions: z.array(QuestionSchema),
    resources: z.array(ResourceSchema),
    learningActivities: z.array(LearningActivitySchema),
    reactionCases: z.array(ReactionCaseSchema),
    sourceReferences: z.array(SourceReferenceSchema),
  })
  .strict();
