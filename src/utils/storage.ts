import type { CaseId, LabEquipmentId, SavedProgress, SpeakerId, ZoneId } from '../types/game';

const LEGACY_STORAGE_KEY = 'turnabout_catalysis_save_v1';
const CAMPAIGN_META_KEY = 'turnabout_catalysis_campaign_v1';
const AUDIO_SETTINGS_KEY = 'turnabout_catalysis_audio_v1';

export interface AudioSettings {
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  musicMuted: boolean;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  musicVolume: 0.75,
  sfxVolume: 0.85,
  muted: false,
  musicMuted: false,
};

function clampUnit(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, value));
}

export function loadAudioSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(AUDIO_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      musicVolume: clampUnit(parsed.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume),
      sfxVolume: clampUnit(parsed.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume),
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : DEFAULT_AUDIO_SETTINGS.muted,
      musicMuted:
        typeof parsed.musicMuted === 'boolean'
          ? parsed.musicMuted
          : DEFAULT_AUDIO_SETTINGS.musicMuted,
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

export function saveAudioSettings(settings: AudioSettings): void {
  try {
    const clean: AudioSettings = {
      musicVolume: clampUnit(settings.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume),
      sfxVolume: clampUnit(settings.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume),
      muted: Boolean(settings.muted),
      musicMuted: Boolean(settings.musicMuted),
    };
    localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage errors in restricted sandboxes
  }
}

interface CampaignMeta {
  bestRanks: Partial<Record<CaseId, 'S' | 'A' | 'B'>>;
  introducedEquipmentIds?: LabEquipmentId[];
}

const VALID_LAB_EQUIPMENT_IDS: readonly LabEquipmentId[] = ['gcms', 'assays', 'ftir', 'workbench'];

function readCampaignMeta(): CampaignMeta {
  try {
    const rawMeta = localStorage.getItem(CAMPAIGN_META_KEY);
    if (rawMeta) {
      const parsed = JSON.parse(rawMeta) as Partial<CampaignMeta>;
      const validEquipment = Array.isArray(parsed?.introducedEquipmentIds)
        ? parsed.introducedEquipmentIds.filter((id): id is LabEquipmentId =>
            VALID_LAB_EQUIPMENT_IDS.includes(id as LabEquipmentId)
          )
        : [];
      return {
        bestRanks: parsed?.bestRanks ? { ...parsed.bestRanks } : {},
        introducedEquipmentIds: Array.from(new Set(validEquipment)),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { bestRanks: {}, introducedEquipmentIds: [] };
}

function writeCampaignMeta(meta: CampaignMeta): void {
  try {
    localStorage.setItem(CAMPAIGN_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage errors
  }
}

export function loadIntroducedEquipmentIds(): LabEquipmentId[] {
  return readCampaignMeta().introducedEquipmentIds ?? [];
}

export function markEquipmentIntroduced(id: LabEquipmentId): LabEquipmentId[] {
  const meta = readCampaignMeta();
  const nextIds = Array.from(new Set<LabEquipmentId>([...(meta.introducedEquipmentIds ?? []), id]));
  writeCampaignMeta({
    ...meta,
    introducedEquipmentIds: nextIds,
  });
  return nextIds;
}

function getCaseStorageKey(caseId: CaseId): string {
  return `turnabout_catalysis_save_${caseId}`;
}

function rankOrder(rank?: 'S' | 'A' | 'B'): number {
  if (rank === 'S') return 3;
  if (rank === 'A') return 2;
  if (rank === 'B') return 1;
  return 0;
}

function mergeBestRank(
  a?: 'S' | 'A' | 'B',
  b?: 'S' | 'A' | 'B'
): 'S' | 'A' | 'B' | undefined {
  return rankOrder(a) >= rankOrder(b) ? a : b;
}

export function loadCampaignRanks(): Partial<Record<CaseId, 'S' | 'A' | 'B'>> {
  const ranks: Partial<Record<CaseId, 'S' | 'A' | 'B'>> = {};
  try {
    const meta = readCampaignMeta();
    Object.assign(ranks, meta.bestRanks);
    // Backfill from individual saves or legacy Case 01 save
    for (const cid of ['case-01', 'case-02', 'case-03', 'case-04'] as CaseId[]) {
      const save = loadSavedProgress(cid);
      if (save?.bestRank) {
        ranks[cid] = mergeBestRank(ranks[cid], save.bestRank);
      }
    }
  } catch {
    // Ignore storage errors
  }
  return ranks;
}

export function emitCampaignSync(
  ranks?: Partial<Record<CaseId, 'S' | 'A' | 'B'>>,
  latestCase?: { caseId: CaseId; rank: 'S' | 'A' | 'B' }
): void {
  try {
    if (typeof window === 'undefined' || !window.parent || window.parent === window) {
      return;
    }
    const bestRanks = ranks ?? loadCampaignRanks();
    window.parent.postMessage(
      {
        type: 'torche:ace-engineer:campaign-sync',
        source: 'ace-engineer',
        bestRanks,
        ...(latestCase ? { latestCase } : {}),
      },
      window.location.origin
    );
  } catch {
    // Ignore cross-frame messaging errors in restricted sandboxes
  }
}

export function recordCaseRank(caseId: CaseId, rank: 'S' | 'A' | 'B'): void {
  try {
    const meta = readCampaignMeta();
    const ranks = loadCampaignRanks();
    const nextRank = mergeBestRank(ranks[caseId], rank);
    if (nextRank) {
      ranks[caseId] = nextRank;
    }
    writeCampaignMeta({
      ...meta,
      bestRanks: ranks,
    });
    emitCampaignSync(ranks, { caseId, rank });
  } catch {
    // Ignore storage errors
  }
}

export function isCaseUnlocked(caseId: CaseId): boolean {
  if (caseId === 'case-01') return true;
  const ranks = loadCampaignRanks();
  if (caseId === 'case-02') {
    return Boolean(ranks['case-01']);
  }
  if (caseId === 'case-03') {
    return Boolean(ranks['case-02']);
  }
  if (caseId === 'case-04') {
    return Boolean(ranks['case-03']);
  }
  return false;
}

export function loadSavedProgress(caseId: CaseId = 'case-01'): SavedProgress | null {
  try {
    const raw = localStorage.getItem(getCaseStorageKey(caseId));
    if (raw) {
      const parsed = JSON.parse(raw) as SavedProgress;
      if (parsed && typeof parsed.screen === 'string') {
        return { ...parsed, caseId };
      }
    }

    // Seamless one-time migration from legacy Case 01 save
    if (caseId === 'case-01') {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw) as SavedProgress;
        if (legacy && typeof legacy.screen === 'string') {
          const migrated: SavedProgress = { ...legacy, caseId: 'case-01' };
          localStorage.setItem(getCaseStorageKey('case-01'), JSON.stringify(migrated));
          if (migrated.bestRank) {
            recordCaseRank('case-01', migrated.bestRank);
          }
          return migrated;
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    const caseId: CaseId = progress.caseId ?? 'case-01';
    const stamped: SavedProgress = { ...progress, caseId };
    localStorage.setItem(getCaseStorageKey(caseId), JSON.stringify(stamped));
    if (stamped.bestRank) {
      recordCaseRank(caseId, stamped.bestRank);
    }
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

function getInitialZoneForCase(caseId: CaseId): ZoneId {
  if (caseId === 'case-04') return 'c4_polymer_deck';
  if (caseId === 'case-03') return 'c3_scrubber_deck';
  return caseId === 'case-02' ? 'c2_tower_deck' : 'reactor_bay';
}

export function createInitialProgress(
  caseId: CaseId = 'case-01',
  bestRank?: 'S' | 'A' | 'B'
): SavedProgress {
  const skipIntros = caseId === 'case-02' || caseId === 'case-03' || caseId === 'case-04';
  return {
    caseId,
    investigationPhase: 1,
    screen: 'STORY_PROLOGUE',
    activeZone: getInitialZoneForCase(caseId),
    discoveredEvidenceIds: [],
    inspectedHotspotIds: [],
    readTalkTopicIds: [],
    foundInspectionClueIds: [],
    completedAssayIds: [],
    ftirRan: false,
    flaggedFtirBandIds: [],
    workbenchOverlayRan: false,
    flaggedHardwareIds: [],
    flaggedDiscrepancyIds: [],
    chromatogramRan: false,
    flaggedPeakIds: [],
    crossReferencedMsdsIds: [],
    inspectedPidIds: [],
    seenTutorials: {
      investigation: skipIntros,
      forensicLab: skipIntros,
      crossExamination: skipIntros,
    },
    seenSpotlights: {
      inspect3d: skipIntros,
      gcms: skipIntros,
      msds: skipIntros,
      assays: caseId === 'case-03' || caseId === 'case-04',
      ftir: caseId === 'case-03' || caseId === 'case-04',
      crossExam: skipIntros,
    },
    metCharacterIds: ['alex', 'maya', 'sterling'],
    announcedZoneUnlockIds: [],
    presentedWitnessReactionIds: [],
    matchedEvidencePairIds: [],
    currentHearingIndex: 0,
    unlockedStatementIds: [],
    pressedStatementIds: [],
    credibility: 5,
    mistakesCount: 0,
    hintsUsed: 0,
    bestRank,
    savedAt: new Date().toISOString(),
  };
}

/**
 * Returns the deduplicated list of Case File characters met so far.
 * Alex, Maya, and Arthur Sterling are always logged from the start,
 * while Chair Clara Morales and Narrator are permanently excluded.
 */
export function deriveMetCharacters(progress: SavedProgress): SpeakerId[] {
  const met = new Set<SpeakerId>(['alex', 'maya', 'sterling']);
  for (const id of progress.metCharacterIds ?? []) {
    if (id !== 'narrator' && id !== 'judge') {
      met.add(id);
    }
  }

  const caseId: CaseId = progress.caseId ?? 'case-01';

  // Safe backfill strictly for legacy/mid-hearing saves that predate post-intro banner tracking
  if (caseId === 'case-01') {
    if (
      progress.discoveredEvidenceIds.includes('ev_sensor_log') ||
      progress.discoveredEvidenceIds.includes('ev_safety_report')
    ) {
      met.add('vance');
    }
    if (
      progress.discoveredEvidenceIds.includes('ev_gcms_report') ||
      progress.discoveredEvidenceIds.includes('ev_q4_bonus_memo')
    ) {
      met.add('rostova');
    }
    if (
      progress.screen === 'CROSS_EXAMINATION' ||
      progress.screen === 'HEARING_INTERMISSION' ||
      progress.screen === 'EPILOGUE_VERDICT' ||
      progress.screen === 'GAME_OVER'
    ) {
      met.add('vance');
      met.add('rostova');
    }
  } else if (caseId === 'case-03') {
    if (progress.discoveredEvidenceIds.includes('c3_ev_pid')) {
      met.add('delgado');
      met.add('lindholm');
    }
    if (progress.discoveredEvidenceIds.includes('c3_ev_strip_chart')) {
      met.add('brooks');
    }
    if (progress.discoveredEvidenceIds.includes('c3_ev_valve_tag')) {
      met.add('nair');
    }
    if (progress.discoveredEvidenceIds.includes('c3_ev_lab_dossier')) {
      met.add('sato');
    }
    if (progress.discoveredEvidenceIds.includes('c3_ev_liner_report')) {
      met.add('mercer');
    }
    if (
      progress.screen === 'CROSS_EXAMINATION' ||
      progress.screen === 'HEARING_INTERMISSION' ||
      progress.screen === 'MID_DIALOGUE' ||
      progress.screen === 'EPILOGUE_VERDICT' ||
      progress.screen === 'GAME_OVER'
    ) {
      met.add('delgado');
      met.add('lindholm');
      met.add('brooks');
      if ((progress.investigationPhase ?? 1) >= 2) {
        met.add('nair');
        met.add('sato');
      }
      if ((progress.investigationPhase ?? 1) >= 3 || progress.screen === 'EPILOGUE_VERDICT') {
        met.add('mercer');
      }
    }
  } else if (caseId === 'case-04') {
    if (progress.discoveredEvidenceIds.includes('c4_ev_shift_strip')) {
      met.add('alvarez');
    }
    if (progress.discoveredEvidenceIds.includes('c4_ev_flush_valve')) {
      met.add('takahashi');
    }
    if (progress.discoveredEvidenceIds.includes('c4_ev_qa_report')) {
      met.add('lindqvist');
    }
    if (progress.discoveredEvidenceIds.includes('c4_ev_keycard_log')) {
      met.add('gallagher');
    }
    if (
      progress.screen === 'CROSS_EXAMINATION' ||
      progress.screen === 'HEARING_INTERMISSION' ||
      progress.screen === 'MID_DIALOGUE' ||
      progress.screen === 'EPILOGUE_VERDICT' ||
      progress.screen === 'GAME_OVER'
    ) {
      met.add('alvarez');
      met.add('takahashi');
      met.add('castellanos');
      if ((progress.investigationPhase ?? 1) >= 2) {
        met.add('lindqvist');
        met.add('gallagher');
      }
    }
  } else {
    if (
      progress.discoveredEvidenceIds.includes('c2_ev_pid') ||
      progress.discoveredEvidenceIds.includes('c2_ev_flare_log')
    ) {
      met.add('okafor');
    }
    if (
      progress.discoveredEvidenceIds.includes('c2_ev_dcs_log') ||
      progress.discoveredEvidenceIds.includes('c2_ev_desalter_cert')
    ) {
      met.add('kovacs');
    }
    if (progress.discoveredEvidenceIds.includes('c2_ev_surface_gcms')) {
      met.add('hale');
    }
    if (
      progress.screen === 'CROSS_EXAMINATION' ||
      progress.screen === 'HEARING_INTERMISSION' ||
      progress.screen === 'MID_DIALOGUE' ||
      progress.screen === 'EPILOGUE_VERDICT' ||
      progress.screen === 'GAME_OVER'
    ) {
      met.add('okafor');
      met.add('kovacs');
      met.add('hale');
      if (progress.screen === 'EPILOGUE_VERDICT') {
        met.add('shaw');
      }
    }
  }

  return Array.from(met);
}

/**
 * Returns progressive zones whose unlock announcement has already been seen
 * (treating already-visited zones as already announced on legacy saves).
 */
export function deriveAnnouncedZoneUnlocks(progress: SavedProgress): ZoneId[] {
  const announced = new Set<ZoneId>(progress.announcedZoneUnlockIds ?? []);
  if (progress.activeZone) {
    announced.add(progress.activeZone);
  }
  for (const zid of progress.visitedZones ?? []) {
    announced.add(zid);
  }
  return Array.from(announced);
}
