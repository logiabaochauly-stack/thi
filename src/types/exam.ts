export type SectionId =
  | 'pronunciation'
  | 'tenses'
  | 'gerund-infinitive'
  | 'arrangement'
  | 'rewrite-general'
  | 'rewrite-participle'
  | 'vocabulary'
  | 'reading-1'
  | 'reading-2'
  | 'reading-3'
  | 'cloze-1'
  | 'cloze-2'
  | 'word-order';

export type QuestionKind =
  | 'pronunciation'
  | 'mcq'
  | 'arrangement'
  | 'rewrite'
  | 'reading'
  | 'cloze'
  | 'word-order';

export type OptionLetter = 'A' | 'B' | 'C' | 'D';

export interface PronunciationOption {
  letter: OptionLetter;
  /** Word split around the underlined substring: [before, underlined, after] */
  parts: [string, string, string];
  ipa: string;
}

export interface McqOption {
  letter: OptionLetter;
  text: string;
}

export interface BaseQuestion {
  id: string;
  sectionId: SectionId;
  number: number;
  kind: QuestionKind;
  /** Short grammar/topic label shown inside explanation */
  topic: string;
  /** Clear Vietnamese explanation shown immediately when wrong (or on toggle) */
  explanation: string;
  /** Short memory tip or common mistake warning */
  tip?: string;
}

export interface PronunciationQuestion extends BaseQuestion {
  kind: 'pronunciation';
  options: PronunciationOption[];
  correctAnswer: OptionLetter;
}

export interface StandardMcqQuestion extends BaseQuestion {
  kind: 'mcq' | 'reading' | 'cloze';
  prompt: string;
  options: McqOption[];
  correctAnswer: OptionLetter;
  /** Optional blank number highlighted inside a cloze passage */
  blankNumber?: number;
  /** Optional quote from passage proving the reading answer */
  evidence?: string;
}

export interface ArrangementQuestion extends BaseQuestion {
  kind: 'arrangement';
  sentences: { label: string; text: string }[];
  options: McqOption[];
  correctAnswer: OptionLetter;
}

export interface RewriteQuestion extends BaseQuestion {
  kind: 'rewrite';
  original: string;
  starter: string;
  /** Primary canonical continuation (after the starter) */
  correctAnswer: string;
  /** All acceptable normalized continuations (after the starter) */
  acceptedAnswers: string[];
  hint: string;
}

export interface WordOrderQuestion extends BaseQuestion {
  kind: 'word-order';
  /** Shuffled tokens exactly as given in the exam outline */
  tokens: string[];
  /** Canonical complete sentence */
  correctAnswer: string;
  /** All acceptable complete sentences */
  acceptedAnswers: string[];
  hint: string;
}

export type ExamQuestion =
  | PronunciationQuestion
  | StandardMcqQuestion
  | ArrangementQuestion
  | RewriteQuestion
  | WordOrderQuestion;

export interface ExamPassage {
  id: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
}

export interface ExamSection {
  id: SectionId;
  groupCode: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  groupTitle: string;
  code: string;
  title: string;
  vietnameseTitle: string;
  instruction: string;
  questionKind: QuestionKind;
  passage?: ExamPassage;
  questions: ExamQuestion[];
}

export interface QuestionAttempt {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  attemptsCount: number;
  wrongCount: number;
  lastUpdated: number;
}

export type ProgressMap = Record<string, QuestionAttempt>;

export interface MockExamRecord {
  id: string;
  completedAt: number;
  score10: number;
  totalCorrect: number;
  totalQuestions: number;
  mcqCorrect: number;
  mcqTotal: number;
  writingCorrect: number;
  writingTotal: number;
  timeSpentSeconds: number;
  autoSubmitted: boolean;
}

export type AppView = 'overview' | 'practice' | 'mistakes' | 'mock-exam';
