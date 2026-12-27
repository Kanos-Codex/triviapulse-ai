import React, { useState } from 'react';
import { X, Sparkles, User, MessageSquare, Volume2, Wand2 } from 'lucide-react';
import { HostPersonality, VoiceName } from '../types/trivia';

interface CustomHostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveHost: (customHost: HostPersonality) => void;
}

export const CustomHostModal: React.FC<CustomHostModalProps> = ({
  isOpen,
  onClose,
  onSaveHost,
}) => {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [tone, setTone] = useState('');
  const [catchphrase, setCatchphrase] = useState('');
  const [voiceName, setVoiceName] = useState<VoiceName>('Puck');
  const [voiceStyle, setVoiceStyle] = useState('');

  const voices: Array<{ name: VoiceName; desc: string }> = [
    { name: 'Puck', desc: 'Energetic, expressive, bright, upbeat' },
    { name: 'Charon', desc: 'Deep, distinguished, resonant, authoritative' },
    { name: 'Kore', desc: 'Warm, clear, articulate, dramatic' },
    { name: 'Fenrir', desc: 'Gruff, intense, powerful, gravelly' },
    { name: 'Zephyr', desc: 'Modern, balanced, calm, synthetic/tech' },
  ];

  const presets = [
    {
      name: 'Professor Quantum',
      title: 'Absent-Minded Time Traveling Physicist',
      tagline: 'Constantly confusing 2026 with the Jurassic era.',
      tone: 'Excitable theoretical physicist who mutters about tachyon particles and parallel universes.',
      catchphrase: 'Great Scott and wormhole wonders!',
      voiceName: 'Charon' as VoiceName,
      voiceStyle: 'Quirky academic professor with breathless excitement',
    },
    {
      name: 'Vespera Nightshade',
      title: 'Gothic Coffee Shop Barista',
      tagline: 'Dark eyeliner, existential angst, and oat milk macchiatos.',
      tone: 'Deeply unimpressed goth philosopher who finds trivia mundanely meaningless yet answers anyway.',
      catchphrase: 'Nothing truly matters... except this point deficit.',
      voiceName: 'Kore' as VoiceName,
      voiceStyle: 'Disaffected, moody, monotone velvety delivery',
    },
    {
      name: 'Captain Star-Blazer',
      title: 'Heroic 1950s Sci-Fi Space Commander',
      tagline: 'Rayguns, silver spandex, and cosmic bravado.',
      tone: 'Melodramatic retro pulp space ranger fighting the Martian empire of ignorance.',
      catchphrase: 'To the rings of Saturn and beyond, space cadet!',
      voiceName: 'Fenrir' as VoiceName,
      voiceStyle: 'Booming melodramatic radio serial hero',
    },
  ];

  const applyPreset = (preset: typeof presets[0]) => {
    setName(preset.name);
    setTitle(preset.title);
    setTagline(preset.tagline);
    setTone(preset.tone);
    setCatchphrase(preset.catchphrase);
    setVoiceName(preset.voiceName);
    setVoiceStyle(preset.voiceStyle);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !tone.trim()) return;

    const newHost: HostPersonality = {
      id: `custom_${Date.now()}`,
      name: name.trim(),
      title: title.trim() || 'Dynamic Trivia Host',
      tagline: tagline.trim() || 'Custom tailored AI personality.',
      tone: tone.trim(),
      catchphrase: catchphrase.trim() || 'Let the trivia showdown commence!',
      voiceName,
      voiceStyle: voiceStyle.trim() || 'Charismatic custom game show host',
      avatarIcon: 'Sparkles',
      avatarBg: 'from-amber-500 to-indigo-600',
      colorScheme: {
        primary: 'indigo-500',
        secondary: 'amber-500',
        accent: '#6366f1',
        badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
        gradient: 'from-indigo-500/20 via-amber-500/10 to-transparent',
        border: 'border-indigo-500/40',
        ring: 'ring-indigo-500',
      },
      sampleQuotes: {
        intro: [`Greetings, contestant! I am ${name.trim()}, and we are about to test your wits!`],
        correct: ['Splendidly done! Precision intellect at work!'],
        incorrect: ['Alas! That choice took an unexpected detour.'],
        clue: ['Here is a golden whisper to illuminate the path.'],
        gameoverGood: ['Sensational performance! You conquered the trivia board!'],
        gameoverBad: ['A brave effort! Dust yourself off and return for the rematch!'],
      },
      isCustom: true,
    };

    onSaveHost(newHost);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-['Outfit']">Host Personality Lab</h3>
              <p className="text-xs text-slate-400">Design your own custom AI game show host</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {/* Quick Starter Presets */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 block">
              Quick Spark Inspiration Presets:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {presets.map((p, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => applyPreset(p)}
                  className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-500/40 text-left transition-all text-xs"
                >
                  <p className="font-bold text-slate-200">{p.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{p.title}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Host Name & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">Host Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. DJ Quasar, Gordon Ramsay-Bot"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">Host Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Intergalactic Quizmaster"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Catchphrase */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">Signature Catchphrase</label>
            <input
              type="text"
              value={catchphrase}
              onChange={(e) => setCatchphrase(e.target.value)}
              placeholder="e.g. That is what I call cosmic genius!"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Persona & Tone */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">
              Personality & Humor Style *
            </label>
            <textarea
              required
              rows={2}
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              placeholder="Describe their comedic attitude, quirks, and mannerisms (e.g. Sarcastic, obsessed with coffee, gives subtle compliments wrapped in culinary metaphors)"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Gemini Voice Selector */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">
              Gemini Voice (gemini-3.8-flash-tts & Live API)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {voices.map((v) => (
                <button
                  type="button"
                  key={v.name}
                  onClick={() => setVoiceName(v.name)}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    voiceName === v.name
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-bold">{v.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{v.desc.split(',')[0]}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Vocal Style Prompt */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">Vocal Direction / Style</label>
            <input
              type="text"
              value={voiceStyle}
              onChange={(e) => setVoiceStyle(e.target.value)}
              placeholder="e.g. High energy, dramatic whispers, deadpan cadence"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-slate-950 font-bold text-xs shadow-lg transition-all"
            >
              Cast This Host
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
