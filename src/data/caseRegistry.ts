import { registerCaseExhibitModelBuilder } from '../components/three/buildExhibitModels';
import type {
  CaseId,
  ChemicalAssay,
  ChemicalDiscrepancyItem,
  ChromatogramPeak,
  CrossExaminationChallenge,
  DialogueLine,
  DismissalVerdictResult,
  EvidenceItem,
  FtirBand,
  HardwareSpecimen,
  InvestigationZone,
  MsdsRecord,
  PhysicalEvidenceMatch,
  PidComponent,
  SavedProgress,
  SpeakerId,
  ZoneId,
} from '../types/game';
import { ASSETS } from './assets';
import type { Case04EvidenceUpdateEvent } from './case04Data';

export interface CaseSummary {
  id: CaseId;
  nextCaseId?: CaseId;
  episodeNumber: string;
  title: string;
  subtitle: string;
  facility: string;
  incidentDate: string;
  unitLabel: string;
  initialZone: ZoneId;
  hasTwoHearings: boolean;
  hasThreeHearings?: boolean;
}

export const CASE_SUMMARIES: Record<CaseId, CaseSummary> = {
  'case-01': {
    id: 'case-01',
    nextCaseId: 'case-02',
    episodeNumber: 'Case 01',
    title: 'Turnabout Blowout',
    subtitle: 'Unit 204 Benzyl Chloride Polymerization Incident',
    facility: 'Halcyon Specialty Chemicals · Plant 4',
    incidentDate: 'December 18, 2023 · 02:14 AM',
    unitLabel: 'Unit 204',
    initialZone: 'reactor_bay',
    hasTwoHearings: false,
  },
  'case-02': {
    id: 'case-02',
    nextCaseId: 'case-03',
    episodeNumber: 'Case 02',
    title: 'Turnabout Boil-Over',
    subtitle: 'Fractionation Column T-410 Reboiler Rupture Incident',
    facility: 'Meridian Petrochem · Fractionation Block T-410',
    incidentDate: 'March 14, 2024 · 03:46 AM',
    unitLabel: 'Column T-410',
    initialZone: 'c2_tower_deck',
    hasTwoHearings: true,
  },
  'case-03': {
    id: 'case-03',
    nextCaseId: 'case-04',
    episodeNumber: 'Case 03',
    title: 'Turnabout in the Mist',
    subtitle: 'Scrubber Block G-300 Gas Release',
    facility: 'Caledon Gas Recovery · Scrubber Block G-300',
    incidentDate: 'June 08, 2024 · 01:30 AM',
    unitLabel: 'Block G-300',
    initialZone: 'c3_scrubber_deck',
    hasTwoHearings: false,
    hasThreeHearings: true,
  },
  'case-04': {
    id: 'case-04',
    episodeNumber: 'Case 04',
    title: 'Farewell, My Alibi',
    subtitle: 'Continuous Reactor CSTR-9 Excursion',
    facility: 'Apex Elastomers · Polymerization Wing Nine',
    incidentDate: 'September 22, 2024 · 11:58 PM',
    unitLabel: 'Reactor CSTR-9',
    initialZone: 'c4_polymer_deck',
    hasTwoHearings: false,
    hasThreeHearings: true,
  },
};

export function getCaseSummary(caseId: CaseId = 'case-01'): CaseSummary {
  return CASE_SUMMARIES[caseId] ?? CASE_SUMMARIES['case-01'];
}

export interface CaseReadiness {
  collectedCount: number;
  totalExhibits: number;
  allCluesFound: boolean;
  gcmsChecked: boolean;
  msdsChecked: boolean;
  assaysChecked: boolean;
  ftirChecked: boolean;
  isReadyForHearing: boolean;
}

export interface HearingSessionConfig {
  startIndex: number;
  curtainTag: string;
  curtainTitle: string;
  guaranteedExhibitIds: string[];
  lobbyLabel: string;
}

export interface MidDialogueCurtainConfig {
  dismissalTag: string;
  dismissalTitle: string;
  phaseStartTag: string;
}

export interface CaseTutorialScripts {
  investigation?: DialogueLine[];
  forensicLab?: DialogueLine[];
  gcmsIntro?: DialogueLine[];
  courtroom?: DialogueLine[];
  ftirIntro?: DialogueLine[];
  assaysIntro?: DialogueLine[];
  workbenchPhysicalIntro?: DialogueLine[];
  workbenchChemicalIntro?: DialogueLine[];
}

/**
 * CaseDefinition — Master contract for every playable episode (Cases 01–04 and Case 05+).
 *
 * FORENSIC LAB CONSTITUTION (enforced automatically by `scripts/audit-hygiene.mjs` Rule 16;
 * see also `src/utils/msdsLabCrossRef.ts`):
 * 1. Single Authoritative Method per Claim: Wire only the lab arrays genuinely used to prove
 *    contradictions (`gcmsPeaks`, `ftirBands`, `benchAssays`, `msdsRecords`, `hardwareSpecimens`,
 *    `chemicalDiscrepancies`). Leave unused instrument arrays empty (`[]`) so redundant tabs hide.
 * 2. Two-Way MSDS Cross-Referencing & Lab-First Verification: Every case-relevant MSDS record
 *    (`isCaseRelevant !== false`) in any case with active `msdsRecords` MUST be backed by at least
 *    one active anomalous GC-MS peak, anomalous FTIR band, or Bench Assay via `linkedMsdsId` or
 *    `secondaryMsdsIds` (preventing lab-first gating deadlocks).
 * 3. Unified 3D Hardware Bench: Any `EvidenceItem` inspected as a `HardwareSpecimen` MUST declare
 *    `modelId` on the specimen and MUST NOT duplicate `inspectionModel` or `inspectionClues` on the
 *    evidence item (reserving the separate 3D Inspection tab for documents, logs, tags, and vials).
 * 4. In-Story Scientific Rationale: Every newly introduced lab instrument must include a debut
 *    briefing in `tutorials` explaining scientifically why previous tools are insufficient.
 */
