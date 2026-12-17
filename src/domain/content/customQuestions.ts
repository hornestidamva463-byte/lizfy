import { useEffect, useState } from 'react';
import type { DeepReadonly, Question } from './types';

export const CUSTOM_QUESTIONS_STORAGE_KEY = 'lizfy_custom_questions_v1';
const CUSTOM_QUESTIONS_EVENT = 'lixilab:custom-questions-updated';

export interface CustomQuestionOverlay {
  readonly version: 1;
  /** 教师新增或修改后的题目（同 ID 覆盖内置题目） */
  readonly upserted: Record<string, Question>;
  /** 教师隐藏/停用的内置题目 ID */
  readonly hiddenIds: string[];
}

function createEmptyOverlay(): CustomQuestionOverlay {
  return {
    version: 1,
    upserted: {},
    hiddenIds: [],
  };
}

export function loadCustomQuestionOverlay(): CustomQuestionOverlay {
  try {
    const raw = window.localStorage.getItem(CUSTOM_QUESTIONS_STORAGE_KEY);
    if (!raw) return createEmptyOverlay();
    const parsed = JSON.parse(raw) as Partial<CustomQuestionOverlay>;
    if (!parsed || parsed.version !== 1) return createEmptyOverlay();
    return {
      version: 1,
      upserted:
        parsed.upserted && typeof parsed.upserted === 'object' ? { ...parsed.upserted } : {},
      hiddenIds: Array.isArray(parsed.hiddenIds) ? [...new Set(parsed.hiddenIds)] : [],
    };
  } catch {
    return createEmptyOverlay();
  }
}

export function saveCustomQuestionOverlay(overlay: CustomQuestionOverlay): void {
  try {
    window.localStorage.setItem(CUSTOM_QUESTIONS_STORAGE_KEY, JSON.stringify(overlay));
    window.dispatchEvent(new CustomEvent(CUSTOM_QUESTIONS_EVENT));
  } catch {
    // Ignore storage quota or privacy errors gracefully
  }
}

export function upsertCustomQuestion(question: Question): CustomQuestionOverlay {
  const overlay = loadCustomQuestionOverlay();
  const next: CustomQuestionOverlay = {
    version: 1,
    upserted: {
      ...overlay.upserted,
      [question.id]: question,
    },
    hiddenIds: overlay.hiddenIds.filter((id) => id !== question.id),
  };
  saveCustomQuestionOverlay(next);
  return next;
}

export function deleteOrHideQuestion(
  questionId: string,
  isBuiltin: boolean,
): CustomQuestionOverlay {
  const overlay = loadCustomQuestionOverlay();
  const nextUpserted = { ...overlay.upserted };
  delete nextUpserted[questionId];
  const nextHidden = isBuiltin
    ? [...new Set([...overlay.hiddenIds, questionId])]
    : overlay.hiddenIds.filter((id) => id !== questionId);

  const next: CustomQuestionOverlay = {
    version: 1,
    upserted: nextUpserted,
    hiddenIds: nextHidden,
  };
  saveCustomQuestionOverlay(next);
  return next;
}

export function restoreBuiltinQuestion(questionId: string): CustomQuestionOverlay {
  const overlay = loadCustomQuestionOverlay();
  const nextUpserted = { ...overlay.upserted };
  delete nextUpserted[questionId];
  const next: CustomQuestionOverlay = {
    version: 1,
    upserted: nextUpserted,
    hiddenIds: overlay.hiddenIds.filter((id) => id !== questionId),
  };
  saveCustomQuestionOverlay(next);
  return next;
}

export function resetAllCustomQuestions(): CustomQuestionOverlay {
  const empty = createEmptyOverlay();
  saveCustomQuestionOverlay(empty);
  return empty;
}

export function getEffectiveQuestions(
  baseQuestions: readonly DeepReadonly<Question>[],
  overlay: CustomQuestionOverlay = loadCustomQuestionOverlay(),
): DeepReadonly<Question>[] {
  const hiddenSet = new Set(overlay.hiddenIds);
  const baseIds = new Set(baseQuestions.map((q) => q.id));

  const merged: DeepReadonly<Question>[] = baseQuestions
    .filter((q) => !hiddenSet.has(q.id))
    .map((q) => (overlay.upserted[q.id] ? overlay.upserted[q.id] : q));

  for (const [id, customQ] of Object.entries(overlay.upserted)) {
    if (!baseIds.has(id) && !hiddenSet.has(id)) {
      merged.push(customQ);
    }
  }
  return merged;
}

export function getQuestionSourceLabel(
  questionId: string,
  baseIds: ReadonlySet<string>,
  overlay: CustomQuestionOverlay,
): 'CUSTOM' | 'EDITED' | 'IMPORTED' | 'BUILTIN' {
  if (!baseIds.has(questionId)) return 'CUSTOM';
  if (overlay.upserted[questionId]) return 'EDITED';
  if (questionId.startsWith('Q-IMP-')) return 'IMPORTED';
  return 'BUILTIN';
}

export function useCustomQuestionOverlay(): CustomQuestionOverlay {
  const [overlay, setOverlay] = useState<CustomQuestionOverlay>(() => loadCustomQuestionOverlay());

  useEffect(() => {
    const sync = () => setOverlay(loadCustomQuestionOverlay());
    window.addEventListener(CUSTOM_QUESTIONS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CUSTOM_QUESTIONS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return overlay;
}
