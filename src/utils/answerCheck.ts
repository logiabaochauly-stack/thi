import {
  ExamQuestion,
  MockExamRecord,
  ProgressMap,
  RewriteQuestion,
  WordOrderQuestion,
} from '../types/exam';

const STORAGE_KEY = 'english11_exam_progress_v1';
const MOCK_HISTORY_KEY = 'english11_mock_history_v1';

export function loadProgress(): ProgressMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as ProgressMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveProgress(progress: ProgressMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function loadMockHistory(): MockExamRecord[] {
  try {
    const raw = window.localStorage.getItem(MOCK_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as MockExamRecord[];
    }
    return [];
  } catch {
    return [];
  }
}

export function saveMockHistory(records: MockExamRecord[]): void {
  try {
    window.localStorage.setItem(MOCK_HISTORY_KEY, JSON.stringify(records));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function normalizeTextAnswer(input: string): string {
  return input
    .trim()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,?!])/g, '$1')
    .replace(/[.?]+$/g, '')
    .toLowerCase();
}

export function checkRewriteAnswer(question: RewriteQuestion, userInput: string): boolean {
  const cleaned = normalizeTextAnswer(userInput);
  if (!cleaned) return false;

  const starterClean = normalizeTextAnswer(question.starter);
  // Allow students who accidentally re-typed the starter phrase
  const stripped = cleaned.startsWith(starterClean + ' ')
    ? cleaned.slice(starterClean.length + 1).trim()
    : cleaned;

  const normalizedAccepted = question.acceptedAnswers.map(normalizeTextAnswer);
  if (normalizedAccepted.includes(stripped) || normalizedAccepted.includes(cleaned)) {
    return true;
  }

  // Also tolerate missing/extra internal comma when words match identically
  const noCommaStripped = stripped.replace(/,/g, '').replace(/\s+/g, ' ').trim();
  return normalizedAccepted.some(
    (ans) => ans.replace(/,/g, '').replace(/\s+/g, ' ').trim() === noCommaStripped
  );
}

export function checkWordOrderAnswer(question: WordOrderQuestion, userInput: string): boolean {
  const cleaned = normalizeTextAnswer(userInput);
  if (!cleaned) return false;

  const normalizedAccepted = question.acceptedAnswers.map(normalizeTextAnswer);
  if (normalizedAccepted.includes(cleaned)) {
    return true;
  }

  const noComma = cleaned.replace(/,/g, '').replace(/\s+/g, ' ').trim();
  return normalizedAccepted.some(
    (ans) => ans.replace(/,/g, '').replace(/\s+/g, ' ').trim() === noComma
  );
}

export function evaluateAnswer(question: ExamQuestion, userAnswer: string): boolean {
  const trimmed = userAnswer.trim();
  if (!trimmed) return false;

  if (question.kind === 'rewrite') {
    return checkRewriteAnswer(question, trimmed);
  }
  if (question.kind === 'word-order') {
    return checkWordOrderAnswer(question, trimmed);
  }
  return question.correctAnswer === trimmed;
}

export function getDisplayCorrectAnswer(question: ExamQuestion): string {
  if (question.kind === 'pronunciation') {
    const opt = question.options.find((o) => o.letter === question.correctAnswer);
    if (!opt) return question.correctAnswer;
    return `${opt.letter}. ${opt.parts.join('')} (${opt.ipa})`;
  }
  if (question.kind === 'mcq' || question.kind === 'reading' || question.kind === 'cloze' || question.kind === 'arrangement') {
    const opt = question.options.find((o) => o.letter === question.correctAnswer);
    return opt ? `${opt.letter}. ${opt.text}` : question.correctAnswer;
  }
  if (question.kind === 'rewrite') {
    return `${question.starter} ${question.correctAnswer}`;
  }
  return question.correctAnswer;
}
