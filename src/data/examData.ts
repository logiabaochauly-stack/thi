import { ExamQuestion, ExamSection, SectionId } from '../types/exam';
import { languageAndGrammarSections } from './partLanguageGrammar';
import { writingAndVocabSections } from './partWritingVocab';
import { readingAndClozeSections } from './partReadingCloze';

/**
 * Full ordered list of all sections matching the exact document order:
 * A.I -> B.I -> B.II -> B.III -> B.IV -> B.V -> C -> D.1 -> D.2 -> D.3 -> E.I -> E.II -> F
 */
export const EXAM_SECTIONS: ExamSection[] = [
  languageAndGrammarSections[0], // A.I Pronunciation (10)
  languageAndGrammarSections[1], // B.I Past Simple & Present Perfect (15)
  languageAndGrammarSections[2], // B.II V-ing / V-to (25)
  languageAndGrammarSections[3], // B.III Sentence Arrangement (6)
  writingAndVocabSections[0], // B.IV Sentence Rewriting (12)
  writingAndVocabSections[1], // B.V Participle Rewriting (12)
  writingAndVocabSections[2], // C. Vocabulary (18)
  readingAndClozeSections[0], // D.1 Reading 1 (5)
  readingAndClozeSections[1], // D.2 Reading 2 (5)
  readingAndClozeSections[2], // D.3 Reading 3 (5)
  readingAndClozeSections[3], // E.I Cloze 1 (5)
  readingAndClozeSections[4], // E.II Cloze 2 (5)
  writingAndVocabSections[3], // F. Word Order (6)
];

export const ALL_QUESTIONS: ExamQuestion[] = EXAM_SECTIONS.flatMap((s) => s.questions);

export const SECTION_BY_ID: Record<SectionId, ExamSection> = EXAM_SECTIONS.reduce(
  (acc, section) => {
    acc[section.id] = section;
    return acc;
  },
  {} as Record<SectionId, ExamSection>
);

export const QUESTION_BY_ID: Record<string, ExamQuestion> = ALL_QUESTIONS.reduce(
  (acc, question) => {
    acc[question.id] = question;
    return acc;
  },
  {} as Record<string, ExamQuestion>
);

export const TOTAL_QUESTIONS_COUNT = ALL_QUESTIONS.length;

/**
 * Returns the complete 129-question exam in exact outline order (A.I -> F)
 * for the single 45-minute full-exam simulation.
 */
export function buildFullMockExamQuestions(): ExamQuestion[] {
  return [...ALL_QUESTIONS];
}
