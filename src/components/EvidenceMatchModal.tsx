import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  RotateCcw,
  RotateCw,
  Scissors,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getCaseDefinition } from '../data/caseRegistry';
import type { CaseId, EvidenceItem, PhysicalEvidenceMatch } from '../types/game';
import { audioEngine } from '../utils/audio';

interface EvidenceMatchModalProps {
  caseId: CaseId;
  open: boolean;
  matchDef: PhysicalEvidenceMatch | null;
  initialEvidenceId?: string | null;
  discoveredEvidenceIds: string[];
  alreadyMatched: boolean;
  onClose: () => void;
  onCompleteMatch: (matchDef: PhysicalEvidenceMatch) => void;
}

// Shared jagged tear contour (x from 140 to 460, y around 176) so top and bottom fragments interlock 1:1
const TEAR_POINTS: [number, number][] = [
  [140, 176],
  [164, 168],
  [184, 182],
  [208, 171],
  [234, 186],
  [258, 172],
  [284, 185],
  [308, 169],
  [334, 183],
  [360, 170],
  [386, 184],
  [412, 173],
  [436, 181],
  [460, 176],
];

const TOP_FRAGMENT_PATH = (() => {
  const start = `M 140 34 L 460 34 L 460 176`;
  const tearReverse = [...TEAR_POINTS]
    .reverse()
    .map(([x, y]) => `L ${x} ${y}`)
    .join(' ');
  return `${start} ${tearReverse} Z`;
})();

const BOTTOM_FRAGMENT_PATH = (() => {
  const tearForward = TEAR_POINTS.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  return `${tearForward} L 460 318 L 140 318 Z`;
})();

