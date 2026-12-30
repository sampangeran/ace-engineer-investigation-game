import { useEffect, useState } from 'react';
import { LOADING_GAMEPLAY_TIPS } from '../data/loadingCopy';
import type { LoadingStage } from '../utils/assetLoader';

const TIP_ROTATE_INTERVAL_MS = 4000;
const TIP_FADE_SWAP_MS = 180;

function pickNextTipIndex(excludeIdx?: number): number {
  const count = LOADING_GAMEPLAY_TIPS.length;
  if (count <= 1) return 0;
  let next = Math.floor(Math.random() * count);
  if (excludeIdx !== undefined && next === excludeIdx) {
    next = (next + 1 + Math.floor(Math.random() * (count - 1))) % count;
  }
  return next;
}

export interface LoadingScreenProps {
  visible: boolean;
  exiting?: boolean;
  kicker: string;
  title: string;
  subtitle?: string;
  percent: number;
  statusText: string;
  stage: LoadingStage;
  failedImageCount?: number;
  failedBgmCount?: number;
  retryingFailed?: boolean;
  onRetryFailed?: () => void;
  onContinueAnyway?: () => void;
}

function formatFailedAssetSummary(failedImageCount: number, failedBgmCount: number): string {
  const parts: string[] = [];
  if (failedImageCount > 0) {
    parts.push(`${failedImageCount} ${failedImageCount === 1 ? 'image' : 'images'}`);
  }
  if (failedBgmCount > 0) {
    parts.push(`${failedBgmCount} ${failedBgmCount === 1 ? 'music track' : 'music tracks'}`);
  }
  if (parts.length === 0) return '';
  return `${parts.join(' and ')} could not finish loading after 3 attempts.`;
}

function ForensicFlaskIcon({ active }: { active: boolean }) {
  return (
    <div
      className={`flex flex-col items-center gap-2 transition-opacity duration-300 ${
        active ? 'opacity-100' : 'opacity-45'
      }`}
    >
      <svg
        viewBox="0 0 56 56"
        className="animate-loader-flask h-12 w-12 sm:h-14 sm:w-14"
        fill="none"
        aria-hidden="true"
      >
        {/* Flask Neck & Rim */}
        <path
          d="M22 10H34M24 10V20.5L13.5 39.2C12.3 41.3 13.8 44 16.3 44H39.7C42.2 44 43.7 41.3 42.5 39.2L32 20.5V10"
          stroke={active ? '#38BDF8' : '#94A3B8'}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Chemical Liquid Fill */}
        <path
          d="M17.2 33.5H38.8L41.4 38.4C42.2 39.9 41.1 41.8 39.3 41.8H16.7C14.9 41.8 13.8 39.9 14.6 38.4L17.2 33.5Z"
          fill={active ? 'rgba(56, 189, 248, 0.28)' : 'rgba(148, 163, 184, 0.16)'}
          stroke={active ? '#7DD3FC' : '#64748B'}
          strokeWidth="1.4"
        />
        {/* Rising Micro-Bubbles */}
        <circle
          cx="25"
          cy="34"
          r="2.1"
          fill={active ? '#7DD3FC' : '#94A3B8'}
          className="animate-loader-bubble-1"
        />
        <circle
          cx="31.5"
          cy="36"
          r="1.6"
          fill={active ? '#FBBF24' : '#94A3B8'}
          className="animate-loader-bubble-2"
        />
        {/* Measurement Tick Marks */}
        <path
          d="M21.5 29H24.5M19.5 36.5H23"
          stroke={active ? '#BAE6FD' : '#64748B'}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[11px] font-medium text-slate-400">Lab</span>
    </div>
  );
}

