import { ionicReactionCourseBundle } from '../../content/courses/ionic-reaction/v1';
import { getEffectiveQuestions } from '../content/customQuestions';
import type { DeepReadonly, Question } from '../content/types';
import { computePrePostComparison, getLatestPreTestSession } from '../learning/postTest';
import type { LearningState, QuizSessionRecord } from '../learning/types';

export const AI_CONFIG_STORAGE_KEY = 'lizfy_ai_config_v1';
export const AI_CONFIG_UPDATED_EVENT = 'lizfy:ai-config-updated';

export interface AiExternalConfig {
  readonly enabled: boolean;
  readonly apiBaseUrl: string;
  readonly apiKey: string;
  readonly model: string;
}

export interface AiActionLink {
  readonly label: string;
  readonly to: string;
}

export interface AiMessage {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly createdAt: string;
  readonly badge?: string;
  readonly links?: readonly AiActionLink[];
}

export interface AiAssistantContext {
  readonly learningState: LearningState;
  readonly currentPath: string;
  readonly studentName?: string;
}

export const DEFAULT_AI_CONFIG: AiExternalConfig = {
  enabled: false,
  apiBaseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'gpt-4o-mini',
};

export function loadAiConfig(): AiExternalConfig {
  try {
    const raw = window.localStorage.getItem(AI_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_AI_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AiExternalConfig>;
    return {
      enabled: Boolean(parsed.enabled && parsed.apiKey?.trim()),
      apiBaseUrl: parsed.apiBaseUrl?.trim() || DEFAULT_AI_CONFIG.apiBaseUrl,
      apiKey: parsed.apiKey?.trim() || '',
      model: parsed.model?.trim() || DEFAULT_AI_CONFIG.model,
    };
  } catch {
    return DEFAULT_AI_CONFIG;
  }
}

export function saveAiConfig(config: AiExternalConfig): void {
  try {
    window.localStorage.setItem(AI_CONFIG_STORAGE_KEY, JSON.stringify(config));
    window.dispatchEvent(new CustomEvent(AI_CONFIG_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function formatAnswer(ans: string | readonly string[]): string {
  return Array.isArray(ans) ? ans.join('、') : String(ans);
}

function getLatestPostOrFinalSession(state: LearningState): {
  session: QuizSessionRecord | null;
  isPostTest: boolean;
} {
  const postSessions = state.sessions.filter((s) => s.kind === 'POST_TEST');
  if (postSessions.length > 0) {
    return { session: postSessions[postSessions.length - 1], isPostTest: true };
  }
  const finalSessions = state.sessions.filter((s) => s.kind === 'FINAL');
  if (finalSessions.length > 0) {
    return { session: finalSessions[finalSessions.length - 1], isPostTest: false };
  }
  return { session: null, isPostTest: false };
}

/**
 * 根据学生后测（或综合测试）的对错情况，结合题目所属知识点 K1–K7 与迷思概念 D1–D10 生成结构化学情诊断
 */
export function buildPostTestDiagnosis(
  state: LearningState,
  studentName?: string,
): { content: string; badge: string; links: AiActionLink[] } {
  const effectiveQuestions = getEffectiveQuestions(ionicReactionCourseBundle.questions);
  const qMap = new Map<string, DeepReadonly<Question>>(effectiveQuestions.map((q) => [q.id, q]));
  const kpMap = new Map(ionicReactionCourseBundle.knowledgePoints.map((kp) => [kp.id, kp]));
  const miscMap = new Map(ionicReactionCourseBundle.misconceptions.map((m) => [m.id, m]));

  const { session, isPostTest } = getLatestPostOrFinalSession(state);
  const greeting = studentName ? `${studentName}同学` : '同学';

  if (!session) {
    const diagCount = state.sessions.filter((s) => s.kind === 'DIAGNOSTIC').length;
    const extraHint =
      diagCount > 0
        ? `目前系统已记录你完成了 ${diagCount} 次前测诊断，且已学习 ${state.completedTopicIds.length} 个知识点；完成「学后测试」后，我就能结合你的前测与后测变式题对错情况，逐个知识点为你做深度学情诊断。`
        : '目前系统尚未检测到你的「学后测试」提交记录。建议先完成知识诊断与 K1–K7 学习，再完成「学后测试」，我就能根据你的每道题对错与对应知识点生成专属学情诊断报告。';

    return {
      badge: '学情诊断 · 待完成后测',
      content: `${greeting}，你好！\n\n${extraHint}`,
      links: [
        { label: '前往学后测试', to: '/assessment' },
        { label: '先做知识诊断（前测）', to: '/diagnostic' },
      ],
    };
  }

  const total = session.totalQuestions || session.attempts.length;
  const correct = session.correctCount;
  const wrongCount = total - correct;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  const preTest = isPostTest ? getLatestPreTestSession(state) : null;
  const comparison =
    isPostTest && preTest
      ? computePrePostComparison(preTest, session, ionicReactionCourseBundle.knowledgePoints)
      : null;

  // 按知识点分组统计后测对错
  const byKp = new Map<
    string,
    { correctIds: string[]; wrongIds: string[]; wrongAttempts: typeof session.attempts }
  >();

  for (const attempt of session.attempts) {
    const entry = byKp.get(attempt.knowledgePointId) ?? {
      correctIds: [],
      wrongIds: [],
      wrongAttempts: [],
    };
    if (attempt.isCorrect) {
      entry.correctIds.push(attempt.questionId);
    } else {
      entry.wrongIds.push(attempt.questionId);
      entry.wrongAttempts = [...entry.wrongAttempts, attempt];
    }
    byKp.set(attempt.knowledgePointId, entry);
  }

  const masteredKps: string[] = [];
  const partialKps: string[] = [];
  const weakKps: string[] = [];

  for (const [kpId, stat] of byKp.entries()) {
    const kpTitle = kpMap.get(kpId)?.title ?? kpId;
    if (stat.wrongIds.length === 0) {
      masteredKps.push(
        `${kpId}（${kpTitle}）：答对 ${stat.correctIds.length}/${stat.correctIds.length} 题`,
      );
    } else if (stat.correctIds.length > 0) {
      partialKps.push(
        `${kpId}（${kpTitle}）：答对 ${stat.correctIds.length} 题、答错 ${stat.wrongIds.length} 题`,
      );
    } else {
      weakKps.push(
        `${kpId}（${kpTitle}）：答错 ${stat.wrongIds.length}/${stat.wrongIds.length} 题`,
      );
    }
  }

  const lines: string[] = [];
  const examLabel = isPostTest ? '学后定向后测' : '全章综合测试';
  lines.push(`【${greeting} · ${examLabel} AI 学情诊断报告】`);
  lines.push('');

  // 1. 总体表现
  let summaryLine = `1. 总体掌握度：本次共作答 ${total} 题，答对 ${correct} 题，答错 ${wrongCount} 题，正确率 ${accuracy}%。`;
  if (comparison) {
    const deltaSign = comparison.accuracyDeltaPercent >= 0 ? '+' : '';
    summaryLine += `对比前测正确率 ${comparison.preAccuracyPercent}%，学后变化 ${deltaSign}${comparison.accuracyDeltaPercent}%。`;
  }
  lines.push(summaryLine);

  if (accuracy === 100) {
    lines.push(
      '总体评价：表现非常优秀！本次测验涉及的所有知识点均已稳固掌握，可以查看完整学习报告或在知识课堂复习进阶要点。',
    );
  } else if (accuracy >= 75) {
    lines.push('总体评价：整体掌握良好，核心概念清晰，仅在个别易错细节上仍有提升空间。');
  } else {
    lines.push(
      '总体评价：当前仍有关键薄弱知识点尚未完全打通，建议按照下方薄弱知识点优先级逐个回看课堂精讲并重做变式题。',
    );
  }

  // 2. 分知识点掌握画像
  lines.push('');
  lines.push('2. 分知识点掌握画像：');
  if (masteredKps.length > 0) {
    lines.push(`- 已稳固掌握：${masteredKps.join('；')}`);
  }
  if (partialKps.length > 0) {
    lines.push(`- 部分掌握（需巩固）：${partialKps.join('；')}`);
  }
  if (weakKps.length > 0) {
    lines.push(`- 重点薄弱（优先补学）：${weakKps.join('；')}`);
  }

  // 3. 错题与迷思概念逐项拆解
  const wrongAttempts = session.attempts.filter((a) => !a.isCorrect);
  const links: AiActionLink[] = [];
  const addedLinkKps = new Set<string>();

  if (wrongAttempts.length > 0) {
    lines.push('');
    lines.push('3. 错题知识点与迷思定位：');
    for (const attempt of wrongAttempts) {
      const q = qMap.get(attempt.questionId);
      const kpTitle = kpMap.get(attempt.knowledgePointId)?.title ?? attempt.knowledgePointId;
      const miscLabels = attempt.misconceptionIds
        .map((id) => miscMap.get(id)?.label)
        .filter((v): v is string => Boolean(v));
      const userAns = formatAnswer(attempt.selectedAnswer);
      const rightAns = q ? formatAnswer(q.correctAnswer) : '见解析';
      lines.push(
        `- [${attempt.knowledgePointId} ${kpTitle}] 题号 ${attempt.questionId}：你选了 ${userAns}，正确答案为 ${rightAns}` +
          (miscLabels.length > 0 ? `（触发易错点：${miscLabels.join('、')}）` : '') +
          (q ? `。要点：${q.explanation}` : '。'),
      );

      if (!addedLinkKps.has(attempt.knowledgePointId)) {
        addedLinkKps.add(attempt.knowledgePointId);
        links.push({
          label: `去复习 ${attempt.knowledgePointId} ${kpTitle}`,
          to: `/learn/${attempt.knowledgePointId.toLowerCase()}`,
        });
      }
    }

    lines.push('');
    lines.push(
      `4. 个性化复习建议：建议先按上方链接回看 ${[...addedLinkKps].join(' → ')} 的核心概念与高频易错辨析，再通过「学后测试」重新检验巩固效果。`,
    );
    links.push({ label: '去学后测试重新检验', to: '/post-test' });
  } else {
    lines.push('');
    lines.push(
      '3. 进阶建议：本次测验零错题！你可以查看完整学习报告留存记录，或按学习路径回顾拓展要点。',
    );
    links.push({ label: '查看学习路径', to: '/path' });
    links.push({ label: '查看学习报告', to: '/report' });
  }

  return {
    badge: `AI 学情诊断 · 正确率 ${accuracy}%`,
    content: lines.join('\n'),
    links,
  };
}

interface TopicRule {
  readonly kpId: string;
  readonly keywords: readonly string[];
  readonly quickTip: string;
}

const TOPIC_RULES: readonly TopicRule[] = [
  {
    kpId: 'K1',
    keywords: [
      '电解质',
      '非电解质',
      '导电',
      '铜',
      '石墨',
      '蔗糖',
      '乙醇',
      '酒精',
      '氯化钠固体',
      'co2',
      'so2',
      'nh3',
      '熔融',
    ],
    quickTip:
      '判断电解质抓两条硬标准：①必须是化合物（单质如铜、石墨和混合物如稀硫酸、NaCl 溶液既不是电解质也不是非电解质）；②在水溶液或熔融状态下自身能电离出自由移动的离子（CO2、SO3、NH3 溶于水导电是因为与水反应生成了新电解质，它们自身属于非电解质；BaSO4、AgCl 虽难溶，但熔融状态能导电，属于电解质）。',
  },
  {
    kpId: 'K2',
    keywords: ['电离', '电离方程式', '酸式盐', 'nahso4', 'nahco3', '硫酸氢钠', '碳酸氢钠', '通电'],
    quickTip:
      '电离不需要通电，只要溶于水或受热熔融即可自发发生。高频易错对比：NaHSO4 在水溶液中完全电离为 Na+ + H+ + SO42-（熔融状态电离为 Na+ + HSO4-）；NaHCO3 是弱酸的酸式盐，在水溶液中电离为 Na+ + HCO3-，HCO3- 不能拆成 H+ 和 CO32-。',
  },
  {
    kpId: 'K3',
    keywords: ['离子反应', '实质', '旁观离子', '概念', '本质', '复分解'],
    quickTip:
      '离子反应是指有离子参加或有离子生成的化学反应。复分解型离子反应的实质，是溶液中某些反应物离子因结合生成沉淀、气体或难电离物质而使离子浓度减小；未发生变化的离子（如 Na+、Cl- 在部分反应中）称为旁观离子。',
  },
  {
    kpId: 'K4',
    keywords: [
      '发生条件',
      '沉淀',
      '气体',
      '水',
      '难电离',
      '检验',
      '鉴别',
      '硫酸根',
      '氯离子',
      '碳酸根',
    ],
    quickTip:
      '溶液中复分解型离子反应只需满足“生成沉淀、放出气体、生成水或其他难电离物质”三者之一即可发生。检验 SO42- 时要先加稀盐酸排除 CO32-、Ag+ 干扰，再加 BaCl2 溶液；检验 Cl- 要用稀硝酸酸化的 AgNO3 溶液。',
  },
  {
    kpId: 'K5',
    keywords: [
      '共存',
      '有色',
      '无色',
      '酸性',
      '碱性',
      '石蕊',
      'ph',
      'fe3+',
      'cu2+',
      'mno4-',
      'fe2+',
      '推断',
    ],
    quickTip:
      '离子共存解题口诀“先看隐含条件，再查两两反应”：①无色透明溶液排除 Cu2+（蓝）、Fe3+（棕黄）、Fe2+（浅绿）、MnO4-（紫红）；②强酸性（含大量 H+、石蕊变红）排除 OH-、CO32-、HCO3-、CH3COO- 等；③强碱性（含大量 OH-）排除 H+、NH4+、Mg2+、Cu2+、Fe3+、HCO3- 等；④再查是否生成 BaSO4、CaCO3、AgCl 等沉淀。',
  },
  {
    kpId: 'K6',
    keywords: [
      '书写',
      '拆写',
      '怎么拆',
      '不能拆',
      '能拆',
      '四步',
      '写拆删查',
      '醋酸',
      '碳酸钙',
      '石灰乳',
      '澄清石灰水',
    ],
    quickTip:
      '离子方程式书写“写、拆、删、查”四步法：只有易溶且易电离的强酸（HCl、H2SO4、HNO3）、强碱（NaOH、KOH、Ba(OH)2、澄清石灰水）和可溶性盐才能拆成离子；单质、氧化物（如 Fe2O3）、难溶物（如 CaCO3、BaSO4、Cu(OH)2）、弱酸（CH3COOH）、弱碱（NH3·H2O）、水、气体、石灰乳均保留化学式不拆。',
  },
  {
    kpId: 'K7',
    keywords: [
      '正误',
      '意义',
      '同一离子方程式',
      '电荷守恒',
      '原子守恒',
      '定量',
      '过量',
      '少量',
      '定1法',
      '铁锈',
      'h+ + oh-',
    ],
    quickTip:
      '判断离子方程式正误“五查”：①查反应事实（如 Fe 与稀盐酸生成 Fe2+ 而非 Fe3+）；②查拆写规则（弱酸、沉淀、氧化物不拆）；③查原子守恒；④查电荷守恒（如 Cu + 2Ag+ = Cu2+ + 2Ag）；⑤查配比与用量（如 Ba(OH)2 与稀硫酸应为 Ba2+ + 2OH- + 2H+ + SO42- = BaSO4↓ + 2H2O，定量题用“定 1 法”把少量物质定为 1）。',
  },
];

/**
 * 离线知识库智能回答引擎：基于课程 K1–K7 精讲、迷思库与 83 题库精准作答
 */
export function answerStudentQuestionOffline(
  rawQuery: string,
  context: AiAssistantContext,
): { content: string; badge: string; links: AiActionLink[] } {
  const query = rawQuery.trim();
  const lower = query.toLowerCase();

  // 1. 学情诊断 / 后测分析意图
  if (/诊断|后测|学情|学习情况|分析.*(成绩|错题|掌握)|总结.*(学习|测验)/.test(query)) {
    return buildPostTestDiagnosis(context.learningState, context.studentName);
  }

  // 2. 精确题号查询（如 Q-K1-01 或 Q-IMP-14）
  const qIdMatch = query.match(/Q-[A-Z0-9]+-\d+/i);
  if (qIdMatch) {
    const targetId = qIdMatch[0].toUpperCase();
    const effectiveQuestions = getEffectiveQuestions(ionicReactionCourseBundle.questions);
    const found = effectiveQuestions.find((q) => q.id.toUpperCase() === targetId);
    if (found) {
      const kp = ionicReactionCourseBundle.knowledgePoints.find(
        (k) => k.id === found.knowledgePointId,
      );
      return {
        badge: `题目精讲 · ${found.id}`,
        content: [
          `题目 ${found.id}（所属知识点：${found.knowledgePointId} ${kp?.title ?? ''}）`,
          `题干：${found.stem}`,
          `正确答案：${formatAnswer(found.correctAnswer)}`,
          `详细解析：${found.explanation}`,
        ].join('\n'),
        links: [
          {
            label: `前往 ${found.knowledgePointId} 知识课堂`,
            to: `/learn/${found.knowledgePointId.toLowerCase()}`,
          },
          { label: '前往学后测试检验', to: '/post-test' },
        ],
      };
    }
  }

  // 3. 匹配 K1–K7 知识点（支持显式写 K1~K7 或按化学关键词打分）
  const kpExplicit = query.match(/\bK([1-7])\b/i);
  let bestRule: TopicRule | null = null;
  let bestScore = 0;

  if (kpExplicit) {
    const kpId = `K${kpExplicit[1]}`;
    bestRule = TOPIC_RULES.find((r) => r.kpId === kpId) ?? null;
    bestScore = 10;
  } else {
    for (const rule of TOPIC_RULES) {
      let score = 0;
      for (const kw of rule.keywords) {
        if (lower.includes(kw.toLowerCase())) {
          score += kw.length >= 3 ? 3 : 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestRule = rule;
      }
    }
  }

  if (bestRule && bestScore > 0) {
    const kp = ionicReactionCourseBundle.knowledgePoints.find((k) => k.id === bestRule!.kpId);
    const relatedMiscs = ionicReactionCourseBundle.misconceptions.filter((m) =>
      m.relatedKnowledgePointIds.includes(bestRule!.kpId),
    );
    const lines: string[] = [
      `【${bestRule.kpId} ${kp?.title ?? ''} · 助教解答】`,
      bestRule.quickTip,
    ];
    if (relatedMiscs.length > 0) {
      lines.push('');
      lines.push('高频避坑提醒：');
      for (const m of relatedMiscs.slice(0, 2)) {
        lines.push(`- ${m.label}：${m.remediationHint}`);
      }
    }
    return {
      badge: `知识点答疑 · ${bestRule.kpId}`,
      content: lines.join('\n'),
      links: [
        {
          label: `进入 ${bestRule.kpId} ${kp?.title ?? ''} 课堂`,
          to: `/learn/${bestRule.kpId.toLowerCase()}`,
        },
        { label: '去学后测试检验一下', to: '/post-test' },
      ],
    };
  }

  // 4. 通用兜底引导
  const currentKpMatch = context.currentPath.match(/\/learn\/(k[1-7])/i);
  const links: AiActionLink[] = [
    { label: '前往学后测试', to: '/post-test' },
    { label: '查看学习路径', to: '/path' },
  ];
  if (currentKpMatch) {
    const kpId = currentKpMatch[1].toUpperCase();
    links.unshift({ label: `继续学习 ${kpId}`, to: `/learn/${kpId.toLowerCase()}` });
  }

  return {
    badge: '离析 AI 助教',
    content: [
      '我可以随时为你解答高中化学《离子反应》（K1–K7）中的任何问题，例如：',
      '- 概念辨析：如“CO2 和 BaSO4 哪个是电解质？”、“NaHSO4 和 NaHCO3 怎么电离？”',
      '- 解题技巧：如“离子共存有哪些有色离子和隐含条件？”、“离子方程式哪些物质不能拆？”',
      '- 题号讲解：直接输入题号（如 Q-K5-01、Q-IMP-14）即可查看详细解析。',
      '- 学情诊断：完成「学后测试」后，点击上方「📊 诊断我的后测学情」，我将结合你的对错题与知识点生成专属诊断报告。',
    ].join('\n'),
    links,
  };
}

export interface AiProviderTemplate {
  readonly id: 'aliyun' | 'deepseek' | 'doubao' | 'siliconflow' | 'openai' | 'custom';
  readonly label: string;
  readonly baseUrl: string;
  readonly modelPlaceholder: string;
  readonly hint: string;
}

export const AI_PROVIDER_TEMPLATES: readonly AiProviderTemplate[] = [
  {
    id: 'aliyun',
    label: '阿里云百炼',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    modelPlaceholder: 'qwen-plus 或 deepseek-v3',
    hint: '通用 OpenAI 兼容端点；如使用专属部署域名，可点「自定义」粘贴。',
  },
  {
    id: 'deepseek',
    label: 'DeepSeek 官方',
    baseUrl: 'https://api.deepseek.com/v1',
    modelPlaceholder: 'deepseek-chat',
    hint: '支持 deepseek-chat / deepseek-reasoner。',
  },
  {
    id: 'doubao',
    label: '豆包（火山方舟）',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    modelPlaceholder: 'doubao-1-5-pro-32k-250115 或接入点 ep-xxx',
    hint: '火山引擎方舟 OpenAI 兼容地址，模型名填写模型 ID 或推理接入点 ID。',
  },
  {
    id: 'siliconflow',
    label: '硅基流动',
    baseUrl: 'https://api.siliconflow.cn/v1',
    modelPlaceholder: 'deepseek-ai/DeepSeek-V3',
    hint: '支持 DeepSeek、Qwen 等多款开源模型。',
  },
  {
    id: 'openai',
    label: 'OpenAI 官方',
    baseUrl: 'https://api.openai.com/v1',
    modelPlaceholder: 'gpt-4o-mini',
    hint: 'OpenAI 官方兼容地址。',
  },
  {
    id: 'custom',
    label: '自定义 URL',
    baseUrl: '',
    modelPlaceholder: '输入对应平台的模型名称',
    hint: '填写任意 OpenAI 兼容的 Base URL（末尾无需加 /chat/completions）。',
  },
];

export function sanitizeAiBaseUrl(raw: string): string {
  return raw
    .trim()
    .replace(/[\]\s"'`]+$/g, '')
    .replace(/\/chat\/completions\/?$/i, '')
    .replace(/\/+$/, '');
}

export interface ServerAiStatus {
  storageAvailable: boolean;
  configured: boolean;
  enabled: boolean;
  hasApiKey: boolean;
  baseUrl: string;
  model: string;
  updatedAt: string;
}

const EMPTY_SERVER_STATUS: ServerAiStatus = {
  storageAvailable: false,
  configured: false,
  enabled: false,
  hasApiKey: false,
  baseUrl: '',
  model: '',
  updatedAt: '',
};

let cachedServerAiStatus: ServerAiStatus | null = null;

export function clearLegacyLocalAiKey(): void {
  try {
    window.localStorage.removeItem(AI_CONFIG_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(AI_CONFIG_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export async function fetchServerAiStatus(forceRefresh = false): Promise<ServerAiStatus> {
  if (!forceRefresh && cachedServerAiStatus) {
    return cachedServerAiStatus;
  }
  if (typeof fetch !== 'function') {
    return EMPTY_SERVER_STATUS;
  }
  try {
    const response = await fetch('/api/ai-status', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (!response.ok || !contentType.includes('application/json')) {
      cachedServerAiStatus = EMPTY_SERVER_STATUS;
      return cachedServerAiStatus;
    }
    const data = (await response.json()) as Partial<ServerAiStatus>;
    cachedServerAiStatus = {
      storageAvailable: Boolean(data.storageAvailable),
      configured: Boolean(data.configured),
      enabled: Boolean(data.enabled),
      hasApiKey: Boolean(data.hasApiKey),
      baseUrl: typeof data.baseUrl === 'string' ? data.baseUrl : '',
      model: typeof data.model === 'string' ? data.model : '',
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
    };
    return cachedServerAiStatus;
  } catch {
    cachedServerAiStatus = EMPTY_SERVER_STATUS;
    return cachedServerAiStatus;
  }
}

export async function saveServerAiConfig(payload: {
  enabled: boolean;
  baseUrl: string;
  model: string;
  apiKey?: string;
}): Promise<{ ok: true; status: ServerAiStatus } | { ok: false; message: string }> {
  try {
    const response = await fetch('/api/ai-config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        enabled: payload.enabled,
        baseUrl: sanitizeAiBaseUrl(payload.baseUrl),
        model: payload.model.trim(),
        apiKey: payload.apiKey?.trim() ?? '',
      }),
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return { ok: false, message: '服务端接口不可用，请确认已部署最新版本并绑定 KV 存储。' };
    }
    const data = (await response.json()) as Partial<ServerAiStatus> & { message?: string };
    if (!response.ok) {
      return { ok: false, message: data.message || `保存失败（HTTP ${response.status}）。` };
    }
    const nextStatus: ServerAiStatus = {
      storageAvailable: Boolean(data.storageAvailable ?? true),
      configured: Boolean(data.configured),
      enabled: Boolean(data.enabled),
      hasApiKey: Boolean(data.hasApiKey),
      baseUrl: typeof data.baseUrl === 'string' ? data.baseUrl : '',
      model: typeof data.model === 'string' ? data.model : '',
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
    };
    cachedServerAiStatus = nextStatus;
    clearLegacyLocalAiKey();
    return { ok: true, status: nextStatus };
  } catch {
    return { ok: false, message: '连接服务端失败，请检查网络后重试。' };
  }
}

export async function deleteServerAiConfig(): Promise<
  { ok: true; status: ServerAiStatus } | { ok: false; message: string }
> {
  try {
    const response = await fetch('/api/ai-config', {
      method: 'DELETE',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return { ok: false, message: `清除失败（HTTP ${response.status}）。` };
    }
    cachedServerAiStatus = {
      ...EMPTY_SERVER_STATUS,
      storageAvailable: cachedServerAiStatus?.storageAvailable ?? true,
    };
    clearLegacyLocalAiKey();
    return { ok: true, status: cachedServerAiStatus };
  } catch {
    return { ok: false, message: '连接服务端失败，请稍后重试。' };
  }
}

function buildAiChatMessages(
  query: string,
  history: readonly AiMessage[],
  context: AiAssistantContext,
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const diagnosisContext = buildPostTestDiagnosis(context.learningState, context.studentName);
  const systemPrompt = [
    '你是高中化学必修一《离子反应》学习系统「离析课堂 LixiLab」的 AI 助教。',
    '请用清晰、准确、鼓励性的中文回答学生问题，化学式和离子符号使用规范文本（如 SO42-、Ba(OH)2、HCO3-）。',
    '以下是该学生当前真实的学习与后测诊断上下文（请严格基于真实数据回答，不要编造成绩）：',
    diagnosisContext.content,
  ].join('\n\n');

  const recentMessages = history.slice(-6).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  return [
    { role: 'system', content: systemPrompt },
    ...recentMessages,
    { role: 'user', content: query },
  ];
}

/**
 * 统一提问入口：
 * 1) 优先通过同源服务端 /api/ai-chat 转发（使用教师在后台自行填入并加密托管的 API Key，浏览器与 F12 抓包均零暴露）；
 * 2) 若尚未在教师后台配置或服务端不可用，无缝回退至本地内置《离子反应》离线知识库引擎。
 */
export async function askAiAssistant(
  query: string,
  history: readonly AiMessage[],
  context: AiAssistantContext,
  _config: AiExternalConfig = loadAiConfig(),
): Promise<{ content: string; badge: string; links: AiActionLink[] }> {
  void _config;
  const offlineResult = answerStudentQuestionOffline(query, context);
  const messages = buildAiChatMessages(query, history, context);

  if (typeof fetch === 'function' && cachedServerAiStatus?.configured !== false) {
    try {
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ messages }),
      });

      const contentType = response.headers.get('content-type') ?? '';
      if (response.ok && contentType.includes('application/json')) {
        const data = (await response.json()) as { reply?: string; model?: string };
        const reply = data.reply?.trim();
        if (reply) {
          return {
            badge: data.model ? `外部 AI · ${data.model}` : '外部 AI 助教',
            content: reply,
            links: offlineResult.links,
          };
        }
      } else if (response.status === 404 || response.status === 503) {
        if (cachedServerAiStatus) {
          cachedServerAiStatus = { ...cachedServerAiStatus, configured: false };
        }
      }
    } catch {
      // 服务端不可用时静默回退离线引擎
    }
  }

  return offlineResult;
}

export const AI_ASSISTANT_OPEN_EVENT = 'lixilab:ai-assistant-open';

export function openGlobalAiAssistant(
  action?: 'diagnose-post-test' | 'ask',
  prompt?: string,
): void {
  window.dispatchEvent(
    new CustomEvent(AI_ASSISTANT_OPEN_EVENT, {
      detail: { action, prompt },
    }),
  );
}
