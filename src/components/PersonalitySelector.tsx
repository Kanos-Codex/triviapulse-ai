import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  Crown,
  Cpu,
  Coffee,
  Award,
  Volume2,
  Check,
  PlusCircle,
  HelpCircle,
  Play,
  RotateCcw,
} from 'lucide-react';
import { HostPersonality } from '../types/trivia';

interface PersonalitySelectorProps {
  personalities: HostPersonality[];
  selectedId: string;
  onSelect: (personality: HostPersonality) => void;
  onOpenCustomHost: () => void;
  onPreviewVoice: (personality: HostPersonality) => void;
  previewingId: string | null;
}

export const PersonalitySelector: React.FC<PersonalitySelectorProps> = ({
  personalities,
  selectedId,
  onSelect,
  onOpenCustomHost,
  onPreviewVoice,
  previewingId,
}) => {
  const getAvatarIcon = (iconName: string) => {
    const iconProps = { className: 'w-6 h-6 text-white' };
    switch (iconName) {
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

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-white font-['Outfit'] flex items-center gap-2">
            <span>Choose Your AI Host</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Dynamic Personalities
            </span>
          </h3>
          <p className="text-xs text-slate-400">
            Each host brings their own distinct commentary, comedic attitude, and Gemini voice!
          </p>
        </div>

        <button
          onClick={onOpenCustomHost}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-semibold transition-all active:scale-95"
        >
          <PlusCircle className="w-4 h-4 text-amber-400" />
          <span>Build Custom Host</span>
        </button>
      </div>

      {/* Host Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {personalities.map((host) => {
          const isSelected = host.id === selectedId;
          const isPreviewing = previewingId === host.id;

          return (
            <div
              key={host.id}
              onClick={() => onSelect(host)}
              className={`group relative rounded-2xl p-4.5 border-2 cursor-pointer transition-all duration-200 overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900/95 border-amber-500 shadow-xl shadow-amber-500/10 ring-2 ring-amber-500/30'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
              }`}
            >
              {/* Top Row: Avatar & Badges */}
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${host.avatarBg} flex items-center justify-center shadow-lg border border-white/20 shrink-0 group-hover:scale-105 transition-transform`}
                    >
                      {getAvatarIcon(host.avatarIcon)}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white font-['Outfit'] leading-tight">
                        {host.name}
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium line-clamp-1">{host.title}</p>
                    </div>
                  </div>

                  {isSelected ? (
                    <span className="w-6 h-6 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-sm shrink-0">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                      {host.voiceName}
                    </span>
                  )}
                </div>

                {/* Tone Description */}
                <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 mb-2 font-['Outfit']">
                  {host.tone}
                </p>

                {/* Catchphrase */}
                <div className="bg-slate-950/70 border border-slate-850 rounded-lg p-2 mb-3">
                  <p className="text-[11px] text-amber-300/90 italic line-clamp-1 font-['Outfit']">
                    "{host.catchphrase}"
                  </p>
                </div>
              </div>

              {/* Bottom Card Controls: Preview Audio & Select */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPreviewVoice(host);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all border ${
                    isPreviewing
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700/80'
                  }`}
                  title="Listen to sample host voice via gemini-3.8-flash-tts"
                >
                  <Volume2 className={`w-3.5 h-3.5 ${isPreviewing ? 'animate-spin' : 'text-amber-400'}`} />
                  <span>{isPreviewing ? 'Playing...' : 'Voice Sample'}</span>
                </button>

                <span
                  className={`text-xs font-bold font-['Outfit'] transition-colors ${
                    isSelected ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                >
                  {isSelected ? 'Selected Host' : 'Choose Host →'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
