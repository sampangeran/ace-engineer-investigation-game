import { useState } from 'react';
import { CHARACTERS } from '../data/cast';
import { getCaseDefinition } from '../data/caseRegistry';
import type {
  CaseId,
  DialogueLine,
  SavedProgress,
  SceneHotspot,
  TalkTopic,
  ZoneId,
} from '../types/game';
import { audioEngine } from '../utils/audio';
import { CharacterPortrait } from './CharacterPortrait';
import { DialogueBox } from './DialogueBox';

interface InvestigationViewProps {
  caseId?: CaseId;
  investigationPhase?: 1 | 2 | 3;
  progress: SavedProgress;
  activeZoneId: ZoneId;
  inspectedHotspotIds: string[];
  readTalkTopicIds: string[];
  activeDialogue: DialogueLine[] | null;
  dialogueIndex: number;
  onAdvanceDialogue: () => void;
  onInspectHotspot: (hotspot: SceneHotspot) => void;
  onSelectTalkTopic: (topic: TalkTopic) => void;
  onMoveZone: (zoneId: ZoneId) => void;
  onOpenWitnessPresent?: () => void;
  availableEvidenceMatchId?: string | null;
  onOpenEvidenceMatch?: (matchId: string) => void;
  suppressKeyboard?: boolean;
  typingPaused?: boolean;
}

type InvestigationMode = 'examine' | 'talk' | 'move';

