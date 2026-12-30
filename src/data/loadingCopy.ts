export interface LoadingGameplayTip {
  category: string;
  text: string;
}

export interface BootLoadingCopySet {
  preparing: string;
  scenes: string;
  cast: string;
  verifying: string;
  ready: string;
}

export interface CaseLoadingCopySet {
  bundle: string;
  scenes: string;
  cast: string;
  exhibits: string;
  verifying: string;
  ready: string;
}

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export const INITIAL_BOOT_STATUS_TEXT = 'Purging GC-MS carrier gas line...';
export const INITIAL_CASE_LAUNCH_STATUS_TEXT = 'Unsealing CSB incident docket...';
export const INITIAL_RETURN_HOME_STATUS_TEXT = 'Sealing Case File and returning to Archive...';

const BOOT_PREPARING_LINES = [
  'Purging GC-MS carrier gas line...',
  'Polishing Alex Chen’s CSB investigator badge...',
  'Warming up CSB Forensic Lab analytical benches...',
] as const;

const BOOT_SCENES_LINES = [
  'Indexing CSB Safety Hearing dossiers...',
  'Filing P&ID process blueprints into the Case Archive...',
  'Checking plant zone access permits and chain-of-custody logs...',
] as const;

const BOOT_CAST_LINES = [
  'Brewing Maya Patel’s late-night lab coffee...',
  'Checking witness roster and bench credentials...',
  'Ironing Arthur Sterling’s courtroom lapel pin...',
] as const;

const BOOT_VERIFYING_LINES = [
  'Calibrating FTIR infrared reference library...',
  'Tuning CSB Safety Hearing room acoustics...',
  'Running final zero-baseline spectrometer check...',
] as const;

const CASE_BUNDLE_DOWNLOAD_LINES = [
  'Unsealing CSB incident docket...',
  'Retrieving certified hearing transcripts from archive...',
  'Logging fresh chain-of-custody case seals...',
] as const;

const CASE_BUNDLE_CACHED_LINES = [
  'Reopening sealed Case File from bench archive...',
  'Verifying cached CSB incident docket...',
] as const;

const CASE_SCENES_LINES = [
  'Preparing GC-MS column for analysis...',
  'Scanning plant zones and process safety tags...',
  'Calibrating field sampling vials and pressure logs...',
] as const;

const CASE_CAST_LINES = [
  'Briefing Maya Patel on field sampling protocol...',
  'Swearing in facility witnesses and reviewing profiles...',
  'Confirming Arthur Sterling’s corporate counsel roster...',
] as const;

const CASE_EXHIBITS_LINES = [
  'Mounting physical evidence on 3D inspection turntable...',
  'Cross-referencing MSDS Library safety thresholds...',
  'Preparing Bench Assays and reagent controls...',
] as const;

const CASE_VERIFYING_LINES = [
  'Tuning hearing room acoustics and bench gavel...',
  'Running final zero-baseline spectrometer check...',
  'Zeroing FTIR detector and sealing exhibit tags...',
] as const;

export function pickBootLoadingCopy(): BootLoadingCopySet {
  return {
    preparing: pickRandom(BOOT_PREPARING_LINES),
    scenes: pickRandom(BOOT_SCENES_LINES),
    cast: pickRandom(BOOT_CAST_LINES),
    verifying: pickRandom(BOOT_VERIFYING_LINES),
    ready: 'Hearing room & Forensic Lab ready',
  };
}

export function pickCaseLoadingCopy(bundleAlreadyCached: boolean): CaseLoadingCopySet {
  return {
    bundle: pickRandom(
      bundleAlreadyCached ? CASE_BUNDLE_CACHED_LINES : CASE_BUNDLE_DOWNLOAD_LINES
    ),
    scenes: pickRandom(CASE_SCENES_LINES),
    cast: pickRandom(CASE_CAST_LINES),
    exhibits: pickRandom(CASE_EXHIBITS_LINES),
    verifying: pickRandom(CASE_VERIFYING_LINES),
    ready: 'Evidence sealed — entering case',
  };
}

/**
 * Campaign-neutral, 100% non-spoiler gameplay tips and tricks displayed
 * in the Loading Screen hairline footer (rotated automatically every 4s).
 */
export const LOADING_GAMEPLAY_TIPS: readonly LoadingGameplayTip[] = [
  {
    category: 'Cross-Examination',
    text: 'Pressing a statement with Hold It! costs zero credibility—and often uncovers extra testimony lines you need.',
  },
  {
    category: '3D Evidence Inspector',
    text: 'Rotate physical evidence all the way around in 3D—serial numbers, seals, and tampering marks often hide on the back or underside.',
  },
  {
    category: 'Investigation',
    text: 'Presenting evidence to witnesses or Maya Patel during Investigation never costs credibility and can unlock helpful Character Notes.',
  },
  {
    category: 'Investigation',
    text: 'Every plant room holds multiple examination points—scan gauges, logbooks, valves, and floor areas carefully before moving on.',
  },
  {
    category: 'Forensic Lab',
    text: 'When flagging an anomalous GC-MS peak, compare its retention time and concentration against the MSDS Library to confirm the compound.',
  },
  {
    category: 'Forensic Lab',
    text: 'Trace upstream and downstream lines on the P&ID Blueprint Viewer—interlocks, bypass loops, and check valves can expose impossible timelines.',
  },
  {
    category: 'Forensic Lab',
    text: 'Run Bench Assays methodically on collected liquid samples; color shifts and pH readings separate clean process fluid from contamination.',
  },
  {
    category: 'Forensic Lab',
    text: 'Compare infrared absorption peaks against the reference curve in the FTIR Spectrometer to spot hidden additives or thermal degradation.',
  },
  {
    category: 'Cross-Examination',
    text: 'Unsure which statement contradicts your exhibit? Press every line first and review your Case File notes before shouting Objection!',
  },
  {
    category: 'Field Notes',
    text: 'Stuck on what to check next during Investigation or Cross-Examination? Tap Maya Patel’s hint button for a spoiler-free nudge.',
  },
  {
    category: 'CSB Safety Hearing',
    text: 'Listen closely to Chair Morales’s question before opening the Case File or Forensic Lab—the exact exhibit or measurement needed is always clear.',
  },
  {
    category: 'Investigation',
    text: 'Revisit key witnesses after logging new evidence—fresh conversation topics can unlock restricted plant zones or crucial handoffs.',
  },
  {
    category: '3D Controls',
    text: 'On touch screens, drag anywhere on the 3D stage to orbit an item, pinch to zoom, or use the Rotate buttons for precise inspection.',
  },
  {
    category: 'Audio Settings',
    text: 'Adjust soundtrack and sound-effect volumes independently—or mute just the music—anytime from the top navigation bar.',
  },
];
