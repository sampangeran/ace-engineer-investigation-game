import type { BgmCueId } from '../audio/audioManifest';
import { ASSETS } from '../data/assets';
import { CHARACTERS } from '../data/cast';
import {
  ensureCaseLoaded,
  getCaseDefinition,
  isCaseLoaded,
  type CaseDefinition,
} from '../data/caseRegistry';
import type {
  BgmTrackId,
  CaseId,
  DialogueLine,
  SavedProgress,
  SpeakerId,
  ZoneId,
} from '../types/game';
import { audioEngine } from './audio';

export type LoadingStage =
  | 'preparing'
  | 'bundle'
  | 'scenes'
  | 'cast'
  | 'exhibits'
  | 'verifying'
  | 'ready';

export interface AssetLoadProgress {
  completed: number;
  total: number;
  percent: number;
  stage: LoadingStage;
  statusText: string;
}

export interface IntegrityCheckResult {
  alreadyCached: boolean;
  verifiedCount: number;
  retriedCount: number;
  fallbackCount: number;
}

const DETENTION_LIKE_ZONES: ReadonlySet<ZoneId> = new Set<ZoneId>([
  'c4_security_desk',
  'c4_locker_corridor',
  'c3_director_annex',
  'c2_reboiler_sump',
]);

export function resolveInvestigationZoneBgm(
  zoneId: ZoneId | undefined,
  phase: 1 | 2 | 3,
  isReadyForHearing = false
): BgmCueId {
  if (zoneId && DETENTION_LIKE_ZONES.has(zoneId)) {
    return 'detention';
  }
  return phase >= 3 || isReadyForHearing ? 'investigation_core' : 'investigation_open';
}

/**
 * Restrained Cross-Examination intensity tier shared by the adaptive soundtrack director,
 * Data Saver preloader, and black-fade scene asset verifier:
 * - Moderato across early & mid hearings (~55%+ of the case)
 * - Allegro for late-case escalation
 * - Presto strictly for the final testimony / major culprit showdown
 */
export const MIN_MUSIC_HOLD_DIALOGUES = 6;
export const MIN_MUSIC_HOLD_MS = 60_000;

/**
 * Monotonic dramatic-tension ranking used whenever a music switch would last fewer than
 * 5–7 dialogues (6 midpoint) or under 1 minute, ensuring the single track that best fits
 * the scene's dramatic peak is selected.
 */
export function getDramaticTensionRank(track: BgmTrackId): number {
  switch (track) {
    case 'truth':
      return 9;
    case 'pursuit_var':
      return 8;
    case 'pursuit':
      return 7;
    case 'ce_presto':
    case 'objection':
      return 6;
    case 'ce_allegro':
    case 'suspense':
      return 5;
    case 'ce_moderato':
    case 'reminiscence':
      return 4;
    case 'court_opening':
    case 'sterling':
      return 3;
    case 'detention':
    case 'deduction':
    case 'investigation_core':
      return 2;
    case 'lobby':
    case 'investigation_open':
    case 'victory':
      return 1;
    default:
      return 0;
  }
}

export function pickPeakTensionTrack(a: BgmTrackId, b: BgmTrackId): BgmTrackId {
  return getDramaticTensionRank(b) > getDramaticTensionRank(a) ? b : a;
}

/**
 * Resolves a two-phase dialogue segment using the 5–7 dialogue (6 midpoint) minimum-hold rule:
 * - Splits into `baseTrack -> escalatedTrack` only when BOTH segments have >= 6 dialogues.
 * - Otherwise collapses onto the single track that best fits the segment's peak tension
 *   (while preventing a tiny late cameo from hijacking a long celebration/base scene).
 */
