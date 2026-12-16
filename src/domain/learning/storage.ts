import { createInitialLearningState } from './engine';
import type { LearningState } from './types';

const DB_NAME = 'lizfy-learning-db';
const DB_VERSION = 1;
const STORE_NAME = 'learning_state';
const RECORD_KEY = 'current';
const FALLBACK_STORAGE_KEY = 'lizfy.learning.state.v1';

let memoryState: LearningState = createInitialLearningState();
const listeners = new Set<(next: LearningState) => void>();

function notify(next: LearningState): void {
  memoryState = next;
  for (const listener of listeners) {
    listener(next);
  }
}

export function subscribeLearningState(listener: (next: LearningState) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function openIndexedDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readFallbackStorage(): LearningState | null {
  try {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    const raw = localStorage.getItem(FALLBACK_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as LearningState;
    return parsed && parsed.version === 1 ? parsed : null;
  } catch {
    return null;
  }
}

function writeFallbackStorage(state: LearningState): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // 忽略隐私模式或配额限制，保持内存态可用
  }
}

export function getSnapshotLearningState(): LearningState {
  return memoryState;
}

export async function loadLearningState(): Promise<LearningState> {
  const db = await openIndexedDb();
  if (db) {
    const loaded = await new Promise<LearningState | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
        req.onsuccess = () => {
          const val = req.result as LearningState | undefined;
          resolve(val && val.version === 1 ? val : null);
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    db.close();
    if (loaded) {
      notify(loaded);
      return loaded;
    }
  }

  const fallback = readFallbackStorage();
  if (fallback) {
    notify(fallback);
    return fallback;
  }
  return memoryState;
}

export async function saveLearningState(next: LearningState): Promise<LearningState> {
  notify(next);
  writeFallbackStorage(next);

  const db = await openIndexedDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(next, RECORD_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
    db.close();
  }
  return next;
}

export async function clearLearningState(): Promise<LearningState> {
  const empty = createInitialLearningState();
  notify(empty);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(FALLBACK_STORAGE_KEY);
    }
  } catch {
    // 忽略
  }

  const db = await openIndexedDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(RECORD_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
    db.close();
  }
  return empty;
}
