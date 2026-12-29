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
import {
  ACTIVE_CASE_EVIDENCE_ITEMS,
  CHEMICAL_ASSAYS,
  CROSS_EXAMINATIONS,
  EPILOGUE_DIALOGUE,
  GCMS_PEAKS,
  HEARING_LOBBY_DIALOGUE,
  INVESTIGATION_EVIDENCE_ITEMS,
  INVESTIGATION_ZONES,
  MAYA_READY_FOR_HEARING_DIALOGUE,
  MSDS_RECORDS,
  PID_COMPONENTS,
  PROLOGUE_DIALOGUE,
  VERDICT_RULING_DIALOGUE,
  buildEvidenceUpdateDialogue,
  getCase01DismissalVerdict,
  getDynamicNextStepHint,
  getInvestigationReadiness,
} from './caseData';
import {
  CASE_02_BENCH_ASSAYS,
  CASE_02_CROSS_EXAMINATIONS,
  CASE_02_EPILOGUE,
  CASE_02_EVIDENCE_ITEMS,
  CASE_02_FTIR_BANDS,
  CASE_02_GCMS_PEAKS,
  CASE_02_HEARING1_LOBBY,
  CASE_02_HEARING2_LOBBY,
  CASE_02_MID_DIALOGUE,
  CASE_02_MSDS_RECORDS,
  CASE_02_PID_COMPONENTS,
  CASE_02_PROLOGUE,
  CASE_02_READY_H1_DIALOGUE,
  CASE_02_READY_H2_DIALOGUE,
  CASE_02_ROOT_CAUSE_CHAIN,
  CASE_02_VERDICT_RULING,
  CASE_02_ZONES,
  buildCase02EvidenceUpdateDialogue,
  getCase02DismissalVerdict,
  getCase02DynamicNextStepHint,
  getCase02InvestigationReadiness,
  isCase02ZoneUnlocked,
} from './case02Data';
import {
  CASE_03_BENCH_ASSAYS,
  CASE_03_CROSS_EXAMINATIONS,
  CASE_03_EPILOGUE,
  CASE_03_EVIDENCE_ITEMS,
  CASE_03_FTIR_BANDS,
  CASE_03_GCMS_PEAKS,
  CASE_03_HEARING1_LOBBY,
  CASE_03_HEARING2_LOBBY,
  CASE_03_HEARING3_LOBBY,
  CASE_03_MID_DIALOGUE_1_TO_2,
  CASE_03_MID_DIALOGUE_2_TO_3,
  CASE_03_MSDS_RECORDS,
  CASE_03_PID_COMPONENTS,
  CASE_03_PROLOGUE,
  CASE_03_READY_H1_DIALOGUE,
  CASE_03_READY_H2_DIALOGUE,
  CASE_03_READY_H3_DIALOGUE,
  CASE_03_ROOT_CAUSE_CHAIN,
  CASE_03_VERDICT_RULING,
  CASE_03_ZONES,
  buildCase03EvidenceUpdateDialogue,
  getCase03DismissalVerdict,
  getCase03DynamicNextStepHint,
  getCase03InvestigationReadiness,
  isCase03ZoneUnlocked,
} from './case03Data';
import {
  CASE_04_BENCH_ASSAYS,
  CASE_04_CHEMICAL_DISCREPANCIES,
  CASE_04_CROSS_EXAMINATIONS,
  CASE_04_EPILOGUE,
  CASE_04_EVIDENCE_ITEMS,
  CASE_04_FTIR_BANDS,
  CASE_04_GCMS_PEAKS,
  CASE_04_HARDWARE_SPECIMENS,
  CASE_04_HEARING1_LOBBY,
  CASE_04_HEARING2_LOBBY,
  CASE_04_HEARING3_LOBBY,
  CASE_04_MID_DIALOGUE_1_TO_2,
  CASE_04_MID_DIALOGUE_2_TO_3,
  CASE_04_MSDS_RECORDS,
  CASE_04_PHYSICAL_EVIDENCE_MATCHES,
  CASE_04_PID_COMPONENTS,
  CASE_04_PROLOGUE,
  CASE_04_READY_H1_DIALOGUE,
  CASE_04_READY_H2_DIALOGUE,
  CASE_04_READY_H3_DIALOGUE,
  CASE_04_ROOT_CAUSE_CHAIN,
  CASE_04_VERDICT_RULING,
  CASE_04_ZONES,
  buildCase04EvidenceUpdateDialogue,
  getCase04DismissalVerdict,
  getCase04DynamicNextStepHint,
  getCase04InvestigationReadiness,
  isCase04ZoneUnlocked,
  type Case04EvidenceUpdateEvent,
} from './case04Data';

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