export function resolveSplitTrack(
  baseTrack: BgmTrackId,
  escalatedTrack: BgmTrackId,
  splitIdx: number,
  segmentLength: number,
  localIdx: number,
  options?: { protectLongBaseFromShortCameo?: boolean }
): BgmTrackId {
  if (splitIdx < 0 || segmentLength <= 0) {
    return baseTrack;
  }
  const beforeLen = splitIdx;
  const afterLen = segmentLength - splitIdx;

  if (beforeLen >= MIN_MUSIC_HOLD_DIALOGUES && afterLen >= MIN_MUSIC_HOLD_DIALOGUES) {
    return localIdx >= splitIdx ? escalatedTrack : baseTrack;
  }
  if (
    options?.protectLongBaseFromShortCameo &&
    beforeLen >= MIN_MUSIC_HOLD_DIALOGUES &&
    afterLen < MIN_MUSIC_HOLD_DIALOGUES
  ) {
    return baseTrack;
  }
  return pickPeakTensionTrack(baseTrack, escalatedTrack);
}

/** Finds the first explicit alarm/shock/crisis beat in a Story Prologue (ignoring line 0 timestamp). */
export function findPrologueCrisisIndex(queue: DialogueLine[] | null): number {
  if (!queue || queue.length <= 2) return -1;
  for (let i = 1; i < queue.length; i++) {
    const line = queue[i];
    if (
      line.mood === 'shocked' ||
      line.mood === 'sweating' ||
      line.flash ||
      Boolean(line.shake) ||
      Boolean(line.shout) ||
      line.sfx === 'shock' ||
      line.sfx === 'slam'
    ) {
      return i;
    }
  }
  if (queue.length >= MIN_MUSIC_HOLD_DIALOGUES * 2) {
    return Math.floor(queue.length * 0.55);
  }
  return -1;
}

/**
 * Shared Prologue soundtrack resolver used by both `useAdaptiveBgm` and Data Saver
 * `resolveStartingBgmForCaseLaunch` so short crisis prologues coalesce cleanly onto their
 * peak dramatic cue from line 0.
 */
export function resolvePrologueTrack(queue: DialogueLine[] | null, idx: number): BgmCueId {
  if (!queue || queue.length === 0) {
    return 'lobby';
  }
  const sterlingIdx = queue.findIndex((line, i) => i >= 1 && line.speakerId === 'sterling');
  const crisisIdx = findPrologueCrisisIndex(queue);

  if (sterlingIdx >= 0) {
    const resolved = resolveSplitTrack('lobby', 'sterling', sterlingIdx, queue.length, idx, {
      protectLongBaseFromShortCameo: true,
    });
    return resolved === 'none' ? 'lobby' : resolved;
  }
  if (crisisIdx >= 0) {
    const resolved = resolveSplitTrack('lobby', 'suspense', crisisIdx, queue.length, idx);
    return resolved === 'none' ? 'lobby' : resolved;
  }
  return 'lobby';
}

export function resolveSteadyCrossExamTrack(
  currentHearingIndex: number,
  hearingCount: number
): BgmCueId {
  const safeCount = Math.max(1, hearingCount);
  if (currentHearingIndex >= safeCount - 1) {
    return 'ce_presto';
  }
  const allegroThreshold = Math.max(2, Math.ceil(safeCount * 0.55));
  return currentHearingIndex >= allegroThreshold ? 'ce_allegro' : 'ce_moderato';
}

const decodedImageUrls = new Set<string>();
const inFlightImageLoads = new Map<string, Promise<boolean>>();
const retainedImages = new Map<string, HTMLImageElement>();
let activeCachedCaseId: CaseId | null = null;

export function isImageDecoded(url: string): boolean {
  return decodedImageUrls.has(url);
}

export function markImageDecoded(url: string): void {
  decodedImageUrls.add(url);
}

