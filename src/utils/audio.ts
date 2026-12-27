import type { BgmTrackId, CharacterMood, SpeakerId } from '../types/game';
import alexHoldItConfidentWav from '../assets/audio/shouts/alex_HOLD_IT_confident.wav';
import alexObjectionShockedWav from '../assets/audio/shouts/alex_OBJECTION_shocked.wav';
import alexTakeThatShockedWav from '../assets/audio/shouts/alex_TAKE_THAT_shocked.wav';
import sterlingObjectionConfidentWav from '../assets/audio/shouts/sterling_OBJECTION_confident.wav';

import { BGM_TRACKS, type SynthTrackConfig } from './bgmTracks';

type VoiceShoutKind = 'OBJECTION' | 'HOLD_IT' | 'TAKE_THAT';

interface VoicePreloadSpec {
  speaker: 'alex' | 'sterling';
  shout: VoiceShoutKind;
  key: string;
  url: string;
}

interface ResolvedVoiceProfile {
  spec: VoicePreloadSpec;
  playbackRate: number;
  lowShelfGainDb: number;
  presenceGainDb: number;
  dryGain: number;
}

// One canonical signature WAV per shout per base voice (mood never swaps the clip)
const VOICE_PRELOAD_SPECS: VoicePreloadSpec[] = [
  {
    speaker: 'alex',
    shout: 'OBJECTION',
    key: 'alex:OBJECTION',
    url: alexObjectionShockedWav,
  },
  {
    speaker: 'alex',
    shout: 'TAKE_THAT',
    key: 'alex:TAKE_THAT',
    url: alexTakeThatShockedWav,
  },
  {
    speaker: 'alex',
    shout: 'HOLD_IT',
    key: 'alex:HOLD_IT',
    url: alexHoldItConfidentWav,
  },
  {
    speaker: 'sterling',
    shout: 'OBJECTION',
    key: 'sterling:OBJECTION',
    url: sterlingObjectionConfidentWav,
  },
];

