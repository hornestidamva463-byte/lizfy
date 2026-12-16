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

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeLearningState((next) => {
      if (active) {
        setState(next);
      }
    });
    void loadLearningState();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const setEntryMode = useCallback(async (entryMode: LearningEntryMode) => {
    const current = getSnapshotLearningState();
    return saveLearningState({
      ...current,
      entryMode,
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const markTopicCompleted = useCallback(async (topicId: string) => {
    const current = getSnapshotLearningState();
    if (current.completedTopicIds.includes(topicId)) {
      return current;
    }
    return saveLearningState({
      ...current,
      completedTopicIds: [...current.completedTopicIds, topicId],
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const recordQuizSession = useCallback(async (session: QuizSessionRecord) => {
    const current = getSnapshotLearningState();
    return saveLearningState(applyQuizSessionToState(current, session));
  }, []);

  const resetAllData = useCallback(async () => clearLearningState(), []);

  return {
    state,
    setEntryMode,
    markTopicCompleted,
    recordQuizSession,
    resetAllData,
  };
}
