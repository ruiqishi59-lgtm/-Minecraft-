// Procedural 8-bit & ambient sound effects using Web Audio API
import { translateText } from '../i18nContext';
import { MusicTrackId } from '../types';

export interface MusicTrackMeta {
  id: MusicTrackId;
  title: string;
  subtitle: string;
  badge: string;
}

export const MUSIC_TRACKS: MusicTrackMeta[] = [
  {
    id: 'sakura_garden',
    title: '和風櫻庭輕音樂',
    subtitle: '古箏・篠笛與暖琴交織的寧靜庭院旋律',
    badge: '預設'
  },
  {
    id: 'calm_piano',
    title: '晨曦微風鋼琴曲',
    subtitle: '溫潤慢板電鋼琴和弦與清晨雲霧聲景',
    badge: '舒緩'
  },
  {
    id: 'adventure_sky',
    title: '蒼穹冒險進行曲',
    subtitle: '明快開闊的馬林巴與長笛草原探險曲',
    badge: '冒險'
  },
  {
    id: 'starlight_ambient',
    title: '星夜以太夢境',
    subtitle: '空靈鐘琴與深邃星海漂浮氛圍樂',
    badge: '夢幻'
  },
  {
    id: 'retro_chiptune',
    title: '8-Bit 像素派對',
    subtitle: '輕快復古方波與三角波遊戲機旋律',
    badge: '復古'
  },
  {
    id: 'midnight_needle',
    title: '真夜中の針 (精選主題曲)',
    subtitle: '施睿騏經典原創主題曲循環播放',
    badge: '主題曲'
  }
];