const CASE_01_DEFINITION: CaseDefinition = {
  id: 'case-01',
  nextCaseId: 'case-02',
  episodeNumber: 'Case 01',
  title: 'Turnabout Blowout',
  subtitle: 'Unit 204 Benzyl Chloride Polymerization Incident',
  facility: 'Halcyon Specialty Chemicals · Plant 4',
  incidentDate: 'December 18, 2023 · 02:14 AM',
  unitLabel: 'Unit 204',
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
      guaranteedExhibitIds: INVESTIGATION_EVIDENCE_ITEMS.map((e) => e.id),
      lobbyLabel: 'CSB Safety Hearing · Opening',
    },
  },
  initialZone: 'reactor_bay',
  hasTwoHearings: false,
  profileOrder: ['alex', 'maya', 'sterling', 'vance', 'rostova'],
  evidenceItems: ACTIVE_CASE_EVIDENCE_ITEMS,
  zones: INVESTIGATION_ZONES,
  gcmsPeaks: GCMS_PEAKS,
  msdsRecords: MSDS_RECORDS,
  pidComponents: PID_COMPONENTS,
  benchAssays: CHEMICAL_ASSAYS,
  ftirBands: [],
  prologueDialogue: PROLOGUE_DIALOGUE,
  readyForHearing1Dialogue: MAYA_READY_FOR_HEARING_DIALOGUE,
  hearing1LobbyDialogue: HEARING_LOBBY_DIALOGUE,
  crossExaminations: CROSS_EXAMINATIONS,
  verdictRulingDialogue: VERDICT_RULING_DIALOGUE,
  epilogueDialogue: EPILOGUE_DIALOGUE,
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
    const r = getInvestigationReadiness(progress);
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
  getDynamicHint: getDynamicNextStepHint,
  getDismissalVerdict: getCase01DismissalVerdict,
  buildEvidenceUpdateDialogue: (event, nextProgress) => {
    if (
      event.kind === 'clue' ||
      event.kind === 'gcms_sweep' ||
      event.kind === 'gcms_peak_flag' ||
      event.kind === 'msds_link'
    ) {
      return buildEvidenceUpdateDialogue(event, nextProgress);
    }
    return [];
  },
};