function CourtroomGavelIcon({ active }: { active: boolean }) {
  return (
    <div
      className={`flex flex-col items-center gap-2 transition-opacity duration-300 ${
        active ? 'opacity-100' : 'opacity-45'
      }`}
    >
      <svg
        viewBox="0 0 56 56"
        className="h-12 w-12 sm:h-14 sm:w-14"
        fill="none"
        aria-hidden="true"
      >
        {/* Swinging Gavel Head & Handle */}
        <g className="animate-loader-gavel">
          {/* Handle */}
          <path
            d="M27 25L41 39"
            stroke={active ? '#F59E0B' : '#94A3B8'}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Gavel Mallet */}
          <rect
            x="16.5"
            y="14"
            width="17"
            height="9.5"
            rx="2.4"
            transform="rotate(-45 25 18.75)"
            fill={active ? 'rgba(245, 158, 11, 0.24)' : 'rgba(148, 163, 184, 0.14)'}
            stroke={active ? '#FBBF24' : '#94A3B8'}
            strokeWidth="2.2"
          />
        </g>
        {/* Sound Block Base */}
        <path
          d="M12 43.5H31"
          stroke={active ? '#FDE68A' : '#64748B'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[11px] font-medium text-slate-400">Hearing</span>
    </div>
  );
}

function InvestigatorBadgeIcon({ active }: { active: boolean }) {
  return (
    <div
      className={`flex flex-col items-center gap-2 transition-opacity duration-300 ${
        active ? 'opacity-100' : 'opacity-45'
      }`}
    >
      <svg
        viewBox="0 0 56 56"
        className="animate-loader-badge h-12 w-12 sm:h-14 sm:w-14"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="csb-badge-clip">
            <polygon points="28,8 44,17 44,35 28,46 12,35 12,17" />
          </clipPath>
        </defs>
        {/* Outer Hexagonal Shield */}
        <polygon
          points="28,8 44,17 44,35 28,46 12,35 12,17"
          fill={active ? 'rgba(245, 158, 11, 0.16)' : 'rgba(148, 163, 184, 0.1)'}
          stroke={active ? '#FBBF24' : '#94A3B8'}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Inner Hexagonal Ring */}
        <polygon
          points="28,14 38.5,20 38.5,32 28,39.5 17.5,32 17.5,20"
          stroke={active ? '#FDE68A' : '#64748B'}
          strokeWidth="1.4"
          strokeLinejoin="round"
          opacity="0.85"
        />
        {/* Center Star Emblem */}
        <path
          d="M28 19.5L30.2 24.4L35.4 25L31.4 28.5L32.5 33.6L28 30.9L23.5 33.6L24.6 28.5L20.6 25L25.8 24.4L28 19.5Z"
          fill={active ? '#FBBF24' : '#94A3B8'}
        />
        {/* Subtle Metallic Gleam */}
        {active && (
          <g clipPath="url(#csb-badge-clip)">
            <rect
              x="16"
              y="6"
              width="7"
              height="44"
              fill="rgba(255, 251, 235, 0.55)"
              className="animate-loader-sheen"
            />
          </g>
        )}
      </svg>
      <span className="text-[11px] font-medium text-slate-400">Case File</span>
    </div>
  );
}

