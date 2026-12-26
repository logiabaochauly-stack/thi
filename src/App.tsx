import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppView, MockExamRecord, ProgressMap, SectionId } from './types/exam';
import { SECTION_BY_ID } from './data/examData';
import {
  loadMockHistory,
  loadProgress,
  saveMockHistory,
  saveProgress,
} from './utils/answerCheck';
import { TopBar } from './components/TopBar';
import { OverviewView } from './components/OverviewView';
import { PracticeView } from './components/PracticeView';
import { MistakesView } from './components/MistakesView';
import { MockExamView } from './components/MockExamView';
import { HoaiNamGateModal } from './components/HoaiNamGateModal';

type PendingEntry =
  | { view: 'practice'; sectionId: SectionId }
  | { view: 'mock-exam' }
  | null;

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [activeSectionId, setActiveSectionId] = useState<SectionId>('pronunciation');
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [mockHistory, setMockHistory] = useState<MockExamRecord[]>(() =>
    loadMockHistory()
  );

  // Troll verification gate: must confirm "Hoài Nam đẹp trai" before entering any exam/practice
  const [isGateUnlocked, setIsGateUnlocked] = useState(false);
  const [pendingEntry, setPendingEntry] = useState<PendingEntry>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveMockHistory(mockHistory);
  }, [mockHistory]);

  const handleSubmitAnswer = useCallback(
    (questionId: string, answer: string, isCorrect: boolean) => {
      setProgress((prev) => {
        const existing = prev[questionId];
        return {
          ...prev,
          [questionId]: {
            questionId,
            userAnswer: answer,
            isCorrect,
            attemptsCount: (existing?.attemptsCount ?? 0) + 1,
            wrongCount: (existing?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
            lastUpdated: Date.now(),
          },
        };
      });
    },
    []
  );

  const handleSaveMockRecord = useCallback((record: MockExamRecord) => {
    setMockHistory((prev) => [record, ...prev]);
  }, []);

  const handleClearMockHistory = useCallback(() => {
    setMockHistory([]);
  }, []);

  const handleRetryQuestion = useCallback((questionId: string) => {
    setProgress((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  }, []);

  const handleResetSection = useCallback((sectionId: SectionId) => {
    const section = SECTION_BY_ID[sectionId];
    if (!section) return;
    setProgress((prev) => {
      const next = { ...prev };
      for (const q of section.questions) {
        delete next[q.id];
      }
      return next;
    });
  }, []);

  const handleResetAllProgress = useCallback(() => {
    setProgress({});
  }, []);

  const requestEnterPractice = useCallback(
    (sectionId: SectionId) => {
      if (!isGateUnlocked) {
        setPendingEntry({ view: 'practice', sectionId });
        return;
      }
      setActiveSectionId(sectionId);
      setActiveView('practice');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isGateUnlocked]
  );

  const requestEnterView = useCallback(
    (view: AppView) => {
      if ((view === 'practice' || view === 'mock-exam') && !isGateUnlocked) {
        setPendingEntry(
          view === 'practice'
            ? { view: 'practice', sectionId: activeSectionId }
            : { view: 'mock-exam' }
        );
        return;
      }
      setActiveView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isGateUnlocked, activeSectionId]
  );

  const handleGateApproved = useCallback(() => {
    setIsGateUnlocked(true);
    if (pendingEntry?.view === 'practice') {
      setActiveSectionId(pendingEntry.sectionId);
      setActiveView('practice');
    } else if (pendingEntry?.view === 'mock-exam') {
      setActiveView('mock-exam');
    }
    setPendingEntry(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pendingEntry]);

  const handleGateCancel = useCallback(() => {
    setPendingEntry(null);
  }, []);

  const hasProgress = Object.keys(progress).length > 0;
  const wrongCount = useMemo(
    () => Object.values(progress).filter((a) => !a.isCorrect).length,
    [progress]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6FA] text-slate-900">
      <TopBar
        activeView={activeView}
        onNavigate={requestEnterView}
        onPrimaryAction={() => requestEnterPractice(activeSectionId)}
        hasProgress={hasProgress}
        wrongCount={wrongCount}
      />

      <main className="flex-1">
        {activeView === 'overview' && (
          <OverviewView
            progress={progress}
            mockHistory={mockHistory}
            onSelectSection={requestEnterPractice}
            onOpenMistakes={() => requestEnterView('mistakes')}
            onOpenMockExam={() => requestEnterView('mock-exam')}
            onResetAllProgress={handleResetAllProgress}
          />
        )}

        {activeView === 'practice' && (
          <PracticeView
            sectionId={activeSectionId}
            progress={progress}
            onChangeSection={(id) => {
              setActiveSectionId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSubmitAnswer={handleSubmitAnswer}
            onRetryQuestion={handleRetryQuestion}
            onResetSection={handleResetSection}
          />
        )}

        {activeView === 'mistakes' && (
          <MistakesView
            progress={progress}
            onSubmitAnswer={handleSubmitAnswer}
            onRetryQuestion={handleRetryQuestion}
            onGoToPractice={requestEnterPractice}
          />
        )}

        {activeView === 'mock-exam' && (
          <MockExamView
            history={mockHistory}
            onRecordProgress={handleSubmitAnswer}
            onSaveMockRecord={handleSaveMockRecord}
            onClearHistory={handleClearMockHistory}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>YouPass Anh 11 · Đề cương Cuối kỳ I (2026–2027)</span>
          <div className="flex items-center gap-4">
            <span>Tiến độ và lịch sử điểm lưu tự động trên trình duyệt</span>
            {isGateUnlocked && (
              <button
                type="button"
                onClick={() => {
                  setIsGateUnlocked(false);
                  setActiveView('overview');
                  setPendingEntry({ view: 'practice', sectionId: activeSectionId });
                }}
                className="text-slate-500 hover:text-[#EA580C] underline cursor-pointer"
              >
                Hỏi lại câu xác minh
              </button>
            )}
          </div>
        </div>
      </footer>

      <HoaiNamGateModal
        isOpen={pendingEntry !== null}
        onApproved={handleGateApproved}
        onCancel={handleGateCancel}
      />
    </div>
  );
}