const CASE_02_DEFINITION: CaseDefinition = {
  id: 'case-02',
  nextCaseId: 'case-03',
  episodeNumber: 'Case 02',
  title: 'Turnabout Boil-Over',
  subtitle: 'Fractionation Column T-410 Reboiler Rupture Incident',
  facility: 'Meridian Petrochem · Fractionation Block T-410',
  incidentDate: 'March 14, 2024 · 03:46 AM',
  unitLabel: 'Column T-410',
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
  initialZone: 'c2_tower_deck',
  phase2InitialZone: 'c2_reboiler_sump',
  hasTwoHearings: true,
  profileOrder: ['alex', 'maya', 'sterling', 'okafor', 'kovacs', 'hale', 'shaw'],
  evidenceItems: CASE_02_EVIDENCE_ITEMS,
  zones: CASE_02_ZONES,
  gcmsPeaks: CASE_02_GCMS_PEAKS,
  msdsRecords: CASE_02_MSDS_RECORDS,
  pidComponents: CASE_02_PID_COMPONENTS,
  benchAssays: CASE_02_BENCH_ASSAYS,
  ftirBands: CASE_02_FTIR_BANDS,
  prologueDialogue: CASE_02_PROLOGUE,
  readyForHearing1Dialogue: CASE_02_READY_H1_DIALOGUE,
  readyForHearing2Dialogue: CASE_02_READY_H2_DIALOGUE,
  hearing1LobbyDialogue: CASE_02_HEARING1_LOBBY,
  hearing2LobbyDialogue: CASE_02_HEARING2_LOBBY,
  midDialogue: CASE_02_MID_DIALOGUE,
  crossExaminations: CASE_02_CROSS_EXAMINATIONS,
  verdictRulingDialogue: CASE_02_VERDICT_RULING,
  epilogueDialogue: CASE_02_EPILOGUE,
  rootCauseChain: CASE_02_ROOT_CAUSE_CHAIN,
  isZoneUnlocked: isCase02ZoneUnlocked,
  getReadiness: getCase02InvestigationReadiness,
  getDynamicHint: getCase02DynamicNextStepHint,
  getDismissalVerdict: getCase02DismissalVerdict,
  buildEvidenceUpdateDialogue: (event, nextProgress) => {
    if (
      event.kind === 'workbench_hardware' ||
      event.kind === 'workbench_overlay' ||
      event.kind === 'workbench_discrepancy'
    ) {
      return [];
    }
    return buildCase02EvidenceUpdateDialogue(event, nextProgress);
  },
};

const CASE_03_DEFINITION: CaseDefinition = {
  id: 'case-03',
  nextCaseId: 'case-04',
  episodeNumber: 'Case 03',
  title: 'Turnabout in the Mist',
  subtitle: 'Scrubber Block G-300 Gas Release',
  facility: 'Caledon Gas Recovery · Scrubber Block G-300',
  incidentDate: 'June 08, 2024 · 01:30 AM',
  unitLabel: 'Block G-300',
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
  initialZone: 'c3_scrubber_deck',
  phase2InitialZone: 'c3_caustic_sump',
  phase3InitialZone: 'c3_director_annex',
  hasTwoHearings: true,
  hasThreeHearings: true,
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
  evidenceItems: CASE_03_EVIDENCE_ITEMS,
  zones: CASE_03_ZONES,
  gcmsPeaks: CASE_03_GCMS_PEAKS,
  msdsRecords: CASE_03_MSDS_RECORDS,
  pidComponents: CASE_03_PID_COMPONENTS,
  benchAssays: CASE_03_BENCH_ASSAYS,
  ftirBands: CASE_03_FTIR_BANDS,
  prologueDialogue: CASE_03_PROLOGUE,
  readyForHearing1Dialogue: CASE_03_READY_H1_DIALOGUE,
  readyForHearing2Dialogue: CASE_03_READY_H2_DIALOGUE,
  readyForHearing3Dialogue: CASE_03_READY_H3_DIALOGUE,
  hearing1LobbyDialogue: CASE_03_HEARING1_LOBBY,
  hearing2LobbyDialogue: CASE_03_HEARING2_LOBBY,
  hearing3LobbyDialogue: CASE_03_HEARING3_LOBBY,
  midDialogue: CASE_03_MID_DIALOGUE_1_TO_2,
  midDialogue2: CASE_03_MID_DIALOGUE_2_TO_3,
  crossExaminations: CASE_03_CROSS_EXAMINATIONS,
  verdictRulingDialogue: CASE_03_VERDICT_RULING,
  epilogueDialogue: CASE_03_EPILOGUE,
  rootCauseChain: CASE_03_ROOT_CAUSE_CHAIN,
  isZoneUnlocked: isCase03ZoneUnlocked,
  getReadiness: getCase03InvestigationReadiness,
  getDynamicHint: getCase03DynamicNextStepHint,
  getDismissalVerdict: getCase03DismissalVerdict,
  buildEvidenceUpdateDialogue: (event, nextProgress) => {
    if (
      event.kind === 'workbench_hardware' ||
      event.kind === 'workbench_overlay' ||
      event.kind === 'workbench_discrepancy'
    ) {
      return [];
    }
    return buildCase03EvidenceUpdateDialogue(event, nextProgress);
  },
};