/**
 * CaseDefinition — Master contract for every playable episode (Cases 01–04 and Case 05+).
 *
 * FORENSIC LAB CONSTITUTION (enforced automatically by `scripts/audit-hygiene.mjs` Rule 16;
 * see also `src/utils/msdsLabCrossRef.ts`):
 * 1. Single Authoritative Method per Claim: Wire only the lab arrays genuinely used to prove
 *    contradictions (`gcmsPeaks`, `ftirBands`, `benchAssays`, `msdsRecords`, `hardwareSpecimens`,
 *    `chemicalDiscrepancies`). Leave unused instrument arrays empty (`[]`) so redundant tabs hide.
 * 2. Two-Way MSDS Cross-Referencing & Lab-First Verification: Every case-relevant MSDS record
 *    (`isCaseRelevant !== false`) in any case with active `msdsRecords` MUST be backed by at least
 *    one active anomalous GC-MS peak, anomalous FTIR band, or Bench Assay via `linkedMsdsId` or
 *    `secondaryMsdsIds` (preventing lab-first gating deadlocks).
 * 3. Unified 3D Hardware Bench: Any `EvidenceItem` inspected as a `HardwareSpecimen` MUST declare
 *    `modelId` on the specimen and MUST NOT duplicate `inspectionModel` or `inspectionClues` on the
 *    evidence item (reserving the separate 3D Inspection tab for documents, logs, tags, and vials).
 * 4. In-Story Scientific Rationale: Every newly introduced lab instrument must include a debut
 *    briefing in `tutorials` explaining scientifically why previous tools are insufficient.
 */
export interface CaseDefinition {
  id: CaseId;
  nextCaseId?: CaseId;
  episodeNumber: string;
  title: string;
  subtitle: string;
  facility: string;
  incidentDate: string;
  unitLabel: string;
  pidDrawingCode: string;
  pidShiftLabel: string;
  gcmsSampleCode: string;
  gcmsSpecLabel: string;
  gcmsTitle: string;
  benchSampleLabel?: string;
  benchSpecLabel?: string;
  ftirSampleLabel?: string;
  ftirRefLabel?: string;
  gcmsEvidenceId: string;
  pidEvidenceId: string;
  vialEvidenceId?: string;
  prologueBackdrop: string;
  midDialogueBackdrop: string;
  prologueExitCurtain: { tag: string; title: string };
  verdictCurtainTag: string;
  hearingSessions: Partial<Record<1 | 2 | 3, HearingSessionConfig>>;
  midDialogueCurtains?: Partial<Record<2 | 3, MidDialogueCurtainConfig>>;
  initialZone: ZoneId;
  phase2InitialZone?: ZoneId;
  phase3InitialZone?: ZoneId;
  hasTwoHearings: boolean;
  hasThreeHearings?: boolean;
  winningVerdictStamp?: 'GUILTY' | 'NOT_GUILTY';
  verdictSummaryHeadline?: string;
  enableInlineBenchAssays?: boolean;
  tutorials?: CaseTutorialScripts;
  profileOrder: SpeakerId[];
  evidenceItems: EvidenceItem[];
  zones: InvestigationZone[];
  gcmsPeaks: ChromatogramPeak[];
  msdsRecords: MsdsRecord[];
  pidComponents: PidComponent[];
  benchAssays: ChemicalAssay[];
  ftirBands: FtirBand[];
  hardwareSpecimens?: HardwareSpecimen[];
  chemicalDiscrepancies?: ChemicalDiscrepancyItem[];
  physicalEvidenceMatches?: PhysicalEvidenceMatch[];
  prologueDialogue: DialogueLine[];
  readyForHearing1Dialogue: DialogueLine[];
  readyForHearing2Dialogue?: DialogueLine[];
  readyForHearing3Dialogue?: DialogueLine[];
  hearing1LobbyDialogue: DialogueLine[];
  hearing2LobbyDialogue?: DialogueLine[];
  hearing3LobbyDialogue?: DialogueLine[];
  midDialogue?: DialogueLine[];
  midDialogue2?: DialogueLine[];
  crossExaminations: CrossExaminationChallenge[];
  verdictRulingDialogue: DialogueLine[];
  epilogueDialogue: DialogueLine[];
  rootCauseChain: { step: string; detail: string }[];
  isZoneUnlocked: (zone: InvestigationZone, progress: SavedProgress) => boolean;
  getReadiness: (progress: SavedProgress) => CaseReadiness;
  getDynamicHint: (progress: SavedProgress, currentEvidenceId?: string) => string;
  getDismissalVerdict: (hearingIndex: number) => DismissalVerdictResult;
  buildEvidenceUpdateDialogue: (
    event: Case04EvidenceUpdateEvent,
    nextProgress: SavedProgress
  ) => DialogueLine[];
  resolveZoneEntryDialogue?: (zone: InvestigationZone, progress: SavedProgress) => DialogueLine[];
  resolveTalkTopicDialogue?: (
    topic: { id: string; dialogue: DialogueLine[] },
    progress: SavedProgress
  ) => DialogueLine[];
}

