import {
  AUDIO_MANIFEST,
  type BgmCueId,
  type BgmSyncGroup,
  type StingerCueId,
} from './audioManifest';

export interface PlayBgmOptions {
  /** Crossfade duration in milliseconds (default 420ms). Ignored when `hardCut` is true. */
  fadeMs?: number;
  /** Instant hard stop of previous track (with 10ms anti-click ramp) for dramatic interruptions. */
  hardCut?: boolean;
  /** Preserve rhythmic playback position when switching between tracks in the same syncGroup. */
  syncPosition?: boolean;
  /** Force restarting the same track from 0:00 (default false — never restarts already-playing track). */
  forceRestart?: boolean;
  /** Explicit start offset in seconds (used by Developer Loop Tuner seek & seam preview). */
  startOffsetSec?: number;
  /** Internal flag indicating the call originated from the Developer Loop Tuner. */
  fromDebugTuner?: boolean;
}

export interface StopBgmOptions {
  fadeMs?: number;
  hardCut?: boolean;
  fromDebugTuner?: boolean;
}

export interface PlayStingerOptions {
  /** Override manifest `enabled: false` to audition untuned slices directly. */
  force?: boolean;
  /** Gently duck active BGM while this stinger plays, then restore smoothly on completion/stop. */
  duckBgm?: boolean;
  /** Target BGM gain multiplier (0.05–1.0, default 0.22) while ducked by a stinger. */
  duckLevel?: number;
}

export interface BgmTimingOverride {
  loopStart: number;
  loopEnd: number | null;
  volume: number;
}

export interface StingerTimingOverride {
  startSec: number;
  durationSec: number;
  volume: number;
  enabled: boolean;
}

export interface AudioDebugOverrides {
  bgm: Partial<Record<BgmCueId, BgmTimingOverride>>;
  stingers: Partial<Record<StingerCueId, StingerTimingOverride>>;
}

export interface DebugPlaybackSnapshot {
  isPlaying: boolean;
  kind: 'bgm' | 'stinger' | null;
  id: BgmCueId | StingerCueId | null;
  currentSec: number;
  durationSec: number;
  loopStart: number;
  loopEnd: number;
}

interface ActiveBgmInstance {
  id: BgmCueId;
  source: AudioBufferSourceNode;
  gain: GainNode;
  startedAt: number;
  initialOffset: number;
  duration: number;
  loopStart: number;
  loopEnd: number;
  trackVolume: number;
  syncGroup?: BgmSyncGroup;
}

interface ActiveDebugStingerInstance {
  id: StingerCueId;
  source: AudioBufferSourceNode;
  gain: GainNode;
  startedAt: number;
  playStartSec: number;
  playDurationSec: number;
  totalDuration: number;
  sliceStartSec: number;
  sliceEndSec: number;
}

interface ActiveGameplayStingerInstance {
  id: StingerCueId;
  source: AudioBufferSourceNode;
  gain: GainNode;
  duckBgm: boolean;
  restoreTimerId: number | null;
}

interface QueuedBgmRequest {
  id: BgmCueId;
  options: PlayBgmOptions;
}

const DEFAULT_CROSSFADE_MS = 420;
const HARD_CUT_RAMP_SEC = 0.012;
const STINGER_FADE_OUT_SEC = 0.02;
const STINGER_REPLACE_FADE_SEC = 0.05;
const DEBUG_OVERRIDES_STORAGE_KEY = 'turnabout_catalysis_audio_debug_overrides_v2';

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * Sample-accurate Web Audio API BGM & Sprite Stinger Manager.
 *
 * Uses `AudioContext` + `fetch()` + `decodeAudioData()` + `AudioBufferSourceNode`
 * for true gapless looping, smooth crossfades, hard-cut interruptions, same-position
 * rhythmic sync between escalation tiers, lazy-loaded buffer caching, and graceful
 * single-warning silence when any audio asset is missing or unreadable.
 */
export class AudioManager {
  private ctx: AudioContext | null = null;
  private musicMasterGain: GainNode | null = null;
  private musicDuckGain: GainNode | null = null;
  private musicStingerDuckGain: GainNode | null = null;
  private musicTransitionGain: GainNode | null = null;
  private stingerMasterGain: GainNode | null = null;

  private bufferCache = new Map<string, AudioBuffer>();
  private inFlightDecodes = new Map<string, Promise<AudioBuffer | null>>();
  private warnedSources = new Set<string>();

  private activeBgm: ActiveBgmInstance | null = null;
  private activeDebugStinger: ActiveDebugStingerInstance | null = null;
  private activeGameplayStinger: ActiveGameplayStingerInstance | null = null;
  private desiredBgmId: BgmCueId | null = null;
  private pendingPlay: QueuedBgmRequest | null = null;
  private playRequestSeq = 0;
  private stingerRequestSeq = 0;

  private debugLocked = false;
  private savedGameBgmRequest: QueuedBgmRequest | null = null;
  private debugOverrides: AudioDebugOverrides = { bgm: {}, stingers: {} };

  private musicVolume = 0.75;
  private sfxVolume = 0.85;
  private muted = false;
  private musicMuted = false;
  private transitionPaused = false;

  private unlockListenerCleanup: (() => void) | null = null;

  constructor() {
    this.loadDebugOverridesFromStorage();
  }