const CASE_04_DEFINITION: CaseDefinition = {
  id: 'case-04',
  episodeNumber: 'Case 04',
  title: 'Farewell, My Alibi',
  subtitle: 'Continuous Reactor CSTR-9 Excursion',
  facility: 'Apex Elastomers · Polymerization Wing Nine',
  incidentDate: 'September 22, 2024 · 11:58 PM',
  unitLabel: 'Reactor CSTR-9',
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
  initialZone: 'c4_polymer_deck',
  phase2InitialZone: 'c4_polymer_lab',
  phase3InitialZone: 'c4_quench_bay',
  hasTwoHearings: true,
  hasThreeHearings: true,
  winningVerdictStamp: 'NOT_GUILTY',
  verdictSummaryHeadline: 'Leo Alvarez Cleared — Not Guilty (True Coercer Still Unknown)',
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
  evidenceItems: CASE_04_EVIDENCE_ITEMS,
  zones: CASE_04_ZONES,
  gcmsPeaks: CASE_04_GCMS_PEAKS,
  msdsRecords: CASE_04_MSDS_RECORDS,
  pidComponents: CASE_04_PID_COMPONENTS,
  benchAssays: CASE_04_BENCH_ASSAYS,
  ftirBands: CASE_04_FTIR_BANDS,
  hardwareSpecimens: CASE_04_HARDWARE_SPECIMENS,
  chemicalDiscrepancies: CASE_04_CHEMICAL_DISCREPANCIES,
  physicalEvidenceMatches: CASE_04_PHYSICAL_EVIDENCE_MATCHES,
  prologueDialogue: CASE_04_PROLOGUE,
  readyForHearing1Dialogue: CASE_04_READY_H1_DIALOGUE,
  readyForHearing2Dialogue: CASE_04_READY_H2_DIALOGUE,
  readyForHearing3Dialogue: CASE_04_READY_H3_DIALOGUE,
  hearing1LobbyDialogue: CASE_04_HEARING1_LOBBY,
  hearing2LobbyDialogue: CASE_04_HEARING2_LOBBY,
  hearing3LobbyDialogue: CASE_04_HEARING3_LOBBY,
  midDialogue: CASE_04_MID_DIALOGUE_1_TO_2,
  midDialogue2: CASE_04_MID_DIALOGUE_2_TO_3,
  crossExaminations: CASE_04_CROSS_EXAMINATIONS,
  verdictRulingDialogue: CASE_04_VERDICT_RULING,
  epilogueDialogue: CASE_04_EPILOGUE,
  rootCauseChain: CASE_04_ROOT_CAUSE_CHAIN,
  isZoneUnlocked: isCase04ZoneUnlocked,
  getReadiness: getCase04InvestigationReadiness,
  getDynamicHint: getCase04DynamicNextStepHint,
  getDismissalVerdict: getCase04DismissalVerdict,
  buildEvidenceUpdateDialogue: buildCase04EvidenceUpdateDialogue,
};

export function getCaseDefinition(caseId: CaseId = 'case-01'): CaseDefinition {
  if (caseId === 'case-04') return CASE_04_DEFINITION;
  if (caseId === 'case-03') return CASE_03_DEFINITION;
  return caseId === 'case-02' ? CASE_02_DEFINITION : CASE_01_DEFINITION;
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
