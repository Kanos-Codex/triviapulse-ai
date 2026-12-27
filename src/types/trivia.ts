export type VoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface HostPersonality {
  id: string;
  name: string;
  title: string;
  tagline: string;
  tone: string;
  catchphrase: string;
  voiceName: VoiceName;
  voiceStyle: string;
  avatarIcon: string;
  avatarBg: string;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    badge: string;
    gradient: string;
    border: string;
    ring: string;
  };
  sampleQuotes: {
    intro: string[];
    correct: string[];
    incorrect: string[];
    clue: string[];
    gameoverGood: string[];
    gameoverBad: string[];
  };
  isCustom?: boolean;
}

export interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  funFact?: string;
  category: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  hostIntro?: string;
  groundingSources?: GroundingSource[];
}

export interface LifelineState {
  fiftyFiftyUsed: boolean;
  clueUsed: boolean;
  factVerifyUsed: boolean;
}

export interface AnswerHistory {
  question: TriviaQuestion;
  selectedOption: number;
  isCorrect: boolean;
  timeTaken: number;
  scoreAwarded: number;
  hostReaction?: string;
}

export interface GameConfig {
  personalityId: string;
  category: string;
  customTopic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionCount: number;
  timerDuration: number;
  useSearchGrounding: boolean;
  autoPlayVoice: boolean;
  soundEnabled: boolean;
}

export type HostExpression = 'idle' | 'speaking' | 'smug' | 'shocked' | 'thinking' | 'celebrating' | 'facepalm';