const CASE_02_PHASE1_EXHIBIT_IDS = [
  'c2_ev_pid',
  'c2_ev_flare_log',
  'c2_ev_dcs_log',
  'c2_ev_desalter_cert',
  'c2_ev_surface_gcms',
];

const CASE_02_PHASE2_EXHIBIT_IDS = [
  ...CASE_02_PHASE1_EXHIBIT_IDS,
  'c2_ev_sump_vial',
  'c2_ev_thermowell',
  'c2_ev_tube_report',
  'c2_ev_weighbridge_slip',
  'c2_ev_slop_ticket',
];

const CASE_03_PHASE1_EXHIBIT_IDS = [
  'c3_ev_pid',
  'c3_ev_gate_note',
  'c3_ev_tessa_note',
  'c3_ev_strip_chart',
  'c3_ev_sensor_cartridge',
];

const CASE_03_PHASE2_EXHIBIT_IDS = [
  ...CASE_03_PHASE1_EXHIBIT_IDS,
  'c3_ev_valve_tag',
  'c3_ev_caustic_vial',
  'c3_ev_kenji_note',
  'c3_ev_lab_dossier',
];

const CASE_03_PHASE3_EXHIBIT_IDS = [
  ...CASE_03_PHASE2_EXHIBIT_IDS,
  'c3_ev_liner_report',
  'c3_ev_pump_sheet',
  'c3_ev_incentive_memo',
];

const CASE_04_PHASE1_EXHIBIT_IDS = ['c4_ev_flush_valve', 'c4_ev_shift_strip'];

const CASE_04_PHASE2_EXHIBIT_IDS = [
  ...CASE_04_PHASE1_EXHIBIT_IDS,
  'c4_ev_pid',
  'c4_ev_styrene_vial',
  'c4_ev_qa_report',
  'c4_ev_keycard_log',
  'c4_ev_prv_spring',
];

const CASE_04_PHASE3_EXHIBIT_IDS = [
  ...CASE_04_PHASE2_EXHIBIT_IDS,
  'c4_ev_quench_gasket',
  'c4_ev_caliper_note',
  'c4_ev_lockout_tag',
  'c4_ev_coercion_note',
];

async function loadCase01Definition(): Promise<CaseDefinition> {
  const [data, models] = await Promise.all([
    import('./caseData'),
    import('../components/three/case01Models'),
  ]);
  registerCaseExhibitModelBuilder('case-01', models.buildCase01ExhibitModel);

  return {
    ...CASE_SUMMARIES['case-01'],
    pidDrawingCode: 'P&ID DWG-204-REV4 · BATCH REACTOR R-204',
    pidShiftLabel: 'DEC 18, 2023 · 02:14 AM',
    gcmsSampleCode: 'Sample #204-B',
    gcmsSpecLabel: 'Spec Lot #88',
    gcmsTitle: 'GC-MS Analyzer · Sample #204-B vs. Spec Lot #88',
    gcmsEvidenceId: 'ev_gcms_report',
    pidEvidenceId: 'ev_pid_blueprint',
    prologueBackdrop: ASSETS.reactorBg,
    midDialogueBackdrop: ASSETS.courthouseCorridorBg,
    prologueExitCurtain: {
      tag: 'DECEMBER 18, 2023 · 06:20 AM',
      title: 'Unit 204 — Reactor R-204 Bay',
    },
    verdictCurtainTag: 'DECEMBER 18, 2023 · 11:10 AM · FINAL RULING',
    hearingSessions: {
      1: {
        startIndex: 0,
        curtainTag: 'DECEMBER 18, 2023 · 09:40 AM',
        curtainTitle: 'Chemical Safety Board — Courthouse Lobby',
        guaranteedExhibitIds: data.INVESTIGATION_EVIDENCE_ITEMS.map((e) => e.id),
        lobbyLabel: 'CSB Safety Hearing · Opening',
      },
    },
    hasTwoHearings: false,
    enableInlineBenchAssays: data.CASE_01_FEATURES.enableBenchAssays,
    tutorials: {
      investigation: data.MAYA_INVESTIGATION_TUTORIAL,
      forensicLab: data.MAYA_FORENSIC_LAB_TUTORIAL,
      gcmsIntro: data.MAYA_GCMS_INTRO_DIALOGUE,
      courtroom: data.MAYA_COURTROOM_TUTORIAL,
    },
    profileOrder: ['alex', 'maya', 'sterling', 'vance', 'rostova'],
    evidenceItems: data.ACTIVE_CASE_EVIDENCE_ITEMS,
    zones: data.INVESTIGATION_ZONES,
    gcmsPeaks: data.GCMS_PEAKS,
    msdsRecords: data.MSDS_RECORDS,
    pidComponents: data.PID_COMPONENTS,
    benchAssays: data.CHEMICAL_ASSAYS,
    ftirBands: [],
    prologueDialogue: data.PROLOGUE_DIALOGUE,
    readyForHearing1Dialogue: data.MAYA_READY_FOR_HEARING_DIALOGUE,
    hearing1LobbyDialogue: data.HEARING_LOBBY_DIALOGUE,
    crossExaminations: data.CROSS_EXAMINATIONS,
    verdictRulingDialogue: data.VERDICT_RULING_DIALOGUE,
    epilogueDialogue: data.EPILOGUE_DIALOGUE,
    rootCauseChain: [
      {
        step: '01. Cooling Starvation (Control Room B & P&ID)',
        detail:
          'Shift Operator Marcus Vance engaged manual override OVR-V204B (throttling Valve V-204B to 12%) and cracked Bypass Valve V-207 to silence water hammer, starving Reactor R-204 during a 14-minute DCS logging gap.',
      },
      {
        step: '02. Expired Feedstock & Unstabilized Runaway (Vial #204-B, GC-MS & MSDS)',
        detail:
          'Dr. Elena Rostova charged expired Lot #84 Benzyl Chloride (concealed under a sliced Lot #88 seal) with settled poly-benzyl polymer tar. GC-MS confirmed 2.88% wt Benzyl Alcohol from water contamination, a 14.80% wt chlorinated runaway polymer spike (RT 8.42 min · m/z 125/127), and depleted 0.02% wt BHT stabilizer (RT 11.65 min), violating Benzyl Chloride MSDS Section 10 (> 145 °C onset).',
      },
      {
        step: '03. Sabotaged Emergency Relief & Compliance Forgery (Safety Report & RD-204)',
        detail:
          'Management installed an over-rated 320 psi Rupture Disc RD-204 behind a closed spectacle blind (above the 185 psi max safe pressure), scrubbed the BHT certification decimal, buried OSHA Citation #PSM-204-9, and backdated the EPA spill report by 3 hours.',
      },
    ],
    isZoneUnlocked: () => true,
    getReadiness: (progress) => {
      const r = data.getInvestigationReadiness(progress);
      return {
        collectedCount: r.collectedCount,
        totalExhibits: r.totalExhibits,
        allCluesFound: r.allCluesFound,
        gcmsChecked: r.gcmsChecked,
        msdsChecked: r.msdsChecked,
        assaysChecked: true,
        ftirChecked: true,
        isReadyForHearing: r.isReadyForHearing,
      };
    },
    getDynamicHint: data.getDynamicNextStepHint,
    getDismissalVerdict: data.getCase01DismissalVerdict,
    buildEvidenceUpdateDialogue: (event, nextProgress) => {
      if (
        event.kind === 'clue' ||
        event.kind === 'gcms_sweep' ||
        event.kind === 'gcms_peak_flag' ||
        event.kind === 'msds_link'
      ) {
        return data.buildEvidenceUpdateDialogue(event, nextProgress);
      }
      return [];
    },
    resolveZoneEntryDialogue: data.resolveZoneEntryDialogue,
    resolveTalkTopicDialogue: data.resolveTalkTopicDialogue,
  };
}

