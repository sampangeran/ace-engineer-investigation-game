import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SPOTLIGHT_TOURS, type SpotlightStep } from '../data/spotlightTours';
import type { SpotlightTourId } from '../types/game';
import { audioEngine } from '../utils/audio';
import { CharacterPortrait } from './CharacterPortrait';

interface SpotlightTutorialOverlayProps {
  tourId: SpotlightTourId | null;
  onComplete: (tourId: SpotlightTourId) => void;
  onSkip: (tourId: SpotlightTourId) => void;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

function renderHighlightedSpeech(text: string, highlightTerms?: string[]) {
  if (!highlightTerms || highlightTerms.length === 0) return text;
  const escaped = highlightTerms
    .filter(Boolean)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return text;
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    const matched = highlightTerms.some((t) => t.toLowerCase() === part.toLowerCase());
    if (matched) {
      return (
        <span key={idx} className="font-semibold text-amber-300">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function querySpotlightTarget(step: SpotlightStep): HTMLElement | null {
  const trySelect = (id: string): HTMLElement | null => {
    const candidates = document.querySelectorAll<HTMLElement>(`[data-spotlight-id="${id}"]`);
    for (const el of candidates) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 4 && rect.height > 4) {
        return el;
      }
    }
    return null;
  };
  return (
    trySelect(step.targetId) ??
    (step.fallbackTargetId ? trySelect(step.fallbackTargetId) : null)
  );
}

export function SpotlightTutorialOverlay({
  tourId,
  onComplete,
  onSkip,
}: SpotlightTutorialOverlayProps) {
  const tour = tourId ? SPOTLIGHT_TOURS[tourId] : null;
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [cardSize, setCardSize] = useState({ w: 430, h: 215 });
  const [visibleChars, setVisibleChars] = useState(0);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const typingIntervalRef = useRef<number | null>(null);

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Reset step index whenever a new tour starts
  useEffect(() => {
    setStepIndex(0);
  }, [tourId]);

  const step = tour ? tour.steps[Math.min(stepIndex, tour.steps.length - 1)] : null;
  const isLastStep = tour ? stepIndex >= tour.steps.length - 1 : false;
  const isTypingDone = step ? visibleChars >= step.speechText.length : true;

  const finishTyping = useCallback(
    (playSound = true) => {
      if (typingIntervalRef.current !== null) {
        window.clearInterval(typingIntervalRef.current);
        typingIntervalRef.current = null;
      }
      if (!step) return;
      if (playSound) {
        audioEngine.playClick();
      }
      setVisibleChars(step.speechText.length);
    },
    [step]
  );

  // Typewriter reveal with Maya's voice blips
  useEffect(() => {
    if (typingIntervalRef.current !== null) {
      window.clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
    }
    if (!step) return;
    if (prefersReducedMotion) {
      setVisibleChars(step.speechText.length);
      return;
    }
    setVisibleChars(0);
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 1;
      setVisibleChars(idx);
      if (idx % 3 === 1 && idx <= step.speechText.length) {
        const ch = step.speechText[idx - 1];
        if (ch && ch !== ' ' && ch !== '.' && ch !== ',') {
          audioEngine.playBlip('maya');
        }
      }
      if (idx >= step.speechText.length) {
        window.clearInterval(interval);
        if (typingIntervalRef.current === interval) {
          typingIntervalRef.current = null;
        }
      }
    }, 16);
    typingIntervalRef.current = interval;
    return () => {
      window.clearInterval(interval);
      if (typingIntervalRef.current === interval) {
        typingIntervalRef.current = null;
      }
    };
  }, [step, prefersReducedMotion]);

  // Measure target rect & keep synced with scrolling, resizing, and DOM shifts
  const measureTarget = useCallback(() => {
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    if (!step) {
      setTargetRect(null);
      return;
    }
    const el = querySpotlightTarget(step);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 8;
    const top = Math.max(4, r.top - pad);
    const left = Math.max(4, r.left - pad);
    const right = Math.min(window.innerWidth - 4, r.right + pad);
    const bottom = Math.min(window.innerHeight - 4, r.bottom + pad);
    setTargetRect({
      top,
      left,
      width: Math.max(24, right - left),
      height: Math.max(24, bottom - top),
    });
  }, [step]);

