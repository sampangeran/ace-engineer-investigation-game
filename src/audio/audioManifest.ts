/**
 * Centralized OST & Stinger Audio Manifest
 *
 * All audio files live in `public/audio/` and are served via Vite's `base: './'`
 * at `./audio/<filename>.mp3`.
 *
 * Tuning loop points:
 * - Set `loopStart` (in seconds) to the bar where the main loop begins after the intro.
 * - Set `loopEnd` (in seconds) to the exact loop wrap point, or leave `null` to loop
 *   the full decoded buffer gaplessly.
 */

export type BgmCueId =
  | 'main_menu'
  | 'back_to_main_menu'
  | 'lobby'
  | 'court_opening'
  | 'ce_moderato'
  | 'ce_allegro'
  | 'ce_presto'
  | 'objection'
  | 'deduction'
  | 'suspense'
  | 'truth'
  | 'pursuit'
  | 'pursuit_var'
  | 'investigation_open'
  | 'investigation_core'
  | 'detention'
  | 'reminiscence'
  | 'sterling'
  | 'maya'
  | 'sidekick'
  | 'eccentric_witness'
  | 'victory'
  | 'credits';

export type StingerCueId =
  | 'victory_fanfare'
  | 'defeat_stinger';

export type BgmSyncGroup = 'ce' | 'pursuit';

export interface BgmTrackDefinition {
  id: BgmCueId;
  filename: string;
  src: string;
  loop: true;
  loopStart: number;
  loopEnd: number | null;
  /** Default relative gain leaving headroom for SFX, shouts, and dialogue blips */
  volume: number;
  /** Calibrated tempo in BPM for beat-aligned looping and sync-group parity */
  bpm?: number;
  /** Tracks sharing a syncGroup preserve rhythmic playback offset when escalating */
  syncGroup?: BgmSyncGroup;
  /** 1–2 likely next cues to lazy-preload after this track starts */
  preloadNext?: BgmCueId[];
}

export interface StingerSpriteDefinition {
  id: StingerCueId;
  filename: string;
  src: string;
  startSec: number;
  durationSec: number;
  volume: number;
  enabled: boolean;
}

export interface AudioManifest {
  bgm: Record<BgmCueId, BgmTrackDefinition>;
  stingers: Record<StingerCueId, StingerSpriteDefinition>;
}

const JINGLES_PACK_SRC = './audio/jingles-pack.mp3';

