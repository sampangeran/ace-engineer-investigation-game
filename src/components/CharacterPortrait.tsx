import { useState } from 'react';
import { CHARACTERS } from '../data/cast';
import type { CharacterMood, SpeakerId } from '../types/game';

const decodedPortraitUrls = new Set<string>();
const retainedPreloadImages: HTMLImageElement[] = [];
let portraitsPreloaded = false;

/** Eagerly preload and decode all character expression sheets so speaker swaps render on Frame 0 with zero flash */
export function preloadCharacterPortraits(): void {
  if (portraitsPreloaded || typeof window === 'undefined') return;
  portraitsPreloaded = true;

  const urls = new Set<string>();
  for (const char of Object.values(CHARACTERS)) {
    if (char.expressionSheetUrl) urls.add(char.expressionSheetUrl);
    if (char.portraitUrl) urls.add(char.portraitUrl);
  }

  urls.forEach((url) => {
    const img = new window.Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'sync';
    img.src = url;

    const markReady = () => {
      decodedPortraitUrls.add(url);
    };

    if (typeof img.decode === 'function') {
      img.decode().then(markReady).catch(() => {
        if (img.complete && img.naturalWidth > 0) markReady();
      });
    }
    img.onload = markReady;
    retainedPreloadImages.push(img);
  });
}

interface CharacterPortraitProps {
  speakerId: SpeakerId;
  mood?: CharacterMood;
  size?: 'stage' | 'cutin' | 'avatar';
  className?: string;
}

