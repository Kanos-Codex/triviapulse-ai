import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Modality } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

app.use(express.json({ limit: '10mb' }));

// Initialise GoogleGenAI client with required telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Helper for personality tone and prompt instructions
const getPersonalityInstruction = (personality: {
  name: string;
  tone: string;
  catchphrase: string;
  voiceStyle: string;
}) => {
  return `You are "${personality.name}", the vibrant, charismatic host of the game show "TriviaPulse AI".
Your core persona & tone: ${personality.tone}
Your famous catchphrase: "${personality.catchphrase}"
Your vocal delivery style: ${personality.voiceStyle}

Guidelines:
1. Always stay deeply in character with witty, snappy banter.
2. When speaking, use lively game-show pacing. You can include vocal expressions like <laugh>, <sigh>, <gasp>, or backchannels like |mhm| or |yeah| when natural.
3. Keep responses conversational, concise, and entertaining (1-3 sentences for commentary).`;
};

// 1. Endpoint: Generate Search-Grounded Trivia Questions
// Uses gemini-3.8-flash with googleSearch tool for verified, up-to-date questions
app.post('/api/trivia/generate', async (req, res) => {
  try {
    const {
      category = 'General Knowledge',
      difficulty = 'Medium',
      count = 5,
      personality = {
        name: 'Blaze Danger',
        tone: 'High energy 90s TV game show host',
        catchphrase: 'Boom! Mind blown!',
        voiceStyle: 'Excited, booming voice',
      },
      useSearchGrounding = true,
      customTopic = '',
    } = req.body;

    const topicQuery = customTopic ? `topic: "${customTopic}"` : `category: "${category}"`;

    const systemPrompt = `You are an expert game show question writer and fact-checker.
Generate exactly ${count} multiple-choice trivia questions on ${topicQuery} at ${difficulty} difficulty.
Use Google Search grounding to ensure every fact, date, name, and answer is 100% accurate and up-to-date.
Provide the host's snappy introduction for each question written in the distinct voice of host "${personality.name}" (${personality.tone}).

CRITICAL: Return ONLY a valid JSON array of objects. Do not wrap in markdown quotes if possible, or use standard \`\`\`json.
Each object MUST have this schema:
[
  {
    "id": "q1",
    "question": "The question text?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Clear factual explanation why Option A is correct.",
    "funFact": "An entertaining bite-sized piece of trivia related to the question.",
    "category": "${category}",
    "hostIntro": "Snappy 1-sentence in-character host remark introducing this question."
  }
]
Ensure exactly 4 options per question, exactly 1 unambiguously correct option, and correctIndex is an integer between 0 and 3.`;

    const config: any = {
      temperature: 0.7,
      systemInstruction: systemPrompt,
    };

    if (useSearchGrounding) {
      config.tools = [{ googleSearch: {} }];
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Generate ${count} ${difficulty} trivia questions on ${topicQuery}. Ensure factual precision and include lively in-character host intros for "${personality.name}".`,
      config,
    });

    const responseText = response.text || '';
    
    // Extract search grounding sources if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const webSources = groundingChunks
      .filter((chunk: any) => chunk.web && chunk.web.uri)
      .map((chunk: any) => ({
        title: chunk.web.title || 'Source Reference',
        uri: chunk.web.uri,
      }));

    // Clean JSON string
    let jsonStr = responseText.trim();
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    let questions = [];
    try {
      questions = JSON.parse(jsonStr);
    } catch (parseError) {
      // Fallback: try finding array substring [...]
      const firstBracket = jsonStr.indexOf('[');
      const lastBracket = jsonStr.lastIndexOf(']');
      if (firstBracket !== -1 && lastBracket !== -1) {
        questions = JSON.parse(jsonStr.substring(firstBracket, lastBracket + 1));
      } else {
        throw new Error('Failed to parse question JSON from model response');
      }
    }

    // Attach search sources to questions
    const formattedQuestions = questions.map((q: any, idx: number) => ({
      ...q,
      id: q.id || `q_${Date.now()}_${idx}`,
      groundingSources: webSources.slice(idx * 2, (idx + 1) * 2 + 1),
    }));

    res.json({
      success: true,
      questions: formattedQuestions,
      groundingSources: webSources,
    });
  } catch (err: any) {
    console.error('Error generating trivia questions:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to generate trivia questions',
    });
  }
});

// 2. Endpoint: Text-to-Speech using gemini-3.8-flash-tts
// Flagship voice model supporting style prompts, backchanneling, and vocal bursts
app.post('/api/trivia/tts', async (req, res) => {
  try {
    const {
      text,
      voiceName = 'Puck', // 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
      style = 'Enthusiastic game show host',
      speaker = 'Host',
    } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Missing text for TTS synthesis' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${speaker}: ${text}`,
              speechMetadata: {
                speaker,
                style,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      return res.status(500).json({ error: 'No audio returned from gemini-3.8-flash-tts' });
    }

    // Unary output is a complete WAV file (audio/wav, 24kHz mono 16-bit)
    res.json({
      success: true,
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
    });
  } catch (err: any) {
    console.error('Error in TTS synthesis:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to synthesize speech',
    });
  }
});

