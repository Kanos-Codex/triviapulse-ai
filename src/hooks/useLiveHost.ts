import { useState, useRef, useEffect, useCallback } from 'react';
import { HostPersonality, TriviaQuestion } from '../types/trivia';

interface LiveHostMessage {
  type: 'init' | 'audio' | 'text' | 'interrupted' | 'transcript' | 'ready' | 'error' | 'closed';
  audio?: string;
  text?: string;
  error?: string;
  interrupted?: boolean;
}

export function useLiveHost() {
  const [isConnected, setIsConnected] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [transcript, setTranscript] = useState<string>('');
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'host'; text: string }>>([]);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  // Stop any ongoing playback
  const stopLiveAudio = useCallback(() => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch (e) {
        // ignore
      }
    });
    activeSourcesRef.current = [];
    if (outputAudioCtxRef.current) {
      nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
    }
    setIsTalking(false);
  }, []);

  // Convert Float32 buffer to 16kHz PCM base64 string
  const pcmToBase64 = (float32Array: Float32Array): string => {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    let offset = 0;
    for (let i = 0; i < float32Array.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  // Play incoming 24kHz raw PCM from Live API
  const playLiveAudioChunk = (base64Audio: string) => {
    try {
      if (!outputAudioCtxRef.current) {
        outputAudioCtxRef.current = new AudioContext({ sampleRate: 24000 });
      }
      const audioCtx = outputAudioCtxRef.current;
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const binary = window.atob(base64Audio);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const int16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) {
        float32[i] = int16[i] / 32768.0;
      }

      const audioBuffer = audioCtx.createBuffer(1, float32.length, 24000);
      audioBuffer.copyToChannel(float32, 0);

      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);

      const now = audioCtx.currentTime;
      if (nextStartTimeRef.current < now) {
        nextStartTimeRef.current = now + 0.04;
      }
      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += audioBuffer.duration;

      activeSourcesRef.current.push(source);
      setIsTalking(true);

      source.onended = () => {
        const idx = activeSourcesRef.current.indexOf(source);
        if (idx !== -1) {
          activeSourcesRef.current.splice(idx, 1);
        }
        if (activeSourcesRef.current.length === 0) {
          setIsTalking(false);
        }
      };
    } catch (e) {
      console.error('Error playing live chunk:', e);
    }
  };

  // Connect to Live API
  const connect = useCallback((personality: HostPersonality, currentQuestion?: TriviaQuestion) => {
    setError(null);
    disconnect();

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/live`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Live WS connected, initializing session...');
      ws.send(
        JSON.stringify({
          type: 'init',
          personality: {
            name: personality.name,
            tone: personality.tone,
            catchphrase: personality.catchphrase,
            voiceName: personality.voiceName,
            voiceStyle: personality.voiceStyle,
          },
          currentQuestion,
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const data: LiveHostMessage = JSON.parse(event.data);
        if (data.type === 'ready') {
          setIsConnected(true);
        } else if (data.type === 'audio' && data.audio) {
          playLiveAudioChunk(data.audio);
        } else if (data.type === 'interrupted') {
          stopLiveAudio();
        } else if (data.type === 'transcript' && data.text) {
          setTranscript((prev) => prev + ' ' + data.text);
          setMessages((prev) => [...prev, { sender: 'host', text: data.text! }]);
        } else if (data.type === 'error') {
          setError(data.error || 'Live connection encountered an error');
        }
      } catch (err) {
        console.error('Error parsing live WS message:', err);
      }
    };

    ws.onerror = (e) => {
      console.error('Live WS error:', e);
      setError('Failed to establish WebSocket connection with live host');
      setIsConnected(false);
    };

    ws.onclose = () => {
      setIsConnected(false);
      setIsMicActive(false);
      stopLiveAudio();
    };
  }, [stopLiveAudio]);

  // Start microphone capture and stream 16kHz PCM to server
  const startMicrophone = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microphone access is not supported in this browser.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      mediaStreamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx({ sampleRate: 16000 });
      inputAudioCtxRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      // ScriptProcessorNode for streaming audio frames
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      scriptProcessorRef.current = processor;

      processor.onaudioprocess = (e) => {
        if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
        const inputData = e.inputBuffer.getChannelData(0);
        const base64Pcm = pcmToBase64(inputData);
        wsRef.current.send(
          JSON.stringify({
            type: 'audio',
            audio: base64Pcm,
          })
        );
      };

      source.connect(processor);
      processor.connect(audioCtx.destination);
      setIsMicActive(true);
    } catch (err: any) {
      console.error('Microphone error:', err);
      setError(err.message || 'Could not access microphone');
      setIsMicActive(false);
    }
  };

  const stopMicrophone = () => {
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsMicActive(false);
  };

  const sendTextMessage = (text: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      setMessages((prev) => [...prev, { sender: 'user', text }]);
      wsRef.current.send(
        JSON.stringify({
          type: 'text',
          text,
        })
      );
    }
  };

  const disconnect = () => {
    stopMicrophone();
    stopLiveAudio();
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  };

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  return {
    isConnected,
    isTalking,
    isMicActive,
    transcript,
    messages,
    error,
    connect,
    disconnect,
    startMicrophone,
    stopMicrophone,
    sendTextMessage,
    stopLiveAudio,
  };
}