  useEffect(() => {
    if (!tourId || !step) return;

    const el = querySpotlightTarget(step);
    if (el) {
      const r = el.getBoundingClientRect();
      const needsScroll =
        r.top < 56 || r.bottom > window.innerHeight - 56 || r.left < 0 || r.right > window.innerWidth;
      if (needsScroll) {
        el.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center',
          inline: 'nearest',
        });
      }
    }

    measureTarget();
    const rafId = window.requestAnimationFrame(measureTarget);
    const t1 = window.setTimeout(measureTarget, 140);
    const t2 = window.setTimeout(measureTarget, 340);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => measureTarget()) : null;
    if (resizeObserver && el) {
      resizeObserver.observe(el);
    }

    window.addEventListener('resize', measureTarget, { passive: true });
    window.addEventListener('scroll', measureTarget, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [tourId, step, measureTarget, prefersReducedMotion]);

  useLayoutEffect(() => {
    if (!cardRef.current || !tourId) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setCardSize((prev) =>
        Math.abs(prev.w - rect.width) > 2 || Math.abs(prev.h - rect.height) > 2
          ? { w: rect.width, h: rect.height }
          : prev
      );
    }
  }, [tourId, stepIndex, visibleChars, viewport.w]);

  const handleNext = useCallback(() => {
    if (!tour || !step) return;
    if (!isTypingDone) {
      finishTyping(true);
      return;
    }
    audioEngine.playClick();
    if (stepIndex + 1 < tour.steps.length) {
      setStepIndex((i) => i + 1);
    } else {
      onComplete(tour.id);
    }
  }, [finishTyping, isTypingDone, onComplete, step, stepIndex, tour]);

  const handleBack = useCallback(() => {
    if (stepIndex <= 0) return;
    audioEngine.playClick();
    setStepIndex((i) => Math.max(0, i - 1));
  }, [stepIndex]);

  const handleSkip = useCallback(() => {
    if (!tour) return;
    audioEngine.playClick();
    onSkip(tour.id);
  }, [onSkip, tour]);

  // Keyboard navigation while spotlight is active
  useEffect(() => {
    if (!tour) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleSkip();
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        handleBack();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleBack, handleNext, handleSkip, tour]);

  if (!tour || !step) return null;

  const isCyan = step.accent === 'cyan';
  const margin = 12;
  const gap = 14;
  const cardWidth = Math.min(440, viewport.w - margin * 2);
  const cardHeight = Math.max(180, cardSize.h);

  // Compute smart viewport-clamped popover coordinates that avoid overlapping the cutout
  let popoverTop = Math.max(margin, (viewport.h - cardHeight) / 2);
  let popoverLeft = Math.max(margin, (viewport.w - cardWidth) / 2);

  if (targetRect) {
    const targetBottom = targetRect.top + targetRect.height;
    const targetRight = targetRect.left + targetRect.width;
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;

    const spaceTop = targetRect.top - margin - gap;
    const spaceBottom = viewport.h - targetBottom - margin - gap;
    const spaceLeft = targetRect.left - margin - gap;
    const spaceRight = viewport.w - targetRight - margin - gap;

    const isNarrow = viewport.w < 680;
    const order: Array<'top' | 'bottom' | 'left' | 'right'> = isNarrow
      ? spaceBottom >= spaceTop
        ? ['bottom', 'top']
        : ['top', 'bottom']
      : [
          step.preferredPlacement ?? 'bottom',
          'bottom',
          'top',
          'left',
          'right',
        ];

    let placed = false;
    for (const dir of order) {
      if (dir === 'bottom' && spaceBottom >= cardHeight) {
        popoverTop = targetBottom + gap;
        popoverLeft = targetCenterX - cardWidth / 2;
        placed = true;
        break;
      }
      if (dir === 'top' && spaceTop >= cardHeight) {
        popoverTop = targetRect.top - gap - cardHeight;
        popoverLeft = targetCenterX - cardWidth / 2;
        placed = true;
        break;
      }
      if (!isNarrow && dir === 'left' && spaceLeft >= cardWidth) {
        popoverLeft = targetRect.left - gap - cardWidth;
        popoverTop = targetCenterY - cardHeight / 2;
        placed = true;
        break;
      }
      if (!isNarrow && dir === 'right' && spaceRight >= cardWidth) {
        popoverLeft = targetRight + gap;
        popoverTop = targetCenterY - cardHeight / 2;
        placed = true;
        break;
      }
    }

    if (!placed) {
      // Dock to whichever vertical edge gives the cleanest clearance from the target
      if (spaceTop > spaceBottom) {
        popoverTop = margin;
      } else {
        popoverTop = viewport.h - cardHeight - margin;
      }
      popoverLeft = targetCenterX - cardWidth / 2;
    }

    popoverLeft = Math.max(margin, Math.min(viewport.w - cardWidth - margin, popoverLeft));
    popoverTop = Math.max(margin, Math.min(viewport.h - cardHeight - margin, popoverTop));
  }

  const displayedSpeech = step.speechText.slice(0, visibleChars);

  return (
    <div
      className="fixed inset-0 z-[60]"
      role="dialog"
      aria-modal="true"
      aria-label={`Maya Patel walkthrough: ${tour.tourTitle}`}
    >
      {/* Full-screen click catcher (finishes typewriter mid-line so players never click through by mistake) */}
      <div
        className="fixed inset-0"
        style={!targetRect ? { backgroundColor: 'rgba(4, 7, 14, 0.80)' } : undefined}
        onClick={() => {
          if (!isTypingDone) {
            finishTyping(true);
          }
        }}
      />

      {/* Luminous Spotlight Cutout Ring around the live UI target */}
      {targetRect && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed rounded-xl border-2 ${
            prefersReducedMotion ? '' : 'transition-[top,left,width,height] duration-200 ease-out'
          } ${isCyan ? 'border-cyan-400' : 'border-amber-400'}`}
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
            boxShadow: isCyan
              ? '0 0 0 9999px rgba(4, 7, 14, 0.80), 0 0 28px rgba(6, 182, 212, 0.55), inset 0 0 14px rgba(6, 182, 212, 0.18)'
              : '0 0 0 9999px rgba(4, 7, 14, 0.80), 0 0 28px rgba(245, 158, 11, 0.55), inset 0 0 14px rgba(245, 158, 11, 0.18)',
          }}
        />
      )}

      {/* Maya Patel In-Character Coachmark Dialogue Card */}
      <div
        ref={cardRef}
        style={{
          top: popoverTop,
          left: popoverLeft,
          width: cardWidth,
        }}
        className={`fixed z-[61] rounded-xl border bg-[#0A101E]/98 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.92)] backdrop-blur-md ${
          prefersReducedMotion ? '' : 'transition-[top,left] duration-200 ease-out'
        } ${isCyan ? 'border-cyan-400/55' : 'border-amber-400/55'}`}
      >
        <div className="flex items-start gap-3">
          {/* Maya's Expressive Mood Portrait */}
          <div className="shrink-0 pt-0.5">
            <CharacterPortrait speakerId="maya" mood={step.mayaMood} size="avatar" />
          </div>

          <div className="min-w-0 flex-1">
            {/* Unboxed Speaker & Step Header (Zero-Pill Discipline) */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                <span className="font-display text-sm font-extrabold text-sky-300 whitespace-nowrap">
                  Maya Patel
                </span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span
                  className={`font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap ${
                    isCyan ? 'text-cyan-300' : 'text-amber-300'
                  }`}
                >
                  {stepIndex + 1} / {tour.steps.length}
                </span>
                <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-[10.5px] text-slate-400 truncate hidden sm:inline">
                  {tour.tourTitle}
                </span>
              </div>

              <button
                type="button"
                onClick={handleSkip}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
                aria-label="Skip tutorial"
                title="Skip tutorial"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1 font-display text-xs font-bold text-white">{step.topicLabel}</p>

            {/* Spoken Maya Guidance Line */}
            <div
              onClick={() => {
                if (!isTypingDone) finishTyping(true);
              }}
              className="mt-1.5 min-h-[60px] cursor-pointer text-[13px] leading-relaxed text-slate-100"
            >
              &ldquo;{renderHighlightedSpeech(displayedSpeech, step.highlightTerms)}
              {isTypingDone ? <>&rdquo;</> : <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-amber-300 align-middle" />}
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-800/90 pt-3">
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex min-h-[40px] items-center rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
          >
            Skip Tour
          </button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex min-h-[42px] items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-md px-4 py-1.5 font-display text-xs font-extrabold text-slate-950 shadow-md transition-colors focus-visible:outline-2 focus-visible:outline-white whitespace-nowrap shrink-0 ${
                isCyan
                  ? 'bg-cyan-400 hover:bg-cyan-300'
                  : 'bg-amber-400 hover:bg-amber-300'
              }`}
            >
              {!isTypingDone ? (
                'Skip'
              ) : isLastStep ? (
                tour.finishLabel
              ) : (
                <>
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