const FEATURED_TRACK_URL = '/assets/aistudio/credits_midnight_needle.m4a';
const FEATURED_TRACK_FALLBACK_URL = '/assets/aistudio/____-_______-_1796166043063_2026-12-02_07_01_775fbb71.mp4';

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterVolume: number = 0.8;
  private musicVolume: number = 0.55;
  private musicEnabled: boolean = true;
  private masterGainNode: GainNode | null = null;
  private musicGainNode: GainNode | null = null;
  private rainGainNode: GainNode | null = null;
  private rainSourceNode: AudioNode | null = null;

  // Ambient Environment Soundscape State
  private ambientGainNode: GainNode | null = null;
  private ambientFilterNode: BiquadFilterNode | null = null;
  private ambientSourceNode: AudioBufferSourceNode | null = null;
  private ambientAllowed: boolean = false;
  private nextAmbientCueTime: number = 0;
  private lastRainIntensity: number = 0;

  // Cached noise buffers to avoid per-frame / per-step allocations
  private cachedWhiteNoiseBuffer: AudioBuffer | null = null;
  private cachedPinkNoiseBuffer: AudioBuffer | null = null;

  // Featured Media Track State («真夜中の針» — 施睿騏 for Credits & Jukebox)
  private featuredAudioEl: HTMLAudioElement | null = null;
  private featuredBlobUrl: string | null = null;
  private featuredPreloadPromise: Promise<void> | null = null;
  private featuredPlayPending: Promise<void> | null = null;
  private featuredRecoveryTimer: number | null = null;
  private featuredRequestSeq: number = 0;
  private featuredUsedFallback: boolean = false;
  private isBgmPlaying: boolean = false;
  private isCreditsMusicPlaying: boolean = false;

  // Background Music Loop State
  private currentBgmTrack: MusicTrackId = 'sakura_garden';
  private bgmBusGain: GainNode | null = null;
  private bgmFilterNode: BiquadFilterNode | null = null;
  private bgmTimer: number | null = null;
  private bgmMeasureIndex: number = 0;
  private nextBgmMeasureTime: number = 0;
  private autoUnlockAttached: boolean = false;

  // Grand Japanese Shrine Music (日式宏偉神社雅樂) Proximity State (7-block radius)
  private isNearShrine: boolean = false;
  private shrineBusGain: GainNode | null = null;
  private shrineFilterNode: BiquadFilterNode | null = null;
  private shrineTimer: number | null = null;
  private shrineMeasureIndex: number = 0;
  private nextShrineMeasureTime: number = 0;

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();

      this.masterGainNode = this.ctx.createGain();
      this.masterGainNode.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
      this.masterGainNode.connect(this.ctx.destination);

      this.musicGainNode = this.ctx.createGain();
      const currentMusicVol = this.musicEnabled ? this.musicVolume : 0;
      this.musicGainNode.gain.setValueAtTime(currentMusicVol, this.ctx.currentTime);
      this.musicGainNode.connect(this.masterGainNode);

      this.ctx.addEventListener('statechange', () => {
        if (this.ctx?.state === 'running') {
          this.syncLightBgmPlaybackState();
        }
      });

      if (typeof window !== 'undefined') {
        window.setTimeout(() => {
          this.preloadFeaturedTrack();
        }, 1800);
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private ensureLightBgmBus() {
    if (!this.ctx || !this.musicGainNode) return;
    if (this.bgmBusGain && this.bgmFilterNode) return;

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0, this.ctx.currentTime);

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(2350, this.ctx.currentTime);
    lowpass.Q.setValueAtTime(0.65, this.ctx.currentTime);

    // Warm dry path
    const dryGain = this.ctx.createGain();
    dryGain.gain.setValueAtTime(0.86, this.ctx.currentTime);

    // Spacious gentle room echo for soothing felt-piano sustain
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.41, this.ctx.currentTime);
    const echoFilter = this.ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.setValueAtTime(1320, this.ctx.currentTime);
    const feedback = this.ctx.createGain();
    feedback.gain.setValueAtTime(0.24, this.ctx.currentTime);
    const wetGain = this.ctx.createGain();
    wetGain.gain.setValueAtTime(0.28, this.ctx.currentTime);

    bus.connect(lowpass);
    lowpass.connect(dryGain);
    dryGain.connect(this.musicGainNode);

    lowpass.connect(delay);
    delay.connect(echoFilter);
    echoFilter.connect(feedback);
    feedback.connect(delay);
    echoFilter.connect(wetGain);
    wetGain.connect(this.musicGainNode);

    this.bgmBusGain = bus;
    this.bgmFilterNode = lowpass;
  }

  private ensureShrineBgmBus() {
    if (!this.ctx || !this.musicGainNode) return;
    if (this.shrineBusGain && this.shrineFilterNode) return;

    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0, this.ctx.currentTime);

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(3400, this.ctx.currentTime);
    lowpass.Q.setValueAtTime(0.6, this.ctx.currentTime);

    const dryGain = this.ctx.createGain();
    dryGain.gain.setValueAtTime(0.84, this.ctx.currentTime);

    // Grand Shrine hall dual-tap acoustic reverb
    const delayA = this.ctx.createDelay(1.0);
    delayA.delayTime.setValueAtTime(0.31, this.ctx.currentTime);
    const delayB = this.ctx.createDelay(1.0);
    delayB.delayTime.setValueAtTime(0.53, this.ctx.currentTime);

    const reverbFilter = this.ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.setValueAtTime(2100, this.ctx.currentTime);

    const feedback = this.ctx.createGain();
    feedback.gain.setValueAtTime(0.3, this.ctx.currentTime);

    const wetGain = this.ctx.createGain();
    wetGain.gain.setValueAtTime(0.34, this.ctx.currentTime);

    bus.connect(lowpass);
    lowpass.connect(dryGain);
    dryGain.connect(this.musicGainNode);

    lowpass.connect(delayA);
    lowpass.connect(delayB);
    delayA.connect(reverbFilter);
    delayB.connect(reverbFilter);
    reverbFilter.connect(feedback);
    feedback.connect(delayA);
    reverbFilter.connect(wetGain);
    wetGain.connect(this.musicGainNode);

    this.shrineBusGain = bus;
    this.shrineFilterNode = lowpass;
  }

  private preloadFeaturedTrack() {
    if (typeof window === 'undefined' || this.featuredBlobUrl || this.featuredPreloadPromise) return;
    this.featuredPreloadPromise = (async () => {
      try {
        let res = await fetch(FEATURED_TRACK_URL, { cache: 'force-cache' });
        if (!res.ok) {
          res = await fetch(FEATURED_TRACK_FALLBACK_URL, { cache: 'force-cache' });
        }
        if (!res.ok) return;
        const blob = await res.blob();
        if (!blob || blob.size < 1024) return;
        this.featuredBlobUrl = URL.createObjectURL(blob);
        // Upgrade src ONLY if audio exists and is completely idle/paused so playing audio never jumps
        if (
          this.featuredAudioEl &&
          this.featuredAudioEl.paused &&
          !this.featuredPlayPending &&
          !this.shouldPlayFeaturedTrack() &&
          this.featuredAudioEl.src !== this.featuredBlobUrl
        ) {
          this.featuredAudioEl.src = this.featuredBlobUrl;
          this.featuredAudioEl.load();
        }
      } catch {
        // Streaming URL remains active if background preload fails
      }
    })();
  }

  private shouldPlayFeaturedTrack(): boolean {
    if (this.isCreditsMusicPlaying) {
      return !this.isMuted && this.masterVolume > 0;
    }
    if (this.jukeboxMode === 'featured_song') {
      return !this.isMuted && this.masterVolume > 0;
    }
    if (this.currentBgmTrack === 'midnight_needle' && this.canPlayAmbientMusic()) {
      return true;
    }
    return false;
  }

  private clearFeaturedRecoveryTimer() {
    if (this.featuredRecoveryTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.featuredRecoveryTimer);
      this.featuredRecoveryTimer = null;
    }
  }

  private scheduleFeaturedRecovery(delayMs: number = 220) {
    if (typeof window === 'undefined') return;
    this.clearFeaturedRecoveryTimer();
    this.featuredRecoveryTimer = window.setTimeout(() => {
      this.featuredRecoveryTimer = null;
      if (!this.shouldPlayFeaturedTrack()) return;
      const audio = this.featuredAudioEl;
      if (audio && audio.paused && !this.featuredPlayPending && !document.hidden) {
        this.safePlayFeaturedAudio(audio);
      }
    }, delayMs);
  }

  private safePlayFeaturedAudio(audio: HTMLAudioElement) {
    this.clearFeaturedRecoveryTimer();
    if (!this.shouldPlayFeaturedTrack()) return;
    if (this.featuredPlayPending) return;

    // Upgrade to cached Blob URL cleanly before starting playback from 0
    if (
      audio.paused &&
      this.featuredBlobUrl &&
      !audio.src.startsWith('blob:') &&
      audio.currentTime < 0.05
    ) {
      audio.src = this.featuredBlobUrl;
    }

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        let pendingRef: Promise<void> | null = null;
        pendingRef = playPromise.then(
          () => {
            if (this.featuredPlayPending === pendingRef) {
              this.featuredPlayPending = null;
            }
            if (!this.shouldPlayFeaturedTrack() && !audio.paused) {
              audio.pause();
            }
          },
          () => {
            if (this.featuredPlayPending === pendingRef) {
              this.featuredPlayPending = null;
            }
            // Retry cleanly on transient interruption if still playing Credits
            if (this.shouldPlayFeaturedTrack() && !document.hidden) {
              this.scheduleFeaturedRecovery(350);
            }
          }
        );
        this.featuredPlayPending = pendingRef;
      }
    } catch {
      // Browser autoplay policy may defer until next user gesture
    }
  }

  private ensureFeaturedAudioEl(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.featuredAudioEl) {
      const initialSrc =
        this.featuredBlobUrl ||
        (this.featuredUsedFallback ? FEATURED_TRACK_FALLBACK_URL : FEATURED_TRACK_URL);
      const audio = new Audio(initialSrc);
      audio.loop = true;
      audio.preload = 'auto';

      audio.addEventListener('ended', () => {
        if (this.shouldPlayFeaturedTrack()) {
          try {
            audio.currentTime = 0;
          } catch {}
          this.safePlayFeaturedAudio(audio);
        }
      });

      audio.addEventListener('pause', () => {
        // Recover seamlessly from unexpected browser stalls/focus pauses without resetting timestamp
        if (this.shouldPlayFeaturedTrack() && !this.featuredPlayPending) {
          this.scheduleFeaturedRecovery(200);
        }
      });

      audio.addEventListener('canplay', () => {
        if (this.shouldPlayFeaturedTrack() && audio.paused && !this.featuredPlayPending) {
          this.safePlayFeaturedAudio(audio);
        }
      });

      audio.addEventListener('error', () => {
        if (audio.src.startsWith('blob:')) {
          this.featuredBlobUrl = null;
          audio.src = FEATURED_TRACK_URL;
          if (this.shouldPlayFeaturedTrack()) {
            this.safePlayFeaturedAudio(audio);
          }
          return;
        }
        if (!this.featuredUsedFallback) {
          this.featuredUsedFallback = true;
          audio.src = FEATURED_TRACK_FALLBACK_URL;
          if (this.shouldPlayFeaturedTrack()) {
            this.safePlayFeaturedAudio(audio);
          }
        }
      });

      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden && this.shouldPlayFeaturedTrack() && audio.paused && !this.featuredPlayPending) {
            this.safePlayFeaturedAudio(audio);
          }
        });
      }

      this.featuredAudioEl = audio;
    }
    this.preloadFeaturedTrack();
    return this.featuredAudioEl;
  }

  private canPlayAmbientMusic(): boolean {
    return (
      this.isBgmPlaying &&
      this.musicEnabled &&
      !this.isMuted &&
      this.masterVolume > 0 &&
      this.musicVolume > 0 &&
      !this.isCreditsMusicPlaying &&
      this.jukeboxMode === 'idle' &&
      !this.isSharouPlaying
    );
  }

  private shouldPlayLightBgm(): boolean {
    return (
      this.canPlayAmbientMusic() &&
      !this.isNearShrine &&
      this.currentBgmTrack !== 'midnight_needle'
    );
  }

  private shouldPlayShrineBgm(): boolean {
    return this.canPlayAmbientMusic() && this.isNearShrine;
  }

  public setNearShrine(near: boolean) {
    if (this.isNearShrine === near) return;
    this.isNearShrine = near;
    if (near) {
      // Always start grand shrine phrase cleanly from the ceremonial opening Taiko & Koto sweep
      this.shrineMeasureIndex = 0;
    }
    this.syncLightBgmPlaybackState();
  }

  private syncLightBgmPlaybackState() {
    const lightActive = this.shouldPlayLightBgm();
    const shrineActive = this.shouldPlayShrineBgm();

    if (lightActive) {
      if (this.ctx && this.ctx.state === 'running') {
        this.ensureLightBgmBus();
        if (this.bgmBusGain) {
          const now = this.ctx.currentTime;
          this.bgmBusGain.gain.cancelScheduledValues(now);
          this.bgmBusGain.gain.setTargetAtTime(0.38, now, 0.45);
        }
        if (this.bgmTimer === null) {
          this.nextBgmMeasureTime = this.ctx.currentTime + 0.12;
          this.scheduleLightBgmLoop();
        }
      }
    } else {
      if (this.bgmTimer !== null) {
        window.clearTimeout(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (this.bgmBusGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.bgmBusGain.gain.cancelScheduledValues(now);
        this.bgmBusGain.gain.setTargetAtTime(0, now, 0.35);
      }
    }

    if (shrineActive) {
      if (this.ctx && this.ctx.state === 'running') {
        this.ensureShrineBgmBus();
        if (this.shrineBusGain) {
          const now = this.ctx.currentTime;
          this.shrineBusGain.gain.cancelScheduledValues(now);
          this.shrineBusGain.gain.setTargetAtTime(0.62, now, 0.32);
        }
        if (this.shrineTimer === null) {
          this.nextShrineMeasureTime = this.ctx.currentTime + 0.08;
          this.scheduleShrineBgmLoop();
        }
      }
    } else {
      if (this.shrineTimer !== null) {
        window.clearTimeout(this.shrineTimer);
        this.shrineTimer = null;
      }
      if (this.shrineBusGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.shrineBusGain.gain.cancelScheduledValues(now);
        this.shrineBusGain.gain.setTargetAtTime(0, now, 0.45);
      }
    }
  }

  private syncFeaturedAudioState(resetTime: boolean = false) {
    this.syncLightBgmPlaybackState();

    const audio = this.ensureFeaturedAudioEl();
    if (!audio) return;

    let targetVolume = 0;
    const shouldPlay = this.shouldPlayFeaturedTrack();

    if (this.isCreditsMusicPlaying && shouldPlay) {
      targetVolume = Math.max(0.35, Math.min(1, this.masterVolume * Math.max(0.65, this.musicVolume)));
    } else if (this.jukeboxMode === 'featured_song' && shouldPlay) {
      targetVolume = Math.max(0.4, Math.min(1, this.masterVolume * Math.max(0.6, this.musicVolume * 0.85)));
    } else if (this.currentBgmTrack === 'midnight_needle' && shouldPlay) {
      targetVolume = Math.max(0.05, Math.min(1, this.masterVolume * this.musicVolume));
    }

    audio.volume = Math.max(0, Math.min(1, targetVolume));
    if (resetTime && audio.readyState >= 1 && audio.currentTime > 0.05) {
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore seek error before metadata loads
      }
    }

    if (shouldPlay) {
      if (audio.paused) {
        this.safePlayFeaturedAudio(audio);
      }
    } else {
      this.clearFeaturedRecoveryTimer();
      if (!audio.paused && !this.featuredPlayPending) {
        audio.pause();
      }
    }
  }

  public async unlockAudio(skipFeaturedSync: boolean = false): Promise<boolean> {
    this.initCtx();
    let unlocked = true;
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (err) {
        console.warn('AudioContext resume failed:', err);
        unlocked = false;
      }
    }
    if (!skipFeaturedSync) {
      this.syncFeaturedAudioState(false);
    }
    return unlocked;
  }

  public isAudioReady(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGainNode && this.ctx) {
      this.masterGainNode.gain.setValueAtTime(muted ? 0 : this.masterVolume, this.ctx.currentTime);
    }
    this.syncFeaturedAudioState(false);
  }

  public setMasterVolume(volPercent: number) {
    this.masterVolume = Math.max(0, Math.min(1, volPercent / 100));
    if (this.masterGainNode && this.ctx && !this.isMuted) {
      this.masterGainNode.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
    }
    this.syncFeaturedAudioState(false);
  }

  public getMasterVolume(): number {
    return Math.round(this.masterVolume * 100);
  }

  public setMusicVolume(volPercent: number) {
    this.musicVolume = Math.max(0, Math.min(1, volPercent / 100));
    if (this.musicGainNode && this.ctx) {
      const vol = this.musicEnabled ? this.musicVolume : 0;
      this.musicGainNode.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.1);
    }
    this.syncFeaturedAudioState(false);
  }

  public getMusicVolume(): number {
    return Math.round(this.musicVolume * 100);
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.musicGainNode && this.ctx) {
      const vol = enabled ? this.musicVolume : 0;
      this.musicGainNode.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.2);
    }
    if (enabled && !this.isBgmPlaying) {
      this.startBGM();
    } else {
      this.syncFeaturedAudioState(false);
    }
  }

  public isMusicOn(): boolean {
    return this.musicEnabled;
  }

  // ==========================================
  // JAPANESE LIGHT BACKGROUND MUSIC (貼近日式：櫻庭古箏、篠笛與柔琴輕音樂)
  // ==========================================
  private attachAutoUnlockListener() {
    if (this.autoUnlockAttached || typeof window === 'undefined') return;
    if (this.ctx && this.ctx.state === 'running') return;
    this.autoUnlockAttached = true;

    const handleGesture = () => {
      void this.unlockAudio().then((ready) => {
        if (ready && this.ctx?.state === 'running') {
          window.removeEventListener('pointerdown', handleGesture, true);
          window.removeEventListener('keydown', handleGesture, true);
          this.autoUnlockAttached = false;
        }
      });
    };

    window.addEventListener('pointerdown', handleGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleGesture, { capture: true, passive: true });
  }

  public startBGM() {
    this.isBgmPlaying = true;
    this.attachAutoUnlockListener();
    this.syncFeaturedAudioState(false);
  }

  public stopBGM() {
    this.isBgmPlaying = false;
    this.syncFeaturedAudioState(false);
  }

  public getBgmTrack(): MusicTrackId {
    return this.currentBgmTrack;
  }

  public setBgmTrack(trackId: MusicTrackId) {
    const valid = MUSIC_TRACKS.some((t) => t.id === trackId) ? trackId : 'sakura_garden';
    if (this.currentBgmTrack === valid) return;
    this.currentBgmTrack = valid;
    this.bgmMeasureIndex = 0;

    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.ctx) {
      this.nextBgmMeasureTime = this.ctx.currentTime + 0.1;
    }
    this.syncFeaturedAudioState(valid === 'midnight_needle');
  }

  private playLightPadNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.bgmBusGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0005, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(1.4, duration * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration);

    osc.connect(gain);
    gain.connect(this.bgmBusGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  // Silk-string Koto pluck synthesis (warm plucked attack + wooden decay)
  private playKotoNote(freq: number, startTime: number, duration: number, peakGain: number, targetBus?: GainNode | null) {
    const bus = targetBus || this.bgmBusGain;
    if (!this.ctx || !bus) return;

    const fundOsc = this.ctx.createOscillator();
    const overOsc = this.ctx.createOscillator();
    const pluckFilter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();

    fundOsc.type = 'triangle';
    fundOsc.frequency.setValueAtTime(freq, startTime);

    // Koto harmonic shimmer on attack
    overOsc.type = 'sine';
    overOsc.frequency.setValueAtTime(freq * 2, startTime);

    pluckFilter.type = 'lowpass';
    pluckFilter.frequency.setValueAtTime(Math.min(4800, freq * 5.5), startTime);
    pluckFilter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.6), startTime + Math.min(0.65, duration * 0.4));

    gain.gain.setValueAtTime(0.0008, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    overGain.gain.setValueAtTime(0.0005, startTime);
    overGain.gain.linearRampToValueAtTime(peakGain * 0.32, startTime + 0.009);
    overGain.gain.exponentialRampToValueAtTime(0.0005, startTime + Math.min(0.55, duration * 0.3));

    fundOsc.connect(pluckFilter);
    pluckFilter.connect(gain);
    gain.connect(bus);

    overOsc.connect(overGain);
    overGain.connect(bus);

    fundOsc.start(startTime);
    fundOsc.stop(startTime + duration + 0.06);
    overOsc.start(startTime);
    overOsc.stop(startTime + Math.min(0.65, duration * 0.34) + 0.04);
  }

  // Gentle Shinobue / Shakuhachi bamboo flute voice with subtle expressive vibrato
  private playShinobueNote(freq: number, startTime: number, duration: number, peakGain: number, targetBus?: GainNode | null) {
    const bus = targetBus || this.bgmBusGain;
    if (!this.ctx || !bus) return;

    const osc = this.ctx.createOscillator();
    const breathOsc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();
    const breathGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.992, startTime);
    osc.frequency.linearRampToValueAtTime(freq, startTime + 0.14);

    breathOsc.type = 'triangle';
    breathOsc.frequency.setValueAtTime(freq * 2, startTime);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(4.9, startTime);
    lfoGain.gain.setValueAtTime(0, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.0065, startTime + Math.min(0.6, duration * 0.45));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0005, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.24, duration * 0.25));
    gain.gain.setValueAtTime(peakGain * 0.92, startTime + Math.max(0.28, duration * 0.65));
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration);

    breathGain.gain.setValueAtTime(0.0002, startTime);
    breathGain.gain.linearRampToValueAtTime(peakGain * 0.08, startTime + 0.18);
    breathGain.gain.exponentialRampToValueAtTime(0.0002, startTime + duration * 0.85);

    osc.connect(gain);
    gain.connect(bus);
    breathOsc.connect(breathGain);
    breathGain.connect(bus);

    osc.start(startTime);
    breathOsc.start(startTime);
    lfo.start(startTime);
    osc.stop(startTime + duration + 0.05);
    breathOsc.stop(startTime + duration + 0.05);
    lfo.stop(startTime + duration + 0.05);
  }

  private getTrackBeatSec(trackId: MusicTrackId): number {
    switch (trackId) {
      case 'calm_piano':
        return 0.84;
      case 'adventure_sky':
        return 0.56;
      case 'starlight_ambient':
        return 1.05;
      case 'retro_chiptune':
        return 0.44;
      case 'sakura_garden':
      default:
        return 0.9;
    }
  }

  private scheduleLightBgmLoop() {
    if (!this.shouldPlayLightBgm() || !this.ctx || this.ctx.state !== 'running') {
      this.bgmTimer = null;
      return;
    }

    const beatSec = this.getTrackBeatSec(this.currentBgmTrack);
    const measureDuration = beatSec * 4;
    const now = this.ctx.currentTime;
    if (this.nextBgmMeasureTime < now) {
      this.nextBgmMeasureTime = now + 0.08;
    }

    switch (this.currentBgmTrack) {
      case 'calm_piano':
        this.playCalmPianoMeasureAt(this.nextBgmMeasureTime, beatSec);
        break;
      case 'adventure_sky':
        this.playAdventureSkyMeasureAt(this.nextBgmMeasureTime, beatSec);
        break;
      case 'starlight_ambient':
        this.playStarlightMeasureAt(this.nextBgmMeasureTime, beatSec);
        break;
      case 'retro_chiptune':
        this.playRetroChiptuneMeasureAt(this.nextBgmMeasureTime, beatSec);
        break;
      case 'sakura_garden':
      default:
        this.playLightBgmMeasureAt(this.nextBgmMeasureTime, beatSec);
        break;
    }
    this.nextBgmMeasureTime += measureDuration;

    const delayMs = Math.max(150, Math.floor((this.nextBgmMeasureTime - this.ctx.currentTime - 0.35) * 1000));
    this.bgmTimer = window.setTimeout(() => {
      this.scheduleLightBgmLoop();
    }, delayMs);
  }

  private playLightBgmMeasureAt(baseTime: number, beatSec: number) {
    if (!this.ctx || !this.bgmBusGain) return;

    // 16-measure Japanese Pentatonic (Yo / Hirajoshi) Light Music: Koto + Shinobue + Open-5th Drone
    // D Yo Scale: D, E, G, A, B  |  A Hirajoshi colors: A, B, C, E, F / E, G, A, B, D
    const sections: Array<{
      pad: number[];
      koto: Array<{ beat: number; freq: number; dur: number; gain: number }>;
      flute: Array<{ beat: number; freq: number; dur: number; gain: number }>;
    }> = [
      // M1: Dsus2 open fifths
      {
        pad: [146.83, 220.0, 329.63], // D3, A3, E4
        koto: [
          { beat: 0.0, freq: 293.66, dur: 2.8, gain: 0.072 }, // D4
          { beat: 1.0, freq: 329.63, dur: 2.5, gain: 0.06 },  // E4
          { beat: 2.0, freq: 440.0, dur: 2.7, gain: 0.068 },  // A4
          { beat: 3.0, freq: 493.88, dur: 2.4, gain: 0.058 }  // B4
        ],
        flute: [
          { beat: 0.5, freq: 659.25, dur: 2.6, gain: 0.064 }, // E5
          { beat: 2.75, freq: 587.33, dur: 2.2, gain: 0.058 } // D5
        ]
      },
      // M2: Gsus2 / B
      {
        pad: [123.47, 196.0, 293.66], // B2, G3, D4
        koto: [
          { beat: 0.0, freq: 246.94, dur: 2.6, gain: 0.068 }, // B3
          { beat: 1.5, freq: 392.0, dur: 2.5, gain: 0.062 },  // G4
          { beat: 2.5, freq: 440.0, dur: 2.4, gain: 0.06 },   // A4
          { beat: 3.5, freq: 587.33, dur: 2.3, gain: 0.056 }  // D5
        ],
        flute: [
          { beat: 0.25, freq: 783.99, dur: 2.7, gain: 0.064 } // G5
        ]
      },
      // M3: Em7 (pentatonic E - G - A - B - D)
      {
        pad: [164.81, 246.94, 293.66], // E3, B3, D4
        koto: [
          { beat: 0.0, freq: 329.63, dur: 2.6, gain: 0.07 },  // E4
          { beat: 1.0, freq: 392.0, dur: 2.4, gain: 0.062 },  // G4
          { beat: 2.0, freq: 493.88, dur: 2.6, gain: 0.066 }, // B4
          { beat: 3.25, freq: 440.0, dur: 2.2, gain: 0.055 }  // A4
        ],
        flute: [
          { beat: 0.5, freq: 659.25, dur: 2.4, gain: 0.062 }, // E5
          { beat: 2.25, freq: 783.99, dur: 2.5, gain: 0.064 } // G5
        ]
      },
      // M4: Asus4 -> A5
      {
        pad: [110.0, 220.0, 329.63], // A2, A3, E4
        koto: [
          { beat: 0.0, freq: 220.0, dur: 2.9, gain: 0.072 },  // A3
          { beat: 1.5, freq: 293.66, dur: 2.5, gain: 0.06 },  // D4
          { beat: 2.75, freq: 329.63, dur: 2.4, gain: 0.062 } // E4
        ],
        flute: [
          { beat: 0.0, freq: 880.0, dur: 2.8, gain: 0.062 },  // A5
          { beat: 2.25, freq: 659.25, dur: 2.6, gain: 0.058 } // E5
        ]
      },
      // M5: Bm7 / Sakura breeze
      {
        pad: [123.47, 196.0, 329.63], // B2, G3, E4
        koto: [
          { beat: 0.0, freq: 246.94, dur: 2.7, gain: 0.068 }, // B3
          { beat: 1.0, freq: 329.63, dur: 2.4, gain: 0.058 }, // E4
          { beat: 2.0, freq: 440.0, dur: 2.5, gain: 0.064 },  // A4
          { beat: 3.0, freq: 587.33, dur: 2.4, gain: 0.06 }   // D5
        ],
        flute: [
          { beat: 1.0, freq: 587.33, dur: 2.6, gain: 0.062 }  // D5
        ]
      },
      // M6: G6sus2
      {
        pad: [196.0, 293.66, 329.63], // G3, D4, E4
        koto: [
          { beat: 0.0, freq: 196.0, dur: 2.8, gain: 0.07 },   // G3
          { beat: 1.25, freq: 293.66, dur: 2.4, gain: 0.06 }, // D4
          { beat: 2.5, freq: 392.0, dur: 2.5, gain: 0.064 }   // G4
        ],
        flute: [
          { beat: 0.5, freq: 493.88, dur: 2.3, gain: 0.06 },  // B4
          { beat: 2.25, freq: 659.25, dur: 2.7, gain: 0.064 } // E5
        ]
      },
      // M7: Dadd9 cadence
      {
        pad: [146.83, 220.0, 329.63],
        koto: [
          { beat: 0.0, freq: 293.66, dur: 3.0, gain: 0.072 }, // D4
          { beat: 1.5, freq: 440.0, dur: 2.7, gain: 0.062 },  // A4
          { beat: 3.0, freq: 587.33, dur: 2.6, gain: 0.058 }  // D5
        ],
        flute: [
          { beat: 0.5, freq: 587.33, dur: 3.2, gain: 0.064 }  // D5
        ]
      },
      // M8: Gentle Zen garden pause (Ma / 間)
      {
        pad: [146.83, 220.0, 293.66],
        koto: [
          { beat: 1.75, freq: 659.25, dur: 2.8, gain: 0.052 }, // E5
          { beat: 3.0, freq: 587.33, dur: 2.8, gain: 0.05 }    // D5
        ],
        flute: []
      },
      // M9: Kyoto Hirajoshi gentle color (Am -> Fadd9 mood: A - B - C - E - F)
      {
        pad: [110.0, 164.81, 246.94], // A2, E3, B3
        koto: [
          { beat: 0.0, freq: 220.0, dur: 2.7, gain: 0.07 },  // A3
          { beat: 1.0, freq: 261.63, dur: 2.5, gain: 0.06 }, // C4
          { beat: 2.0, freq: 329.63, dur: 2.6, gain: 0.066 },// E4
          { beat: 3.0, freq: 349.23, dur: 2.4, gain: 0.058 } // F4
        ],
        flute: [
          { beat: 0.5, freq: 659.25, dur: 2.5, gain: 0.064 }, // E5
          { beat: 2.5, freq: 698.46, dur: 2.4, gain: 0.06 }   // F5
        ]
      },
      // M10: Fmaj7 (#11 / Japanese Hirajoshi release)
      {
        pad: [174.61, 220.0, 329.63], // F3, A3, E4
        koto: [
          { beat: 0.0, freq: 174.61, dur: 2.8, gain: 0.068 }, // F3
          { beat: 1.5, freq: 261.63, dur: 2.4, gain: 0.058 }, // C4
          { beat: 2.75, freq: 329.63, dur: 2.5, gain: 0.062 } // E4
        ],
        flute: [
          { beat: 0.25, freq: 659.25, dur: 2.6, gain: 0.064 }, // E5
          { beat: 2.25, freq: 523.25, dur: 2.5, gain: 0.058 }  // C5
        ]
      },
      // M11: Em7 (Yo bridge back to warmth)
      {
        pad: [164.81, 246.94, 329.63],
        koto: [
          { beat: 0.0, freq: 246.94, dur: 2.6, gain: 0.068 }, // B3
          { beat: 1.25, freq: 329.63, dur: 2.4, gain: 0.06 }, // E4
          { beat: 2.5, freq: 392.0, dur: 2.5, gain: 0.062 }   // G4
        ],
        flute: [
          { beat: 0.5, freq: 493.88, dur: 2.7, gain: 0.062 }, // B4
          { beat: 2.5, freq: 587.33, dur: 2.5, gain: 0.06 }   // D5
        ]
      },
      // M12: A9sus4
      {
        pad: [110.0, 196.0, 293.66],
        koto: [
          { beat: 0.0, freq: 220.0, dur: 2.8, gain: 0.07 },
          { beat: 1.5, freq: 329.63, dur: 2.5, gain: 0.06 },
          { beat: 2.75, freq: 440.0, dur: 2.4, gain: 0.062 }
        ],
        flute: [
          { beat: 0.25, freq: 659.25, dur: 3.1, gain: 0.064 }
        ]
      },
      // M13: Gmaj9sus2
      {
        pad: [196.0, 293.66, 440.0],
        koto: [
          { beat: 0.0, freq: 196.0, dur: 2.7, gain: 0.068 },
          { beat: 1.0, freq: 293.66, dur: 2.5, gain: 0.06 },
          { beat: 2.25, freq: 392.0, dur: 2.5, gain: 0.062 }
        ],
        flute: [
          { beat: 0.5, freq: 783.99, dur: 2.5, gain: 0.064 }, // G5
          { beat: 2.25, freq: 880.0, dur: 2.4, gain: 0.06 }   // A5
        ]
      },
      // M14: A5 / E
      {
        pad: [164.81, 220.0, 329.63],
        koto: [
          { beat: 0.0, freq: 329.63, dur: 2.7, gain: 0.068 },
          { beat: 1.5, freq: 440.0, dur: 2.5, gain: 0.062 },
          { beat: 2.75, freq: 493.88, dur: 2.4, gain: 0.058 }
        ],
        flute: [
          { beat: 0.25, freq: 659.25, dur: 2.8, gain: 0.064 },
          { beat: 2.25, freq: 587.33, dur: 2.5, gain: 0.058 }
        ]
      },
      // M15: Dsus2 gentle home resolution
      {
        pad: [146.83, 220.0, 329.63],
        koto: [
          { beat: 0.0, freq: 293.66, dur: 3.2, gain: 0.072 },
          { beat: 1.5, freq: 440.0, dur: 2.9, gain: 0.062 },
          { beat: 2.75, freq: 587.33, dur: 2.8, gain: 0.058 }
        ],
        flute: [
          { beat: 0.5, freq: 587.33, dur: 3.4, gain: 0.064 }
        ]
      },
      // M16: Quiet blossom drift (open 5th breath)
      {
        pad: [146.83, 220.0, 440.0],
        koto: [
          { beat: 1.5, freq: 659.25, dur: 3.0, gain: 0.048 },
          { beat: 3.0, freq: 587.33, dur: 3.0, gain: 0.05 }
        ],
        flute: []
      }
    ];

    const measure = sections[this.bgmMeasureIndex % sections.length];
    this.bgmMeasureIndex++;

    for (const freq of measure.pad) {
      this.playLightPadNote(freq, baseTime, beatSec * 3.9, 0.02);
    }

    for (const note of measure.koto) {
      const t = baseTime + note.beat * beatSec;
      this.playKotoNote(note.freq, t, note.dur, note.gain);
    }

    for (const note of measure.flute) {
      const t = baseTime + note.beat * beatSec;
      this.playShinobueNote(note.freq, t, note.dur, note.gain);
    }
  }

  private playWarmPianoNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.bgmBusGain) return;
    const osc = this.ctx.createOscillator();
    const harm = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const harmGain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2600, freq * 4), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.4), startTime + Math.min(1.2, duration * 0.6));

    gain.gain.setValueAtTime(0.0005, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0006, startTime + duration);

    harmGain.gain.setValueAtTime(0.0004, startTime);
    harmGain.gain.linearRampToValueAtTime(peakGain * 0.28, startTime + 0.015);
    harmGain.gain.exponentialRampToValueAtTime(0.0004, startTime + Math.min(0.8, duration * 0.45));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmBusGain);
    harm.connect(harmGain);
    harmGain.connect(this.bgmBusGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
    harm.start(startTime);
    harm.stop(startTime + Math.min(0.85, duration * 0.5) + 0.04);
  }

  private playMarimbaNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.bgmBusGain) return;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const subGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(freq * 4, startTime);

    gain.gain.setValueAtTime(0.0008, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0006, startTime + duration);

    subGain.gain.setValueAtTime(0.0004, startTime);
    subGain.gain.linearRampToValueAtTime(peakGain * 0.16, startTime + 0.005);
    subGain.gain.exponentialRampToValueAtTime(0.0004, startTime + Math.min(0.14, duration * 0.25));

    osc.connect(gain);
    gain.connect(this.bgmBusGain);
    sub.connect(subGain);
    subGain.connect(this.bgmBusGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
    sub.start(startTime);
    sub.stop(startTime + Math.min(0.18, duration * 0.3) + 0.02);
  }

  private playCelestaBellNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.bgmBusGain) return;
    const osc = this.ctx.createOscillator();
    const shimmer = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const shimmerGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 2.004, startTime);

    gain.gain.setValueAtTime(0.0004, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0004, startTime + duration);

    shimmerGain.gain.setValueAtTime(0.0002, startTime);
    shimmerGain.gain.linearRampToValueAtTime(peakGain * 0.35, startTime + 0.03);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0002, startTime + duration * 0.75);

    osc.connect(gain);
    gain.connect(this.bgmBusGain);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(this.bgmBusGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
    shimmer.start(startTime);
    shimmer.stop(startTime + duration * 0.8 + 0.05);
  }

  private playChiptuneNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    wave: OscillatorType = 'square'
  ) {
    if (!this.ctx || !this.bgmBusGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(wave === 'square' ? 1950 : 1400, startTime);

    gain.gain.setValueAtTime(0.0005, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    gain.gain.setValueAtTime(peakGain * 0.78, startTime + Math.max(0.02, duration * 0.65));
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmBusGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private playCalmPianoMeasureAt(baseTime: number, beatSec: number) {
    if (!this.ctx || !this.bgmBusGain) return;
    // Cmaj7 -> Am9 -> Fmaj7 -> G6 -> Em7 -> Dm9 -> Fmaj7 -> Cmaj9
    const measures: Array<{
      pad: number[];
      keys: Array<{ beat: number; freq: number; dur: number; gain: number }>;
    }> = [
      {
        pad: [130.81, 196.0, 246.94],
        keys: [
          { beat: 0.0, freq: 261.63, dur: 2.6, gain: 0.075 },
          { beat: 1.0, freq: 329.63, dur: 2.2, gain: 0.062 },
          { beat: 2.0, freq: 392.0, dur: 2.4, gain: 0.068 },
          { beat: 2.5, freq: 493.88, dur: 2.4, gain: 0.066 },
          { beat: 3.25, freq: 523.25, dur: 2.0, gain: 0.06 }
        ]
      },
      {
        pad: [110.0, 164.81, 246.94],
        keys: [
          { beat: 0.0, freq: 220.0, dur: 2.6, gain: 0.072 },
          { beat: 1.0, freq: 329.63, dur: 2.2, gain: 0.06 },
          { beat: 1.75, freq: 440.0, dur: 2.4, gain: 0.066 },
          { beat: 2.75, freq: 392.0, dur: 2.2, gain: 0.062 }
        ]
      },
      {
        pad: [174.61, 220.0, 261.63],
        keys: [
          { beat: 0.0, freq: 174.61, dur: 2.8, gain: 0.074 },
          { beat: 1.0, freq: 261.63, dur: 2.2, gain: 0.06 },
          { beat: 2.0, freq: 329.63, dur: 2.4, gain: 0.066 },
          { beat: 3.0, freq: 440.0, dur: 2.3, gain: 0.064 }
        ]
      },
      {
        pad: [196.0, 246.94, 293.66],
        keys: [
          { beat: 0.0, freq: 196.0, dur: 2.6, gain: 0.072 },
          { beat: 1.0, freq: 293.66, dur: 2.3, gain: 0.062 },
          { beat: 2.0, freq: 392.0, dur: 2.4, gain: 0.066 },
          { beat: 3.0, freq: 329.63, dur: 2.2, gain: 0.058 }
        ]
      },
      {
        pad: [164.81, 246.94, 293.66],
        keys: [
          { beat: 0.0, freq: 246.94, dur: 2.5, gain: 0.07 },
          { beat: 1.25, freq: 329.63, dur: 2.3, gain: 0.062 },
          { beat: 2.25, freq: 493.88, dur: 2.5, gain: 0.066 },
          { beat: 3.25, freq: 440.0, dur: 2.0, gain: 0.058 }
        ]
      },
      {
        pad: [146.83, 220.0, 261.63],
        keys: [
          { beat: 0.0, freq: 293.66, dur: 2.5, gain: 0.072 },
          { beat: 1.0, freq: 349.23, dur: 2.2, gain: 0.06 },
          { beat: 2.0, freq: 440.0, dur: 2.4, gain: 0.064 },
          { beat: 3.0, freq: 392.0, dur: 2.2, gain: 0.058 }
        ]
      },
      {
        pad: [174.61, 220.0, 329.63],
        keys: [
          { beat: 0.0, freq: 261.63, dur: 2.6, gain: 0.07 },
          { beat: 1.5, freq: 329.63, dur: 2.4, gain: 0.062 },
          { beat: 2.75, freq: 392.0, dur: 2.3, gain: 0.06 }
        ]
      },
      {
        pad: [130.81, 196.0, 293.66],
        keys: [
          { beat: 0.0, freq: 261.63, dur: 3.0, gain: 0.074 },
          { beat: 1.5, freq: 392.0, dur: 2.6, gain: 0.062 },
          { beat: 2.75, freq: 523.25, dur: 2.8, gain: 0.064 }
        ]
      }
    ];

    const m = measures[this.bgmMeasureIndex % measures.length];
    this.bgmMeasureIndex++;
    for (const f of m.pad) {
      this.playLightPadNote(f, baseTime, beatSec * 3.85, 0.022);
    }
    for (const k of m.keys) {
      this.playWarmPianoNote(k.freq, baseTime + k.beat * beatSec, k.dur, k.gain);
    }
  }

  private playAdventureSkyMeasureAt(baseTime: number, beatSec: number) {
    if (!this.ctx || !this.bgmBusGain) return;
    // Bright G major Mixolydian meadow adventure (G -> D -> Em -> C -> G -> D -> C -> D7sus4)
    const measures: Array<{
      pad: number[];
      marimba: Array<{ beat: number; freq: number; dur: number; gain: number }>;
      flute: Array<{ beat: number; freq: number; dur: number; gain: number }>;
    }> = [
      {
        pad: [196.0, 293.66],
        marimba: [
          { beat: 0.0, freq: 196.0, dur: 0.8, gain: 0.085 },
          { beat: 0.5, freq: 293.66, dur: 0.7, gain: 0.068 },
          { beat: 1.0, freq: 392.0, dur: 0.8, gain: 0.076 },
          { beat: 2.0, freq: 293.66, dur: 0.7, gain: 0.068 },
          { beat: 3.0, freq: 493.88, dur: 0.8, gain: 0.072 }
        ],
        flute: [
          { beat: 0.0, freq: 783.99, dur: 1.1, gain: 0.056 },
          { beat: 2.0, freq: 880.0, dur: 0.9, gain: 0.052 }
        ]
      },
      {
        pad: [146.83, 220.0],
        marimba: [
          { beat: 0.0, freq: 220.0, dur: 0.8, gain: 0.082 },
          { beat: 0.5, freq: 293.66, dur: 0.7, gain: 0.068 },
          { beat: 1.5, freq: 440.0, dur: 0.8, gain: 0.074 },
          { beat: 2.5, freq: 587.33, dur: 0.75, gain: 0.07 },
          { beat: 3.5, freq: 493.88, dur: 0.7, gain: 0.065 }
        ],
        flute: [{ beat: 0.5, freq: 739.99, dur: 1.3, gain: 0.055 }]
      },
      {
        pad: [164.81, 246.94],
        marimba: [
          { beat: 0.0, freq: 246.94, dur: 0.8, gain: 0.082 },
          { beat: 1.0, freq: 329.63, dur: 0.7, gain: 0.07 },
          { beat: 1.5, freq: 392.0, dur: 0.7, gain: 0.068 },
          { beat: 2.5, freq: 493.88, dur: 0.8, gain: 0.074 },
          { beat: 3.5, freq: 587.33, dur: 0.7, gain: 0.066 }
        ],
        flute: [
          { beat: 0.0, freq: 659.25, dur: 1.0, gain: 0.056 },
          { beat: 2.0, freq: 783.99, dur: 1.1, gain: 0.058 }
        ]
      },
      {
        pad: [130.81, 196.0],
        marimba: [
          { beat: 0.0, freq: 261.63, dur: 0.8, gain: 0.085 },
          { beat: 0.75, freq: 329.63, dur: 0.7, gain: 0.07 },
          { beat: 1.5, freq: 392.0, dur: 0.8, gain: 0.074 },
          { beat: 2.5, freq: 523.25, dur: 0.85, gain: 0.072 }
        ],
        flute: [{ beat: 1.0, freq: 659.25, dur: 1.4, gain: 0.056 }]
      },
      {
        pad: [196.0, 293.66],
        marimba: [
          { beat: 0.0, freq: 196.0, dur: 0.8, gain: 0.084 },
          { beat: 1.0, freq: 293.66, dur: 0.75, gain: 0.07 },
          { beat: 2.0, freq: 392.0, dur: 0.8, gain: 0.076 },
          { beat: 3.0, freq: 587.33, dur: 0.8, gain: 0.07 }
        ],
        flute: [
          { beat: 0.0, freq: 783.99, dur: 0.85, gain: 0.056 },
          { beat: 1.5, freq: 987.77, dur: 1.2, gain: 0.056 }
        ]
      },
      {
        pad: [130.81, 220.0],
        marimba: [
          { beat: 0.0, freq: 261.63, dur: 0.8, gain: 0.08 },
          { beat: 1.0, freq: 392.0, dur: 0.75, gain: 0.072 },
          { beat: 2.0, freq: 440.0, dur: 0.8, gain: 0.074 },
          { beat: 3.0, freq: 587.33, dur: 0.8, gain: 0.07 }
        ],
        flute: [{ beat: 0.5, freq: 880.0, dur: 1.4, gain: 0.054 }]
      }
    ];

    const m = measures[this.bgmMeasureIndex % measures.length];
    this.bgmMeasureIndex++;
    for (const f of m.pad) {
      this.playLightPadNote(f, baseTime, beatSec * 3.7, 0.018);
    }
    for (const n of m.marimba) {
      this.playMarimbaNote(n.freq, baseTime + n.beat * beatSec, n.dur, n.gain);
    }
    for (const fl of m.flute) {
      this.playShinobueNote(fl.freq, baseTime + fl.beat * beatSec, fl.dur, fl.gain);
    }
  }

  private playStarlightMeasureAt(baseTime: number, beatSec: number) {
    if (!this.ctx || !this.bgmBusGain) return;
    // Ethereal Lydian dreamscape: Fmaj7#11 -> Gadd9 -> Em9 -> Am11
    const measures: Array<{
      pad: number[];
      bells: Array<{ beat: number; freq: number; dur: number; gain: number }>;
    }> = [
      {
        pad: [174.61, 261.63, 329.63],
        bells: [
          { beat: 0.0, freq: 659.25, dur: 3.1, gain: 0.05 },
          { beat: 1.5, freq: 783.99, dur: 2.8, gain: 0.044 },
          { beat: 2.75, freq: 987.77, dur: 3.0, gain: 0.046 }
        ]
      },
      {
        pad: [196.0, 293.66, 369.99],
        bells: [
          { beat: 0.5, freq: 880.0, dur: 3.0, gain: 0.048 },
          { beat: 2.25, freq: 739.99, dur: 2.9, gain: 0.044 }
        ]
      },
      {
        pad: [164.81, 246.94, 329.63],
        bells: [
          { beat: 0.0, freq: 587.33, dur: 3.1, gain: 0.048 },
          { beat: 1.25, freq: 783.99, dur: 2.8, gain: 0.044 },
          { beat: 2.75, freq: 659.25, dur: 2.8, gain: 0.046 }
        ]
      },
      {
        pad: [110.0, 220.0, 293.66],
        bells: [
          { beat: 0.75, freq: 523.25, dur: 3.2, gain: 0.048 },
          { beat: 2.5, freq: 880.0, dur: 3.1, gain: 0.042 }
        ]
      }
    ];

    const m = measures[this.bgmMeasureIndex % measures.length];
    this.bgmMeasureIndex++;
    for (const f of m.pad) {
      this.playLightPadNote(f, baseTime, beatSec * 4.1, 0.025);
    }
    for (const b of m.bells) {
      this.playCelestaBellNote(b.freq, baseTime + b.beat * beatSec, b.dur, b.gain);
    }
  }

  private playRetroChiptuneMeasureAt(baseTime: number, beatSec: number) {
    if (!this.ctx || !this.bgmBusGain) return;
    // Upbeat 8-bit square lead + triangle bass arpeggio (C -> G -> Am -> F)
    const patterns: Array<{
      bass: Array<{ beat: number; freq: number }>;
      lead: Array<{ beat: number; freq: number; dur: number }>;
    }> = [
      {
        bass: [
          { beat: 0.0, freq: 130.81 },
          { beat: 1.0, freq: 196.0 },
          { beat: 2.0, freq: 130.81 },
          { beat: 3.0, freq: 196.0 }
        ],
        lead: [
          { beat: 0.0, freq: 523.25, dur: 0.34 },
          { beat: 0.5, freq: 659.25, dur: 0.34 },
          { beat: 1.0, freq: 783.99, dur: 0.42 },
          { beat: 2.0, freq: 659.25, dur: 0.34 },
          { beat: 2.5, freq: 587.33, dur: 0.34 },
          { beat: 3.0, freq: 523.25, dur: 0.45 }
        ]
      },
      {
        bass: [
          { beat: 0.0, freq: 98.0 },
          { beat: 1.0, freq: 146.83 },
          { beat: 2.0, freq: 98.0 },
          { beat: 3.0, freq: 146.83 }
        ],
        lead: [
          { beat: 0.0, freq: 587.33, dur: 0.34 },
          { beat: 0.5, freq: 659.25, dur: 0.34 },
          { beat: 1.0, freq: 783.99, dur: 0.42 },
          { beat: 2.0, freq: 880.0, dur: 0.36 },
          { beat: 2.75, freq: 783.99, dur: 0.34 },
          { beat: 3.5, freq: 659.25, dur: 0.34 }
        ]
      },
      {
        bass: [
          { beat: 0.0, freq: 110.0 },
          { beat: 1.0, freq: 164.81 },
          { beat: 2.0, freq: 110.0 },
          { beat: 3.0, freq: 164.81 }
        ],
        lead: [
          { beat: 0.0, freq: 659.25, dur: 0.34 },
          { beat: 0.5, freq: 783.99, dur: 0.34 },
          { beat: 1.0, freq: 880.0, dur: 0.44 },
          { beat: 2.0, freq: 783.99, dur: 0.34 },
          { beat: 2.5, freq: 659.25, dur: 0.34 },
          { beat: 3.0, freq: 523.25, dur: 0.45 }
        ]
      },
      {
        bass: [
          { beat: 0.0, freq: 87.31 },
          { beat: 1.0, freq: 130.81 },
          { beat: 2.0, freq: 98.0 },
          { beat: 3.0, freq: 146.83 }
        ],
        lead: [
          { beat: 0.0, freq: 698.46, dur: 0.36 },
          { beat: 0.5, freq: 659.25, dur: 0.34 },
          { beat: 1.0, freq: 587.33, dur: 0.42 },
          { beat: 2.0, freq: 523.25, dur: 0.36 },
          { beat: 2.5, freq: 587.33, dur: 0.36 },
          { beat: 3.0, freq: 783.99, dur: 0.52 }
        ]
      }
    ];

    const p = patterns[this.bgmMeasureIndex % patterns.length];
    this.bgmMeasureIndex++;
    for (const b of p.bass) {
      this.playChiptuneNote(b.freq, baseTime + b.beat * beatSec, beatSec * 0.85, 0.062, 'triangle');
    }
    for (const l of p.lead) {
      this.playChiptuneNote(l.freq, baseTime + l.beat * beatSec, l.dur * beatSec * 2.1, 0.044, 'square');
    }
  }

  // ==========================================
  // GRAND JAPANESE SHRINE MUSIC (神社半徑七格：日式宏偉雅樂與太鼓組曲)
  // ==========================================
  private playTaikoDrum(startTime: number, pitchScale: number = 1.0, peakGain: number = 0.34) {
    if (!this.ctx || !this.shrineBusGain) return;

    // Deep resonant O-Daiko body punch
    const osc = this.ctx.createOscillator();
    const bodyGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(102 * pitchScale, startTime);
    osc.frequency.exponentialRampToValueAtTime(46 * pitchScale, startTime + 0.14);
    osc.frequency.exponentialRampToValueAtTime(36 * pitchScale, startTime + 0.72);

    bodyGain.gain.setValueAtTime(0.001, startTime);
    bodyGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.016);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.88);

    osc.connect(bodyGain);
    bodyGain.connect(this.shrineBusGain);
    osc.start(startTime);
    osc.stop(startTime + 0.92);

    // Warm hide strike transient (filtered lowpass pink noise)
    const buffer = this.getNoiseBuffer('pink');
    if (buffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480 * pitchScale, startTime);
      filter.frequency.exponentialRampToValueAtTime(140, startTime + 0.18);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.001, startTime);
      nGain.gain.linearRampToValueAtTime(peakGain * 0.45, startTime + 0.008);
      nGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.22);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.shrineBusGain);
      src.start(startTime, Math.random() * 0.5, 0.26);
    }
  }

  private playHyoshigiClapper(startTime: number, peakGain: number = 0.095) {
    if (!this.ctx || !this.shrineBusGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2250, startTime);
    osc.frequency.exponentialRampToValueAtTime(1680, startTime + 0.045);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, startTime);
    filter.Q.setValueAtTime(4.2, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + 0.085);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.shrineBusGain);
    osc.start(startTime);
    osc.stop(startTime + 0.1);
  }

  // Imperial Court Shō (笙) sustained luminous chord voices
  private playShoChord(freqs: number[], startTime: number, duration: number, peakPerVoice: number) {
    if (!this.ctx || !this.shrineBusGain) return;
    for (const freq of freqs) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(Math.min(2400, freq * 2.1), startTime);
      filter.Q.setValueAtTime(1.6, startTime);

      gain.gain.setValueAtTime(0.0004, startTime);
      gain.gain.linearRampToValueAtTime(peakPerVoice, startTime + Math.min(0.95, duration * 0.35));
      gain.gain.setValueAtTime(peakPerVoice * 0.9, startTime + duration * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0004, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.shrineBusGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.06);
    }
  }

  // Sacred Kagura Suzu / Shrine Temple Bell shimmer
  private playKaguraBell(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.shrineBusGain) return;
    const ratios = [1, 1.5, 2.02];
    const weights = [1.0, 0.42, 0.25];
    for (let i = 0; i < ratios.length; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratios[i], startTime);

      gain.gain.setValueAtTime(0.0005, startTime);
      gain.gain.linearRampToValueAtTime(peakGain * weights[i], startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration / (1 + i * 0.35));

      osc.connect(gain);
      gain.connect(this.shrineBusGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.06);
    }
  }

  // Heroic layered Shakuhachi & ceremonial brass-woodwind lead
  private playGrandShakuhachiLead(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.shrineBusGain) return;
    this.playShinobueNote(freq, startTime, duration, peakGain, this.shrineBusGain);

    // Rich lower-octave resonance for majestic shrine presence
    const subOsc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(freq * 0.5, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, startTime);

    gain.gain.setValueAtTime(0.0005, startTime);
    gain.gain.linearRampToValueAtTime(peakGain * 0.55, startTime + Math.min(0.28, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration);

    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(this.shrineBusGain);

    subOsc.start(startTime);
    subOsc.stop(startTime + duration + 0.05);
  }

  private playGrandKotoSweep(freqs: number[], startTime: number, stepSec: number, peakGain: number) {
    for (let i = 0; i < freqs.length; i++) {
      this.playKotoNote(freqs[i], startTime + i * stepSec, 2.3, peakGain, this.shrineBusGain);
    }
  }

  private scheduleShrineBgmLoop() {
    if (!this.shouldPlayShrineBgm() || !this.ctx || this.ctx.state !== 'running') {
      this.shrineTimer = null;
      return;
    }

    const beatSec = 0.76; // ~79 BPM noble, majestic ceremonial march
    const measureDuration = beatSec * 4;
    const now = this.ctx.currentTime;
    if (this.nextShrineMeasureTime < now) {
      this.nextShrineMeasureTime = now + 0.06;
    }

    this.playShrineBgmMeasureAt(this.nextShrineMeasureTime, beatSec);
    this.nextShrineMeasureTime += measureDuration;

    const delayMs = Math.max(150, Math.floor((this.nextShrineMeasureTime - this.ctx.currentTime - 0.32) * 1000));
    this.shrineTimer = window.setTimeout(() => {
      this.scheduleShrineBgmLoop();
    }, delayMs);
  }

  private playShrineBgmMeasureAt(baseTime: number, beatSec: number) {
    if (!this.ctx || !this.shrineBusGain) return;

    // 8-Measure Majestic Japanese Shrine Suite (D Yo & E Ritsu Sacred Gagaku)
    const idx = this.shrineMeasureIndex % 8;
    this.shrineMeasureIndex++;

    const chords = [
      [146.83, 220.0, 329.63, 440.0], // M0: D5(9) Sacred Opening
      [196.0, 293.66, 392.0, 493.88], // M1: G6 Majesty
      [164.81, 246.94, 329.63, 493.88], // M2: Em7 Temple Steps
      [110.0, 220.0, 329.63, 440.0],  // M3: A5 Pillar Call
      [123.47, 246.94, 369.99, 440.0], // M4: Bm11 Shrine Courtyard
      [196.0, 293.66, 440.0, 587.33], // M5: Gadd9 Sanctuary Ascension
      [164.81, 246.94, 392.0, 587.33], // M6: Em7/D Torii Glow
      [146.83, 220.0, 329.63, 587.33]  // M7: Dsus2 Grand Resolution
    ];

    // 1. Imperial Shō Court Chord Bed
    this.playShoChord(chords[idx], baseTime, beatSec * 4.1, 0.03);

    // 2. Ceremonial Taiko Drum Pattern (Booming downbeats + dramatic Japanese syncopation)
    this.playTaikoDrum(baseTime, 0.96, 0.36);
    this.playTaikoDrum(baseTime + beatSec * 1.5, 1.18, 0.2);
    this.playTaikoDrum(baseTime + beatSec * 2.0, 1.0, 0.29);
    if (idx % 2 === 1) {
      this.playTaikoDrum(baseTime + beatSec * 3.0, 1.12, 0.24);
      this.playTaikoDrum(baseTime + beatSec * 3.5, 1.28, 0.17);
    } else {
      this.playTaikoDrum(baseTime + beatSec * 3.25, 1.2, 0.21);
    }

    // Crisp Hyoshigi clappers on ritual accents
    if (idx === 0 || idx === 4) {
      this.playHyoshigiClapper(baseTime + beatSec * 0.0, 0.09);
      this.playHyoshigiClapper(baseTime + beatSec * 3.5, 0.075);
    }

    // 3. Sweeping Grand Koto Arpeggios & Ceremonial Bells
    if (idx === 0) {
      this.playGrandKotoSweep([293.66, 329.63, 440.0, 493.88, 587.33, 659.25], baseTime, 0.065, 0.092);
      this.playKaguraBell(1174.66, baseTime + 0.04, 3.1, 0.068); // D6 sacred bell
    } else if (idx === 4) {
      this.playGrandKotoSweep([246.94, 293.66, 392.0, 440.0, 587.33, 783.99], baseTime, 0.065, 0.09);
      this.playKaguraBell(880.0, baseTime + 0.04, 2.9, 0.062); // A5
    } else if (idx === 7) {
      this.playGrandKotoSweep([293.66, 440.0, 587.33, 659.25, 880.0], baseTime + beatSec * 2.0, 0.08, 0.088);
      this.playKaguraBell(1174.66, baseTime + beatSec * 2.0, 3.4, 0.068);
    } else {
      // Rhythmic Koto ostinato
      const rootKoto = chords[idx][1];
      const fifthKoto = chords[idx][2];
      this.playKotoNote(rootKoto, baseTime + beatSec * 0.0, 1.8, 0.085, this.shrineBusGain);
      this.playKotoNote(fifthKoto, baseTime + beatSec * 1.0, 1.6, 0.075, this.shrineBusGain);
      this.playKotoNote(rootKoto * 2, baseTime + beatSec * 2.0, 1.8, 0.082, this.shrineBusGain);
      this.playKotoNote(fifthKoto, baseTime + beatSec * 3.0, 1.6, 0.072, this.shrineBusGain);
    }

    // 4. Majestic Heroic Pentatonic Melody
    const melodies: Array<Array<{ beat: number; freq: number; dur: number; gain: number }>> = [
      // M0
      [
        { beat: 0.25, freq: 587.33, dur: 1.9, gain: 0.095 }, // D5
        { beat: 2.0, freq: 659.25, dur: 1.5, gain: 0.09 }    // E5
      ],
      // M1
      [
        { beat: 0.0, freq: 783.99, dur: 1.9, gain: 0.1 },    // G5
        { beat: 2.0, freq: 880.0, dur: 1.7, gain: 0.105 }    // A5
      ],
      // M2
      [
        { beat: 0.0, freq: 987.77, dur: 1.8, gain: 0.1 },    // B5
        { beat: 2.0, freq: 880.0, dur: 1.2, gain: 0.092 },   // A5
        { beat: 3.0, freq: 783.99, dur: 1.1, gain: 0.088 }   // G5
      ],
      // M3
      [
        { beat: 0.0, freq: 659.25, dur: 2.6, gain: 0.095 },  // E5
        { beat: 2.75, freq: 587.33, dur: 1.3, gain: 0.086 }  // D5
      ],
      // M4
      [
        { beat: 0.0, freq: 493.88, dur: 1.7, gain: 0.092 },  // B4
        { beat: 2.0, freq: 587.33, dur: 1.7, gain: 0.095 }   // D5
      ],
      // M5
      [
        { beat: 0.0, freq: 783.99, dur: 1.6, gain: 0.1 },    // G5
        { beat: 1.5, freq: 880.0, dur: 1.4, gain: 0.104 },   // A5
        { beat: 2.75, freq: 1174.66, dur: 1.6, gain: 0.105 } // D6
      ],
      // M6
      [
        { beat: 0.0, freq: 987.77, dur: 1.7, gain: 0.1 },    // B5
        { beat: 2.0, freq: 880.0, dur: 1.1, gain: 0.092 },   // A5
        { beat: 3.0, freq: 659.25, dur: 1.2, gain: 0.088 }   // E5
      ],
      // M7
      [
        { beat: 0.0, freq: 587.33, dur: 3.1, gain: 0.102 }   // D5 solemn sustain
      ]
    ];

    for (const m of melodies[idx]) {
      this.playGrandShakuhachiLead(m.freq, baseTime + m.beat * beatSec, m.dur, m.gain);
    }
  }

  // ==========================================
  // VILLAGER & ENVIRONMENT SOUNDS
  // ==========================================
  public playVillagerHrmm() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    const startFreq = 165 + (Math.random() * 20 - 10);
    osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(startFreq - 25, this.ctx.currentTime + 0.25);
    osc.frequency.linearRampToValueAtTime(startFreq - 10, this.ctx.currentTime + 0.42);

    // Nasal villager formant filter
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(540, this.ctx.currentTime);
    filter.Q.setValueAtTime(3.5, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.38, this.ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.45);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.45);
  }

  public playVillagerTrade() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    // Joyful double bell chime
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGainNode) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startTime = this.ctx.currentTime + idx * 0.07;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

      osc.connect(gain);
      gain.connect(this.masterGainNode);

      osc.start(startTime);
      osc.stop(startTime + 0.35);
    });
  }

  public playVillagerNo() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(110, this.ctx.currentTime + 0.3);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  public playVillagerYes() {
    this.playVillagerTrade();
  }

  public playPortalAmbient() {
    this.playAetherChime();
  }

  public startBgm() {
    this.startBGM();
  }

  public stopBgm() {
    this.stopBGM();
  }

  private getNoiseBuffer(kind: 'white' | 'pink'): AudioBuffer | null {
    if (!this.ctx) return null;
    if (kind === 'white' && this.cachedWhiteNoiseBuffer) return this.cachedWhiteNoiseBuffer;
    if (kind === 'pink' && this.cachedPinkNoiseBuffer) return this.cachedPinkNoiseBuffer;

    const length = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (kind === 'white') {
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.cachedWhiteNoiseBuffer = buffer;
    } else {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        data[i] = (b0 + b1 + b2) * 0.22;
      }
      this.cachedPinkNoiseBuffer = buffer;
    }
    return buffer;
  }

  private getBlockSoundMaterial(
    blockType?: string | boolean
  ): 'grass' | 'dirt' | 'sand' | 'snow' | 'wood' | 'stone' | 'glass' | 'leaves' | 'water' | 'metal' {
    if (typeof blockType === 'boolean') {
      return blockType ? 'wood' : 'stone';
    }
    const b = (blockType || 'stone').toLowerCase();
    if (b === 'water') return 'water';
    if (b === 'grass' || b === 'aether_grass' || b === 'wheat_crop' || b === 'hay_block') return 'grass';
    if (b === 'leaves' || b === 'golden_leaves' || b === 'festive_tree_leaves' || b === 'sakura_blossom_block' || b === 'cactus') return 'leaves';
    if (b === 'dirt' || b === 'aether_dirt' || b === 'farmland' || b === 'mud' || b === 'terracotta') return 'dirt';
    if (b === 'sand' || b === 'cloud_block') return 'sand';
    if (b === 'snow_block') return 'snow';
    if (
      b === 'wood' ||
      b === 'planks' ||
      b === 'aether_wood' ||
      b === 'bookshelf' ||
      b === 'crafting_table' ||
      b === 'oak_pillar' ||
      b === 'chalkboard_black' ||
      b === 'whiteboard_white' ||
      b === 'christmas_gift_block' ||
      b === 'turkey_feast_block'
    ) {
      return 'wood';
    }
    if (
      b === 'glass' ||
      b === 'tinted_glass' ||
      b === 'glowstone' ||
      b === 'lantern' ||
      b === 'festival_lantern_red' ||
      b === 'jack_o_lantern'
    ) {
      return 'glass';
    }
    if (
      b === 'diamond_block' ||
      b === 'emerald_block' ||
      b === 'redstone_block' ||
      b === 'iron_ore' ||
      b === 'diamond_ore' ||
      b === 'redstone_ore'
    ) {
      return 'metal';
    }
    return 'stone';
  }

  private playFilteredNoiseBurst(
    startTime: number,
    duration: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q: number,
    peakGain: number,
    noiseKind: 'white' | 'pink' = 'white'
  ) {
    if (!this.ctx || !this.masterGainNode) return;
    const buffer = this.getNoiseBuffer(noiseKind);
    if (!buffer) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const randomOffset = Math.random() * Math.max(0.1, buffer.duration - duration - 0.05);

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, startTime);
    filter.frequency.setValueAtTime(Math.max(40, freqStart), startTime);
    if (freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + duration);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.012, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGainNode);

    src.start(startTime, randomOffset, duration + 0.02);
  }

  public playFootstep(
    blockTypeOrWood: string | boolean = 'stone',
    options?: { isSprinting?: boolean; isSneaking?: boolean }
  ) {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const material = this.getBlockSoundMaterial(blockTypeOrWood);
    if (material === 'water') {
      this.playWaterSplash(false, options?.isSneaking ? 0.45 : 0.75);
      return;
    }

    const now = this.ctx.currentTime;
    const jitter = 0.9 + Math.random() * 0.2;
    const mult = options?.isSneaking ? 0.42 : options?.isSprinting ? 1.15 : 0.85;

    // Surface texture burst
    switch (material) {
      case 'grass':
        this.playFilteredNoiseBurst(now, 0.085, 'bandpass', 1200 * jitter, 650, 1.3, 0.11 * mult, 'pink');
        break;
      case 'leaves':
        this.playFilteredNoiseBurst(now, 0.105, 'bandpass', 1800 * jitter, 900, 1.5, 0.12 * mult, 'white');
        break;
      case 'dirt':
        this.playFilteredNoiseBurst(now, 0.08, 'bandpass', 650 * jitter, 320, 1.1, 0.13 * mult, 'pink');
        break;
      case 'sand':
      case 'snow':
        this.playFilteredNoiseBurst(now, 0.095, 'bandpass', 2400 * jitter, 1400, 1.6, 0.12 * mult, 'white');
        break;
      case 'wood':
        this.playFilteredNoiseBurst(now, 0.06, 'bandpass', 480 * jitter, 280, 2.2, 0.1 * mult, 'pink');
        break;
      case 'glass':
      case 'metal':
        this.playFilteredNoiseBurst(now, 0.055, 'highpass', 2200 * jitter, 1500, 1.0, 0.08 * mult, 'white');
        break;
      default: // stone
        this.playFilteredNoiseBurst(now, 0.065, 'bandpass', 1100 * jitter, 520, 1.4, 0.11 * mult, 'pink');
        break;
    }

    // Subtle body weight thump
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const thumpFreq =
      material === 'wood' ? 145 : material === 'stone' || material === 'metal' ? 120 : material === 'grass' || material === 'dirt' ? 88 : 96;
    osc.frequency.setValueAtTime(thumpFreq * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.055);

    const thumpVol = (material === 'leaves' || material === 'sand' || material === 'snow' ? 0.05 : 0.095) * mult;
    gain.gain.setValueAtTime(thumpVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGainNode);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playLanding(blockType: string = 'stone', impactSpeed: number = 6) {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const material = this.getBlockSoundMaterial(blockType);
    const intensity = Math.min(1.1, Math.max(0.35, (impactSpeed - 2.0) / 11));
    const now = this.ctx.currentTime;

    // Heavier surface crunch + sub thud
    this.playFootstep(blockType, { isSprinting: intensity > 0.65 });

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(material === 'wood' ? 115 : 85, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.11);

    gain.gain.setValueAtTime(0.2 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGainNode);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playWaterSplash(intense: boolean = false, volumeScale: number = 1) {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const now = this.ctx.currentTime;
    const dur = intense ? 0.28 : 0.14;
    const peak = (intense ? 0.24 : 0.12) * volumeScale;

    this.playFilteredNoiseBurst(now, dur, 'bandpass', 650, intense ? 1500 : 1100, 1.1, peak, 'pink');

    const bubbleCount = intense ? 3 : 1;
    for (let i = 0; i < bubbleCount; i++) {
      const st = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const base = 360 + Math.random() * 260;
      osc.frequency.setValueAtTime(base, st);
      osc.frequency.exponentialRampToValueAtTime(base * 1.7, st + 0.055);
      gain.gain.setValueAtTime(0.05 * volumeScale, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.06);
      osc.connect(gain);
      gain.connect(this.masterGainNode);
      osc.start(st);
      osc.stop(st + 0.065);
    }
  }

  public playAetherChime() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    // Heavenly ascending shimmer
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGainNode) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startTime = this.ctx.currentTime + idx * 0.08;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.6);

      osc.connect(gain);
      gain.connect(this.masterGainNode);

      osc.start(startTime);
      osc.stop(startTime + 0.6);
    });
  }

  public playButtonClick() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }

  // ==========================================
  // DUNGEONS-STYLE STUDIO INTRO SPELLING SOUNDS
  // ==========================================
  public playStudioIntroOpen() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    // Soft airy studio canvas swell
    this.playFilteredNoiseBurst(now, 0.38, 'bandpass', 260, 780, 1.1, 0.09, 'pink');

    // Warm sub-bass studio foundation (D3 = 146.83 Hz)
    const bassOsc = this.ctx.createOscillator();
    const bassGain = this.ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(146.83, now);
    bassGain.gain.setValueAtTime(0.001, now);
    bassGain.gain.linearRampToValueAtTime(0.16, now + 0.14);
    bassGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.9);
    bassOsc.connect(bassGain);
    bassGain.connect(this.masterGainNode);
    bassOsc.start(now);
    bassOsc.stop(now + 0.95);
  }

  public playStudioIntroCrestTile(tileIdx: number) {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const pentatonic = [293.66, 369.99, 440.0, 587.33, 659.25];
    const freq = pentatonic[tileIdx % pentatonic.length];

    // Tactile woody cube snap
    this.playFilteredNoiseBurst(now, 0.028, 'bandpass', 1750 + tileIdx * 160, 900, 2.0, 0.09, 'white');

    const popOsc = this.ctx.createOscillator();
    const popGain = this.ctx.createGain();
    popOsc.type = 'triangle';
    popOsc.frequency.setValueAtTime(340 + tileIdx * 28, now);
    popOsc.frequency.exponentialRampToValueAtTime(115, now + 0.032);
    popGain.gain.setValueAtTime(0.11, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    popOsc.connect(popGain);
    popGain.connect(this.masterGainNode);
    popOsc.start(now);
    popOsc.stop(now + 0.042);

    // Light kalimba harmonic tap
    const toneOsc = this.ctx.createOscillator();
    const toneGain = this.ctx.createGain();
    toneOsc.type = 'sine';
    toneOsc.frequency.setValueAtTime(freq, now);
    toneGain.gain.setValueAtTime(0.001, now);
    toneGain.gain.linearRampToValueAtTime(0.075, now + 0.006);
    toneGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    toneOsc.connect(toneGain);
    toneGain.connect(this.masterGainNode);
    toneOsc.start(now);
    toneOsc.stop(now + 0.15);
  }

  public playStudioIntroLetterSnap(letterIdx: number, char: string = '') {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const isDash = char === '-';
    // Joyful Dungeons-style D-major pentatonic / Lydian spelling phrase
    const motifNotes = [
      293.66, // R - D4
      369.99, // i - F#4
      440.00, // c - A4
      329.63, // k - E4
      440.00, // i - A4
      493.88, // e - B4
      369.99, // - - F#4 (rhythmic bridge)
      587.33, // 2 - D5
      659.25, // 0 - E5
      739.99, // 1 - F#5
      880.00  // 5 - A5
    ];
    const freq = motifNotes[letterIdx % motifNotes.length];
    const accent = letterIdx === 0 || letterIdx === 2 || letterIdx === 5 || letterIdx === 7 || letterIdx === 10 ? 1.18 : 0.95;

    // 1. Crisp wooden/voxel block lock-in clack (tactile Dungeons tile snap)
    this.playFilteredNoiseBurst(
      now,
      isDash ? 0.02 : 0.026,
      'bandpass',
      isDash ? 2500 : 2050 + (letterIdx % 4) * 140,
      950,
      2.3,
      (isDash ? 0.12 : 0.15) * accent,
      'white'
    );

    const clackOsc = this.ctx.createOscillator();
    const clackGain = this.ctx.createGain();
    clackOsc.type = 'triangle';
    clackOsc.frequency.setValueAtTime(380 + (letterIdx % 5) * 30, now);
    clackOsc.frequency.exponentialRampToValueAtTime(108, now + 0.028);
    clackGain.gain.setValueAtTime((isDash ? 0.13 : 0.17) * accent, now);
    clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.034);
    clackOsc.connect(clackGain);
    clackGain.connect(this.masterGainNode);
    clackOsc.start(now);
    clackOsc.stop(now + 0.038);

    // 2. Warm marimba / celesta fundamental tone
    const bodyOsc = this.ctx.createOscillator();
    const bodyGain = this.ctx.createGain();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(freq, now);
    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.linearRampToValueAtTime((isDash ? 0.12 : 0.22) * accent, now + 0.005);
    bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + (isDash ? 0.15 : 0.28));
    bodyOsc.connect(bodyGain);
    bodyGain.connect(this.masterGainNode);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.3);

    // 3. Wooden marimba 2nd harmonic warmth
    const woodOsc = this.ctx.createOscillator();
    const woodGain = this.ctx.createGain();
    woodOsc.type = 'triangle';
    woodOsc.frequency.setValueAtTime(freq * 2, now);
    woodGain.gain.setValueAtTime(0.001, now);
    woodGain.gain.linearRampToValueAtTime((isDash ? 0.04 : 0.075) * accent, now + 0.004);
    woodGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    woodOsc.connect(woodGain);
    woodGain.connect(this.masterGainNode);
    woodOsc.start(now);
    woodOsc.stop(now + 0.12);

    // 4. Subtle stereo/studio shimmer detune + celesta bell ping
    if (!isDash) {
      const shimmerOsc = this.ctx.createOscillator();
      const shimmerGain = this.ctx.createGain();
      shimmerOsc.type = 'sine';
      shimmerOsc.frequency.setValueAtTime(freq + 1.8, now);
      shimmerGain.gain.setValueAtTime(0.001, now);
      shimmerGain.gain.linearRampToValueAtTime(0.07 * accent, now + 0.008);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
      shimmerOsc.connect(shimmerGain);
      shimmerGain.connect(this.masterGainNode);
      shimmerOsc.start(now);
      shimmerOsc.stop(now + 0.28);

      const bellOsc = this.ctx.createOscillator();
      const bellGain = this.ctx.createGain();
      bellOsc.type = 'sine';
      bellOsc.frequency.setValueAtTime(freq * 3, now);
      bellGain.gain.setValueAtTime(0.001, now);
      bellGain.gain.linearRampToValueAtTime(0.028 * accent, now + 0.003);
      bellGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.065);
      bellOsc.connect(bellGain);
      bellGain.connect(this.masterGainNode);
      bellOsc.start(now);
      bellOsc.stop(now + 0.07);
    }
  }

  public playStudioIntroSubtitleResolve() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;

    // 1. Crisp studio lock-in thud
    const thudOsc = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thudOsc.type = 'triangle';
    thudOsc.frequency.setValueAtTime(135, now);
    thudOsc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    thudGain.gain.setValueAtTime(0.24, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thudOsc.connect(thudGain);
    thudGain.connect(this.masterGainNode);
    thudOsc.start(now);
    thudOsc.stop(now + 0.17);

    // 2. Double bell chime motif (A5 -> D6)
    [880.0, 1174.66].forEach((freq, i) => {
      if (!this.ctx || !this.masterGainNode) return;
      const st = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, st);
      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(i === 1 ? 0.16 : 0.12, st + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, st + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGainNode);
      osc.start(st);
      osc.stop(st + 0.7);
    });

    // 3. Warm Dmaj9 harmonic pad bloom
    const chord = [146.83, 220.0, 293.66, 369.99, 659.25];
    chord.forEach((freq, i) => {
      if (!this.ctx || !this.masterGainNode) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.linearRampToValueAtTime(1900, now + 0.45);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11 / chord.length + 0.02, now + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.35);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGainNode);
      osc.start(now);
      osc.stop(now + 1.4);
    });
  }

  public playStudioIntroEmblemReveal() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    this.playFilteredNoiseBurst(now, 0.25, 'bandpass', 600, 1800, 1.3, 0.07, 'pink');

    const gliss = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0, 1174.66];
    gliss.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGainNode) return;
      const st = now + idx * 0.042;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, st);

      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(0.12 - idx * 0.008, st + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, st + 1.25);

      osc.connect(gain);
      gain.connect(this.masterGainNode);
      osc.start(st);
      osc.stop(st + 1.3);
    });
  }

  public playBlockBreak(blockType: string = 'stone') {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const material = this.getBlockSoundMaterial(blockType);
    const now = this.ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    if (material === 'glass') {
      // Crisp crystalline shatter
      this.playFilteredNoiseBurst(now, 0.18, 'highpass', 2400 * jitter, 1400, 0.9, 0.25, 'white');
      [1950, 2780].forEach((freq, idx) => {
        if (!this.ctx || !this.masterGainNode) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const st = now + idx * 0.025;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * jitter, st);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.72, st + 0.09);
        gain.gain.setValueAtTime(0.14, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.1);
        osc.connect(gain);
        gain.connect(this.masterGainNode);
        osc.start(st);
        osc.stop(st + 0.11);
      });
      return;
    }

    // Material-tuned crunch noise
    if (material === 'grass' || material === 'leaves') {
      this.playFilteredNoiseBurst(now, 0.13, 'bandpass', 1450 * jitter, 420, 1.0, 0.24, 'pink');
    } else if (material === 'sand' || material === 'snow') {
      this.playFilteredNoiseBurst(now, 0.15, 'bandpass', 2300 * jitter, 850, 1.2, 0.24, 'white');
    } else if (material === 'dirt') {
      this.playFilteredNoiseBurst(now, 0.13, 'lowpass', 950 * jitter, 220, 1.0, 0.28, 'pink');
    } else if (material === 'wood') {
      this.playFilteredNoiseBurst(now, 0.12, 'bandpass', 620 * jitter, 200, 1.5, 0.26, 'pink');
    } else {
      // stone / metal
      this.playFilteredNoiseBurst(now, 0.14, 'lowpass', 1600 * jitter, 240, 1.1, 0.3, 'white');
    }

    // Impact body crack
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = material === 'wood' ? 'triangle' : material === 'metal' ? 'sine' : 'triangle';
    const startFreq =
      material === 'wood' ? 190 : material === 'metal' ? 420 : material === 'stone' ? 155 : 105;
    osc.frequency.setValueAtTime(startFreq * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.1);

    gain.gain.setValueAtTime(material === 'leaves' ? 0.12 : 0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(this.masterGainNode);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playBreak(blockType: string = 'stone') {
    this.playBlockBreak(blockType);
  }

  public playDigHit(blockType: string = 'dirt') {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const material = this.getBlockSoundMaterial(blockType);
    const now = this.ctx.currentTime;
    const jitter = 0.9 + Math.random() * 0.2;

    if (material === 'grass' || material === 'leaves') {
      this.playFilteredNoiseBurst(now, 0.065, 'bandpass', 1500 * jitter, 800, 1.4, 0.11, 'pink');
    } else if (material === 'sand' || material === 'snow') {
      this.playFilteredNoiseBurst(now, 0.07, 'bandpass', 2500 * jitter, 1500, 1.5, 0.11, 'white');
    } else if (material === 'dirt') {
      this.playFilteredNoiseBurst(now, 0.065, 'bandpass', 720 * jitter, 320, 1.2, 0.13, 'pink');
    } else if (material === 'wood') {
      this.playFilteredNoiseBurst(now, 0.055, 'bandpass', 520 * jitter, 260, 2.0, 0.11, 'pink');
    } else if (material === 'glass') {
      this.playFilteredNoiseBurst(now, 0.05, 'highpass', 2600 * jitter, 1800, 1.2, 0.1, 'white');
    } else {
      this.playFilteredNoiseBurst(now, 0.06, 'bandpass', 1300 * jitter, 620, 1.5, 0.13, 'white');
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const baseFreq =
      material === 'stone' || material === 'metal'
        ? 210
        : material === 'wood'
        ? 155
        : material === 'glass'
        ? 380
        : 105;
    osc.frequency.setValueAtTime(baseFreq * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.06);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playBlockPlace(blockType: string = 'stone') {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const material = this.getBlockSoundMaterial(blockType);
    const now = this.ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    // Brief surface snap
    const noiseFreq =
      material === 'grass' || material === 'leaves'
        ? 1300
        : material === 'sand' || material === 'snow'
        ? 2100
        : material === 'wood'
        ? 540
        : material === 'glass'
        ? 2400
        : 950;
    this.playFilteredNoiseBurst(now, 0.06, 'bandpass', noiseFreq * jitter, noiseFreq * 0.55, 1.4, 0.12, 'pink');

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    const placeFreq = material === 'wood' ? 210 : material === 'glass' ? 320 : material === 'grass' || material === 'dirt' ? 165 : 240;
    osc.frequency.setValueAtTime(placeFreq * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.08);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playHit() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  public playPlayerHurt() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(80, this.ctx.currentTime + 0.18);

    gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  public playCraftSuccess() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const notes = [440, 554.37, 659.25]; // A major chord
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGainNode) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startTime = this.ctx.currentTime + idx * 0.06;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2);

      osc.connect(gain);
      gain.connect(this.masterGainNode);

      osc.start(startTime);
      osc.stop(startTime + 0.2);
    });
  }

  public playThunder() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const bufferSize = this.ctx.sampleRate * 2.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const decay = Math.exp(-i / (bufferSize * 0.35));
      const rumble = Math.sin(i * 0.01) * 0.3;
      data[i] = (Math.random() * 2 - 1 + rumble) * decay;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 2.5);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.7, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 2.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGainNode);

    noise.start();
  }

  public updateRainSound(intensity: number) {
    this.lastRainIntensity = intensity;

    if (!this.ambientAllowed || this.isMuted || intensity <= 0.05 || this.masterVolume === 0) {
      if (this.rainGainNode && this.ctx) {
        this.rainGainNode.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
      }
      return;
    }

    if (!this.isAudioReady()) return;
    if (!this.ctx || !this.masterGainNode) return;

    if (!this.rainGainNode) {
      const buffer = this.getNoiseBuffer('pink');
      if (!buffer) return;

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1000;
      filter.Q.value = 1.0;

      this.rainGainNode = this.ctx.createGain();
      this.rainGainNode.gain.setValueAtTime(0, this.ctx.currentTime);

      noise.connect(filter);
      filter.connect(this.rainGainNode);
      this.rainGainNode.connect(this.masterGainNode);

      noise.start();
      this.rainSourceNode = noise;
    }

    if (this.rainGainNode) {
      const targetGain = Math.min(0.12, intensity * 0.1);
      this.rainGainNode.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.35);
    }
  }

  // ==========================================
  // PROCEDURAL BIOME & ENVIRONMENT AMBIENT SOUNDSCAPE
  // ==========================================
  public updateAmbientEnvironment(params: {
    active: boolean;
    paused: boolean;
    biome: string;
    isNight: boolean;
    isInWater: boolean;
    rainIntensity: number;
    altitude: number;
  }) {
    this.ambientAllowed = params.active && !params.paused;

    if (!this.ambientAllowed || this.isMuted || this.masterVolume === 0) {
      if (this.ctx) {
        const now = this.ctx.currentTime;
        if (this.ambientGainNode) {
          this.ambientGainNode.gain.setTargetAtTime(0, now, 0.2);
        }
        if (this.rainGainNode) {
          this.rainGainNode.gain.setTargetAtTime(0, now, 0.2);
        }
      }
      return;
    }

    if (!this.isAudioReady() || !this.ctx || !this.masterGainNode) {
      return;
    }

    const now = this.ctx.currentTime;

    // Lazy-init continuous ambient atmosphere loop (wind / underwater drone)
    if (!this.ambientGainNode || !this.ambientFilterNode) {
      const buffer = this.getNoiseBuffer('pink');
      if (!buffer) return;

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(420, now);
      filter.Q.setValueAtTime(1.2, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, now);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGainNode);

      src.start(now);
      this.ambientSourceNode = src;
      this.ambientFilterNode = filter;
      this.ambientGainNode = gain;
      this.nextAmbientCueTime = now + 2.5;
    }

    // Adapt ambient drone filter and level smoothly to current environment
    const altitudeBoost = Math.max(0, Math.min(260, (params.altitude - 24) * 6));
    let targetFilterType: BiquadFilterType = 'bandpass';
    let targetFreq = 380 + altitudeBoost;
    let targetQ = 1.15;
    let targetGain = 0.028;

    if (params.isInWater) {
      targetFilterType = 'lowpass';
      targetFreq = 230;
      targetQ = 1.0;
      targetGain = 0.085;
    } else if (params.biome === 'heaven' || params.biome === 'mountains' || params.altitude > 38) {
      targetFreq = 600 + altitudeBoost;
      targetQ = 1.45;
      targetGain = 0.044;
    } else if (params.biome === 'desert' || params.biome === 'snow') {
      targetFreq = params.biome === 'snow' ? 660 : 510;
      targetQ = 1.55;
      targetGain = 0.038;
    } else if (params.biome === 'swamp') {
      targetFreq = 320;
      targetQ = 1.05;
      targetGain = 0.03;
    }

    // Duck wind breeze slightly while rain layer is active
    if (!params.isInWater && params.rainIntensity > 0.1) {
      targetGain *= Math.max(0.45, 1 - params.rainIntensity * 0.5);
    }

    if (this.ambientFilterNode.type !== targetFilterType) {
      this.ambientFilterNode.type = targetFilterType;
    }
    this.ambientFilterNode.frequency.setTargetAtTime(targetFreq, now, 0.45);
    this.ambientFilterNode.Q.setTargetAtTime(targetQ, now, 0.45);
    this.ambientGainNode.gain.setTargetAtTime(targetGain, now, 0.45);

    // Ensure rain smoothly returns when unpaused
    if (this.lastRainIntensity > 0.05) {
      this.updateRainSound(this.lastRainIntensity);
    }

    // Schedule sparse biome & time-of-day micro-cues
    if (now >= this.nextAmbientCueTime) {
      if (params.isInWater) {
        this.playAmbientBubble(now);
        this.nextAmbientCueTime = now + 2.8 + Math.random() * 4.2;
      } else if (params.rainIntensity > 0.4) {
        this.playAmbientWindGust(now, 0.032);
        this.nextAmbientCueTime = now + 5.0 + Math.random() * 6.0;
      } else if (params.biome === 'heaven') {
        this.playAmbientHeavenChime(now);
        this.nextAmbientCueTime = now + 6.0 + Math.random() * 7.0;
      } else if (params.isNight) {
        if (params.biome === 'swamp' && Math.random() < 0.32) {
          this.playAmbientFrog(now);
        } else if (params.biome !== 'snow' && params.biome !== 'desert') {
          this.playAmbientCricket(now);
        } else {
          this.playAmbientWindGust(now, 0.036);
        }
        this.nextAmbientCueTime = now + 3.2 + Math.random() * 4.8;
      } else {
        // Daytime
        if (params.biome === 'forest' || params.biome === 'plains' || params.biome === 'swamp') {
          this.playAmbientBird(now);
          this.nextAmbientCueTime = now + 4.5 + Math.random() * 6.5;
        } else {
          this.playAmbientWindGust(now, 0.04);
          this.nextAmbientCueTime = now + 5.5 + Math.random() * 6.5;
        }
      }
    }
  }

  private playAmbientBird(startTime: number) {
    if (!this.ctx || !this.masterGainNode) return;
    const chirps = 2 + Math.floor(Math.random() * 2);
    const baseFreq = 2100 + Math.random() * 900;
    for (let i = 0; i < chirps; i++) {
      const st = startTime + i * (0.14 + Math.random() * 0.06);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const f = baseFreq + (Math.random() - 0.5) * 350;
      osc.frequency.setValueAtTime(f, st);
      osc.frequency.exponentialRampToValueAtTime(f * (1.2 + Math.random() * 0.25), st + 0.045);
      osc.frequency.exponentialRampToValueAtTime(f * 0.92, st + 0.11);

      gain.gain.setValueAtTime(0.0005, st);
      gain.gain.linearRampToValueAtTime(0.024, st + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, st + 0.12);

      osc.connect(gain);
      gain.connect(this.masterGainNode);
      osc.start(st);
      osc.stop(st + 0.13);
    }
  }

  private playAmbientCricket(startTime: number) {
    if (!this.ctx || !this.masterGainNode) return;
    const pulses = 3 + Math.floor(Math.random() * 2);
    const freq = 3900 + Math.random() * 500;
    for (let i = 0; i < pulses; i++) {
      const st = startTime + i * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, st);

      gain.gain.setValueAtTime(0.0005, st);
      gain.gain.linearRampToValueAtTime(0.015, st + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0005, st + 0.045);

      osc.connect(gain);
      gain.connect(this.masterGainNode);
      osc.start(st);
      osc.stop(st + 0.05);
    }
  }

  private playAmbientFrog(startTime: number) {
    if (!this.ctx || !this.masterGainNode) return;
    for (let i = 0; i < 2; i++) {
      const st = startTime + i * 0.24;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(115, st);
      osc.frequency.exponentialRampToValueAtTime(175, st + 0.09);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(320, st);
      filter.Q.setValueAtTime(3.0, st);

      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(0.025, st + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, st + 0.14);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGainNode);
      osc.start(st);
      osc.stop(st + 0.15);
    }
  }

  private playAmbientHeavenChime(startTime: number) {
    if (!this.ctx || !this.masterGainNode) return;
    const notes = [659.25, 880, 1046.5, 1318.51];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0005, startTime);
    gain.gain.linearRampToValueAtTime(0.022, startTime + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + 1.4);

    osc.connect(gain);
    gain.connect(this.masterGainNode);
    osc.start(startTime);
    osc.stop(startTime + 1.45);
  }

  private playAmbientWindGust(startTime: number, peakGain: number) {
    if (!this.ctx || !this.masterGainNode) return;
    const buffer = this.getNoiseBuffer('pink');
    if (!buffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.0, startTime);
    filter.frequency.setValueAtTime(320, startTime);
    filter.frequency.linearRampToValueAtTime(760, startTime + 1.0);
    filter.frequency.linearRampToValueAtTime(360, startTime + 2.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0005, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + 2.3);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGainNode);
    src.start(startTime, Math.random() * 0.5, 2.35);
  }

  private playAmbientBubble(startTime: number) {
    if (!this.ctx || !this.masterGainNode) return;
    const count = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
      const st = startTime + i * (0.09 + Math.random() * 0.07);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const base = 280 + Math.random() * 220;
      osc.frequency.setValueAtTime(base, st);
      osc.frequency.exponentialRampToValueAtTime(base * 1.9, st + 0.08);
      gain.gain.setValueAtTime(0.0008, st);
      gain.gain.linearRampToValueAtTime(0.025, st + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, st + 0.085);
      osc.connect(gain);
      gain.connect(this.masterGainNode);
      osc.start(st);
      osc.stop(st + 0.09);
    }
  }

  // ==========================================
  // ICONIC MINECRAFT PROCEDURAL SOUND EFFECTS
  // ==========================================
  public playCreeperHiss() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    // Sizzling white noise with rising intensity
    const duration = 1.4;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(3200, this.ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(4500, this.ctx.currentTime + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.4, this.ctx.currentTime + duration * 0.8);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGainNode);

    noise.start();
  }

  public playExplosion() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    // 1. Sub-bass punch
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.6);

    oscGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.6);

    osc.connect(oscGain);
    oscGain.connect(this.masterGainNode);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.6);

    // 2. Heavy blast noise
    const duration = 1.0;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + duration);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGainNode);

    noise.start();
  }

  public playZombieGroan() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    const base = 85 + Math.random() * 20;
    osc.frequency.setValueAtTime(base, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(base - 20, this.ctx.currentTime + 0.35);
    osc.frequency.linearRampToValueAtTime(base - 10, this.ctx.currentTime + 0.6);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 450;

    gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.28, this.ctx.currentTime + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.65);
  }

  public playEating() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    // Crunch bite
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(260 + Math.random() * 120, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGainNode);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  public playBowShoot() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGainNode);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  public playArmSwing() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    // Soft whoosh
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(45, this.ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGainNode);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.06);
  }

  public playAnimalSound() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(210, this.ctx.currentTime + 0.15);
    osc.frequency.linearRampToValueAtTime(140, this.ctx.currentTime + 0.35);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGainNode);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.35);
  }

  // ==========================================
  // SERAPHIM BOSS & HEAVEN PORTAL SOUNDS
  // ==========================================
  public playSeraphimSpawn() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const chords = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // C5, E5, G5, C6, E6
    chords.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGainNode) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.1);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq * 1.5, this.ctx.currentTime + idx * 0.1);
      filter.Q.setValueAtTime(4, this.ctx.currentTime + idx * 0.1);

      gain.gain.setValueAtTime(0.01, this.ctx.currentTime + idx * 0.1);
      gain.gain.linearRampToValueAtTime(0.25, this.ctx.currentTime + idx * 0.1 + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.1 + 1.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGainNode);

      osc.start(this.ctx.currentTime + idx * 0.1);
      osc.stop(this.ctx.currentTime + idx * 0.1 + 1.3);
    });
  }

  public playSeraphimAttack() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    // Holy beam laser sizzle
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(320, this.ctx.currentTime + 0.3);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  public playSeraphimHurt() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(660, this.ctx.currentTime + 0.08);
    osc.frequency.linearRampToValueAtTime(220, this.ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  public playSeraphimDefeat() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    // Victory fanfare cascade
    const fanfareNotes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5]; // C4 to C6
    fanfareNotes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGainNode) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      const st = this.ctx.currentTime + idx * 0.12;
      osc.frequency.setValueAtTime(freq, st);

      gain.gain.setValueAtTime(0.01, st);
      gain.gain.linearRampToValueAtTime(0.28, st + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 1.4);

      osc.connect(gain);
      gain.connect(this.masterGainNode);

      osc.start(st);
      osc.stop(st + 1.5);
    });
  }

  public playPortalLocked() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    // Barrier buzz & lock
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, this.ctx.currentTime);
    osc.frequency.setValueAtTime(82.4, this.ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.35);
  }

  public playPortalUnlock() {
    if (this.isMuted || this.masterVolume === 0) return;
    this.initCtx();
    if (!this.ctx || !this.masterGainNode) return;

    const freqs = [220, 277.18, 329.63, 440, 554.37, 659.25, 880];
    freqs.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGainNode) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      const st = this.ctx.currentTime + idx * 0.06;
      osc.frequency.setValueAtTime(freq, st);

      gain.gain.setValueAtTime(0.01, st);
      gain.gain.linearRampToValueAtTime(0.22, st + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.8);

      osc.connect(gain);
      gain.connect(this.masterGainNode);

      osc.start(st);
      osc.stop(st + 0.85);
    });
  }

  // ==========================================
  // SHAROU (しゃろう - 350ml / 3:50), FEATURED TRACK & JUKEBOX PLAYBACK
  // ==========================================
  private sharouTimer: number | null = null;
  private isSharouPlaying: boolean = false;
  private sharouStep: number = 0;
  private nextMeasureTime: number = 0;
  private jukeboxMode: 'idle' | 'intro_anim' | 'credits_bgm' | 'featured_song' = 'idle';
  private jukeboxTimers: number[] = [];

  private clearJukeboxTimers() {
    for (const tid of this.jukeboxTimers) {
      window.clearTimeout(tid);
    }
    this.jukeboxTimers = [];
  }

  private restoreMusicGainLevel() {
    if (this.musicGainNode && this.ctx) {
      const targetVol = this.musicEnabled ? this.musicVolume : 0;
      this.musicGainNode.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicGainNode.gain.setTargetAtTime(targetVol, this.ctx.currentTime, 0.12);
    }
  }

  public getJukeboxMode(): 'idle' | 'intro_anim' | 'credits_bgm' | 'featured_song' {
    return this.jukeboxMode;
  }

  public async playCreditsMusic(forceRestart: boolean = true): Promise<void> {
    const reqId = ++this.featuredRequestSeq;
    this.clearJukeboxTimers();
    this.clearFeaturedRecoveryTimer();
    if (this.isSharouPlaying) {
      this.stopSharouCreditsBGM();
    }
    this.jukeboxMode = 'idle';
    this.isCreditsMusicPlaying = true;
    // Start/seek synchronously inside user gesture callstack so there is zero double-seek jump
    this.syncFeaturedAudioState(forceRestart);
    await this.unlockAudio(true);
    if (reqId !== this.featuredRequestSeq || !this.isCreditsMusicPlaying) return;
    if (this.featuredAudioEl?.paused && !this.featuredPlayPending) {
      this.syncFeaturedAudioState(false);
    }
  }

  public stopCreditsMusic() {
    this.featuredRequestSeq++;
    this.clearFeaturedRecoveryTimer();
    this.isCreditsMusicPlaying = false;
    this.syncFeaturedAudioState(false);
  }

  public stopJukebox() {
    this.clearJukeboxTimers();
    if (this.isSharouPlaying) {
      this.stopSharouCreditsBGM();
    }
    this.jukeboxMode = 'idle';
    this.restoreMusicGainLevel();
    this.syncFeaturedAudioState(false);
  }

  public async playJukeboxIntroSuite(onComplete?: () => void): Promise<void> {
    this.stopJukebox();
    await this.unlockAudio();
    this.initCtx();

    if (this.isMuted || this.masterVolume === 0) {
      return;
    }

    this.jukeboxMode = 'intro_anim';
    this.syncFeaturedAudioState(false);

    // Gently duck background ambient music gain so the intro animation suite shines clearly
    if (this.musicGainNode && this.ctx) {
      const duckVol = this.musicEnabled ? Math.min(0.1, this.musicVolume * 0.18) : 0;
      this.musicGainNode.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicGainNode.gain.setTargetAtTime(duckVol, this.ctx.currentTime, 0.08);
    }

    // Exact Studio Intro Animation SFX & Marimba/Celesta Suite ("Rickie-2015")
    this.jukeboxTimers.push(
      window.setTimeout(() => {
        if (this.jukeboxMode !== 'intro_anim') return;
        this.playStudioIntroOpen();
      }, 10)
    );

    [40, 130, 220, 310, 380].forEach((delay, tileIdx) => {
      this.jukeboxTimers.push(
        window.setTimeout(() => {
          if (this.jukeboxMode !== 'intro_anim') return;
          this.playStudioIntroCrestTile(tileIdx);
        }, delay)
      );
    });

    const glyphs = ['R', 'i', 'c', 'k', 'i', 'e', '-', '2', '0', '1', '5'];
    const startDelay = 480;
    const stepMs = 190;
    glyphs.forEach((char, idx) => {
      this.jukeboxTimers.push(
        window.setTimeout(() => {
          if (this.jukeboxMode !== 'intro_anim') return;
          this.playStudioIntroLetterSnap(idx, char);
        }, startDelay + idx * stepMs)
      );
    });

    const spelledAt = startDelay + glyphs.length * stepMs + 160;
    this.jukeboxTimers.push(
      window.setTimeout(() => {
        if (this.jukeboxMode !== 'intro_anim') return;
        this.playStudioIntroSubtitleResolve();
      }, spelledAt)
    );

    // Phase 2 emblem pentatonic harp glissando
    this.jukeboxTimers.push(
      window.setTimeout(() => {
        if (this.jukeboxMode !== 'intro_anim') return;
        this.playStudioIntroEmblemReveal();
      }, 3450)
    );

    // Phase 3 finale Dmaj9 lock-in chime
    this.jukeboxTimers.push(
      window.setTimeout(() => {
        if (this.jukeboxMode !== 'intro_anim') return;
        this.playStudioIntroSubtitleResolve();
      }, 4650)
    );

    // Finish cleanly & restore ambient music level
    this.jukeboxTimers.push(
      window.setTimeout(() => {
        if (this.jukeboxMode !== 'intro_anim') return;
        this.clearJukeboxTimers();
        this.jukeboxMode = 'idle';
        this.restoreMusicGainLevel();
        this.syncFeaturedAudioState(false);
        onComplete?.();
      }, 6150)
    );
  }

  public async cycleJukeboxTrack(): Promise<{
    action: 'intro_anim' | 'credits_bgm' | 'featured_song' | 'stopped';
    label: string;
  }> {
    await this.unlockAudio();

    if (this.jukeboxMode === 'idle') {
      await this.playJukeboxIntroSuite();
      return {
        action: 'intro_anim',
        label: translateText('遊戲開場動畫原聲音效 (Rickie-2015)')
      };
    }

    if (this.jukeboxMode === 'intro_anim') {
      this.clearJukeboxTimers();
      this.jukeboxMode = 'credits_bgm';
      await this.playSharouCreditsBGM(true);
      return {
        action: 'credits_bgm',
        label: translateText('經典輕快曲《350ml / 3:50》')
      };
    }

    if (this.jukeboxMode === 'credits_bgm') {
      this.clearJukeboxTimers();
      if (this.isSharouPlaying) {
        this.stopSharouCreditsBGM();
      }
      this.jukeboxMode = 'featured_song';
      this.syncFeaturedAudioState(true);
      return {
        action: 'featured_song',
        label: translateText('主題曲《真夜中の針》— 施睿騏')
      };
    }

    this.stopJukebox();
    return {
      action: 'stopped',
      label: translateText('已停止播放')
    };
  }

  public isSharouBGMPlaying(): boolean {
    return this.isSharouPlaying;
  }

  public getSharouBeat(): number {
    return this.sharouStep;
  }

  public async playSharouCreditsBGM(forceRestart: boolean = false) {
    if (this.isSharouPlaying && !forceRestart) {
      // Just ensure audio context is active
      if (this.ctx && this.ctx.state === 'suspended') {
        try {
          await this.ctx.resume();
        } catch (e) {
          console.warn('AudioContext resume failed:', e);
        }
      }
      return;
    }

    if (this.sharouTimer) {
      window.clearTimeout(this.sharouTimer);
      this.sharouTimer = null;
    }

    this.isSharouPlaying = true;
    this.sharouStep = 0;
    // Pause quiet background music track without forgetting isBgmPlaying
    this.syncFeaturedAudioState(false);

    this.initCtx();
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (e) {
        console.warn('AudioContext resume failed:', e);
      }
    }

    // Ensure music and master gain are audible
    if (this.musicGainNode && this.ctx) {
      this.musicGainNode.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicGainNode.gain.setValueAtTime(Math.max(0.7, this.musicVolume), this.ctx.currentTime);
    }
    if (this.masterGainNode && this.ctx) {
      this.masterGainNode.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGainNode.gain.setValueAtTime(Math.max(0.8, this.masterVolume), this.ctx.currentTime);
    }

    // Play signature soda can pop & fizz for "350ml"
    this.playSodaCanOpening();

    if (this.ctx) {
      this.nextMeasureTime = this.ctx.currentTime + 0.1;
    }
    this.scheduleSharouLoop();
  }

  public stopSharouCreditsBGM() {
    this.isSharouPlaying = false;
    if (this.sharouTimer) {
      window.clearTimeout(this.sharouTimer);
      this.sharouTimer = null;
    }
    if (this.jukeboxMode === 'credits_bgm') {
      this.jukeboxMode = 'idle';
      this.restoreMusicGainLevel();
    }
    this.syncFeaturedAudioState(false);
  }

  public async toggleSharouCreditsBGM() {
    if (this.isSharouPlaying) {
      this.stopSharouCreditsBGM();
    } else {
      await this.playSharouCreditsBGM(true);
    }
  }

  private playSodaCanOpening() {
    if (!this.ctx || !this.musicGainNode) return;
    const now = this.ctx.currentTime + 0.02;

    // Metal tab click
    const clickOsc = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    clickOsc.type = 'square';
    clickOsc.frequency.setValueAtTime(1800, now);
    clickOsc.frequency.exponentialRampToValueAtTime(300, now + 0.04);
    clickGain.gain.setValueAtTime(0.35, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    clickOsc.connect(clickGain);
    clickGain.connect(this.musicGainNode);
    clickOsc.start(now);
    clickOsc.stop(now + 0.06);

    // Refreshing soda fizz sound
    try {
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.35);
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.25;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(3200, now + 0.03);
      const fizzGain = this.ctx.createGain();
      fizzGain.gain.setValueAtTime(0.25, now + 0.03);
      fizzGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      noise.connect(filter);
      filter.connect(fizzGain);
      fizzGain.connect(this.musicGainNode);
      noise.start(now + 0.03);
    } catch {
      // Fallback
    }
  }

  private scheduleSharouLoop() {
    if (!this.isSharouPlaying) return;
    this.initCtx();
    if (!this.ctx || !this.musicGainNode) return;

    if (this.ctx.state === 'suspended') {
      try {
        this.ctx.resume();
      } catch {
        // will retry
      }
      if (this.ctx.state === 'suspended') {
        // Wait 200ms and check again without scheduling future measures
        this.sharouTimer = window.setTimeout(() => {
          if (!this.isSharouPlaying) return;
          this.scheduleSharouLoop();
        }, 200);
        return;
      }
    }

    const beatSec = 0.48; // ~125 BPM bouncy tempo
    const measureDuration = beatSec * 4;

    const currentTime = this.ctx.currentTime;
    if (this.nextMeasureTime < currentTime) {
      this.nextMeasureTime = currentTime + 0.05;
    }

    this.playSharouMeasureAt(this.nextMeasureTime, beatSec);
    this.nextMeasureTime += measureDuration;

    // Schedule next iteration slightly before measure completes
    const delayMs = Math.max(80, Math.floor((this.nextMeasureTime - this.ctx.currentTime - 0.25) * 1000));
    this.sharouTimer = window.setTimeout(() => {
      if (!this.isSharouPlaying) return;
      this.scheduleSharouLoop();
    }, delayMs);
  }

  private playSharouMeasureAt(baseTime: number, beatSec: number) {
    if (!this.ctx || !this.musicGainNode) return;

    // Classic Sharou Royal Road Chord Progression: Fmaj7 -> G7 -> Em7 -> Am7
    const chords = [
      { name: 'Fmaj7', bass: 87.31, chord: [220.0, 261.63, 329.63, 392.0] }, // F3, A3, C4, E4, G4
      { name: 'G7',    bass: 98.00, chord: [246.94, 293.66, 349.23, 392.0] }, // G3, B3, D4, F4, G4
      { name: 'Em7',   bass: 82.41, chord: [196.00, 246.94, 293.66, 329.63] }, // E3, G3, B3, D4, E4
      { name: 'Am7',   bass: 110.0, chord: [261.63, 329.63, 392.0, 440.0] },  // A3, C4, E4, G4, A4
      { name: 'Fmaj7', bass: 87.31, chord: [220.0, 261.63, 329.63, 392.0] },
      { name: 'G7',    bass: 98.00, chord: [246.94, 293.66, 349.23, 392.0] },
      { name: 'Em7',   bass: 82.41, chord: [196.00, 246.94, 293.66, 329.63] },
      { name: 'Am7',   bass: 110.0, chord: [261.63, 329.63, 392.0, 523.25] }
    ];

    const currentChordData = chords[this.sharouStep % chords.length];
    const measureIdx = this.sharouStep;
    this.sharouStep++;

    // 1. Syncopated Rhodes Electric Piano Chords
    const chordBeats = [0.0, 0.75, 1.5, 2.5, 3.25];
    chordBeats.forEach((b) => {
      const chordTime = baseTime + b * beatSec;
      currentChordData.chord.forEach((freq) => {
        if (!this.ctx || !this.musicGainNode) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, chordTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2200, chordTime);

        gain.gain.setValueAtTime(0.001, chordTime);
        gain.gain.linearRampToValueAtTime(0.12, chordTime + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, chordTime + 0.32);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGainNode);

        osc.start(chordTime);
        osc.stop(chordTime + 0.36);
      });
    });

    // 2. Playful walking slap/synth bassline
    const bassRhythm = [
      { beat: 0.0,  freq: currentChordData.bass },
      { beat: 0.75, freq: currentChordData.bass * 1.5 },
      { beat: 1.5,  freq: currentChordData.bass },
      { beat: 2.25, freq: currentChordData.bass * 2.0 },
      { beat: 3.0,  freq: currentChordData.bass * 1.5 },
      { beat: 3.5,  freq: currentChordData.bass * 1.0 }
    ];
    bassRhythm.forEach((b) => {
      if (!this.ctx || !this.musicGainNode) return;
      const bTime = baseTime + b.beat * beatSec;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(b.freq, bTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, bTime);

      gain.gain.setValueAtTime(0.001, bTime);
      gain.gain.linearRampToValueAtTime(0.22, bTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, bTime + 0.36);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGainNode);

      osc.start(bTime);
      osc.stop(bTime + 0.4);
    });

    // 3. Catchy Sharou - 350ml / 3:50 signature lead melody
    const melodyMeasures = [
      // Measure 1: G4 -> C5 -> E5 -> G5 -> A5 -> G5
      [
        { beat: 0.0, note: 392.0 },
        { beat: 0.5, note: 523.25 },
        { beat: 1.0, note: 659.25 },
        { beat: 1.5, note: 783.99 },
        { beat: 2.25, note: 880.0 },
        { beat: 3.0, note: 783.99 }
      ],
      // Measure 2: A4 -> C5 -> D5 -> E5 -> G5 -> E5
      [
        { beat: 0.0, note: 440.0 },
        { beat: 0.5, note: 523.25 },
        { beat: 1.0, note: 587.33 },
        { beat: 1.5, note: 659.25 },
        { beat: 2.25, note: 783.99 },
        { beat: 3.0, note: 659.25 }
      ],
      // Measure 3: E5 -> G5 -> A5 -> C6 -> D6 -> C6
      [
        { beat: 0.0, note: 659.25 },
        { beat: 0.5, note: 783.99 },
        { beat: 1.0, note: 880.0 },
        { beat: 1.5, note: 1046.5 },
        { beat: 2.25, note: 1174.66 },
        { beat: 3.0, note: 1046.5 }
      ],
      // Measure 4: Turnaround D5 -> E5 -> G5 -> C6
      [
        { beat: 0.0, note: 587.33 },
        { beat: 0.5, note: 659.25 },
        { beat: 1.25, note: 783.99 },
        { beat: 2.0, note: 1046.5 },
        { beat: 2.75, note: 987.77 },
        { beat: 3.25, note: 1046.5 }
      ],
      // Measure 5: High variation C6 -> B5 -> A5 -> G5 -> E5 -> G5
      [
        { beat: 0.0, note: 1046.5 },
        { beat: 0.5, note: 987.77 },
        { beat: 1.0, note: 880.0 },
        { beat: 1.5, note: 783.99 },
        { beat: 2.25, note: 659.25 },
        { beat: 3.0, note: 783.99 }
      ],
      // Measure 6: A5 -> G5 -> E5 -> D5 -> C5 -> D5
      [
        { beat: 0.0, note: 880.0 },
        { beat: 0.5, note: 783.99 },
        { beat: 1.0, note: 659.25 },
        { beat: 1.5, note: 587.33 },
        { beat: 2.25, note: 523.25 },
        { beat: 3.0, note: 587.33 }
      ],
      // Measure 7: C5 -> E5 -> G5 -> C6 -> E6 -> D6
      [
        { beat: 0.0, note: 523.25 },
        { beat: 0.5, note: 659.25 },
        { beat: 1.0, note: 783.99 },
        { beat: 1.5, note: 1046.5 },
        { beat: 2.25, note: 1318.51 },
        { beat: 3.0, note: 1174.66 }
      ],
      // Measure 8: Grand resolution C6 with trill
      [
        { beat: 0.0, note: 1046.5 },
        { beat: 0.75, note: 987.77 },
        { beat: 1.5, note: 1046.5 },
        { beat: 2.25, note: 1174.66 },
        { beat: 3.0, note: 1046.5 }
      ]
    ];

    const currentMelody = melodyMeasures[measureIdx % melodyMeasures.length];
    currentMelody.forEach((m) => {
      if (!this.ctx || !this.musicGainNode) return;
      const mTime = baseTime + m.beat * beatSec;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(m.note, mTime);

      gain.gain.setValueAtTime(0.001, mTime);
      gain.gain.linearRampToValueAtTime(0.20, mTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, mTime + 0.38);

      osc.connect(gain);
      gain.connect(this.musicGainNode);

      osc.start(mTime);
      osc.stop(mTime + 0.42);
    });

    // 4. Punchy Chiptune Drums & 16th Hi-Hats
    // Kicks on beat 0 and 2
    [0, 2].forEach((beat) => {
      if (!this.ctx || !this.musicGainNode) return;
      const kTime = baseTime + beat * beatSec;
      const kOsc = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      kOsc.frequency.setValueAtTime(160, kTime);
      kOsc.frequency.exponentialRampToValueAtTime(45, kTime + 0.08);

      kGain.gain.setValueAtTime(0.26, kTime);
      kGain.gain.exponentialRampToValueAtTime(0.001, kTime + 0.09);

      kOsc.connect(kGain);
      kGain.connect(this.musicGainNode);
      kOsc.start(kTime);
      kOsc.stop(kTime + 0.1);
    });

    // Snare on beat 1 and 3
    [1, 3].forEach((beat) => {
      if (!this.ctx || !this.musicGainNode) return;
      const sTime = baseTime + beat * beatSec;
      const sOsc = this.ctx.createOscillator();
      const sGain = this.ctx.createGain();
      sOsc.type = 'triangle';
      sOsc.frequency.setValueAtTime(290, sTime);
      sOsc.frequency.exponentialRampToValueAtTime(110, sTime + 0.06);

      sGain.gain.setValueAtTime(0.20, sTime);
      sGain.gain.exponentialRampToValueAtTime(0.001, sTime + 0.07);

      sOsc.connect(sGain);
      sGain.connect(this.musicGainNode);
      sOsc.start(sTime);
      sOsc.stop(sTime + 0.08);
    });

    // Crisp 8th-note Hi-Hats
    for (let h = 0; h < 8; h++) {
      if (!this.ctx || !this.musicGainNode) continue;
      const hTime = baseTime + h * (beatSec / 2);
      const hOsc = this.ctx.createOscillator();
      const hGain = this.ctx.createGain();
      hOsc.type = 'square';
      hOsc.frequency.setValueAtTime(6000 + (h % 2) * 1500, hTime);

      hGain.gain.setValueAtTime(0.04, hTime);
      hGain.gain.exponentialRampToValueAtTime(0.001, hTime + 0.03);

      hOsc.connect(hGain);
      hGain.connect(this.musicGainNode);
      hOsc.start(hTime);
      hOsc.stop(hTime + 0.035);
    }
  }
}

export const soundManager = new SoundManager();