// 3. Endpoint: Host Reaction & Banter Generator
// Evaluates user answer with dynamic comedic host commentary and optional instant voice TTS
app.post('/api/trivia/host-reaction', async (req, res) => {
  try {
    const {
      personality,
      questionText,
      selectedOption,
      correctOption,
      isCorrect,
      timeTaken,
      streak,
      score,
      synthesizeVoice = true,
    } = req.body;

    const hostInstructions = getPersonalityInstruction(personality);

    const prompt = `The contestant just answered a trivia question:
Question: "${questionText}"
Contestant selected: "${selectedOption}"
Correct answer: "${correctOption}"
Result: ${isCorrect ? 'CORRECT' : 'INCORRECT'}
Time taken: ${timeTaken} seconds
Current correct answer streak: ${streak}
Total score: ${score}

Give a 1 to 2 sentence in-character reaction from host "${personality.name}".
Be hilarious, vivid, and true to your persona (${personality.tone}).
Feel free to incorporate vocal bursts like <laugh>, <sigh>, <gasp> or backchannels like |yeah|, |mhm| if appropriate for spoken delivery.`;

    const textResponse = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: hostInstructions,
        temperature: 0.9,
      },
    });

    const reactionText = textResponse.text?.trim() || (isCorrect ? 'Splendid job!' : 'Oh dear, not quite!');

    let audioBase64: string | null = null;
    if (synthesizeVoice) {
      try {
        const ttsResponse = await ai.models.generateContent({
          model: 'gemini-3.8-flash-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: reactionText,
                  speechMetadata: {
                    speaker: personality.name,
                    style: personality.voiceStyle || 'Animated game show host',
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: personality.voiceName || 'Puck' },
              },
            },
          },
        });

        audioBase64 = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
      } catch (ttsErr) {
        console.warn('TTS reaction generation warning (falling back to text only):', ttsErr);
      }
    }

    res.json({
      success: true,
      reactionText,
      audioBase64,
      isCorrect,
    });
  } catch (err: any) {
    console.error('Error generating host reaction:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to generate reaction',
    });
  }
});

// 4. Endpoint: Search Grounded Deep Fact Verification
// When user questions an answer or wants deep verified knowledge
app.post('/api/trivia/verify-fact', async (req, res) => {
  try {
    const { question, answer, topic } = req.body;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Search the web to fact-check this trivia topic:
Question: "${question}"
Claimed Answer: "${answer}"
Provide a brief, authoritative 2-paragraph fact-check explaining the full context, historical or scientific background, and confirming the veracity. Include relevant names, dates, and interesting trivia.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const factCheckText = response.text || '';
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const webSources = groundingChunks
      .filter((chunk: any) => chunk.web && chunk.web.uri)
      .map((chunk: any) => ({
        title: chunk.web.title || 'Verified Web Source',
        uri: chunk.web.uri,
      }));

    res.json({
      success: true,
      factCheck: factCheckText,
      sources: webSources,
    });
  } catch (err: any) {
    console.error('Error verifying fact:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to verify fact',
    });
  }
});

// 5. WebSocket for Gemini Live API (gemini-3.8-live) Real-time Voice Banter
const wss = new WebSocketServer({ server, path: '/api/live' });

wss.on('connection', async (clientWs, req) => {
  console.log('Client connected to Live API WebSocket');
  let liveSession: any = null;

  clientWs.on('message', async (data) => {
    try {
      const msg = JSON.parse(data.toString());

      // Handshake / Session Init
      if (msg.type === 'init') {
        const { personality, currentQuestion } = msg;
        const hostInstruction = `You are "${personality?.name || 'Blaze Danger'}", the live voice host of TriviaPulse AI.
Tone & Persona: ${personality?.tone || 'Lively, energetic, witty'}
Famous Catchphrase: "${personality?.catchphrase || 'Lets play!'}"
Current Trivia Context:
Question: "${currentQuestion?.question || 'Game in progress'}"
Options: ${JSON.stringify(currentQuestion?.options || [])}

Instructions:
- Keep your spoken responses concise (1-2 sentences), snappy, and fun.
- You are having a real-time spoken voice conversation with the player.
- You can offer witty clues without directly spoiling the answer.
- You can banter, roast bad guesses playfully, praise genius, or answer player questions.
- React immediately to whatever the player says!`;

        try {
          liveSession = await ai.live.connect({
            model: 'gemini-3.8-live',
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: personality?.voiceName || 'Puck' },
                },
              },
              systemInstruction: hostInstruction,
            },
            callbacks: {
              onmessage: (serverMsg: any) => {
                const audio = serverMsg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                if (audio && clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ type: 'audio', audio }));
                }
                if (serverMsg.serverContent?.interrupted && clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ type: 'interrupted', interrupted: true }));
                }
                const textPart = serverMsg.serverContent?.modelTurn?.parts?.find((p: any) => p.text)?.text;
                if (textPart && clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ type: 'transcript', text: textPart }));
                }
              },
              onclose: () => {
                if (clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ type: 'closed' }));
                }
              },
              onerror: (err: any) => {
                console.error('Live API callback error:', err);
                if (clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ type: 'error', error: String(err?.message || err) }));
                }
              },
            },
          });

          clientWs.send(JSON.stringify({ type: 'ready' }));
        } catch (initErr: any) {
          console.error('Failed to connect to Live API:', initErr);
          clientWs.send(JSON.stringify({ type: 'error', error: initErr.message || 'Live connection failed' }));
        }
      } else if (msg.type === 'audio' && msg.audio && liveSession) {
        // Send raw 16kHz PCM audio chunk to Live API
        liveSession.sendRealtimeInput({
          audio: {
            data: msg.audio,
            mimeType: 'audio/pcm;rate=16000',
          },
        });
      } else if (msg.type === 'text' && msg.text && liveSession) {
        liveSession.sendRealtimeInput({
          text: msg.text,
        });
      }
    } catch (wsErr) {
      console.error('Error handling WebSocket message:', wsErr);
    }
  });

  clientWs.on('close', () => {
    try {
      if (liveSession) {
        liveSession.close?.();
      }
    } catch (e) {
      // ignore
    }
    console.log('Client disconnected from Live API');
  });
});

// Vite Middleware for development; static files for production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = process.env.PORT || 3000;
  server.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`TriviaPulse AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