async function loadCase02Definition(): Promise<CaseDefinition> {
  const [data, models] = await Promise.all([
    import('./case02Data'),
    import('../components/three/case02Models'),
  ]);
  registerCaseExhibitModelBuilder('case-02', models.buildCase02ExhibitModel);

  return {
    ...CASE_SUMMARIES['case-02'],
    pidDrawingCode: 'P&ID DWG-T410-REV2 · FRACTIONATION COLUMN T-410 & E-410B',
    pidShiftLabel: 'MAR 14, 2024 · 03:46 AM',
    gcmsSampleCode: 'Catch Basin 05:45 AM',
    gcmsSpecLabel: 'Clean Heavy Naphtha',
    gcmsTitle: 'GC-MS Analyzer · Surface Catch-Basin Sample (05:45 AM)',
    benchSampleLabel: 'Reboiler Sump Vial #E410-S',
    benchSpecLabel: 'Dry Heavy Naphtha Control',
    ftirSampleLabel: 'Sump Vial #E410-S & TI-410B Scrape',
    ftirRefLabel: 'Clean Naphtha Ref',
    gcmsEvidenceId: 'c2_ev_surface_gcms',
    pidEvidenceId: 'c2_ev_pid',
    vialEvidenceId: 'c2_ev_sump_vial',
    prologueBackdrop: ASSETS.meridianTowerDeckBg,
    midDialogueBackdrop: ASSETS.courthouseCorridorBg,
    prologueExitCurtain: {
      tag: 'MARCH 14, 2024 · 06:15 AM',
      title: 'Column T-410 — Tower Deck',
    },
    verdictCurtainTag: 'MARCH 15, 2024 · 04:10 PM · FINAL RULING',
    hearingSessions: {
      1: {
        startIndex: 0,
        curtainTag: 'MARCH 14, 2024 · 11:00 AM',
        curtainTitle: 'CSB Safety Hearing',
        guaranteedExhibitIds: CASE_02_PHASE1_EXHIBIT_IDS,
        lobbyLabel: 'CSB Safety Hearing · Opening',
      },
      2: {
        startIndex: 3,
        curtainTag: 'MARCH 15, 2024 · 09:00 AM',
        curtainTitle: 'CSB Safety Hearing — Reconvened',
        guaranteedExhibitIds: CASE_02_PHASE2_EXHIBIT_IDS,
        lobbyLabel: 'CSB Safety Hearing · Reconvened',
      },
    },
    midDialogueCurtains: {
      2: {
        dismissalTag: 'MARCH 14, 2024 · 02:15 PM · HEARING RECESSED',
        dismissalTitle: 'Courthouse Corridor — 24-Hour Recess Warrant',
        phaseStartTag: 'MARCH 14, 2024 · 07:45 PM · THERMAL LOCKOUT LIFTED',
      },
    },
    phase2InitialZone: 'c2_reboiler_sump',
    hasTwoHearings: true,
    tutorials: {
      ftirIntro: data.MAYA_FTIR_INTRO_DIALOGUE,
    },
    profileOrder: ['alex', 'maya', 'sterling', 'okafor', 'kovacs', 'hale', 'shaw'],
    evidenceItems: data.CASE_02_EVIDENCE_ITEMS,
    zones: data.CASE_02_ZONES,
    gcmsPeaks: data.CASE_02_GCMS_PEAKS,
    msdsRecords: data.CASE_02_MSDS_RECORDS,
    pidComponents: data.CASE_02_PID_COMPONENTS,
    benchAssays: [],
    ftirBands: data.CASE_02_FTIR_BANDS,
    prologueDialogue: data.CASE_02_PROLOGUE,
    readyForHearing1Dialogue: data.CASE_02_READY_H1_DIALOGUE,
    readyForHearing2Dialogue: data.CASE_02_READY_H2_DIALOGUE,
    hearing1LobbyDialogue: data.CASE_02_HEARING1_LOBBY,
    hearing2LobbyDialogue: data.CASE_02_HEARING2_LOBBY,
    midDialogue: data.CASE_02_MID_DIALOGUE,
    crossExaminations: data.CASE_02_CROSS_EXAMINATIONS,
    verdictRulingDialogue: data.CASE_02_VERDICT_RULING,
    epilogueDialogue: data.CASE_02_EPILOGUE,
    rootCauseChain: data.CASE_02_ROOT_CAUSE_CHAIN,
    isZoneUnlocked: data.isCase02ZoneUnlocked,
    getReadiness: data.getCase02InvestigationReadiness,
    getDynamicHint: data.getCase02DynamicNextStepHint,
    getDismissalVerdict: data.getCase02DismissalVerdict,
    buildEvidenceUpdateDialogue: (event, nextProgress) => {
      if (
        event.kind === 'workbench_hardware' ||
        event.kind === 'workbench_overlay' ||
        event.kind === 'workbench_discrepancy'
      ) {
        return [];
      }
      return data.buildCase02EvidenceUpdateDialogue(event, nextProgress);
    },
  };
}

