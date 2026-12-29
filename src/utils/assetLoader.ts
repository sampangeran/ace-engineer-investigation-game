import { ASSETS } from '../data/assets';
import { CHARACTERS } from '../data/cast';
import { getCaseDefinition } from '../data/caseRegistry';
import type { CaseId, SpeakerId } from '../types/game';

export type LoadingStage = 'preparing' | 'scenes' | 'cast' | 'exhibits' | 'ready';

export interface AssetLoadProgress {
  completed: number;
  total: number;
  percent: number;
  stage: LoadingStage;
  statusText: string;
}

const decodedImageUrls = new Set<string>();
const inFlightImageLoads = new Map<string, Promise<void>>();
const retainedImages = new Map<string, HTMLImageElement>();

export function isImageDecoded(url: string): boolean {
  return decodedImageUrls.has(url);
}

export function markImageDecoded(url: string): void {
  decodedImageUrls.add(url);
}

/**
 * Loads and decodes a single image into browser memory with a safe timeout guard
 * so a single slow or missing asset can never stall the loading screen.
 */
export function preloadImage(url: string, timeoutMs = 6500): Promise<void> {
  if (!url || typeof window === 'undefined' || decodedImageUrls.has(url)) {
    return Promise.resolve();
  }

  const existing = inFlightImageLoads.get(url);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    let settled = false;
    const finish = (markReady: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      if (markReady) {
        decodedImageUrls.add(url);
      }
      inFlightImageLoads.delete(url);
      resolve();
    };

    const timerId = window.setTimeout(() => finish(false), timeoutMs);

    const img = new window.Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';

    img.onload = () => {
      retainedImages.set(url, img);
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finish(true))
          .catch(() => finish(img.naturalWidth > 0));
      } else {
        finish(true);
      }
    };

    img.onerror = () => {
      finish(false);
    };

    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
      retainedImages.set(url, img);
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finish(true))
          .catch(() => finish(true));
      } else {
        finish(true);
      }
    }
  });

  inFlightImageLoads.set(url, promise);
  return promise;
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

/** Exact image bundle required before showing the Title Screen and Campaign menus. */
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

export async function preloadBootAssets(
  onProgress: (progress: AssetLoadProgress) => void,
  isCancelled?: () => boolean
): Promise<{ alreadyCached: boolean }> {
  const urls = getBootAssetUrls();
  const alreadyCached = urls.every((url) => decodedImageUrls.has(url));
  const total = urls.length + 1; // +1 for web fonts
  let completed = 0;

  const emit = (stage: LoadingStage, statusText: string) => {
    if (isCancelled?.()) return;
    const percent = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 100;
    onProgress({ completed, total, percent, stage, statusText });
  };

  emit('preparing', 'Preparing typography and courtroom stage...');

  const fontTask = waitForFontsReady().then(() => {
    completed += 1;
    emit(completed < total ? 'scenes' : 'ready', 'Loading title artwork and emblems...');
  });

  const imageTasks = urls.map((url) =>
    preloadImage(url).then(() => {
      completed += 1;
      const stage: LoadingStage =
        completed >= total
          ? 'ready'
          : completed > total * 0.65
            ? 'exhibits'
            : completed > total * 0.3
              ? 'cast'
              : 'scenes';
      const statusText =
        stage === 'ready'
          ? 'Ready'
          : stage === 'exhibits'
            ? 'Finalizing case archive...'
            : 'Loading title artwork and emblems...';
      emit(stage, statusText);
    })
  );

  await Promise.all([fontTask, ...imageTasks]);

  if (!isCancelled?.()) {
    onProgress({
      completed: total,
      total,
      percent: 100,
      stage: 'ready',
      statusText: 'Ready',
    });
  }

  return { alreadyCached };
}

export async function preloadCaseAssets(
  caseId: CaseId,
  onProgress: (progress: AssetLoadProgress) => void,
  isCancelled?: () => boolean
): Promise<{ alreadyCached: boolean }> {
  const { scenes, cast, exhibits } = getCaseAssetGroups(caseId);
  const allUnique = Array.from(new Set([...scenes, ...cast, ...exhibits]));
  const alreadyCached = allUnique.every((url) => decodedImageUrls.has(url));
  const total = allUnique.length;
  let completed = 0;

  const sceneSet = new Set(scenes);
  const castSet = new Set(cast);
  let remainingScenes = scenes.length;
  let remainingCast = cast.length;

  const pickStatus = (): { stage: LoadingStage; statusText: string } => {
    if (completed >= total) {
      return { stage: 'ready', statusText: 'Case file ready' };
    }
    if (remainingScenes > 0) {
      return { stage: 'scenes', statusText: 'Loading plant zones and courtroom...' };
    }
    if (remainingCast > 0) {
      return { stage: 'cast', statusText: 'Preparing witness profiles and cast...' };
    }
    return { stage: 'exhibits', statusText: 'Cataloging forensic exhibits...' };
  };

  if (!isCancelled?.()) {
    const initial = pickStatus();
    onProgress({
      completed: 0,
      total,
      percent: alreadyCached ? 100 : 0,
      stage: initial.stage,
      statusText: initial.statusText,
    });
  }

  if (total === 0) {
    if (!isCancelled?.()) {
      onProgress({
        completed: 1,
        total: 1,
        percent: 100,
        stage: 'ready',
        statusText: 'Case file ready',
      });
    }
    return { alreadyCached: true };
  }

  await Promise.all(
    allUnique.map((url) =>
      preloadImage(url).then(() => {
        completed += 1;
        if (sceneSet.has(url)) remainingScenes = Math.max(0, remainingScenes - 1);
        if (castSet.has(url)) remainingCast = Math.max(0, remainingCast - 1);
        if (isCancelled?.()) return;
        const { stage, statusText } = pickStatus();
        const percent = Math.min(100, Math.round((completed / total) * 100));
        onProgress({ completed, total, percent, stage, statusText });
      })
    )
  );

  if (!isCancelled?.()) {
    onProgress({
      completed: total,
      total,
      percent: 100,
      stage: 'ready',
      statusText: 'Case file ready',
    });
  }

  return { alreadyCached };
}
