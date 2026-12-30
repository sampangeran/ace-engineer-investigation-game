import { useCallback, useEffect, useRef, useState } from 'react';
import type { SceneTransitionState } from '../components/SceneTransitionOverlay';
import type {
  CharacterMood,
  DialogueLine,
  ShoutType,
  SpeakerId,
  VerdictStampType,
} from '../types/game';
import { waitForRenderedDomImages } from '../utils/assetLoader';
import { audioEngine } from '../utils/audio';

export interface DramaFxOptions {
  shout?: ShoutType;
  shake?: 'light' | 'heavy';
  flash?: boolean;
  speedLines?: boolean;
  cutInSpeaker?: SpeakerId;
  spotlightTitle?: string;
  sfx?: DialogueLine['sfx'];
  speakerId?: SpeakerId;
  mood?: CharacterMood;
}

export interface PenaltyFxState {
  lostIndex: number;
  pulseId: number;
}

interface UseCourtroomFxOptions {
  onBeforeSceneTransition?: () => void;
}

export function useCourtroomFx({ onBeforeSceneTransition }: UseCourtroomFxOptions = {}) {
  const [activeShout, setActiveShout] = useState<ShoutType | null>(null);
  const [shoutNonce, setShoutNonce] = useState(0);
  const [flashActive, setFlashActive] = useState(false);
  const [speedLinesActive, setSpeedLinesActive] = useState(false);
  const [cutInSpeaker, setCutInSpeaker] = useState<SpeakerId | null>(null);
  const [shakeClass, setShakeClass] = useState<'none' | 'light' | 'heavy'>('none');
  const [spotlightEvidenceTitle, setSpotlightEvidenceTitle] = useState<string | null>(null);
  const [verdictStamp, setVerdictStamp] = useState<VerdictStampType>(null);
  const [confettiActive, setConfettiActive] = useState(false);
  const [penaltyFx, setPenaltyFx] = useState<PenaltyFxState | null>(null);
  const [sceneTransition, setSceneTransition] = useState<SceneTransitionState>({
    phase: 'hidden',
    tag: '',
    title: '',
  });

  const fxTimersRef = useRef<number[]>([]);
  const transitionTimersRef = useRef<number[]>([]);
  const transitionSessionRef = useRef(0);
  const onBeforeSceneTransitionRef = useRef(onBeforeSceneTransition);
  onBeforeSceneTransitionRef.current = onBeforeSceneTransition;

  const scheduleFx = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    fxTimersRef.current.push(id);
  }, []);

  const clearTransitionTimers = useCallback(() => {
    transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    transitionTimersRef.current = [];
  }, []);

  const runSceneTransition = useCallback(
    (opts: {
      tag: string;
      title: string;
      holdMs?: number;
      onSwap: () => void;
      onReveal?: () => void;
      verifyAssets?: () => Promise<void>;
    }) => {
      clearTransitionTimers();
      const sessionId = ++transitionSessionRef.current;
      onBeforeSceneTransitionRef.current?.();
      const fadeInMs = 550;
      const holdMs = opts.holdMs ?? 900;
      const fadeOutMs = 550;
      const verifyCapMs = Math.max(holdMs, 4200);
      setSceneTransition({ phase: 'fading_in', tag: opts.tag, title: opts.title });

      const t1 = window.setTimeout(() => {
        if (transitionSessionRef.current !== sessionId) return;
        opts.onSwap();
        setSceneTransition({ phase: 'holding', tag: opts.tag, title: opts.title });

        const holdPromise = new Promise<void>((resolve) => {
          const tHold = window.setTimeout(resolve, holdMs);
          transitionTimersRef.current.push(tHold);
        });

        const assetAndDomGate = Promise.all([
          opts.verifyAssets ? opts.verifyAssets().catch(() => undefined) : Promise.resolve(),
          waitForRenderedDomImages({ timeoutMs: 2600 }).catch(() => undefined),
        ]).then(() => undefined);

        const verifyPromise = Promise.race([
          assetAndDomGate,
          new Promise<void>((resolve) => {
            const tCap = window.setTimeout(resolve, verifyCapMs);
            transitionTimersRef.current.push(tCap);
          }),
        ]);

        void Promise.all([holdPromise, verifyPromise]).then(() => {
          if (transitionSessionRef.current !== sessionId) return;
          setSceneTransition({ phase: 'fading_out', tag: opts.tag, title: opts.title });
          opts.onReveal?.();

          const t3 = window.setTimeout(() => {
            if (transitionSessionRef.current !== sessionId) return;
            setSceneTransition({ phase: 'hidden', tag: '', title: '' });
          }, fadeOutMs);
          transitionTimersRef.current.push(t3);
        });
      }, fadeInMs);

      transitionTimersRef.current = [t1];
    },
    [clearTransitionTimers]
  );

  const triggerBumper = useCallback(
    (type: 'WITNESS_TESTIMONY' | 'CROSS_EXAMINATION') => {
      audioEngine.playBumperWhoosh(type === 'CROSS_EXAMINATION');
      setActiveShout(type);
      scheduleFx(() => setActiveShout(null), 1350);
    },
    [scheduleFx]
  );

  const triggerDramaFx = useCallback(
    (opts: DramaFxOptions) => {
      if (opts.sfx === 'shout_objection') audioEngine.playObjection(opts.speakerId, opts.mood);
      else if (opts.sfx === 'shout_holdit') audioEngine.playHoldIt(opts.speakerId, opts.mood);
      else if (opts.sfx === 'shout_takethat') audioEngine.playTakeThat(opts.speakerId, opts.mood);
      else if (opts.sfx === 'slam') audioEngine.playDeskSlam();
      else if (opts.sfx === 'gavel') audioEngine.playGavel();
      else if (opts.sfx === 'shock') audioEngine.playShock();
      else if (opts.sfx === 'chime') audioEngine.playEvidenceChime();

      if (opts.shout) {
        setShoutNonce((n) => n + 1);
        setActiveShout(opts.shout);
        const shoutDurationMs =
          opts.shout === 'TESTIMONY_UPDATED' || opts.shout === 'EVIDENCE_UPDATED' ? 1260 : 1180;
        scheduleFx(() => setActiveShout(null), shoutDurationMs);
      }
      if (opts.shake) {
        setShakeClass(opts.shake);
        scheduleFx(() => setShakeClass('none'), 520);
      }
      if (opts.flash) {
        setFlashActive(true);
        scheduleFx(() => setFlashActive(false), 340);
      }
      if (opts.speedLines) {
        setSpeedLinesActive(true);
        scheduleFx(() => setSpeedLinesActive(false), 1450);
      }
      if (opts.cutInSpeaker) {
        setCutInSpeaker(opts.cutInSpeaker);
        scheduleFx(() => setCutInSpeaker(null), 980);
      }
      if (opts.spotlightTitle) {
        setSpotlightEvidenceTitle(opts.spotlightTitle);
        scheduleFx(() => setSpotlightEvidenceTitle(null), 1900);
      }
    },
    [scheduleFx]
  );

  useEffect(() => {
    return () => {
      fxTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return {
    activeShout,
    shoutNonce,
    flashActive,
    speedLinesActive,
    cutInSpeaker,
    shakeClass,
    spotlightEvidenceTitle,
    verdictStamp,
    setVerdictStamp,
    confettiActive,
    setConfettiActive,
    penaltyFx,
    setPenaltyFx,
    sceneTransition,
    scheduleFx,
    runSceneTransition,
    triggerBumper,
    triggerDramaFx,
  };
}
