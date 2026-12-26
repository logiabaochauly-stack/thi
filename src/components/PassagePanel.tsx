import { Fragment, useState } from 'react';
import { ExamPassage } from '../types/exam';

interface PassagePanelProps {
  passage: ExamPassage;
  activeBlankNumber?: number;
  filledBlanks?: Record<number, { word: string; isCorrect: boolean }>;
  splitScrollable?: boolean;
}

export function PassagePanel({
  passage,
  activeBlankNumber,
  filledBlanks,
  splitScrollable = false,
}: PassagePanelProps) {
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');

  const textSizeClass =
    fontSize === 'sm'
      ? 'text-[14.5px] leading-[1.72]'
      : fontSize === 'lg'
        ? 'text-[17.5px] leading-[1.85]'
        : 'text-[15.5px] leading-[1.8]';

  const renderParagraphWithBlanks = (paragraph: string) => {
    const parts = paragraph.split(/(\(\d+\)\s*_+)/g);
    return parts.map((segment, index) => {
      const match = segment.match(/^\((\d+)\)\s*_+$/);
      if (!match) {
        return <Fragment key={index}>{segment}</Fragment>;
      }
      const blankNum = Number(match[1]);
      const isActive = activeBlankNumber === blankNum;
      const filled = filledBlanks?.[blankNum];

      if (filled) {
        return (
          <span
            key={index}
            className={`inline-block mx-0.5 px-2 py-0.5 rounded-md font-sans text-sm font-semibold align-baseline border ${
              filled.isCorrect
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-rose-50 text-rose-800 border-rose-300'
            } ${isActive ? 'ring-2 ring-[#EA580C] ring-offset-1' : ''}`}
          >
            ({blankNum}) {filled.word}
          </span>
        );
      }

      return (
        <span
          key={index}
          className={`inline-block mx-0.5 px-2 py-0.5 rounded-md font-sans text-sm font-semibold align-baseline border transition-colors ${
            isActive
              ? 'bg-[#EA580C] text-white border-[#EA580C]'
              : 'bg-orange-50/70 text-slate-800 border-orange-200'
          }`}
        >
          ({blankNum}) _____
        </span>
      );
    });
  };

  return (
    <article
      className={`bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 ${
        splitScrollable
          ? 'lg:sticky lg:top-20 lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto'
          : ''
      }`}
    >
      <div className="mb-4 pb-3 border-b border-slate-100 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#EA580C] mb-1">{passage.subtitle}</p>
          <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-900">
            {passage.title}
          </h3>
        </div>

        {/* YouPass-style reading font-size toggle */}
        <div
          className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg shrink-0"
          aria-label="Cỡ chữ bài đọc"
        >
          {(['sm', 'md', 'lg'] as const).map((size, idx) => (
            <button
              key={size}
              type="button"
              onClick={() => setFontSize(size)}
              className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                fontSize === size
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {idx === 0 ? 'A-' : idx === 1 ? 'A' : 'A+'}
            </button>
          ))}
        </div>
      </div>

      <div className={`space-y-4 font-serif text-slate-800 ${textSizeClass}`}>
        {passage.paragraphs.map((paragraph, idx) => (
          <p key={idx}>{renderParagraphWithBlanks(paragraph)}</p>
        ))}
      </div>
    </article>
  );
}