async function loadCase03Definition(): Promise<CaseDefinition> {
  const [data, models] = await Promise.all([
    import('./case03Data'),
    import('../components/three/case03Models'),
  ]);
  registerCaseExhibitModelBuilder('case-03', models.buildCase03ExhibitModel);

  return {
    ...CASE_SUMMARIES['case-03'],
    pidDrawingCode: 'P&ID DWG-G300-REV1 · SCRUBBER BLOCK G-300 & TOWER T-305',
    pidShiftLabel: 'JUN 08, 2024 · 01:30 AM',
    gcmsSampleCode: 'Stack FL-300 Morning',
    gcmsSpecLabel: 'Clean Scrubbed Gas',
    gcmsTitle: 'GC-MS Analyzer · Stack FL-300 Discharge Sample',
    benchSampleLabel: 'Caustic Sump Bottle #G3-02',
    benchSpecLabel: 'Fresh Caustic Wash Control',
    ftirSampleLabel: 'Caustic Sump Bottle #G3-02',
    ftirRefLabel: 'Fresh Caustic Wash Ref',
    gcmsEvidenceId: 'c3_ev_lab_dossier',
    pidEvidenceId: 'c3_ev_pid',
    vialEvidenceId: 'c3_ev_caustic_vial',
    prologueBackdrop: ASSETS.caledonScrubberDeckBg,
    midDialogueBackdrop: ASSETS.courthouseCorridorBg,
    prologueExitCurtain: {
      tag: 'JUNE 08, 2024 · 06:30 AM',
      title: 'Scrubber Block G-300 — Deck & Gatehouse',
    },
    verdictCurtainTag: 'JUNE 08, 2024 · 07:45 PM · FINAL RULING',
    hearingSessions: {
      1: {
        startIndex: 0,
        curtainTag: 'JUNE 08, 2024 · 09:05 AM',
        curtainTitle: 'CSB Safety Hearing — Session 1',
        guaranteedExhibitIds: CASE_03_PHASE1_EXHIBIT_IDS,
        lobbyLabel: 'CSB Safety Hearing · Session 1',
      },
      2: {
        startIndex: 2,
        curtainTag: 'JUNE 08, 2024 · 01:45 PM',
        curtainTitle: 'CSB Safety Hearing — Session 2',
        guaranteedExhibitIds: CASE_03_PHASE2_EXHIBIT_IDS,
        lobbyLabel: 'CSB Safety Hearing · Session 2',
      },
      3: {
        startIndex: 5,
        curtainTag: 'JUNE 08, 2024 · 06:15 PM',
        curtainTitle: 'CSB Safety Hearing — Session 3',
        guaranteedExhibitIds: CASE_03_PHASE3_EXHIBIT_IDS,
        lobbyLabel: 'CSB Safety Hearing · Session 3',
      },
    },
    midDialogueCurtains: {
      2: {
        dismissalTag: 'JUNE 08, 2024 · 11:20 AM · SESSION 1 RECESSED',
        dismissalTitle: 'Courthouse Corridor — Lower Deck Access',
        phaseStartTag: 'JUNE 08, 2024 · 11:45 AM · LOWER DECK OPEN',
      },
      3: {
        dismissalTag: 'JUNE 08, 2024 · 04:10 PM · SESSION 2 RECESSED',
        dismissalTitle: 'Courthouse Corridor — Annex Warrant',
        phaseStartTag: 'JUNE 08, 2024 · 04:30 PM · WARRANT GRANTED',
      },
    },
    phase2InitialZone: 'c3_caustic_sump',
    phase3InitialZone: 'c3_director_annex',
    hasTwoHearings: true,
    hasThreeHearings: true,
    tutorials: {
      assaysIntro: data.MAYA_ASSAYS_INTRO_DIALOGUE,
    },
    profileOrder: [
      'alex',
      'maya',
      'sterling',
      'delgado',
      'brooks',
      'nair',
      'sato',
      'mercer',
      'lindholm',
    ],
    evidenceItems: data.CASE_03_EVIDENCE_ITEMS,
    zones: data.CASE_03_ZONES,
    gcmsPeaks: data.CASE_03_GCMS_PEAKS,
    msdsRecords: data.CASE_03_MSDS_RECORDS,
    pidComponents: data.CASE_03_PID_COMPONENTS,
    benchAssays: data.CASE_03_BENCH_ASSAYS,
    ftirBands: [],
    prologueDialogue: data.CASE_03_PROLOGUE,
    readyForHearing1Dialogue: data.CASE_03_READY_H1_DIALOGUE,
    readyForHearing2Dialogue: data.CASE_03_READY_H2_DIALOGUE,
    readyForHearing3Dialogue: data.CASE_03_READY_H3_DIALOGUE,
    hearing1LobbyDialogue: data.CASE_03_HEARING1_LOBBY,
    hearing2LobbyDialogue: data.CASE_03_HEARING2_LOBBY,
    hearing3LobbyDialogue: data.CASE_03_HEARING3_LOBBY,
    midDialogue: data.CASE_03_MID_DIALOGUE_1_TO_2,
    midDialogue2: data.CASE_03_MID_DIALOGUE_2_TO_3,
    crossExaminations: data.CASE_03_CROSS_EXAMINATIONS,
    verdictRulingDialogue: data.CASE_03_VERDICT_RULING,
    epilogueDialogue: data.CASE_03_EPILOGUE,
    rootCauseChain: data.CASE_03_ROOT_CAUSE_CHAIN,
    isZoneUnlocked: data.isCase03ZoneUnlocked,
    getReadiness: data.getCase03InvestigationReadiness,
    getDynamicHint: data.getCase03DynamicNextStepHint,
    getDismissalVerdict: data.getCase03DismissalVerdict,
    buildEvidenceUpdateDialogue: (event, nextProgress) => {
      if (
        event.kind === 'workbench_hardware' ||
        event.kind === 'workbench_overlay' ||
        event.kind === 'workbench_discrepancy'
      ) {
        return [];
      }
      return data.buildCase03EvidenceUpdateDialogue(event, nextProgress);
    },
  };
}

