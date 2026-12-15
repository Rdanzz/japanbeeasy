import { useState, useEffect, useCallback } from 'react';
import {
  loadProgress,
  saveProgress,
  recordQuizCompletion,
  toggleMasteredWord,
  resetAllProgress,
  calculateAccuracy,
} from '../utils/storageHelpers';

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

export function useProgressState() {
  const [progress, setProgress] = useState(() => loadProgress());

  const updateUserName = useCallback((name) => {
    setProgress((prev) => {
      const next = { ...prev, userName: name.trim() || 'Pelajar' };
      saveProgress(next);
      return next;
    });
  }, []);

  const saveCompletedQuiz = useCallback((sessionResult) => {
    setProgress((prev) => recordQuizCompletion(prev, sessionResult));
  }, []);

  const toggleMastered = useCallback((vocabId) => {
    setProgress((prev) => toggleMasteredWord(prev, vocabId));
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = resetAllProgress();
    setProgress(fresh);
  }, []);

  const accuracy = calculateAccuracy(
    progress.totalCorrect,
    progress.totalIncorrect
  );

  return {
    progress,
    accuracy,
    updateUserName,
    saveCompletedQuiz,
    toggleMastered,
    resetProgress,
  };
}