function VectorAnimeCharacter({ speakerId, mood }: { speakerId: SpeakerId; mood: CharacterMood }) {
  if (speakerId === 'alex') {
    const isShocked = mood === 'shocked' || mood === 'sweating';
    return (
      <svg viewBox="0 0 260 330" className="h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]" aria-label="Alex Chen portrait">
        {/* Hair Back */}
        <path d="M68 122 L54 78 L86 84 L96 42 L134 62 L170 40 L178 82 L212 72 L196 125 Z" fill="#131D33" stroke="#060A12" strokeWidth="3.5" />
        {/* Shoulders & Cobalt Suit */}
        <path d="M24 330 L38 232 Q74 202 130 202 Q186 202 222 232 L236 330 Z" fill="#1D4ED8" stroke="#0B132B" strokeWidth="4" />
        {/* Lapels */}
        <path d="M90 204 L130 286 L170 204" fill="#F8FAFC" stroke="#0B132B" strokeWidth="3" />
        <path d="M74 208 L112 276 L94 282 L64 224 Z" fill="#1E3A8A" stroke="#0B132B" strokeWidth="3" />
        <path d="M186 208 L148 276 L166 282 L196 224 Z" fill="#1E3A8A" stroke="#0B132B" strokeWidth="3" />
        {/* Crimson Tie */}
        <path d="M122 214 L138 214 L144 276 L130 300 L116 276 Z" fill="#DC2626" stroke="#0B132B" strokeWidth="2.5" />
        {/* Gold CSB Investigator Badge */}
        <polygon points="84,244 92,248 92,258 84,262 76,258 76,248" fill="#F59E0B" stroke="#451A03" strokeWidth="2" />
        {/* Neck & Face */}
        <rect x="114" y="176" width="32" height="34" rx="10" fill="#F1C29B" stroke="#0B132B" strokeWidth="3" />
        <path d="M84 110 Q84 190 130 194 Q176 190 176 110 Q176 72 130 72 Q84 72 84 110 Z" fill="#F6CCA7" stroke="#0B132B" strokeWidth="3.5" />
        {/* Front Hair Spikes */}
        <path d="M78 118 Q94 74 134 78 Q168 78 182 118 L174 96 L154 112 L140 88 L120 112 L100 94 Z" fill="#172554" stroke="#060A12" strokeWidth="3" />
        {/* Eyes & Sharp Brows */}
        <path d="M96 120 L120 124" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        <path d="M164 120 L140 124" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="109" cy="134" rx="8" ry={isShocked ? 8 : 6} fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
        <circle cx="110" cy="134" r="4" fill="#1E293B" />
        <ellipse cx="151" cy="134" rx="8" ry={isShocked ? 8 : 6} fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
        <circle cx="150" cy="134" r="4" fill="#1E293B" />
        {/* Nose & Mouth */}
        <path d="M130 142 L127 154 L134 155" fill="none" stroke="#9A6B4C" strokeWidth="2.2" strokeLinecap="round" />
        {mood === 'confident' ? (
          <path d="M116 168 Q130 178 146 166" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        ) : isShocked ? (
          <ellipse cx="130" cy="171" rx="8" ry="6" fill="#7F1D1D" stroke="#0F172A" strokeWidth="2.5" />
        ) : (
          <path d="M118 169 L142 169" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  if (speakerId === 'sterling') {
    const isShocked = mood === 'shocked' || mood === 'sweating';
    return (
      <svg viewBox="0 0 260 330" className="h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]" aria-label="Arthur Sterling portrait">
        {/* Burgundy Corporate Counsel Suit */}
        <path d="M22 330 L38 228 Q78 198 130 198 Q182 198 222 228 L238 330 Z" fill="#7F1D1D" stroke="#0F172A" strokeWidth="4" />
        {/* Ruffled Cravat */}
        <path d="M104 202 L156 202 L144 274 L130 290 L116 274 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2.5" />
        <path d="M114 234 Q130 246 146 234 M118 254 Q130 264 142 254" fill="none" stroke="#94A3B8" strokeWidth="2.2" />
        <circle cx="130" cy="222" r="6" fill="#F59E0B" stroke="#451A03" strokeWidth="2" />
        {/* Neck & Face */}
        <rect x="115" y="172" width="30" height="32" rx="8" fill="#F1D0B5" stroke="#0F172A" strokeWidth="3" />
        <path d="M88 106 Q88 188 130 192 Q172 188 172 106 Q172 68 130 68 Q88 68 88 106 Z" fill="#F7D9C0" stroke="#0F172A" strokeWidth="3.5" />
        {/* Swept Silver-Gray Hair */}
        <path d="M78 118 Q74 62 130 56 Q186 62 182 118 Q168 88 134 90 Q106 90 92 112 Z" fill="#CBD5E1" stroke="#0F172A" strokeWidth="3.2" />
        {/* Sharp Glasses */}
        <rect x="94" y="122" width="30" height="17" rx="3" fill="rgba(224,242,254,0.35)" stroke="#0F172A" strokeWidth="2.5" />
        <rect x="136" y="122" width="30" height="17" rx="3" fill="rgba(224,242,254,0.35)" stroke="#0F172A" strokeWidth="2.5" />
        <line x1="124" y1="130" x2="136" y2="130" stroke="#0F172A" strokeWidth="2.5" />
        <circle cx="110" cy="131" r="3.5" fill="#0F172A" />
        <circle cx="150" cy="131" r="3.5" fill="#0F172A" />
        <path d="M94 114 L122 119" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M166 114 L138 119" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
        {/* Smug Smirk or Shock */}
        {isShocked ? (
          <path d="M114 169 Q130 160 146 169" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        ) : (
          <path d="M114 168 Q132 174 148 162" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  // Judge Clara Morales
  return (
    <svg viewBox="0 0 260 330" className="h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]" aria-label="Chair Clara Morales portrait">
      {/* Safety Board Robes */}
      <path d="M18 330 L34 226 Q78 198 130 198 Q182 198 226 226 L242 330 Z" fill="#1E293B" stroke="#020617" strokeWidth="4" />
      <path d="M94 202 L130 268 L166 202 Z" fill="#F8FAFC" stroke="#020617" strokeWidth="2.5" />
      <path d="M84 206 L124 278 L112 288 L72 222 Z" fill="#B45309" stroke="#020617" strokeWidth="2.5" />
      <path d="M176 206 L136 278 L148 288 L188 222 Z" fill="#B45309" stroke="#020617" strokeWidth="2.5" />
      {/* Neck & Face */}
      <rect x="115" y="172" width="30" height="32" rx="8" fill="#D49B72" stroke="#020617" strokeWidth="3" />
      <path d="M86 108 Q86 188 130 192 Q174 188 174 108 Q174 70 130 70 Q86 70 86 108 Z" fill="#DFA77E" stroke="#020617" strokeWidth="3.5" />
      {/* Distinguished Silver-Streaked Bob Hair */}
      <path d="M74 144 Q70 58 130 56 Q190 58 186 144 Q174 114 166 96 Q130 82 94 96 Q86 114 74 144 Z" fill="#334155" stroke="#020617" strokeWidth="3.2" />
      <path d="M104 66 Q128 74 148 64" fill="none" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
      {/* Eyes */}
      <ellipse cx="109" cy="132" rx="7" ry="5.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
      <circle cx="109" cy="132" r="3.2" fill="#0F172A" />
      <ellipse cx="151" cy="132" rx="7" ry="5.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" />
      <circle cx="151" cy="132" r="3.2" fill="#0F172A" />
      <path d="M98 118 L120 120" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
      <path d="M162 118 L140 120" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
      {/* Stern Mouth */}
      <path d="M116 168 Q130 164 144 168" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

type QuadrantKey = 'tl' | 'tr' | 'bl' | 'br';

interface QuadrantCalibration {
  scale: number;
  dx: number;
  dy: number;
}

/**
 * Per-character, per-quadrant zoom-up calibration (scale >= 1.0) so head size,
 * eye-line height, and horizontal center stay locked when moods change across
 * stage, cut-in, and avatar sizes without ever exposing sheet divider lines.
 */
const SHEET_QUADRANT_CALIBRATION: Partial<
  Record<SpeakerId, Record<QuadrantKey, QuadrantCalibration>>
> = {
  vance: {
    tl: { scale: 1.07, dx: 0.4, dy: 1.6 },
    tr: { scale: 1.06, dx: 0.2, dy: 1.6 },
    bl: { scale: 1.0, dx: 0.6, dy: 0.0 },
    br: { scale: 1.0, dx: 0.6, dy: 0.0 },
  },
  judge: {
    tl: { scale: 1.09, dx: 0.0, dy: 2.0 },
    tr: { scale: 1.11, dx: -4.2, dy: 1.6 },
    bl: { scale: 1.0, dx: 0.0, dy: 0.0 },
    br: { scale: 1.0, dx: -0.6, dy: 0.0 },
  },
  rostova: {
    tl: { scale: 1.06, dx: 0.0, dy: -1.8 },
    tr: { scale: 1.05, dx: -0.4, dy: -1.8 },
    bl: { scale: 1.01, dx: 0.4, dy: -0.2 },
    br: { scale: 1.0, dx: 0.0, dy: 0.0 },
  },
  sterling: {
    tl: { scale: 1.06, dx: 1.5, dy: 0.8 },
    tr: { scale: 1.02, dx: -0.8, dy: 0.2 },
    bl: { scale: 1.02, dx: 0.5, dy: 0.2 },
    br: { scale: 1.02, dx: 0.4, dy: 0.0 },
  },
  alex: {
    tl: { scale: 1.04, dx: 1.2, dy: 0.8 },
    tr: { scale: 1.03, dx: 0.4, dy: 0.6 },
    bl: { scale: 1.02, dx: -1.8, dy: 0.8 },
    br: { scale: 1.04, dx: -0.6, dy: 0.4 },
  },
  maya: {
    tl: { scale: 1.02, dx: 0.0, dy: -1.4 },
    tr: { scale: 1.02, dx: 0.0, dy: -1.4 },
    bl: { scale: 1.02, dx: 0.0, dy: 1.0 },
    br: { scale: 1.02, dx: 0.0, dy: 1.2 },
  },
  hale: {
    tl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.05, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    br: { scale: 1.05, dx: 0.0, dy: 0.4 },
  },
  kovacs: {
    tl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.05, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    br: { scale: 1.05, dx: 0.0, dy: 0.4 },
  },
  okafor: {
    tl: { scale: 1.08, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.08, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.08, dx: 0.0, dy: 0.4 },
    br: { scale: 1.08, dx: 0.0, dy: 0.4 },
  },
  shaw: {
    tl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.05, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    br: { scale: 1.05, dx: 0.0, dy: 0.4 },
  },
  brooks: {
    tl: { scale: 1.08, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.08, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.08, dx: 0.0, dy: 0.4 },
    br: { scale: 1.08, dx: 0.0, dy: 0.4 },
  },
  nair: {
    tl: { scale: 1.1, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.1, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.1, dx: 0.0, dy: 0.4 },
    br: { scale: 1.1, dx: 0.0, dy: 0.4 },
  },
  mercer: {
    tl: { scale: 1.1, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.1, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.1, dx: 0.0, dy: 0.4 },
    br: { scale: 1.1, dx: 0.0, dy: 0.4 },
  },
  delgado: {
    tl: { scale: 1.08, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.08, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.08, dx: 0.0, dy: 0.4 },
    br: { scale: 1.08, dx: 0.0, dy: 0.4 },
  },
  sato: {
    tl: { scale: 1.08, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.08, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.08, dx: 0.0, dy: 0.4 },
    br: { scale: 1.08, dx: 0.0, dy: 0.4 },
  },
  lindholm: {
    tl: { scale: 1.1, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.1, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.1, dx: 0.0, dy: 0.4 },
    br: { scale: 1.1, dx: 0.0, dy: 0.4 },
  },
  alvarez: {
    tl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.05, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.05, dx: -0.4, dy: 0.4 },
    br: { scale: 1.05, dx: 0.0, dy: 0.4 },
  },
  takahashi: {
    tl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.05, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.05, dx: 0.3, dy: 0.4 },
    br: { scale: 1.05, dx: 0.0, dy: 0.4 },
  },
  lindqvist: {
    tl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.05, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    br: { scale: 1.05, dx: 0.0, dy: 0.4 },
  },
  castellanos: {
    tl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.05, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    br: { scale: 1.05, dx: 0.0, dy: 0.4 },
  },
  gallagher: {
    tl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    tr: { scale: 1.05, dx: 0.0, dy: 0.4 },
    bl: { scale: 1.05, dx: 0.0, dy: 0.4 },
    br: { scale: 1.05, dx: 0.0, dy: 0.4 },
  },
};

function getSheetQuadrant(mood: CharacterMood): { col: 0 | 1; row: 0 | 1; key: QuadrantKey } {
  switch (mood) {
    case 'confident':
      return { col: 1, row: 0, key: 'tr' };
    case 'thinking':
    case 'sweating':
      return { col: 0, row: 1, key: 'bl' };
    case 'shocked':
    case 'breakdown':
      return { col: 1, row: 1, key: 'br' };
    case 'neutral':
    default:
      return { col: 0, row: 0, key: 'tl' };
  }
}

function getCalibratedSheetStyle(speakerId: SpeakerId, mood: CharacterMood) {
  const { col, row, key } = getSheetQuadrant(mood);
  const cal = SHEET_QUADRANT_CALIBRATION[speakerId]?.[key] ?? { scale: 1, dx: 0, dy: 0 };
  const scale = Math.max(1, cal.scale);
  const totalPct = 208 * scale;
  const quadPct = totalPct / 2;
  const bleedPct = 2.0 * scale;

  const baseLeft = -(col * quadPct + (quadPct - 100) / 2) + (col === 0 ? 0.5 * scale : -0.5 * scale);
  const baseTop = -(row * quadPct + (quadPct - 100) / 2) + (row === 0 ? 0.5 * scale : -0.5 * scale);

  const minLeft = col === 0 ? -(quadPct - 100 - bleedPct) : -(2 * quadPct - 100);
  const maxLeft = col === 0 ? 0 : -(quadPct + bleedPct);
  const minTop = row === 0 ? -(quadPct - 100 - bleedPct) : -(2 * quadPct - 100);
  const maxTop = row === 0 ? 0 : -(quadPct + bleedPct);

  const clampedLeft = Math.max(minLeft, Math.min(maxLeft, baseLeft + cal.dx));
  const clampedTop = Math.max(minTop, Math.min(maxTop, baseTop + cal.dy));

  return {
    width: `${totalPct.toFixed(2)}%`,
    height: `${totalPct.toFixed(2)}%`,
    maxWidth: 'none' as const,
    left: `${clampedLeft.toFixed(2)}%`,
    top: `${clampedTop.toFixed(2)}%`,
  };
}

export function CharacterPortrait({
  speakerId,
  mood = 'neutral',
  size = 'stage',
  className = '',
}: CharacterPortraitProps) {
  const [failedSheetUrl, setFailedSheetUrl] = useState<string | null>(null);
  const [failedPortraitUrl, setFailedPortraitUrl] = useState<string | null>(null);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const character = CHARACTERS[speakerId];

  if (speakerId === 'narrator') return null;

  const isBreakdown = mood === 'breakdown';
  const isShocked = mood === 'shocked';
  const isSweating = mood === 'sweating';
  const isAlexShout = speakerId === 'alex' && isShocked;

  const sheetUrl = character.expressionSheetUrl;
  const useSheet = Boolean(sheetUrl && failedSheetUrl !== sheetUrl);
  const fallbackPortraitUrl = character.portraitUrl;
  const useSinglePortrait = Boolean(!useSheet && fallbackPortraitUrl && failedPortraitUrl !== fallbackPortraitUrl);

  const activeAssetUrl = useSheet ? sheetUrl : useSinglePortrait ? fallbackPortraitUrl : undefined;
  const isAssetReady = Boolean(
    activeAssetUrl && (decodedPortraitUrls.has(activeAssetUrl) || loadedUrl === activeAssetUrl)
  );

  const sheetStyle = getCalibratedSheetStyle(speakerId, mood);

  // Square containers prevent any horizontal/vertical stretching of the 1:1 expression quadrants
  const containerDimensions =
    size === 'avatar'
      ? 'relative h-12 w-12 shrink-0 rounded-md overflow-hidden border border-slate-700'
      : size === 'cutin'
        ? 'relative h-full w-full overflow-hidden'
        : 'relative h-[196px] w-[196px] sm:h-[310px] sm:w-[310px]';

  const frameBorderTone = isAlexShout
    ? 'border-red-400/70 shadow-[0_0_32px_rgba(239,68,68,0.45),0_18px_45px_rgba(0,0,0,0.75)]'
    : isBreakdown
      ? 'border-red-500/55 shadow-[0_0_30px_rgba(220,38,38,0.4),0_18px_45px_rgba(0,0,0,0.75)]'
      : 'border-amber-400/35 shadow-[0_18px_45px_rgba(0,0,0,0.7)]';

  const moodFilter = isBreakdown
    ? 'contrast-115 saturate-90'
    : isAlexShout
      ? 'contrast-110 brightness-105'
      : '';

  const showFloatingSweatdrop =
    size === 'stage' && isSweating && !character.hasBakedSweatdrop;

  const showImpactLines =
    size === 'stage' && (isBreakdown || (isShocked && !isAlexShout));

  return (
    <div
      className={`${containerDimensions} ${isBreakdown ? 'animate-witness-breakdown' : ''} ${className}`}
    >
      {useSheet && sheetUrl ? (
        <div
          className={`relative h-full w-full overflow-hidden ${
            size === 'stage' ? `rounded-t-xl border-x border-t ${frameBorderTone}` : ''
          } bg-[#0f172a]`}
        >
          {/* Keyed per sheet URL + sync decode prevents browser from reusing outgoing speaker's bitmap */}
          <img
            key={sheetUrl}
            src={sheetUrl}
            alt={`${character.name} (${mood})`}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="sync"
            onLoad={() => {
              decodedPortraitUrls.add(sheetUrl);
              setLoadedUrl(sheetUrl);
            }}
            onError={() => setFailedSheetUrl(sheetUrl)}
            style={sheetStyle}
            className={`absolute select-none object-cover ${moodFilter} ${
              isAssetReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {size === 'stage' && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/35 to-transparent" />
          )}
        </div>
      ) : useSinglePortrait && fallbackPortraitUrl ? (
        <div
          className={`relative h-full w-full overflow-hidden ${
            size === 'stage' ? `rounded-t-xl border-x border-t ${frameBorderTone}` : ''
          } bg-slate-900/90`}
        >
          <img
            key={fallbackPortraitUrl}
            src={fallbackPortraitUrl}
            alt={character.name}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="sync"
            onLoad={() => {
              decodedPortraitUrls.add(fallbackPortraitUrl);
              setLoadedUrl(fallbackPortraitUrl);
            }}
            onError={() => setFailedPortraitUrl(fallbackPortraitUrl)}
            className={`h-full w-full object-cover object-top ${moodFilter} ${
              isAssetReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {size === 'stage' && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/40 to-transparent" />
          )}
        </div>
      ) : (
        <div className="relative flex h-full w-full items-end justify-center overflow-hidden rounded-t-xl border-x border-t border-amber-400/25 bg-gradient-to-b from-slate-800/85 to-slate-950/95 shadow-[0_18px_45px_rgba(0,0,0,0.65)]">
          <VectorAnimeCharacter speakerId={speakerId} mood={mood} />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0B1120] to-transparent" />
        </div>
      )}

      {/* Subtle anime sweatdrop overlay only for characters whose expression sheet doesn't bake sweatdrops */}
      {showFloatingSweatdrop && (
        <svg
          viewBox="0 0 36 48"
          className="pointer-events-none absolute right-5 top-6 h-9 w-7 drop-shadow-[0_2px_6px_rgba(14,165,233,0.85)]"
          aria-hidden="true"
        >
          <path
            d="M18 4 C24 16 30 24 30 33 C30 40 24.6 45 18 45 C11.4 45 6 40 6 33 C6 24 12 16 18 4 Z"
            fill="#38BDF8"
            stroke="#0C4A6E"
            strokeWidth="2.5"
          />
          <ellipse cx="14" cy="29" rx="3" ry="6" fill="#E0F2FE" opacity="0.85" />
        </svg>
      )}

      {/* Dramatic anime shock/breakdown impact spikes */}
      {showImpactLines && (
        <svg
          viewBox="0 0 120 40"
          className="pointer-events-none absolute -top-3 left-1/2 h-9 w-28 -translate-x-1/2 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]"
          aria-hidden="true"
        >
          <path
            d="M18 34 L6 8 M42 26 L36 4 M78 26 L84 4 M102 34 L114 8"
            stroke="#FBBF24"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
