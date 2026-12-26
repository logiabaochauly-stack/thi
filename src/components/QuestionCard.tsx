import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  RotateCcw,
  BookOpen,
  Eye,
  Keyboard,
  MousePointerClick,
  Trash2,
  Flag,
} from 'lucide-react';
import {
  ExamQuestion,
  OptionLetter,
  RewriteQuestion,
  WordOrderQuestion,
} from '../types/exam';
import {
  checkRewriteAnswer,
  checkWordOrderAnswer,
  getDisplayCorrectAnswer,
} from '../utils/answerCheck';

interface QuestionCardProps {
  question: ExamQuestion;
  sectionCode: string;
  sectionTitle: string;
  questionIndex: number;
  totalInSection: number;
  savedAnswer?: string;
  savedIsCorrect?: boolean;
  isFlagged?: boolean;
  onToggleFlag?: (questionId: string) => void;
  /** When false (default), explanation auto-opens ONLY when wrong. When true, also auto-opens when right. */
  alwaysShowExplanation?: boolean;
  /** In timed mock exam / batch mode, feedback is withheld until exam submission */
  hideImmediateFeedback?: boolean;
  /** In review mode after mock exam, force read-only feedback display */
  reviewMode?: boolean;
  onSubmitAnswer: (questionId: string, answer: string, isCorrect: boolean) => void;
  onRetryQuestion?: (questionId: string) => void;
}

