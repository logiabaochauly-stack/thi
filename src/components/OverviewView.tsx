import { useState } from 'react';
import { ArrowRight, RotateCcw, BookOpen, AlertCircle, Clock } from 'lucide-react';
import { EXAM_SECTIONS, TOTAL_QUESTIONS_COUNT } from '../data/examData';
import { MockExamRecord, ProgressMap, SectionId } from '../types/exam';

interface OverviewViewProps {
  progress: ProgressMap;
  mockHistory: MockExamRecord[];
  onSelectSection: (sectionId: SectionId) => void;
  onOpenMistakes: () => void;
  onOpenMockExam: () => void;
  onResetAllProgress: () => void;
}

type CategoryFilter = 'all' | 'language' | 'vocab' | 'reading' | 'writing';

export function OverviewView({
  progress,
  mockHistory,
  onSelectSection,
  onOpenMistakes,
  onOpenMockExam,
  onResetAllProgress,
}: OverviewViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const attempts = Object.values(progress);
  const answeredCount = attempts.length;
  const correctCount = attempts.filter((a) => a.isCorrect).length;
  const currentWrongCount = attempts.filter((a) => !a.isCorrect).length;
  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const overallPercent = Math.round((answeredCount / TOTAL_QUESTIONS_COUNT) * 100);
  const bestMockScore =
    mockHistory.length > 0
      ? Math.max(...mockHistory.map((m) => m.score10))
      : null;

  const filterTabs: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: 'Tất cả (13)' },
    { id: 'language', label: 'Phát âm & Ngữ pháp' },
    { id: 'vocab', label: 'Từ vựng' },
    { id: 'reading', label: 'Đọc hiểu & Đục lỗ' },
    { id: 'writing', label: 'Tự luận Viết' },
  ];

  const visibleSections = EXAM_SECTIONS.filter((section) => {
    if (categoryFilter === 'all') return true;
    if (categoryFilter === 'language') {
      return ['pronunciation', 'tenses', 'gerund-infinitive', 'arrangement'].includes(
        section.id
      );
    }
    if (categoryFilter === 'vocab') return section.id === 'vocabulary';
    if (categoryFilter === 'reading') {
      return section.groupCode === 'D' || section.groupCode === 'E';
    }
    return ['rewrite-general', 'rewrite-participle', 'word-order'].includes(section.id);
  });

  // Group filtered sections cleanly by A..F
  const groups = ['A', 'B', 'C', 'D', 'E', 'F']
    .map((groupCode) => {
      const items = visibleSections.filter((s) => s.groupCode === groupCode);
      return {
        code: groupCode,
        title: items[0]?.groupTitle ?? groupCode,
        sections: items,
      };
    })
    .filter((g) => g.sections.length > 0);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* YouPass-style Study Plan & Overview Hero Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#EA580C] mb-2">
              Đề cương Cuối kỳ I · Tiếng Anh 11 (2026–2027) · {TOTAL_QUESTIONS_COUNT} câu hỏi
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
              Phòng luyện đề Tiếng Anh 11 chuẩn thi máy
            </h1>
            <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
              Luyện đủ 6 chuyên đề từ Phát âm, Ngữ pháp, Từ vựng, Đọc hiểu chia đôi màn hình đến 3 phần Tự luận Viết. Chọn sai hiện giải thích tiếng Việt ngay lập tức và lưu tự động vào sổ lỗi sai.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onSelectSection('pronunciation')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#EA580C] rounded-xl hover:bg-[#C2410C] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              Bắt đầu luyện đề
            </button>
            <button
              type="button"
              onClick={onOpenMockExam}
              className="px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl hover:border-orange-300 hover:bg-orange-50/50 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Clock className="w-4 h-4 text-[#EA580C]" />
              Thi thử 45p full đề
            </button>
          </div>
        </div>

        {/* 4-column Practice Plan Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-7 pt-6 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-500 mb-1">Tiến độ hoàn thành</p>
            <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
              {answeredCount}
              <span className="text-sm font-normal text-slate-400">
                {' '}
                / {TOTAL_QUESTIONS_COUNT} ({overallPercent}%)
              </span>
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 mb-1">Độ chính xác luyện tập</p>
            <p className="font-mono tabular-nums text-2xl font-bold text-emerald-700">
              {accuracy}%
              <span className="text-xs font-normal text-slate-400">
                {' '}
                ({correctCount} đúng)
              </span>
            </p>
          </div>

          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-slate-500 mb-1">Điểm thi thử 45p cao nhất</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-[#EA580C]">
                {bestMockScore !== null ? `${bestMockScore.toFixed(2)}/10` : 'Chưa thi'}
              </p>
            </div>
            {mockHistory.length > 0 && (
              <button
                type="button"
                onClick={onOpenMockExam}
                className="mt-1 text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer whitespace-nowrap"
              >
                {mockHistory.length} lần
              </button>
            )}
          </div>

          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-slate-500 mb-1">Câu sai cần ôn lại</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-rose-700">
                {currentWrongCount}
              </p>
            </div>
            {currentWrongCount > 0 && (
              <button
                type="button"
                onClick={onOpenMistakes}
                className="mt-1 text-xs font-semibold text-rose-700 hover:text-rose-800 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                Ôn ngay
              </button>
            )}
          </div>
        </div>
      </section>

      {/* YouPass-style Filterable Test Library */}
      <section className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
              Thư viện chuyên đề luyện tập
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Lọc theo kỹ năng hoặc chọn trực tiếp từng phần để luyện theo kiểu thi máy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Interactive Skill Filter Bar */}
            <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto max-w-full">
              {filterTabs.map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#EA580C] text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {answeredCount > 0 && (
              <div className="flex items-center gap-2">
                {confirmReset ? (
                  <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5 text-xs">
                    <span className="text-rose-900 font-medium">Xóa toàn bộ tiến độ?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAllProgress();
                        setConfirmReset(false);
                      }}
                      className="font-semibold text-rose-700 hover:underline cursor-pointer"
                    >
                      Xác nhận
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="font-medium text-slate-600 hover:underline cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="text-xs font-medium text-slate-500 hover:text-rose-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Đặt lại tiến độ
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {groups.map((group) => (
            <div key={group.code} className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 tracking-tight border-b border-slate-200 pb-2">
                {group.title}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {group.sections.map((section) => {
                  const total = section.questions.length;
                  const done = section.questions.filter((q) => progress[q.id]).length;
                  const right = section.questions.filter(
                    (q) => progress[q.id]?.isCorrect
                  ).length;
                  const wrong = done - right;
                  const pct = Math.round((done / total) * 100);

                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => onSelectSection(section.id)}
                      className="group text-left bg-white border border-slate-200 hover:border-[#F97316] rounded-2xl p-5 transition-colors flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                          <span className="font-bold text-[#EA580C]">{section.code}</span>
                          <span className="font-mono tabular-nums">{total} câu</span>
                        </div>
                        <h4 className="text-base font-bold text-slate-900 group-hover:text-[#EA580C] transition-colors">
                          {section.vietnameseTitle}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">{section.title}</p>
                      </div>

                      <div className="space-y-2.5">
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#EA580C] rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2 text-slate-500 font-mono tabular-nums">
                            <span>
                              {done}/{total}
                            </span>
                            {done > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-emerald-700 font-medium">
                                  Đúng {right}
                                </span>
                                {wrong > 0 && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-rose-700 font-medium">
                                      Sai {wrong}
                                    </span>
                                  </>
                                )}
                              </>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#EA580C] group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                            {done === 0
                              ? 'Luyện ngay'
                              : done < total
                                ? 'Làm tiếp'
                                : 'Xem lại'}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