export const AUDIO_MANIFEST: AudioManifest = {
  bgm: {
    main_menu: {
      id: 'main_menu',
      filename: 'main-menu.mp3',
      src: './audio/main-menu.mp3',
      loop: true,
      bpm: 108,
      loopStart: 0.0,
      loopEnd: 71.11,
      volume: 0.65,
      preloadNext: ['back_to_main_menu'],
    },
    back_to_main_menu: {
      id: 'back_to_main_menu',
      filename: 'back-to-main-menu.mp3',
      src: './audio/back-to-main-menu.mp3',
      loop: true,
      bpm: 104,
      loopStart: 18.46,
      loopEnd: 55.38,
      volume: 0.65,
      preloadNext: ['suspense'],
    },
    lobby: {
      id: 'lobby',
      filename: 'lobby.mp3',
      src: './audio/lobby.mp3',
      loop: true,
      bpm: 82,
      loopStart: 23.41,
      loopEnd: 70.24,
      volume: 0.65,
      preloadNext: ['court_opening'],
    },
    court_opening: {
      id: 'court_opening',
      filename: 'courtroom-opening.mp3',
      src: './audio/courtroom-opening.mp3',
      loop: true,
      bpm: 116,
      loopStart: 0.0,
      loopEnd: 41.38,
      volume: 0.65,
      preloadNext: ['ce_moderato'],
    },
    ce_moderato: {
      id: 'ce_moderato',
      filename: 'cross-examination-moderato.mp3',
      src: './audio/cross-examination-moderato.mp3',
      loop: true,
      bpm: 107,
      loopStart: 17.94,
      loopEnd: 53.83,
      volume: 0.65,
      // Decoupled from 108 BPM ce_allegro/ce_presto so Moderato -> Allegro crossfades cleanly without beat drift
      preloadNext: ['ce_allegro', 'objection'],
    },
    ce_allegro: {
      id: 'ce_allegro',
      filename: 'cross-examination-allegro.mp3',
      src: './audio/cross-examination-allegro.mp3',
      loop: true,
      bpm: 108,
      loopStart: 0.0,
      loopEnd: 71.11,
      volume: 0.65,
      syncGroup: 'ce',
      preloadNext: ['ce_presto', 'objection'],
    },
    ce_presto: {
      id: 'ce_presto',
      filename: 'cross-examination-presto.mp3',
      src: './audio/cross-examination-presto.mp3',
      loop: true,
      bpm: 108,
      loopStart: 0.0,
      loopEnd: 71.11,
      volume: 0.65,
      syncGroup: 'ce',
      preloadNext: ['pursuit', 'objection'],
    },
    objection: {
      id: 'objection',
      filename: 'objection.mp3',
      src: './audio/objection.mp3',
      loop: true,
      bpm: 138,
      loopStart: 15.65,
      loopEnd: 71.3,
      volume: 0.65,
      preloadNext: ['pursuit'],
    },
    deduction: {
      id: 'deduction',
      filename: 'deduction.mp3',
      src: './audio/deduction.mp3',
      loop: true,
      bpm: 106,
      loopStart: 0.0,
      loopEnd: 72.45,
      volume: 0.65,
      preloadNext: ['investigation_open'],
    },
    suspense: {
      id: 'suspense',
      filename: 'suspense.mp3',
      src: './audio/suspense.mp3',
      loop: true,
      bpm: 100,
      loopStart: 0.0,
      loopEnd: 57.6,
      volume: 0.65,
      preloadNext: ['investigation_open', 'court_opening'],
    },
    truth: {
      id: 'truth',
      filename: 'truth-unfolds.mp3',
      src: './audio/truth-unfolds.mp3',
      loop: true,
      bpm: 122,
      loopStart: 15.74,
      loopEnd: 62.95,
      volume: 0.65,
      preloadNext: ['victory'],
    },
    pursuit: {
      id: 'pursuit',
      filename: 'pursuit.mp3',
      src: './audio/pursuit.mp3',
      loop: true,
      bpm: 150,
      loopStart: 19.2,
      loopEnd: 65.6,
      volume: 0.65,
      syncGroup: 'pursuit',
      preloadNext: ['pursuit_var', 'truth'],
    },
    pursuit_var: {
      id: 'pursuit_var',
      filename: 'pursuit-climax.mp3',
      src: './audio/pursuit-climax.mp3',
      loop: true,
      bpm: 150,
      loopStart: 19.2,
      loopEnd: 65.6,
      volume: 0.65,
      syncGroup: 'pursuit',
      preloadNext: ['truth', 'victory'],
    },
    investigation_open: {
      id: 'investigation_open',
      filename: 'investigation.mp3',
      src: './audio/investigation.mp3',
      loop: true,
      bpm: 105,
      loopStart: 0.0,
      loopEnd: 64.0,
      volume: 0.65,
      preloadNext: ['deduction', 'lobby'],
    },
    investigation_core: {
      id: 'investigation_core',
      filename: 'investigation-late.mp3',
      src: './audio/investigation-late.mp3',
      loop: true,
      bpm: 110,
      loopStart: 0.0,
      loopEnd: 69.82,
      volume: 0.65,
      preloadNext: ['deduction', 'lobby'],
    },
    detention: {
      id: 'detention',
      filename: 'detention-center.mp3',
      src: './audio/detention-center.mp3',
      loop: true,
      bpm: 72,
      loopStart: 13.33,
      loopEnd: 66.67,
      volume: 0.65,
      preloadNext: ['investigation_core', 'lobby'],
    },
    reminiscence: {
      id: 'reminiscence',
      filename: 'flashback.mp3',
      src: './audio/flashback.mp3',
      loop: true,
      bpm: 69,
      loopStart: 13.91,
      loopEnd: 69.57,
      volume: 0.65,
      preloadNext: ['truth'],
    },
    sterling: {
      id: 'sterling',
      filename: 'sterling-theme.mp3',
      src: './audio/sterling-theme.mp3',
      loop: true,
      bpm: 115,
      loopStart: 8.35,
      loopEnd: 58.43,
      volume: 0.65,
      preloadNext: ['court_opening', 'credits'],
    },
    maya: {
      id: 'maya',
      filename: 'maya-theme.mp3',
      src: './audio/maya-theme.mp3',
      loop: true,
      bpm: 121,
      loopStart: 31.74,
      loopEnd: 63.47,
      volume: 0.65,
      preloadNext: ['investigation_open', 'deduction'],
    },
    sidekick: {
      id: 'sidekick',
      filename: 'sidekick-theme.mp3',
      src: './audio/sidekick-theme.mp3',
      loop: true,
      bpm: 108,
      loopStart: 11.11,
      loopEnd: 64.44,
      volume: 0.65,
      preloadNext: ['investigation_open'],
    },
    eccentric_witness: {
      id: 'eccentric_witness',
      filename: 'eccentric-witness.mp3',
      src: './audio/eccentric-witness.mp3',
      loop: true,
      bpm: 125,
      loopStart: 0.0,
      loopEnd: 69.12,
      volume: 0.65,
      preloadNext: ['ce_moderato'],
    },
    victory: {
      id: 'victory',
      filename: 'victory.mp3',
      src: './audio/victory.mp3',
      loop: true,
      bpm: 118,
      loopStart: 8.14,
      loopEnd: 56.95,
      volume: 0.65,
      preloadNext: ['credits', 'sterling'],
    },
    credits: {
      id: 'credits',
      filename: 'ending-credits.mp3',
      src: './audio/ending-credits.mp3',
      loop: true,
      loopStart: 0,
      loopEnd: null,
      volume: 0.52,
      preloadNext: ['back_to_main_menu'],
    },
  },
  stingers: {
    victory_fanfare: {
      id: 'victory_fanfare',
      filename: 'jingles-pack.mp3',
      src: JINGLES_PACK_SRC,
      startSec: 0.0,
      durationSec: 10.3,
      volume: 0.65,
      enabled: true,
    },
    defeat_stinger: {
      id: 'defeat_stinger',
      filename: 'jingles-pack.mp3',
      src: JINGLES_PACK_SRC,
      startSec: 11.5,
      durationSec: 11.3,
      volume: 0.65,
      enabled: true,
    },
  },
};
