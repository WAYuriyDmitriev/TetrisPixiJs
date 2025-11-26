import { SoundEffects } from './types';

export class SoundManager {
  private audioContext: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private sounds: SoundEffects = {} as SoundEffects;

  constructor() {
    this.setupAudio();
  }

  private setupAudio(): void {
    try {
      this.audioContext = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      this.createSounds();
    } catch (e) {
      this.soundEnabled = false;
    }
  }

  private createSounds(): void {
    this.sounds.move = () => this.playTone(200, 0.1);
    this.sounds.rotate = () => this.playTone(300, 0.1);
    this.sounds.drop = () => this.playTone(150, 0.2);
    this.sounds.lineClear = () => this.playLineClearSound();
    this.sounds.gameOver = () => this.playGameOverSound();
    this.sounds.levelUp = () => this.playLevelUpSound();
  }

  private playTone(frequency: number, duration: number): void {
    if (!this.soundEnabled || !this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = 'square';

    gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  private playLineClearSound(): void {
    if (!this.soundEnabled || !this.audioContext) return;

    const notes = [523, 659, 784, 1047];
    notes.forEach((frequency, index) => {
      setTimeout(() => {
        this.playTone(frequency, 0.2);
      }, index * 50);
    });
  }

  private playGameOverSound(): void {
    if (!this.soundEnabled || !this.audioContext) return;

    const notes = [400, 350, 300, 250];
    notes.forEach((frequency, index) => {
      setTimeout(() => {
        this.playTone(frequency, 0.3);
      }, index * 100);
    });
  }

  private playLevelUpSound(): void {
    if (!this.soundEnabled || !this.audioContext) return;

    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((frequency, index) => {
      setTimeout(() => {
        this.playTone(frequency, 0.15);
      }, index * 80);
    });
  }

  public playSound(soundName: keyof SoundEffects): void {
    if (this.sounds[soundName]) {
      this.sounds[soundName]();
    }
  }

  public toggleSound(): boolean {
    this.soundEnabled = !this.soundEnabled;
    return this.soundEnabled;
  }

  public isEnabled(): boolean {
    return this.soundEnabled;
  }

  public resumeAudioContext(): void {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
}
