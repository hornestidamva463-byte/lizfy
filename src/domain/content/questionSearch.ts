import type { DeepReadonly, Question } from './types';

const INLINE_IMAGE_PATTERN = /!\[[^\]]*\]\(\/images\/[^)\s]+\)/;

export function hasQuestionImages(question: DeepReadonly<Question>): boolean {
  if (question.images && question.images.length > 0) return true;
  if (INLINE_IMAGE_PATTERN.test(question.stem)) return true;
  return question.options.some((opt) => INLINE_IMAGE_PATTERN.test(opt.text));
}

export function countQuestionImages(question: DeepReadonly<Question>): number {
  let count = question.images?.length ?? 0;
  const globalPattern = /!\[[^\]]*\]\(\/images\/[^)\s]+\)/g;
  count += question.stem.match(globalPattern)?.length ?? 0;
  for (const opt of question.options) {
    count += opt.text.match(globalPattern)?.length ?? 0;
  }
  return count;
}

export function hasQuestionTable(question: DeepReadonly<Question>): boolean {
  return Boolean(question.table && question.table.rows.length > 0);
}

/**
 * 统一题库搜索匹配：支持多关键词空格分词（AND 逻辑），覆盖题号、知识点、题干、选项、表格单元格、图片说明、解析及“带图/表格”标签。
 */
export function matchesQuestionSearch(question: DeepReadonly<Question>, rawQuery: string): boolean {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return true;

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const parts: string[] = [
    question.id,
    question.knowledgePointId,
    question.stem,
    question.explanation,
    ...question.options.map((opt) => `${opt.id} ${opt.text}`),
  ];

  if (question.images) {
    for (const img of question.images) {
      parts.push(img.alt);
      if (img.caption) parts.push(img.caption);
    }
  }

  if (question.table) {
    parts.push(...question.table.headers);
    for (const row of question.table.rows) {
      parts.push(...row);
    }
    if (question.table.caption) parts.push(question.table.caption);
    if (question.table.trailingPrompt) parts.push(question.table.trailingPrompt);
    parts.push('表格 含表 含表格');
  }

  if (hasQuestionImages(question)) {
    parts.push('带图 图片 配图 示意图');
  }

  const haystack = parts.join(' ').toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}
