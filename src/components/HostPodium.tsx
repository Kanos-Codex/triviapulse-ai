import React from 'react';
import {
  Volume2,
  Mic,
  Sparkles,
  Zap,
  Crown,
  Cpu,
  Coffee,
  Award,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';
import { HostPersonality, HostExpression } from '../types/trivia';

interface HostPodiumProps {
  personality: HostPersonality;
  speechText: string;
  isSpeaking: boolean;
  audioAmplitude: number; // 0 to 1
  expression: HostExpression;
  onReplayVoice: () => void;
  onAskHint: () => void;
  onOpenLiveVoice: () => void;
  isHintDisabled?: boolean;
}

export const HostPodium: React.FC<HostPodiumProps> = ({
  personality,
  speechText,
  isSpeaking,
  audioAmplitude,
  expression,
  onReplayVoice,
  onAskHint,
  onOpenLiveVoice,
  isHintDisabled = false,
}) => {
  // Render personality icon
  const renderAvatarIcon = () => {
    const iconProps = { className: 'w-10 h-10 text-white drop-shadow' };
    switch (personality.avatarIcon) {
      case 'Zap':
        return <Zap {...iconProps} />;
      case 'Crown':
        return <Crown {...iconProps} />;
      case 'Cpu':
        return <Cpu {...iconProps} />;
      case 'Coffee':
        return <Coffee {...iconProps} />;
      case 'Award':
        return <Award {...iconProps} />;
      default:
        return <Sparkles {...iconProps} />;
    }
  };

  // Expression visual indicator
  const getExpressionBadge = () => {
    switch (expression) {
      case 'celebrating':
        return { text: '🎉 Jubilant', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
      case 'shocked':
        return { text: '😱 Stunned', color: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
      case 'smug':
        return { text: '😏 Smug', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' };
      case 'facepalm':
        return { text: '🤦 Disappointed', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
      case 'thinking':
        return { text: '🤔 Pondering', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' };
      case 'speaking':
        return { text: '🎙️ Speaking', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
      default:
        return { text: '✨ Ready', color: 'bg-slate-700/40 text-slate-300 border-slate-600/40' };
    }
  };

  const badge = getExpressionBadge();

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-2xl relative overflow-hidden backdrop-blur-sm">
      {/* Background ambient spotlight with host's theme gradient */}
      <div
        className={`absolute -top-24 -left-24 w-72 h-72 rounded-full opacity-20 blur-3xl pointer-events-none bg-gradient-to-tr ${personality.avatarBg}`}
      />

      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 relative z-10">
        {/* Host Avatar & Podium Stage */}
        <div className="flex items-center gap-4 self-center md:self-auto shrink-0">
          <div className="relative group">
            {/* Animated Pulsing Ring when Speaking */}
            <div
              className={`absolute -inset-1.5 rounded-2xl bg-gradient-to-tr ${personality.avatarBg} opacity-50 blur-sm transition-all duration-300 ${
                isSpeaking ? 'scale-110 opacity-90 animate-pulse' : 'scale-100 opacity-30'
              }`}
            />

            {/* Avatar Frame */}
            <div
              className={`relative w-20 h-20 rounded-2xl bg-gradient-to-tr ${personality.avatarBg} flex flex-col items-center justify-center shadow-xl border-2 border-white/20 overflow-hidden`}
            >
              {renderAvatarIcon()}

              {/* Dynamic waveform bars on avatar bottom */}
              <div className="absolute bottom-1.5 inset-x-2 flex items-end justify-center gap-0.5 h-4">
                {[0.4, 0.8, 1.0, 0.7, 0.5].map((scale, i) => {
                  const height = isSpeaking
                    ? Math.max(3, Math.min(14, (audioAmplitude || 0.5) * 16 * scale))
                    : 2;
                  return (
                    <span
                      key={i}
                      style={{ height: `${height}px` }}
                      className={`w-1 rounded-full transition-all duration-75 ${
                        isSpeaking ? 'bg-white' : 'bg-white/40'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Live On-Air Mic status badge */}
            {isSpeaking && (
              <span className="absolute -top-2 -right-2 flex h-5 px-1.5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow ring-2 ring-slate-900 animate-pulse">
                ON AIR
              </span>
            )}
          </div>

          {/* Host Titles */}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight font-['Outfit']">
                {personality.name}
              </h2>
              <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${badge.color}`}>
                {badge.text}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">{personality.title}</p>
            <p className="text-[11px] text-amber-400/90 italic mt-0.5 line-clamp-1">
              "{personality.catchphrase}"
            </p>
          </div>
        </div>

        {/* Speech Bubble / Host Commentary */}
        <div className="flex-1 w-full bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 sm:p-4 shadow-inner relative flex flex-col justify-between min-h-[84px]">
          {/* Subtle pointer toward avatar for desktop */}
          <div className="hidden md:block absolute -left-2 top-6 w-3 h-3 bg-slate-950 border-b border-l border-slate-800 rotate-45 transform" />

          <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-['Outfit']">
            {speechText || personality.sampleQuotes.intro[0]}
          </p>

          {/* Controls Bar beneath speech */}
          <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-800/60">
            <div className="flex items-center gap-2">
              {/* Play / Replay Spoken Audio via gemini-3.8-flash-tts */}
              <button
                onClick={onReplayVoice}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-all active:scale-95 border border-slate-700/80"
                title="Speak this line using Gemini 3.8 Flash TTS"
              >
                <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'text-amber-400 animate-spin' : 'text-slate-400'}`} />
                <span>{isSpeaking ? 'Playing...' : 'Voice Line'}</span>
              </button>

              {/* Ask for Clue Lifeline */}
              <button
                onClick={onAskHint}
                disabled={isHintDisabled}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all border ${
                  isHintDisabled
                    ? 'opacity-40 cursor-not-allowed bg-slate-900 border-slate-800 text-slate-500'
                    : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30 active:scale-95'
                }`}
                title="Ask the host for an in-character clue"
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                <span>Host Clue</span>
              </button>
            </div>

            {/* Direct Voice Banter Booth with Host */}
            <button
              onClick={onOpenLiveVoice}
              className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="underline underline-offset-2">Live Voice Banter</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
