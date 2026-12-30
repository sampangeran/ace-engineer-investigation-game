import { ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CHARACTERS } from '../data/cast';
import type { DialogueLine } from '../types/game';
import { audioEngine } from '../utils/audio';

interface DialogueBoxProps {
  line: DialogueLine;
  onAdvance: () => void;
  advanceLabel?: string;
  showContinueArrow?: boolean;
  headerMeta?: string;
  keyboardEnabled?: boolean;
  paused?: boolean;
}

function renderFormattedText(text: string, highlightTerms?: string[], isThought?: boolean) {
  if (!highlightTerms || highlightTerms.length === 0) {
    return text;
  }

  const escaped = highlightTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const matched = highlightTerms.some((t) => t.toLowerCase() === part.toLowerCase());
    if (matched) {
      return (
        <span
          key={idx}
          className={
            isThought
              ? 'font-semibold text-amber-300'
              : 'font-semibold text-amber-300 underline decoration-amber-400/60 underline-offset-2'
          }
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function DialogueBox({
  line,
  onAdvance,
  advanceLabel = 'Continue',
  showContinueArrow = true,
  headerMeta,
  keyboardEnabled = true,
  paused = false,
}: DialogueBoxProps) {
  const fullText = line.text;
  const currentLineKey = `${line.id}::${fullText}`;

  // Binding count to currentLineKey ensures Frame 0 of any new line always renders 0 chars (zero full-text flash)
  const [typedState, setTypedState] = useState<{ lineKey: string; count: number }>({
    lineKey: currentLineKey,
    count: 0,
  });

  const visibleChars = typedState.lineKey === currentLineKey ? typedState.count : 0;
  const isComplete = visibleChars >= fullText.length;

  useEffect(() => {
    if (isComplete || paused) return;
    const speedMs = line.style === 'timestamp' ? 28 : 17;
    const timer = window.setInterval(() => {
      setTypedState((prev) => {
        const baseCount = prev.lineKey === currentLineKey ? prev.count : 0;
        const next = Math.min(baseCount + 1, fullText.length);
        const char = fullText[next - 1];
        if (char && char.trim().length > 0 && next % 2 === 1) {
          audioEngine.playBlip(line.speakerId, line.style === 'timestamp');
        }
        return { lineKey: currentLineKey, count: next };
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [currentLineKey, fullText, isComplete, line.speakerId, line.style, paused]);

  const handleBoxClick = () => {
    if (paused) return;
    audioEngine.unlock();
    if (!isComplete) {
      setTypedState({ lineKey: currentLineKey, count: fullText.length });
    } else {
      audioEngine.playClick();
      onAdvance();
    }
  };

  useEffect(() => {
    if (!keyboardEnabled || paused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        (e.target instanceof HTMLElement && e.target.closest('[data-audio-controls="true"]'))
      ) {
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        audioEngine.unlock();
        if (!isComplete) {
          setTypedState({ lineKey: currentLineKey, count: fullText.length });
        } else {
          audioEngine.playClick();
          onAdvance();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentLineKey, fullText.length, isComplete, keyboardEnabled, onAdvance, paused]);

  const speaker = CHARACTERS[line.speakerId];
  const isTimestamp = line.style === 'timestamp';
  const isThought = line.style === 'thought';
  const displayedText = fullText.slice(0, visibleChars);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleBoxClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          handleBoxClick();
        }
      }}
      className="group relative w-full cursor-pointer select-none rounded-lg border border-amber-500/45 bg-[#0A101E]/95 px-3.5 py-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)] transition-colors hover:border-amber-400/70 focus-visible:outline-2 focus-visible:outline-amber-400 sm:px-6 sm:py-5"
    >
      {/* Classic Ace Attorney Nameplate Tab */}
      <div className="mb-2 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {!isTimestamp ? (
            <span
              className="inline-block rounded-sm px-2.5 py-0.5 sm:px-3 sm:py-1 font-display text-xs sm:text-sm font-bold tracking-wide text-white shadow-sm whitespace-nowrap"
              style={{ backgroundColor: speaker.badgeColor }}
            >
              {line.speakerNameOverride ?? speaker.name}
            </span>
          ) : (
            <span className="inline truncate text-xs text-slate-400">Incident Record</span>
          )}
        </div>
        {headerMeta && (
          <span className="font-mono text-[11px] sm:text-xs text-amber-300/90 tabular-nums whitespace-nowrap shrink-0">
            {headerMeta}
          </span>
        )}
      </div>

      {/* Typewriter Prose */}
      <div
        className={`min-h-[4.25rem] sm:min-h-[4.75rem] whitespace-pre-line text-[15px] leading-relaxed sm:text-[17px] ${
          isTimestamp
            ? 'text-center font-mono text-sm sm:text-base font-semibold tracking-wide text-emerald-400'
            : isThought
              ? 'italic text-sky-300'
              : 'text-slate-100'
        }`}
      >
        {isComplete
          ? renderFormattedText(fullText, line.highlightTerms, isThought)
          : displayedText}
        {!isComplete && !paused && (
          <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-amber-400 align-middle" />
        )}
      </div>

      {/* Bottom Advance Prompt */}
      {showContinueArrow && (
        <div className="mt-2 flex items-center justify-end gap-1.5 text-xs font-medium text-amber-300/90">
          <span>{isComplete ? advanceLabel : 'Skip'}</span>
          <ChevronRight
            className={`h-4 w-4 transition-transform ${
              isComplete ? 'translate-x-0.5 text-amber-300' : 'text-slate-500'
            }`}
          />
        </div>
      )}
    </div>
  );
}
