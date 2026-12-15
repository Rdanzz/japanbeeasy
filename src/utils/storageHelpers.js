const STORAGE_KEY = 'kotobaquest_progress_v1';
const LAST_RESULT_KEY = 'kotobaquest_last_result_v1';
const ACTIVE_SESSION_KEY = 'kotobaquest_active_session_v1';

export const DEFAULT_PROGRESS = {
  userName: 'Pelajar',
  quizHistory: [],
  totalQuizzes: 0,
  totalCorrect: 0,
  totalIncorrect: 0,
  chapterProgress: {},
  incorrectVocabulary: {},
  masteredVocabulary: [],
};

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      chapterProgress:
        parsed.chapterProgress && typeof parsed.chapterProgress === 'object'
          ? parsed.chapterProgress
          : {},
      incorrectVocabulary:
        parsed.incorrectVocabulary && typeof parsed.incorrectVocabulary === 'object'
          ? parsed.incorrectVocabulary
          : {},
      masteredVocabulary: Array.isArray(parsed.masteredVocabulary)
        ? parsed.masteredVocabulary
        : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetAllProgress() {
  const fresh = { ...DEFAULT_PROGRESS };
  saveProgress(fresh);
  clearActiveQuizSession();
  clearLastQuizResult();
  return fresh;
}

export function calculateAccuracy(correct, incorrect) {
  const total = correct + incorrect;
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

export function recordQuizCompletion(currentProgress, sessionResult) {
  const {
    bookId,
    bookTitle,
    chapter,
    isReviewMode,
    config,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    accuracy,
    durationSeconds,
    answers,
  } = sessionResult;

  const historyEntry = {
    id: `quiz-${Date.now()}`,
    bookId,
    bookTitle,
    chapter,
    isReviewMode: Boolean(isReviewMode),
    config,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    accuracy,
    durationSeconds,
    completedAt: new Date().toISOString(),
  };

  const nextChapterProgress = { ...currentProgress.chapterProgress };
  if (!isReviewMode && bookId && chapter) {
    const key = `${bookId}:${chapter}`;
    const existing = nextChapterProgress[key] || {
      attempts: 0,
      bestAccuracy: 0,
      lastAccuracy: 0,
      completed: false,
      practicedWordIds: [],
    };
    const practicedSet = new Set([
      ...(existing.practicedWordIds || []),
      ...answers.map((a) => a.vocabId),
    ]);

    nextChapterProgress[key] = {
      attempts: existing.attempts + 1,
      bestAccuracy: Math.max(existing.bestAccuracy, accuracy),
      lastAccuracy: accuracy,
      completed: true,
      lastPracticedAt: new Date().toISOString(),
      practicedWordIds: Array.from(practicedSet),
    };
  }

  const nextIncorrectVocabulary = { ...currentProgress.incorrectVocabulary };
  const masteredSet = new Set(
    (currentProgress.masteredVocabulary || []).map(String)
  );

  answers.forEach((answer) => {
    if (!answer.isCorrect) {
      const vocabKey = String(answer.vocabId);
      const existingWrong = nextIncorrectVocabulary[vocabKey];
      nextIncorrectVocabulary[vocabKey] = {
        vocabId: answer.vocabId,
        book: answer.book,
        chapter: answer.chapter,
        mistakes: (existingWrong?.mistakes || 0) + 1,
        lastMistakeAt: new Date().toISOString(),
      };
      // If answered wrong again, unmark from mastered so it surfaces in review
      masteredSet.delete(vocabKey);
    }
  });

  const updated = {
    ...currentProgress,
    quizHistory: [historyEntry, ...currentProgress.quizHistory].slice(0, 50),
    totalQuizzes: currentProgress.totalQuizzes + 1,
    totalCorrect: currentProgress.totalCorrect + correctAnswers,
    totalIncorrect: currentProgress.totalIncorrect + incorrectAnswers,
    chapterProgress: nextChapterProgress,
    incorrectVocabulary: nextIncorrectVocabulary,
    masteredVocabulary: Array.from(masteredSet),
  };

  saveProgress(updated);
  return updated;
}

export function toggleMasteredWord(currentProgress, vocabId) {
  const targetId = String(vocabId);
  const existing = (currentProgress.masteredVocabulary || []).map(String);
  const masteredSet = new Set(existing);
  if (masteredSet.has(targetId)) {
    masteredSet.delete(targetId);
  } else {
    masteredSet.add(targetId);
  }
  const updated = {
    ...currentProgress,
    masteredVocabulary: Array.from(masteredSet),
  };
  saveProgress(updated);
  return updated;
}

export function saveActiveQuizSession(session) {
  try {
    window.sessionStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
}

export function loadActiveQuizSession() {
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearActiveQuizSession() {
  try {
    window.sessionStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function saveLastQuizResult(result) {
  try {
    window.sessionStorage.setItem(LAST_RESULT_KEY, JSON.stringify(result));
  } catch {
    // Ignore
  }
}

export function loadLastQuizResult() {
  try {
    const raw = window.sessionStorage.getItem(LAST_RESULT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearLastQuizResult() {
  try {
    window.sessionStorage.removeItem(LAST_RESULT_KEY);
  } catch {
    // Ignore
  }
}
