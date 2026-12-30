import { useEffect, useRef } from 'react';
import type { PlayBgmOptions } from '../audio/AudioManager';
import { AUDIO_MANIFEST, type BgmCueId } from '../audio/audioManifest';
import type { SceneTransitionState } from '../components/SceneTransitionOverlay';
import type {
  BgmTrackId,
  CaseId,
  DialogueLine,
  DialogueQueueContext,
  FollowUpStep,
  GameScreen,
  HearingSubPhase,
  SpeakerId,
  VerdictStampType,
  ZoneId,
} from '../types/game';
import {
  getDramaticTensionRank,
  MIN_MUSIC_HOLD_DIALOGUES,
  MIN_MUSIC_HOLD_MS,
  resolveInvestigationZoneBgm,
  resolvePrologueTrack,
  resolveSplitTrack,
  resolveSteadyCrossExamTrack,
} from '../utils/assetLoader';
import { audioEngine } from '../utils/audio';

interface UseAdaptiveBgmOptions {
  bootReady: boolean;
  isMenuScreen: boolean;
  screen: GameScreen;
  activeCaseId: CaseId;
  investigationPhase: 1 | 2 | 3;
  isReadyForHearing: boolean;
  activeZone: ZoneId;
  forensicOpen: boolean;
  verdictStamp: VerdictStampType;
  dialogueCtx: DialogueQueueContext | null;
  dialogueQueue: DialogueLine[] | null;
  dialogueIdx: number;
  showEpilogueSummary: boolean;
  activeFollowUpStep: FollowUpStep | null;
  hasNextFollowUpStep: boolean;
  isFinalShowdownContext: boolean;
  pendingFollowUp: boolean;
  currentHearingIndex: number;
  hearingPhase: HearingSubPhase;
  hearingCount: number;
  transitionPhase: SceneTransitionState['phase'];
}

type BgmModeBucket =
  | 'menu'
  | 'verdict'
  | 'gameover'
  | 'epilogue'
  | 'prologue'
  | 'lab'
  | 'investigation'
  | 'courtroom';

const EMOTIONAL_BACKSTORY_SPEAKERS: ReadonlySet<SpeakerId> = new Set<SpeakerId>([
  'alvarez',
  'takahashi',
  'lindholm',
  'brooks',
]);

function sharesSyncGroup(a: BgmTrackId, b: BgmTrackId): boolean {
  if (a === 'none' || b === 'none') return false;
  const groupA = AUDIO_MANIFEST.bgm[a]?.syncGroup;
  const groupB = AUDIO_MANIFEST.bgm[b]?.syncGroup;
  return Boolean(groupA && groupB && groupA === groupB);
}

function getClimaxRank(track: BgmTrackId): number {
  switch (track) {
    case 'suspense':
      return 1;
    case 'objection':
      return 2;
    case 'pursuit':
      return 3;
    case 'pursuit_var':
      return 4;
    case 'truth':
      return 5;
    default:
      return 0;
  }
}

function findFirstSpeakerIndex(
  queue: DialogueLine[] | null,
  speakerId: SpeakerId,
  options?: { minStartIdx?: number; endExclusiveIdx?: number }
): number {
  if (!queue || queue.length === 0) return -1;
  const start = options?.minStartIdx ?? 0;
  const limit =
    options?.endExclusiveIdx !== undefined
      ? Math.min(queue.length, options.endExclusiveIdx)
      : queue.length;
  for (let i = start; i < limit; i++) {
    if (queue[i].speakerId === speakerId) {
      return i;
    }
  }
  return -1;
}

function findFirstDramaShoutIndex(
  queue: DialogueLine[] | null,
  endExclusiveIdx?: number
): number {
  if (!queue || queue.length === 0) return -1;
  const limit =
    endExclusiveIdx !== undefined ? Math.min(queue.length, endExclusiveIdx) : queue.length;
  for (let i = 0; i < limit; i++) {
    const shout = queue[i].shout;
    if (shout === 'OBJECTION' || shout === 'TAKE_THAT' || shout === 'HOLD_IT') {
      return i;
    }
  }
  return -1;
}

