import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  CheckCircle2,
  XCircle,
  BookOpen,
  Send,
  ClipboardCheck,
  Flag,
} from 'lucide-react';
import { EXAM_SECTIONS, SECTION_BY_ID } from '../data/examData';
import { OptionLetter, ProgressMap, SectionId } from '../types/exam';
import { evaluateAnswer } from '../utils/answerCheck';
import { QuestionCard } from './QuestionCard';
import { PassagePanel } from './PassagePanel';

interface PracticeViewProps {
  sectionId: SectionId;
  progress: ProgressMap;
  onChangeSection: (sectionId: SectionId) => void;
  onSubmitAnswer: (questionId: string, answer: string, isCorrect: boolean) => void;
  onRetryQuestion: (questionId: string) => void;
  onResetSection: (sectionId: SectionId) => void;
}

export function PracticeView({
  sectionId,
  progress,
  onChangeSection,
  onSubmitAnswer,
  onRetryQuestion,
  onResetSection,
}: PracticeViewProps) {
  const section = SECTION_BY_ID[sectionId];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [alwaysShowExplanation, setAlwaysShowExplanation] = useState(false);
  const [practiceMode, setPracticeMode] = useState<'instant' | 'batch'>('instant');
  const [batchDrafts, setBatchDrafts] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [showSectionSummary, setShowSectionSummary] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffleOrder, setShuffleOrder] = useState<string[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setIsShuffled(false);
    setShuffleOrder([]);
    setConfirmReset(false);
    setBatchDrafts({});
    setShowSectionSummary(false);
    const firstUnanswered = section.questions.findIndex((q) => !progress[q.id]);
    setCurrentIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
  }, [sectionId]);

  const orderedQuestions = useMemo(() => {
    if (!isShuffled || shuffleOrder.length === 0) {
      return section.questions;
    }
    const map = new Map(section.questions.map((q) => [q.id, q]));
    return shuffleOrder
      .map((id) => map.get(id))
      .filter((q): q is (typeof section.questions)[number] => Boolean(q));
  }, [section.questions, isShuffled, shuffleOrder]);

  const safeIndex = Math.min(currentIndex, Math.max(orderedQuestions.length - 1, 0));
  const currentQuestion = orderedQuestions[safeIndex];
  const currentAttempt = currentQuestion ? progress[currentQuestion.id] : undefined;

  const sectionDone =
    practiceMode === 'batch'
      ? section.questions.filter((q) => (batchDrafts[q.id] ?? '').trim().length > 0).length
      : section.questions.filter((q) => progress[q.id]).length;
  const sectionCorrect = section.questions.filter(
    (q) => progress[q.id]?.isCorrect
  ).length;
  const sectionWrong = section.questions.filter(
    (q) => progress[q.id] && !progress[q.id].isCorrect
  ).length;

  const handleToggleFlag = (questionId: string) => {
    setFlaggedIds((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleSubmitBatchSection = () => {
    for (const q of section.questions) {
      const userAns = (batchDrafts[q.id] ?? '').trim();
      const isCorrect = evaluateAnswer(q, userAns);
      onSubmitAnswer(q.id, userAns || '(Bỏ trống)', isCorrect);
    }
    setBatchDrafts({});
    setPracticeMode('instant');
    setShowSectionSummary(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filledBlanks = useMemo(() => {
    if (section.questionKind !== 'cloze') return undefined;
    const result: Record<number, { word: string; isCorrect: boolean }> = {};
    for (const q of section.questions) {
      if (q.kind === 'cloze' && q.blankNumber) {
        if (practiceMode === 'batch') continue;
        const attempt = progress[q.id];
        if (attempt) {
          const chosen = q.options.find((o) => o.letter === attempt.userAnswer);
          if (chosen) {
            result[q.blankNumber] = {
              word: chosen.text,
              isCorrect: attempt.isCorrect,
            };
          }
        }
      }
    }
    return result;
  }, [section, progress, practiceMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (showSectionSummary) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIndex((prev) => Math.min(prev + 1, orderedQuestions.length - 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIndex((prev) => Math.max(prev - 1, 0));
      } else if (
        currentQuestion &&
        (practiceMode === 'batch' || !progress[currentQuestion.id])
      ) {
        const upper = e.key.toUpperCase();
        let letter: OptionLetter | null = null;
        if (upper === 'A' || e.key === '1') letter = 'A';
        else if (upper === 'B' || e.key === '2') letter = 'B';
        else if (upper === 'C' || e.key === '3') letter = 'C';
        else if (upper === 'D' || e.key === '4') letter = 'D';

        if (
          letter &&
          (currentQuestion.kind === 'pronunciation' ||
            currentQuestion.kind === 'mcq' ||
            currentQuestion.kind === 'reading' ||
            currentQuestion.kind === 'cloze' ||
            currentQuestion.kind === 'arrangement')
        ) {
          e.preventDefault();
          if (practiceMode === 'batch') {
            setBatchDrafts((prev) => ({ ...prev, [currentQuestion.id]: letter }));
          } else {
            onSubmitAnswer(
              currentQuestion.id,
              letter,
              currentQuestion.correctAnswer === letter
            );
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentQuestion,
    orderedQuestions.length,
    progress,
    onSubmitAnswer,
    practiceMode,
    showSectionSummary,
  ]);

  const handleToggleShuffle = () => {
    if (isShuffled) {
      setIsShuffled(false);
      setShuffleOrder([]);
      setCurrentIndex(0);
    } else {
      const ids = section.questions.map((q) => q.id);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      setShuffleOrder(ids);
      setIsShuffled(true);
      setCurrentIndex(0);
    }
  };

  const currentSectionOrderIdx = EXAM_SECTIONS.findIndex((s) => s.id === sectionId);
  const nextSection =
    currentSectionOrderIdx >= 0 && currentSectionOrderIdx < EXAM_SECTIONS.length - 1
      ? EXAM_SECTIONS[currentSectionOrderIdx + 1]
      : null;

  // Section Score Summary Screen
  if (showSectionSummary) {
    const total = section.questions.length;
    const score10 = ((sectionCorrect / Math.max(total, 1)) * 10).toFixed(2);
    const wrongQuestions = section.questions.filter((q) => !progress[q.id]?.isCorrect);

    return (
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <p className="text-xs font-semibold text-[#EA580C] mb-1">
                Kết quả phần {section.code} · {section.vietnameseTitle}
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                Điểm phần này:{' '}
                <span className="font-mono tabular-nums text-[#EA580C]">{score10} / 10</span>
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowSectionSummary(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                Quay lại câu hỏi
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetSection(sectionId);
                  setBatchDrafts({});
                  setCurrentIndex(0);
                  setShowSectionSummary(false);
                }}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Làm lại phần này
              </button>
              {nextSection && (
                <button
                  type="button"
                  onClick={() => onChangeSection(nextSection.id)}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  Sang phần {nextSection.code}
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-slate-500">Số câu đúng</p>
              <p className="font-mono tabular-nums text-xl font-bold text-emerald-700 mt-0.5">
                {sectionCorrect} / {total}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Số câu sai / chưa làm</p>
              <p className="font-mono tabular-nums text-xl font-bold text-rose-700 mt-0.5">
                {total - sectionCorrect}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Tỉ lệ chính xác</p>
              <p className="font-mono tabular-nums text-xl font-bold text-slate-900 mt-0.5">
                {Math.round((sectionCorrect / Math.max(total, 1)) * 100)}%
              </p>
            </div>
          </div>
        </section>

        {wrongQuestions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
            <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto" />
            <p className="font-serif text-lg font-semibold text-slate-900">
              Hoàn hảo! Bạn làm đúng tất cả {total} câu của phần này.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-slate-900">
              Giải thích các câu sai / chưa làm ({wrongQuestions.length} câu)
            </h2>
            {wrongQuestions.map((q) => {
              const qIdx = section.questions.findIndex((item) => item.id === q.id);
              const att = progress[q.id];
              return (
                <QuestionCard
                  key={q.id}
                  question={q}
                  sectionCode={section.code}
                  sectionTitle={section.vietnameseTitle}
                  questionIndex={qIdx}
                  totalInSection={total}
                  savedAnswer={att?.userAnswer ?? ''}
                  savedIsCorrect={false}
                  reviewMode={true}
                  onSubmitAnswer={() => {}}
                />
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const isSplitReading = Boolean(section.passage);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 sm:py-7">
      {/* Compact YouPass-style Practice Toolbar */}
      <div className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold text-[#EA580C] mb-0.5">
            {section.groupTitle} · {section.code} · {section.questions.length} câu
          </p>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
            {section.vietnameseTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Mode Switch: Instant feedback vs Submit at end */}
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => setPracticeMode('instant')}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                practiceMode === 'instant'
                  ? 'bg-[#EA580C] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chấm từng câu
            </button>
            <button
              type="button"
              onClick={() => {
                setBatchDrafts({});
                setPracticeMode('batch');
                setCurrentIndex(0);
              }}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                practiceMode === 'batch'
                  ? 'bg-[#EA580C] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Làm xong rồi nộp
            </button>
          </div>

          <label htmlFor="section-switcher" className="sr-only">
            Chọn phần luyện tập
          </label>
          <select
            id="section-switcher"
            value={sectionId}
            onChange={(e) => onChangeSection(e.target.value as SectionId)}
            className="text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#EA580C] max-w-[270px] cursor-pointer"
          >
            {EXAM_SECTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code}. {s.vietnameseTitle} ({s.questions.length} câu)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SIGNATURE YOUPASS SPLIT-SCREEN FOR READING & CLOZE, TWO-ZONE FOR OTHER SECTIONS */}
      {isSplitReading && section.passage ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 50% scrollable Reading / Cloze passage */}
            <div className="lg:col-span-6">
              <PassagePanel
                passage={section.passage}
                activeBlankNumber={
                  currentQuestion?.kind === 'cloze'
                    ? currentQuestion.blankNumber
                    : undefined
                }
                filledBlanks={filledBlanks}
                splitScrollable={true}
              />
            </div>

            {/* Right 50% Question stage */}
            <div className="lg:col-span-6 space-y-5">
              {currentQuestion && (
                <QuestionCard
                  question={currentQuestion}
                  sectionCode={section.code}
                  sectionTitle={section.vietnameseTitle}
                  questionIndex={safeIndex}
                  totalInSection={orderedQuestions.length}
                  savedAnswer={
                    practiceMode === 'batch'
                      ? batchDrafts[currentQuestion.id]
                      : currentAttempt?.userAnswer
                  }
                  savedIsCorrect={
                    practiceMode === 'batch' ? undefined : currentAttempt?.isCorrect
                  }
                  isFlagged={Boolean(flaggedIds[currentQuestion.id])}
                  onToggleFlag={handleToggleFlag}
                  alwaysShowExplanation={alwaysShowExplanation}
                  hideImmediateFeedback={practiceMode === 'batch'}
                  onSubmitAnswer={(qId, ans, isCorrect) => {
                    if (practiceMode === 'batch') {
                      setBatchDrafts((prev) => ({ ...prev, [qId]: ans }));
                    } else {
                      onSubmitAnswer(qId, ans, isCorrect);
                    }
                  }}
                  onRetryQuestion={onRetryQuestion}
                />
              )}

              {/* Bottom YouPass Palette Strip for Split-Screen */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {orderedQuestions.map((q, idx) => {
                      const isCurrent = idx === safeIndex;
                      const isFlagged = Boolean(flaggedIds[q.id]);
                      const attempt = progress[q.id];
                      const hasDraft = (batchDrafts[q.id] ?? '').trim().length > 0;

                      let cellStyle =
                        'bg-slate-50 border-slate-200 text-slate-700 hover:border-orange-300';
                      if (practiceMode === 'batch') {
                        if (hasDraft) {
                          cellStyle =
                            'bg-orange-50 border-[#F97316] text-[#C2410C] font-semibold';
                        }
                      } else if (attempt?.isCorrect) {
                        cellStyle =
                          'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold';
                      } else if (attempt && !attempt.isCorrect) {
                        cellStyle =
                          'bg-rose-50 border-rose-300 text-rose-800 font-semibold';
                      }

                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={`relative w-10 h-10 rounded-xl border text-xs font-mono tabular-nums flex items-center justify-center transition-colors cursor-pointer ${cellStyle} ${
                            isCurrent ? 'ring-2 ring-[#EA580C] ring-offset-1' : ''
                          }`}
                        >
                          {idx + 1}
                          {isFlagged && (
                            <Flag className="w-2.5 h-2.5 text-amber-600 fill-amber-500 absolute top-1 right-1" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safeIndex === 0}
                      onClick={() => setCurrentIndex((prev) => Math.max(prev - 1, 0))}
                      className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 disabled:opacity-45 cursor-pointer inline-flex items-center gap-1"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Trước
                    </button>

                    {safeIndex < orderedQuestions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentIndex((prev) =>
                            Math.min(prev + 1, orderedQuestions.length - 1)
                          )
                        }
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] cursor-pointer inline-flex items-center gap-1"
                      >
                        Tiếp
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : practiceMode === 'batch' ? (
                      <button
                        type="button"
                        onClick={handleSubmitBatchSection}
                        className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Nộp bài & Chấm điểm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowSectionSummary(true)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        Chấm điểm phần này
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Standard Two-Zone Practice Grid for Pronunciation, Grammar, Vocab, Rewriting, Word Order */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left/Main Interactive Stage (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {currentQuestion && (
              <QuestionCard
                question={currentQuestion}
                sectionCode={section.code}
                sectionTitle={section.vietnameseTitle}
                questionIndex={safeIndex}
                totalInSection={orderedQuestions.length}
                savedAnswer={
                  practiceMode === 'batch'
                    ? batchDrafts[currentQuestion.id]
                    : currentAttempt?.userAnswer
                }
                savedIsCorrect={
                  practiceMode === 'batch' ? undefined : currentAttempt?.isCorrect
                }
                isFlagged={Boolean(flaggedIds[currentQuestion.id])}
                onToggleFlag={handleToggleFlag}
                alwaysShowExplanation={alwaysShowExplanation}
                hideImmediateFeedback={practiceMode === 'batch'}
                onSubmitAnswer={(qId, ans, isCorrect) => {
                  if (practiceMode === 'batch') {
                    setBatchDrafts((prev) => ({ ...prev, [qId]: ans }));
                  } else {
                    onSubmitAnswer(qId, ans, isCorrect);
                  }
                }}
                onRetryQuestion={onRetryQuestion}
              />
            )}

            {/* Bottom Prev / Next / Submit Control Row */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(prev - 1, 0))}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                Câu trước
              </button>

              <span className="text-xs text-slate-500 hidden sm:inline">
                Phím tắt: A/B/C/D chọn đáp án · ← / → chuyển câu
              </span>

              {safeIndex < orderedQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((prev) =>
                      Math.min(prev + 1, orderedQuestions.length - 1)
                    )
                  }
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  Câu tiếp theo
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : practiceMode === 'batch' ? (
                <button
                  type="button"
                  onClick={handleSubmitBatchSection}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  Nộp bài & Chấm điểm
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSectionSummary(true)}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  Chấm điểm phần này
                </button>
              )}
            </div>
          </div>

          {/* Right YouPass Question Palette & Settings (4 cols) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
                <h2 className="text-sm font-bold text-slate-900">Bảng câu hỏi</h2>
                <div className="text-xs font-mono tabular-nums text-slate-600 flex items-center gap-2">
                  {practiceMode === 'instant' && (
                    <>
                      <span className="text-emerald-700 font-semibold">
                        Đúng {sectionCorrect}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-rose-700 font-semibold">
                        Sai {sectionWrong}
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span>
                    {sectionDone}/{section.questions.length}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {orderedQuestions.map((q, idx) => {
                  const isCurrent = idx === safeIndex;
                  const isFlagged = Boolean(flaggedIds[q.id]);

                  if (practiceMode === 'batch') {
                    const hasDraft = (batchDrafts[q.id] ?? '').trim().length > 0;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`relative h-10 rounded-xl border text-xs font-mono tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                          hasDraft
                            ? 'bg-orange-50 border-[#F97316] text-[#C2410C] font-semibold'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-orange-300'
                        } ${isCurrent ? 'ring-2 ring-[#EA580C] ring-offset-1' : ''}`}
                        aria-label={`Câu ${idx + 1}`}
                      >
                        {idx + 1}
                        {isFlagged && (
                          <Flag className="w-2.5 h-2.5 text-amber-600 fill-amber-500 absolute top-1 right-1" />
                        )}
                      </button>
                    );
                  }

                  const attempt = progress[q.id];
                  let cellStyle =
                    'bg-slate-50 border-slate-200 text-slate-700 hover:border-orange-300';
                  if (attempt?.isCorrect) {
                    cellStyle =
                      'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold';
                  } else if (attempt && !attempt.isCorrect) {
                    cellStyle =
                      'bg-rose-50 border-rose-300 text-rose-800 font-semibold';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`relative h-10 rounded-xl border text-xs font-mono tabular-nums flex items-center justify-center gap-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] ${cellStyle} ${
                        isCurrent ? 'ring-2 ring-[#EA580C] ring-offset-1' : ''
                      }`}
                      aria-label={`Câu ${idx + 1}`}
                    >
                      <span>{idx + 1}</span>
                      {attempt?.isCorrect && (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                      )}
                      {attempt && !attempt.isCorrect && (
                        <XCircle className="w-3 h-3 text-rose-600 shrink-0" />
                      )}
                      {isFlagged && (
                        <Flag className="w-2.5 h-2.5 text-amber-600 fill-amber-500 absolute top-1 right-1" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100">
                {practiceMode === 'batch' ? (
                  <button
                    type="button"
                    onClick={handleSubmitBatchSection}
                    className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Nộp bài & Chấm điểm ({sectionDone}/{section.questions.length})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSectionSummary(true)}
                    className="w-full px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    Xem bảng điểm & câu sai phần này
                  </button>
                )}
              </div>
            </div>

            {/* Settings Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Tùy chọn phòng luyện</h3>

              {practiceMode === 'instant' && (
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#EA580C]" />
                    Chế độ hiện giải thích
                  </p>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setAlwaysShowExplanation(false)}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        !alwaysShowExplanation
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Chỉ hiện khi sai
                    </button>
                    <button
                      type="button"
                      onClick={() => setAlwaysShowExplanation(true)}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        alwaysShowExplanation
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Luôn hiện
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleToggleShuffle}
                  className={`w-full px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                    isShuffled
                      ? 'bg-orange-50 border-orange-300 text-[#C2410C]'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  {isShuffled ? 'Đang trộn thứ tự câu (Tắt)' : 'Trộn thứ tự câu hỏi'}
                </button>

                {sectionDone > 0 &&
                  (confirmReset ? (
                    <div className="flex items-center justify-between gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-xs">
                      <span className="text-rose-900 font-medium">Làm lại phần này?</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onResetSection(sectionId);
                            setBatchDrafts({});
                            setCurrentIndex(0);
                            setConfirmReset(false);
                          }}
                          className="font-semibold text-rose-700 hover:underline cursor-pointer"
                        >
                          Đồng ý
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="text-slate-600 hover:underline cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="w-full px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 text-slate-600 hover:text-rose-700 hover:border-rose-200 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Làm lại từ đầu phần này
                    </button>
                  ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