function appendCacheBust(url: string): string {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}retry=${Date.now()}`;
}

function attemptSingleImageLoad(
  canonicalUrl: string,
  fetchUrl: string,
  timeoutMs: number
): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      if (ok) {
        decodedImageUrls.add(canonicalUrl);
      }
      resolve(ok);
    };

    const timerId = window.setTimeout(() => finish(false), timeoutMs);

    const img = new window.Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';

    const validateAndFinish = () => {
      const validPixels = img.naturalWidth > 0 && img.naturalHeight > 0;
      if (!validPixels) {
        finish(false);
        return;
      }
      retainedImages.set(canonicalUrl, img);
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finish(img.naturalWidth > 0 && img.naturalHeight > 0))
          .catch(() => finish(img.naturalWidth > 0 && img.naturalHeight > 0));
      } else {
        finish(true);
      }
    };

    img.onload = validateAndFinish;
    img.onerror = () => finish(false);
    img.src = fetchUrl;

    if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      validateAndFinish();
    }
  });
}

/**
 * Loads, decodes, and verifies pixel integrity (naturalWidth > 0 && naturalHeight > 0)
 * for a single image. Automatically retries once silently on failure before falling back.
 */
export function verifyImageAsset(
  url: string,
  options: { timeoutMs?: number; retryOnFailure?: boolean } = {}
): Promise<{ ok: boolean; retried: boolean }> {
  const { timeoutMs = 5500, retryOnFailure = true } = options;

  if (!url || typeof window === 'undefined') {
    return Promise.resolve({ ok: true, retried: false });
  }

  const retained = retainedImages.get(url);
  if (
    decodedImageUrls.has(url) &&
    retained &&
    retained.complete &&
    retained.naturalWidth > 0 &&
    retained.naturalHeight > 0
  ) {
    return Promise.resolve({ ok: true, retried: false });
  }

  const existing = inFlightImageLoads.get(url);
  if (existing) {
    return existing.then((ok) => ({ ok, retried: false }));
  }

  let didRetry = false;
  const task = (async (): Promise<boolean> => {
    const firstOk = await attemptSingleImageLoad(url, url, timeoutMs);
    if (firstOk) return true;
    if (!retryOnFailure) return false;
    didRetry = true;
    return attemptSingleImageLoad(url, appendCacheBust(url), timeoutMs);
  })().finally(() => {
    inFlightImageLoads.delete(url);
  });

  inFlightImageLoads.set(url, task);
  return task.then((ok) => ({ ok, retried: didRetry }));
}

/**
 * Loads and decodes a single image into browser memory with silent auto-retry
 * and a safe timeout guard so a single slow or missing asset never stalls the UI.
 */
export function preloadImage(url: string, timeoutMs = 5500): Promise<void> {
  return verifyImageAsset(url, { timeoutMs, retryOnFailure: true }).then(() => undefined);
}

/** Waits for configured web fonts to finish loading, with a safe timeout guard. */
export function waitForFontsReady(timeoutMs = 2400): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document) || !document.fonts?.ready) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timerId);
      resolve();
    };

    const timerId = window.setTimeout(finish, timeoutMs);
    document.fonts.ready.then(finish).catch(finish);
  });
}

/** Exact image bundle required before showing the Title Screen and Case Selection menus. */
export function getBootAssetUrls(): string[] {
  const urls = new Set<string>([
    ASSETS.courtroomBg,
    ASSETS.courthouseCorridorBg,
    ASSETS.titleLogoLayerCrest,
    ASSETS.titleLogoLayerText,
    ASSETS.titleLogoLayerRibbon,
    ASSETS.titleLogoAlexChen,
    ASSETS.iconLogoCrest,
    ASSETS.iconCredibilityBadge,
    ASSETS.iconLabEmblem,
    ASSETS.iconCaseFileEmblem,
    ASSETS.iconVerdictMedal,
    ASSETS.iconGameOverCrest,
  ]);
  return Array.from(urls).filter(Boolean);
}

/**
 * Releases non-boot case image references from memory when switching cases or returning Home
 * so only the active case occupies device image memory (Data Saver Mode).
 */
export function evictCaseImageCache(): void {
  const bootSet = new Set(getBootAssetUrls());
  for (const url of Array.from(retainedImages.keys())) {
    if (!bootSet.has(url)) {
      retainedImages.delete(url);
      decodedImageUrls.delete(url);
    }
  }
  activeCachedCaseId = null;
}

/** Exact image bundle required to play a given case cleanly with zero asset pop-in. */
export function getCaseAssetGroups(caseId: CaseId): {
  scenes: string[];
  cast: string[];
  exhibits: string[];
} {
  const caseDef = getCaseDefinition(caseId);

  const sceneSet = new Set<string>([
    ASSETS.courtroomBg,
    ASSETS.courthouseCorridorBg,
    caseDef.prologueBackdrop,
    caseDef.midDialogueBackdrop,
  ]);
  for (const zone of caseDef.zones) {
    if (zone.backdropImage) sceneSet.add(zone.backdropImage);
  }

  const speakerIds = new Set<SpeakerId>([
    'alex',
    'maya',
    'sterling',
    'judge',
    ...caseDef.profileOrder,
  ]);
  for (const zone of caseDef.zones) {
    speakerIds.add(zone.presentNpcId);
  }
  for (const ce of caseDef.crossExaminations) {
    speakerIds.add(ce.witnessId);
  }

  const castSet = new Set<string>();
  for (const speakerId of speakerIds) {
    const char = CHARACTERS[speakerId];
    if (!char) continue;
    if (char.expressionSheetUrl) castSet.add(char.expressionSheetUrl);
    if (char.portraitUrl) castSet.add(char.portraitUrl);
  }

  const exhibitSet = new Set<string>();
  for (const item of caseDef.evidenceItems) {
    if (item.thumbnailUrl) exhibitSet.add(item.thumbnailUrl);
  }

  return {
    scenes: Array.from(sceneSet).filter(Boolean),
    cast: Array.from(castSet).filter(Boolean),
    exhibits: Array.from(exhibitSet).filter(Boolean),
  };
}

/** Collects portrait / expression sheet URLs for a list of speakers. */
export function getSpeakerImageUrls(speakerIds: (SpeakerId | undefined)[]): string[] {
  const urls = new Set<string>();
  for (const speakerId of speakerIds) {
    if (!speakerId || speakerId === 'narrator') continue;
    const char = CHARACTERS[speakerId];
    if (!char) continue;
    if (char.expressionSheetUrl) urls.add(char.expressionSheetUrl);
    if (char.portraitUrl) urls.add(char.portraitUrl);
  }
  return Array.from(urls);
}

/**
 * Computes the single opening BGM cue required for a case launch or resumed checkpoint
 * so Data Saver Mode downloads ONLY the starting BGM upfront.
 */
export function resolveStartingBgmForCaseLaunch(
  caseDef: CaseDefinition,
  mode: 'new' | 'continue',
  savedProgress?: SavedProgress | null
): BgmCueId {
  if (mode === 'new' || !savedProgress) {
    return resolvePrologueTrack(caseDef.prologueDialogue, 0);
  }
  const screen = savedProgress.screen;
  if (screen === 'STORY_PROLOGUE') {
    const savedIdx = savedProgress.activeDialogue?.index ?? 0;
    return resolvePrologueTrack(caseDef.prologueDialogue, savedIdx);
  }
  if (screen === 'GAME_OVER') {
    return 'suspense';
  }
  if (screen === 'INVESTIGATION') {
    const isReady = caseDef.getReadiness(savedProgress).isReadyForHearing;
    return resolveInvestigationZoneBgm(
      savedProgress.activeZone,
      savedProgress.investigationPhase ?? 1,
      isReady
    );
  }
  if (screen === 'MID_DIALOGUE') {
    return 'lobby';
  }
  if (screen === 'HEARING_LOBBY' || screen === 'HEARING_INTERMISSION') {
    return 'court_opening';
  }
  if (screen === 'CROSS_EXAMINATION') {
    if ((savedProgress.hearingPhase ?? 'testimony_pass') === 'cross_exam') {
      return resolveSteadyCrossExamTrack(
        Math.max(0, savedProgress.currentHearingIndex ?? 0),
        caseDef.crossExaminations.length
      );
    }
    return 'court_opening';
  }
  if (screen === 'EPILOGUE_VERDICT') {
    return savedProgress.showEpilogueSummary ? 'credits' : 'victory';
  }
  return resolvePrologueTrack(caseDef.prologueDialogue, 0);
}

/**
 * Reusable mid-game integrity gate shared by cinematic black-fade curtains:
 * silently verifies destination images and upcoming BGM cue with 1 auto-retry
 * and a strict safety timeout ceiling so transitions never hang.
 */
export async function verifySceneAssets(options: {
  imageUrls?: (string | undefined)[];
  bgmIds?: (BgmTrackId | undefined)[];
  timeoutMs?: number;
}): Promise<void> {
  const { imageUrls = [], bgmIds = [], timeoutMs = 2600 } = options;
  const uniqueImages = Array.from(new Set(imageUrls.filter((u): u is string => Boolean(u))));
  const uniqueBgm = Array.from(
    new Set(bgmIds.filter((id): id is BgmCueId => Boolean(id) && id !== 'none'))
  );

  if (uniqueImages.length === 0 && uniqueBgm.length === 0) {
    return;
  }

  const tasks: Promise<unknown>[] = [
    ...uniqueImages.map((url) => verifyImageAsset(url, { timeoutMs, retryOnFailure: true })),
    ...uniqueBgm.map((id) => audioEngine.verifyBgmTrack(id, timeoutMs)),
  ];

  await Promise.race([
    Promise.all(tasks),
    new Promise<void>((resolve) => {
      if (typeof window === 'undefined') {
        resolve();
        return;
      }
      window.setTimeout(resolve, timeoutMs);
    }),
  ]);
}

const BOOT_AUDIO_CUES: BgmCueId[] = ['main_menu', 'back_to_main_menu'];

export async function preloadBootAssets(
  onProgress: (progress: AssetLoadProgress) => void,
  isCancelled?: () => boolean
): Promise<IntegrityCheckResult> {
  const urls = getBootAssetUrls();
  const alreadyCached = urls.every((url) => decodedImageUrls.has(url));
  const total = urls.length + BOOT_AUDIO_CUES.length + 1; // +1 for web fonts
  let completed = 0;
  let verifiedCount = 0;
  let retriedCount = 0;
  let fallbackCount = 0;

  const emit = (stage: LoadingStage, statusText: string) => {
    if (isCancelled?.()) return;
    const percent = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 100;
    onProgress({ completed, total, percent, stage, statusText });
  };

  emit('preparing', 'Verifying typography and title screen integrity...');

  const fontTask = waitForFontsReady().then(() => {
    completed += 1;
    verifiedCount += 1;
    emit(completed < total ? 'scenes' : 'ready', 'Verifying title artwork and emblems...');
  });

  const imageTasks = urls.map((url) =>
    verifyImageAsset(url, { timeoutMs: 5500, retryOnFailure: true }).then(({ ok, retried }) => {
      completed += 1;
      if (ok) verifiedCount += 1;
      else fallbackCount += 1;
      if (retried) retriedCount += 1;

      const stage: LoadingStage =
        completed >= total
          ? 'ready'
          : completed > total * 0.72
            ? 'verifying'
            : completed > total * 0.35
              ? 'cast'
              : 'scenes';
      const statusText =
        stage === 'ready'
          ? 'Archive verified'
          : stage === 'verifying'
            ? 'Verifying menu audio and asset integrity...'
            : 'Verifying title artwork and emblems...';
      emit(stage, statusText);
    })
  );

  const audioTasks = BOOT_AUDIO_CUES.map((cueId) =>
    audioEngine.verifyBgmTrack(cueId, 4000).then((ok) => {
      completed += 1;
      if (ok) verifiedCount += 1;
      else fallbackCount += 1;
      emit(
        completed >= total ? 'ready' : 'verifying',
        completed >= total ? 'Archive verified' : 'Verifying menu audio and asset integrity...'
      );
    })
  );

  await Promise.all([fontTask, ...imageTasks, ...audioTasks]);

  if (!isCancelled?.()) {
    onProgress({
      completed: total,
      total,
      percent: 100,
      stage: 'ready',
      statusText: 'Archive verified',
    });
  }

  return { alreadyCached, verifiedCount, retriedCount, fallbackCount };
}

export async function preloadCaseAssets(
  caseId: CaseId,
  mode: 'new' | 'continue',
  savedProgress: SavedProgress | null,
  onProgress: (progress: AssetLoadProgress) => void,
  isCancelled?: () => boolean
): Promise<IntegrityCheckResult & { caseDef: CaseDefinition }> {
  // Evict previous case's retained image references when switching cases (Data Saver Mode)
  if (activeCachedCaseId && activeCachedCaseId !== caseId) {
    evictCaseImageCache();
  }

  const bundleAlreadyCached = isCaseLoaded(caseId);
  if (!isCancelled?.()) {
    onProgress({
      completed: 0,
      total: 100,
      percent: bundleAlreadyCached ? 12 : 4,
      stage: 'bundle',
      statusText: bundleAlreadyCached
        ? 'Checking cached case bundle...'
        : 'Downloading selected case package...',
    });
  }

  // Stage 1: Dynamically download ONLY the chosen case's script + 3D exhibit model bundle
  const caseDef = await ensureCaseLoaded(caseId);
  if (isCancelled?.()) {
    return {
      alreadyCached: false,
      verifiedCount: 0,
      retriedCount: 0,
      fallbackCount: 0,
      caseDef,
    };
  }

  const startingBgmId = resolveStartingBgmForCaseLaunch(caseDef, mode, savedProgress);
  const { scenes, cast, exhibits } = getCaseAssetGroups(caseId);
  const allUnique = Array.from(new Set([...scenes, ...cast, ...exhibits]));
  const alreadyCached = bundleAlreadyCached && allUnique.every((url) => decodedImageUrls.has(url));

  // Total includes: 1 (case bundle, already completed) + case images + 1 (starting BGM)
  const total = 1 + allUnique.length + 1;
  let completed = 1;
  let verifiedCount = 1;
  let retriedCount = 0;
  let fallbackCount = 0;

  const sceneSet = new Set(scenes);
  const castSet = new Set(cast);
  let remainingScenes = scenes.length;
  let remainingCast = cast.length;
  let remainingImages = allUnique.length;

  const pickStatus = (): { stage: LoadingStage; statusText: string } => {
    if (completed >= total) {
      return { stage: 'ready', statusText: 'Case integrity verified' };
    }
    if (remainingImages <= 0) {
      return { stage: 'verifying', statusText: 'Verifying opening soundtrack integrity...' };
    }
    if (remainingScenes > 0) {
      return { stage: 'scenes', statusText: 'Downloading & verifying plant zones...' };
    }
    if (remainingCast > 0) {
      return { stage: 'cast', statusText: 'Verifying witness portraits and cast...' };
    }
    return { stage: 'exhibits', statusText: 'Verifying forensic exhibit artwork...' };
  };

  if (!isCancelled?.()) {
    const initial = pickStatus();
    onProgress({
      completed,
      total,
      percent: alreadyCached ? 95 : Math.min(99, Math.round((completed / total) * 100)),
      stage: initial.stage,
      statusText: initial.statusText,
    });
  }

  const imageTasks = allUnique.map((url) =>
    verifyImageAsset(url, { timeoutMs: 5500, retryOnFailure: true }).then(({ ok, retried }) => {
      completed += 1;
      remainingImages = Math.max(0, remainingImages - 1);
      if (ok) verifiedCount += 1;
      else fallbackCount += 1;
      if (retried) retriedCount += 1;
      if (sceneSet.has(url)) remainingScenes = Math.max(0, remainingScenes - 1);
      if (castSet.has(url)) remainingCast = Math.max(0, remainingCast - 1);
      if (isCancelled?.()) return;
      const { stage, statusText } = pickStatus();
      const percent = Math.min(99, Math.round((completed / total) * 100));
      onProgress({ completed, total, percent, stage, statusText });
    })
  );

  // Data Saver Mode: Verify ONLY the single starting BGM cue for this case entry
  const startingAudioTask = audioEngine.verifyBgmTrack(startingBgmId, 4500).then((ok) => {
    completed += 1;
    if (ok) verifiedCount += 1;
    else fallbackCount += 1;
    if (isCancelled?.()) return;
    const { stage, statusText } = pickStatus();
    const percent = Math.min(100, Math.round((completed / total) * 100));
    onProgress({ completed, total, percent, stage, statusText });
  });

  await Promise.all([...imageTasks, startingAudioTask]);

  activeCachedCaseId = caseId;

  if (!isCancelled?.()) {
    onProgress({
      completed: total,
      total,
      percent: 100,
      stage: 'ready',
      statusText: 'Case integrity verified',
    });
  }

  return { alreadyCached, verifiedCount, retriedCount, fallbackCount, caseDef };
}
