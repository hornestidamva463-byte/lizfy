import type { DeepReadonly, Resource } from '../content/types';
import type { CourseRepository } from '../content/repository';
import type { DiagnosticReport } from './types';

export type MiniGameId =
  | 'RES-GAME-K1'
  | 'RES-GAME-K2'
  | 'RES-GAME-K3'
  | 'RES-GAME-K4'
  | 'RES-GAME-K5'
  | 'RES-GAME-K6'
  | 'RES-GAME-K7';

export interface TopicMultimodalPack {
  readonly knowledgePointId: string;
  readonly animation: DeepReadonly<Resource> | undefined;
  readonly game: DeepReadonly<Resource> | undefined;
  readonly video: DeepReadonly<Resource> | undefined;
  readonly videos: readonly DeepReadonly<Resource>[];
  readonly labRoute: string;
  readonly labLabel: string;
}

export interface DiagnosticRecommendationItem {
  readonly knowledgePointId: string;
  readonly title: string;
  readonly wrongCount: number;
  readonly triggeredMisconceptionIds: readonly string[];
  readonly pack: TopicMultimodalPack;
}

const LAB_MAP: Readonly<Record<string, { route: string; label: string }>> = {
  K1: { route: '/lab/conductivity', label: '导电性实验室' },
  K2: { route: '/lab/conductivity', label: '导电性实验室' },
  K3: { route: '/lab/ionic-reaction', label: '离子反应实验室' },
  K4: { route: '/lab/ionic-reaction', label: '离子反应实验室' },
  K5: { route: '/lab/ionic-reaction', label: '离子反应实验室' },
  K6: { route: '/practice/equation-builder', label: '离子方程式构建器' },
  K7: { route: '/practice/equation-builder', label: '离子方程式构建器' },
};

export function getMultimodalPackForTopic(
  topicId: string,
  repository: CourseRepository,
): TopicMultimodalPack {
  const normalized = topicId.trim().toUpperCase();
  const eligible = repository
    .listEligibleFormalPathResources()
    .filter((res) => res.knowledgePointIds.includes(normalized));

  const lab = LAB_MAP[normalized] ?? { route: '/lab/ionic-reaction', label: '离子反应实验室' };

  const videos = eligible.filter((res) => res.modality === 'video');

  return {
    knowledgePointId: normalized,
    animation: eligible.find((res) => res.modality === 'animation'),
    game: eligible.find((res) => res.modality === 'interactive'),
    video: videos[0],
    videos,
    labRoute: lab.route,
    labLabel: lab.label,
  };
}

export function getDiagnosticRecommendations(
  report: DiagnosticReport,
  repository: CourseRepository,
): readonly DiagnosticRecommendationItem[] {
  return report.byTopic
    .filter((topic) => topic.status === 'NEEDS_REVIEW')
    .map((topic) => {
      const kp = repository.getKnowledgePoint(topic.knowledgePointId);
      return {
        knowledgePointId: topic.knowledgePointId,
        title: kp?.title ?? topic.knowledgePointId,
        wrongCount: topic.wrongQuestionIds.length,
        triggeredMisconceptionIds: topic.triggeredMisconceptionIds,
        pack: getMultimodalPackForTopic(topic.knowledgePointId, repository),
      };
    });
}