async function loadCase04Definition(): Promise<CaseDefinition> {
  const [data, models] = await Promise.all([
    import('./case04Data'),
    import('../components/three/case04Models'),
  ]);
  registerCaseExhibitModelBuilder('case-04', models.buildCase04ExhibitModel);

  return {
    ...CASE_SUMMARIES['case-04'],
    pidDrawingCode: 'P&ID DWG-CSTR9-REV3 · POLYMERIZATION TRAIN CSTR-9',
    pidShiftLabel: 'SEP 22, 2024 · 11:58 PM',
    gcmsSampleCode: 'Batch #P9-2209',
    gcmsSpecLabel: 'Clean Styrene Spec',
    gcmsTitle: 'GC-MS Analyzer · Batch #P9-2209 vs. Clean Styrene',
    benchSampleLabel: 'Styrene Feed Vial #P9-2209',
    benchSpecLabel: 'Clean Inhibited Styrene Spec',
    ftirSampleLabel: 'Styrene Feed Vial #P9-2209',
    ftirRefLabel: 'Clean Styrene Ref',
    gcmsEvidenceId: 'c4_ev_qa_report',
    pidEvidenceId: 'c4_ev_pid',
    vialEvidenceId: 'c4_ev_styrene_vial',
    prologueBackdrop: ASSETS.c4PolymerDeckBg,
    midDialogueBackdrop: ASSETS.courthouseCorridorBg,
    prologueExitCurtain: {
      tag: 'SEPTEMBER 23, 2024 · 06:50 AM',
      title: 'Reactor CSTR-9 — Polymerization Deck',
    },
    verdictCurtainTag: 'SEPTEMBER 23, 2024 · 05:55 PM · FINAL RULING',
    hearingSessions: {
      1: {
        startIndex: 0,
        curtainTag: 'SEPTEMBER 23, 2024 · 09:00 AM',
        curtainTitle: 'CSB Safety Hearing — Session 1',
        guaranteedExhibitIds: CASE_04_PHASE1_EXHIBIT_IDS,
        lobbyLabel: 'CSB Safety Hearing · Session 1',
      },
      2: {
        startIndex: 3,
        curtainTag: 'SEPTEMBER 23, 2024 · 01:30 PM',
        curtainTitle: 'CSB Safety Hearing — Session 2',
        guaranteedExhibitIds: CASE_04_PHASE2_EXHIBIT_IDS,
        lobbyLabel: 'CSB Safety Hearing · Session 2',
      },
      3: {
        startIndex: 6,
        curtainTag: 'SEPTEMBER 23, 2024 · 04:30 PM',
        curtainTitle: 'CSB Safety Hearing — Session 3',
        guaranteedExhibitIds: CASE_04_PHASE3_EXHIBIT_IDS,
        lobbyLabel: 'CSB Safety Hearing · Session 3',
      },
    },
    midDialogueCurtains: {
      2: {
        dismissalTag: 'SEPTEMBER 23, 2024 · 11:45 AM · SESSION 1 RECESSED',
        dismissalTitle: 'Courthouse Corridor — Polymer Lab & Vault Access',
        phaseStartTag: 'SEPTEMBER 23, 2024 · 12:10 PM · LAB WARRANT GRANTED',
      },
      3: {
        dismissalTag: 'SEPTEMBER 23, 2024 · 03:05 PM · SESSION 2 ADJOURNED',
        dismissalTitle: 'Courthouse Corridor — Witness Subpoena & Quench Warrant',
        phaseStartTag: 'SEPTEMBER 23, 2024 · 03:20 PM · QUENCH BAY UNSEALED',
      },
    },
    phase2InitialZone: 'c4_polymer_lab',
    phase3InitialZone: 'c4_quench_bay',
    hasTwoHearings: true,
    hasThreeHearings: true,
    winningVerdictStamp: 'NOT_GUILTY',
    verdictSummaryHeadline: 'Leo Alvarez Cleared — Not Guilty (True Coercer Still Unknown)',
    tutorials: {
      workbenchPhysicalIntro: data.MAYA_WORKBENCH_PHYSICAL_INTRO_DIALOGUE,
      workbenchChemicalIntro: data.MAYA_WORKBENCH_CHEMICAL_INTRO_DIALOGUE,
    },
    profileOrder: [
      'alex',
      'maya',
      'sterling',
      'alvarez',
      'takahashi',
      'castellanos',
      'lindqvist',
      'gallagher',
    ],
    evidenceItems: data.CASE_04_EVIDENCE_ITEMS,
    zones: data.CASE_04_ZONES,
    gcmsPeaks: [],
    msdsRecords: [],
    pidComponents: data.CASE_04_PID_COMPONENTS,
    benchAssays: [],
    ftirBands: [],
    hardwareSpecimens: data.CASE_04_HARDWARE_SPECIMENS,
    chemicalDiscrepancies: data.CASE_04_CHEMICAL_DISCREPANCIES,
    physicalEvidenceMatches: data.CASE_04_PHYSICAL_EVIDENCE_MATCHES,
    prologueDialogue: data.CASE_04_PROLOGUE,
    readyForHearing1Dialogue: data.CASE_04_READY_H1_DIALOGUE,
    readyForHearing2Dialogue: data.CASE_04_READY_H2_DIALOGUE,
    readyForHearing3Dialogue: data.CASE_04_READY_H3_DIALOGUE,
    hearing1LobbyDialogue: data.CASE_04_HEARING1_LOBBY,
    hearing2LobbyDialogue: data.CASE_04_HEARING2_LOBBY,
    hearing3LobbyDialogue: data.CASE_04_HEARING3_LOBBY,
    midDialogue: data.CASE_04_MID_DIALOGUE_1_TO_2,
    midDialogue2: data.CASE_04_MID_DIALOGUE_2_TO_3,
    crossExaminations: data.CASE_04_CROSS_EXAMINATIONS,
    verdictRulingDialogue: data.CASE_04_VERDICT_RULING,
    epilogueDialogue: data.CASE_04_EPILOGUE,
    rootCauseChain: data.CASE_04_ROOT_CAUSE_CHAIN,
    isZoneUnlocked: data.isCase04ZoneUnlocked,
    getReadiness: data.getCase04InvestigationReadiness,
    getDynamicHint: data.getCase04DynamicNextStepHint,
    getDismissalVerdict: data.getCase04DismissalVerdict,
    buildEvidenceUpdateDialogue: data.buildCase04EvidenceUpdateDialogue,
  };
}