const SEAM_HIGHLIGHT_PATH = TEAR_POINTS.map(
  ([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`
).join(' ');

const SNAP_POS_TOLERANCE = 18;
const SNAP_ANGLE_TOLERANCE = 7;

export function EvidenceMatchModal({
  caseId,
  open,
  matchDef,
  initialEvidenceId = null,
  discoveredEvidenceIds,
  alreadyMatched,
  onClose,
  onCompleteMatch,
}: EvidenceMatchModalProps) {
  const caseDef = getCaseDefinition(caseId);
  const [stage, setStage] = useState<'pair' | 'align'>('pair');
  const [anchorEvidenceId, setAnchorEvidenceId] = useState<string | null>(null);
  const [wrongFeedback, setWrongFeedback] = useState<string | null>(null);

  // Movable lower fragment offset relative to exact locked seam (0, 0, 0 deg)
  const [offsetX, setOffsetX] = useState(56);
  const [offsetY, setOffsetY] = useState(74);
  const [angleDeg, setAngleDeg] = useState(-12);
  const [isLocked, setIsLocked] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const collectedItems = useMemo(
    () => caseDef.evidenceItems.filter((item) => discoveredEvidenceIds.includes(item.id)),
    [caseDef.evidenceItems, discoveredEvidenceIds]
  );

  // Reset modal state on open
  useEffect(() => {
    if (!open || !matchDef) return;
    setWrongFeedback(null);
    const validInitial =
      initialEvidenceId === matchDef.topEvidenceId || initialEvidenceId === matchDef.bottomEvidenceId
        ? initialEvidenceId
        : matchDef.topEvidenceId;
    setAnchorEvidenceId(validInitial);

    if (alreadyMatched) {
      setStage('align');
      setOffsetX(0);
      setOffsetY(0);
      setAngleDeg(0);
      setIsLocked(true);
    } else {
      setStage('pair');
      setOffsetX(52);
      setOffsetY(68);
      setAngleDeg(-12);
      setIsLocked(false);
    }
  }, [open, matchDef, initialEvidenceId, alreadyMatched]);

  const checkSnapAndUpdate = useCallback(
    (nextX: number, nextY: number, nextAngle: number) => {
      const clampedX = Math.max(-135, Math.min(135, nextX));
      const clampedY = Math.max(-24, Math.min(115, nextY));
      const clampedAngle = Math.max(-36, Math.min(36, nextAngle));

      if (
        !isLocked &&
        Math.abs(clampedX) <= SNAP_POS_TOLERANCE &&
        Math.abs(clampedY) <= SNAP_POS_TOLERANCE &&
        Math.abs(clampedAngle) <= SNAP_ANGLE_TOLERANCE
      ) {
        setOffsetX(0);
        setOffsetY(0);
        setAngleDeg(0);
        setIsLocked(true);
        audioEngine.playEvidenceChime();
        return;
      }

      setOffsetX(clampedX);
      setOffsetY(clampedY);
      setAngleDeg(clampedAngle);
    },
    [isLocked]
  );

  // Keyboard arrow / rotate accessibility during alignment
  useEffect(() => {
    if (!open || stage !== 'align' || isLocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        checkSnapAndUpdate(offsetX - 8, offsetY, angleDeg);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        checkSnapAndUpdate(offsetX + 8, offsetY, angleDeg);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        checkSnapAndUpdate(offsetX, offsetY - 8, angleDeg);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        checkSnapAndUpdate(offsetX, offsetY + 8, angleDeg);
      } else if (e.key === 'q' || e.key === 'Q' || e.key === '[') {
        e.preventDefault();
        checkSnapAndUpdate(offsetX, offsetY, angleDeg - 3);
      } else if (e.key === 'e' || e.key === 'E' || e.key === ']') {
        e.preventDefault();
        checkSnapAndUpdate(offsetX, offsetY, angleDeg + 3);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [angleDeg, checkSnapAndUpdate, isLocked, offsetX, offsetY, open, stage]);

  if (!open || !matchDef) return null;

  const anchorItem = collectedItems.find((e) => e.id === anchorEvidenceId) ?? null;
  const expectedPartnerId =
    anchorEvidenceId === matchDef.topEvidenceId ? matchDef.bottomEvidenceId : matchDef.topEvidenceId;
  const candidatePartners = collectedItems.filter((e) => e.id !== anchorEvidenceId);

  const dist = Math.hypot(offsetX, offsetY);
  const angleErr = Math.abs(angleDeg);
  const alignmentStatus = isLocked
    ? 'SEAM ALIGNED · PHYSICAL MATCH VERIFIED'
    : dist <= 42 && angleErr <= 12
      ? 'NEAR SEAM — FINE-TUNE POSITION & ANGLE'
      : 'DRAG OR NUDGE LOWER FRAGMENT TO ALIGN TEAR EDGES';

  const handleSelectPartner = (item: EvidenceItem) => {
    audioEngine.playClick();
    if (item.id === expectedPartnerId) {
      setWrongFeedback(null);
      setStage('align');
      audioEngine.playEvidenceChime();
    } else {
      setWrongFeedback(matchDef.wrongPairFeedback);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGGElement>) => {
    if (isLocked || !svgRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: offsetX,
      origY: offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const scaleX = 600 / rect.width;
    const scaleY = 390 / rect.height;
    const dx = (e.clientX - dragRef.current.startClientX) * scaleX;
    const dy = (e.clientY - dragRef.current.startClientY) * scaleY;
    checkSnapAndUpdate(dragRef.current.origX + dx, dragRef.current.origY + dy, angleDeg);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGGElement>) => {
    if (dragRef.current && dragRef.current.pointerId === e.pointerId) {
      dragRef.current = null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 p-2 sm:p-5 backdrop-blur-sm">
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-amber-500/50 bg-[#0B1220] shadow-[0_24px_80px_rgba(0,0,0,0.88)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-[#070B12] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-300">
              <Scissors className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                {matchDef.title}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">{matchDef.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0"
          >
            <X className="h-4 w-4" />
            Close
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          {stage === 'pair' ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-[#070B13] p-4">
                <p className="font-mono text-[11px] font-bold tracking-wider text-amber-400 uppercase">
                  Step 1 · Select Matching Evidence
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-200">
                  Selected base evidence:{' '}
                  <span className="font-bold text-white">
                    {anchorItem?.title ?? 'Physical Fragment'}
                  </span>
                  . Choose the second evidence item from your Case File to compare against its jagged
                  tear edge.
                </p>
              </div>

              {wrongFeedback && (
                <div className="rounded-lg border border-amber-500/45 bg-amber-950/35 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200">
                  {wrongFeedback}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {candidatePartners.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPartner(item)}
                    className="flex min-h-[68px] flex-col justify-between rounded-xl border border-slate-700 bg-slate-950/90 p-3 text-left transition-colors hover:border-amber-400 hover:bg-slate-900"
                  >
                    <span className="font-mono text-[10px] text-slate-400">{item.category}</span>
                    <span className="mt-1 font-display text-xs sm:text-sm font-bold text-white leading-snug">
                      {item.shortTitle}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {/* Status Readout Strip */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2 ${
                  isLocked
                    ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-200'
                    : 'border-amber-500/40 bg-slate-950/90 text-amber-200'
                }`}
              >
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-wide">
                  {isLocked && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                  {alignmentStatus}
                </span>
                {!isLocked && (
                  <span className="font-mono text-[11px] text-slate-300">
                    Tilt: {angleDeg > 0 ? `+${angleDeg}°` : `${angleDeg}°`}
                  </span>
                )}
              </div>

              {/* Backlit Forensic Cutting Mat SVG */}
              <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-[#07101C]">
                <svg
                  ref={svgRef}
                  viewBox="0 0 600 390"
                  className="block w-full h-auto select-none touch-none"
                  role="img"
                  aria-label="Interactive forensic tear-edge matching mat"
                >
                  <defs>
                    <pattern id="forensicGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path
                        d="M 24 0 L 0 0 0 24"
                        fill="none"
                        stroke="rgba(148, 163, 184, 0.14)"
                        strokeWidth="1"
                      />
                    </pattern>
                    <filter id="paperShadow" x="-10%" y="-10%" width="125%" height="125%">
                      <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000000" floodOpacity="0.55" />
                    </filter>
                  </defs>

                  {/* Cutting mat background & scale markers */}
                  <rect x="0" y="0" width="600" height="390" fill="#07101C" />
                  <rect x="0" y="0" width="600" height="390" fill="url(#forensicGrid)" />
                  <text
                    x="18"
                    y="24"
                    fill="rgba(148,163,184,0.65)"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    FORENSIC LIGHT TABLE · 1:1 FIBER SEAM COMPARISON
                  </text>

                  {/* Subtle dashed guide rail along the seam zone */}
                  {!isLocked && (
                    <line
                      x1="120"
                      y1="176"
                      x2="480"
                      y2="176"
                      stroke="rgba(245, 158, 11, 0.28)"
                      strokeWidth="1.2"
                      strokeDasharray="6 6"
                    />
                  )}

                  {/* Stationary Top Fragment: Torn Lockout Tag #LOTO-912 */}
                  <g filter="url(#paperShadow)">
                    <path
                      d={TOP_FRAGMENT_PATH}
                      fill="#FACC15"
                      stroke="#A16207"
                      strokeWidth="2"
                    />
                    {/* Grommet hole */}
                    <circle cx="300" cy="54" r="10" fill="#0B1220" stroke="#713F12" strokeWidth="3" />
                    {/* Header stripe */}
                    <rect x="156" y="72" width="288" height="28" rx="3" fill="#0F172A" />
                    <text
                      x="300"
                      y="91"
                      textAnchor="middle"
                      fill="#FDE047"
                      fontSize="14"
                      fontWeight="800"
                      fontFamily="monospace"
                    >
                      DANGER · DO NOT OPERATE
                    </text>
                    <text
                      x="300"
                      y="124"
                      textAnchor="middle"
                      fill="#1E293B"
                      fontSize="16"
                      fontWeight="800"
                      fontFamily="monospace"
                    >
                      LOCKOUT TAG #LOTO-912
                    </text>
                    <text
                      x="300"
                      y="146"
                      textAnchor="middle"
                      fill="#334155"
                      fontSize="12"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      ISOLATION POINT: QUENCH VALVE QV-912
                    </text>
                  </g>

                  {/* Movable Bottom Fragment: Unsigned Threat Slip */}
                  <g
                    transform={`translate(${offsetX} ${offsetY}) rotate(${angleDeg} 300 242)`}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className={isLocked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}
                    filter="url(#paperShadow)"
                  >
                    <path
                      d={BOTTOM_FRAGMENT_PATH}
                      fill="#FEF08A"
                      stroke={isLocked ? '#10B981' : '#CA8A04'}
                      strokeWidth="2"
                    />
                    {/* Faint thermal slip overlay box */}
                    <rect
                      x="158"
                      y="202"
                      width="284"
                      height="96"
                      rx="3"
                      fill="#F8FAFC"
                      stroke="#CBD5E1"
                      strokeWidth="1.2"
                    />
                    <text
                      x="300"
                      y="228"
                      textAnchor="middle"
                      fill="#0F172A"
                      fontSize="12"
                      fontWeight="800"
                      fontFamily="monospace"
                    >
                      LEAVE QV-912 ALONE TONIGHT
                    </text>
                    <text
                      x="300"
                      y="251"
                      textAnchor="middle"
                      fill="#334155"
                      fontSize="11.5"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      OR YOUR BADGE LOGS GO TO HR
                    </text>
                    <text
                      x="300"
                      y="278"
                      textAnchor="middle"
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      APEX CRIB STOCK · BOTTOM TEAR STRIP
                    </text>
                  </g>

                  {/* Interlocking Seam Glow when Locked */}
                  {isLocked && (
                    <g>
                      <path
                        d={SEAM_HIGHLIGHT_PATH}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <rect
                        x="182"
                        y="336"
                        width="236"
                        height="34"
                        rx="6"
                        fill="#064E3B"
                        stroke="#34D399"
                        strokeWidth="1.5"
                      />
                      <text
                        x="300"
                        y="358"
                        textAnchor="middle"
                        fill="#ECFDF5"
                        fontSize="12"
                        fontWeight="800"
                        fontFamily="monospace"
                      >
                        100% TEAR-EDGE FIBER MATCH
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              {/* Compact Mobile/Keyboard Fine Controls OR Confirm Action */}
              {!isLocked ? (
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-800 bg-[#070B13] p-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Move fragment left"
                      onClick={() => {
                        audioEngine.playClick();
                        checkSnapAndUpdate(offsetX - 10, offsetY, angleDeg);
                      }}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-slate-100 hover:border-amber-400"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move fragment up"
                      onClick={() => {
                        audioEngine.playClick();
                        checkSnapAndUpdate(offsetX, offsetY - 10, angleDeg);
                      }}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-slate-100 hover:border-amber-400"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move fragment down"
                      onClick={() => {
                        audioEngine.playClick();
                        checkSnapAndUpdate(offsetX, offsetY + 10, angleDeg);
                      }}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-slate-100 hover:border-amber-400"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move fragment right"
                      onClick={() => {
                        audioEngine.playClick();
                        checkSnapAndUpdate(offsetX + 10, offsetY, angleDeg);
                      }}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-slate-100 hover:border-amber-400"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        checkSnapAndUpdate(offsetX, offsetY, angleDeg - 3);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-100 hover:border-amber-400"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Tilt Left
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        checkSnapAndUpdate(offsetX, offsetY, angleDeg + 3);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-100 hover:border-amber-400"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      Tilt Right
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setOffsetX(52);
                        setOffsetY(68);
                        setAngleDeg(-12);
                      }}
                      className="inline-flex min-h-[44px] items-center rounded-md border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-slate-300 hover:border-slate-500 hover:text-white"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/45 bg-emerald-950/30 p-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] font-bold text-emerald-300 uppercase">
                      {matchDef.findingLabel}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-slate-200">{matchDef.findingDetail}</p>
                  </div>
                  {!alreadyMatched ? (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        onCompleteMatch(matchDef);
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-emerald-500 px-4 py-2 font-display text-xs sm:text-sm font-extrabold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0"
                    >
                      Log Verified Match
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        onClose();
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-emerald-400/60 bg-emerald-950/60 px-4 py-2 font-display text-xs sm:text-sm font-bold text-emerald-200 hover:bg-emerald-900/60 whitespace-nowrap shrink-0"
                    >
                      Done
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