export function LoadingScreen({
  visible,
  exiting = false,
  kicker,
  title,
  subtitle,
  percent,
  statusText,
  stage,
  failedImageCount = 0,
  failedBgmCount = 0,
  retryingFailed = false,
  onRetryFailed,
  onContinueAnyway,
}: LoadingScreenProps) {
  const [tipIdx, setTipIdx] = useState<number>(() => pickNextTipIndex());
  const [tipFading, setTipFading] = useState(false);

  const hasFailedAssets = (failedImageCount > 0 || failedBgmCount > 0) && !exiting;

  // Pick a fresh random tip each time the loading screen becomes visible
  useEffect(() => {
    if (!visible) return;
    setTipFading(false);
    setTipIdx((prev) => pickNextTipIndex(prev));
  }, [visible]);

  // Rotate automatically every 4 seconds while visible and active
  useEffect(() => {
    if (!visible || exiting || hasFailedAssets || LOADING_GAMEPLAY_TIPS.length <= 1) return;
    let swapTimerId: number | undefined;

    const intervalId = window.setInterval(() => {
      setTipFading(true);
      swapTimerId = window.setTimeout(() => {
        setTipIdx((prev) => pickNextTipIndex(prev));
        setTipFading(false);
      }, TIP_FADE_SWAP_MS);
    }, TIP_ROTATE_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      if (swapTimerId !== undefined) {
        window.clearTimeout(swapTimerId);
      }
    };
  }, [visible, exiting, hasFailedAssets]);

  if (!visible) return null;

  const activeTip = LOADING_GAMEPLAY_TIPS[tipIdx] ?? LOADING_GAMEPLAY_TIPS[0];
  const clampedPercent = Math.min(100, Math.max(0, Math.round(percent)));
  const flaskActive =
    stage === 'preparing' ||
    stage === 'bundle' ||
    stage === 'scenes' ||
    stage === 'verifying' ||
    stage === 'ready' ||
    clampedPercent >= 15;
  const gavelActive =
    stage === 'cast' ||
    stage === 'exhibits' ||
    stage === 'verifying' ||
    stage === 'ready' ||
    clampedPercent >= 45;
  const badgeActive =
    stage === 'exhibits' || stage === 'verifying' || stage === 'ready' || clampedPercent >= 78;
  const failedSummary = formatFailedAssetSummary(failedImageCount, failedBgmCount);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${title} — ${statusText} ${clampedPercent}%`}
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0A0F1D] px-6 text-slate-100 transition-opacity duration-300 ease-out ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle Radial Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(245,158,11,0.09)_0%,rgba(14,165,233,0.05)_34%,rgba(10,15,29,0)_70%)]"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        {/* Animated Chemistry & Courtroom Icon Trio */}
        <div className="flex items-end justify-center gap-8 sm:gap-10">
          <ForensicFlaskIcon active={flaskActive} />
          <CourtroomGavelIcon active={gavelActive} />
          <InvestigatorBadgeIcon active={badgeActive} />
        </div>

        {/* Clean Unboxed Kicker & Title */}
        <p className="mt-8 font-mono text-xs tracking-wider text-amber-400/90">
          {kicker}
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white [text-wrap:balance]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-sm text-slate-400">
            {subtitle}
          </p>
        )}

        {/* Hairline Progress Bar & Tabular Percentage */}
        <div className="mt-8 w-full max-w-sm">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
            <div
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-amber-300 transition-transform duration-200 ease-out"
              style={{ transform: `scaleX(${clampedPercent / 100})` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-4 text-xs">
            <span className="truncate text-slate-400">{statusText}</span>
            <span className="shrink-0 font-mono font-semibold text-amber-300 tabular-nums">
              {clampedPercent}%
            </span>
          </div>
        </div>

        {/* Unboxed Connection Recovery Prompt (only shown if any image/BGM failed after 3 attempts) */}
        {hasFailedAssets ? (
          <div
            role="alert"
            className="mt-6 w-full max-w-sm border-t border-slate-800/80 pt-5 text-center"
          >
            <p className="text-xs sm:text-[13px] leading-relaxed text-amber-200/95 [text-wrap:pretty]">
              {failedSummary}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Retry on a steady connection, or continue with fallback assets.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              {onRetryFailed && (
                <button
                  type="button"
                  onClick={onRetryFailed}
                  disabled={retryingFailed}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-amber-400 px-5 py-2 text-sm font-semibold text-slate-950 whitespace-nowrap transition-colors hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-wait disabled:opacity-60"
                >
                  {retryingFailed ? 'Retrying...' : 'Retry Loading'}
                </button>
              )}
              {onContinueAnyway && (
                <button
                  type="button"
                  onClick={onContinueAnyway}
                  disabled={retryingFailed}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-2 text-sm font-medium text-slate-200 whitespace-nowrap transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Continue Anyway
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Clean Unboxed Hairline Gameplay Tip Footer (auto-rotates every 4s) */
          activeTip && (
            <div className="mt-7 w-full max-w-sm border-t border-slate-800/80 pt-5">
              <div
                className={`min-h-[4.25rem] transition-opacity duration-200 ease-out motion-reduce:transition-none ${
                  tipFading ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <div className="flex items-center justify-center gap-2 text-xs">
                  <span className="font-medium text-amber-400/90">Field Tip</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="text-slate-400">{activeTip.category}</span>
                </div>
                <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-300/90 [text-wrap:pretty]">
                  {activeTip.text}
                </p>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
