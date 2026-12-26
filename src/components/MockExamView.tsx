import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Send,
  PenLine,
  Flag,
  TrendingUp,
  Trash2,
} from 'lucide-react';
import {
  buildFullMockExamQuestions,
  EXAM_SECTIONS,
  SECTION_BY_ID,
} from '../data/examData';
import { ExamQuestion, MockExamRecord, SectionId } from '../types/exam';
import { evaluateAnswer } from '../utils/answerCheck';
import { QuestionCard } from './QuestionCard';
import { PassagePanel } from './PassagePanel';

interface MockExamViewProps {
  history: MockExamRecord[];
  onRecordProgress: (questionId: string, answer: string, isCorrect: boolean) => void;
  onSaveMockRecord: (record: MockExamRecord) => void;
  onClearHistory: () => void;
}

const EXAM_DURATION_SECONDS = 45 * 60;

function formatTimer(seconds: number): string {
  const safe = Math.max(seconds, 0);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatDateTime(ts: number): string {
  const d = new Date(ts);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month} · ${hours}:${mins}`;
}

export function MockExamView({
  history,
  onRecordProgress,
  onSaveMockRecord,
  onClearHistory,
}: MockExamViewProps) {
  const [phase, setPhase] = useState<'intro' | 'running' | 'result'>('intro');
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'wrong' | 'all'>('wrong');
  const [reviewSectionFilter, setReviewSectionFilter] = useState<SectionId | 'all'>('all');
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  const questionsRef = useRef(questions);
  const answersRef = useRef(answers);
  const secondsLeftRef = useRef(secondsLeft);
  const hasSubmittedRef = useRef(false);

  questionsRef.current = questions;
  answersRef.current = answers;
  secondsLeftRef.current = secondsLeft;

  const startNewExam = () => {
    const fullQuestions = buildFullMockExamQuestions();
    hasSubmittedRef.current = false;
    setQuestions(fullQuestions);
    setAnswers({});
    setFlaggedIds({});
    setCurrentIndex(0);
    setSecondsLeft(EXAM_DURATION_SECONDS);
    setShowSubmitModal(false);
    setWasAutoSubmitted(false);
    setReviewFilter('wrong');
    setReviewSectionFilter('all');
    setPhase('running');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishExam = useCallback(
    (autoSubmitted: boolean) => {
      if (hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;

      const qs = questionsRef.current;
      const ansMap = answersRef.current;
      const timeSpent = EXAM_DURATION_SECONDS - secondsLeftRef.current;

      let totalCorrect = 0;
      let mcqCorrect = 0;
      let mcqTotal = 0;
      let writingCorrect = 0;
      let writingTotal = 0;

      for (const q of qs) {
        const userAns = (ansMap[q.id] ?? '').trim();
        const isCorrect = evaluateAnswer(q, userAns);
        const isWriting = q.kind === 'rewrite' || q.kind === 'word-order';

        if (isCorrect) totalCorrect += 1;
        if (isWriting) {
          writingTotal += 1;
          if (isCorrect) writingCorrect += 1;
        } else {
          mcqTotal += 1;
          if (isCorrect) mcqCorrect += 1;
        }

        onRecordProgress(q.id, userAns || '(Bỏ trống)', isCorrect);
      }

      const score10 = Number(
        ((totalCorrect / Math.max(qs.length, 1)) * 10).toFixed(2)
      );

      const record: MockExamRecord = {
        id: `mock-${Date.now()}`,
        completedAt: Date.now(),
        score10,
        totalCorrect,
        totalQuestions: qs.length,
        mcqCorrect,
        mcqTotal,
        writingCorrect,
        writingTotal,
        timeSpentSeconds: Math.max(timeSpent, 1),
        autoSubmitted,
      };

      onSaveMockRecord(record);
      setWasAutoSubmitted(autoSubmitted);
      setShowSubmitModal(false);
      setPhase('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [onRecordProgress, onSaveMockRecord]
  );

  // Smooth countdown timer
  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Auto-submit when 45:00 reaches 00:00
  useEffect(() => {
    if (phase === 'running' && secondsLeft === 0 && questions.length > 0) {
      finishExam(true);
    }
  }, [phase, secondsLeft, questions.length, finishExam]);

  const answeredCount = useMemo(
    () =>
      questions.filter((q) => (answers[q.id] ?? '').trim().length > 0).length,
    [questions, answers]
  );

  const handleRequestSubmit = () => {
    if (answeredCount === questions.length) {
      finishExam(false);
    } else {
      setShowSubmitModal(true);
    }
  };

  // Precompute section index ranges inside the 129-question array
  const sectionRanges = useMemo(() => {
    const ranges: {
      sectionId: SectionId;
      code: string;
      shortTitle: string;
      startIndex: number;
      endIndex: number;
      count: number;
    }[] = [];

    let cursor = 0;
    for (const sec of EXAM_SECTIONS) {
      const count = sec.questions.length;
      ranges.push({
        sectionId: sec.id,
        code: sec.code,
        shortTitle: sec.vietnameseTitle,
        startIndex: cursor,
        endIndex: cursor + count - 1,
        count,
      });
      cursor += count;
    }
    return ranges;
  }, []);

  const gradedResults = useMemo(() => {
    return questions.map((q) => {
      const userAns = (answers[q.id] ?? '').trim();
      const isCorrect = evaluateAnswer(q, userAns);
      return { question: q, userAnswer: userAns, isCorrect };
    });
  }, [questions, answers]);

  // =========================
  // INTRO + SCORE HISTORY VIEW
  // =========================
  if (phase === 'intro') {
    const bestScore =
      history.length > 0 ? Math.max(...history.map((h) => h.score10)) : null;
    const avgScore =
      history.length > 0
        ? history.reduce((sum, h) => sum + h.score10, 0) / history.length
        : null;
    const latestDelta =
      history.length >= 2
        ? Number((history[0].score10 - history[1].score10).toFixed(2))
        : null;

    return (
      <div className="max-w-[980px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Single 45-Minute Full Exam Card */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#EA580C] mb-1.5">
                1 chế độ duy nhất · Full trọn bộ 129 câu (A → F) · 45 phút tự động nộp bài
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                Thi thử 45 phút — Full đề Tiếng Anh 11
              </h1>
              <p className="mt-2.5 text-[15px] text-slate-600 leading-relaxed">
                Làm liền mạch trọn bộ 129 câu từ Phần A đến Phần F trong đúng 45 phút theo giao diện phòng thi máy YouPass (chia tab từng phần A–F, chia đôi màn hình bài đọc hiểu, thanh chọn câu bên dưới). Hết 45 phút hệ thống tự động nộp bài, chấm điểm thang 10 và hiện giải thích tiếng Việt cho mọi câu sai.
              </p>
            </div>

            <button
              type="button"
              onClick={startNewExam}
              className="px-6 py-3 text-sm font-bold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Clock className="w-4 h-4" />
              Bắt đầu thi 45 phút (129 câu)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-sm">
            <div className="p-3.5 rounded-xl bg-[#F8F9FC] border border-slate-200 flex items-center justify-between">
              <span className="text-slate-700">A. Phát âm</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">10 câu</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F8F9FC] border border-slate-200 flex items-center justify-between">
              <span className="text-slate-700">B.I–III Ngữ pháp & Sắp xếp</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">46 câu</span>
            </div>
            <div className="p-3.5 rounded-xl bg-orange-50/50 border border-orange-200 flex items-center justify-between">
              <span className="text-[#C2410C] font-medium">B.IV–V Viết lại câu</span>
              <span className="font-mono tabular-nums font-semibold text-[#C2410C]">24 câu</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F8F9FC] border border-slate-200 flex items-center justify-between">
              <span className="text-slate-700">C. Từ vựng</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">18 câu</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F8F9FC] border border-slate-200 flex items-center justify-between">
              <span className="text-slate-700">D–E. Đọc hiểu & Đục lỗ</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">25 câu</span>
            </div>
            <div className="p-3.5 rounded-xl bg-orange-50/50 border border-orange-200 flex items-center justify-between">
              <span className="text-[#C2410C] font-medium">F. Sắp xếp từ viết câu</span>
              <span className="font-mono tabular-nums font-semibold text-[#C2410C]">6 câu</span>
            </div>
          </div>
        </section>

        {/* Score History & Progress Tracking */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#EA580C]" />
                Lịch sử điểm thi thử 45 phút
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Theo dõi sự tiến bộ qua từng lần làm full 129 câu
              </p>
            </div>

            {history.length > 0 &&
              (confirmClearHistory ? (
                <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5 text-xs">
                  <span className="text-rose-900 font-medium">Xóa toàn bộ lịch sử điểm?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setConfirmClearHistory(false);
                    }}
                    className="font-semibold text-rose-700 hover:underline cursor-pointer"
                  >
                    Xác nhận
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setConfirmClearHistory(false)}
                    className="text-slate-600 hover:underline cursor-pointer"
                  >
                    Hủy
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(true)}
                  className="text-xs font-medium text-slate-500 hover:text-rose-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa lịch sử
                </button>
              ))}
          </div>

          {history.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">
              Bạn chưa có bài thi thử nào được chấm điểm. Sau khi nộp bài thi 45 phút đầu tiên, điểm số và biểu đồ tiến bộ sẽ hiển thị tại đây.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Số lần đã thi</p>
                  <p className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-0.5">
                    {history.length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Điểm cao nhất</p>
                  <p className="font-mono tabular-nums text-2xl font-bold text-emerald-700 mt-0.5">
                    {bestScore?.toFixed(2)}
                    <span className="text-xs font-normal text-slate-400"> / 10</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Điểm trung bình</p>
                  <p className="font-mono tabular-nums text-2xl font-bold text-[#EA580C] mt-0.5">
                    {avgScore?.toFixed(2)}
                    <span className="text-xs font-normal text-slate-400"> / 10</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">So với lần trước</p>
                  <p
                    className={`font-mono tabular-nums text-xl font-bold mt-1 ${
                      latestDelta === null
                        ? 'text-slate-400'
                        : latestDelta > 0
                          ? 'text-emerald-700'
                          : latestDelta < 0
                            ? 'text-rose-700'
                            : 'text-slate-700'
                    }`}
                  >
                    {latestDelta === null
                      ? 'Lần đầu'
                      : latestDelta > 0
                        ? `+${latestDelta.toFixed(2)} đ`
                        : `${latestDelta.toFixed(2)} đ`}
                  </p>
                </div>
              </div>

              {/* Attempt List with visual score bars */}
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {history.map((item, idx) => {
                  const attemptNumber = history.length - idx;
                  const pct = Math.min(Math.round((item.score10 / 10) * 100), 100);
                  return (
                    <div
                      key={item.id}
                      className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-bold text-slate-900">
                            Lần {attemptNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatDateTime(item.completedAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            Thời gian {formatTimer(item.timeSpentSeconds)}
                          </span>
                          {item.autoSubmitted && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700 font-medium">
                                Hết giờ tự nộp
                              </span>
                            </>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 font-mono tabular-nums flex flex-wrap gap-x-3 gap-y-1">
                          <span>
                            Tổng đúng: <strong>{item.totalCorrect}/{item.totalQuestions}</strong>
                          </span>
                          <span>
                            Trắc nghiệm: <strong>{item.mcqCorrect}/{item.mcqTotal}</strong>
                          </span>
                          <span>
                            Tự luận viết: <strong>{item.writingCorrect}/{item.writingTotal}</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 sm:w-56 shrink-0">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.score10 >= 8
                                ? 'bg-emerald-600'
                                : item.score10 >= 5
                                  ? 'bg-[#EA580C]'
                                  : 'bg-rose-600'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono tabular-nums text-base font-bold text-slate-900 w-16 text-right">
                          {item.score10.toFixed(2)}/10
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  // ========================================================
  // ACTIVE 45-MINUTE FULL EXAM ROOM (YOUPASS A-F + BOTTOM BAR)
  // ========================================================
  if (phase === 'running') {
    const currentQ = questions[currentIndex];
    const section = SECTION_BY_ID[currentQ.sectionId];
    const currentRange = sectionRanges.find((r) => r.sectionId === section.id)!;
    const isLowTime = secondsLeft <= 300;
    const isLastQuestion = currentIndex === questions.length - 1;
    const remainingCount = questions.length - answeredCount;
    const isSplitReading = Boolean(section.passage);

    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col">
        {/* Top Exam Status & Section A-F Tab Strip */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-4 pb-3 space-y-3">
            {/* Row 1: Title, Timer, Submit */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#EA580C]">
                  Thi thử 45 phút · Full 129 câu · Đã làm{' '}
                  <span className="font-mono tabular-nums text-slate-900">
                    {answeredCount}/{questions.length}
                  </span>
                </p>
                <h1 className="font-serif text-lg sm:text-xl font-bold text-slate-900">
                  {section.code}. {section.vietnameseTitle}
                </h1>
              </div>

              <div className="flex items-center gap-2.5">
                <div
                  className={`px-3.5 py-2 rounded-xl border font-mono tabular-nums text-sm font-bold inline-flex items-center gap-2 ${
                    isLowTime
                      ? 'bg-rose-50 border-rose-300 text-rose-700'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  <Clock className="w-4 h-4 text-[#EA580C]" />
                  {formatTimer(secondsLeft)}
                </div>

                <button
                  type="button"
                  onClick={handleRequestSubmit}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  Nộp bài & Chấm điểm
                </button>
              </div>
            </div>

            {/* Row 2: Section A -> F Navigation Tabs */}
            <div
              role="tablist"
              aria-label="Các phần trong đề thi từ A đến F"
              className="flex items-center gap-1.5 overflow-x-auto pb-1"
            >
              {sectionRanges.map((range) => {
                const isActive = range.sectionId === section.id;
                let secDone = 0;
                for (let i = range.startIndex; i <= range.endIndex; i++) {
                  if ((answers[questions[i].id] ?? '').trim().length > 0) {
                    secDone += 1;
                  }
                }
                const secComplete = secDone === range.count;

                return (
                  <button
                    key={range.sectionId}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      // Jump to first unanswered in section or start of section
                      let targetIdx = range.startIndex;
                      for (let i = range.startIndex; i <= range.endIndex; i++) {
                        if ((answers[questions[i].id] ?? '').trim().length === 0) {
                          targetIdx = i;
                          break;
                        }
                      }
                      setCurrentIndex(targetIdx);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-[#EA580C] border-[#EA580C] text-white'
                        : secComplete
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:border-emerald-300'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-orange-300'
                    }`}
                  >
                    <span>{range.code}</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        isActive ? 'text-orange-100' : 'text-slate-500'
                      }`}
                    >
                      {secDone}/{range.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Exam Question Stage */}
        <div className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-6 pb-32">
          {isSplitReading && section.passage ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6">
                <PassagePanel
                  passage={section.passage}
                  activeBlankNumber={
                    currentQ.kind === 'cloze' ? currentQ.blankNumber : undefined
                  }
                  splitScrollable={true}
                />
              </div>
              <div className="lg:col-span-6">
                <QuestionCard
                  question={currentQ}
                  sectionCode={section.code}
                  sectionTitle={section.vietnameseTitle}
                  questionIndex={currentIndex}
                  totalInSection={questions.length}
                  savedAnswer={answers[currentQ.id]}
                  isFlagged={Boolean(flaggedIds[currentQ.id])}
                  onToggleFlag={(qId) =>
                    setFlaggedIds((prev) => ({ ...prev, [qId]: !prev[qId] }))
                  }
                  hideImmediateFeedback={true}
                  onSubmitAnswer={(qId, ans) =>
                    setAnswers((prev) => ({ ...prev, [qId]: ans }))
                  }
                />
              </div>
            </div>
          ) : (
            <div className="max-w-[900px] mx-auto">
              <QuestionCard
                question={currentQ}
                sectionCode={section.code}
                sectionTitle={section.vietnameseTitle}
                questionIndex={currentIndex}
                totalInSection={questions.length}
                savedAnswer={answers[currentQ.id]}
                isFlagged={Boolean(flaggedIds[currentQ.id])}
                onToggleFlag={(qId) =>
                  setFlaggedIds((prev) => ({ ...prev, [qId]: !prev[qId] }))
                }
                hideImmediateFeedback={true}
                onSubmitAnswer={(qId, ans) =>
                  setAnswers((prev) => ({ ...prev, [qId]: ans }))
                }
              />
            </div>
          )}
        </div>

        {/* YOUPASS STICKY BOTTOM QUESTION PALETTE BAR */}
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 shadow-lg">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
            {/* Left: Prev button */}
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
              className="px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Câu trước</span>
            </button>

            {/* Center: Current Section Question Number Palette */}
            <div className="flex-1 flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto py-0.5 px-1">
              {Array.from({ length: currentRange.count }, (_, localIdx) => {
                const globalIdx = currentRange.startIndex + localIdx;
                const q = questions[globalIdx];
                const chosen = (answers[q.id] ?? '').trim();
                const isCurrent = globalIdx === currentIndex;
                const isFlagged = Boolean(flaggedIds[q.id]);
                const isWritten = q.kind === 'rewrite' || q.kind === 'word-order';

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(globalIdx)}
                    title={`Câu ${globalIdx + 1} (${section.code}.${localIdx + 1})`}
                    className={`relative min-w-[36px] h-9 px-2 rounded-lg border text-xs font-mono tabular-nums flex items-center justify-center gap-0.5 transition-colors cursor-pointer shrink-0 ${
                      chosen
                        ? 'bg-orange-50 border-[#F97316] text-[#C2410C] font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-orange-300'
                    } ${isCurrent ? 'ring-2 ring-[#EA580C] ring-offset-1' : ''}`}
                  >
                    <span>{globalIdx + 1}</span>
                    {isWritten && (
                      <PenLine className="w-2.5 h-2.5 opacity-70 shrink-0" />
                    )}
                    {isFlagged && (
                      <Flag className="w-2.5 h-2.5 text-amber-600 fill-amber-500 absolute -top-1 -right-1" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right: Next or Submit */}
            {isLastQuestion ? (
              <button
                type="button"
                onClick={handleRequestSubmit}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                Nộp bài
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(i + 1, questions.length - 1))
                }
                className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] transition-colors inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span className="hidden sm:inline">Câu tiếp</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Submit Confirmation Modal */}
        {showSubmitModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-modal-title"
            className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          >
            <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
              <h2
                id="submit-modal-title"
                className="font-serif text-lg font-bold text-slate-900"
              >
                Xác nhận nộp bài để chấm điểm?
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Bạn đã hoàn thành{' '}
                <strong className="font-mono tabular-nums text-slate-900">
                  {answeredCount} / {questions.length}
                </strong>{' '}
                câu. Hiện còn{' '}
                <strong className="font-mono tabular-nums text-rose-700">
                  {remainingCount} câu
                </strong>{' '}
                chưa trả lời (sẽ tính là chưa đúng và hiện giải thích tiếng Việt sau khi nộp).
              </p>
              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Quay lại làm tiếp
                </button>
                <button
                  type="button"
                  onClick={() => finishExam(false)}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  Nộp bài & Chấm điểm ngay
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =====================================
  // RESULT & EXPLANATION REVIEW SCREEN
  // =====================================
  const totalCorrect = gradedResults.filter((r) => r.isCorrect).length;
  const totalWrong = questions.length - totalCorrect;
  const score10 = ((totalCorrect / Math.max(questions.length, 1)) * 10).toFixed(2);
  const timeSpent = EXAM_DURATION_SECONDS - secondsLeft;

  const mcqItems = gradedResults.filter(
    (r) => r.question.kind !== 'rewrite' && r.question.kind !== 'word-order'
  );
  const writingItems = gradedResults.filter(
    (r) => r.question.kind === 'rewrite' || r.question.kind === 'word-order'
  );
  const mcqCorrect = mcqItems.filter((r) => r.isCorrect).length;
  const writingCorrect = writingItems.filter((r) => r.isCorrect).length;

  const previousRecord = history.length >= 2 ? history[1] : null;
  const scoreDelta = previousRecord
    ? Number((Number(score10) - previousRecord.score10).toFixed(2))
    : null;

  const visibleItems = gradedResults.filter((r) => {
    if (reviewFilter === 'wrong' && r.isCorrect) return false;
    if (reviewSectionFilter !== 'all' && r.question.sectionId !== reviewSectionFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8 space-y-7">
      {wasAutoSubmitted && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-950 font-medium flex items-center gap-2.5">
          <Clock className="w-5 h-5 text-amber-700 shrink-0" />
          <span>
            Đã hết 45 phút làm bài — hệ thống đã tự động nộp bài, lưu điểm vào lịch sử và hiển thị giải thích chi tiết bên dưới.
          </span>
        </div>
      )}

      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <p className="text-xs font-semibold text-[#EA580C] mb-1">
              Kết quả thi thử 45 phút full 129 câu · Thời gian làm: {formatTimer(timeSpent)}
            </p>
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                Điểm số của bạn:{' '}
                <span className="font-mono tabular-nums text-[#EA580C]">{score10} / 10</span>
              </h1>
              {scoreDelta !== null && (
                <span
                  className={`font-mono tabular-nums text-sm font-semibold ${
                    scoreDelta > 0
                      ? 'text-emerald-700'
                      : scoreDelta < 0
                        ? 'text-rose-700'
                        : 'text-slate-500'
                  }`}
                >
                  ({scoreDelta > 0 ? `+${scoreDelta.toFixed(2)}` : scoreDelta.toFixed(2)} so với lần trước)
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={startNewExam}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Thi lại 45 phút
            </button>
            <button
              type="button"
              onClick={() => setPhase('intro')}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              Xem lịch sử điểm
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-slate-500">Tổng câu đúng</p>
            <p className="font-mono tabular-nums text-xl font-bold text-emerald-700 mt-0.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-5 h-5" />
              {totalCorrect}/{questions.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Sai / bỏ trống</p>
            <p className="font-mono tabular-nums text-xl font-bold text-rose-700 mt-0.5 flex items-center gap-1.5">
              <XCircle className="w-5 h-5" />
              {totalWrong}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Trắc nghiệm</p>
            <p className="font-mono tabular-nums text-xl font-bold text-slate-900 mt-0.5">
              {mcqCorrect}/{mcqItems.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Tự luận Viết</p>
            <p className="font-mono tabular-nums text-xl font-bold text-[#EA580C] mt-0.5">
              {writingCorrect}/{writingItems.length}
            </p>
          </div>
        </div>

        {/* Per-section accuracy summary */}
        <div className="pt-4 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-500 mb-3">
            Kết quả chi tiết từng phần (bấm để lọc nhanh câu sai của phần đó)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {EXAM_SECTIONS.map((sec) => {
              const items = gradedResults.filter((r) => r.question.sectionId === sec.id);
              const right = items.filter((r) => r.isCorrect).length;
              const isSelected = reviewSectionFilter === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() =>
                    setReviewSectionFilter(isSelected ? 'all' : sec.id)
                  }
                  className={`text-left px-3 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-orange-50 border-[#EA580C] text-[#C2410C]'
                      : 'bg-[#F8F9FC] border-slate-200 text-slate-700 hover:border-orange-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-semibold">
                    <span>{sec.code}</span>
                    <span className="font-mono tabular-nums">
                      {right}/{items.length}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-slate-500 mt-0.5">
                    {sec.vietnameseTitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Review controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900">
            Xem lại đáp án & giải thích chi tiết
          </h2>
          {reviewSectionFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setReviewSectionFilter('all')}
              className="text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer mt-0.5"
            >
              Đang lọc phần {SECTION_BY_ID[reviewSectionFilter].code} · Bấm để xem tất cả các phần
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          <button
            type="button"
            onClick={() => setReviewFilter('wrong')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              reviewFilter === 'wrong'
                ? 'bg-[#EA580C] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Chỉ câu sai ({totalWrong})
          </button>
          <button
            type="button"
            onClick={() => setReviewFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              reviewFilter === 'all'
                ? 'bg-[#EA580C] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tất cả ({questions.length})
          </button>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
          <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto" />
          <p className="font-serif text-lg font-semibold text-slate-900">
            Không có câu sai nào trong phạm vi đang lọc!
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleItems.map((item) => {
            const idxInExam = questions.findIndex((q) => q.id === item.question.id);
            const section = SECTION_BY_ID[item.question.sectionId];
            return (
              <QuestionCard
                key={item.question.id}
                question={item.question}
                sectionCode={section.code}
                sectionTitle={section.vietnameseTitle}
                questionIndex={idxInExam}
                totalInSection={questions.length}
                savedAnswer={item.userAnswer}
                savedIsCorrect={item.isCorrect}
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
