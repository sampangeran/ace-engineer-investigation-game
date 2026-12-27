import { CheckCircle2, Home, X } from 'lucide-react';
import { useEffect } from 'react';
import { audioEngine } from '../utils/audio';

interface ConfirmHomeModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmHomeModal({ open, onCancel, onConfirm }: ConfirmHomeModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        audioEngine.playClick();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onCancel, open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-home-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={() => {
        audioEngine.playClick();
        onCancel();
      }}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-lg border border-amber-500/35 bg-slate-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Home className="h-4 w-4 text-amber-400" />
            <h2
              id="confirm-home-title"
              className="font-display text-base font-bold tracking-tight text-slate-100"
            >
              Return to Home?
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close confirmation dialog"
            onClick={() => {
              audioEngine.playClick();
              onCancel();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-700/80 bg-slate-900 text-slate-400 transition hover:border-slate-500 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5">
          <p className="text-sm leading-relaxed text-slate-300">
            Leave the current session and return to the Case Selection screen?
          </p>

          <div className="flex items-start gap-3 rounded-md border border-emerald-500/30 bg-emerald-950/35 px-3.5 py-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div className="space-y-0.5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Progress Auto-Saved
              </p>
              <p className="text-xs leading-relaxed text-emerald-100/85">
                Your game is automatically saved on recent progress. You can resume right where
                you left off anytime from Case Selection.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-800 bg-slate-900/60 px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onCancel();
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
          >
            Stay in Case
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onConfirm();
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-amber-500 px-4 py-2 font-display text-sm font-bold text-slate-950 transition hover:bg-amber-400"
          >
            <Home className="h-4 w-4" />
            Return to Home
          </button>
        </div>
      </div>
    </div>
  );
}