const loadedCaseDefinitions = new Map<CaseId, CaseDefinition>();
const inFlightCaseLoads = new Map<CaseId, Promise<CaseDefinition>>();
const placeholderCache = new Map<CaseId, CaseDefinition>();

/**
 * Lightweight placeholder used strictly while browsing Title / Case Selection menus
 * before any case bundle has been downloaded (Data Saver Mode).
 */
function getPlaceholderCaseDefinition(caseId: CaseId): CaseDefinition {
  const cached = placeholderCache.get(caseId);
  if (cached) return cached;

  const summary = getCaseSummary(caseId);
  const emptyZone: InvestigationZone = {
    id: summary.initialZone,
    name: summary.unitLabel,
    shortName: summary.unitLabel,
    subtitle: summary.facility,
    backdropImage: ASSETS.courtroomBg,
    objectPosition: 'center center',
    presentNpcId: 'maya',
    entryDialogue: [],
    hotspots: [],
    talkTopics: [],
  };
  const emptyHearing: CrossExaminationChallenge = {
    id: `${caseId}-placeholder-ce`,
    hearingIndex: 0,
    title: summary.title,
    witnessId: 'maya',
    witnessRole: '',
    introDialogue: [],
    postTestimonyChat: [],
    statements: [],
    targetStatementId: '',
    acceptedEvidenceIds: [],
    objectionSuccessDialogue: [],
    wrongStatementFeedback: [],
    mayaHints: ['', '', ''],
  };

  const placeholder: CaseDefinition = {
    ...summary,
    pidDrawingCode: '',
    pidShiftLabel: '',
    gcmsSampleCode: '',
    gcmsSpecLabel: '',
    gcmsTitle: 'GC-MS Analyzer',
    gcmsEvidenceId: '',
    pidEvidenceId: '',
    prologueBackdrop: ASSETS.courtroomBg,
    midDialogueBackdrop: ASSETS.courthouseCorridorBg,
    prologueExitCurtain: { tag: summary.incidentDate, title: summary.unitLabel },
    verdictCurtainTag: summary.incidentDate,
    hearingSessions: {},
    hasTwoHearings: false,
    profileOrder: ['alex', 'maya', 'sterling'],
    evidenceItems: [],
    zones: [emptyZone],
    gcmsPeaks: [],
    msdsRecords: [],
    pidComponents: [],
    benchAssays: [],
    ftirBands: [],
    prologueDialogue: [],
    readyForHearing1Dialogue: [],
    hearing1LobbyDialogue: [],
    crossExaminations: [emptyHearing],
    verdictRulingDialogue: [],
    epilogueDialogue: [],
    rootCauseChain: [],
    isZoneUnlocked: () => true,
    getReadiness: () => ({
      collectedCount: 0,
      totalExhibits: 0,
      allCluesFound: false,
      gcmsChecked: false,
      msdsChecked: false,
      assaysChecked: false,
      ftirChecked: false,
      isReadyForHearing: false,
    }),
    getDynamicHint: () => '',
    getDismissalVerdict: () => ({ dialogue: [], verdictStamp: 'NOT_GUILTY' }),
    buildEvidenceUpdateDialogue: () => [],
  };

  placeholderCache.set(caseId, placeholder);
  return placeholder;
}

