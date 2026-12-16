import { useCallback, useEffect, useState } from 'react';
import { applyQuizSessionToState } from './engine';
import {
  clearLearningState,
  getSnapshotLearningState,
  loadLearningState,
  saveLearningState,
  subscribeLearningState,
} from './storage';
import type { LearningEntryMode, LearningState, QuizSessionRecord } from './types';

export function useLearningState() {
  const [state, setState] = useState<LearningState>(() => getSnapshotLearningState());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeLearningState((next) => {
      if (active) {
        setState(next);
      }
    });

    void loadLearningState().then((restored) => {
      if (active) {
        setState(restored);
        setLoaded(true);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const setEntryMode = useCallback(async (entryMode: LearningEntryMode) => {
    const current = getSnapshotLearningState();
    await saveLearningState({
      ...current,
      entryMode,
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const markTopicCompleted = useCallback(async (topicId: string) => {
    const normalized = topicId.trim().toUpperCase();
    const current = getSnapshotLearningState();
    if (current.completedTopicIds.includes(normalized)) {
      return;
    }
    await saveLearningState({
      ...current,
      completedTopicIds: [...current.completedTopicIds, normalized],
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const markResourceCompleted = useCallback(async (resourceId: string) => {
    const current = getSnapshotLearningState();
    const existing = current.completedResourceIds ?? [];
    if (existing.includes(resourceId)) {
      return;
    }
    await saveLearningState({
      ...current,
      completedResourceIds: [...existing, resourceId],
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const recordQuizSession = useCallback(async (session: QuizSessionRecord) => {
    const current = getSnapshotLearningState();
    const next = applyQuizSessionToState(current, session);
    await saveLearningState(next);
    return next;
  }, []);

  const resetAllData = useCallback(async () => {
    return clearLearningState();
  }, []);

  return {
    state,
    loaded,
    setEntryMode,
    markTopicCompleted,
    markResourceCompleted,
    recordQuizSession,
    resetAllData,
  };
}
