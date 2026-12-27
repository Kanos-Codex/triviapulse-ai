import React, { useState, useEffect } from 'react';
import {
  X,
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  Send,
  AlertCircle,
  Radio,
  Zap,
  RotateCcw,
  Square,
} from 'lucide-react';
import { HostPersonality, TriviaQuestion } from '../types/trivia';
import { useLiveHost } from '../hooks/useLiveHost';

interface LiveVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  personality: HostPersonality;
  currentQuestion?: TriviaQuestion;
}

export const LiveVoiceModal: React.FC<LiveVoiceModalProps> = ({
  isOpen,
  onClose,
  personality,
  currentQuestion,
}) => {
  const [textInput, setTextInput] = useState('');
  const {
    isConnected,
    isTalking,
    isMicActive,
    messages,
    error,
    connect,
    disconnect,
    startMicrophone,
    stopMicrophone,
    sendTextMessage,
    stopLiveAudio,
  } = useLiveHost();

  // Connect when modal opens
  useEffect(() => {
    if (isOpen) {
      connect(personality, currentQuestion);
    } else {
      disconnect();
    }
  }, [isOpen, personality, currentQuestion]);

  const handleToggleMic = () => {
    if (isMicActive) {
      stopMicrophone();
    } else {
      startMicrophone();
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    sendTextMessage(textInput.trim());
    setTextInput('');
  };

  const quickPrompts = [
    'Give me a witty clue for this question!',
    'Rate my trivia gameplay so far.',
    'Tell me an obscure secret fact about this topic.',
    'Roast my last answer in your style!',
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[85vh] max-h-[750px]">
        {/* Top Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${personality.avatarBg} flex items-center justify-center text-white shadow-lg`}
              >
                <Radio className="w-5 h-5 animate-pulse" />
              </div>
              {isConnected && (
                <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white font-['Outfit']">
                  Live Voice Booth with {personality.name}
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Gemini 3.8 Live API
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {isConnected ? 'Real-time two-way voice stream active' : 'Connecting to Live voice session...'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Central Audio Stage & Host Presence */}
        <div className="bg-slate-950 p-6 flex flex-col items-center justify-center border-b border-slate-800 relative overflow-hidden">
          {/* Ambient Spotlight */}
          <div
            className={`absolute inset-0 opacity-20 blur-3xl pointer-events-none bg-gradient-to-r ${personality.avatarBg}`}
          />

          <div className="relative z-10 flex flex-col items-center text-center space-y-3">
            {/* Animated Sphere / Audio Reactive Orb */}
            <div className="relative flex items-center justify-center">
              <div
                className={`w-28 h-28 rounded-full bg-gradient-to-tr ${personality.avatarBg} flex items-center justify-center shadow-2xl transition-all duration-300 ${
                  isTalking ? 'scale-110 shadow-emerald-500/30 animate-pulse' : 'scale-100 opacity-90'
                }`}
              >
                <Mic className={`w-12 h-12 text-white ${isTalking ? 'animate-bounce' : ''}`} />
              </div>

              {/* Pulsing Aura Rings */}
              {isTalking && (
                <>
                  <span className="absolute inset-0 rounded-full border-2 border-emerald-400/40 animate-ping" />
                  <span className="absolute -inset-4 rounded-full border border-emerald-500/20 animate-pulse" />
                </>
              )}
            </div>

            {/* Host State Label */}
            <div>
              <p className="text-sm font-semibold text-white font-['Outfit']">
                {isTalking ? `${personality.name} is speaking...` : isMicActive ? 'Listening to you speak...' : 'Ready for conversation'}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {isMicActive ? 'Speak clearly into your microphone' : 'Click the microphone button below to talk'}
              </p>
            </div>

            {/* Interrupt Button (if host is talking) */}
            {isTalking && (
              <button
                onClick={stopLiveAudio}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-semibold transition-all active:scale-95"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Interrupt Host</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Conversation Transcript Feed */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3 bg-slate-900/50">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {messages.length === 0 ? (
            <div className="py-8 text-center space-y-3 text-slate-400">
              <Sparkles className="w-8 h-8 mx-auto text-slate-600" />
              <p className="text-sm font-medium">Start the conversation with your host!</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Ask for a hint, challenge the ruling on a question, or test the host's wit in real-time.
              </p>
              {/* Quick suggestions */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                {quickPrompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => sendTextMessage(prompt)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 transition-all text-left"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-3 text-sm ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'host' && (
                  <div
                    className={`w-7 h-7 rounded-lg bg-gradient-to-tr ${personality.avatarBg} shrink-0 flex items-center justify-center text-white text-xs font-bold`}
                  >
                    H
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 font-['Outfit'] ${
                    msg.sender === 'user'
                      ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none'
                      : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bottom Interactive Controls */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 space-y-3">
          <div className="flex items-center gap-2">
            {/* Main Microphone Streaming Toggle */}
            <button
              onClick={handleToggleMic}
              disabled={!isConnected}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-all shadow-md active:scale-95 ${
                isMicActive
                  ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
              } ${!isConnected ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isMicActive ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              <span>{isMicActive ? 'Stop Mic Stream' : 'Speak to Host'}</span>
            </button>

            {/* Fallback Text Input for Silent Environments */}
            <form onSubmit={handleSendText} className="flex-1 flex items-center gap-2">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Or type a message to the live host..."
                disabled={!isConnected}
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                disabled={!isConnected || !textInput.trim()}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-400 border border-slate-700 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