  private loadDebugOverridesFromStorage(): void {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(DEBUG_OVERRIDES_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<AudioDebugOverrides>;
      if (parsed && typeof parsed === 'object') {
        const cleanBgm: Partial<Record<BgmCueId, BgmTimingOverride>> = {};
        if (parsed.bgm && typeof parsed.bgm === 'object') {
          for (const key of Object.keys(parsed.bgm) as BgmCueId[]) {
            if (key in AUDIO_MANIFEST.bgm && parsed.bgm[key]) {
              cleanBgm[key] = parsed.bgm[key];
            }
          }
        }
        const cleanStingers: Partial<Record<StingerCueId, StingerTimingOverride>> = {};
        if (parsed.stingers && typeof parsed.stingers === 'object') {
          for (const key of Object.keys(parsed.stingers) as StingerCueId[]) {
            if (key in AUDIO_MANIFEST.stingers && parsed.stingers[key]) {
              cleanStingers[key] = parsed.stingers[key];
            }
          }
        }
        this.debugOverrides = { bgm: cleanBgm, stingers: cleanStingers };
      }
    } catch {
      // Ignore storage errors
    }
  }

  private saveDebugOverridesToStorage(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(DEBUG_OVERRIDES_STORAGE_KEY, JSON.stringify(this.debugOverrides));
    } catch {
      // Ignore storage errors
    }
  }

  public getEffectiveBgmConfig(id: BgmCueId): BgmTimingOverride {
    const base = AUDIO_MANIFEST.bgm[id];
    const override = this.debugOverrides.bgm[id];
    return {
      loopStart: override ? override.loopStart : base.loopStart,
      loopEnd: override ? override.loopEnd : base.loopEnd,
      volume: override ? override.volume : base.volume,
    };
  }

  public getEffectiveStingerConfig(id: StingerCueId): StingerTimingOverride {
    const base = AUDIO_MANIFEST.stingers[id];
    const override = this.debugOverrides.stingers[id];
    return {
      startSec: override ? override.startSec : base.startSec,
      durationSec: override ? override.durationSec : base.durationSec,
      volume: override ? override.volume : base.volume,
      enabled: override ? override.enabled : base.enabled,
    };
  }

  public setBgmOverride(id: BgmCueId, timing: BgmTimingOverride): void {
    this.debugOverrides.bgm[id] = {
      loopStart: Math.max(0, round3(timing.loopStart)),
      loopEnd: timing.loopEnd === null ? null : Math.max(0, round3(timing.loopEnd)),
      volume: Math.max(0, Math.min(1, round3(timing.volume))),
    };
    this.saveDebugOverridesToStorage();
  }

  public setStingerOverride(id: StingerCueId, timing: StingerTimingOverride): void {
    this.debugOverrides.stingers[id] = {
      startSec: Math.max(0, round3(timing.startSec)),
      durationSec: Math.max(0.05, round3(timing.durationSec)),
      volume: Math.max(0, Math.min(1, round3(timing.volume))),
      enabled: Boolean(timing.enabled),
    };
    this.saveDebugOverridesToStorage();
  }

  public resetBgmOverride(id: BgmCueId): void {
    delete this.debugOverrides.bgm[id];
    this.saveDebugOverridesToStorage();
  }

  public resetStingerOverride(id: StingerCueId): void {
    delete this.debugOverrides.stingers[id];
    this.saveDebugOverridesToStorage();
  }

  public resetAllOverrides(): void {
    this.debugOverrides = { bgm: {}, stingers: {} };
    this.saveDebugOverridesToStorage();
  }

  public hasBgmOverride(id: BgmCueId): boolean {
    return Boolean(this.debugOverrides.bgm[id]);
  }

  public hasStingerOverride(id: StingerCueId): boolean {
    return Boolean(this.debugOverrides.stingers[id]);
  }

  public getOverrideCount(): number {
    return (
      Object.keys(this.debugOverrides.bgm).length +
      Object.keys(this.debugOverrides.stingers).length
    );
  }

  /** Exports the full merged timing & volume map for all BGM tracks and jingle sprites. */
  public exportFullManifestTimingsJson(): string {
    const bgmOut: Record<string, BgmTimingOverride & { filename: string }> = {};
    for (const id of Object.keys(AUDIO_MANIFEST.bgm) as BgmCueId[]) {
      const base = AUDIO_MANIFEST.bgm[id];
      const eff = this.getEffectiveBgmConfig(id);
      bgmOut[id] = {
        filename: base.filename,
        loopStart: round3(eff.loopStart),
        loopEnd: eff.loopEnd === null ? null : round3(eff.loopEnd),
        volume: round3(eff.volume),
      };
    }

    const stingersOut: Record<string, StingerTimingOverride & { filename: string }> = {};
    for (const id of Object.keys(AUDIO_MANIFEST.stingers) as StingerCueId[]) {
      const base = AUDIO_MANIFEST.stingers[id];
      const eff = this.getEffectiveStingerConfig(id);
      stingersOut[id] = {
        filename: base.filename,
        startSec: round3(eff.startSec),
        durationSec: round3(eff.durationSec),
        volume: round3(eff.volume),
        enabled: eff.enabled,
      };
    }

    return JSON.stringify({ bgm: bgmOut, stingers: stingersOut }, null, 2);
  }

  /** Lock adaptive game BGM switches while the Developer Loop Tuner is auditioning, and restore cleanly on close. */
  public setDebugLock(locked: boolean): void {
    if (this.debugLocked === locked) return;
    if (locked) {
      if (!this.savedGameBgmRequest && this.desiredBgmId) {
        this.savedGameBgmRequest = { id: this.desiredBgmId, options: {} };
      }
      this.stopStinger(0.03);
      this.debugLocked = true;
      return;
    }

    this.debugLocked = false;
    this.stopDebugStinger();

    if (this.savedGameBgmRequest) {
      const target = this.savedGameBgmRequest;
      void this.playBgm(target.id, {
        ...target.options,
        fadeMs: 360,
        hardCut: false,
        forceRestart: false,
      });
    } else {
      this.stopBgm({ fadeMs: 280 });
    }
  }

  public isDebugLocked(): boolean {
    return this.debugLocked;
  }

  /**
   * Attach an existing shared AudioContext (e.g. owned by CourtroomAudioEngine)
   * so BGM, stingers, SFX, and voice shouts share one browser audio context.
   */
  public attachContext(ctx: AudioContext): void {
    if (this.ctx === ctx) return;
    this.ctx = ctx;
    this.musicMasterGain = null;
    this.musicDuckGain = null;
    this.musicStingerDuckGain = null;
    this.musicTransitionGain = null;
    this.stingerMasterGain = null;
    this.ensureBuses(ctx);
  }

  public getContext(): AudioContext | null {
    return this.ctx;
  }

  private createOrGetContext(): AudioContext | null {
    if (this.ctx) {
      this.ensureBuses(this.ctx);
      return this.ctx;
    }
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.ctx = new AudioCtx();
      this.ensureBuses(this.ctx);
      return this.ctx;
    } catch {
      return null;
    }
  }

  private ensureBuses(ctx: AudioContext): void {
    const now = ctx.currentTime;

    if (!this.musicMasterGain) {
      this.musicMasterGain = ctx.createGain();
      this.musicMasterGain.gain.setValueAtTime(this.computeMusicMasterTarget(), now);
      this.musicMasterGain.connect(ctx.destination);
    }

    if (!this.musicDuckGain) {
      this.musicDuckGain = ctx.createGain();
      this.musicDuckGain.gain.setValueAtTime(1.0, now);
      this.musicDuckGain.connect(this.musicMasterGain);
    }

    if (!this.musicStingerDuckGain) {
      this.musicStingerDuckGain = ctx.createGain();
      this.musicStingerDuckGain.gain.setValueAtTime(1.0, now);
      this.musicStingerDuckGain.connect(this.musicDuckGain);
    }

    if (!this.musicTransitionGain) {
      this.musicTransitionGain = ctx.createGain();
      this.musicTransitionGain.gain.setValueAtTime(this.transitionPaused ? 0.0001 : 1.0, now);
      this.musicTransitionGain.connect(this.musicStingerDuckGain);
    }

    if (!this.stingerMasterGain) {
      this.stingerMasterGain = ctx.createGain();
      this.stingerMasterGain.gain.setValueAtTime(this.computeStingerMasterTarget(), now);
      this.stingerMasterGain.connect(ctx.destination);
    }
  }

  private computeMusicMasterTarget(): number {
    if (this.muted || this.musicMuted) return 0.0001;
    return Math.max(0.0001, Math.min(1, this.musicVolume));
  }

  private computeStingerMasterTarget(): number {
    if (this.muted) return 0.0001;
    return Math.max(0.0001, Math.min(1, this.sfxVolume));
  }

  private syncMasterGains(rampSec = 0.06): void {
    if (!this.ctx) return;
    this.ensureBuses(this.ctx);
    const now = this.ctx.currentTime;

    if (this.musicMasterGain) {
      const target = this.computeMusicMasterTarget();
      this.musicMasterGain.gain.cancelScheduledValues(now);
      this.musicMasterGain.gain.setValueAtTime(Math.max(0.0001, this.musicMasterGain.gain.value), now);
      this.musicMasterGain.gain.linearRampToValueAtTime(target, now + rampSec);
    }

    if (this.stingerMasterGain) {
      const target = this.computeStingerMasterTarget();
      this.stingerMasterGain.gain.cancelScheduledValues(now);
      this.stingerMasterGain.gain.setValueAtTime(Math.max(0.0001, this.stingerMasterGain.gain.value), now);
      this.stingerMasterGain.gain.linearRampToValueAtTime(target, now + rampSec);
    }
  }

  public setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    this.syncMasterGains(0.05);
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setSfxVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    this.syncMasterGains(0.05);
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncMasterGains(0.06);
  }

  public setMusicMuted(musicMuted: boolean): void {
    this.musicMuted = musicMuted;
    this.syncMasterGains(0.08);
    if (!musicMuted && !this.muted && this.desiredBgmId && !this.activeBgm) {
      void this.playBgm(this.desiredBgmId);
    }
  }

  public setTransitionPaused(paused: boolean): void {
    if (this.transitionPaused === paused) return;
    this.transitionPaused = paused;
    if (!this.ctx || !this.musicTransitionGain) return;
    const now = this.ctx.currentTime;
    const target = paused ? 0.0001 : 1.0;
    const rampSec = paused ? 0.38 : 0.42;
    this.musicTransitionGain.gain.cancelScheduledValues(now);
    this.musicTransitionGain.gain.setValueAtTime(
      Math.max(0.0001, this.musicTransitionGain.gain.value),
      now
    );
    this.musicTransitionGain.gain.linearRampToValueAtTime(target, now + rampSec);
  }

  /** Briefly duck BGM during dramatic OBJECTION! / HOLD IT! / TAKE THAT! shouts. */
  public duckForShout(holdSec = 0.62): void {
    if (!this.ctx || !this.musicDuckGain) return;
    const now = this.ctx.currentTime;
    this.musicDuckGain.gain.cancelScheduledValues(now);
    this.musicDuckGain.gain.setValueAtTime(Math.max(0.05, this.musicDuckGain.gain.value), now);
    this.musicDuckGain.gain.linearRampToValueAtTime(0.26, now + 0.035);
    this.musicDuckGain.gain.setValueAtTime(0.26, now + holdSec);
    this.musicDuckGain.gain.linearRampToValueAtTime(1.0, now + holdSec + 0.42);
  }

  public getActiveTrackId(): BgmCueId | null {
    return this.activeBgm?.id ?? null;
  }

  private warnOnce(key: string, message: string): void {
    if (this.warnedSources.has(key)) return;
    this.warnedSources.add(key);
    console.warn(message);
  }

  private async loadAndDecode(
    src: string,
    label: string,
    forceReload = false
  ): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(src);
    if (cached) return cached;

    if (!forceReload) {
      const existingPromise = this.inFlightDecodes.get(src);
      if (existingPromise) return existingPromise;
    }

    const ctx = this.createOrGetContext();
    if (!ctx) return null;

    const task = (async (): Promise<AudioBuffer | null> => {
      try {
        const res = await fetch(src, forceReload ? { cache: 'reload' } : undefined);
        if (!res.ok) {
          this.warnOnce(
            src,
            `[AudioManager] Missing or unreachable audio asset "${label}" (${src}): HTTP ${res.status}`
          );
          return null;
        }
        const arrayBuf = await res.arrayBuffer();
        if (arrayBuf.byteLength < 64) {
          this.warnOnce(
            src,
            `[AudioManager] Audio asset "${label}" (${src}) appears empty or truncated.`
          );
          return null;
        }
        const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
        if (
          !decoded ||
          !Number.isFinite(decoded.duration) ||
          decoded.duration < 0.25 ||
          decoded.numberOfChannels <= 0 ||
          decoded.length <= 0
        ) {
          this.warnOnce(
            src,
            `[AudioManager] Decoded audio asset "${label}" (${src}) appears invalid or empty.`
          );
          return null;
        }
        this.bufferCache.set(src, decoded);
        return decoded;
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        this.warnOnce(
          src,
          `[AudioManager] Failed to decode audio asset "${label}" (${src}): ${reason}`
        );
        return null;
      } finally {
        this.inFlightDecodes.delete(src);
      }
    })();

    this.inFlightDecodes.set(src, task);
    return task;
  }

  /**
   * Fetches, decodes, and verifies a single BGM asset into a valid Web Audio buffer
   * with up to 3 attempts (canonical fetch -> cache-reload retries with backoff).
   */
  public async verifyBgmTrack(
    id: BgmCueId,
    options: number | { timeoutMs?: number; maxAttempts?: number } = {}
  ): Promise<boolean> {
    const timeoutMs = typeof options === 'number' ? options : (options.timeoutMs ?? 12000);
    const maxAttempts = Math.max(
      1,
      typeof options === 'number' ? 3 : (options.maxAttempts ?? 3)
    );
    const def = AUDIO_MANIFEST.bgm[id];
    if (!def) return false;

    const existing = this.bufferCache.get(def.src);
    if (existing && existing.duration >= 0.25 && existing.numberOfChannels > 0) {
      return true;
    }

    const singleAttempt = (forceReload: boolean): Promise<boolean> => {
      const task = this.loadAndDecode(def.src, id, forceReload).then((buf) =>
        Boolean(buf && buf.duration >= 0.25 && buf.numberOfChannels > 0)
      );
      if (typeof window === 'undefined') {
        return task;
      }
      return new Promise<boolean>((resolve) => {
        let settled = false;
        const done = (ok: boolean) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timerId);
          resolve(ok);
        };
        const timerId = window.setTimeout(() => done(false), timeoutMs);
        task.then((ok) => done(ok)).catch(() => done(false));
      });
    };

    const backoffMs = [0, 250, 600];
    for (let attemptIdx = 0; attemptIdx < maxAttempts; attemptIdx++) {
      if (attemptIdx > 0 && typeof window !== 'undefined') {
        const delay = backoffMs[Math.min(attemptIdx, backoffMs.length - 1)];
        await new Promise<void>((resolve) => window.setTimeout(resolve, delay));
      }
      if (attemptIdx > 0) {
        this.warnedSources.delete(def.src);
      }
      const ok = await singleAttempt(attemptIdx > 0);
      if (ok) return true;
    }

    return false;
  }

  /** Lazy-preload specific BGM tracks without starting playback. */
  public preloadBgm(ids: BgmCueId[]): void {
    for (const id of ids) {
      const def = AUDIO_MANIFEST.bgm[id];
      if (!def) continue;
      if (this.bufferCache.has(def.src) || this.inFlightDecodes.has(def.src) || this.warnedSources.has(def.src)) {
        continue;
      }
      void this.loadAndDecode(def.src, id);
    }
  }

  /** Lazy-preload the shared jingles-pack buffer so verdict & breakthrough stingers fire with zero decode lag. */
  public preloadStingers(): void {
    const seen = new Set<string>();
    for (const id of Object.keys(AUDIO_MANIFEST.stingers) as StingerCueId[]) {
      const def = AUDIO_MANIFEST.stingers[id];
      if (!def || seen.has(def.src)) continue;
      seen.add(def.src);
      if (
        this.bufferCache.has(def.src) ||
        this.inFlightDecodes.has(def.src) ||
        this.warnedSources.has(def.src)
      ) {
        continue;
      }
      void this.loadAndDecode(def.src, 'jingles-pack');
    }
  }

  private clearUnlockListeners(): void {
    if (this.unlockListenerCleanup) {
      this.unlockListenerCleanup();
      this.unlockListenerCleanup = null;
    }
  }

  private bindUnlockListeners(): void {
    if (typeof window === 'undefined' || this.unlockListenerCleanup) return;
    const handleGesture = () => {
      this.unlock();
    };
    window.addEventListener('pointerdown', handleGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', handleGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleGesture, { capture: true, passive: true });
    this.unlockListenerCleanup = () => {
      window.removeEventListener('pointerdown', handleGesture, true);
      window.removeEventListener('touchstart', handleGesture, true);
      window.removeEventListener('keydown', handleGesture, true);
    };
  }

  /** Unlock/resume the AudioContext and retry any queued BGM track cleanly. */
  public unlock(): void {
    const ctx = this.createOrGetContext();
    if (!ctx) return;

    if (ctx.state === 'running') {
      this.clearUnlockListeners();
      this.flushPendingPlay();
      return;
    }

    ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running') {
          this.clearUnlockListeners();
          this.flushPendingPlay();
        }
      })
      .catch(() => {
        this.bindUnlockListeners();
      });
  }

  private flushPendingPlay(): void {
    if (!this.pendingPlay) return;
    const queued = this.pendingPlay;
    this.pendingPlay = null;
    if (this.desiredBgmId === queued.id) {
      void this.playBgm(queued.id, queued.options);
    }
  }

  private stopInstance(instance: ActiveBgmInstance, fadeSec: number): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const safeFade = Math.max(HARD_CUT_RAMP_SEC, fadeSec);
    try {
      instance.gain.gain.cancelScheduledValues(now);
      instance.gain.gain.setValueAtTime(Math.max(0.0001, instance.gain.gain.value), now);
      instance.gain.gain.linearRampToValueAtTime(0.0001, now + safeFade);
      instance.source.stop(now + safeFade + 0.025);
    } catch {
      // Source may already be stopped
    }
  }

  private computeSyncedOffset(
    prev: ActiveBgmInstance,
    now: number,
    targetLoopStart: number,
    targetLoopEnd: number
  ): number {
    const elapsed = Math.max(0, now - prev.startedAt);
    const prevSpan = Math.max(0.05, prev.loopEnd - prev.loopStart);
    const rawPos = prev.initialOffset + elapsed;
    const prevPos =
      rawPos < prev.loopEnd
        ? rawPos
        : prev.loopStart + ((rawPos - prev.loopStart) % prevSpan);

    const targetSpan = Math.max(0.05, targetLoopEnd - targetLoopStart);
    if (prevPos < targetLoopEnd) {
      return Math.max(0, prevPos);
    }
    return targetLoopStart + ((prevPos - targetLoopStart) % targetSpan);
  }

  /**
   * Play a looping BGM cue by manifest ID.
   * - Never restarts an already-playing cue unless `options.forceRestart` is true.
   * - Crossfades smoothly by default (~420ms), hard-cuts when `options.hardCut` is true,
   *   and preserves rhythmic offset when switching between tracks in the same `syncGroup`.
   */
  public async playBgm(id: BgmCueId, options: PlayBgmOptions = {}): Promise<void> {
    const def = AUDIO_MANIFEST.bgm[id];
    if (!def) {
      this.warnOnce(`unknown:${id}`, `[AudioManager] Unknown BGM cue ID "${id}".`);
      return;
    }

    if (!options.fromDebugTuner) {
      this.savedGameBgmRequest = { id, options };
      if (this.debugLocked) {
        return;
      }
    }

    // Never restart if already actively playing or already queued for this exact track
    if (!options.forceRestart) {
      if (this.activeBgm?.id === id && this.desiredBgmId === id) {
        if (def.preloadNext?.length) {
          this.preloadBgm(def.preloadNext);
        }
        return;
      }
      if (this.desiredBgmId === id && this.pendingPlay?.id === id) {
        return;
      }
    }

    this.desiredBgmId = id;
    const seq = ++this.playRequestSeq;

    const ctx = this.createOrGetContext();
    if (!ctx) return;

    // Start fetching & decoding immediately (works even while AudioContext is suspended)
    const bufferPromise = this.loadAndDecode(def.src, id);

    // If autoplay is still blocked, queue the cue and register gesture unlock listener
    if (ctx.state !== 'running') {
      this.pendingPlay = { id, options };
      this.bindUnlockListeners();
      // Attempt silent resume (succeeds if browser allows autoplay or gesture already occurred)
      try {
        await ctx.resume();
      } catch {
        return;
      }
      if ((ctx.state as AudioContextState) !== 'running') {
        return;
      }
      this.clearUnlockListeners();
      this.pendingPlay = null;
    }

    const buffer = await bufferPromise;
    // Ignore stale loads superseded by a newer scene transition or stopBgm()
    if (seq !== this.playRequestSeq || this.desiredBgmId !== id) {
      return;
    }

    // Graceful failure: single warning already logged; silence previous track cleanly without crashing
    if (!buffer) {
      if (this.activeBgm) {
        const stopFade = options.hardCut
          ? HARD_CUT_RAMP_SEC
          : (options.fadeMs ?? DEFAULT_CROSSFADE_MS) / 1000;
        this.stopInstance(this.activeBgm, stopFade);
        this.activeBgm = null;
      }
      return;
    }

    // Re-check context state after async decode
    if (ctx.state !== 'running') {
      this.pendingPlay = { id, options };
      this.bindUnlockListeners();
      return;
    }

    this.ensureBuses(ctx);
    if (!this.musicTransitionGain) return;

    const eff = this.getEffectiveBgmConfig(id);
    const now = ctx.currentTime;
    const duration = Math.max(0.05, buffer.duration);
    const safeLoopStart = Math.max(0, Math.min(eff.loopStart, Math.max(0, duration - 0.05)));
    const rawLoopEnd =
      eff.loopEnd !== null && eff.loopEnd > safeLoopStart ? eff.loopEnd : duration;
    const safeLoopEnd = Math.max(
      Math.min(safeLoopStart + 0.05, duration),
      Math.min(rawLoopEnd, duration)
    );

    const prev = this.activeBgm;
    const shouldSync =
      options.startOffsetSec === undefined &&
      Boolean(prev) &&
      !options.hardCut &&
      (options.syncPosition === true ||
        (options.syncPosition !== false &&
          Boolean(prev?.syncGroup) &&
          prev?.syncGroup === def.syncGroup));

    const startOffset =
      options.startOffsetSec !== undefined
        ? Math.max(0, Math.min(options.startOffsetSec, Math.max(0, duration - 0.05)))
        : shouldSync && prev
          ? this.computeSyncedOffset(prev, now, safeLoopStart, safeLoopEnd)
          : 0;

    const fadeSec = options.hardCut
      ? HARD_CUT_RAMP_SEC
      : Math.max(0.02, (options.fadeMs ?? DEFAULT_CROSSFADE_MS) / 1000);

    if (prev) {
      this.stopInstance(prev, options.hardCut ? HARD_CUT_RAMP_SEC : fadeSec);
      this.activeBgm = null;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = safeLoopStart;
    source.loopEnd = safeLoopEnd;

    const trackGain = ctx.createGain();
    const targetGain = Math.max(0.0001, Math.min(1, eff.volume));
    if (options.hardCut) {
      trackGain.gain.setValueAtTime(0.0001, now);
      trackGain.gain.linearRampToValueAtTime(targetGain, now + 0.018);
    } else {
      trackGain.gain.setValueAtTime(0.0001, now);
      trackGain.gain.linearRampToValueAtTime(targetGain, now + fadeSec);
    }

    source.connect(trackGain);
    trackGain.connect(this.musicTransitionGain);
    source.start(now, startOffset);

    const instance: ActiveBgmInstance = {
      id,
      source,
      gain: trackGain,
      startedAt: now,
      initialOffset: startOffset,
      duration,
      loopStart: safeLoopStart,
      loopEnd: safeLoopEnd,
      trackVolume: targetGain,
      syncGroup: def.syncGroup,
    };

    source.onended = () => {
      if (this.activeBgm === instance) {
        this.activeBgm = null;
      }
      try {
        source.disconnect();
        trackGain.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    };

    this.activeBgm = instance;

    // Lazy-preload only the 1–2 most likely next cues for instant transitions
    if (!options.fromDebugTuner && def.preloadNext?.length) {
      this.preloadBgm(def.preloadNext);
    }
  }

  /** Stop the currently playing BGM track cleanly (crossfade or instant hard cut). */
  public stopBgm(options: StopBgmOptions = {}): void {
    if (!options.fromDebugTuner) {
      this.savedGameBgmRequest = null;
      if (options.hardCut) {
        this.stopStinger(0.04);
      }
      if (this.debugLocked) {
        return;
      }
    }

    this.desiredBgmId = null;
    this.pendingPlay = null;
    this.playRequestSeq++;

    if (!this.activeBgm) return;
    const fadeSec = options.hardCut
      ? HARD_CUT_RAMP_SEC
      : Math.max(0.02, (options.fadeMs ?? DEFAULT_CROSSFADE_MS) / 1000);
    this.stopInstance(this.activeBgm, fadeSec);
    this.activeBgm = null;
  }

  private stopDebugStinger(): void {
    if (!this.activeDebugStinger) return;
    const inst = this.activeDebugStinger;
    this.activeDebugStinger = null;
    if (this.ctx) {
      const now = this.ctx.currentTime;
      try {
        inst.gain.gain.cancelScheduledValues(now);
        inst.gain.gain.setValueAtTime(Math.max(0.0001, inst.gain.gain.value), now);
        inst.gain.gain.linearRampToValueAtTime(0.0001, now + HARD_CUT_RAMP_SEC);
        inst.source.stop(now + HARD_CUT_RAMP_SEC + 0.02);
      } catch {
        // Ignore already-stopped source
      }
    }
  }

  /** Lazy-decode a track or stinger pack and return its total duration in seconds. */
  public async debugLoadDuration(
    kind: 'bgm' | 'stinger',
    id: BgmCueId | StingerCueId
  ): Promise<number> {
    const src =
      kind === 'bgm'
        ? AUDIO_MANIFEST.bgm[id as BgmCueId]?.src
        : AUDIO_MANIFEST.stingers[id as StingerCueId]?.src;
    if (!src) return 0;
    const buffer = await this.loadAndDecode(src, `${kind}:${id}`);
    return buffer ? buffer.duration : 0;
  }

  /** Start/restart a BGM track immediately from an explicit offset (locks game BGM). */
  public async debugPlayBgm(id: BgmCueId, startOffsetSec = 0): Promise<void> {
    this.setDebugLock(true);
    this.stopDebugStinger();
    await this.playBgm(id, {
      hardCut: true,
      forceRestart: true,
      startOffsetSec,
      fromDebugTuner: true,
    });
  }

  /** Jump straight to `loopEnd - 4.0s` (with current effective loop bounds) to audition the loop seam immediately. */
  public async debugPreviewSeam(id: BgmCueId): Promise<void> {
    this.setDebugLock(true);
    this.stopDebugStinger();
    const duration = await this.debugLoadDuration('bgm', id);
    if (duration <= 0) return;
    const eff = this.getEffectiveBgmConfig(id);
    const effectiveEnd =
      eff.loopEnd !== null && eff.loopEnd > eff.loopStart
        ? Math.min(eff.loopEnd, duration)
        : duration;
    const jumpTo = Math.max(0, effectiveEnd - 4.0);
    await this.playBgm(id, {
      hardCut: true,
      forceRestart: true,
      startOffsetSec: jumpTo,
      fromDebugTuner: true,
    });
  }

  /** Audition a jingle sprite slice (or seek to an arbitrary timestamp in `jingles-pack.mp3`). */
  public async debugPlayStinger(id: StingerCueId, absoluteSeekSec?: number): Promise<void> {
    this.setDebugLock(true);
    this.stopBgm({ hardCut: true, fromDebugTuner: true });
    this.stopDebugStinger();

    const base = AUDIO_MANIFEST.stingers[id];
    if (!base) return;
    const eff = this.getEffectiveStingerConfig(id);

    const ctx = this.createOrGetContext();
    if (!ctx) return;
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        return;
      }
      if ((ctx.state as AudioContextState) !== 'running') return;
    }

    const buffer = await this.loadAndDecode(base.src, `stinger:${id}`);
    if (!buffer || (ctx.state as AudioContextState) !== 'running') return;

    this.ensureBuses(ctx);
    if (!this.stingerMasterGain) return;

    const totalDuration = Math.max(0.05, buffer.duration);
    const sliceStart = Math.max(0, Math.min(eff.startSec, Math.max(0, totalDuration - 0.05)));
    const sliceEnd = Math.min(totalDuration, sliceStart + Math.max(0.05, eff.durationSec));

    let playStart = sliceStart;
    let playDur = Math.max(0.05, sliceEnd - sliceStart);
    if (absoluteSeekSec !== undefined) {
      playStart = Math.max(0, Math.min(absoluteSeekSec, Math.max(0, totalDuration - 0.05)));
      if (playStart >= sliceStart && playStart < sliceEnd - 0.05) {
        playDur = Math.max(0.05, sliceEnd - playStart);
      } else {
        playDur = Math.max(0.05, Math.min(Math.max(eff.durationSec, 6), totalDuration - playStart));
      }
    }

    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    const peakGain = Math.max(0.0001, Math.min(1, eff.volume));
    const fadeStart = now + Math.max(0.01, playDur - STINGER_FADE_OUT_SEC);

    gain.gain.setValueAtTime(peakGain, now);
    gain.gain.setValueAtTime(peakGain, fadeStart);
    gain.gain.linearRampToValueAtTime(0.0001, now + playDur);

    source.connect(gain);
    gain.connect(this.stingerMasterGain);
    source.start(now, playStart, playDur);

    const inst: ActiveDebugStingerInstance = {
      id,
      source,
      gain,
      startedAt: now,
      playStartSec: playStart,
      playDurationSec: playDur,
      totalDuration,
      sliceStartSec: sliceStart,
      sliceEndSec: sliceEnd,
    };

    source.onended = () => {
      if (this.activeDebugStinger === inst) {
        this.activeDebugStinger = null;
      }
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    };

    this.activeDebugStinger = inst;
  }

  /** Stop both tuner BGM and tuner stinger playback without releasing the debug lock. */
  public debugStop(): void {
    this.stopBgm({ hardCut: true, fromDebugTuner: true });
    this.stopDebugStinger();
  }

  /** Live playhead snapshot for requestAnimationFrame polling in the Loop Tuner UI. */
  public getDebugPlaybackSnapshot(): DebugPlaybackSnapshot {
    if (this.activeDebugStinger && this.ctx) {
      const s = this.activeDebugStinger;
      const elapsed = Math.max(0, this.ctx.currentTime - s.startedAt);
      const currentSec = Math.min(s.playStartSec + s.playDurationSec, s.playStartSec + elapsed);
      return {
        isPlaying: elapsed < s.playDurationSec,
        kind: 'stinger',
        id: s.id,
        currentSec,
        durationSec: s.totalDuration,
        loopStart: s.sliceStartSec,
        loopEnd: s.sliceEndSec,
      };
    }

    if (this.activeBgm && this.ctx) {
      const b = this.activeBgm;
      const elapsed = Math.max(0, this.ctx.currentTime - b.startedAt);
      const rawPos = b.initialOffset + elapsed;
      const loopSpan = Math.max(0.05, b.loopEnd - b.loopStart);
      const currentSec =
        rawPos < b.loopEnd ? rawPos : b.loopStart + ((rawPos - b.loopStart) % loopSpan);
      return {
        isPlaying: true,
        kind: 'bgm',
        id: b.id,
        currentSec,
        durationSec: b.duration,
        loopStart: b.loopStart,
        loopEnd: b.loopEnd,
      };
    }

    return {
      isPlaying: false,
      kind: null,
      id: null,
      currentSec: 0,
      durationSec: 0,
      loopStart: 0,
      loopEnd: 0,
    };
  }

  private restoreStingerBgmDuck(rampSec = 0.55): void {
    if (!this.ctx || !this.musicStingerDuckGain) return;
    const now = this.ctx.currentTime;
    this.musicStingerDuckGain.gain.cancelScheduledValues(now);
    this.musicStingerDuckGain.gain.setValueAtTime(
      Math.max(0.05, this.musicStingerDuckGain.gain.value),
      now
    );
    this.musicStingerDuckGain.gain.linearRampToValueAtTime(1.0, now + Math.max(0.05, rampSec));
  }

  /** Stop any currently playing gameplay stinger with a smooth anti-click fade and restore BGM ducking. */
  public stopStinger(fadeSec = STINGER_REPLACE_FADE_SEC): void {
    this.stingerRequestSeq++;
    const inst = this.activeGameplayStinger;
    if (!inst) {
      this.restoreStingerBgmDuck(0.35);
      return;
    }
    this.activeGameplayStinger = null;
    if (inst.restoreTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(inst.restoreTimerId);
    }
    if (this.ctx) {
      const now = this.ctx.currentTime;
      const safeFade = Math.max(HARD_CUT_RAMP_SEC, fadeSec);
      try {
        inst.gain.gain.cancelScheduledValues(now);
        inst.gain.gain.setValueAtTime(Math.max(0.0001, inst.gain.gain.value), now);
        inst.gain.gain.linearRampToValueAtTime(0.0001, now + safeFade);
        inst.source.stop(now + safeFade + 0.02);
      } catch {
        // Source may already be stopped
      }
    }
    if (inst.duckBgm) {
      this.restoreStingerBgmDuck(0.45);
    }
  }

  /**
   * Play a single-channel one-shot sprite slice from `jingles-pack.mp3` via
   * `source.start(now, startSec, durationSec)` with a 20ms tail fade-out ramp,
   * 50ms cross-replacement fade if a previous stinger is active, and optional BGM ducking.
   *
   * Returns `true` if the sprite started cleanly, or `false` if unavailable/disabled
   * (allowing callers to play a synthesized fallback chime/fanfare if desired).
   */
  public async playStinger(
    id: StingerCueId,
    options: PlayStingerOptions = {}
  ): Promise<boolean> {
    const def = AUDIO_MANIFEST.stingers[id];
    if (!def) {
      this.warnOnce(`stinger:${id}`, `[AudioManager] Unknown stinger ID "${id}".`);
      return false;
    }
    const eff = this.getEffectiveStingerConfig(id);
    if (!eff.enabled && !options.force) {
      return false;
    }
    if (this.muted || this.sfxVolume <= 0.001) return false;
    if (this.debugLocked && !options.force) return false;

    const ctx = this.createOrGetContext();
    if (!ctx) return false;
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
      if ((ctx.state as AudioContextState) !== 'running') return false;
    }

    const reqSeq = ++this.stingerRequestSeq;
    const buffer = await this.loadAndDecode(def.src, `stinger:${id}`);
    if (
      !buffer ||
      (ctx.state as AudioContextState) !== 'running' ||
      reqSeq !== this.stingerRequestSeq ||
      this.muted ||
      this.sfxVolume <= 0.001 ||
      (this.debugLocked && !options.force)
    ) {
      return false;
    }

    this.ensureBuses(ctx);
    if (!this.stingerMasterGain) return false;

    // Smoothly fade out any currently playing gameplay stinger so long orchestral jingles never clash
    if (this.activeGameplayStinger) {
      const prev = this.activeGameplayStinger;
      this.activeGameplayStinger = null;
      if (prev.restoreTimerId !== null && typeof window !== 'undefined') {
        window.clearTimeout(prev.restoreTimerId);
      }
      const fadeNow = ctx.currentTime;
      try {
        prev.gain.gain.cancelScheduledValues(fadeNow);
        prev.gain.gain.setValueAtTime(Math.max(0.0001, prev.gain.gain.value), fadeNow);
        prev.gain.gain.linearRampToValueAtTime(0.0001, fadeNow + STINGER_REPLACE_FADE_SEC);
        prev.source.stop(fadeNow + STINGER_REPLACE_FADE_SEC + 0.02);
      } catch {
        // Ignore already-stopped source
      }
    }

    const safeStart = Math.max(0, Math.min(eff.startSec, Math.max(0, buffer.duration - 0.05)));
    const maxRemaining = Math.max(0.04, buffer.duration - safeStart);
    const safeDuration = Math.max(0.04, Math.min(eff.durationSec, maxRemaining));

    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    const peakGain = Math.max(0.0001, Math.min(1, eff.volume));
    const fadeStart = now + Math.max(0.01, safeDuration - STINGER_FADE_OUT_SEC);

    gain.gain.setValueAtTime(peakGain, now);
    gain.gain.setValueAtTime(peakGain, fadeStart);
    gain.gain.linearRampToValueAtTime(0.0001, now + safeDuration);

    source.connect(gain);
    gain.connect(this.stingerMasterGain);

    const shouldDuck = Boolean(options.duckBgm);
    let restoreTimerId: number | null = null;
    if (shouldDuck && this.musicStingerDuckGain) {
      const targetDuck = Math.max(0.05, Math.min(1, options.duckLevel ?? 0.22));
      this.musicStingerDuckGain.gain.cancelScheduledValues(now);
      this.musicStingerDuckGain.gain.setValueAtTime(
        Math.max(0.05, this.musicStingerDuckGain.gain.value),
        now
      );
      this.musicStingerDuckGain.gain.linearRampToValueAtTime(targetDuck, now + 0.08);

      // Begin swelling BGM back up gently just before the stinger tail finishes
      const leadRestoreMs = Math.max(80, Math.round((safeDuration - 0.65) * 1000));
      if (typeof window !== 'undefined') {
        restoreTimerId = window.setTimeout(() => {
          if (this.activeGameplayStinger === inst) {
            this.restoreStingerBgmDuck(0.75);
          }
        }, leadRestoreMs);
      }
    } else if (!shouldDuck) {
      this.restoreStingerBgmDuck(0.35);
    }

    const inst: ActiveGameplayStingerInstance = {
      id,
      source,
      gain,
      duckBgm: shouldDuck,
      restoreTimerId,
    };

    source.onended = () => {
      if (inst.restoreTimerId !== null && typeof window !== 'undefined') {
        window.clearTimeout(inst.restoreTimerId);
      }
      if (this.activeGameplayStinger === inst) {
        this.activeGameplayStinger = null;
        if (inst.duckBgm) {
          this.restoreStingerBgmDuck(0.6);
        }
      }
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    };

    this.activeGameplayStinger = inst;
    source.start(now, safeStart, safeDuration);
    return true;
  }
}

export const audioManager = new AudioManager();
