import { X } from 'lucide-react';
import { useState } from 'react';
import { audioEngine } from '../utils/audio';
import { CharacterPortrait } from './CharacterPortrait';

interface MayaHintModalProps {
  open: boolean;
  onClose: () => void;
  contextTitle: string;
  hints: [string, string, string];
  onRevealHint: () => void;
  onReplayTutorial: (which: 'investigation' | 'forensicLab' | 'crossExamination') => void;
}

export function MayaHintModal({
  open,
  onClose,
  contextTitle,
  hints,
  onRevealHint,
  onReplayTutorial,
}: MayaHintModalProps) {
  const [revealedCount, setRevealedCount] = useState(1);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-sky-500/45 bg-[#0A1120] shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#070B12] px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-3">
            <CharacterPortrait speakerId="maya" size="avatar" />
            <div>
              <p className="font-mono text-[10px] font-semibold text-sky-400">
                CO-COUNSEL · ZERO PENALTY
              </p>
              <h2 className="font-display text-base font-bold text-white">Ask Maya</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:text-white"
            aria-label="Close Maya hints"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <p className="text-xs leading-relaxed text-sky-200 italic">
            &ldquo;Need a second pair of eyes on{' '}
            <span className="font-semibold not-italic text-white">{contextTitle}</span>? Here is
            what I caught:&rdquo;
          </p>

          <div className="space-y-2.5">
            {hints.slice(0, revealedCount).map((hint, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-sky-500/30 bg-sky-950/25 px-3.5 py-3 text-xs leading-relaxed text-slate-100"
              >
                <span className="mr-2 font-mono text-[11px] font-bold text-amber-300">
                  HINT {idx + 1}:
                </span>
                {hint}
              </div>
            ))}
          </div>

          {revealedCount < 3 && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setRevealedCount((c) => Math.min(3, c + 1));
                onRevealHint();
              }}
              className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-sky-500 px-4 py-2 font-display text-xs font-bold text-slate-950 transition-colors hover:bg-sky-400"
            >
              Next Hint ({revealedCount}/3)
            </button>
          )}

          {/* Replay Maya's In-Character Tutorial Conversations */}
          <div className="border-t border-slate-800 pt-4">
            <p className="mb-2 font-mono text-[10.5px] text-slate-400">
              REPLAY QUICK GUIDES
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onClose();
                  onReplayTutorial('investigation');
                }}
                className="inline-flex min-h-[38px] items-center rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:border-amber-400 whitespace-nowrap shrink-0"
              >
                Investigation
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onClose();
                  onReplayTutorial('forensicLab');
                }}
                className="inline-flex min-h-[38px] items-center rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400 whitespace-nowrap shrink-0"
              >
                Forensic Lab
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onClose();
                  onReplayTutorial('crossExamination');
                }}
                className="inline-flex min-h-[38px] items-center rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:border-red-400 whitespace-nowrap shrink-0"
              >
                Cross-Exam
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
