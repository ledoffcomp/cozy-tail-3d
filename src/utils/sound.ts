class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(value: boolean) {
    this.enabled = value;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', delay = 0, gainVal = 0.08) {
    const ctx = this.getContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playPop() {
    this.tone(520, 0.08, 'sine');
    this.tone(680, 0.09, 'sine', 0.04);
  }

  playStep() {
    this.tone(360, 0.07, 'triangle');
  }

  playCoin() {
    this.tone(784, 0.1, 'triangle', 0, 0.09);
    this.tone(1046, 0.16, 'triangle', 0.08, 0.09);
  }

  playEat() {
    this.tone(320, 0.07, 'sine', 0);
    this.tone(410, 0.07, 'sine', 0.09);
    this.tone(350, 0.08, 'sine', 0.18);
  }

  playHappy() {
    this.tone(523, 0.09, 'sine', 0);
    this.tone(659, 0.09, 'sine', 0.08);
    this.tone(784, 0.14, 'sine', 0.16);
  }

  playSleep() {
    this.tone(440, 0.16, 'sine', 0, 0.06);
    this.tone(330, 0.24, 'sine', 0.14, 0.05);
  }

  playBubble() {
    this.tone(480, 0.07, 'sine', 0);
    this.tone(640, 0.07, 'sine', 0.06);
    this.tone(860, 0.12, 'sine', 0.12);
  }

  playLevelUp() {
    this.tone(523, 0.1, 'triangle', 0, 0.1);
    this.tone(659, 0.1, 'triangle', 0.09, 0.1);
    this.tone(784, 0.12, 'triangle', 0.18, 0.1);
    this.tone(1046, 0.28, 'triangle', 0.28, 0.11);
  }
}

export const soundManager = new SoundManager();
