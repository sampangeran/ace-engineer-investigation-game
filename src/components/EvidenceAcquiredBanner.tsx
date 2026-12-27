import { ArrowRight, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { EvidenceItem } from '../types/game';
import { audioEngine } from '../utils/audio';
import { AnimeEmblem } from './AnimeEmblem';

interface EvidenceAcquiredBannerProps {
  evidence: EvidenceItem | null;
  onDismiss: () => void;
  showDetails?: boolean;
  onViewDetails?: () => void;
}

export function EvidenceAcquiredBanner({
  evidence,
  onDismiss,
  showDetails = true,
  onViewDetails,
}: EvidenceAcquiredBannerProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [canDismiss, setCanDismiss] = useState(false);

  useEffect(() => {
    if (!evidence) return;
    setImgFailed(false);
    setCanDismiss(false);
    const guardTimer = window.setTimeout(() => setCanDismiss(true), 280);
    return () => window.clearTimeout(guardTimer);
  }, [evidence]);

  useEffect(() => {
    if (!evidence || !canDismiss) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        audioEngine.playClick();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [canDismiss, evidence, onDismiss]);

  if (!evidence) return null;

  const handleContinue = () => {
    if (!canDismiss) return;
    audioEngine.playClick();
    onDismiss();
  };

  const handleDetails = () => {
    if (!canDismiss || !onViewDetails) return;
    audioEngine.playClick();
    onViewDetails();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Evidence added to Case File: ${evidence.title}`}
      onClick={handleContinue}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070E]/82 p-3 sm:p-6 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border-2 border-amber-400/75 bg-[#0A1120] shadow-[0_28px_90px_rgba(0,0,0,0.9)]"
      >
        {/* Top Courtroom Accent Header */}
        <div className="flex items-center justify-between gap-3 border-b border-amber-500/35 bg-gradient-to-r from-amber-500/20 via-[#0C1629] to-[#070B12] px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2">
            <AnimeEmblem variant="casefile" size="xs" />
            <span className="font-mono text-[11px] font-extrabold tracking-[0.2em] text-amber-300 uppercase">
              Evidence Added to Case File
            </span>
          </div>
          <span className="font-mono text-[10.5px] text-slate-400">
            {evidence.category}
          </span>
        </div>

        {/* Main Horizontal Exhibit Showcase */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 p-4 sm:p-6">
          {/* 1:1 Anime Prop Thumbnail */}
          <div className="relative h-32 w-32 sm:h-36 sm:w-36 shrink-0 overflow-hidden rounded-xl border-2 border-amber-400/60 bg-[#070C17] shadow-[0_10px_30px_rgba(245,158,11,0.2)]">
            {evidence.thumbnailUrl && !imgFailed ? (
              <img
                src={evidence.thumbnailUrl}
                alt={evidence.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950">
                <AnimeEmblem
                  variant={evidence.linkedTool === 'gcms' ? 'lab' : 'casefile'}
                  size="lg"
                  alt={evidence.title}
                />
              </div>
            )}
          </div>

          {/* Exhibit Details Text */}
          <div className="flex-1 text-center sm:text-left min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
              {evidence.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
              {evidence.summary}
            </p>
          </div>
        </div>

        {/* Bottom Resume Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-800/90 bg-[#070B12] px-4 py-3 sm:px-6">
          <span className="font-mono text-[11px] text-slate-400">
            Logged to Case File · Press Space or Continue
          </span>
          <div className="flex items-center justify-end gap-2.5 shrink-0">
            {showDetails && onViewDetails && (
              <button
                type="button"
                onClick={handleDetails}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-slate-600/90 bg-slate-900/95 px-4 py-2 font-display text-xs sm:text-sm font-bold text-slate-100 transition-colors hover:border-amber-400/70 hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0"
              >
                <Search className="h-4 w-4 text-amber-300" />
                Details
              </button>
            )}
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-amber-500 px-5 py-2 font-display text-xs sm:text-sm font-extrabold text-slate-950 shadow transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