function findFirstBreakdownOrTauntIndex(
  queue: DialogueLine[] | null,
  tauntLineId?: string,
  endExclusiveIdx?: number
): number {
  if (!queue || queue.length === 0) return -1;
  const limit =
    endExclusiveIdx !== undefined ? Math.min(queue.length, endExclusiveIdx) : queue.length;
  for (let i = 0; i < limit; i++) {
    const line = queue[i];
    if (line.mood === 'breakdown' || (tauntLineId && line.id === tauntLineId)) {
      return i;
    }
  }
  return -1;
}

function findFirstEmotionalConfessionIndexInRange(
  queue: DialogueLine[] | null,
  endExclusiveIdx?: number
): number {
  if (!queue || queue.length === 0) return -1;
  const limit =
    endExclusiveIdx !== undefined ? Math.min(queue.length, endExclusiveIdx) : queue.length;
  for (let i = 0; i < limit; i++) {
    const line = queue[i];
    if (
      EMOTIONAL_BACKSTORY_SPEAKERS.has(line.speakerId) &&
      (line.mood === 'sweating' || line.mood === 'breakdown')
    ) {
      return i;
    }
  }
  return -1;
}

/**
 * Resolves a continuous Courtroom or Corridor segment between black fades:
 * - Holds `baseTrack` steadily until the next black fade (ignoring routine entrances like Sterling).
 * - Shifts mid-scene ONLY if a genuine drama shout (`OBJECTION!`, `TAKE THAT!`, `HOLD IT!`),
 *   culprit breakdown, or major emotional confession occurs with STRICTLY higher tension,
 *   while honoring the 6-dialogue (5–7 range) coalescing standard.
 */
function resolveBetweenBlackFadesTrack(
  baseTrack: BgmTrackId,
  queue: DialogueLine[] | null,
  idx: number,
  options?: {
    endExclusiveIdx?: number;
    climaxTrack?: BgmTrackId;
  }
): { track: BgmTrackId; isDramaEscalation: boolean } {
  const segmentLength =
    options?.endExclusiveIdx !== undefined
      ? Math.min(queue?.length ?? 0, options.endExclusiveIdx)
      : queue?.length ?? 0;
  if (!queue || segmentLength <= 0) {
    return { track: baseTrack, isDramaEscalation: false };
  }

  const shoutIdx = findFirstDramaShoutIndex(queue, segmentLength);
  const breakdownIdx = findFirstBreakdownOrTauntIndex(queue, undefined, segmentLength);
  const climaxIdx =
    shoutIdx >= 0 && breakdownIdx >= 0
      ? Math.min(shoutIdx, breakdownIdx)
      : shoutIdx >= 0
        ? shoutIdx
        : breakdownIdx;

  const climaxCandidate: BgmTrackId = options?.climaxTrack ?? 'suspense';
  if (
    climaxIdx >= 0 &&
    getDramaticTensionRank(climaxCandidate) > getDramaticTensionRank(baseTrack)
  ) {
    const resolved = resolveSplitTrack(baseTrack, climaxCandidate, climaxIdx, segmentLength, idx);
    return { track: resolved, isDramaEscalation: resolved !== baseTrack };
  }

  const confessionIdx = findFirstEmotionalConfessionIndexInRange(queue, segmentLength);
  if (
    confessionIdx >= 0 &&
    getDramaticTensionRank('reminiscence') > getDramaticTensionRank(baseTrack)
  ) {
    const resolved = resolveSplitTrack(
      baseTrack,
      'reminiscence',
      confessionIdx,
      segmentLength,
      idx
    );
    return { track: resolved, isDramaEscalation: resolved !== baseTrack };
  }

  return { track: baseTrack, isDramaEscalation: false };
}

function getModeBucket(params: {
  bootReady: boolean;
  isMenuScreen: boolean;
  verdictStamp: VerdictStampType;
  dialogueCtx: DialogueQueueContext | null;
  screen: GameScreen;
  forensicOpen: boolean;
}): BgmModeBucket {
  if (!params.bootReady || params.isMenuScreen) return 'menu';
  if (Boolean(params.verdictStamp) || params.dialogueCtx?.kind === 'verdict_ruling') return 'verdict';
  if (params.screen === 'GAME_OVER') return 'gameover';
  if (params.screen === 'EPILOGUE_VERDICT') return 'epilogue';
  if (params.screen === 'STORY_PROLOGUE') return 'prologue';
  if (params.screen === 'INVESTIGATION') return params.forensicOpen ? 'lab' : 'investigation';
  return 'courtroom';
}

