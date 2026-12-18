import { z } from 'zod';
import type {
  ActivityTypeSchema,
  ChemicalSpeciesSchema,
  ChemicalSpeciesStateSchema,
  ContentLayerSchema,
  ContentStatusSchema,
  CourseBundleSchema,
  CourseSchema,
  DifficultySchema,
  KnowledgePointSchema,
  LearningActivitySchema,
  MisconceptionSchema,
  PathScopeSchema,
  PermissionStatusSchema,
  QuestionImageSchema,
  QuestionOptionLayoutSchema,
  QuestionTableSchema,
  QuestionOptionSchema,
  QuestionSchema,
  QuestionTypeSchema,
  ReactionCaseSchema,
  ResourceGateStatusSchema,
  ResourceHostingModeSchema,
  ResourceIntendedUseSchema,
  ResourceModalitySchema,
  ResourceRightsStatusSchema,
  ResourceSchema,
  ScoringRuleSchema,
  SourceReferenceSchema,
  SpectatorIonSchema,
  SourceTypeSchema,
  SourceVerificationStatusSchema,
  TextbookBindingSchema,
} from './schemas';

export type ContentStatus = z.infer<typeof ContentStatusSchema>;
export type ContentLayer = z.infer<typeof ContentLayerSchema>;
export type SourceType = z.infer<typeof SourceTypeSchema>;
export type SourceVerificationStatus = z.infer<typeof SourceVerificationStatusSchema>;
export type SourceReference = z.infer<typeof SourceReferenceSchema>;
export type TextbookBinding = z.infer<typeof TextbookBindingSchema>;
export type Course = z.infer<typeof CourseSchema>;
export type KnowledgePoint = z.infer<typeof KnowledgePointSchema>;
export type Misconception = z.infer<typeof MisconceptionSchema>;
export type QuestionType = z.infer<typeof QuestionTypeSchema>;
export type Difficulty = z.infer<typeof DifficultySchema>;
export type QuestionImage = z.infer<typeof QuestionImageSchema>;
export type QuestionTable = z.infer<typeof QuestionTableSchema>;
export type QuestionOptionLayout = z.infer<typeof QuestionOptionLayoutSchema>;
export type QuestionOption = z.infer<typeof QuestionOptionSchema>;
export type ScoringRule = z.infer<typeof ScoringRuleSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type ResourceModality = z.infer<typeof ResourceModalitySchema>;
export type ResourceIntendedUse = z.infer<typeof ResourceIntendedUseSchema>;
export type ResourceHostingMode = z.infer<typeof ResourceHostingModeSchema>;
export type ResourceGateStatus = z.infer<typeof ResourceGateStatusSchema>;
export type ResourceRightsStatus = z.infer<typeof ResourceRightsStatusSchema>;
export type PermissionStatus = z.infer<typeof PermissionStatusSchema>;
export type Resource = z.infer<typeof ResourceSchema>;
export type ActivityType = z.infer<typeof ActivityTypeSchema>;
export type PathScope = z.infer<typeof PathScopeSchema>;
export type LearningActivity = z.infer<typeof LearningActivitySchema>;
export type ChemicalSpeciesState = z.infer<typeof ChemicalSpeciesStateSchema>;
export type ChemicalSpecies = z.infer<typeof ChemicalSpeciesSchema>;
export type SpectatorIon = z.infer<typeof SpectatorIonSchema>;
export type ReactionCase = z.infer<typeof ReactionCaseSchema>;
export type CourseBundle = z.infer<typeof CourseBundleSchema>;

export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer U)[]
    ? ReadonlyArray<DeepReadonly<U>>
    : T extends object
      ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
      : T;

export interface ValidationIssue {
  severity: 'error' | 'warning';
  code: string;
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export interface ResourceGateEvaluation {
  sourceApproved: boolean;
  rightsApproved: boolean;
  rightsDataComplete: boolean;
  licenseStatusConsistent: boolean;
  contentApproved: boolean;
  pedagogyApproved: boolean;
  technicalApproved: boolean;
  intendedUsePermissionAllowed: boolean;
  eligibleForFormalPath: boolean;
  failedGates: string[];
  rightsPending: boolean;
}

export interface ResourceAccessPolicy {
  eligibleForFormalPath: boolean;
  allowExternalLink: boolean;
  allowEmbed: boolean;
  allowDownload: boolean;
  allowAdapt: boolean;
  allowHost: boolean;
  allowCommercialUse: boolean;
  allowSourceLink: boolean;
}
