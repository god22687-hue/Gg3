/**
 * Pure Web Audio API clean horror sound engine + uploaded intro music & seamless looping gameplay BGM.
 * - ZERO procedural white noise / pink noise / static / hiss / buzz / continuous oscillators!
 * - Old narrator voice file removed — music-only intro cutscene.
 * - Uses the attached gameplay BGM track with the last 5.0 seconds trimmed programmatically via loopEnd (zero extra RAM copy, seamless loop, never plays the TikTok outro).
 * - Strict `visibilitychange` muting & suspension immediately when hidden, resuming seamlessly when visible.
 */
const INTRO_MUSIC_URL = '/assets/aistudio/VID_________________________________be2deb85.mp3';
const BGM_NEW_URL = '/assets/aistudio/54c47553e18955fc7a91681399365dc9_________________87b336a1.mp3';
const BGM_FALLBACK_URL = '/assets/aistudio/267b07feb0f24379e21aa03ad5bd2b2b_________________325a8ca9.mp3';
const INTRO_DURATION_SECONDS = 18.0;
const INTRO_MUSIC_GAIN = 0.92;
const BGM_TRIM_END_SECONDS = 5.0;

export class HorrorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private monsterOcclusionFilter: BiquadFilterNode | null = null;
  private bgmGain: GainNode | null = null;
  private introGain: GainNode | null = null;

  private introMusicBufferCache: AudioBuffer | null = null;
  private introMusicLoadPromise: Promise<AudioBuffer | null> | null = null;
  private customIntroBuffer: AudioBuffer | null = null;
  private customBgmBuffer: AudioBuffer | null = null;
  private introMusicSource: AudioBufferSourceNode | null = null;
  private introTimers: number[] = [];
  private introIntervalId: number | null = null;
  private introRunId = 0;

  private bgmTrimmedBuffer: AudioBuffer | null = null;
  private bgmShouldTrimOutro = true;
  private bgmLoadPromise: Promise<AudioBuffer | null> | null = null;
  private bgmRequested = false;
  private bgmSource: AudioBufferSourceNode | null = null;

  private masterVolume = 0.85;
  private muted = false;
  private isHidden = false;
  private disposed = false;
  private projectorActive = false;
  private projectorTimer: number | null = null;
  private bossOstTimer: number | null = null;
  private bossOstStep = 0;
  private zombieOstTimer: number | null = null;
  private zombieOstStep = 0;
  private zombieOstActive = false;
  private rainCooldown = 0;

  constructor() {
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    this.handlePageHide = this.handlePageHide.bind(this);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('pagehide', this.handlePageHide);
  }

  private ensureContext(): AudioContext | null {
    if (this.disposed) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.effectiveVolume();
      this.masterGain.connect(this.ctx.destination);

      // Clean low-pass occlusion bus ONLY for monster sounds behind walls (voice/mic stays 100% pure!)
      this.monsterOcclusionFilter = this.ctx.createBiquadFilter();
      this.monsterOcclusionFilter.type = 'lowpass';
      this.monsterOcclusionFilter.frequency.value = 18000;
      this.monsterOcclusionFilter.Q.value = 0.7;
      this.monsterOcclusionFilter.connect(this.masterGain);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0;
      this.bgmGain.connect(this.masterGain);

      this.introGain = this.ctx.createGain();
      this.introGain.gain.value = 1;
      this.introGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended' && !this.isHidden) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private effectiveVolume(): number {
    if (this.muted || this.isHidden) return 0;
    return this.masterVolume;
  }

  /**
   * Unlocks AudioContext and eagerly pre-decodes intro music and gameplay BGM
   * so playback is instant, synchronized, clean, and stutter-free.
   */
  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    void this.preloadIntroMusicBuffer(ctx);
    void this.preloadBgmBuffer(ctx);
  }

  private preloadIntroMusicBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
    if (this.introMusicBufferCache) return Promise.resolve(this.introMusicBufferCache);
    if (this.introMusicLoadPromise) return this.introMusicLoadPromise;
    this.introMusicLoadPromise = (async () => {
      try {
        const res = await fetch(INTRO_MUSIC_URL);
        const ctype = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && !ctype.includes('text/html')) {
          const arr = await res.arrayBuffer();
          if (!this.disposed) {
            this.introMusicBufferCache = await ctx.decodeAudioData(arr);
          }
        }
      } catch {
        // Ignore fetch failure gracefully
      } finally {
        this.introMusicLoadPromise = null;
      }
      return this.introMusicBufferCache;
    })();
    return this.introMusicLoadPromise;
  }

  private preloadBgmBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
    if (this.customBgmBuffer) return Promise.resolve(this.customBgmBuffer);
    if (this.bgmTrimmedBuffer) return Promise.resolve(this.bgmTrimmedBuffer);
    if (this.bgmLoadPromise) return this.bgmLoadPromise;
    this.bgmLoadPromise = (async () => {
      try {
        // 1. Primary attached gameplay BGM track (last 5.0s trimmed via AudioBufferSourceNode.loopEnd)
        try {
          const newRes = await fetch(BGM_NEW_URL);
          const newType = (newRes.headers.get('content-type') || '').toLowerCase();
          if (newRes.ok && !newType.includes('text/html')) {
            const arr = await newRes.arrayBuffer();
            if (!this.disposed) {
              this.bgmTrimmedBuffer = await ctx.decodeAudioData(arr);
              this.bgmShouldTrimOutro = true;
              return this.bgmTrimmedBuffer;
            }
          }
        } catch {
          // Fall back silently to the smaller bundled track if fetch/decode fails (e.g. tight mobile RAM)
        }

        // 2. Fallback to smaller bundled track (also trimmed by 5.0s via loopEnd)
        const res = await fetch(BGM_FALLBACK_URL);
        const ctype = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && !ctype.includes('text/html')) {
          const arr = await res.arrayBuffer();
          if (!this.disposed) {
            this.bgmTrimmedBuffer = await ctx.decodeAudioData(arr);
            this.bgmShouldTrimOutro = true;
          }
        }
      } catch {
        // Ignore fetch failure gracefully
      } finally {
        this.bgmLoadPromise = null;
      }
      return this.bgmTrimmedBuffer;
    })();
    return this.bgmLoadPromise;
  }

  setVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.effectiveVolume(), this.ctx.currentTime, 0.04);
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.effectiveVolume(), this.ctx.currentTime, 0.03);
    }
  }

  async setCustomIntroFile(file: File): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      const arrayBuf = await file.arrayBuffer();
      this.customIntroBuffer = await ctx.decodeAudioData(arrayBuf);
      return true;
    } catch {
      return false;
    }
  }

  async setCustomBgmFile(file: File): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      const arrayBuf = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuf);
      this.customBgmBuffer = decoded;
      this.bgmTrimmedBuffer = decoded;
      this.bgmShouldTrimOutro = false;
      if (this.bgmSource) {
        try {
          this.bgmSource.stop();
          this.bgmSource.disconnect();
        } catch {
          // ignore
        }
        this.bgmSource = null;
      }
      if (this.bgmRequested && !this.projectorActive) {
        void this.startGameplayBGM();
      }
      return true;
    } catch {
      return false;
    }
  }

  private handleVisibilityChange(): void {
    this.isHidden = document.hidden;
    if (!this.ctx || !this.masterGain) return;
    if (this.isHidden) {
      // Stop intro immediately and silence BGM/master immediately when minimized
      this.stopIntroAudioNodes();
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.ctx.suspend().catch(() => {});
    } else if (!this.disposed) {
      this.ctx
        .resume()
        .then(() => {
          if (this.ctx && this.masterGain && !this.isHidden) {
            this.masterGain.gain.setTargetAtTime(this.effectiveVolume(), this.ctx.currentTime, 0.08);
            if (this.bgmRequested && !this.bgmSource && !this.projectorActive) {
              void this.startGameplayBGM();
            }
          }
        })
        .catch(() => {});
    }
  }

  private handlePageHide(): void {
    this.silenceImmediately();
  }

  silenceImmediately(): void {
    this.stopIntroSequence();
    this.stopGameplayBGM();
    this.stopBossOST(false);
    this.stopZombieTensionOST();
    this.stopProjectorMusic(false);
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
  }

  /**
   * Starts the clean continuous gameplay soundtrack with the last 5.0 seconds trimmed programmatically.
   * Uses a single cached AudioBuffer & single AudioBufferSourceNode with native loopEnd to prevent overlap, stutter, or RAM duplication.
   */
  async startGameplayBGM(): Promise<void> {
    // Guarantee intro track is stopped before starting gameplay BGM
    this.stopIntroSequence();
    if (this.projectorActive || this.bossOstTimer !== null || this.zombieOstActive) return;
    this.bgmRequested = true;
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain || this.disposed) return;

    if (this.bgmSource) {
      this.bgmGain.gain.setTargetAtTime(0.72, ctx.currentTime, 0.6);
      return;
    }

    const buf = await this.preloadBgmBuffer(ctx);
    if (this.disposed || !this.bgmRequested || !buf || this.bgmSource) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const trimmedLoopEnd =
      this.bgmShouldTrimOutro && buf.duration > BGM_TRIM_END_SECONDS + 1.0
        ? Math.max(0.5, buf.duration - BGM_TRIM_END_SECONDS)
        : buf.duration;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = trimmedLoopEnd;

    this.bgmGain.gain.cancelScheduledValues(ctx.currentTime);
    this.bgmGain.gain.setValueAtTime(0.001, ctx.currentTime);
    this.bgmGain.gain.linearRampToValueAtTime(0.72, ctx.currentTime + 1.8);

    src.connect(this.bgmGain);
    src.start(ctx.currentTime);
    this.bgmSource = src;
  }

  stopGameplayBGM(): void {
    this.bgmRequested = false;
    if (this.bgmSource) {
      try {
        this.bgmSource.stop();
        this.bgmSource.disconnect();
      } catch {
        // stopped
      }
      this.bgmSource = null;
    }
    if (this.ctx && this.bgmGain) {
      this.bgmGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.bgmGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
  }

  /**
   * Kept as clean no-ops so callers never trigger any static/white noise background loops.
   */
  setZone(_zone: 'hospital' | 'basement' | 'courtyard'): void {
    // Clean silence between gameplay BGM & crisp foley — zero background noise!
  }

  startAmbience(_menuMode = false): void {
    // Zero procedural noise/static/oscillator hum — only preloads music buffers cleanly.
    const ctx = this.ensureContext();
    if (ctx) {
      void this.preloadIntroMusicBuffer(ctx);
      void this.preloadBgmBuffer(ctx);
    }
  }

  stopAmbience(): void {
    // No procedural noise loops running.
  }

  updateWaterFlow(_factor: number): void {
    // Disabled procedural white-noise water hiss for clean horror audio.
  }

  private stopIntroAudioNodes(): void {
    if (this.introMusicSource) {
      try {
        this.introMusicSource.stop();
        this.introMusicSource.disconnect();
      } catch {
        // stopped
      }
      this.introMusicSource = null;
    }

    if (this.ctx && this.introGain) {
      this.introGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.introGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
  }

  stopIntroSequence(): void {
    this.introRunId++;
    if (this.introIntervalId !== null) {
      window.clearInterval(this.introIntervalId);
      this.introIntervalId = null;
    }
    for (const id of this.introTimers) window.clearTimeout(id);
    this.introTimers = [];
    this.stopIntroAudioNodes();
  }

  /**
   * Plays the music-only intro track via Web Audio API AudioBufferSourceNode.
   * Stops immediately at 18.0s, on skip, on visibilitychange, or before gameplay BGM begins.
   */
  async startIntroSequence(
    onTickTime: (elapsedSec: number) => void,
    onBlackoutSilence: () => void,
    onIntroComplete: () => void,
  ): Promise<void> {
    this.stopGameplayBGM();
    this.stopIntroSequence();
    const runId = this.introRunId;

    const ctx = this.ensureContext();
    if (!ctx || !this.introGain || !this.masterGain) return;

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setValueAtTime(this.effectiveVolume(), ctx.currentTime);
    this.introGain.gain.cancelScheduledValues(ctx.currentTime);
    this.introGain.gain.setValueAtTime(1.0, ctx.currentTime);

    // Pre-decode gameplay BGM in parallel during intro so awakening transition is instantaneous!
    void this.preloadBgmBuffer(ctx);

    // Load intro music (or user custom uploaded audio) — old narration voice removed completely!
    let musicBuffer: AudioBuffer | null = null;
    try {
      musicBuffer = this.customIntroBuffer ? this.customIntroBuffer : await this.preloadIntroMusicBuffer(ctx);
    } catch {
      musicBuffer = null;
    }
    if (this.disposed || runId !== this.introRunId || this.isHidden) return;

    const now = ctx.currentTime;
    const endTime = INTRO_DURATION_SECONDS;

    // Dramatic Background Music for the 18s music-only intro
    if (musicBuffer) {
      try {
        const mSrc = ctx.createBufferSource();
        mSrc.buffer = musicBuffer;
        const mGain = ctx.createGain();
        mGain.gain.setValueAtTime(0.001, now);
        mGain.gain.linearRampToValueAtTime(INTRO_MUSIC_GAIN, now + 0.06);
        mGain.gain.setValueAtTime(INTRO_MUSIC_GAIN, now + endTime - 0.45);
        mGain.gain.linearRampToValueAtTime(0, now + endTime);
        mSrc.connect(mGain);
        mGain.connect(this.introGain);
        mSrc.start(now);
        mSrc.stop(now + Math.min(musicBuffer.duration, endTime));
        this.introMusicSource = mSrc;
      } catch {
        this.introMusicSource = null;
      }
    }

    const audioStart = now;
    this.introIntervalId = window.setInterval(() => {
      if (this.disposed || runId !== this.introRunId) {
        if (this.introIntervalId !== null) {
          window.clearInterval(this.introIntervalId);
          this.introIntervalId = null;
        }
        return;
      }
      const el = Math.max(0, ctx.currentTime - audioStart);
      onTickTime(el);
      if (el >= endTime && this.introIntervalId !== null) {
        window.clearInterval(this.introIntervalId);
        this.introIntervalId = null;
      }
    }, 35);

    this.introTimers.push(
      window.setTimeout(() => {
        if (this.disposed || runId !== this.introRunId) return;
        this.stopIntroAudioNodes();
        onBlackoutSilence();
      }, Math.floor(endTime * 1000)),
    );

    this.introTimers.push(
      window.setTimeout(() => {
        // CRITICAL: check runId BEFORE stopIntroSequence() increments introRunId!
        if (this.disposed || runId !== this.introRunId) return;
        this.stopIntroSequence();
        onIntroComplete();
      }, Math.floor((endTime + 2.0) * 1000)),
    );
  }

  // === CLEAN, ZERO-STATIC FOLEY & HORROR CUES ===

  playECGBeep(distanceFactor: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted || distanceFactor <= 0.04) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    const g = ctx.createGain();
    const vol = 0.048 * distanceFactor;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.006);
    g.gain.setValueAtTime(vol, now + 0.052);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.088);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playDangerHeartbeat(intensity: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted || intensity <= 0.05) return;
    const now = ctx.currentTime;
    const amp = Math.min(0.48, 0.1 + intensity * 0.36);
    const beat = (off: number, f0: number, mul: number) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, now + off);
      osc.frequency.exponentialRampToValueAtTime(30, now + off + 0.13);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(amp * mul, now + off + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.17);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + off);
      osc.stop(now + off + 0.19);
    };
    beat(0, 72, 1.0);
    beat(0.18, 56, 0.74);
  }

  playFootstep(
    mode: 'walk' | 'crouch' | 'sprint',
    surface: 'tile' | 'wet_tile' | 'wood' | 'asphalt' | 'concrete' | 'gravel' = 'tile',
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const volume = mode === 'sprint' ? 0.24 : mode === 'crouch' ? 0.08 : 0.15;
    const baseFreq =
      surface === 'wood'
        ? 112
        : surface === 'wet_tile'
          ? 168
          : surface === 'asphalt'
            ? 84
            : surface === 'concrete'
              ? 76
              : surface === 'gravel'
                ? 68
                : mode === 'sprint'
                  ? 124
                  : 94;

    const thud = ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(baseFreq + (Math.random() - 0.5) * 14, now);
    thud.frequency.exponentialRampToValueAtTime(36, now + 0.07);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = surface === 'wet_tile' ? 680 : 340;
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.0001, now);
    tg.gain.linearRampToValueAtTime(volume, now + 0.008);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    thud.connect(lp);
    lp.connect(tg);
    tg.connect(this.masterGain);
    thud.start(now);
    thud.stop(now + 0.095);
  }

  playEnemyFootstep(distanceFactor: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted || distanceFactor <= 0.04) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(66, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.13);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.36 * distanceFactor, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playDoorCreak(opening: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    // Clean wooden door latch + smooth low creak
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(opening ? 138 : 168, now);
    osc.frequency.linearRampToValueAtTime(opening ? 176 : 112, now + 0.34);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  playCabinetCreak(opening: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(opening ? 220 : 260, now);
    osc.frequency.linearRampToValueAtTime(opening ? 290 : 180, now + 0.22);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playDrawerSlide(opening: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(opening ? 145 : 185, now);
    osc.frequency.linearRampToValueAtTime(opening ? 210 : 120, now + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playSheetRustle(): void {
    // Clean soft low thump when rising/lying on bed (zero static hiss!)
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playHidingBreath(): void {
    // Removed noise-based breathing hiss.
  }

  playFlickerSnap(): void {
    // Removed white-noise flicker crackle.
  }

  playFlashlightClick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(820, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playItemPickup(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playItemDrop(metallic = true): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const [delay, gain, mul] of [
      [0, 0.22, 1.0],
      [0.11, 0.1, 1.2],
    ]) {
      const thud = ctx.createOscillator();
      thud.type = metallic ? 'triangle' : 'sine';
      thud.frequency.setValueAtTime((metallic ? 240 : 120) * mul, now + delay);
      thud.frequency.exponentialRampToValueAtTime(48, now + delay + 0.09);
      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, now + delay);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.11);
      thud.connect(g);
      g.connect(this.masterGain);
      thud.start(now + delay);
      thud.stop(now + delay + 0.12);
    }
  }

  playItemDropByType(kind: 'heavy_metal' | 'key' | 'plastic' | 'paper' | 'soft'): void {
    if (kind === 'key') {
      this.playKeyTurn();
      this.playItemDrop(true);
      return;
    }
    this.playItemDrop(kind !== 'paper' && kind !== 'soft');
  }

  playKeyTurn(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const [off, freq] of [
      [0, 1280],
      [0.13, 980],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + off);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.06, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.06);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.065);
    }
  }

  playBatteryReload(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playKeypadBeep(freq = 640): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playLockedRattle(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const off of [0, 0.085]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now + off);
      osc.frequency.exponentialRampToValueAtTime(70, now + off + 0.05);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.15, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.06);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.07);
    }
  }

  playPaperRustle(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.04, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playUiTick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.045);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playHoldScrape(): void {
    // Clean no-op (instant single-tap interactions enabled)
  }

  playVictoryChord(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const f of [220.0, 277.18, 329.63, 440.0]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 3.3);
    }
  }

  playGlassShatter(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const off = i * 0.045;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2800 + Math.random() * 2400, now + off);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.075 * (1 - i / 8), now + off);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.14);
      osc.connect(sg);
      sg.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.16);
    }
  }

  playWoodBreak(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const [off, f0] of [
      [0, 145],
      [0.06, 180],
      [0.14, 110],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f0, now + off);
      osc.frequency.exponentialRampToValueAtTime(42, now + off + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.16);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.18);
    }
  }

  playChainCut(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playGeneratorStart(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(38, now);
    osc.frequency.exponentialRampToValueAtTime(84, now + 1.2);
    osc.frequency.exponentialRampToValueAtTime(58, now + 2.2);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.6);
  }

  playTrapSnap(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const clang = ctx.createOscillator();
    clang.type = 'triangle';
    clang.frequency.setValueAtTime(420, now);
    clang.frequency.exponentialRampToValueAtTime(84, now + 0.18);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.32, now);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    clang.connect(cg);
    cg.connect(this.masterGain);
    clang.start(now);
    clang.stop(now + 0.24);
  }

  playWeaponHit(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playDogBark(distanceFactor = 1.0): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted || distanceFactor <= 0.05) return;
    const now = ctx.currentTime;
    for (const off of [0, 0.22]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280 + Math.random() * 35, now + off);
      osc.frequency.exponentialRampToValueAtTime(115, now + off + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.28 * distanceFactor, now + off + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.16);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.18);
    }
  }

  playSnakeHiss(): void {
    // Clean high-pitched reptile rattle alert (zero static noise!)
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const off = i * 0.07;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1950 - i * 120, now + off);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.06, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.055);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.065);
    }
  }

  playCrowScare(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const off of [0, 0.24]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(740, now + off);
      osc.frequency.linearRampToValueAtTime(510, now + off + 0.16);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.16, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.19);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.21);
    }
  }

  playOwlHoot(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const hoot = (off: number, dur: number, f0: number, f1: number, amp: number) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, now + off);
      osc.frequency.exponentialRampToValueAtTime(f1, now + off + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(amp, now + off + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + off);
      osc.stop(now + off + dur + 0.05);
    };
    hoot(0, 0.34, 410, 340, 0.09);
    hoot(0.42, 0.56, 360, 275, 0.11);
  }

  // === NEW ENVIRONMENTAL, ELEVATOR, FOOD, SPRAY, WEATHER & PROJECTOR AUDIO ===

  playElevatorDing(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const [off, f, amp] of [
      [0, 698.46, 0.14],
      [0.14, 523.25, 0.11],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + off);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(amp, now + off + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.65);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.7);
    }
  }

  playElevatorMove(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(52, now);
    osc.frequency.linearRampToValueAtTime(74, now + 0.8);
    osc.frequency.setValueAtTime(74, now + 1.4);
    osc.frequency.linearRampToValueAtTime(48, now + 2.2);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.35);
    g.gain.setValueAtTime(0.14, now + 1.5);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.3);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.35);
  }

  playFuseSnap(powerOn: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(powerOn ? 180 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(powerOn ? 620 : 62, now + (powerOn ? 0.22 : 0.42));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + (powerOn ? 0.28 : 0.48));
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.52);
  }

  playSprayPaint(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    // Short filtered aerosol burst (no lingering noise)
    const len = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3400;
    bp.Q.value = 1.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  playCanOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const [off, f0, f1, dur] of [
      [0, 1480, 620, 0.05],
      [0.065, 2240, 980, 0.09],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f0, now + off);
      osc.frequency.exponentialRampToValueAtTime(f1, now + off + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.12, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + dur + 0.015);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + dur + 0.02);
    }
  }

  playChewBite(isDrink = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    if (isDrink) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210 + Math.random() * 40, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.18);
      return;
    }
    // Crisp realistic chew & swallow low-mid pulses
    for (let i = 0; i < 2; i++) {
      const off = i * 0.11;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160 + Math.random() * 55, now + off);
      osc.frequency.exponentialRampToValueAtTime(62, now + off + 0.065);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 460;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.12, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.08);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.09);
    }
  }

  playSatisfiedSigh(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const [off, f, dur] of [
      [0, 330, 0.24],
      [0.14, 440, 0.42],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + off);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(0.07, now + off + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + dur + 0.05);
    }
  }

  updateRainAmbience(dt: number, factor: number): void {
    if (factor <= 0.06 || this.muted || this.isHidden) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    this.rainCooldown -= dt;
    if (this.rainCooldown > 0) return;
    this.rainCooldown = Math.max(0.045, 0.16 - factor * 0.1);
    const now = ctx.currentTime;
    const drops = factor > 0.6 ? 2 : 1;
    for (let i = 0; i < drops; i++) {
      const off = i * 0.028;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900 + Math.random() * 1400, now + off);
      osc.frequency.exponentialRampToValueAtTime(420, now + off + 0.028);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.028 * factor, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.032);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.036);
    }
  }

  playRadioPulse(_distanceFactor: number): void {
    // Cleaned: removed lingering radio oscillator drone for pure crisp horror audio.
  }

  playProjectorGlitch(): void {
    // Cleaned: removed harsh sawtooth glitch buzz.
  }

  playDoorPeekSlide(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.linearRampToValueAtTime(132, now + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.028, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /**
   * Realistic soft sleepy yawn & bed stretch sound ("أهااا") when waking up on the hospital bed.
   * Built purely with smooth formant-filtered warm sine/triangle sweeps (zero static or hiss).
   */
  playYawnStretch(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;

    // Gentle inhale rising slightly
    const inhale = ctx.createOscillator();
    inhale.type = 'sine';
    inhale.frequency.setValueAtTime(165, now + 0.3);
    inhale.frequency.exponentialRampToValueAtTime(255, now + 1.1);
    const ig = ctx.createGain();
    ig.gain.setValueAtTime(0.0001, now + 0.3);
    ig.gain.linearRampToValueAtTime(0.032, now + 0.72);
    ig.gain.exponentialRampToValueAtTime(0.0001, now + 1.18);
    inhale.connect(ig);
    ig.connect(this.masterGain);
    inhale.start(now + 0.3);
    inhale.stop(now + 1.22);

    // Warm falling vocal yawn formant ("Ahhhh...")
    const v1 = ctx.createOscillator();
    v1.type = 'triangle';
    v1.frequency.setValueAtTime(295, now + 1.25);
    v1.frequency.linearRampToValueAtTime(322, now + 1.65);
    v1.frequency.exponentialRampToValueAtTime(152, now + 3.05);

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(760, now + 1.25);
    f1.frequency.linearRampToValueAtTime(920, now + 1.75);
    f1.frequency.exponentialRampToValueAtTime(520, now + 3.05);
    f1.Q.value = 3.2;

    const vg = ctx.createGain();
    vg.gain.setValueAtTime(0.0001, now + 1.25);
    vg.gain.linearRampToValueAtTime(0.11, now + 1.55);
    vg.gain.setValueAtTime(0.095, now + 2.15);
    vg.gain.exponentialRampToValueAtTime(0.0001, now + 3.15);

    v1.connect(f1);
    f1.connect(vg);
    vg.connect(this.masterGain);
    v1.start(now + 1.25);
    v1.stop(now + 3.2);

    // Subtle wooden bed spring stretch creak as player rises
    const creak = ctx.createOscillator();
    creak.type = 'sine';
    creak.frequency.setValueAtTime(102, now + 3.25);
    creak.frequency.linearRampToValueAtTime(86, now + 3.7);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.0001, now + 3.25);
    cg.gain.linearRampToValueAtTime(0.04, now + 3.35);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 3.78);
    creak.connect(cg);
    cg.connect(this.masterGain);
    creak.start(now + 3.25);
    creak.stop(now + 3.82);
  }

  playReviveComplete(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const [off, f] of [
      [0, 392.0],
      [0.12, 493.88],
      [0.24, 587.33],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + off);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(0.11, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.42);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.46);
    }
  }

  /**
   * Balanced playful reaction / meme sound cues for multiplayer emotes & dances.
   */
  playEmoteSound(emote: 'wave' | 'dance' | 'clap' | 'salute' | 'laugh'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const tone = (off: number, f0: number, f1: number, dur: number, amp = 0.09, type: OscillatorType = 'triangle') => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, now + off);
      osc.frequency.exponentialRampToValueAtTime(f1, now + off + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(amp, now + off + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + off);
      osc.stop(now + off + dur + 0.02);
    };
    if (emote === 'wave') {
      tone(0, 440, 620, 0.14, 0.08);
      tone(0.16, 620, 520, 0.14, 0.07);
    } else if (emote === 'dance') {
      tone(0, 261.6, 261.6, 0.12, 0.09);
      tone(0.14, 329.6, 329.6, 0.12, 0.09);
      tone(0.28, 392.0, 440.0, 0.16, 0.1);
      tone(0.46, 523.2, 392.0, 0.22, 0.09);
    } else if (emote === 'clap') {
      for (const off of [0, 0.18, 0.36]) {
        tone(off, 480, 140, 0.07, 0.1);
      }
    } else if (emote === 'salute') {
      tone(0, 392, 523.25, 0.18, 0.09, 'sine');
      tone(0.2, 523.25, 523.25, 0.24, 0.08, 'sine');
    } else if (emote === 'laugh') {
      for (const [off, f] of [
        [0, 520],
        [0.14, 480],
        [0.28, 440],
        [0.42, 400],
      ]) {
        tone(off, f, f * 0.72, 0.11, 0.08);
      }
    }
  }

  /**
   * Comedic reaction SFX triggered from customizable F1–F12 keys.
   */
  playReactionSound(kind: 'shock' | 'gasp' | 'fail' | 'cheer'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const tone = (off: number, f0: number, f1: number, dur: number, amp = 0.11, type: OscillatorType = 'sawtooth') => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, now + off);
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, f1), now + off + dur);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1400;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.linearRampToValueAtTime(amp, now + off + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + off);
      osc.stop(now + off + dur + 0.02);
    };
    if (kind === 'shock') {
      // Comedic dramatic boom + high sting
      tone(0, 180, 55, 0.42, 0.14, 'triangle');
      tone(0.02, 740, 1180, 0.14, 0.08, 'square');
    } else if (kind === 'gasp') {
      // Quick comedic upward inhale chirp
      tone(0, 320, 920, 0.19, 0.08, 'sine');
      tone(0.21, 780, 620, 0.1, 0.05, 'triangle');
    } else if (kind === 'fail') {
      // Classic wah-wah descending trombone
      tone(0, 311, 293, 0.24, 0.09, 'sawtooth');
      tone(0.27, 293, 277, 0.24, 0.09, 'sawtooth');
      tone(0.54, 277, 261, 0.24, 0.09, 'sawtooth');
      tone(0.81, 261, 200, 0.56, 0.11, 'sawtooth');
    } else if (kind === 'cheer') {
      // Ta-Da celebratory brass triad
      tone(0, 523.25, 523.25, 0.13, 0.08, 'triangle');
      tone(0.15, 659.25, 659.25, 0.13, 0.08, 'triangle');
      tone(0.3, 783.99, 783.99, 0.45, 0.1, 'triangle');
      tone(0.3, 1046.5, 1046.5, 0.45, 0.07, 'sine');
    }
  }

  async warmUpBuffers(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;
    await Promise.allSettled([this.preloadIntroMusicBuffer(ctx), this.preloadBgmBuffer(ctx)]);
  }

  /**
   * Stops gameplay BGM and plays a haunting 40-second melancholic minor piano/string score
   * synchronized with the Administration Room Projector story of the two children.
   */
  startProjectorMusic(): void {
    this.stopProjectorMusic(false);
    this.projectorActive = true;
    this.stopGameplayBGM();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.disposed) return;

    const melody: [number, number, number][] = [
      // [timeSec, freqHz, duration] — Sad D-minor haunting progression
      [0.4, 293.66, 2.2],
      [2.4, 349.23, 1.8],
      [4.2, 329.63, 1.8],
      [6.2, 261.63, 2.2],
      [8.5, 220.0, 2.4],
      [10.8, 174.61, 3.0], // Entering dark parking basement P
      [13.4, 185.0, 2.0],
      [15.6, 174.61, 2.2],
      [18.0, 146.83, 2.8], // Creature approaches
      [20.6, 155.56, 2.0],
      [22.8, 110.0, 2.2], // 23s tragic moment
      [24.8, 138.59, 2.0],
      [27.6, 103.83, 2.4], // 28s second tragic moment
      [32.2, 293.66, 2.8], // Very sad mournful ending motif (32-40s)
      [34.6, 261.63, 2.4],
      [36.8, 220.0, 2.4],
      [38.4, 146.83, 2.2],
    ];

    let step = 0;
    const playStep = () => {
      if (!this.projectorActive || this.disposed || !this.ctx || !this.masterGain || this.isHidden || this.muted) return;
      if (step >= melody.length) return;
      const now = this.ctx.currentTime;
      const [, freq, dur] = melody[step++];
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const harm = this.ctx.createOscillator();
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(freq * 0.5, now);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(lp);
      harm.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      harm.start(now);
      osc.stop(now + dur + 0.08);
      harm.stop(now + dur + 0.08);
    };

    const startMs = performance.now();
    this.projectorTimer = window.setInterval(() => {
      if (!this.projectorActive || this.disposed) {
        if (this.projectorTimer !== null) {
          window.clearInterval(this.projectorTimer);
          this.projectorTimer = null;
        }
        return;
      }
      const elapsed = (performance.now() - startMs) / 1000;
      if (step < melody.length && elapsed >= melody[step][0]) {
        playStep();
      }
      if (elapsed >= 28.0 && elapsed <= 32.0 && Math.random() < 0.28) {
        this.playProjectorGlitch();
      }
      if (elapsed >= 40.5) {
        this.stopProjectorMusic(true);
      }
    }, 120);
  }

  stopProjectorMusic(resumeBgm = true): void {
    this.projectorActive = false;
    if (this.projectorTimer !== null) {
      window.clearInterval(this.projectorTimer);
      this.projectorTimer = null;
    }
    if (resumeBgm && !this.disposed) {
      void this.startGameplayBGM();
    }
  }

  playCaughtJumpscare(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    // Clean dramatic horror slam chord (zero white noise static!)
    for (const f of [92, 110, 116.5, 220, 233]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.68, now + 0.9);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.98);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.02);
    }
  }

  // === BOSS OST, ZOMBIE TENSION OST & PSYCHOLOGICAL HORROR SFX ===

  startBossOST(): void {
    if (this.bossOstTimer !== null) return;
    this.stopGameplayBGM();
    this.stopZombieTensionOST();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.disposed) return;
    this.bossOstStep = 0;
    const bassNotes = [55.0, 55.0, 65.41, 51.91, 55.0, 73.42, 65.41, 49.0];
    this.bossOstTimer = window.setInterval(() => {
      if (this.disposed || !this.ctx || !this.masterGain || this.isHidden || this.muted) return;
      const now = this.ctx.currentTime;
      const beat = this.bossOstStep % 8;
      // Heavy war-drum kick
      const kick = this.ctx.createOscillator();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(beat % 2 === 0 ? 115 : 88, now);
      kick.frequency.exponentialRampToValueAtTime(32, now + 0.16);
      const kg = this.ctx.createGain();
      kg.gain.setValueAtTime(0.001, now);
      kg.gain.linearRampToValueAtTime(beat % 2 === 0 ? 0.34 : 0.22, now + 0.01);
      kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      kick.connect(kg);
      kg.connect(this.masterGain);
      kick.start(now);
      kick.stop(now + 0.22);

      // Driving low brass pulse
      const brass = this.ctx.createOscillator();
      brass.type = 'triangle';
      brass.frequency.setValueAtTime(bassNotes[beat], now);
      const blp = this.ctx.createBiquadFilter();
      blp.type = 'lowpass';
      blp.frequency.value = 340;
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.001, now);
      bg.gain.linearRampToValueAtTime(0.16, now + 0.03);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      brass.connect(blp);
      blp.connect(bg);
      bg.connect(this.masterGain);
      brass.start(now);
      brass.stop(now + 0.35);

      if (beat === 4 || beat === 7) {
        const stab = this.ctx.createOscillator();
        stab.type = 'triangle';
        stab.frequency.setValueAtTime(beat === 4 ? 233.08 : 220.0, now);
        const sg = this.ctx.createGain();
        sg.gain.setValueAtTime(0.001, now);
        sg.gain.linearRampToValueAtTime(0.08, now + 0.02);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        stab.connect(sg);
        sg.connect(this.masterGain);
        stab.start(now);
        stab.stop(now + 0.26);
      }
      this.bossOstStep++;
    }, 280);
  }

  stopBossOST(resumeNormal = true): void {
    if (this.bossOstTimer !== null) {
      window.clearInterval(this.bossOstTimer);
      this.bossOstTimer = null;
    }
    if (resumeNormal && !this.disposed) {
      if (this.zombieOstActive) this.startZombieTensionOST();
      else void this.startGameplayBGM();
    }
  }

  startZombieTensionOST(): void {
    this.zombieOstActive = true;
    if (this.bossOstTimer !== null || this.zombieOstTimer !== null) return;
    this.stopGameplayBGM();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.disposed) return;
    this.zombieOstStep = 0;
    const notes = [41.2, 43.65, 38.89, 41.2];
    this.zombieOstTimer = window.setInterval(() => {
      if (this.disposed || !this.ctx || !this.masterGain || this.isHidden || this.muted) return;
      const now = this.ctx.currentTime;
      const s = this.zombieOstStep % 4;
      const pulse = this.ctx.createOscillator();
      pulse.type = 'triangle';
      pulse.frequency.setValueAtTime(notes[s], now);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 210;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      pulse.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      pulse.start(now);
      pulse.stop(now + 0.68);
      this.zombieOstStep++;
    }, 760);
  }

  stopZombieTensionOST(): void {
    if (this.zombieOstTimer !== null) {
      window.clearInterval(this.zombieOstTimer);
      this.zombieOstTimer = null;
    }
  }

  resetMusicState(): void {
    this.zombieOstActive = false;
    this.stopBossOST(false);
    this.stopZombieTensionOST();
  }

  playGorillaRoar(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const [f0, f1] of [
      [140, 62],
      [96, 48],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.linearRampToValueAtTime(f0 * 1.24, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(f1, now + 0.92);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 540;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.96);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.0);
    }
  }

  playGorillaSlam(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.28);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.42, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  playHeavyDoorPush(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(84, now);
    osc.frequency.linearRampToValueAtTime(62, now + 0.35);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playStatueShatter(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const off = i * 0.07;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180 + Math.random() * 240, now + off);
      osc.frequency.exponentialRampToValueAtTime(38, now + off + 0.24);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.28, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.28);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.3);
    }
  }

  setMonsterOcclusion(muffled: boolean): void {
    if (!this.ctx || !this.monsterOcclusionFilter) return;
    const target = muffled ? 560 : 18000;
    this.monsterOcclusionFilter.frequency.setTargetAtTime(target, this.ctx.currentTime, 0.12);
  }

  private monsterOut(): AudioNode | null {
    return this.monsterOcclusionFilter || this.masterGain;
  }

  playZombieFootstep(distanceFactor: number): void {
    const ctx = this.ctx;
    const out = this.monsterOut();
    if (!ctx || !out || this.isHidden || this.muted || distanceFactor <= 0.04) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(78, now);
    osc.frequency.exponentialRampToValueAtTime(22, now + 0.16);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45 * distanceFactor, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playZombieBrutalKill(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    // Pain scream descending + chewing/tearing low thuds
    const scream = ctx.createOscillator();
    scream.type = 'sawtooth';
    scream.frequency.setValueAtTime(620, now);
    scream.frequency.linearRampToValueAtTime(480, now + 0.4);
    scream.frequency.exponentialRampToValueAtTime(160, now + 1.05);
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.value = 920;
    lp.Q.value = 1.6;
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.24, now + 0.05);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    scream.connect(lp);
    lp.connect(sg);
    sg.connect(this.masterGain);
    scream.start(now);
    scream.stop(now + 1.2);
    for (let i = 0; i < 4; i++) {
      this.playChewBite(false);
    }
  }

  playGhostJumpScare(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const f of [311.1, 466.16, 622.25]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, now + 0.65);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.72);
    }
  }

  playWheelchairScare(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    // Sudden rolling metallic rattle + sharp horror sting
    for (let i = 0; i < 5; i++) {
      const off = i * 0.08;
      const r = ctx.createOscillator();
      r.type = 'triangle';
      r.frequency.setValueAtTime(340 + i * 35, now + off);
      r.frequency.exponentialRampToValueAtTime(120, now + off + 0.06);
      const rg = ctx.createGain();
      rg.gain.setValueAtTime(0.12, now + off);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.07);
      r.connect(rg);
      rg.connect(this.masterGain);
      r.start(now + off);
      r.stop(now + off + 0.08);
    }
    this.playGhostJumpScare();
  }

  playBatSwarmSound(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 10; i++) {
      const off = i * 0.095;
      const f = ctx.createOscillator();
      f.type = 'sine';
      f.frequency.setValueAtTime(1900 + Math.random() * 1400, now + off);
      f.frequency.exponentialRampToValueAtTime(980, now + off + 0.06);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.055, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.07);
      f.connect(g);
      g.connect(this.masterGain);
      f.start(now + off);
      f.stop(now + off + 0.08);
    }
  }

  playMannequinStep(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playBandageTick(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const bufSize = Math.floor(ctx.sampleRate * 0.08);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  playShoveThud(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.16);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playGurneyRoll(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.linearRampToValueAtTime(118, now + 0.09);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playIntercomChime(on: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const freqs = on ? [660, 880] : [880, 520];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.09);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, now + idx * 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.18);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.2);
    });
  }

  playRecallActivate(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    [220, 330, 440, 660, 880].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.11);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.12, now + i * 0.11);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.55);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.58);
    });
  }

  playDoorBreakCrack(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const bufSize = Math.floor(ctx.sampleRate * 0.24);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.5);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 650;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  playWatchTick(isTock = false): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isTock ? 2250 : 2850, now);
    osc.frequency.exponentialRampToValueAtTime(isTock ? 980 : 1240, now + 0.022);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.065, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  playMimicLaughFade(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const freqs = [360, 320, 290, 250, 215, 180];
    freqs.forEach((f, idx) => {
      const off = idx * 0.14;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + off);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + off + 0.11);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 680 - idx * 65;
      bp.Q.value = 2.4;
      const g = ctx.createGain();
      const peak = 0.16 * Math.pow(0.76, idx);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(peak, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.13);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.monsterOut()!);
      osc.start(now + off);
      osc.stop(now + off + 0.14);
    });
  }

  playTripwireBell(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const off = i * 0.09;
      const bell = ctx.createOscillator();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(i % 2 === 0 ? 1560 : 1780, now + off);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22 * (1 - i * 0.16), now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.36);
      bell.connect(g);
      g.connect(this.masterGain);
      bell.start(now + off);
      bell.stop(now + off + 0.38);
    }
  }

  playFloorCollapse(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const bufSize = Math.floor(ctx.sampleRate * 0.42);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.3);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 480;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    src.start(now);

    const drop = ctx.createOscillator();
    drop.type = 'sine';
    drop.frequency.setValueAtTime(110, now + 0.08);
    drop.frequency.exponentialRampToValueAtTime(24, now + 0.55);
    const dg = ctx.createGain();
    dg.gain.setValueAtTime(0.42, now + 0.08);
    dg.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    drop.connect(dg);
    dg.connect(this.masterGain);
    drop.start(now + 0.08);
    drop.stop(now + 0.6);
  }

  playMirrorCrack(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const off = i * 0.032;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(2600 + Math.random() * 2200, now + off);
      osc.frequency.exponentialRampToValueAtTime(640, now + off + 0.07);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.09);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.1);
    }
    this.playGhostJumpScare();
  }

  playBarricadeHammer(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const off = i * 0.16;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(175, now + off);
      osc.frequency.exponentialRampToValueAtTime(48, now + off + 0.11);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.32, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.13);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.14);
    }
  }

  playRedFlashlightClick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playPolaroidFlash(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    // Crisp mechanical shutter click + capacitor pop
    const click = ctx.createOscillator();
    click.type = 'triangle';
    click.frequency.setValueAtTime(1400, now);
    click.frequency.exponentialRampToValueAtTime(320, now + 0.05);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.24, now);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    click.connect(cg);
    cg.connect(this.masterGain);
    click.start(now);
    click.stop(now + 0.065);

    const wh = ctx.createOscillator();
    wh.type = 'sine';
    wh.frequency.setValueAtTime(980, now + 0.08);
    wh.frequency.exponentialRampToValueAtTime(2400, now + 0.42);
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.001, now + 0.08);
    wg.gain.linearRampToValueAtTime(0.045, now + 0.12);
    wg.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
    wh.connect(wg);
    wg.connect(this.masterGain);
    wh.start(now + 0.08);
    wh.stop(now + 0.45);
  }

  playLighterFlick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1950, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playEmfBeep(level: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.isHidden || this.muted || level <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(720 + level * 190, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.035 + level * 0.012, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playPoisonBreak(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const off = i * 0.03;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(2400 + i * 320, now + off);
      osc.frequency.exponentialRampToValueAtTime(780, now + off + 0.06);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.07);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.075);
    }
  }

  playCraftSnap(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (const [f, off] of [[420, 0], [660, 0.08]]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + off);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.15, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.09);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.1);
    }
  }

  playPhoneRing(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const off = i * 0.06;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 1120 : 1480, now + off);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.09, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.055);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.06);
    }
  }

  playPhoneWhisper(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const off = i * 0.24;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220 + i * 35, now + off);
      osc.frequency.exponentialRampToValueAtTime(140, now + off + 0.2);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.11, now + off + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.22);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.24);
    }
  }

  playIceCrack(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const off = i * 0.04;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(3200 - i * 480, now + off);
      osc.frequency.exponentialRampToValueAtTime(900, now + off + 0.05);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.06);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.065);
    }
  }

  playFuelPour(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      const off = i * 0.14;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160 + i * 32, now + off);
      osc.frequency.linearRampToValueAtTime(240 + i * 38, now + off + 0.11);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.08, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.12);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.13);
    }
  }

  /**
   * Cursed Grand Piano sequence: EXACTLY 3.0s loud haunting chord strikes
   * followed by 2.0s smoothly fading harmonic echo (5.0s total). Does NOT attract monsters!
   */
  playCursedPianoSequence(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const chords = [
      { t: 0.0, notes: [110.0, 130.81, 164.81, 220.0, 329.63] },
      { t: 0.95, notes: [103.83, 123.47, 155.56, 207.65, 311.13] },
      { t: 1.9, notes: [98.0, 116.54, 146.83, 196.0, 293.66] },
      { t: 2.55, notes: [82.41, 123.47, 164.81, 246.94, 329.63] },
    ];
    for (const ch of chords) {
      const strikeAt = now + ch.t;
      const tailEnd = ch.t === 2.55 ? now + 5.0 : strikeAt + 1.55;
      for (const f of ch.notes) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, strikeAt);
        const harm = ctx.createOscillator();
        harm.type = 'sine';
        harm.frequency.setValueAtTime(f * 2.002, strikeAt);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, strikeAt);
        g.gain.linearRampToValueAtTime(ch.t === 2.55 ? 0.14 : 0.11, strikeAt + 0.02);
        // Loud up to 3.0s, then 2.0s fading echo to 5.0s total
        g.gain.exponentialRampToValueAtTime(0.0001, tailEnd);
        osc.connect(g);
        harm.connect(g);
        g.connect(this.masterGain);
        osc.start(strikeAt);
        harm.start(strikeAt);
        osc.stop(tailEnd + 0.04);
        harm.stop(tailEnd + 0.04);
      }
    }
  }

  playWallWrite(mode: 'blood' | 'chalk'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = mode === 'chalk' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(mode === 'chalk' ? 1950 : 280, now);
    osc.frequency.linearRampToValueAtTime(mode === 'chalk' ? 1420 : 190, now + 0.09);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playPowerBreaker(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.1);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playCorpseSearch(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const off = i * 0.11;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360 + i * 70, now + off);
      osc.frequency.exponentialRampToValueAtTime(180, now + off + 0.08);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.09, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.09);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.1);
    }
  }

  playLightningCrack(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isHidden || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(26, now + 0.95);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(980, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + 0.9);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  dispose(): void {
    this.disposed = true;
    this.silenceImmediately();
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('pagehide', this.handlePageHide);
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