/**
 * Anti-whiplash, black-fade-anchored adaptive soundtrack director.
 *
 * Core phasing standard:
 * - In Courtroom and Courthouse Corridor / Pre-Hearing Lobby conditions, keep the last playing
 *   BGM running uninterrupted until the next cinematic black fade or a genuine dramatic turn
 *   (winning `OBJECTION!` / `TAKE THAT!`, major `HOLD IT!` / Press-All turn, culprit climax,
 *   or major emotional confession).
 * - Minimum reading hold of 6 dialogues (5–7 range) or 60 seconds (1 minute) both inside
 *   dialogue scenes (Layer 1 lookahead coalescing) and across quick same-mode switches
 *   (Layer 2 elapsed-time & dialogue-count guard), always picking the single track that best
 *   fits the scene's peak dramatic tension whenever a segment is too short.
 * - Reserves peak cues (`ce_presto`, `pursuit`, `pursuit_var`, `truth`) strictly for the
 *   final hearing and major culprit showdowns.
 */
export function useAdaptiveBgm({
  bootReady,
  isMenuScreen,
  screen,
  activeCaseId,
  investigationPhase,
  isReadyForHearing,
  activeZone,
  forensicOpen,
  verdictStamp,
  dialogueCtx,
  dialogueQueue,
  dialogueIdx,
  showEpilogueSummary,
  activeFollowUpStep,
  hasNextFollowUpStep,
  isFinalShowdownContext,
  pendingFollowUp,
  currentHearingIndex,
  hearingPhase,
  hearingCount,
  transitionPhase,
}: UseAdaptiveBgmOptions) {
  const prevTrackRef = useRef<BgmTrackId>('none');
  const lastAudibleCourtroomTrackRef = useRef<BgmTrackId | null>(null);
  const prevScreenRef = useRef<GameScreen>(screen);
  const prevModeBucketRef = useRef<BgmModeBucket>('menu');
  const prevHearingKeyRef = useRef<string>(`${activeCaseId}:${currentHearingIndex}`);
  const trackStartedAtMsRef = useRef<number>(Date.now());
  const dialoguesOnTrackRef = useRef<number>(0);
  const lastCountedLineKeyRef = useRef<string | null>(null);
  const hearingClimaxLatchRef = useRef<{ key: string; track: BgmTrackId } | null>(null);

  // Preload only main_menu + back_to_main_menu on initial boot
  useEffect(() => {
    audioEngine.preloadBgm(['main_menu', 'back_to_main_menu']);
  }, []);

  // Lazily preload jingles-pack once the player enters Cross-Examination,
  // and cleanly stop lingering verdict/defeat stingers when returning to menus or retrying.
  useEffect(() => {
    const prevScreen = prevScreenRef.current;
    prevScreenRef.current = screen;

    if (screen === 'CROSS_EXAMINATION') {
      audioEngine.preloadStingers();
    }
    if (isMenuScreen || (prevScreen === 'GAME_OVER' && screen !== 'GAME_OVER')) {
      audioEngine.stopStinger(0.08);
    }
  }, [isMenuScreen, screen]);

  useEffect(() => {
    const hearingKey = `${activeCaseId}:${currentHearingIndex}`;
    prevHearingKeyRef.current = hearingKey;

    if (screen !== 'CROSS_EXAMINATION' || hearingClimaxLatchRef.current?.key !== hearingKey) {
      hearingClimaxLatchRef.current = null;
    }

    // Track distinct dialogue lines read on the currently playing track
    const activeLine =
      dialogueQueue && dialogueIdx >= 0 && dialogueIdx < dialogueQueue.length
        ? dialogueQueue[dialogueIdx]
        : null;
    const currentLineKey = activeLine
      ? `${screen}:${dialogueCtx?.kind ?? 'none'}:${dialogueIdx}:${activeLine.id}`
      : null;

    if (currentLineKey && currentLineKey !== lastCountedLineKeyRef.current) {
      lastCountedLineKeyRef.current = currentLineKey;
      if (prevTrackRef.current !== 'none') {
        dialoguesOnTrackRef.current += 1;
      }
    } else if (!currentLineKey) {
      lastCountedLineKeyRef.current = null;
    }

    const modeBucket = getModeBucket({
      bootReady,
      isMenuScreen,
      verdictStamp,
      dialogueCtx,
      screen,
      forensicOpen,
    });
    const modeBucketChanged = modeBucket !== prevModeBucketRef.current;
    const isBlackFadeBoundary = transitionPhase === 'holding';

    // Any cinematic black fade or major gameplay mode change cleanly releases the
    // courtroom/corridor continuity latch so the destination scene's base track can enter.
    if (modeBucketChanged || isBlackFadeBoundary) {
      hearingClimaxLatchRef.current = null;
      lastAudibleCourtroomTrackRef.current = null;
    }

    let desiredTrack: BgmTrackId = 'none';
    let hardCut = false;
    let bypassMinimumHold = modeBucketChanged || isBlackFadeBoundary;

    // 1. Menus & Boot
    if (!bootReady || screen === 'MENU_PRESS_ANY_KEY') {
      desiredTrack = 'main_menu';
      bypassMinimumHold = true;
    } else if (isMenuScreen) {
      desiredTrack = 'back_to_main_menu';
      bypassMinimumHold = true;
    }
    // 2. Verdict Stamp & Final Ruling Silence (dramatic hard cut)
    else if (Boolean(verdictStamp) || dialogueCtx?.kind === 'verdict_ruling') {
      hearingClimaxLatchRef.current = null;
      lastAudibleCourtroomTrackRef.current = null;
      desiredTrack = 'none';
      hardCut = true;
      bypassMinimumHold = true;
    }
    // 3. Game Over / Dismissal Retry Screen
    else if (screen === 'GAME_OVER') {
      desiredTrack = 'suspense';
      bypassMinimumHold = true;
    }
    // 4. Epilogue & Verdict Summary / Credits
    else if (screen === 'EPILOGUE_VERDICT') {
      bypassMinimumHold = true;
      if (showEpilogueSummary) {
        desiredTrack = 'credits';
      } else if (dialogueCtx?.kind === 'epilogue') {
        const corridorCurtainIdx = dialogueQueue
          ? dialogueQueue.findIndex((line) => line.id === 'epi-9')
          : -1;
        if (corridorCurtainIdx > 0) {
          // Case 01 separates Hearing Room and Courthouse Corridor with an explicit black fade
          desiredTrack = dialogueIdx >= corridorCurtainIdx ? 'sterling' : 'victory';
        } else {
          const sterlingIdx = findFirstSpeakerIndex(dialogueQueue, 'sterling');
          desiredTrack = resolveSplitTrack(
            'victory',
            'sterling',
            sterlingIdx,
            dialogueQueue?.length ?? 0,
            dialogueIdx,
            { protectLongBaseFromShortCameo: true }
          );
        }
      } else {
        desiredTrack = 'none';
      }
    }
    // 5. Story Prologue (Layer 1: 6-line coalescing onto peak crisis/Sterling track if short)
    else if (screen === 'STORY_PROLOGUE') {
      desiredTrack = resolvePrologueTrack(dialogueQueue, dialogueIdx);
    }
    // 6. Investigation Screen (calm Open across Phase 1–2; escalate on Phase 3 / Readiness)
    else if (screen === 'INVESTIGATION') {
      if (forensicOpen) {
        desiredTrack = 'deduction';
      } else {
        desiredTrack = resolveInvestigationZoneBgm(
          activeZone,
          investigationPhase,
          isReadyForHearing || dialogueCtx?.kind === 'ready_for_hearing'
        );
      }
    }
    // 7. Courthouse Corridor (MID_DIALOGUE): Hold Lobby until next black fade unless a major confession or climax hits
    else if (screen === 'MID_DIALOGUE') {
      const baseTrack = lastAudibleCourtroomTrackRef.current ?? 'lobby';
      const resolved = resolveBetweenBlackFadesTrack(baseTrack, dialogueQueue, dialogueIdx);
      desiredTrack = resolved.track;
      if (resolved.isDramaEscalation) {
        bypassMinimumHold = true;
      }
    }
    // 8. Pre-Hearing Lobby & Hearing Room Opening: Hold Lobby/Court Opening steadily until next black fade
    else if (screen === 'HEARING_LOBBY') {
      const lobbyChamberIdx = dialogueQueue
        ? dialogueQueue.findIndex((line) => line.id === 'lob-1')
        : -1;
      const inPreHearingLobby = lobbyChamberIdx > 0 && dialogueIdx < lobbyChamberIdx;
      const naturalBase: BgmTrackId = inPreHearingLobby ? 'lobby' : 'court_opening';
      const baseTrack = lastAudibleCourtroomTrackRef.current ?? naturalBase;
      const resolved = resolveBetweenBlackFadesTrack(baseTrack, dialogueQueue, dialogueIdx, {
        endExclusiveIdx: inPreHearingLobby ? lobbyChamberIdx : undefined,
      });
      desiredTrack = resolved.track;
      if (resolved.isDramaEscalation) {
        bypassMinimumHold = true;
      }
    }
    // 9. Hearing Intermission (Instant cut after breakthrough — NO black fade):
    // Keep playing the last active courtroom BGM all the way until the next black fade
    // (only escalating if a higher-tension climax or major confession hits).
    else if (screen === 'HEARING_INTERMISSION') {
      const carriedTrack = lastAudibleCourtroomTrackRef.current ?? 'court_opening';
      const resolved = resolveBetweenBlackFadesTrack(carriedTrack, dialogueQueue, dialogueIdx);
      desiredTrack = resolved.track;
      if (resolved.isDramaEscalation) {
        bypassMinimumHold = true;
      }
    }
    // 10. Cross-Examination & Courtroom Climax
    else if (screen === 'CROSS_EXAMINATION') {
      const isFinalHearing = currentHearingIndex >= Math.max(0, hearingCount - 1);
      const isPenultimateHearing = hearingCount >= 6 && currentHearingIndex === hearingCount - 2;
      const isMajorClimax = isFinalHearing || isFinalShowdownContext;
      const steadyCeTrack = resolveSteadyCrossExamTrack(currentHearingIndex, hearingCount);

      const promptTrack: BgmTrackId = isMajorClimax
        ? isFinalShowdownContext
          ? 'pursuit_var'
          : 'pursuit'
        : 'suspense';

      const applyClimaxLatch = (candidate: BgmTrackId): BgmTrackId => {
        const latched = hearingClimaxLatchRef.current;
        if (latched && latched.key === hearingKey) {
          if (getClimaxRank(candidate) <= getClimaxRank(latched.track)) {
            return latched.track;
          }
        }
        hearingClimaxLatchRef.current = { key: hearingKey, track: candidate };
        return candidate;
      };

      const queueLen = dialogueQueue?.length ?? 0;

      if (dialogueCtx?.kind === 'dismissal_verdict') {
        // Zero-credibility Game Over dismissal: hard cut to tense suspense
        hearingClimaxLatchRef.current = null;
        lastAudibleCourtroomTrackRef.current = null;
        desiredTrack = 'suspense';
        hardCut = true;
        bypassMinimumHold = true;
      } else if (dialogueCtx?.kind === 'hearing1_dismissal') {
        // Session recess after breakthrough (NO black fade): keep playing the last active
        // courtroom BGM steadily until the black fade into Courthouse Corridor.
        const carriedTrack = lastAudibleCourtroomTrackRef.current ?? 'court_opening';
        const resolved = resolveBetweenBlackFadesTrack(carriedTrack, dialogueQueue, dialogueIdx);
        desiredTrack = resolved.track;
        if (resolved.isDramaEscalation) {
          bypassMinimumHold = true;
        }
      } else if (hearingPhase === 'intro' || hearingPhase === 'testimony_pass') {
        // Witness testimony intro / pass / bench chat: starts cleanly on court_opening after
        // beginCrossExamination's black fade and holds steadily until the cross-exam black fade.
        const baseTrack = lastAudibleCourtroomTrackRef.current ?? 'court_opening';
        const resolved = resolveBetweenBlackFadesTrack(baseTrack, dialogueQueue, dialogueIdx);
        desiredTrack = resolved.track;
        if (resolved.isDramaEscalation) {
          bypassMinimumHold = true;
        }
      } else if (dialogueCtx?.kind === 'motive_success') {
        // Continuous climax scoring: smooth crossfade straight into Truth on line 0 (no silence)
        bypassMinimumHold = true;
        desiredTrack = applyClimaxLatch('truth');
      } else if (
        dialogueCtx?.kind === 'followup_success' ||
        dialogueCtx?.kind === 'objection_success'
      ) {
        // Continuous OBJECTION! / TAKE THAT! breakthrough: no post-shout silence.
        // Smoothly crossfade straight into the scene's peak track on line 0, using 6-dialogue
        // lookahead coalescing whenever a final-showdown culprit breakdown escalates to Truth.
        bypassMinimumHold = true;
        const breakdownIdx = findFirstBreakdownOrTauntIndex(
          dialogueQueue,
          dialogueCtx.kind === 'followup_success' ? activeFollowUpStep?.tauntLineId : undefined
        );
        const hasBreakdown = breakdownIdx >= 0;

        if (hasNextFollowUpStep) {
          desiredTrack = applyClimaxLatch(promptTrack);
        } else {
          const preBreakdownPeak: BgmTrackId = isMajorClimax
            ? isFinalShowdownContext
              ? 'pursuit_var'
              : 'pursuit'
            : 'objection';

          if (isMajorClimax && hasBreakdown) {
            const breakdownResolved = resolveSplitTrack(
              preBreakdownPeak,
              'truth',
              breakdownIdx,
              queueLen,
              dialogueIdx
            );
            desiredTrack = applyClimaxLatch(breakdownResolved);
          } else {
            desiredTrack = isMajorClimax ? applyClimaxLatch(preBreakdownPeak) : preBreakdownPeak;
          }
        }
      } else if (pendingFollowUp) {
        // Hold the exact prompt track steadily while the Case File / Forensic Lab window is open
        desiredTrack = applyClimaxLatch(promptTrack);
        bypassMinimumHold = true;
      } else if (dialogueCtx?.kind === 'press_all_advance') {
        // Major HOLD IT! / Press-All turn: hold the last playing BGM up to the surprise shout
        // and crossfade smoothly into the peak turn track (zero post-shout silence) under the
        // 6-dialogue coalescing rule.
        const carriedTrack = lastAudibleCourtroomTrackRef.current ?? steadyCeTrack;
        const shoutIdx = findFirstDramaShoutIndex(dialogueQueue);
        const breakdownIdx = findFirstBreakdownOrTauntIndex(dialogueQueue);
        const postShoutPeak: BgmTrackId =
          isFinalHearing && breakdownIdx >= 0
            ? 'truth'
            : isFinalHearing || isPenultimateHearing
              ? 'pursuit'
              : 'objection';

        if (shoutIdx >= 0) {
          bypassMinimumHold = true;
          const resolved = resolveSplitTrack(
            carriedTrack,
            postShoutPeak,
            shoutIdx,
            queueLen,
            dialogueIdx
          );
          desiredTrack = resolved === carriedTrack ? carriedTrack : applyClimaxLatch(resolved);
        } else {
          const resolved = resolveBetweenBlackFadesTrack(carriedTrack, dialogueQueue, dialogueIdx, {
            climaxTrack: isFinalHearing && breakdownIdx >= 0 ? 'truth' : postShoutPeak,
          });
          desiredTrack = resolved.track;
          if (resolved.isDramaEscalation) {
            bypassMinimumHold = true;
          }
        }
      } else if (hearingClimaxLatchRef.current?.key === hearingKey) {
        desiredTrack = hearingClimaxLatchRef.current.track;
      } else {
        // Routine Cross-Examination statements, routine HOLD IT! presses, and wrong-presentation
        // penalties NEVER disturb the active courtroom BGM until a shout/climax or black fade.
        desiredTrack = lastAudibleCourtroomTrackRef.current ?? steadyCeTrack;
      }
    }

    prevModeBucketRef.current = modeBucket;
    const prevTrack = prevTrackRef.current;

    if (desiredTrack === prevTrack) {
      if (modeBucket === 'courtroom' && desiredTrack !== 'none') {
        lastAudibleCourtroomTrackRef.current = desiredTrack;
      }
      return;
    }

    // Courtroom & Corridor black-fade persistence: never de-escalate between black fades
    if (
      modeBucket === 'courtroom' &&
      !bypassMinimumHold &&
      prevTrack !== 'none' &&
      desiredTrack !== 'none' &&
      getDramaticTensionRank(desiredTrack) < getDramaticTensionRank(prevTrack)
    ) {
      return;
    }

    // Layer 2: Cross-scene anti-whiplash minimum hold (< 6 dialogues read AND < 60s elapsed)
    // Inside the same gameplay mode, hold the higher dramatic-tension track instead of dipping
    // prematurely during quick non-fade switches (e.g., rapid Investigation room hops).
    if (!bypassMinimumHold && prevTrack !== 'none' && desiredTrack !== 'none') {
      const elapsedMs = Date.now() - trackStartedAtMsRef.current;
      const underHoldWindow =
        dialoguesOnTrackRef.current < MIN_MUSIC_HOLD_DIALOGUES && elapsedMs < MIN_MUSIC_HOLD_MS;
      if (
        underHoldWindow &&
        getDramaticTensionRank(desiredTrack) <= getDramaticTensionRank(prevTrack)
      ) {
        return;
      }
    }

    // Hard-cut strictly on final Verdict silence and zero-credibility defeat;
    // all shout breakthroughs and routine track transitions use smooth crossfades.
    const shouldHardCut = hardCut || desiredTrack === 'none';
    const shouldSyncPosition = !shouldHardCut && sharesSyncGroup(prevTrack, desiredTrack);

    const opts: PlayBgmOptions = {
      hardCut: shouldHardCut,
      syncPosition: shouldSyncPosition,
      fadeMs: shouldSyncPosition ? 520 : 720,
    };

    prevTrackRef.current = desiredTrack;
    if (modeBucket === 'courtroom' && desiredTrack !== 'none') {
      lastAudibleCourtroomTrackRef.current = desiredTrack;
    }
    trackStartedAtMsRef.current = Date.now();
    dialoguesOnTrackRef.current = currentLineKey ? 1 : 0;
    audioEngine.setTrack(desiredTrack, opts);

    // Proactively preload the most likely immediate next cue when entering key screens
    const preloadHints: BgmCueId[] = [];
    if (desiredTrack === 'lobby' && screen === 'STORY_PROLOGUE') {
      preloadHints.push('suspense', 'investigation_open');
    } else if (desiredTrack === 'investigation_open' && investigationPhase === 1) {
      preloadHints.push('deduction', 'lobby');
    } else if (desiredTrack === 'court_opening') {
      preloadHints.push(resolveSteadyCrossExamTrack(currentHearingIndex, hearingCount));
    } else if (desiredTrack === 'ce_moderato' || desiredTrack === 'ce_allegro') {
      preloadHints.push('suspense', 'objection');
    } else if (desiredTrack === 'ce_presto') {
      preloadHints.push('pursuit', 'pursuit_var');
    } else if (desiredTrack === 'pursuit') {
      preloadHints.push('pursuit_var', 'truth');
    }
    if (preloadHints.length > 0) {
      audioEngine.preloadBgm(preloadHints);
    }
  }, [
    activeCaseId,
    activeFollowUpStep?.tauntLineId,
    activeZone,
    bootReady,
    currentHearingIndex,
    dialogueCtx,
    dialogueIdx,
    dialogueQueue,
    forensicOpen,
    hasNextFollowUpStep,
    hearingCount,
    hearingPhase,
    investigationPhase,
    isFinalShowdownContext,
    isMenuScreen,
    isReadyForHearing,
    pendingFollowUp,
    screen,
    showEpilogueSummary,
    transitionPhase,
    verdictStamp,
  ]);

  // Smoothly fade BGM down into black during fading_in/holding, then swell the new track in as fading_out reveals the scene
  useEffect(() => {
    audioEngine.setTransitionPaused(
      transitionPhase === 'fading_in' || transitionPhase === 'holding'
    );
    return () => {
      audioEngine.setTransitionPaused(false);
    };
  }, [transitionPhase]);
}
