import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DEFAULT_PERSONALITIES } from './data/personalities';
import { SAMPLE_QUESTIONS } from './data/sampleQuestions';
import {
  HostPersonality,
  TriviaQuestion,
  GameConfig,
  LifelineState,
  AnswerHistory,
  HostExpression,
  GroundingSource,
} from './types/trivia';
import { Header } from './components/Header';
import { HostPodium } from './components/HostPodium';
import { TriviaBoard } from './components/TriviaBoard';
import { PersonalitySelector } from './components/PersonalitySelector';
import { GameSetup } from './components/GameSetup';
import { GameOverSummary } from './components/GameOverSummary';
import { FactVerifierModal } from './components/FactVerifierModal';
import { LiveVoiceModal } from './components/LiveVoiceModal';
import { CustomHostModal } from './components/CustomHostModal';
import { sounds } from './utils/soundEffects';
import { hostAudio } from './utils/audioPlayer';

export default function App() {
  // 1. Host Personalities
  const [personalities, setPersonalities] = useState<HostPersonality[]>(() => {
    try {
      const saved = localStorage.getItem('trivia_custom_hosts');
      if (saved) {
        return [...DEFAULT_PERSONALITIES, ...JSON.parse(saved)];
      }
    } catch (e) {
      // ignore
    }
    return DEFAULT_PERSONALITIES;
  });

  const [selectedPersonality, setSelectedPersonality] = useState<HostPersonality>(
    DEFAULT_PERSONALITIES[0] // Blaze Danger as default energetic host
  );

  // 2. Game Configuration
  const [config, setConfig] = useState<GameConfig>({
    personalityId: DEFAULT_PERSONALITIES[0].id,
    category: 'Trending News & Discoveries (Search Grounded)',
    customTopic: '',
    difficulty: 'Medium',
    questionCount: 5,
    timerDuration: 20,
    useSearchGrounding: true,
    autoPlayVoice: true,
    soundEnabled: true,
  });

  // 3. Game Flow & State
  const [gameStatus, setGameStatus] = useState<'setup' | 'playing' | 'revealed' | 'gameover'>('setup');
  const [questions, setQuestions] = useState<TriviaQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(20);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [history, setHistory] = useState<AnswerHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Lifelines
  const [lifelines, setLifelines] = useState<LifelineState>({
    fiftyFiftyUsed: false,
    clueUsed: false,
    factVerifyUsed: false,
  });
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);

  // 4. Host Commentary & Audio Synthesis State
  const [speechText, setSpeechText] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [audioAmplitude, setAudioAmplitude] = useState<number>(0);
  const [expression, setExpression] = useState<HostExpression>('idle');
  const [hostDebrief, setHostDebrief] = useState<string>('');
  const [previewingVoiceId, setPreviewingVoiceId] = useState<string | null>(null);

  // 5. Modals
  const [isFactVerifyOpen, setIsFactVerifyOpen] = useState(false);
  const [factVerifyLoading, setFactVerifyLoading] = useState(false);
  const [factVerifyText, setFactVerifyText] = useState('');
  const [factVerifySources, setFactVerifySources] = useState<GroundingSource[]>([]);
  const [isLiveVoiceOpen, setIsLiveVoiceOpen] = useState(false);
  const [isCustomHostOpen, setIsCustomHostOpen] = useState(false);

  // Timer Ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Register Audio Player callbacks
  useEffect(() => {
    hostAudio.setCallbacks(
      (playing) => {
        setIsSpeaking(playing);
        if (!playing) {
          setAudioAmplitude(0);
        }
      },
      (amp) => {
        setAudioAmplitude(amp);
      }
    );
  }, []);

  // Sync sound manager enabled state
  useEffect(() => {
    sounds.setEnabled(config.soundEnabled);
  }, [config.soundEnabled]);

  // Helper to synthesize speech using gemini-3.8-flash-tts
  const speakHostLine = useCallback(
    async (text: string, personality?: HostPersonality) => {
      const activeHost = personality || selectedPersonality;
      setSpeechText(text);

      try {
        const res = await fetch('/api/trivia/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voiceName: activeHost.voiceName || 'Puck',
            style: activeHost.voiceStyle,
            speaker: activeHost.name,
          }),
        });
        const data = await res.json();
        if (data.success && data.audioBase64) {
          await hostAudio.playBase64Wav(data.audioBase64);
        }
      } catch (err) {
        console.warn('TTS playback error (proceeding gracefully):', err);
      }
    },
    [selectedPersonality]
  );

  // Start new game & generate Search-Grounded questions
  const handleStartGame = async () => {
    setIsLoading(true);
    hostAudio.stop();
    sounds.playClick();

    try {
      const res = await fetch('/api/trivia/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: config.category,
          difficulty: config.difficulty,
          count: config.questionCount,
          personality: {
            name: selectedPersonality.name,
            tone: selectedPersonality.tone,
            catchphrase: selectedPersonality.catchphrase,
            voiceStyle: selectedPersonality.voiceStyle,
          },
          useSearchGrounding: config.useSearchGrounding,
          customTopic: config.customTopic,
        }),
      });

      const data = await res.json();

      let loadedQuestions: TriviaQuestion[] = [];
      if (data.success && data.questions && data.questions.length > 0) {
        loadedQuestions = data.questions;
      } else {
        // Fallback to sample questions if offline or generation fails
        loadedQuestions =
          SAMPLE_QUESTIONS[config.category] || SAMPLE_QUESTIONS['default'];
      }

      setQuestions(loadedQuestions);
      setCurrentIndex(0);
      setScore(0);
      setStreak(0);
      setMaxStreak(0);
      setHistory([]);
      setLifelines({
        fiftyFiftyUsed: false,
        clueUsed: false,
        factVerifyUsed: false,
      });
      setEliminatedOptions([]);
      setSelectedOption(null);
      setTimeRemaining(config.timerDuration);
      setGameStatus('playing');

      // First question intro
      const firstQ = loadedQuestions[0];
      const introLine =
        firstQ.hostIntro ||
        selectedPersonality.sampleQuotes.intro[
          Math.floor(Math.random() * selectedPersonality.sampleQuotes.intro.length)
        ];
      setSpeechText(introLine);
      setExpression('speaking');

      if (config.autoPlayVoice) {
        speakHostLine(introLine);
      }
    } catch (err) {
      console.error('Failed to start game:', err);
      // Fallback questions
      const fallback = SAMPLE_QUESTIONS['default'];
      setQuestions(fallback);
      setCurrentIndex(0);
      setScore(0);
      setStreak(0);
      setMaxStreak(0);
      setHistory([]);
      setGameStatus('playing');
    } finally {
      setIsLoading(false);
    }
  };

  // Timer countdown handler
  useEffect(() => {
    if (gameStatus === 'playing') {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleTimeOut();
            return 0;
          }
          if (prev <= 6) {
            sounds.playUrgentTick();
          } else {
            sounds.playTick();
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus, currentIndex]);

  // Handle question timeout
  const handleTimeOut = async () => {
    if (gameStatus !== 'playing') return;
    sounds.playIncorrect();
    setSelectedOption(-1);
    setGameStatus('revealed');
    setStreak(0);
    setExpression('shocked');

    const curQ = questions[currentIndex];
    const timeoutText = `<gasp> Out of time! The clock has run you down! The correct answer was "${curQ.options[curQ.correctIndex]}".`;
    setSpeechText(timeoutText);

    if (config.autoPlayVoice) {
      speakHostLine(timeoutText);
    }

    setHistory((prev) => [
      ...prev,
      {
        question: curQ,
        selectedOption: -1,
        isCorrect: false,
        timeTaken: config.timerDuration,
        scoreAwarded: 0,
        hostReaction: timeoutText,
      },
    ]);
  };

  // Handle option selection
  const handleSelectOption = async (optionIndex: number) => {
    if (gameStatus !== 'playing') return;
    if (timerRef.current) clearInterval(timerRef.current);

    const curQ = questions[currentIndex];
    const isCorrect = optionIndex === curQ.correctIndex;
    const timeTaken = config.timerDuration - timeRemaining;

    setSelectedOption(optionIndex);
    setGameStatus('revealed');

    let pointsAwarded = 0;
    let newStreak = streak;

    if (isCorrect) {
      sounds.playCorrect();
      newStreak = streak + 1;
      const multiplier = 1 + (newStreak - 1) * 0.25;
      const speedBonus = Math.max(0, timeRemaining * 5);
      pointsAwarded = Math.round((100 + speedBonus) * multiplier);

      setScore((s) => s + pointsAwarded);
      setStreak(newStreak);
      setMaxStreak((ms) => Math.max(ms, newStreak));
      setExpression(newStreak >= 3 ? 'celebrating' : 'smug');
    } else {
      sounds.playIncorrect();
      setStreak(0);
      setExpression('facepalm');
    }

    // Call /api/trivia/host-reaction for dynamic comedic in-character banter
    try {
      const res = await fetch('/api/trivia/host-reaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personality: {
            name: selectedPersonality.name,
            tone: selectedPersonality.tone,
            catchphrase: selectedPersonality.catchphrase,
            voiceName: selectedPersonality.voiceName,
            voiceStyle: selectedPersonality.voiceStyle,
          },
          questionText: curQ.question,
          selectedOption: curQ.options[optionIndex],
          correctOption: curQ.options[curQ.correctIndex],
          isCorrect,
          timeTaken,
          streak: newStreak,
          score: score + pointsAwarded,
          synthesizeVoice: config.autoPlayVoice,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSpeechText(data.reactionText);
        if (data.audioBase64 && config.autoPlayVoice) {
          hostAudio.playBase64Wav(data.audioBase64);
        }
      }
    } catch (reactionErr) {
      // Fallback sample quote
      const fallbackQuote = isCorrect
        ? selectedPersonality.sampleQuotes.correct[
            Math.floor(Math.random() * selectedPersonality.sampleQuotes.correct.length)
          ]
        : selectedPersonality.sampleQuotes.incorrect[
            Math.floor(Math.random() * selectedPersonality.sampleQuotes.incorrect.length)
          ];
      setSpeechText(fallbackQuote);
      if (config.autoPlayVoice) {
        speakHostLine(fallbackQuote);
      }
    }

    setHistory((prev) => [
      ...prev,
      {
        question: curQ,
        selectedOption: optionIndex,
        isCorrect,
        timeTaken,
        scoreAwarded: pointsAwarded,
      },
    ]);
  };

  // Next Question / Finish Game
  const handleNextQuestion = () => {
    sounds.playClick();
    hostAudio.stop();

    if (currentIndex + 1 < questions.length) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setSelectedOption(null);
      setEliminatedOptions([]);
      setTimeRemaining(config.timerDuration);
      setGameStatus('playing');
      setExpression('idle');

      const nextQ = questions[nextIdx];
      const introLine =
        nextQ.hostIntro ||
        `Round ${nextIdx + 1}! Let us see what you have got!`;
      setSpeechText(introLine);

      if (config.autoPlayVoice) {
        speakHostLine(introLine);
      }
    } else {
      // Showdown Concluded
      sounds.playFanfare();
      setGameStatus('gameover');
      setExpression('celebrating');

      const correctCount = history.filter((h) => h.isCorrect).length;
      const ratio = questions.length > 0 ? correctCount / questions.length : 0;
      const debriefLine =
        ratio >= 0.7
          ? selectedPersonality.sampleQuotes.gameoverGood[0]
          : selectedPersonality.sampleQuotes.gameoverBad[0];

      setHostDebrief(debriefLine);
      setSpeechText(debriefLine);

      if (config.autoPlayVoice) {
        speakHostLine(debriefLine);
      }
    }
  };

  // 50/50 Lifeline
  const handleUse5050 = () => {
    if (lifelines.fiftyFiftyUsed || gameStatus !== 'playing') return;
    sounds.playLifeline();

    const curQ = questions[currentIndex];
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== curQ.correctIndex);
    // Shuffle and pick 2 wrong options to eliminate
    const shuffledWrong = wrongIndices.sort(() => 0.5 - Math.random());
    const toEliminate = shuffledWrong.slice(0, 2);

    setEliminatedOptions(toEliminate);
    setLifelines((prev) => ({ ...prev, fiftyFiftyUsed: true }));

    const remark = `Two bogus choices have been incinerated! You now have a 50/50 shot!`;
    setSpeechText(remark);
    if (config.autoPlayVoice) {
      speakHostLine(remark);
    }
  };

  // Host Clue Lifeline
  const handleAskHostClue = async () => {
    if (lifelines.clueUsed || gameStatus !== 'playing') return;
    sounds.playLifeline();
    setLifelines((prev) => ({ ...prev, clueUsed: true }));
    setExpression('thinking');

    const curQ = questions[currentIndex];
    const clueText = `Host Clue: ${curQ.explanation.split('.')[0]}. Now trust your instinct!`;
    setSpeechText(clueText);
    speakHostLine(clueText);
  };

  // Fact Verification Lifeline / Modal with Google Search Grounding
  const handleOpenFactVerify = async () => {
    sounds.playClick();
    const curQ = questions[currentIndex];
    setIsFactVerifyOpen(true);
    setFactVerifyLoading(true);

    try {
      const res = await fetch('/api/trivia/verify-fact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: curQ.question,
          answer: curQ.options[curQ.correctIndex],
          topic: curQ.category,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setFactVerifyText(data.factCheck);
        setFactVerifySources(data.sources || []);
      } else {
        setFactVerifyText(curQ.explanation);
        setFactVerifySources(curQ.groundingSources || []);
      }
    } catch (e) {
      setFactVerifyText(curQ.explanation);
      setFactVerifySources(curQ.groundingSources || []);
    } finally {
      setFactVerifyLoading(false);
    }
  };

  // Preview Voice Sample in Host Selector
  const handlePreviewVoice = async (personality: HostPersonality) => {
    if (previewingVoiceId === personality.id) {
      hostAudio.stop();
      setPreviewingVoiceId(null);
      return;
    }
    setPreviewingVoiceId(personality.id);
    const quote = personality.sampleQuotes.intro[0];
    await speakHostLine(quote, personality);
    setPreviewingVoiceId(null);
  };

  // Save Custom Host
  const handleSaveCustomHost = (newHost: HostPersonality) => {
    const updated = [...personalities, newHost];
    setPersonalities(updated);
    setSelectedPersonality(newHost);
    try {
      const customOnly = updated.filter((h) => h.isCustom);
      localStorage.setItem('trivia_custom_hosts', JSON.stringify(customOnly));
    } catch (e) {
      // ignore
    }
  };

  const currentQ = questions[currentIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Outfit'] relative selection:bg-amber-500 selection:text-slate-950">
      {/* Dynamic Background Stage Lights */}
      <div
        className={`fixed inset-0 pointer-events-none opacity-20 transition-all duration-700 blur-[120px] bg-gradient-to-tr ${selectedPersonality.avatarBg}`}
      />

      {/* Header */}
      <Header
        personality={selectedPersonality}
        score={score}
        streak={streak}
        gameStatus={gameStatus}
        soundEnabled={config.soundEnabled}
        onToggleSound={() => setConfig((c) => ({ ...c, soundEnabled: !c.soundEnabled }))}
        onOpenLiveVoice={() => setIsLiveVoiceOpen(true)}
        onChangePersonality={() => setGameStatus('setup')}
        onNewGame={() => {
          hostAudio.stop();
          setGameStatus('setup');
        }}
      />

      {/* Main Stage Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-6 relative z-10">
        {/* Host Podium (Visible in active gameplay and gameover) */}
        {gameStatus !== 'setup' && (
          <HostPodium
            personality={selectedPersonality}
            speechText={speechText}
            isSpeaking={isSpeaking}
            audioAmplitude={audioAmplitude}
            expression={expression}
            onReplayVoice={() => speakHostLine(speechText)}
            onAskHint={handleAskHostClue}
            onOpenLiveVoice={() => setIsLiveVoiceOpen(true)}
            isHintDisabled={lifelines.clueUsed || gameStatus !== 'playing'}
          />
        )}

        {/* SETUP SCREEN */}
        {gameStatus === 'setup' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Host Personality Carousel */}
            <PersonalitySelector
              personalities={personalities}
              selectedId={selectedPersonality.id}
              onSelect={(p) => {
                setSelectedPersonality(p);
                sounds.playClick();
              }}
              onOpenCustomHost={() => setIsCustomHostOpen(true)}
              onPreviewVoice={handlePreviewVoice}
              previewingId={previewingVoiceId}
            />

            {/* Game Setup Card */}
            <GameSetup
              personality={selectedPersonality}
              config={config}
              onUpdateConfig={(partial) => setConfig((c) => ({ ...c, ...partial }))}
              onStartGame={handleStartGame}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* ACTIVE TRIVIA GAME BOARD */}
        {(gameStatus === 'playing' || gameStatus === 'revealed') && currentQ && (
          <div className="animate-in fade-in duration-300">
            <TriviaBoard
              question={currentQ}
              questionIndex={currentIndex}
              totalQuestions={questions.length}
              selectedOption={selectedOption}
              isRevealed={gameStatus === 'revealed'}
              timeRemaining={timeRemaining}
              totalTime={config.timerDuration}
              streak={streak}
              eliminatedOptions={eliminatedOptions}
              lifelines={lifelines}
              onSelectOption={handleSelectOption}
              onUse5050={handleUse5050}
              onOpenFactVerify={handleOpenFactVerify}
              onNextQuestion={handleNextQuestion}
            />
          </div>
        )}

        {/* GAME OVER SUMMARY */}
        {gameStatus === 'gameover' && (
          <div className="animate-in fade-in duration-300">
            <GameOverSummary
              personality={selectedPersonality}
              score={score}
              maxStreak={maxStreak}
              history={history}
              hostDebrief={hostDebrief}
              isSpeaking={isSpeaking}
              onReplayDebrief={() => speakHostLine(hostDebrief)}
              onPlayAgain={handleStartGame}
              onChangeHost={() => setGameStatus('setup')}
            />
          </div>
        )}
      </main>

      {/* Fact-Check Verification Modal (Google Search Grounded) */}
      <FactVerifierModal
        isOpen={isFactVerifyOpen}
        onClose={() => setIsFactVerifyOpen(false)}
        question={currentQ?.question || ''}
        answer={currentQ?.options[currentQ?.correctIndex] || ''}
        isLoading={factVerifyLoading}
        factCheckText={factVerifyText}
        sources={factVerifySources}
      />

      {/* Live Voice Conversation Booth (Gemini 3.8 Live API) */}
      <LiveVoiceModal
        isOpen={isLiveVoiceOpen}
        onClose={() => setIsLiveVoiceOpen(false)}
        personality={selectedPersonality}
        currentQuestion={currentQ}
      />

      {/* Custom Host Creator Modal */}
      <CustomHostModal
        isOpen={isCustomHostOpen}
        onClose={() => setIsCustomHostOpen(false)}
        onSaveHost={handleSaveCustomHost}
      />

      {/* Footer */}
      <footer className="w-full border-t border-slate-900 bg-slate-950/80 py-4 px-4 text-center text-xs text-slate-500 relative z-10">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            TriviaPulse AI • Built with <span className="text-amber-400 font-semibold">Gemini 3.8 Flash TTS</span>,{' '}
            <span className="text-emerald-400 font-semibold">Gemini 3.8 Live</span> &{' '}
            <span className="text-blue-400 font-semibold">Google Search Grounding</span>
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsLiveVoiceOpen(true)}
              className="text-emerald-400 hover:underline"
            >
              Live Voice Booth
            </button>
            <span>•</span>
            <button
              onClick={() => setIsCustomHostOpen(true)}
              className="text-amber-400 hover:underline"
            >
              Create Host
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
