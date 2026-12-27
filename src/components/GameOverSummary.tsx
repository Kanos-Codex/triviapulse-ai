import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Trophy,
  Award,
  Sparkles,
  Flame,
  CheckCircle,
  XCircle,
  RotateCcw,
  Volume2,
  Users,
  Search,
} from 'lucide-react';
import { HostPersonality, AnswerHistory } from '../types/trivia';

interface GameOverSummaryProps {
  personality: HostPersonality;
  score: number;
  maxStreak: number;
  history: AnswerHistory[];
  hostDebrief: string;
  isSpeaking: boolean;
  onReplayDebrief: () => void;
  onPlayAgain: () => void;
  onChangeHost: () => void;
}

export const GameOverSummary: React.FC<GameOverSummaryProps> = ({
  personality,
  score,
  maxStreak,
  history,
  hostDebrief,
  isSpeaking,
  onReplayDebrief,
  onPlayAgain,
  onChangeHost,
}) => {
  const total = history.length;
  const correctCount = history.filter((h) => h.isCorrect).length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  useEffect(() => {
    // Fire confetti for good scores
    if (accuracy >= 60) {
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#ec4899', '#6366f1', '#10b981'],
        });
      } catch (e) {
        // ignore
      }
    }
  }, [accuracy]);

  // Determine grade badge
  const getGrade = () => {
    if (accuracy === 100) return { label: 'Trivia Grandmaster', color: 'text-amber-400 bg-amber-500/20 border-amber-500/40' };
    if (accuracy >= 80) return { label: 'Honor Roll Genius', color: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/40' };
    if (accuracy >= 50) return { label: 'Valiant Contender', color: 'text-indigo-400 bg-indigo-500/20 border-indigo-500/40' };
    return { label: 'Rookie in Training', color: 'text-rose-400 bg-rose-500/20 border-rose-500/40' };
  };

  const grade = getGrade();

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Hero Victory / Debrief Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden text-center backdrop-blur-md">
        <div
          className={`absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full opacity-25 blur-3xl pointer-events-none bg-gradient-to-tr ${personality.avatarBg}`}
        />

        <div className="relative z-10 space-y-4 max-w-2xl mx-auto">
          {/* Trophy Header */}
          <div className="inline-flex p-3 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400 shadow-lg shadow-amber-500/20">
            <Trophy className="w-10 h-10 animate-bounce" />
          </div>

          <div>
            <span className={`inline-block text-xs uppercase font-bold tracking-wider px-3 py-1 rounded-full border mb-2 ${grade.color}`}>
              {grade.label}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white font-['Outfit'] tracking-tight">
              Showdown Concluded!
            </h2>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-3 bg-slate-950/80 border border-slate-800 rounded-xl p-4 shadow-inner">
            <div>
              <p className="text-xs text-slate-400 font-medium">Final Score</p>
              <p className="text-2xl sm:text-3xl font-black text-amber-400 font-mono mt-0.5">{score}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Accuracy</p>
              <p className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono mt-0.5">
                {accuracy}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Max Streak</p>
              <p className="text-2xl sm:text-3xl font-black text-rose-400 font-mono mt-0.5">
                {maxStreak}x
              </p>
            </div>
          </div>

          {/* Host Personalized Voice Evaluation */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 text-left relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {personality.name}'s Official Debrief
              </span>
              <button
                onClick={onReplayDebrief}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-all"
                title="Hear host spoken evaluation via gemini-3.8-flash-tts"
              >
                <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'text-amber-400 animate-spin' : 'text-slate-400'}`} />
                <span>{isSpeaking ? 'Playing...' : 'Hear Host'}</span>
              </button>
            </div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-['Outfit'] italic">
              "{hostDebrief || personality.sampleQuotes.gameoverGood[0]}"
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              onClick={onPlayAgain}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 active:scale-95 transition-all font-['Outfit']"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Another Round</span>
            </button>
            <button
              onClick={onChangeHost}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 transition-all font-['Outfit']"
            >
              <Users className="w-4 h-4 text-amber-400" />
              <span>Switch AI Host</span>
            </button>
          </div>
        </div>
      </div>

      {/* Round-by-Round Breakdown */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white font-['Outfit'] flex items-center gap-2">
          <span>Question Review & Citations</span>
          <span className="text-xs text-slate-400 font-normal">({correctCount} / {total} Correct)</span>
        </h3>

        <div className="space-y-3">
          {history.map((item, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border transition-all ${
                item.isCorrect
                  ? 'bg-slate-950/60 border-emerald-500/30'
                  : 'bg-slate-950/60 border-rose-500/30'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-500">#{idx + 1}</span>
                    <p className="text-sm font-semibold text-white font-['Outfit']">
                      {item.question.question}
                    </p>
                  </div>
                  <div className="text-xs text-slate-300 space-y-0.5 pt-1">
                    <p>
                      Your Choice:{' '}
                      <span className={item.isCorrect ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                        {item.question.options[item.selectedOption]}
                      </span>
                    </p>
                    {!item.isCorrect && (
                      <p>
                        Correct Answer:{' '}
                        <span className="text-emerald-400 font-bold">
                          {item.question.options[item.question.correctIndex]}
                        </span>
                      </p>
                    )}
                    <p className="text-slate-400 italic pt-1">{item.question.explanation}</p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center">
                  {item.isCorrect ? (
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-400" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
