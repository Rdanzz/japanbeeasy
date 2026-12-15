import { minna1Book, minna1Vocabulary } from '../data/minna1.js';
import { minna2Book, minna2Vocabulary } from '../data/minna2.js';
import { groupVocabularyByBookAndChapter } from './csvParser.js';

export const BOOKS = [minna1Book, minna2Book];

export const ALL_VOCABULARY = [...minna1Vocabulary, ...minna2Vocabulary];

export const VOCABULARY_BY_BOOK_AND_CHAPTER =
  groupVocabularyByBookAndChapter(ALL_VOCABULARY);

export function getBookById(bookId) {
  return BOOKS.find((book) => book.id === bookId) || null;
}

export function getVocabularyByBook(bookId) {
  const chapterMap = VOCABULARY_BY_BOOK_AND_CHAPTER[bookId];
  if (!chapterMap) return [];
  return Object.keys(chapterMap)
    .map(Number)
    .sort((a, b) => a - b)
    .flatMap((chapter) => chapterMap[chapter]);
}

export function getVocabularyByBookAndChapter(bookId, chapter) {
  const chapterNum = Number(chapter);
  return VOCABULARY_BY_BOOK_AND_CHAPTER[bookId]?.[chapterNum] || [];
}

export function getVocabularyById(id) {
  const target = String(id);
  return ALL_VOCABULARY.find((item) => String(item.id) === target) || null;
}

export function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeAnswer(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\u3000/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function getAcceptedTypingAnswers(question) {
  const { vocab, direction } = question;
  if (direction === 'jp-to-id') {
    const rawMeaning = vocab.meaning || '';
    const segments = rawMeaning
      .split(/[;/]/)
      .map((part) => normalizeAnswer(part))
      .filter(Boolean);

    const withoutParens = segments.map((part) =>
      normalizeAnswer(part.replace(/\([^)]*\)/g, ''))
    );

    const withoutTilde = [...segments, ...withoutParens].map((part) =>
      normalizeAnswer(part.replace(/[~～]/g, ''))
    );

    return Array.from(
      new Set(
        [
          normalizeAnswer(rawMeaning),
          ...segments,
          ...withoutParens,
          ...withoutTilde,
        ].filter(Boolean)
      )
    );
  }

  const jpForms = [vocab.japanese, vocab.hiragana, vocab.romaji];
  const jpWithoutTilde = jpForms.map((item) =>
    typeof item === 'string' ? item.replace(/[~～]/g, '') : ''
  );

  return Array.from(
    new Set(
      [...jpForms, ...jpWithoutTilde]
        .map((item) => normalizeAnswer(item))
        .filter(Boolean)
    )
  );
}

export function checkTypingAnswer(userInput, question) {
  const normalizedInput = normalizeAnswer(userInput);
  if (!normalizedInput) return false;
  const accepted = getAcceptedTypingAnswers(question);
  return accepted.includes(normalizedInput);
}

function buildOptionsForVocab(targetVocab, direction, chapterPool, bookPool) {
  const getLabel = (vocab) =>
    direction === 'jp-to-id' ? vocab.meaning : vocab.japanese;
  const getSubLabel = (vocab) =>
    direction === 'jp-to-id'
      ? vocab.category
      : vocab.japanese !== vocab.hiragana
        ? vocab.hiragana
        : vocab.romaji;

  const correctLabel = normalizeAnswer(getLabel(targetVocab));
  const usedLabels = new Set([correctLabel]);
  const distractors = [];

  const candidatePools = [
    shuffleArray(chapterPool),
    shuffleArray(bookPool),
    shuffleArray(ALL_VOCABULARY),
  ];

  for (const pool of candidatePools) {
    for (const candidate of pool) {
      if (distractors.length >= 3) break;
      if (String(candidate.id) === String(targetVocab.id)) continue;
      const label = normalizeAnswer(getLabel(candidate));
      if (!label || usedLabels.has(label)) continue;
      usedLabels.add(label);
      distractors.push({
        id: candidate.id,
        label: getLabel(candidate),
        subLabel: getSubLabel(candidate),
        isCorrect: false,
      });
    }
    if (distractors.length >= 3) break;
  }

  const correctOption = {
    id: targetVocab.id,
    label: getLabel(targetVocab),
    subLabel: getSubLabel(targetVocab),
    isCorrect: true,
  };

  return shuffleArray([correctOption, ...distractors]);
}

export function generateQuizQuestions(vocabularyPool, config, bookId) {
  if (!vocabularyPool || vocabularyPool.length === 0) return [];

  const {
    direction = 'jp-to-id',
    type = 'multiple-choice',
    count = 'all',
    order = 'random',
  } = config;

  const basePool =
    order === 'random' ? shuffleArray(vocabularyPool) : [...vocabularyPool];

  const requestedCount =
    count === 'all'
      ? basePool.length
      : Math.max(1, Number(count) || basePool.length);

  // Follow available vocabulary count in the chapter without duplicating questions
  const targetCount = Math.min(requestedCount, basePool.length);
  const selectedItems = basePool.slice(0, targetCount);

  const bookPool = bookId ? getVocabularyByBook(bookId) : ALL_VOCABULARY;

  return selectedItems.map((vocab, index) => {
    const resolvedDirection =
      direction === 'random'
        ? Math.random() < 0.5
          ? 'jp-to-id'
          : 'id-to-jp'
        : direction;

    const resolvedType =
      type === 'mixed'
        ? Math.random() < 0.5
          ? 'multiple-choice'
          : 'typing'
        : type;

    const options =
      resolvedType === 'multiple-choice'
        ? buildOptionsForVocab(vocab, resolvedDirection, vocabularyPool, bookPool)
        : [];

    const promptText =
      resolvedDirection === 'jp-to-id' ? vocab.japanese : vocab.meaning;
    const promptSubtext =
      resolvedDirection === 'jp-to-id'
        ? vocab.japanese !== vocab.hiragana
          ? vocab.hiragana
          : ''
        : vocab.category;

    const correctAnswerDisplay =
      resolvedDirection === 'jp-to-id'
        ? vocab.meaning
        : vocab.japanese !== vocab.hiragana
          ? `${vocab.japanese} (${vocab.hiragana} / ${vocab.romaji})`
          : `${vocab.japanese} (${vocab.romaji})`;

    return {
      questionIndex: index,
      vocabId: vocab.id,
      vocab,
      direction: resolvedDirection,
      type: resolvedType,
      promptText,
      promptSubtext,
      options,
      correctAnswerDisplay,
    };
  });
}

export function formatDuration(seconds) {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs} detik`;
  return `${mins}m ${secs}d`;
}

export function formatShortTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) {
    return { jp: 'おはようございます', id: 'Selamat pagi' };
  }
  if (hour >= 11 && hour < 18) {
    return { jp: 'こんにちは', id: 'Selamat siang' };
  }
  return { jp: 'こんばんは', id: 'Selamat malam' };
}

export function formatRelativeDate(isoString) {
  if (!isoString) return '-';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '-';
  }
}