export function QuestionCard({
  question,
  sectionCode,
  sectionTitle,
  questionIndex,
  totalInSection,
  savedAnswer,
  savedIsCorrect,
  isFlagged = false,
  onToggleFlag,
  alwaysShowExplanation = false,
  hideImmediateFeedback = false,
  reviewMode = false,
  onSubmitAnswer,
  onRetryQuestion,
}: QuestionCardProps) {
  const isAnswered = savedAnswer !== undefined && savedAnswer !== '';
  const isLocked = reviewMode || (isAnswered && !hideImmediateFeedback);

  const [textInput, setTextInput] = useState(savedAnswer ?? '');
  const [selectedTokenIndices, setSelectedTokenIndices] = useState<number[]>([]);
  const [useTypingMode, setUseTypingMode] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [manualShowExplain, setManualShowExplain] = useState(false);

  const reconstructTokenIndices = (tokens: string[], answerText: string): number[] | null => {
    const trimmed = answerText.trim();
    if (!trimmed) return [];
    let remaining = trimmed;
    const used = new Set<number>();
    const indices: number[] = [];

    while (remaining.length > 0) {
      let matchedIdx = -1;
      let matchedLen = 0;
      for (let i = 0; i < tokens.length; i++) {
        if (used.has(i)) continue;
        const tok = tokens[i];
        if (remaining === tok || remaining.startsWith(tok + ' ')) {
          if (tok.length > matchedLen) {
            matchedIdx = i;
            matchedLen = tok.length;
          }
        }
      }
      if (matchedIdx === -1) return null;
      used.add(matchedIdx);
      indices.push(matchedIdx);
      remaining = remaining.slice(matchedLen).trimStart();
    }
    return indices;
  };

  useEffect(() => {
    const initial = savedAnswer ?? '';
    setTextInput(initial);
    setShowHint(false);
    setManualShowExplain(false);

    if (question.kind === 'word-order') {
      const reconstructed = reconstructTokenIndices(question.tokens, initial);
      if (reconstructed !== null) {
        setSelectedTokenIndices(reconstructed);
        setUseTypingMode(false);
      } else {
        setSelectedTokenIndices([]);
        setUseTypingMode(true);
      }
    } else {
      setSelectedTokenIndices([]);
      setUseTypingMode(false);
    }
  }, [question.id]);

  useEffect(() => {
    if (savedAnswer === undefined) {
      setTextInput('');
      setSelectedTokenIndices([]);
      setShowHint(false);
      setManualShowExplain(false);
    }
  }, [savedAnswer]);

  const handleMcqClick = (letter: OptionLetter) => {
    if (reviewMode) return;
    if (!hideImmediateFeedback && isAnswered) return;

    const correct =
      question.kind === 'pronunciation' ||
      question.kind === 'mcq' ||
      question.kind === 'reading' ||
      question.kind === 'cloze' ||
      question.kind === 'arrangement'
        ? question.correctAnswer === letter
        : false;

    onSubmitAnswer(question.id, letter, correct);
  };

  const handleRewriteSubmit = (q: RewriteQuestion) => {
    if (reviewMode || !textInput.trim()) return;
    const isCorrect = checkRewriteAnswer(q, textInput);
    onSubmitAnswer(q.id, textInput.trim(), isCorrect);
  };

  const handleWordOrderSubmit = (q: WordOrderQuestion) => {
    if (reviewMode) return;
    const candidate = useTypingMode
      ? textInput.trim()
      : selectedTokenIndices.map((idx) => q.tokens[idx]).join(' ').trim();
    if (!candidate) return;
    const isCorrect = checkWordOrderAnswer(q, candidate);
    onSubmitAnswer(q.id, candidate, isCorrect);
  };

  const handleGiveUpWritten = (q: RewriteQuestion | WordOrderQuestion) => {
    if (reviewMode) return;
    const fallbackText =
      textInput.trim() ||
      (q.kind === 'word-order' && selectedTokenIndices.length > 0
        ? selectedTokenIndices.map((i) => q.tokens[i]).join(' ')
        : '(Chưa trả lời)');
    onSubmitAnswer(q.id, fallbackText, false);
  };

  const syncWordOrderLive = (q: WordOrderQuestion, nextIndices: number[]) => {
    if (!hideImmediateFeedback || reviewMode) return;
    const assembled = nextIndices.map((i) => q.tokens[i]).join(' ').trim();
    onSubmitAnswer(q.id, assembled, checkWordOrderAnswer(q, assembled));
  };

  const handleTokenAdd = (q: WordOrderQuestion, index: number) => {
    if (isLocked) return;
    if (selectedTokenIndices.includes(index)) return;
    const next = [...selectedTokenIndices, index];
    setSelectedTokenIndices(next);
    syncWordOrderLive(q, next);
  };

  const handleTokenRemove = (q: WordOrderQuestion, positionInSelected: number) => {
    if (isLocked) return;
    const next = selectedTokenIndices.filter((_, i) => i !== positionInSelected);
    setSelectedTokenIndices(next);
    syncWordOrderLive(q, next);
  };

  const handleTokenClear = (q: WordOrderQuestion) => {
    if (isLocked) return;
    setSelectedTokenIndices([]);
    syncWordOrderLive(q, []);
  };

  const showFeedback = (isAnswered && !hideImmediateFeedback) || reviewMode;
  const isWrong = showFeedback && savedIsCorrect === false;
  const isCorrect = showFeedback && savedIsCorrect === true;

  const shouldDisplayExplanation =
    showFeedback && (isWrong || alwaysShowExplanation || manualShowExplain || reviewMode);

  const renderMcqOptionStyles = (letter: OptionLetter, correctLetter: OptionLetter) => {
    const isSelected = savedAnswer === letter;
    const isOptionCorrect = letter === correctLetter;

    if (!showFeedback) {
      if (isSelected) {
        return 'bg-orange-50 border-[#EA580C] text-slate-950';
      }
      return 'bg-white border-slate-200 text-slate-800 hover:border-orange-300 hover:bg-orange-50/40';
    }

    if (isOptionCorrect) {
      return 'bg-emerald-50 border-emerald-500 text-emerald-950';
    }
    if (isSelected && !isOptionCorrect) {
      return 'bg-rose-50 border-rose-500 text-rose-950';
    }
    return 'bg-white border-slate-200 text-slate-500 opacity-75';
  };

  const renderMcqBadgeStyles = (letter: OptionLetter, correctLetter: OptionLetter) => {
    const isSelected = savedAnswer === letter;
    const isOptionCorrect = letter === correctLetter;

    if (!showFeedback) {
      if (isSelected) {
        return 'bg-[#EA580C] text-white border-[#EA580C]';
      }
      return 'bg-slate-100 text-slate-700 border-slate-200';
    }

    if (isOptionCorrect) {
      return 'bg-emerald-600 text-white border-emerald-600';
    }
    if (isSelected && !isOptionCorrect) {
      return 'bg-rose-600 text-white border-rose-600';
    }
    return 'bg-slate-100 text-slate-500 border-slate-200';
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7">
      {/* Unboxed editorial metadata line + YouPass Flag for Review */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-[#EA580C]">{sectionCode}</span>
          <span aria-hidden="true">·</span>
          <span>{sectionTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums font-semibold text-slate-700">
            Câu {questionIndex + 1} / {totalInSection}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {!reviewMode && onToggleFlag && (
            <button
              type="button"
              onClick={() => onToggleFlag(question.id)}
              className={`inline-flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isFlagged
                  ? 'text-amber-700 font-semibold'
                  : 'text-slate-400 hover:text-amber-700'
              }`}
              title="Đánh dấu câu này để xem lại"
            >
              <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-500 text-amber-600' : ''}`} />
              <span>{isFlagged ? 'Đã đánh dấu' : 'Đánh dấu'}</span>
            </button>
          )}

          {showFeedback && (
            <div className="flex items-center gap-1.5 font-semibold">
              {isCorrect ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Chính xác
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-rose-700">
                  <XCircle className="w-4 h-4 shrink-0" />
                  {savedAnswer ? 'Chưa chính xác' : 'Chưa trả lời'}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* QUESTION BODY BY KIND */}
      {question.kind === 'pronunciation' && (
        <div>
          <p className="text-[16px] sm:text-[17px] font-medium text-slate-900 leading-relaxed mb-5">
            Chọn từ có phần gạch chân phát âm khác với ba từ còn lại:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt) => {
              const isSelected = savedAnswer === opt.letter;
              const isOptionCorrect = opt.letter === question.correctAnswer;
              return (
                <button
                  key={opt.letter}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleMcqClick(opt.letter)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 min-h-[54px] cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] ${renderMcqOptionStyles(
                    opt.letter,
                    question.correctAnswer
                  )}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${renderMcqBadgeStyles(
                        opt.letter,
                        question.correctAnswer
                      )}`}
                    >
                      {opt.letter}
                    </span>
                    <span className="text-base font-medium tracking-normal">
                      {opt.parts[0]}
                      <span className="underline decoration-2 underline-offset-4 decoration-[#EA580C] font-bold text-slate-950">
                        {opt.parts[1]}
                      </span>
                      {opt.parts[2]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {showFeedback && (
                      <span className="font-mono text-xs text-slate-600">{opt.ipa}</span>
                    )}
                    {showFeedback && isOptionCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    {showFeedback && isSelected && !isOptionCorrect && (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(question.kind === 'mcq' ||
        question.kind === 'reading' ||
        question.kind === 'cloze') && (
        <div>
          <p className="text-[16px] sm:text-[17px] font-medium text-slate-900 leading-relaxed mb-5">
            {question.prompt.split('_________').map((part, idx, arr) => (
              <span key={idx}>
                {part}
                {idx < arr.length - 1 && (
                  <span className="inline-block min-w-[76px] border-b-2 border-slate-400 mx-1 text-center font-semibold text-[#EA580C]">
                    {showFeedback
                      ? question.options.find((o) => o.letter === question.correctAnswer)?.text
                      : '\u00A0'}
                  </span>
                )}
              </span>
            ))}
          </p>

          <div className="space-y-2.5">
            {question.options.map((opt) => {
              const isSelected = savedAnswer === opt.letter;
              const isOptionCorrect = opt.letter === question.correctAnswer;
              return (
                <button
                  key={opt.letter}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleMcqClick(opt.letter)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 min-h-[50px] cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] ${renderMcqOptionStyles(
                    opt.letter,
                    question.correctAnswer
                  )}`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${renderMcqBadgeStyles(
                        opt.letter,
                        question.correctAnswer
                      )}`}
                    >
                      {opt.letter}
                    </span>
                    <span className="text-[15px] leading-snug pt-0.5">{opt.text}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs font-medium">
                    {showFeedback && isOptionCorrect && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 whitespace-nowrap">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Đáp án đúng</span>
                      </span>
                    )}
                    {showFeedback && isSelected && !isOptionCorrect && (
                      <span className="inline-flex items-center gap-1 text-rose-700 whitespace-nowrap">
                        <XCircle className="w-4 h-4" />
                        <span className="hidden sm:inline">Bạn chọn</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {question.kind === 'arrangement' && (
        <div>
          <p className="text-[15.5px] font-medium text-slate-900 mb-4">
            Sắp xếp các câu sau thành đoạn văn hoặc bức thư có nghĩa:
          </p>
          <div className="bg-[#F8F9FC] border border-slate-200 rounded-xl p-4 mb-5 space-y-2.5">
            {question.sentences.map((s) => (
              <div key={s.label} className="flex items-start gap-2.5 text-[15px] leading-relaxed">
                <span className="font-mono text-sm font-bold text-[#EA580C] shrink-0 mt-0.5 w-5">
                  {s.label}.
                </span>
                <p className="text-slate-800">{s.text}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {question.options.map((opt) => {
              const isSelected = savedAnswer === opt.letter;
              const isOptionCorrect = opt.letter === question.correctAnswer;
              return (
                <button
                  key={opt.letter}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleMcqClick(opt.letter)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 min-h-[50px] cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] ${renderMcqOptionStyles(
                    opt.letter,
                    question.correctAnswer
                  )}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${renderMcqBadgeStyles(
                        opt.letter,
                        question.correctAnswer
                      )}`}
                    >
                      {opt.letter}
                    </span>
                    <span className="font-mono text-sm font-medium">{opt.text}</span>
                  </div>
                  {showFeedback && isOptionCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  {showFeedback && isSelected && !isOptionCorrect && (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {question.kind === 'rewrite' && (
        <div>
          <div className="bg-[#F8F9FC] border border-slate-200 rounded-xl p-4 mb-5">
            <p className="text-xs text-slate-500 mb-1">Câu gốc</p>
            <p className="text-[16px] font-medium text-slate-900 leading-relaxed">
              {question.original}
            </p>
          </div>

          <label
            htmlFor={`rewrite-input-${question.id}`}
            className="block text-sm font-medium text-slate-700 mb-2"
          >
            Viết tiếp câu sau (không đổi nghĩa):
          </label>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 mb-3">
            <span className="text-[15.5px] font-semibold text-[#C2410C] bg-orange-50 border border-orange-200 rounded-xl px-3.5 py-2.5 shrink-0">
              {question.starter}
            </span>
            <input
              id={`rewrite-input-${question.id}`}
              type="text"
              value={isLocked ? savedAnswer ?? '' : textInput}
              disabled={isLocked}
              onChange={(e) => {
                const val = e.target.value;
                setTextInput(val);
                if (hideImmediateFeedback && !reviewMode) {
                  onSubmitAnswer(question.id, val, checkRewriteAnswer(question, val));
                }
              }}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  !isLocked &&
                  !hideImmediateFeedback &&
                  textInput.trim()
                ) {
                  handleRewriteSubmit(question);
                }
              }}
              placeholder="Nhập phần tiếp theo của câu..."
              className={`flex-1 w-full px-3.5 py-2.5 text-[15.5px] rounded-xl border transition-colors focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                !showFeedback
                  ? 'bg-white border-slate-300 text-slate-900'
                  : isCorrect
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : 'bg-rose-50 border-rose-500 text-rose-950'
              }`}
            />
          </div>

          {hideImmediateFeedback && !reviewMode && (
            <p className="text-xs text-slate-500 mt-1.5">
              {textInput.trim()
                ? 'Câu trả lời của bạn đã tự động lưu. Bấm "Nộp bài & Chấm điểm" khi hoàn thành.'
                : 'Nhập đáp án để hệ thống tự động lưu vào bài làm.'}
            </p>
          )}

          {showHint && !showFeedback && !hideImmediateFeedback && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold">Gợi ý:</strong> {question.hint}
              </span>
            </div>
          )}

          {!isLocked && !hideImmediateFeedback && (
            <div className="flex flex-wrap items-center gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => handleRewriteSubmit(question)}
                disabled={!textInput.trim()}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                Kiểm tra đáp án
              </button>
              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Lightbulb className="w-4 h-4 text-amber-600" />
                {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
              </button>
              <button
                type="button"
                onClick={() => handleGiveUpWritten(question)}
                className="px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Eye className="w-4 h-4" />
                Xem đáp án
              </button>
            </div>
          )}
        </div>
      )}

      {question.kind === 'word-order' && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <p className="text-[15.5px] font-medium text-slate-900">
              Sắp xếp các từ/cụm từ sau thành câu hoàn chỉnh:
            </p>
            {!isLocked && (
              <button
                type="button"
                onClick={() => {
                  if (!useTypingMode) {
                    const assembled = selectedTokenIndices
                      .map((idx) => question.tokens[idx])
                      .join(' ')
                      .trim();
                    if (assembled) setTextInput(assembled);
                    setUseTypingMode(true);
                  } else {
                    const reconstructed = reconstructTokenIndices(
                      question.tokens,
                      textInput
                    );
                    if (reconstructed !== null) {
                      setSelectedTokenIndices(reconstructed);
                    }
                    setUseTypingMode(false);
                  }
                }}
                className="text-xs font-semibold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {useTypingMode ? (
                  <>
                    <MousePointerClick className="w-3.5 h-3.5" />
                    Chuyển sang bấm ghép từ
                  </>
                ) : (
                  <>
                    <Keyboard className="w-3.5 h-3.5" />
                    Chuyển sang gõ bàn phím
                  </>
                )}
              </button>
            )}
          </div>

          {!useTypingMode && !isLocked ? (
            <div className="space-y-4">
              <div className="min-h-[68px] p-3.5 rounded-xl bg-[#F8F9FC] border border-slate-300 flex flex-wrap items-center gap-2">
                {selectedTokenIndices.length === 0 ? (
                  <span className="text-sm text-slate-400">
                    Bấm lần lượt vào các cụm từ bên dưới để ghép câu...
                  </span>
                ) : (
                  selectedTokenIndices.map((tokenIdx, pos) => (
                    <button
                      key={`${tokenIdx}-${pos}`}
                      type="button"
                      onClick={() => handleTokenRemove(question, pos)}
                      className="px-3 py-1.5 rounded-lg bg-[#EA580C] text-white text-sm font-medium hover:bg-[#C2410C] transition-colors cursor-pointer"
                      title="Bấm để bỏ từ này"
                    >
                      {question.tokens[tokenIdx]}
                    </button>
                  ))
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {question.tokens.map((token, idx) => {
                  const used = selectedTokenIndices.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={used}
                      onClick={() => handleTokenAdd(question, idx)}
                      className={`px-3 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                        used
                          ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                          : 'bg-white border-slate-300 text-slate-800 hover:border-[#F97316] hover:bg-orange-50'
                      }`}
                    >
                      {token}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-[#F8F9FC] border border-slate-200 text-sm text-slate-700 leading-relaxed">
                {question.tokens.join(' / ')}
              </div>
              <input
                type="text"
                value={isLocked ? savedAnswer ?? '' : textInput}
                disabled={isLocked}
                onChange={(e) => {
                  const val = e.target.value;
                  setTextInput(val);
                  if (hideImmediateFeedback && !reviewMode) {
                    onSubmitAnswer(question.id, val, checkWordOrderAnswer(question, val));
                  }
                }}
                onKeyDown={(e) => {
                  if (
                    e.key === 'Enter' &&
                    !isLocked &&
                    !hideImmediateFeedback &&
                    textInput.trim()
                  ) {
                    handleWordOrderSubmit(question);
                  }
                }}
                placeholder="Gõ lại câu hoàn chỉnh..."
                className={`w-full px-3.5 py-2.5 text-[15.5px] rounded-xl border transition-colors focus:outline-none focus:ring-2 focus:ring-[#EA580C] ${
                  !showFeedback
                    ? 'bg-white border-slate-300 text-slate-900'
                    : isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : 'bg-rose-50 border-rose-500 text-rose-950'
                }`}
              />
            </div>
          )}

          {hideImmediateFeedback && !reviewMode && (
            <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
              <p className="text-xs text-slate-500">
                {(useTypingMode ? textInput.trim() : selectedTokenIndices.length > 0)
                  ? 'Câu sắp xếp đã tự động lưu. Bấm "Nộp bài & Chấm điểm" khi hoàn thành.'
                  : 'Ghép hoặc gõ câu hoàn chỉnh để tự động lưu vào bài làm.'}
              </p>
              {!useTypingMode && selectedTokenIndices.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleTokenClear(question)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                  Xóa hết
                </button>
              )}
            </div>
          )}

          {showHint && !showFeedback && !hideImmediateFeedback && (
            <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold">Gợi ý:</strong> {question.hint}
              </span>
            </div>
          )}

          {!isLocked && !hideImmediateFeedback && (
            <div className="flex flex-wrap items-center gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => handleWordOrderSubmit(question)}
                disabled={
                  useTypingMode ? !textInput.trim() : selectedTokenIndices.length === 0
                }
                className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                Kiểm tra đáp án
              </button>
              {!useTypingMode && selectedTokenIndices.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleTokenClear(question)}
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4 text-slate-500" />
                  Xóa hết
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Lightbulb className="w-4 h-4 text-amber-600" />
                {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
              </button>
              <button
                type="button"
                onClick={() => handleGiveUpWritten(question)}
                className="px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Eye className="w-4 h-4" />
                Xem đáp án
              </button>
            </div>
          )}
        </div>
      )}

      {/* CORRECT ANSWER QUICK BAR */}
      {isCorrect && !shouldDisplayExplanation && (
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 animate-explain">
          <div className="flex items-center gap-2 text-sm text-emerald-800 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Bạn trả lời chính xác!</span>
          </div>
          <button
            type="button"
            onClick={() => setManualShowExplain(true)}
            className="text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            Xem giải thích chi tiết
          </button>
        </div>
      )}

      {/* STRUCTURED VIETNAMESE EXPLANATION PANEL — AUTO-SHOWN IMMEDIATELY ON WRONG ANSWER */}
      {shouldDisplayExplanation && (
        <div
          role="region"
          aria-label="Giải thích chi tiết"
          className={`mt-6 rounded-xl border p-4 sm:p-5 animate-explain ${
            isWrong
              ? 'bg-rose-50/70 border-rose-200'
              : 'bg-[#F8F9FC] border-slate-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200/80">
            <div className="flex items-center gap-2">
              {isWrong ? (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              )}
              <h4
                className={`text-sm font-bold ${
                  isWrong ? 'text-rose-900' : 'text-slate-900'
                }`}
              >
                {isWrong ? 'Giải thích lỗi sai' : 'Giải thích chi tiết'}
              </h4>
              <span className="text-xs text-slate-500">· {question.topic}</span>
            </div>

            {!reviewMode && onRetryQuestion && (
              <button
                type="button"
                onClick={() => onRetryQuestion(question.id)}
                className="text-xs font-semibold text-slate-700 hover:text-[#EA580C] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-orange-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Làm lại câu này
              </button>
            )}
          </div>

          <div className="mb-3 text-sm">
            <span className="font-semibold text-slate-700">Đáp án đúng: </span>
            <span className="font-semibold text-emerald-800">
              {getDisplayCorrectAnswer(question)}
            </span>
          </div>

          {'evidence' in question && question.evidence && (
            <div className="mb-3 p-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-700">
              <span className="font-semibold text-slate-900">Dẫn chứng trong bài: </span>
              <span className="italic">{question.evidence}</span>
            </div>
          )}

          <p className="text-[14.5px] leading-relaxed text-slate-800">
            {question.explanation}
          </p>

          {question.tip && (
            <div className="mt-3 pt-3 border-t border-slate-200/70 flex items-start gap-2 text-sm text-amber-900">
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                <strong className="font-semibold">Mẹo ghi nhớ: </strong>
                {question.tip}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