export function isCaseLoaded(caseId: CaseId): boolean {
  return loadedCaseDefinitions.has(caseId);
}

/**
 * Dynamically downloads and caches ONLY the requested case's script data
 * and 3D exhibit geometry bundle (Data Saver Mode).
 */
export async function ensureCaseLoaded(caseId: CaseId): Promise<CaseDefinition> {
  const cached = loadedCaseDefinitions.get(caseId);
  if (cached) return cached;

  const existing = inFlightCaseLoads.get(caseId);
  if (existing) return existing;

  const loader = (async () => {
    const def =
      caseId === 'case-04'
        ? await loadCase04Definition()
        : caseId === 'case-03'
          ? await loadCase03Definition()
          : caseId === 'case-02'
            ? await loadCase02Definition()
            : await loadCase01Definition();
    loadedCaseDefinitions.set(caseId, def);
    return def;
  })();

  inFlightCaseLoads.set(caseId, loader);
  try {
    return await loader;
  } finally {
    inFlightCaseLoads.delete(caseId);
  }
}

export function getCaseDefinition(caseId: CaseId = 'case-01'): CaseDefinition {
  return loadedCaseDefinitions.get(caseId) ?? getPlaceholderCaseDefinition(caseId);
}

const LEGACY_PROGRESSION_TAG_RE = /\s*\((?:Hearing|Exam|Examination)\s*\d+\)/gi;

function sanitizeLegacyDialogueText(text: string): string {
  return text
    .replace(LEGACY_PROGRESSION_TAG_RE, '')
    .replace(/Chemical Safety Board\s*[—-]\s*Preliminary\s+(?:Inquiry|Hearing)/gi, 'CSB Safety Hearing')
    .replace(/Chemical Safety Board\s+Preliminary\s+(?:Inquiry|Hearing)/gi, 'CSB Safety Hearing')
    .replace(/\bPreliminary\s+(?:Inquiry|Hearing)\b/gi, 'CSB Safety Hearing');
}

function collectCaseDialogueLookup(caseDef: CaseDefinition): Map<string, DialogueLine> {
  const byId = new Map<string, DialogueLine>();
  const addAll = (lines?: DialogueLine[]) => {
    if (!lines) return;
    for (const line of lines) {
      if (line?.id) {
        byId.set(line.id, line);
      }
    }
  };

  addAll(caseDef.prologueDialogue);
  addAll(caseDef.readyForHearing1Dialogue);
  addAll(caseDef.readyForHearing2Dialogue);
  addAll(caseDef.readyForHearing3Dialogue);
  addAll(caseDef.hearing1LobbyDialogue);
  addAll(caseDef.hearing2LobbyDialogue);
  addAll(caseDef.hearing3LobbyDialogue);
  addAll(caseDef.midDialogue);
  addAll(caseDef.midDialogue2);
  addAll(caseDef.verdictRulingDialogue);
  addAll(caseDef.epilogueDialogue);

  for (const zone of caseDef.zones) {
    addAll(zone.unlockDialogue);
    addAll(zone.entryDialogue);
    addAll(zone.defaultPresentFallback);
    for (const hotspot of zone.hotspots) {
      addAll(hotspot.dialogue);
    }
    for (const topic of zone.talkTopics) {
      addAll(topic.dialogue);
    }
    for (const reaction of zone.presentReactions ?? []) {
      addAll(reaction.dialogue);
    }
  }

  for (const match of caseDef.physicalEvidenceMatches ?? []) {
    addAll(match.successDialogue);
  }

  for (const exam of caseDef.crossExaminations) {
    addAll(exam.introDialogue);
    addAll(exam.postTestimonyChat);
    addAll(exam.afterPressAllDialogue);
    addAll(exam.intermissionAfter);
    addAll(exam.dismissHearingAfter);
    addAll(exam.objectionSuccessDialogue);
    addAll(exam.wrongStatementFeedback);
    for (const stmt of exam.statements) {
      addAll(stmt.pressDialogue);
    }
    for (const step of exam.followUpSteps ?? []) {
      addAll(step.successDialogue);
    }
  }

  return byId;
}

/**
 * Refreshes any saved mid-dialogue queue against the live case script by line ID
 * and strips legacy progression tags as a fallback so existing saves never replay stale spoilers.
 */
export function reconcileSavedDialogueQueue(
  caseDef: CaseDefinition,
  savedQueue: DialogueLine[]
): DialogueLine[] {
  const liveLookup = collectCaseDialogueLookup(caseDef);
  return savedQueue.map((line) => {
    const live = line?.id ? liveLookup.get(line.id) : undefined;
    if (live) {
      return { ...line, ...live };
    }
    return {
      ...line,
      text: typeof line.text === 'string' ? sanitizeLegacyDialogueText(line.text) : line.text,
    };
  });
}
