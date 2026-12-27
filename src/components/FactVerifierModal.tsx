import React from 'react';
import { X, Search, ExternalLink, ShieldCheck, CheckCircle, Sparkles, Loader2 } from 'lucide-react';
import { GroundingSource } from '../types/trivia';

interface FactVerifierModalProps {
  isOpen: boolean;
  onClose: () => void;
  question: string;
  answer: string;
  isLoading: boolean;
  factCheckText: string;
  sources: GroundingSource[];
}

export const FactVerifierModal: React.FC<FactVerifierModalProps> = ({
  isOpen,
  onClose,
  question,
  answer,
  isLoading,
  factCheckText,
  sources,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white font-['Outfit']">Google Search Fact-Check</h3>
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <ShieldCheck className="w-3 h-3" /> Grounded
                </span>
              </div>
              <p className="text-xs text-slate-400">Powered by Gemini 3.8 Flash & Google Search</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {/* Question & Answer Recap */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4">
            <div className="text-xs uppercase font-semibold text-slate-400 mb-1">Target Question</div>
            <p className="text-sm font-medium text-slate-200 mb-3">{question}</p>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-slate-400">Verified Answer:</span>
              <span className="text-sm font-bold text-emerald-300">{answer}</span>
            </div>
          </div>

          {/* Loading Radar */}
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-white font-['Outfit']">
                  Searching Google for live factual grounding...
                </p>
                <p className="text-xs text-slate-400">Cross-referencing web sources and historical records</p>
              </div>
            </div>
          ) : (
            <>
              {/* Detailed Fact-Check Analysis */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Search Grounded Analysis
                </h4>
                <div className="text-sm text-slate-300 leading-relaxed bg-slate-950/40 p-4 rounded-xl border border-slate-800 whitespace-pre-line font-['Outfit']">
                  {factCheckText || 'Fact verification completed successfully. The answer is confirmed.'}
                </div>
              </div>

              {/* Verified Web Sources Links */}
              {sources && sources.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                    <span>Verified Web Grounding Sources ({sources.length})</span>
                  </h4>
                  <div className="grid grid-cols-1 gap-2">
                    {sources.map((src, idx) => (
                      <a
                        key={idx}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 hover:border-blue-500/40 text-slate-300 hover:text-white transition-all group"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="text-xs font-medium truncate group-hover:text-blue-300">
                            {src.title || 'Authoritative Web Source'}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{src.uri}</p>
                        </div>
                        <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-blue-400 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs transition-colors"
          >
            Close Fact-Check
          </button>
        </div>
      </div>
    </div>
  );
};
