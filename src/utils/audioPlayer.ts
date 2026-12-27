export class HostAudioPlayer {
  private audio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private animationFrameId: number | null = null;
  private isPlaying: boolean = false;

  private onStateChangeCb: ((isPlaying: boolean) => void) | null = null;
  private onAmplitudeCb: ((amp: number) => void) | null = null;

  public setCallbacks(
    onStateChange: (isPlaying: boolean) => void,
    onAmplitude?: (amp: number) => void
  ) {
    this.onStateChangeCb = onStateChange;
    this.onAmplitudeCb = onAmplitude || null;
  }

  public playBase64Wav(base64Data: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.stop();

      try {
        const audioSrc = `data:audio/wav;base64,${base64Data}`;
        const audio = new Audio(audioSrc);
        this.audio = audio;

        // Initialize audio visualizer analyzer if possible
        try {
          if (!this.audioCtx) {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioContextClass) {
              this.audioCtx = new AudioContextClass();
            }
          }
          if (this.audioCtx && !this.sourceNode) {
            this.analyser = this.audioCtx.createAnalyser();
            this.analyser.fftSize = 64;
            this.sourceNode = this.audioCtx.createMediaElementSource(audio);
            this.sourceNode.connect(this.analyser);
            this.analyser.connect(this.audioCtx.destination);
          }
        } catch (analyserErr) {
          // Fallback if mediaElementSource cannot be hooked (cross-origin / already connected)
        }

        audio.onplay = () => {
          this.isPlaying = true;
          this.onStateChangeCb?.(true);
          this.startVisualizer();
        };

        audio.onended = () => {
          this.isPlaying = false;
          this.onStateChangeCb?.(false);
          this.stopVisualizer();
          resolve();
        };

        audio.onerror = (err) => {
          this.isPlaying = false;
          this.onStateChangeCb?.(false);
          this.stopVisualizer();
          reject(err);
        };

        audio.play().catch((playErr) => {
          this.isPlaying = false;
          this.onStateChangeCb?.(false);
          this.stopVisualizer();
          reject(playErr);
        });
      } catch (e) {
        this.isPlaying = false;
        this.onStateChangeCb?.(false);
        this.stopVisualizer();
        reject(e);
      }
    });
  }

  private startVisualizer() {
    if (!this.analyser) {
      // Simulate rhythmic talking pulse if analyzer not available
      const interval = () => {
        if (!this.isPlaying) return;
        const fakeAmp = Math.random() * 0.7 + 0.3;
        this.onAmplitudeCb?.(fakeAmp);
        this.animationFrameId = requestAnimationFrame(interval);
      };
      this.animationFrameId = requestAnimationFrame(interval);
      return;
    }

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    const render = () => {
      if (!this.isPlaying || !this.analyser) return;
      this.analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
      }
      const avg = sum / dataArray.length;
      const normalizedAmp = Math.min(1, avg / 128);
      this.onAmplitudeCb?.(normalizedAmp);
      this.animationFrameId = requestAnimationFrame(render);
    };
    this.animationFrameId = requestAnimationFrame(render);
  }

  private stopVisualizer() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.onAmplitudeCb?.(0);
  }

  public stop() {
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch (e) {
        // ignore
      }
      this.audio = null;
    }
    this.isPlaying = false;
    this.stopVisualizer();
    this.onStateChangeCb?.(false);
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const hostAudio = new HostAudioPlayer();
