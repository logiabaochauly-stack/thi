import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  BookOpen,
  XCircle,
} from 'lucide-react';
import { ALL_QUESTIONS, SECTION_BY_ID } from '../data/examData';
import { ProgressMap, SectionId } from '../types/exam';
import { QuestionCard } from './QuestionCard';
import { PassagePanel } from './PassagePanel';
import { getDisplayCorrectAnswer } from '../utils/answerCheck';

interface MistakesViewProps {
  progress: ProgressMap;
  onSubmitAnswer: (questionId: string, answer: string, isCorrect: boolean) => void;
  onRetryQuestion: (questionId: string) => void;
  onGoToPractice: (sectionId: SectionId) => void;
}

export function MistakesView({
  progress,
  onSubmitAnswer,
  onRetryQuestion,
  onGoToPractice,
}: MistakesViewProps) {
  const [filterMode, setFilterMode] = useState<'current' | 'ever'>('current');
  const [drillMode, setDrillMode] = useState(false);
  const [drillQueueIds, setDrillQueueIds] = useState<string[]>([]);
  const [drillAnswers, setDrillAnswers] = useState<
    Record<string, { answer: string; isCorrect: boolean }>
  >({});
  const [drillIndex, setDrillIndex] = useState(0);

  const missedQuestions = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      const attempt = progress[q.id];
      if (!attempt) return false;
      if (filterMode === 'current') return !attempt.isCorrect;
      return attempt.wrongCount > 0;
    });
  }, [progress, filterMode]);

  const startDrill = () => {
    const ids = missedQuestions.map((q) => q.id);
    if (ids.length === 0) return;
    setDrillQueueIds(ids);
    setDrillAnswers({});
    setDrillIndex(0);
    setDrillMode(true);
  };

  if (drillMode && drillQueueIds.length > 0) {
    const safeIdx = Math.min(drillIndex, drillQueueIds.length - 1);
    const currentId = drillQueueIds[safeIdx];
    const currentQ = ALL_QUESTIONS.find((q) => q.id === currentId);
    const section = currentQ ? SECTION_BY_ID[currentQ.sectionId] : null;
    const localAttempt = currentQ ? drillAnswers[currentQ.id] : undefined;

    return (
      <div className="max-w-[980px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-[#EA580C]">
              Luyện lại câu đã sai · Câu {safeIdx + 1} / {drillQueueIds.length}
            </p>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
              Khắc phục lỗi sai
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setDrillMode(false)}
            className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            Quay về sổ lỗi sai
          </button>
        </div>

        {section?.passage && (
          <PassagePanel
            passage={section.passage}
            activeBlankNumber={
              currentQ?.kind === 'cloze' ? currentQ.blankNumber : undefined
            }
          />
        )}

        {currentQ && section && (
          <QuestionCard
            question={currentQ}
            sectionCode={section.code}
            sectionTitle={section.vietnameseTitle}
            questionIndex={safeIdx}
            totalInSection={drillQueueIds.length}
            savedAnswer={localAttempt?.answer}
            savedIsCorrect={localAttempt?.isCorrect}
            alwaysShowExplanation={false}
            onSubmitAnswer={(qId, ans, isCorrect) => {
              setDrillAnswers((prev) => ({ ...prev, [qId]: { answer: ans, isCorrect } }));
              onSubmitAnswer(qId, ans, isCorrect);
            }}
            onRetryQuestion={(qId) => {
              setDrillAnswers((prev) => {
                const next = { ...prev };
                delete next[qId];
                return next;
              });
              onRetryQuestion(qId);
            }}
          />
        )}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => setDrillIndex((i) => Math.max(i - 1, 0))}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Câu trước
          </button>

          {safeIdx < drillQueueIds.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setDrillIndex((i) => Math.min(i + 1, drillQueueIds.length - 1))
              }
              className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] inline-flex items-center gap-1.5 cursor-pointer"
            >
              Câu tiếp theo
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDrillMode(false)}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Hoàn tất ôn lỗi sai
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1080px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-[#EA580C] mb-1">
            Tự động lưu lại mọi câu bạn chọn sai trong quá trình luyện đề
          </p>
          <h1 className="font-serif text-2xl font-bold text-slate-900">
            Sổ tay câu hay sai
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => setFilterMode('current')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                filterMode === 'current'
                  ? 'bg-[#EA580C] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Đang làm sai
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('ever')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                filterMode === 'ever'
                  ? 'bg-[#EA580C] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Lịch sử từng sai
            </button>
          </div>

          {missedQuestions.length > 0 && (
            <button
              type="button"
              onClick={startDrill}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Luyện lại {missedQuestions.length} câu này
            </button>
          )}
        </div>
      </div>

      {/* Empty state */}
      {missedQuestions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h2 className="font-serif text-lg font-semibold text-slate-900">
            {filterMode === 'current'
              ? 'Hiện chưa có câu nào đang bị sai'
              : 'Chưa ghi nhận câu nào làm sai'}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Mỗi khi bạn chọn nhầm đáp án trong lúc luyện đề, câu hỏi kèm giải thích chi tiết sẽ tự động gom về đây để bạn ôn lại trước kỳ thi.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onGoToPractice('pronunciation')}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Vào luyện đề ngay
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {missedQuestions.map((q) => {
            const section = SECTION_BY_ID[q.sectionId];
            const attempt = progress[q.id];
            return (
              <article
                key={q.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#EA580C]">{section.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{section.vietnameseTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>Câu {q.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.topic}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    {attempt?.isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đã khắc phục (từng sai {attempt.wrongCount} lần)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-700">
                        <XCircle className="w-3.5 h-3.5" />
                        Sai {attempt?.wrongCount ?? 1} lần
                      </span>
                    )}
                  </div>
                </div>

                {/* Question text preview */}
                <div className="text-[15.5px] font-medium text-slate-900">
                  {q.kind === 'pronunciation' && (
                    <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                      {q.options.map((o) => (
                        <span key={o.letter}>
                          <strong>{o.letter}.</strong> {o.parts[0]}
                          <span className="underline decoration-2 underline-offset-4 decoration-[#EA580C] font-bold">
                            {o.parts[1]}
                          </span>
                          {o.parts[2]}{' '}
                          <span className="font-mono text-xs text-slate-500">{o.ipa}</span>
                        </span>
                      ))}
                    </div>
                  )}
                  {(q.kind === 'mcq' || q.kind === 'reading' || q.kind === 'cloze') && (
                    <p>{q.prompt}</p>
                  )}
                  {q.kind === 'arrangement' && (
                    <p>
                      Sắp xếp đoạn văn ({q.sentences.length} câu):{' '}
                      {q.sentences[0]?.text.slice(0, 90)}...
                    </p>
                  )}
                  {q.kind === 'rewrite' && (
                    <p>
                      {q.original} → <span className="text-[#EA580C]">{q.starter} ...</span>
                    </p>
                  )}
                  {q.kind === 'word-order' && <p>{q.tokens.join(' / ')}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm pt-1">
                  <div className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-900">
                    <span className="font-semibold">Bạn đã chọn: </span>
                    <span>{attempt?.userAnswer || '(Chưa trả lời)'}</span>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <span className="font-semibold">Đáp án đúng: </span>
                    <span>{getDisplayCorrectAnswer(q)}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8F9FC] border border-slate-200 text-sm text-slate-800 leading-relaxed">
                  <span className="font-semibold text-slate-900">Giải thích: </span>
                  {q.explanation}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
