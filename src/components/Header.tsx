import React from 'react';
import { Volume2, VolumeX, Mic, Sparkles, RefreshCw, Trophy, Flame } from 'lucide-react';
import { HostPersonality } from '../types/trivia';

interface HeaderProps {
  personality: HostPersonality;
  score: number;
  streak: number;
  gameStatus: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenLiveVoice: () => void;
  onChangePersonality: () => void;
  onNewGame: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  personality,
  score,
  streak,
  gameStatus,
  soundEnabled,
  onToggleSound,
  onOpenLiveVoice,
  onChangePersonality,
  onNewGame,
}) => {
  return (
    <header className="w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        {/* Logo / Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-amber-500/20 ring-1 ring-white/20">
            <Sparkles className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-white font-['Outfit']">
                Trivia<span className="text-amber-400">Pulse</span> AI
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Live Game Show
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Hosted by <span className="font-semibold text-slate-200">{personality.name}</span>
            </p>
          </div>
        </div>

        {/* Live Score & Streak Bar (When playing or revealed) */}
        {(gameStatus === 'playing' || gameStatus === 'revealed' || gameStatus === 'gameover') && (
          <div className="flex items-center gap-4 bg-slate-950/60 border border-slate-800/80 rounded-xl px-3.5 py-1.5 shadow-inner">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-slate-400 font-medium">Score:</span>
              <span className="font-mono text-base font-bold text-amber-300">{score}</span>
            </div>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center gap-1.5">
              <Flame className={`w-4 h-4 ${streak > 1 ? 'text-rose-500 animate-bounce' : 'text-slate-500'}`} />
              <span className="text-xs text-slate-400 font-medium">Streak:</span>
              <span className={`font-mono text-base font-bold ${streak > 1 ? 'text-rose-400' : 'text-slate-300'}`}>
                {streak}x
              </span>
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Live Voice Banter Button (Gemini Live) */}
          <button
            onClick={onOpenLiveVoice}
            className="group relative flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition-all shadow-sm hover:shadow-emerald-500/20 active:scale-95"
            title="Talk to your AI host in real-time via Gemini Live"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Mic className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
            <span className="hidden md:inline">Voice Booth</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            className={`p-2 rounded-lg border transition-all ${
              soundEnabled
                ? 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-750'
                : 'bg-slate-900/60 text-slate-500 border-slate-800 hover:text-slate-400'
            }`}
            title={soundEnabled ? 'Mute Sound FX' : 'Enable Sound FX'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Switch Personality Button */}
          {gameStatus !== 'setup' && (
            <button
              onClick={onChangePersonality}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium transition-all"
              title="Change Host Persona"
            >
              Hosts
            </button>
          )}

          {/* Restart / Setup */}
          {gameStatus !== 'setup' && (
            <button
              onClick={onNewGame}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
              title="New Game"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