export function InvestigationView({
  caseId = 'case-01',
  investigationPhase = 1,
  progress,
  activeZoneId,
  inspectedHotspotIds,
  readTalkTopicIds,
  activeDialogue,
  dialogueIndex,
  onAdvanceDialogue,
  onInspectHotspot,
  onSelectTalkTopic,
  onMoveZone,
  onOpenWitnessPresent,
  availableEvidenceMatchId = null,
  onOpenEvidenceMatch,
  suppressKeyboard = false,
  typingPaused = false,
}: InvestigationViewProps) {
  const [mode, setMode] = useState<InvestigationMode>('examine');
  const caseDef = getCaseDefinition(caseId);
  const phaseZones = caseDef.zones.filter(
    (z) => (z.investigationPhase ?? 1) === investigationPhase
  );
  const zone =
    caseDef.zones.find((z) => z.id === activeZoneId) ??
    phaseZones[0] ??
    caseDef.zones[0];
  const currentLine = activeDialogue ? activeDialogue[dialogueIndex] : null;
  const npc = CHARACTERS[zone.presentNpcId];
  const canPresentToWitness = Boolean(
    onOpenWitnessPresent &&
      progress.discoveredEvidenceIds.length > 0 &&
      (zone.presentReactions?.length || zone.defaultPresentFallback?.length)
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-2.5 sm:gap-3 px-2.5 sm:px-4 pb-4 sm:pb-5 pt-2.5 sm:pt-3">
      {/* Main Interactive Plant Stage (4:3 on phones, exact 16:9 on desktop for 1:1 hotspot alignment) */}
      <div className="relative mx-auto aspect-[4/3] sm:aspect-[16/9] min-h-[280px] sm:min-h-0 max-w-[996px] w-full overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950 shadow-[0_18px_50px_rgba(0,0,0,0.65)]">
        {/* Plant Zone Backdrop */}
        <img
          src={zone.backdropImage}
          alt={zone.name}
          referrerPolicy="no-referrer"
          style={{ objectPosition: zone.objectPosition }}
          className={`h-full w-full object-cover transition-all duration-300 ${
            zone.backdropFilterClass ?? ''
          } ${
            currentLine || mode === 'talk' ? 'brightness-75' : 'brightness-95'
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090E1A]/90 via-transparent to-[#090E1A]/50" />

        {/* Subtle Top-Left Zone Banner */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 sm:left-4 sm:top-3.5 z-10 rounded-md border border-slate-700/80 bg-slate-950/85 px-2.5 py-1.5 sm:px-3.5 sm:py-2 backdrop-blur-sm">
          <p className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-wider text-amber-400">
            {`INVESTIGATION · ${zone.shortName.toUpperCase()}`}
          </p>
        </div>

        {/* Point-and-Click Interactive Pinpoint Hotspots (Anchored directly on drawn equipment) */}
        {!currentLine && mode === 'examine' && (
          <div className="absolute inset-0 z-20">
            {zone.hotspots.map((hotspot) => {
              const isInspected = inspectedHotspotIds.includes(hotspot.id);
              const clampedX = Math.max(7, Math.min(93, hotspot.xPercent));
              const clampedY = Math.max(12, Math.min(90, hotspot.yPercent));
              const isLeftEdge = clampedX <= 26;
              const isRightEdge = clampedX >= 74;
              const isTopEdge = clampedY <= 24;
              const labelPlacement = isLeftEdge
                ? 'left-full ml-2 top-1/2 -translate-y-1/2'
                : isRightEdge
                  ? 'right-full mr-2 top-1/2 -translate-y-1/2'
                  : isTopEdge
                    ? 'top-full mt-2 left-1/2 -translate-x-1/2'
                    : 'bottom-full mb-2 left-1/2 -translate-x-1/2';

              return (
                <button
                  key={hotspot.id}
                  type="button"
                  aria-label={hotspot.label}
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.playClick();
                    onInspectHotspot(hotspot);
                  }}
                  style={{ left: `${clampedX}%`, top: `${clampedY}%` }}
                  className="group absolute z-10 hover:z-30 focus-visible:z-30 -translate-x-1/2 -translate-y-1/2 flex min-h-[40px] min-w-[40px] items-center justify-center p-2.5 focus-visible:outline-none touch-manipulation"
                >
                  {/* Pinpoint Anchor Reticle directly on the drawn object */}
                  <span
                    className={`relative flex h-4 w-4 sm:h-4.5 sm:w-4.5 items-center justify-center rounded-full border-2 shadow-[0_0_14px_rgba(0,0,0,0.9)] transition-transform group-hover:scale-125 group-focus-visible:scale-125 group-focus-visible:ring-2 group-focus-visible:ring-amber-300/80 group-active:scale-95 ${
                      isInspected
                        ? 'border-emerald-300 bg-emerald-500/35 shadow-emerald-400/50'
                        : 'border-amber-300 bg-amber-400/35 shadow-amber-400/70'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isInspected ? 'bg-emerald-300' : 'bg-amber-300'
                      }`}
                    />
                  </span>

                  {/* Hover-Only Edge-Aware Label Tag extending inward from the pinpoint */}
                  <div
                    className={`pointer-events-none absolute ${labelPlacement} z-30 flex min-h-[34px] sm:min-h-[38px] max-w-[148px] sm:max-w-[210px] items-center rounded-lg border px-2.5 py-1 sm:px-3 sm:py-1.5 text-left shadow-[0_8px_24px_rgba(0,0,0,0.82)] opacity-0 scale-95 transition-[opacity,transform] duration-150 group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 ${
                      isInspected
                        ? 'border-emerald-400/70 bg-slate-950/95 text-emerald-200'
                        : 'border-amber-400 bg-slate-950/95 text-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-display text-[10.5px] sm:text-xs font-bold leading-tight sm:whitespace-nowrap">
                        {hotspot.label}
                      </p>
                      {isInspected && (
                        <p className="hidden sm:block font-mono text-[9.5px] text-emerald-300/80 whitespace-nowrap">
                          Checked
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Present Character Portrait (During Dialogue or Talk Mode) */}
        {(currentLine || mode === 'talk') && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center">
            {currentLine ? (
              currentLine.speakerId !== 'narrator' && (
                <CharacterPortrait
                  speakerId={currentLine.speakerId}
                  mood={currentLine.mood ?? 'neutral'}
                  size="stage"
                />
              )
            ) : (
              <CharacterPortrait speakerId={zone.presentNpcId} mood="neutral" size="stage" />
            )}
          </div>
        )}
      </div>

      {/* Lower Ace Attorney Console: Either Active Dialogue OR Examine/Talk/Move Controls */}
      {currentLine ? (
        <DialogueBox
          key={currentLine.id}
          line={currentLine}
          onAdvance={onAdvanceDialogue}
          keyboardEnabled={!suppressKeyboard}
          paused={typingPaused}
        />
      ) : (
        <div className="rounded-xl border border-slate-800 bg-[#0B1220] p-3 sm:p-4 shadow-lg">
          {/* Action Mode Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5 sm:pb-3">
            <div
              className={`grid w-full sm:w-auto ${
                canPresentToWitness ? 'grid-cols-2 sm:flex' : 'grid-cols-3 sm:flex'
              } items-center gap-1.5 rounded-lg bg-slate-900 p-1`}
            >
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setMode('examine');
                }}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-md px-2.5 sm:px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'examine'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                Examine
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setMode('talk');
                }}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-md px-2.5 sm:px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'talk'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="truncate">Talk · {npc.name.split(' ')[0]}</span>
              </button>
              {canPresentToWitness && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    onOpenWitnessPresent?.();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-amber-500/45 bg-amber-950/35 px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-amber-200 transition-colors hover:border-amber-400 hover:bg-amber-900/45 whitespace-nowrap shrink-0"
                >
                  Present
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setMode('move');
                }}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-md px-2.5 sm:px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'move'
                    ? 'bg-indigo-500 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                Move
              </button>
            </div>

            {availableEvidenceMatchId && onOpenEvidenceMatch && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onOpenEvidenceMatch(availableEvidenceMatchId);
                }}
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center rounded-md border border-emerald-400/60 bg-emerald-950/45 px-3.5 py-2 font-display text-xs font-bold text-emerald-200 transition-colors hover:border-emerald-300 hover:bg-emerald-900/50 whitespace-nowrap shrink-0"
              >
                Match Torn Evidence
              </button>
            )}
          </div>

          {/* Active Mode Panel Body */}
          <div className="mt-3">
            {mode === 'examine' && (
              <p className="text-xs sm:text-sm text-slate-300">
                Tap objects in the scene to examine them.
              </p>
            )}

            {mode === 'talk' && (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-400">
                  Speaking with <span className="font-semibold text-white">{npc.name}</span>
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {zone.talkTopics.map((topic) => {
                    const isRead = readTalkTopicIds.includes(topic.id);
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => {
                          audioEngine.playClick();
                          onSelectTalkTopic(topic);
                        }}
                        className={`flex min-h-[52px] items-start justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                          isRead
                            ? 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500'
                            : 'border-sky-500/50 bg-sky-950/30 text-white hover:border-sky-400 hover:bg-sky-900/40'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold leading-snug">{topic.label}</p>
                          <p
                            className={`mt-1 font-mono text-[10px] ${
                              isRead ? 'text-emerald-400/80' : 'text-sky-300'
                            }`}
                          >
                            {isRead ? 'Reviewed' : 'New topic'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {mode === 'move' && (() => {
              const accessibleZones = phaseZones.filter(
                (targetZone) =>
                  targetZone.id === activeZoneId || caseDef.isZoneUnlocked(targetZone, progress)
              );
              return (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {accessibleZones.map((targetZone) => {
                      const isCurrent = targetZone.id === activeZoneId;
                      return (
                        <button
                          key={targetZone.id}
                          type="button"
                          disabled={isCurrent}
                          onClick={() => {
                            audioEngine.playClick();
                            setMode('examine');
                            onMoveZone(targetZone.id);
                          }}
                          className={`flex min-h-[64px] flex-col justify-between rounded-lg border p-3.5 text-left transition-colors ${
                            isCurrent
                              ? 'border-amber-400/60 bg-amber-950/25 text-amber-200 cursor-default'
                              : 'border-slate-700 bg-slate-900/90 text-white hover:border-indigo-400 hover:bg-slate-800'
                          }`}
                        >
                          <span className="font-display text-sm font-bold">{targetZone.name}</span>
                          {isCurrent && (
                            <p className="mt-1 text-xs text-amber-300/80">Current location</p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {accessibleZones.length === 1 && (
                    <p className="text-xs text-slate-400">
                      Explore this area to open further access.
                    </p>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
