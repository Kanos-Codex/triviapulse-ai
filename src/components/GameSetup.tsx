import React from 'react';
import {
  Sparkles,
  Search,
  Globe,
  Film,
  Atom,
  BookOpen,
  Gamepad2,
  Trophy,
  Utensils,
  Zap,
  Volume2,
  Sliders,
  Play,
  Layers,
} from 'lucide-react';
import { HostPersonality, GameConfig } from '../types/trivia';
import { TRIVIA_CATEGORIES } from '../data/personalities';

interface GameSetupProps {
  personality: HostPersonality;
  config: GameConfig;
  onUpdateConfig: (partial: Partial<GameConfig>) => void;
  onStartGame: () => void;
  isLoading: boolean;
}

export const GameSetup: React.FC<GameSetupProps> = ({
  personality,
  config,
  onUpdateConfig,
  onStartGame,
  isLoading,
}) => {
  const getCategoryIcon = (iconName: string) => {
    const props = { className: 'w-4 h-4' };
    switch (iconName) {
      case 'Globe':
        return <Globe {...props} />;
      case 'Film':
        return <Film {...props} />;
      case 'Atom':
        return <Atom {...props} />;
      case 'BookOpen':
        return <BookOpen {...props} />;
      case 'Gamepad2':
        return <Gamepad2 {...props} />;
      case 'Trophy':
        return <Trophy {...props} />;
      case 'Utensils':
        return <Utensils {...props} />;
      default:
        return <Sparkles {...props} />;
    }
  };

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-2xl backdrop-blur-md space-y-6">
      {/* Category Selection */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-white font-['Outfit'] flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Select Trivia Arena Category</span>
          </label>
          <span className="text-xs text-slate-400">Choose a preset or type any custom topic</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {TRIVIA_CATEGORIES.map((cat) => {
            const isSelected = config.category === cat.id && !config.customTopic;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onUpdateConfig({ category: cat.id, customTopic: '' });
                }}
                className={`p-3 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between h-20 ${
                  isSelected
                    ? 'bg-amber-500/15 border-amber-500 text-white shadow-md shadow-amber-500/10'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-950'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={isSelected ? 'text-amber-400' : 'text-slate-400'}>
                    {getCategoryIcon(cat.icon)}
                  </span>
                  {cat.grounded && (
                    <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      Search
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold font-['Outfit'] leading-snug line-clamp-2">
                  {cat.name}
                </p>
              </button>
            );
          })}
        </div>

        {/* Custom Topic Input */}
        <div className="pt-1">
          <div className="relative">
            <input
              type="text"
              value={config.customTopic}
              onChange={(e) => onUpdateConfig({ customTopic: e.target.value })}
              placeholder="Or enter any custom topic (e.g. 2024 Solar Eclipse, AI Breakthroughs, Studio Ghibli, 90s Hip Hop)..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-amber-500 pr-10"
            />
            {config.customTopic && (
              <button
                type="button"
                onClick={() => onUpdateConfig({ customTopic: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Game Config Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800/80">
        {/* Difficulty */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Difficulty Tier
          </label>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(['Easy', 'Medium', 'Hard'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => onUpdateConfig({ difficulty: diff })}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                  config.difficulty === diff
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {/* Question Rounds */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Show Length (Rounds)
          </label>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {[5, 10, 15].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => onUpdateConfig({ questionCount: cnt })}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                  config.questionCount === cnt
                    ? 'bg-indigo-500 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cnt} Qs
              </button>
            ))}
          </div>
        </div>

        {/* Search Grounding Feature Switch */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Google Search Data</span>
            <span className="text-[10px] text-blue-400 font-semibold">Gemini 3.8 Flash</span>
          </label>
          <button
            type="button"
            onClick={() => onUpdateConfig({ useSearchGrounding: !config.useSearchGrounding })}
            className={`w-full py-2 px-3 rounded-xl border flex items-center justify-between text-xs font-semibold transition-all ${
              config.useSearchGrounding
                ? 'bg-blue-500/15 border-blue-500 text-blue-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-blue-400" />
              <span>{config.useSearchGrounding ? 'Google Search Grounded' : 'Standard Trivia'}</span>
            </div>
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                config.useSearchGrounding ? 'bg-blue-400 shadow shadow-blue-400/50' : 'bg-slate-600'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Voice Auto-Play Option */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-amber-400" />
          <div>
            <p className="font-semibold text-slate-200">Expressive Host Voice (gemini-3.8-flash-tts)</p>
            <p className="text-[11px] text-slate-400">
              Host automatically reads intros, clues, and reactions aloud with custom personality delivery
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onUpdateConfig({ autoPlayVoice: !config.autoPlayVoice })}
          className={`w-11 h-6 rounded-full transition-colors relative ${
            config.autoPlayVoice ? 'bg-amber-500' : 'bg-slate-800'
          }`}
        >
          <span
            className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
              config.autoPlayVoice ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Big Action CTA */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onStartGame}
          disabled={isLoading}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 hover:from-amber-400 hover:via-rose-400 hover:to-indigo-500 text-slate-950 font-black text-lg tracking-wide shadow-xl shadow-amber-500/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 font-['Outfit'] disabled:opacity-50"
        >
          {isLoading ? (
            <div className="flex items-center gap-2 text-slate-950">
              <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>Generating Search-Grounded Trivia for {personality.name}...</span>
            </div>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              <span>Enter The Arena With {personality.name}!</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