function resolveClientVoiceProfile(
  speaker: SpeakerId | undefined,
  shout: VoiceShoutKind
): ResolvedVoiceProfile {
  // Arthur Sterling — consistent deep baritone voice across OBJECTION and HOLD IT
  if (speaker === 'sterling') {
    if (shout === 'HOLD_IT') {
      return {
        spec: VOICE_PRELOAD_SPECS[2], // alex:HOLD_IT sculpted into consistent baritone
        playbackRate: 0.84,
        lowShelfGainDb: 5.0,
        presenceGainDb: 1.8,
        dryGain: 1.18,
      };
    }
    if (shout === 'OBJECTION') {
      return {
        spec: VOICE_PRELOAD_SPECS[3], // sterling:OBJECTION
        playbackRate: 1.0,
        lowShelfGainDb: 2.0,
        presenceGainDb: 3.0,
        dryGain: 1.16,
      };
    }
  }

  // Tessa Lindholm — distinct brighter alto/soprano climax OBJECTION
  if (speaker === 'lindholm' && shout === 'OBJECTION') {
    return {
      spec: VOICE_PRELOAD_SPECS[0],
      playbackRate: 1.24,
      lowShelfGainDb: -4.0,
      presenceGainDb: 5.2,
      dryGain: 1.18,
    };
  }

  // Hana Takahashi — crisp, resolute alto OBJECTION for Episode 04 turnabout
  if (speaker === 'takahashi' && shout === 'OBJECTION') {
    return {
      spec: VOICE_PRELOAD_SPECS[0],
      playbackRate: 1.21,
      lowShelfGainDb: -3.5,
      presenceGainDb: 5.0,
      dryGain: 1.18,
    };
  }

  // Alex Chen (and default protagonist shouts) — one consistent signature WAV per shout
  if (shout === 'HOLD_IT') {
    return {
      spec: VOICE_PRELOAD_SPECS[2],
      playbackRate: 1.0,
      lowShelfGainDb: 0.5,
      presenceGainDb: 3.4,
      dryGain: 1.18,
    };
  }
  if (shout === 'TAKE_THAT') {
    return {
      spec: VOICE_PRELOAD_SPECS[1],
      playbackRate: 1.0,
      lowShelfGainDb: 0.5,
      presenceGainDb: 3.4,
      dryGain: 1.18,
    };
  }
  return {
    spec: VOICE_PRELOAD_SPECS[0],
    playbackRate: 1.0,
    lowShelfGainDb: 0.5,
    presenceGainDb: 3.4,
    dryGain: 1.18,
  };
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class CourtroomAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private musicMuted: boolean = false;
  private lastBlipTime: number = 0;

  // Dual-Layer BGM Sequencer State
  private bgmBus: GainNode | null = null;
  private bgmDuckBus: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private bgmLayer2Bus: GainNode | null = null;
  private bgmLayer2Filter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private desiredTrack: BgmTrackId = 'none';
  private activeTrack: BgmTrackId = 'none';
  private lastPlayedTrack: BgmTrackId = 'none';
  private bgmIntensity: number = 1.0;
  private transitionPaused: boolean = false;
  private sequencerTimer: number | null = null;
  private nextStepTime: number = 0;
  private currentStep: number = 0;

  // Gemini TTS Character Shout Voice Bank
  private voiceBuffers = new Map<string, AudioBuffer>();
  private voiceFetchPromises = new Map<string, Promise<AudioBuffer | null>>();
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private voicePreloadStarted: boolean = false;
  private autoplayUnlockCleanup: (() => void) | null = null;

  private ensureBgmNodes(ctx: AudioContext): void {
    if (!this.bgmDuckBus) {
      this.bgmDuckBus = ctx.createGain();
      this.bgmDuckBus.gain.setValueAtTime(1.0, ctx.currentTime);
      this.bgmDuckBus.connect(ctx.destination);
    }
    if (!this.bgmBus) {
      this.bgmBus = ctx.createGain();
      const initialGain =
        this.muted || this.musicMuted || this.transitionPaused ? 0.0001 : 0.24;
      this.bgmBus.gain.setValueAtTime(initialGain, ctx.currentTime);
      this.bgmBus.connect(this.bgmDuckBus);
    }
    if (!this.bgmFilter) {
      this.bgmFilter = ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.setValueAtTime(2400, ctx.currentTime);
      this.bgmFilter.Q.setValueAtTime(0.7, ctx.currentTime);
      this.bgmFilter.connect(this.bgmBus);
    }
    if (!this.bgmLayer2Bus) {
      this.bgmLayer2Bus = ctx.createGain();
      this.bgmLayer2Bus.gain.setValueAtTime(this.bgmIntensity, ctx.currentTime);
      this.bgmLayer2Bus.connect(this.bgmBus);
    }
    if (!this.bgmLayer2Filter) {
      this.bgmLayer2Filter = ctx.createBiquadFilter();
      this.bgmLayer2Filter.type = 'lowpass';
      this.bgmLayer2Filter.frequency.setValueAtTime(2200, ctx.currentTime);
      this.bgmLayer2Filter.Q.setValueAtTime(0.65, ctx.currentTime);
      this.bgmLayer2Filter.connect(this.bgmLayer2Bus);
    }
    if (!this.noiseBuffer) {
      const length = Math.floor(ctx.sampleRate * 0.45);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
  }

  private syncBgmBusGain(rampSec = 0.14): void {
    if (!this.ctx || !this.bgmBus) return;
    const now = this.ctx.currentTime;
    const target =
      this.muted || this.musicMuted || this.transitionPaused || this.desiredTrack === 'none'
        ? 0.0001
        : 0.24;
    this.bgmBus.gain.cancelScheduledValues(now);
    this.bgmBus.gain.setValueAtTime(Math.max(0.0001, this.bgmBus.gain.value), now);
    this.bgmBus.gain.linearRampToValueAtTime(target, now + rampSec);
  }

  public setBgmIntensity(intensity: number): void {
    const clamped = Math.max(0.75, Math.min(1.25, intensity));
    this.bgmIntensity = clamped;
    if (this.ctx && this.bgmLayer2Bus) {
      const now = this.ctx.currentTime;
      this.bgmLayer2Bus.gain.cancelScheduledValues(now);
      this.bgmLayer2Bus.gain.setTargetAtTime(clamped, now, 0.22);
    }
  }

  private duckBgmForShout(holdSec = 0.62): void {
    if (!this.ctx || !this.bgmDuckBus) return;
    const now = this.ctx.currentTime;
    this.bgmDuckBus.gain.cancelScheduledValues(now);
    this.bgmDuckBus.gain.setValueAtTime(Math.max(0.05, this.bgmDuckBus.gain.value), now);
    this.bgmDuckBus.gain.linearRampToValueAtTime(0.24, now + 0.035);
    this.bgmDuckBus.gain.setValueAtTime(0.24, now + holdSec);
    this.bgmDuckBus.gain.linearRampToValueAtTime(1.0, now + holdSec + 0.42);
  }

  private stopSequencer(resetTrack = true): void {
    if (this.sequencerTimer !== null) {
      window.clearInterval(this.sequencerTimer);
      this.sequencerTimer = null;
    }
    this.activeTrack = 'none';
    if (resetTrack) {
      this.lastPlayedTrack = 'none';
      this.currentStep = 0;
    }
  }

  private startSequencer(trackId: Exclude<BgmTrackId, 'none'>, preserveStep = false): void {
    if (!this.ctx || this.ctx.state !== 'running' || this.transitionPaused) return;
    this.ensureBgmNodes(this.ctx);
    const config = BGM_TRACKS[trackId];

    const savedStep = preserveStep && this.lastPlayedTrack === trackId ? this.currentStep : 0;
    this.stopSequencer(false);
    this.activeTrack = trackId;
    this.lastPlayedTrack = trackId;
    this.currentStep = savedStep % config.totalSteps;
    this.nextStepTime = this.ctx.currentTime + 0.06;

    if (this.bgmFilter) {
      this.bgmFilter.frequency.setTargetAtTime(config.filterCutoffHz, this.ctx.currentTime, 0.08);
    }
    if (this.bgmLayer2Filter) {
      this.bgmLayer2Filter.frequency.setTargetAtTime(
        config.layer2FilterHz,
        this.ctx.currentTime,
        0.12
      );
    }
    if (this.bgmLayer2Bus) {
      this.bgmLayer2Bus.gain.setTargetAtTime(this.bgmIntensity, this.ctx.currentTime, 0.14);
    }
    this.syncBgmBusGain(preserveStep ? 0.24 : 0.16);

    const stepDurationSec = 60 / config.bpm / 4; // 16th-note resolution
    const scheduleAheadSec = 0.16;

    const tick = () => {
      if (
        !this.ctx ||
        this.ctx.state !== 'running' ||
        this.activeTrack !== trackId ||
        this.transitionPaused
      ) {
        return;
      }
      while (this.nextStepTime < this.ctx.currentTime + scheduleAheadSec) {
        this.scheduleTrackStep(this.ctx, config, this.currentStep, this.nextStepTime, stepDurationSec);
        this.currentStep = (this.currentStep + 1) % config.totalSteps;
        this.nextStepTime += stepDurationSec;
      }
    };

    tick();
    this.sequencerTimer = window.setInterval(tick, 45);
  }

  private scheduleSynthNote(
    ctx: AudioContext,
    midi: number,
    type: OscillatorType,
    startTime: number,
    durationSec: number,
    peakGain: number,
    detuneCents = 0,
    destination: AudioNode | null = this.bgmFilter
  ): void {
    if (!destination) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(midiToFreq(midi), startTime);
    if (detuneCents !== 0) {
      osc.detune.setValueAtTime(detuneCents, startTime);
    }

    const attack = Math.min(0.018, durationSec * 0.25);
    const releaseStart = Math.max(startTime + attack, startTime + durationSec - 0.035);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peakGain * 0.55), releaseStart);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.02);

    osc.connect(gain);
    gain.connect(destination);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.03);
  }

  private scheduleExpressiveCounterNote(
    ctx: AudioContext,
    midi: number,
    type: OscillatorType,
    startTime: number,
    durationSec: number,
    peakGain: number,
    detuneCents: number,
    vibratoCents: number
  ): void {
    if (!this.bgmLayer2Filter) return;
    const freq = midiToFreq(midi);
    const attack = Math.min(0.028, durationSec * 0.22);
    const releaseStart = Math.max(startTime + attack, startTime + durationSec - 0.05);

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    noteGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peakGain * 0.62), releaseStart);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.06);
    noteGain.connect(this.bgmLayer2Filter);

    const oscA = ctx.createOscillator();
    oscA.type = type;
    oscA.frequency.setValueAtTime(freq, startTime);
    oscA.detune.setValueAtTime(-detuneCents, startTime);
    oscA.connect(noteGain);

    const oscB = ctx.createOscillator();
    oscB.type = type === 'sawtooth' ? 'triangle' : type;
    oscB.frequency.setValueAtTime(freq, startTime);
    oscB.detune.setValueAtTime(detuneCents, startTime);
    oscB.connect(noteGain);

    if (vibratoCents > 0 && durationSec >= 0.16) {
      const lfo = ctx.createOscillator();
      const lfoDepth = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.4, startTime);
      lfoDepth.gain.setValueAtTime(vibratoCents, startTime);
      lfo.connect(lfoDepth);
      lfoDepth.connect(oscA.detune);
      lfoDepth.connect(oscB.detune);
      lfo.start(startTime);
      lfo.stop(startTime + durationSec + 0.08);
    }

    oscA.start(startTime);
    oscB.start(startTime);
    oscA.stop(startTime + durationSec + 0.08);
    oscB.stop(startTime + durationSec + 0.08);
  }

  private schedulePadChord(
    ctx: AudioContext,
    midis: number[],
    type: OscillatorType,
    startTime: number,
    durationSec: number,
    totalGain: number,
    attackSec: number,
    detuneCents: number
  ): void {
    if (!this.bgmLayer2Filter || midis.length === 0) return;
    const perOscGain = totalGain / (midis.length * 1.9);
    const actualAttack = Math.min(attackSec, durationSec * 0.42);
    const releaseTail = 0.24;

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, startTime);
    chordGain.gain.linearRampToValueAtTime(1.0, startTime + actualAttack);
    chordGain.gain.setValueAtTime(0.92, Math.max(startTime + actualAttack, startTime + durationSec - 0.08));
    chordGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + releaseTail);
    chordGain.connect(this.bgmLayer2Filter);

    midis.forEach((midi) => {
      const freq = midiToFreq(midi);
      [-detuneCents, detuneCents].forEach((det) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);
        osc.detune.setValueAtTime(det, startTime);
        voiceGain.gain.setValueAtTime(perOscGain, startTime);
        osc.connect(voiceGain);
        voiceGain.connect(chordGain);
        osc.start(startTime);
        osc.stop(startTime + durationSec + releaseTail + 0.03);
      });
    });
  }

  private schedulePercussion(
    ctx: AudioContext,
    kind: 'kick' | 'snare' | 'hat',
    startTime: number,
    peakGain: number
  ): void {
    if (!this.bgmFilter) return;

    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, startTime);
      osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.09);
      gain.gain.setValueAtTime(peakGain * 1.45, startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);
      osc.connect(gain);
      gain.connect(this.bgmFilter);
      osc.start(startTime);
      osc.stop(startTime + 0.12);
      return;
    }

    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'hat' ? 'highpass' : 'bandpass';
    filter.frequency.setValueAtTime(kind === 'hat' ? 5800 : 1650, startTime);

    const gain = ctx.createGain();
    const dur = kind === 'hat' ? 0.035 : 0.085;
    gain.gain.setValueAtTime(kind === 'hat' ? peakGain * 0.45 : peakGain * 0.9, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmFilter);
    src.start(startTime);
    src.stop(startTime + dur + 0.01);
  }

  private scheduleTrackStep(
    ctx: AudioContext,
    config: SynthTrackConfig,
    step: number,
    time: number,
    stepDur: number
  ): void {
    if (this.muted || this.musicMuted) return;

    // --- LAYER 1: Core Lead, Bass, Chords, Percussion ---
    const leadNote = config.lead[step];
    if (leadNote) {
      const notes = Array.isArray(leadNote.midi) ? leadNote.midi : [leadNote.midi];
      const dur = Math.max(0.07, leadNote.durSteps * stepDur * 0.92);
      const gain = config.leadGain * (leadNote.vel ?? 1);
      notes.forEach((m) => {
        this.scheduleSynthNote(ctx, m, config.leadType, time, dur, gain, 4);
      });
    }

    const bassNote = config.bass[step];
    if (bassNote) {
      const notes = Array.isArray(bassNote.midi) ? bassNote.midi : [bassNote.midi];
      const dur = Math.max(0.07, bassNote.durSteps * stepDur * 0.88);
      const gain = config.bassGain * (bassNote.vel ?? 1);
      notes.forEach((m) => {
        this.scheduleSynthNote(ctx, m, config.bassType, time, dur, gain, 0);
      });
    }

    const chordNote = config.chords[step];
    if (chordNote) {
      const notes = Array.isArray(chordNote.midi) ? chordNote.midi : [chordNote.midi];
      const dur = Math.max(0.08, chordNote.durSteps * stepDur * 0.9);
      const perVoiceGain =
        (config.chordGain / Math.max(1, notes.length * 0.72)) * (chordNote.vel ?? 1);
      notes.forEach((m, idx) => {
        this.scheduleSynthNote(ctx, m, config.chordType, time, dur, perVoiceGain, idx * 3 - 3);
      });
    }

    if (config.kickSteps?.includes(step)) {
      this.schedulePercussion(ctx, 'kick', time, config.percGain);
    }
    if (config.snareSteps?.includes(step)) {
      this.schedulePercussion(ctx, 'snare', time, config.percGain);
    }
    if (config.hatSteps?.includes(step)) {
      this.schedulePercussion(ctx, 'hat', time, config.percGain);
    }

    // --- LAYER 2: Emotional Counter-Melody / Arpeggio & Detuned Pad Bed ---
    const counterNote = config.counterMelody[step];
    if (counterNote) {
      const notes = Array.isArray(counterNote.midi) ? counterNote.midi : [counterNote.midi];
      const dur = Math.max(0.075, counterNote.durSteps * stepDur * 0.94);
      const gain = config.counterGain * (counterNote.vel ?? 1);
      notes.forEach((m) => {
        this.scheduleExpressiveCounterNote(
          ctx,
          m,
          config.counterType,
          time,
          dur,
          gain,
          config.counterDetuneCents ?? 5,
          config.counterVibratoCents ?? 0
        );
      });
    }

    const padNote = config.pad[step];
    if (padNote) {
      const notes = Array.isArray(padNote.midi) ? padNote.midi : [padNote.midi];
      const dur = Math.max(0.24, padNote.durSteps * stepDur);
      const gain = config.padGain * (padNote.vel ?? 1);
      this.schedulePadChord(
        ctx,
        notes,
        config.padType,
        time,
        dur,
        gain,
        config.padAttackSec,
        config.padDetuneCents
      );
    }
  }

  public setTransitionPaused(paused: boolean): void {
    if (this.transitionPaused === paused) return;
    this.transitionPaused = paused;

    if (paused) {
      this.syncBgmBusGain(0.24);
      this.stopSequencer(false);
      return;
    }

    if (this.desiredTrack !== 'none' && this.ctx?.state === 'running') {
      const sameTrack = this.lastPlayedTrack === this.desiredTrack;
      this.startSequencer(this.desiredTrack, sameTrack);
    } else {
      this.syncBgmBusGain(0.24);
    }
  }

  public setTrack(track: BgmTrackId): void {
    this.desiredTrack = track;
    if (track === 'none') {
      this.syncBgmBusGain();
      this.stopSequencer(true);
      return;
    }

    if (this.transitionPaused) {
      return;
    }

    if (this.activeTrack === track && this.ctx?.state === 'running') {
      this.syncBgmBusGain();
      return;
    }

    if (this.ctx && this.ctx.state === 'running') {
      this.startSequencer(track, false);
    } else if (!this.muted && !this.musicMuted) {
      this.attemptAutoplay();
    }
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public toggleMusic(): boolean {
    this.musicMuted = !this.musicMuted;
    if (!this.musicMuted) {
      this.unlock();
      if (!this.transitionPaused && this.desiredTrack !== 'none' && this.ctx?.state === 'running') {
        if (this.activeTrack !== this.desiredTrack) {
          this.startSequencer(this.desiredTrack, this.lastPlayedTrack === this.desiredTrack);
        }
      }
    }
    this.syncBgmBusGain();
    return this.musicMuted;
  }

  private async fetchVoiceClip(spec: VoicePreloadSpec): Promise<AudioBuffer | null> {
    const existing = this.voiceBuffers.get(spec.key);
    if (existing) return existing;

    const pending = this.voiceFetchPromises.get(spec.key);
    if (pending) return pending;

    const task = (async () => {
      try {
        const res = await fetch(spec.url);
        if (!res.ok) {
          return null;
        }
        const arrayBuf = await res.arrayBuffer();
        if (!this.ctx || arrayBuf.byteLength < 44) return null;
        const decoded = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        this.voiceBuffers.set(spec.key, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.voiceFetchPromises.delete(spec.key);
      }
    })();

    this.voiceFetchPromises.set(spec.key, task);
    return task;
  }

  public preloadShoutVoices(): void {
    if (this.voicePreloadStarted || typeof window === 'undefined') return;
    if (!this.ctx) return;
    this.voicePreloadStarted = true;

    // Preload all canonical local static WAV files in parallel for instant playback
    void Promise.all(VOICE_PRELOAD_SPECS.map((spec) => this.fetchVoiceClip(spec)));
  }

  private startDecodedVoiceBuffer(
    ctx: AudioContext,
    buffer: AudioBuffer,
    profile: ResolvedVoiceProfile
  ): void {
    if (this.muted) return;
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
      } catch {
        // Ignore already-stopped source
      }
      this.activeVoiceSource = null;
    }

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.setValueAtTime(profile.playbackRate, now);

    // Sculpt speaker timbre consistently via low-shelf + presence high-shelf
    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.setValueAtTime(340, now);
    lowShelf.gain.setValueAtTime(profile.lowShelfGainDb, now);

    const presenceEq = ctx.createBiquadFilter();
    presenceEq.type = 'highshelf';
    presenceEq.frequency.setValueAtTime(2800, now);
    presenceEq.gain.setValueAtTime(profile.presenceGainDb, now);

    const dryGain = ctx.createGain();
    dryGain.gain.setValueAtTime(profile.dryGain, now);

    // Short courtroom hall slapback reverb tail
    const echoDelay = ctx.createDelay(0.3);
    echoDelay.delayTime.setValueAtTime(0.095, now);
    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.setValueAtTime(2600, now);
    const echoGain = ctx.createGain();
    echoGain.gain.setValueAtTime(0.22, now);

    src.connect(lowShelf);
    lowShelf.connect(presenceEq);
    presenceEq.connect(dryGain);
    dryGain.connect(ctx.destination);

    presenceEq.connect(echoDelay);
    echoDelay.connect(echoFilter);
    echoFilter.connect(echoGain);
    echoGain.connect(ctx.destination);

    src.onended = () => {
      if (this.activeVoiceSource === src) {
        this.activeVoiceSource = null;
      }
    };
    this.activeVoiceSource = src;
    src.start(now + 0.012);
  }

  private playVoiceClip(
    ctx: AudioContext,
    speaker: SpeakerId | undefined,
    shout: VoiceShoutKind
  ): void {
    const profile = resolveClientVoiceProfile(speaker, shout);
    const buffer = this.voiceBuffers.get(profile.spec.key);
    if (buffer) {
      this.startDecodedVoiceBuffer(ctx, buffer, profile);
      return;
    }

    // If first click occurred before preload decoded, play right after decode if fast
    const requestedAt = performance.now();
    void this.fetchVoiceClip(profile.spec).then((decoded) => {
      if (decoded && performance.now() - requestedAt < 350 && !this.muted) {
        this.startDecodedVoiceBuffer(ctx, decoded, profile);
      }
    });
  }

  private clearAutoplayGestureFallback(): void {
    if (this.autoplayUnlockCleanup) {
      this.autoplayUnlockCleanup();
      this.autoplayUnlockCleanup = null;
    }
  }

  private bindAutoplayGestureFallback(): void {
    if (typeof window === 'undefined' || this.autoplayUnlockCleanup) return;
    const handleGesture = () => {
      this.unlock();
    };
    window.addEventListener('pointerdown', handleGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', handleGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleGesture, { capture: true, passive: true });
    this.autoplayUnlockCleanup = () => {
      window.removeEventListener('pointerdown', handleGesture, true);
      window.removeEventListener('touchstart', handleGesture, true);
      window.removeEventListener('keydown', handleGesture, true);
    };
  }

  public attemptAutoplay(): void {
    if (typeof window === 'undefined' || this.muted || this.musicMuted) return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.bindAutoplayGestureFallback();
          return;
        }
      }
    }
    if (!this.ctx) return;

    this.preloadShoutVoices();

    if (this.ctx.state === 'running') {
      this.clearAutoplayGestureFallback();
      if (
        !this.transitionPaused &&
        this.desiredTrack !== 'none' &&
        this.activeTrack !== this.desiredTrack
      ) {
        this.startSequencer(this.desiredTrack, this.lastPlayedTrack === this.desiredTrack);
      }
      return;
    }

    this.bindAutoplayGestureFallback();
    this.ctx
      .resume()
      .then(() => {
        if (this.ctx?.state === 'running') {
          this.clearAutoplayGestureFallback();
          if (
            !this.transitionPaused &&
            this.desiredTrack !== 'none' &&
            this.activeTrack !== this.desiredTrack
          ) {
            this.startSequencer(this.desiredTrack, this.lastPlayedTrack === this.desiredTrack);
          } else {
            this.syncBgmBusGain();
          }
        }
      })
      .catch(() => {
        this.bindAutoplayGestureFallback();
      });
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx) {
      this.preloadShoutVoices();
      if (this.ctx.state === 'suspended') {
        this.ctx
          .resume()
          .then(() => {
            if (this.ctx?.state === 'running') {
              this.clearAutoplayGestureFallback();
            }
            if (
              !this.transitionPaused &&
              this.desiredTrack !== 'none' &&
              this.activeTrack !== this.desiredTrack
            ) {
              this.startSequencer(this.desiredTrack, this.lastPlayedTrack === this.desiredTrack);
            } else {
              this.syncBgmBusGain();
            }
          })
          .catch(() => {});
      } else if (this.ctx.state === 'running') {
        this.clearAutoplayGestureFallback();
        if (
          !this.transitionPaused &&
          this.desiredTrack !== 'none' &&
          this.activeTrack !== this.desiredTrack
        ) {
          this.startSequencer(this.desiredTrack, this.lastPlayedTrack === this.desiredTrack);
        }
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute && this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
      } catch {
        // Ignore already-stopped source
      }
      this.activeVoiceSource = null;
    }
    this.syncBgmBusGain();
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted && this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
      } catch {
        // Ignore already-stopped source
      }
      this.activeVoiceSource = null;
    } else if (!this.muted) {
      this.unlock();
      this.playClick();
    }
    this.syncBgmBusGain();
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state === 'suspended') return null;
    return this.ctx;
  }

  private playAnimeAirWhoosh(
    ctx: AudioContext,
    startTime: number,
    durationSec: number,
    startHz: number,
    peakHz: number,
    peakGain: number
  ): void {
    this.ensureBgmNodes(ctx);
    if (!this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.6, startTime);
    filter.frequency.setValueAtTime(startHz, startTime);
    filter.frequency.exponentialRampToValueAtTime(peakHz, startTime + durationSec * 0.35);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, startHz * 0.7), startTime + durationSec);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
    src.stop(startTime + durationSec + 0.02);
  }

  public playBlip(speaker: SpeakerId, isTimestamp = false): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastBlipTime < 0.042) return;
    this.lastBlipTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const freqMap: Record<SpeakerId, number> = {
      alex: 410,
      maya: 590,
      vance: 265,
      rostova: 510,
      sterling: 340,
      judge: 220,
      hale: 285,
      kovacs: 540,
      okafor: 245,
      shaw: 315,
      brooks: 300,
      nair: 525,
      mercer: 255,
      delgado: 485,
      sato: 330,
      lindholm: 560,
      alvarez: 280,
      takahashi: 550,
      lindqvist: 350,
      castellanos: 495,
      gallagher: 240,
      narrator: 720,
    };

    const baseFreq = isTimestamp ? 880 : freqMap[speaker] ?? 420;
    osc.type =
      isTimestamp
        ? 'square'
        : speaker === 'maya' ||
            speaker === 'rostova' ||
            speaker === 'kovacs' ||
            speaker === 'takahashi' ||
            speaker === 'castellanos'
          ? 'triangle'
          : 'square';
    osc.frequency.setValueAtTime(baseFreq + (Math.random() * 18 - 9), now);

    gain.gain.setValueAtTime(isTimestamp ? 0.035 : 0.028, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.048);
  }

  public playMenuConfirm(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playClick(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.04);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playDeskSlam(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // Deep mahogany desk thump
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.19);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);

    // Crisp wooden palm-slap transient
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, now);
      filter.Q.setValueAtTime(1.1, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.16, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.075);
    }
  }

  public playGavel(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.17].forEach((offset) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(290, t);
      osc.frequency.exponentialRampToValueAtTime(95, t + 0.08);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  public playObjection(speaker: SpeakerId = 'alex', _mood: CharacterMood = 'shocked'): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    this.duckBgmForShout(0.72);
    this.playDeskSlam();
    this.playAnimeAirWhoosh(ctx, now, 0.28, 900, 4800, 0.22);
    this.playVoiceClip(ctx, speaker, 'OBJECTION');

    // Anime courtroom brass/synth stab — bright heroic chord for Alex/Tessa, darker rival brass for Sterling
    const isRival = speaker === 'sterling';
    const chord = isRival
      ? [261.63, 311.13, 392.0, 587.33, 622.25] // C minor 9 cutting rival stab
      : speaker === 'lindholm' || speaker === 'takahashi'
        ? [329.63, 493.88, 659.25, 830.61, 987.77] // E major radiant dramatic intervention stab
        : [293.66, 440.0, 587.33, 739.99, 880.0]; // D major heroic anime stab

    const brassFilter = ctx.createBiquadFilter();
    brassFilter.type = 'lowpass';
    brassFilter.frequency.setValueAtTime(4600, now + 0.02);
    brassFilter.frequency.exponentialRampToValueAtTime(1600, now + 0.62);
    brassFilter.connect(ctx.destination);

    chord.forEach((freq, idx) => {
      [-7, 7].forEach((detune) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.detune.setValueAtTime(detune, now + 0.02);
        osc.frequency.setValueAtTime(freq * 0.94, now + 0.02);
        osc.frequency.exponentialRampToValueAtTime(freq, now + 0.075);
        gain.gain.setValueAtTime(0.001, now + 0.02);
        gain.gain.linearRampToValueAtTime(0.044, now + 0.045);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.64);
        osc.connect(gain);
        gain.connect(brassFilter);
        osc.start(now + 0.02);
        osc.stop(now + 0.66);
      });
    });
  }

  public playHoldIt(speaker: SpeakerId = 'alex', _mood: CharacterMood = 'confident'): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    this.duckBgmForShout(0.68);
    this.playDeskSlam();
    this.playAnimeAirWhoosh(ctx, now, 0.24, 1100, 5200, 0.21);
    this.playVoiceClip(ctx, speaker, 'HOLD_IT');

    // Punchy anime courtroom dual-fifth flourish — mimicking Objection! impact parity
    const isRival = speaker === 'sterling';
    const brassFilter = ctx.createBiquadFilter();
    brassFilter.type = 'lowpass';
    brassFilter.frequency.setValueAtTime(4500, now);
    brassFilter.frequency.exponentialRampToValueAtTime(1750, now + 0.48);
    brassFilter.connect(ctx.destination);

    const hitPairs = isRival
      ? [
          { delay: 0, freqs: [261.63, 392.0, 523.25], dur: 0.18, peak: 0.05 },
          { delay: 0.06, freqs: [311.13, 466.16, 622.25], dur: 0.34, peak: 0.056 },
        ]
      : [
          { delay: 0, freqs: [392.0, 587.33, 783.99], dur: 0.18, peak: 0.052 },
          { delay: 0.06, freqs: [440.0, 659.25, 880.0], dur: 0.36, peak: 0.058 },
        ];
    hitPairs.forEach((hit) => {
      const t = now + hit.delay;
      hit.freqs.forEach((freq, idx) => {
        [-5, 5].forEach((detune) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
          osc.detune.setValueAtTime(detune, t);
          osc.frequency.setValueAtTime(freq * 0.95, t);
          osc.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(hit.peak * 0.65, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0008, t + hit.dur);
          osc.connect(gain);
          gain.connect(brassFilter);
          osc.start(t);
          osc.stop(t + hit.dur + 0.02);
        });
      });
    });
  }

  public playTakeThat(speaker: SpeakerId = 'alex', _mood: CharacterMood = 'shocked'): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    this.duckBgmForShout(0.75);
    this.playDeskSlam();
    this.playAnimeAirWhoosh(ctx, now, 0.32, 1100, 6200, 0.24);
    this.playVoiceClip(ctx, speaker, 'TAKE_THAT');

    // Dazzling ascending anime climax arpeggio + brass slam
    const brassFilter = ctx.createBiquadFilter();
    brassFilter.type = 'lowpass';
    brassFilter.frequency.setValueAtTime(5200, now);
    brassFilter.frequency.exponentialRampToValueAtTime(2100, now + 0.65);
    brassFilter.connect(ctx.destination);

    const notes = [349.23, 523.25, 698.46, 880.0, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.028;
      [-6, 6].forEach((detune) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.detune.setValueAtTime(detune, t);
        osc.frequency.setValueAtTime(freq * 0.97, t);
        osc.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.042, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.48);
        osc.connect(gain);
        gain.connect(brassFilter);
        osc.start(t);
        osc.stop(t + 0.5);
      });
    });
  }

  public playShock(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [220, 233.08, 311.13, 466.16].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + 0.35);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    });
  }

  public playPenalty(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // 1. Low-end impact thud (life bar hit)
    const thudOsc = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thudOsc.type = 'triangle';
    thudOsc.frequency.setValueAtTime(165, now);
    thudOsc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    thudGain.gain.setValueAtTime(0.28, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    thudOsc.connect(thudGain);
    thudGain.connect(ctx.destination);
    thudOsc.start(now);
    thudOsc.stop(now + 0.26);

    // 2. Crisp shatter/crack transient via filtered noise
    if (this.noiseBuffer) {
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.noiseBuffer;
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(1950, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(520, now + 0.14);
      noiseFilter.Q.setValueAtTime(1.4, now);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.18, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSrc.start(now);
      noiseSrc.stop(now + 0.16);
    }

    // 3. Descending two-note dissonant courtroom warning sting
    const stingFilter = ctx.createBiquadFilter();
    stingFilter.type = 'lowpass';
    stingFilter.frequency.setValueAtTime(1600, now);
    stingFilter.frequency.exponentialRampToValueAtTime(480, now + 0.52);
    stingFilter.connect(ctx.destination);

    const steps = [
      { start: 0.03, f0: 233.08, f1: 218, dur: 0.17, peak: 0.11 },
      { start: 0.18, f0: 164.81, f1: 123.47, dur: 0.34, peak: 0.13 },
    ];
    steps.forEach((step) => {
      const t = now + step.start;
      [-5, 6].forEach((detune) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.detune.setValueAtTime(detune, t);
        osc.frequency.setValueAtTime(step.f0, t);
        osc.frequency.exponentialRampToValueAtTime(step.f1, t + step.dur);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(step.peak * 0.65, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + step.dur);
        osc.connect(gain);
        gain.connect(stingFilter);
        osc.start(t);
        osc.stop(t + step.dur + 0.02);
      });
    });
  }

  public playEvidenceChime(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [659.25, 880, 1174.66];
    notes.forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.085, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playAssayBubble(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [480, 620, 790, 960].forEach((freq, i) => {
      const t = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, t + 0.06);
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  public playChromatogramSweep(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.7);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.75);
  }

  public playVerdictFanfare(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      const t = now + i * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  public playBumperWhoosh(isCrossExam = false): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = isCrossExam ? [329.63, 440, 659.25] : [392, 523.25, 783.99];
    notes.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isCrossExam ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.94, t);
      osc.frequency.linearRampToValueAtTime(freq, t + 0.07);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playVerdictLetterSlam(letterIndex: number, heavy = false): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // Heavy iron/wood Ace Attorney stamp thud (extra sub-bass punch for wide "NOT" slab)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = heavy ? 152 : 185 + Math.min(letterIndex, 8) * 14;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 36 : 42, now + (heavy ? 0.19 : 0.16));
    gain.gain.setValueAtTime(heavy ? 0.34 : 0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.22 : 0.19));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (heavy ? 0.23 : 0.2));

    // Metallic stamp crack transient
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(
        heavy ? 1350 : 1650 + Math.min(letterIndex, 8) * 120,
        now
      );
      filter.Q.setValueAtTime(1.4, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(heavy ? 0.18 : 0.14, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.07 : 0.055));
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now);
      src.stop(now + (heavy ? 0.08 : 0.065));
    }
  }

  public playVerdictSlash(isDefeat = false): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // Razor anime slash noise sweep
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(isDefeat ? 950 : 1200, now);
      filter.frequency.exponentialRampToValueAtTime(isDefeat ? 340 : 3200, now + 0.22);
      filter.Q.setValueAtTime(1.8, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.26);
    }

    // Metallic blade/ribbon harmonic accent
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = isDefeat ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isDefeat ? 260 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(isDefeat ? 110 : 880, now + 0.18);
    oGain.gain.setValueAtTime(0.08, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playVerdictDefeatChord(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // Deep solemn timpani thud
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(108, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.45);
    subGain.gain.setValueAtTime(0.28, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.58);

    // Ominous low courtroom minor chord (D2, F2, Ab2, D3)
    const freqs = [73.42, 87.31, 103.83, 146.83];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(620, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + 1.05);
    lp.connect(ctx.destination);

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.985, now + 1.05);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.085 : 0.065, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
      osc.connect(gain);
      gain.connect(lp);
      osc.start(now);
      osc.stop(now + 1.15);
    });
  }

  public playUpdateSlash(isTestimony = false): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // Quick angled light-slash sweep
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(4200, now + 0.14);
      filter.Q.setValueAtTime(2.0, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.18);
    }

    // Crisp kinetic lock-in harmonic dyad
    const notes = isTestimony ? [587.33, 880] : [523.25, 783.99];
    notes.forEach((freq, idx) => {
      const t = now + 0.065 + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  public playTitleCrestBloom(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // Soft rising anime aura whoosh as the golden shield crest blooms in
    this.playAnimeAirWhoosh(ctx, now, 0.34, 620, 2900, 0.14);

    // Regal shimmering golden emblem resonance (D4 - A4 - D5 - F#5)
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, now);
    lp.frequency.exponentialRampToValueAtTime(4200, now + 0.24);
    lp.frequency.exponentialRampToValueAtTime(1800, now + 0.56);
    lp.connect(ctx.destination);

    [293.66, 440.0, 587.33, 739.99].forEach((freq, idx) => {
      const t = now + idx * 0.032;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * 0.96, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.08);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.048, t + 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.52);
      osc.connect(gain);
      gain.connect(lp);
      osc.start(t);
      osc.stop(t + 0.55);
    });
  }

  public playTitleRibbonUnfurl(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // Crisp horizontal crimson-banner whip & snap whoosh
    this.playAnimeAirWhoosh(ctx, now, 0.2, 1300, 5200, 0.17);

    // Taut cloth/steel snap crack as swallowtail tips lock open
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400, now + 0.09);
      bp.Q.setValueAtTime(1.9, now + 0.09);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now + 0.085);
      nGain.gain.linearRampToValueAtTime(0.14, now + 0.105);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      src.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now + 0.085);
      src.stop(now + 0.185);
    }

    // Crisp kinetic two-note ribbon lock-in dyad (A4 -> E5)
    [440.0, 659.25].forEach((freq, idx) => {
      const t = now + 0.07 + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playTitleLogoSlash(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // Crisp high-velocity anime diagonal slash whoosh
    this.playAnimeAirWhoosh(ctx, now, 0.26, 1050, 4800, 0.2);

    // Metallic blade-edge harmonic sweep
    const blade = ctx.createOscillator();
    const bladeGain = ctx.createGain();
    blade.type = 'triangle';
    blade.frequency.setValueAtTime(460, now);
    blade.frequency.exponentialRampToValueAtTime(1420, now + 0.16);
    bladeGain.gain.setValueAtTime(0.001, now);
    bladeGain.gain.linearRampToValueAtTime(0.075, now + 0.025);
    bladeGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.21);
    blade.connect(bladeGain);
    bladeGain.connect(ctx.destination);
    blade.start(now);
    blade.stop(now + 0.23);

    // Subtle high crystalline edge glint
    const glint = ctx.createOscillator();
    const glintGain = ctx.createGain();
    glint.type = 'sine';
    glint.frequency.setValueAtTime(1760, now + 0.02);
    glint.frequency.exponentialRampToValueAtTime(2637.02, now + 0.19);
    glintGain.gain.setValueAtTime(0.001, now + 0.02);
    glintGain.gain.linearRampToValueAtTime(0.035, now + 0.045);
    glintGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
    glint.connect(glintGain);
    glintGain.connect(ctx.destination);
    glint.start(now + 0.02);
    glint.stop(now + 0.24);
  }

  public playTitleLogoSlam(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // Briefly duck menu BGM so the courtroom impact hits cleanly
    this.duckBgmForShout(0.42);

    // Heavy Ace Attorney courtroom impact sub-thump
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(172, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.22);
    subGain.gain.setValueAtTime(0.34, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.28);

    // Punchy wood-and-steel stamp crack transient
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1550, now);
      filter.Q.setValueAtTime(1.25, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.2, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.095);
    }

    // Heroic courtroom power-fifth resonant accent (D3 - A3 - D4)
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3400, now);
    lp.frequency.exponentialRampToValueAtTime(1250, now + 0.42);
    lp.connect(ctx.destination);

    [146.83, 220.0, 293.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.96, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.045);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.062 : 0.055, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
      osc.connect(gain);
      gain.connect(lp);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  public playTitleLogoGleam(compact = false): void {
    const ctx = this.getContext();
    if (!ctx) return;
    this.ensureBgmNodes(ctx);
    const now = ctx.currentTime;

    // Shimmering metallic gleam chime synced to the diagonal sheen sweep
    const notes = compact ? [880.0, 1174.66] : [587.33, 880.0, 1174.66, 1479.98];
    const step = compact ? 0.04 : 0.055;
    notes.forEach((freq, idx) => {
      const t = now + idx * step;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();
      const hGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(compact ? 0.052 : 0.062, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + (compact ? 0.24 : 0.48));

      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(freq * 2, t);
      hGain.gain.setValueAtTime(0.001, t);
      hGain.gain.linearRampToValueAtTime(compact ? 0.018 : 0.022, t + 0.01);
      hGain.gain.exponentialRampToValueAtTime(0.0006, t + (compact ? 0.16 : 0.3));

      osc.connect(gain);
      gain.connect(ctx.destination);
      harmonic.connect(hGain);
      hGain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + (compact ? 0.26 : 0.5));
      harmonic.start(t);
      harmonic.stop(t + (compact ? 0.18 : 0.32));
    });

    // Whisper-soft high metallic air shimmer
    if (!compact && this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(4800, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.028, now + 0.06);
      nGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.34);
      src.connect(hp);
      hp.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.36);
    }
  }
}

export const audioEngine = new CourtroomAudioEngine();
