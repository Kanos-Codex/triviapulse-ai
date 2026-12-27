import React from 'react';
import {
  Clock,
  Sparkles,
  ExternalLink,
  Search,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ShieldCheck,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { TriviaQuestion, LifelineState } from '../types/trivia';

interface TriviaBoardProps {
  question: TriviaQuestion;
  questionIndex: number;
  totalQuestions: number;
  selectedOption: number | null;
  isRevealed: boolean;
  timeRemaining: number;
  totalTime: number;
  streak: number;
  eliminatedOptions: number[];
  lifelines: LifelineState;
  onSelectOption: (index: number) => void;
  onUse5050: () => void;
  onOpenFactVerify: () => void;
  onNextQuestion: () => void;
}

export const TriviaBoard: React.FC<TriviaBoardProps> = ({
  question,
  questionIndex,
  totalQuestions,
  selectedOption,
  isRevealed,
  timeRemaining,
  totalTime,
  streak,
  eliminatedOptions,
  lifelines,
  onSelectOption,
  onUse5050,
  onOpenFactVerify,
  onNextQuestion,
}) => {
  const letters = ['A', 'B', 'C', 'D'];
  const timerPercentage = Math.max(0, Math.min(100, (timeRemaining / totalTime) * 100));

  // Determine timer bar color
  const getTimerColor = () => {
    if (timerPercentage > 50) return 'from-emerald-500 to-teal-400';
    if (timerPercentage > 20) return 'from-amber-500 to-orange-400';
    return 'from-rose-500 to-red-600 animate-pulse';
  };

  return (
    <div className="w-full bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-2xl relative backdrop-blur-md">
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        {/* Question Counter & Category */}
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold text-xs">
            Round {questionIndex + 1} of {totalQuestions}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 font-medium text-xs">
            {question.category}
          </span>
          {question.groundingSources && question.groundingSources.length > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[11px] font-semibold">
              <Search className="w-3 h-3" />
              Search Grounded
            </span>
          )}
        </div>

        {/* Timer Bar & Countdown */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 font-mono text-sm font-bold">
            <Clock className={`w-4 h-4 ${timeRemaining <= 5 ? 'text-rose-500 animate-spin' : 'text-amber-400'}`} />
            <span className={timeRemaining <= 5 ? 'text-rose-400' : 'text-slate-200'}>
              {timeRemaining}s
            </span>
          </div>

          {/* 50/50 Lifeline Button */}
          <button
            onClick={onUse5050}
            disabled={lifelines.fiftyFiftyUsed || isRevealed}
            className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-all ${
              lifelines.fiftyFiftyUsed
                ? 'opacity-40 cursor-not-allowed bg-slate-950 text-slate-600 border-slate-800'
                : 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border-indigo-500/40 active:scale-95'
            }`}
            title="Eliminate two incorrect choices"
          >
            50/50 Lifeline
          </button>
        </div>
      </div>

      {/* Timer Progress Bar */}
      <div className="w-full bg-slate-950 rounded-full h-2 mb-6 overflow-hidden border border-slate-800/80">
        <div
          className={`h-full bg-gradient-to-r transition-all duration-300 ease-linear rounded-full ${getTimerColor()}`}
          style={{ width: `${timerPercentage}%` }}
        />
      </div>

      {/* Main Question Display */}
      <div className="mb-6">
        <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug font-['Outfit']">
          {question.question}
        </h3>
      </div>

      {/* 4 Multiple Choice Option Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-6">
        {question.options.map((opt, idx) => {
          const isEliminated = eliminatedOptions.includes(idx);
          const isSelected = selectedOption === idx;
          const isCorrect = idx === question.correctIndex;

          let btnStyle = 'bg-slate-950/70 border-slate-800 hover:border-slate-700 text-slate-200 hover:bg-slate-850';
          let badgeStyle = 'bg-slate-800 text-slate-400 border-slate-700';

          if (isRevealed) {
            if (isCorrect) {
              btnStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 ring-2 ring-emerald-500/30';
              badgeStyle = 'bg-emerald-500 text-black border-emerald-400 font-black';
            } else if (isSelected) {
              btnStyle = 'bg-rose-950/60 border-rose-500 text-rose-200 ring-2 ring-rose-500/30';
              badgeStyle = 'bg-rose-500 text-white border-rose-400 font-black';
            } else {
              btnStyle = 'opacity-40 bg-slate-950/40 border-slate-850 text-slate-500';
            }
          } else if (isSelected) {
            btnStyle = 'bg-amber-950/60 border-amber-500 text-amber-200 ring-2 ring-amber-500/40';
            badgeStyle = 'bg-amber-500 text-black border-amber-400 font-bold';
          } else if (isEliminated) {
            btnStyle = 'opacity-25 cursor-not-allowed bg-slate-950/30 border-slate-900 text-slate-600 line-through';
          }

          return (
            <button
              key={idx}
              onClick={() => onSelectOption(idx)}
              disabled={isRevealed || isEliminated}
              className={`group flex items-center justify-between p-4 rounded-xl border-2 transition-all duration-200 text-left relative overflow-hidden active:scale-[0.99] ${btnStyle}`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center font-bold text-sm border shadow-sm transition-all ${badgeStyle}`}
                >
                  {letters[idx]}
                </span>
                <span className="text-base sm:text-lg font-medium leading-tight font-['Outfit'] break-words">
                  {opt}
                </span>
              </div>

              {/* Reveal Icons */}
              {isRevealed && isCorrect && (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 ml-2 animate-bounce" />
              )}
              {isRevealed && isSelected && !isCorrect && (
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 ml-2" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation & Fact Verification Bar (Once revealed) */}
      {isRevealed && (
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 sm:p-5 mb-5 shadow-inner">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-bold tracking-wider text-amber-400">
                  Host's Factual Breakdown
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed font-['Outfit']">
                {question.explanation}
              </p>
              {question.funFact && (
                <p className="text-xs text-slate-400 italic pt-1">
                  💡 <span className="font-semibold text-slate-300">Did you know?</span> {question.funFact}
                </p>
              )}
            </div>

            {/* Google Search Fact Check Button */}
            <button
              onClick={onOpenFactVerify}
              className="shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-semibold transition-all active:scale-95 shadow-sm"
              title="Verify trivia facts using Google Search Grounding"
            >
              <Search className="w-3.5 h-3.5 text-blue-400" />
              <span>Verify Fact</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Action Footer */}
      {isRevealed && (
        <div className="flex items-center justify-end">
          <button
            onClick={onNextQuestion}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-slate-950 font-bold text-base shadow-lg shadow-amber-500/20 active:scale-95 transition-all font-['Outfit']"
          >
            <span>{questionIndex + 1 < totalQuestions ? 'Next Round' : 'See Final Results'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
