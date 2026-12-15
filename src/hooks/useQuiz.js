import { useState, useEffect, useCallback } from 'react';
import {
  generateQuizQuestions,
  getBookById,
  getVocabularyByBookAndChapter,
  checkTypingAnswer,
} from '../utils/quizHelpers';
import {
  saveActiveQuizSession,
  loadActiveQuizSession,
  clearActiveQuizSession,
  saveLastQuizResult,
} from '../utils/storageHelpers';

export function useQuiz(onQuizComplete) {
  const [session, setSession] = useState(() => loadActiveQuizSession());
  const [elapsedSeconds, setElapsedSeconds] = useState(
    () => loadActiveQuizSession()?.elapsedSeconds || 0
  );

  useEffect(() => {
    if (!session || session.isCompleted) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session?.id, session?.isCompleted]);

  useEffect(() => {
    if (session && !session.isCompleted) {
      saveActiveQuizSession({ ...session, elapsedSeconds });
    }
  }, [session, elapsedSeconds]);

  const startQuiz = useCallback(
    ({
      bookId,
      chapter,
      config,
      customVocabulary = null,
      isReviewMode = false,
    }) => {
      const pool =
        customVocabulary && customVocabulary.length > 0
          ? customVocabulary
          : getVocabularyByBookAndChapter(bookId, chapter);

      if (!pool || pool.length === 0) {
        return false;
      }

      const book = getBookById(bookId);
      const questions = generateQuizQuestions(pool, config, bookId);

      const newSession = {
        id: `session-${Date.now()}`,
        bookId: bookId || null,
        bookTitle: isReviewMode
          ? 'Latihan Kosakata Salah'
          : book?.title || 'Minna no Nihongo',
        chapter: chapter ? Number(chapter) : null,
        isReviewMode,
        config,
        questions,
        currentIndex: 0,
        answers: [],
        currentAnswer: null,
        isCompleted: false,
        vocabIds: pool.map((v) => v.id),
      };

      setSession(newSession);
      setElapsedSeconds(0);
      saveActiveQuizSession({ ...newSession, elapsedSeconds: 0 });
      return true;
    },
    []
  );

  const submitMultipleChoice = useCallback((option) => {
    setSession((prev) => {
      if (!prev || prev.currentAnswer) return prev;
      const currentQuestion = prev.questions[prev.currentIndex];
      const isCorrect = Boolean(option.isCorrect);

      const answerRecord = {
        questionIndex: prev.currentIndex,
        vocabId: currentQuestion.vocabId,
        book: currentQuestion.vocab.book,
        chapter: currentQuestion.vocab.chapter,
        japanese: currentQuestion.vocab.japanese,
        hiragana: currentQuestion.vocab.hiragana,
        romaji: currentQuestion.vocab.romaji,
        meaning: currentQuestion.vocab.meaning,
        direction: currentQuestion.direction,
        type: currentQuestion.type,
        promptText: currentQuestion.promptText,
        userAnswer: option.label,
        selectedOptionId: option.id,
        correctAnswer: currentQuestion.correctAnswerDisplay,
        isCorrect,
      };

      return {
        ...prev,
        currentAnswer: answerRecord,
        answers: [...prev.answers, answerRecord],
      };
    });
  }, []);

  const submitTypingAnswer = useCallback((rawInput) => {
    setSession((prev) => {
      if (!prev || prev.currentAnswer) return prev;
      const currentQuestion = prev.questions[prev.currentIndex];
      const trimmed = (rawInput || '').trim();
      if (!trimmed) return prev;

      const isCorrect = checkTypingAnswer(trimmed, currentQuestion);

      const answerRecord = {
        questionIndex: prev.currentIndex,
        vocabId: currentQuestion.vocabId,
        book: currentQuestion.vocab.book,
        chapter: currentQuestion.vocab.chapter,
        japanese: currentQuestion.vocab.japanese,
        hiragana: currentQuestion.vocab.hiragana,
        romaji: currentQuestion.vocab.romaji,
        meaning: currentQuestion.vocab.meaning,
        direction: currentQuestion.direction,
        type: currentQuestion.type,
        promptText: currentQuestion.promptText,
        userAnswer: trimmed,
        correctAnswer: currentQuestion.correctAnswerDisplay,
        isCorrect,
      };

      return {
        ...prev,
        currentAnswer: answerRecord,
        answers: [...prev.answers, answerRecord],
      };
    });
  }, []);

  const nextQuestion = useCallback(() => {
    if (!session) return { finished: false };

    const isLast = session.currentIndex >= session.questions.length - 1;
    if (!isLast) {
      setSession((prev) => ({
        ...prev,
        currentIndex: prev.currentIndex + 1,
        currentAnswer: null,
      }));
      return { finished: false };
    }

    const totalQuestions = session.questions.length;
    const correctAnswers = session.answers.filter((a) => a.isCorrect).length;
    const incorrectAnswers = totalQuestions - correctAnswers;
    const accuracy =
      totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    const resultPayload = {
      id: session.id,
      bookId: session.bookId,
      bookTitle: session.bookTitle,
      chapter: session.chapter,
      isReviewMode: session.isReviewMode,
      config: session.config,
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      accuracy,
      durationSeconds: elapsedSeconds,
      answers: session.answers,
      vocabIds: session.vocabIds,
      completedAt: new Date().toISOString(),
    };

    saveLastQuizResult(resultPayload);
    clearActiveQuizSession();
    setSession((prev) => (prev ? { ...prev, isCompleted: true } : null));

    if (onQuizComplete) {
      onQuizComplete(resultPayload);
    }

    return { finished: true, result: resultPayload };
  }, [session, elapsedSeconds, onQuizComplete]);

  const abandonQuiz = useCallback(() => {
    clearActiveQuizSession();
    setSession(null);
    setElapsedSeconds(0);
  }, []);

  return {
    session,
    elapsedSeconds,
    startQuiz,
    submitMultipleChoice,
    submitTypingAnswer,
    nextQuestion,
    abandonQuiz,
  };
}
