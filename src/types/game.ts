import type { BgmCueId } from '../audio/audioManifest';

export type CaseId = 'case-01' | 'case-02' | 'case-03' | 'case-04';

export type GameScreen =
  | 'MENU_PRESS_ANY_KEY'
  | 'MENU_CASE_SELECT'
  | 'MENU_START_MODE'
  | 'STORY_PROLOGUE'
  | 'INVESTIGATION'
  | 'HEARING_LOBBY'
  | 'CROSS_EXAMINATION'
  | 'HEARING_INTERMISSION'
  | 'MID_DIALOGUE'
  | 'EPILOGUE_VERDICT'
  | 'GAME_OVER';

export type SpeakerId =
  | 'alex'
  | 'maya'
  | 'vance'
  | 'rostova'
  | 'sterling'
  | 'judge'
  | 'hale'
  | 'kovacs'
  | 'okafor'
  | 'shaw'
  | 'brooks'
  | 'nair'
  | 'mercer'
  | 'delgado'
  | 'sato'
  | 'lindholm'
  | 'alvarez'
  | 'takahashi'
  | 'lindqvist'
  | 'castellanos'
  | 'gallagher'
  | 'narrator';

export type CharacterMood =
  | 'neutral'
  | 'confident'
  | 'thinking'
  | 'sweating'
  | 'shocked'
  | 'breakdown';

export type DialogueStyle = 'speech' | 'thought' | 'timestamp' | 'callout';

export type ShoutType =
  | 'OBJECTION'
  | 'HOLD_IT'
  | 'TAKE_THAT'
  | 'EVIDENCE_UPDATED'
  | 'TESTIMONY_UPDATED'
  | 'WITNESS_TESTIMONY'
  | 'CROSS_EXAMINATION';

export type HearingSubPhase = 'intro' | 'testimony_pass' | 'bench_chat' | 'cross_exam';

export type VerdictStampKind = 'GUILTY' | 'NOT_GUILTY';
export type VerdictOutcome = 'victory' | 'defeat';

export type VerdictStampType = {
  type: VerdictStampKind;
  outcome: VerdictOutcome;
} | null;

export interface DismissalVerdictResult {
  dialogue: DialogueLine[];
  verdictStamp: VerdictStampKind;
}

export type ForensicHubTab = 'samples' | 'workbench' | 'assays' | 'ftir' | 'gcms' | 'msds' | 'pid';

export type LabEquipmentId = 'gcms' | 'assays' | 'ftir' | 'workbench';

export type SpotlightTourId =
  | 'inspect3d'
  | 'gcms'
  | 'msds'
  | 'assays'
  | 'ftir'
  | 'workbenchPhysical'
  | 'workbenchChemical'
  | 'crossExam';

export interface SeenSpotlights {
  inspect3d?: boolean;
  gcms?: boolean;
  msds?: boolean;
  assays?: boolean;
  ftir?: boolean;
  workbenchPhysical?: boolean;
  workbenchChemical?: boolean;
  crossExam?: boolean;
}

export type ZoneId =
  | 'reactor_bay'
  | 'control_room'
  | 'qa_lab'
  | 'c2_tower_deck'
  | 'c2_control_room'
  | 'c2_reboiler_perimeter'
  | 'c2_reboiler_sump'
  | 'c2_wet_lab'
  | 'c2_tower_night'
  | 'c3_scrubber_deck'
  | 'c3_control_room'
  | 'c3_caustic_sump'
  | 'c3_scrubbing_lab'
  | 'c3_director_annex'
  | 'c3_stack_perimeter'
  | 'c4_polymer_deck'
  | 'c4_seal_shop'
  | 'c4_polymer_lab'
  | 'c4_security_desk'
  | 'c4_quench_bay'
  | 'c4_locker_corridor';

export type BgmTrackId = 'none' | BgmCueId;

export interface DialogueLine {
  id: string;
  speakerId: SpeakerId;
  mood?: CharacterMood;
  style?: DialogueStyle;
  text: string;
  /** Optional subtle clue words highlighted in amber */
  highlightTerms?: string[];
  sfx?: 'blip' | 'slam' | 'gavel' | 'shock' | 'chime' | 'shout_objection' | 'shout_holdit' | 'shout_takethat';
  shake?: 'light' | 'heavy';
  flash?: boolean;
  shout?: ShoutType;
  cutInSpeaker?: SpeakerId;
  grantsEvidenceId?: string;
  /** Marks the exact line where a newly met character introduces themselves by name */
  introducesCharacterId?: SpeakerId;
  /** Optional temporary nameplate label (e.g. '???') before a character gives their name */
  speakerNameOverride?: string;
  /** When true, deducts 1 credibility and fires the penalty shatter FX as this line appears */
  triggersPenaltyImpact?: boolean;
}

export interface CampaignCase {
  id: string;
  episodeNumber: string;
  title: string;
  subtitle: string;
  facility: string;
  incidentDate: string;
  status: 'playable' | 'coming_soon';
  requiresCaseCleared?: CaseId;
  summary: string;
  teaserTags: string[];
}

export interface SceneHotspot {
  id: string;
  label: string;
  sublabel: string;
  xPercent: number;
  yPercent: number;
  kind: 'equipment' | 'valve' | 'log' | 'instrument';
  dialogue: DialogueLine[];
  grantsEvidenceId?: string;
}

export interface TalkTopic {
  id: string;
  label: string;
  npcId: SpeakerId;
  dialogue: DialogueLine[];
  subtleClueSummary: string;
  grantsEvidenceId?: string;
}

export interface WitnessPresentReaction {
  id: string;
  acceptedEvidenceIds: string[];
  npcId?: SpeakerId;
  grantsEvidenceId?: string;
  dialogue: DialogueLine[];
}

export interface PhysicalEvidenceMatch {
  id: string;
  title: string;
  subtitle: string;
  topEvidenceId: string;
  bottomEvidenceId: string;
  templateKind: 'c4_loto_tear_match';
  findingLabel: string;
  findingDetail: string;
  successDialogue: DialogueLine[];
  wrongPairFeedback: string;
}

export interface InvestigationZone {
  id: ZoneId;
  name: string;
  shortName: string;
  subtitle: string;
  backdropImage: string;
  backdropFilterClass?: string;
  objectPosition: string;
  presentNpcId: SpeakerId;
  /** Optional phase scoping (1 = pre-Hearing 1, 2 = pre-Hearing 2, 3 = pre-Hearing 3) */
  investigationPhase?: 1 | 2 | 3;
  /** Evidence IDs that must be collected before moving into this zone */
  unlockRequiresEvidenceIds?: string[];
  /** Optional clue IDs that must be logged in 3D inspection before moving here */
  unlockRequiresClueIds?: string[];
  /** Optional Talk topic IDs that must be read before moving here */
  unlockRequiresTalkTopicIds?: string[];
  /** If true, requires phase Bench Assays + FTIR scans completed before unlocking */
  unlockRequiresLabReady?: boolean;
  /** Concise reason shown in Move drawer while locked */
  lockedHint?: string;
  /** Subtle Alex & Maya motive exchange played once when this area first unlocks */
  unlockDialogue?: DialogueLine[];
  entryDialogue: DialogueLine[];
  hotspots: SceneHotspot[];
  talkTopics: TalkTopic[];
  /** Optional witness reactions when player uses Present during Investigation */
  presentReactions?: WitnessPresentReaction[];
  /** Optional default polite in-character reply for unrelated exhibits shown in Investigation */
  defaultPresentFallback?: DialogueLine[];
}

export type InspectionModelType =
  | 'sample_vial_360'
  | 'residue_scan_plate'
  | 'sensor_log_sheet'
  | 'safety_report_2sided'
  | 'bonus_memo'
  | 'thermowell_probe_3d'
  | 'c2_sump_vial_360'
  | 'c2_flare_log'
  | 'c2_dcs_sheet'
  | 'c2_desalter_cert'
  | 'c2_tube_report'
  | 'c2_weighbridge_slip'
  | 'c2_slop_ticket'
  | 'c3_strip_chart'
  | 'c3_sensor_cartridge'
  | 'c3_valve_tag'
  | 'c3_caustic_vial'
  | 'c3_liner_report'
  | 'c3_pump_sheet'
  | 'c3_incentive_memo'
  | 'c4_flush_valve_3d'
  | 'c4_shift_strip'
  | 'c4_prv_spring_3d'
  | 'c4_styrene_vial_360'
  | 'c4_qa_report'
  | 'c4_keycard_log'
  | 'c4_quench_gasket_3d'
  | 'c4_lockout_tag'
  | 'c4_coercion_fragment';

export interface InspectionClueHotspot {
  id: string;
  face: 'front' | 'back' | 'base';
  label: string;
  shortBadge: string;
  xPercent: number;
  yPercent: number;
  findingText: string;
  contradictionNote: string;
}

export interface EvidenceItem {
  id: string;
  title: string;
  shortTitle: string;
  category:
    | 'Plant Logs & Sensor Data'
    | 'Safety Violation Report'
    | 'Laboratory Sample'
    | 'Residue Scan'
    | 'Mass Spectrometry'
    | 'Equipment Blueprint'
    | 'Chemical Assay'
    | 'Executive Memo'
    | 'Court Exhibit'
    | 'Broken Plant Equipment'
    | 'Gate & Transfer Log'
    | 'Integrity Report'
    | 'FTIR Spectrum'
    | 'Field Note';
  summary: string;
  upgradedSummary: string;
  initialDiscovered?: boolean;
  /** True for exhibits entered mid-hearing (excluded from pre-trial investigation checklist) */
  midTrialCourtExhibit?: boolean;
  /** True for talk-acquired notes that do not use 3D inspection or a detail button */
  isNoteOnly?: boolean;
  /** Which investigation phase this exhibit belongs to (defaults to 1) */
  investigationPhase?: 1 | 2 | 3;
  thumbnailUrl?: string;
  linkedTool: ForensicHubTab;
  inspectionModel?: InspectionModelType;
  inspectionClues?: InspectionClueHotspot[];
}

export interface ChemicalAssay {
  id: string;
  name: string;
  methodTag: string;
  sampleMeasured: string;
  specLimit: string;
  unit: string;
  idleColor: string;
  reactedColor: string;
  controlColor: string;
  visualDescription: string;
  contradictionSummary: string;
  linkedMsdsId?: string;
  secondaryMsdsIds?: string[];
}

export interface FtirBand {
  id: string;
  wavenumberCm1: number;
  widthCm1: number;
  /** Transmittance % at trough center (lower = stronger IR absorption) */
  sampleTransmittance: number;
  /** Reference clean baseline transmittance % at this wavenumber */
  refTransmittance: number;
  functionalGroup: string;
  assignment: string;
  isAnomalous: boolean;
  linkedMsdsId?: string;
  secondaryMsdsIds?: string[];
  forensicNote: string;
}

export type HardwareLensMode = 'macro' | 'metallurgy' | 'caliper';

export interface HardwareDefectSpot {
  id: string;
  lens: HardwareLensMode;
  label: string;
  tagCode: string;
  xPercent: number;
  yPercent: number;
  measuredValue: string;
  oemSpec: string;
  findingSummary: string;
  contradictionHook: string;
}

export interface HardwareSpecimen {
  id: string;
  evidenceId: string;
  tag: string;
  title: string;
  subtitle: string;
  investigationPhase: 1 | 2 | 3;
  modelId: InspectionModelType;
  schematicKind?: 'flush_valve_fv904' | 'relief_spring_prv909' | 'quench_gasket_qv912';
  telemetrySpecs: {
    label: string;
    oem: string;
    measured: string;
    status: 'Nominal' | 'Anomaly';
  }[];
  defects: HardwareDefectSpot[];
}

export interface ChemicalDiscrepancyItem {
  id: string;
  parameter: string;
  methodTag: string;
  investigationPhase: 2 | 3;
  reportedValue: string;
  measuredValue: string;
  safetyLimit: string;
  unit: string;
  retentionMin?: number;
  reportedPeakHeight: number;
  measuredPeakHeight: number;
  isViolation: boolean;
  violationTitle: string;
  forensicExplanation: string;
  regulationRef: string;
}

export interface MassFragment {
  mz: number;
  relIntensity: number;
  label?: string;
  isDiagnostic?: boolean;
}

export interface ChromatogramPeak {
  id: string;
  retentionTimeMin: number;
  widthMin: number;
  measuredConc: number;
  specConc: number;
  unit: '% wt' | 'ppm';
  compoundName: string;
  formula: string;
  isAnomalous: boolean;
  anomalyDirection?: 'spike' | 'depleted';
  linkedMsdsId?: string;
  secondaryMsdsIds?: string[];
  forensicNote: string;
  mzFragments: MassFragment[];
}

export interface MsdsRecord {
  id: string;
  chemicalName: string;
  formula: string;
  casNumber: string;
  nfpa: {
    health: number;
    flammability: number;
    instability: number;
    special?: string;
  };
  flashPointC: string;
  thermalDecompositionC: string;
  incompatibilities: string[];
  criticalClause: string;
  section10Summary: string;
  contradictsHearingId?: string;
  investigationPhase?: 1 | 2 | 3;
  isCaseRelevant?: boolean;
}

export interface PidComponent {
  id: string;
  tag: string;
  name: string;
  type: 'vessel' | 'pump' | 'valve' | 'reactor' | 'relief' | 'scrubber' | 'piping';
  designSpec: string;
  incidentReading: string;
  statusLabel: 'Nominal' | 'Faulted' | 'Tampered' | 'Critical';
  telemetryNotes: string;
  failureMechanism: string;
  x: number;
  y: number;
}

export interface TestimonyStatement {
  id: string;
  text: string;
  highlightTerms?: string[];
  unlockedByPressStatementId?: string;
  pressDialogue: DialogueLine[];
  unlocksStatementId?: string;
}

export type FollowUpToolType =
  | 'pid'
  | 'gcms'
  | 'msds'
  | 'assays'
  | 'ftir'
  | 'case_file'
  | 'case_file_profile'
  | 'workbench_physical'
  | 'workbench_chemical';

export type CourtroomPenaltyStance = 'rival' | 'tense' | 'solemn' | 'ally';

export interface FollowUpStep {
  tool: FollowUpToolType;
  promptTitle: string;
  promptInstruction: string;
  buttonLabel?: string;
  acceptedIds: string[];
  requireMsdsId?: string;
  successDialogue: DialogueLine[];
  wrongFeedback: string;
  /** Optional override for Sterling's penalty posture during this follow-up step */
  penaltyStance?: CourtroomPenaltyStance;
  successMood?: CharacterMood;
  tauntLineId?: string;
  isFinalShowdown?: boolean;
}

export interface CrossExaminationChallenge {
  id: string;
  hearingIndex: number;
  hearingNumber?: 1 | 2 | 3;
  title: string;
  transitionTag?: string;
  transitionTitle?: string;
  witnessId: SpeakerId;
  witnessRole: string;
  /** Narrative posture controlling Sterling's tone & penalty pacing (defaults to 'rival') */
  penaltyStance?: CourtroomPenaltyStance;
  introDialogue: DialogueLine[];
  postTestimonyChat: DialogueLine[];
  statements: TestimonyStatement[];
  targetStatementId: string;
  /** If true, player must press every statement (no contradiction) to trigger afterPressAllDialogue */
  requiresPressAllToAdvance?: boolean;
  /** Dialogue played automatically once all statements have been pressed */
  afterPressAllDialogue?: DialogueLine[];
  /** Non-penalizing guidance shown if player tries to present during a press-all testimony */
  pressAllPresentHint?: DialogueLine[];
  /** Evidence IDs from Case File that trigger a successful Objection on targetStatementId */
  acceptedEvidenceIds: string[];
  /** Optional GC-MS peak IDs accepted directly when presenting from GC-MS tab */
  acceptedPeakIds?: string[];
  /** Optional MSDS IDs accepted when cross-referenced & presented */
  acceptedMsdsIds?: string[];
  /** Optional Bench Assay IDs accepted directly */
  acceptedAssayIds?: string[];
  /** Optional FTIR band IDs accepted directly */
  acceptedFtirBandIds?: string[];
  /** Ordered sequence of interactive "Take That!" proofs after initial contradiction */
  followUpSteps?: FollowUpStep[];
  /** Dialogue played after all follow-up steps finish before advancing to the next testimony */
  intermissionAfter?: DialogueLine[];
  /** If set, plays adjournment dialogue after this testimony and transitions into Mid Dialogue -> next Phase */
  dismissHearingAfter?: DialogueLine[];
  /** Optional next investigation phase when dismissHearingAfter concludes (defaults to currentPhase + 1) */
  nextInvestigationPhaseAfter?: 2 | 3;
  objectionSuccessDialogue: DialogueLine[];
  wrongStatementFeedback: DialogueLine[];
  mayaHints: [string, string, string];
}

export type PenaltyReopenModal =
  | { kind: 'case_file'; presentMode: boolean; presentTarget?: 'evidence' | 'profiles' }
  | {
      kind: 'forensic_lab';
      tab: ForensicHubTab;
      focusedEvidenceId: string | null;
      returnToPresent: boolean;
    };

export type DialogueQueueContext =
  | { kind: 'prologue' }
  | {
      kind: 'investigation_inline';
      acquiredEvidenceId?: string;
      afterAction?:
        | 'forensic_tutorial'
        | 'gcms_tutorial'
        | 'assays_tutorial'
        | 'ftir_tutorial'
        | 'workbench_physical_tutorial'
        | 'workbench_chemical_tutorial'
        | 'ready_for_hearing';
      openLabAfter?: {
        tab: ForensicHubTab;
        evidenceId?: string;
        workbenchSubMode?: 'physical' | 'chemical';
      };
    }
  | { kind: 'ready_for_hearing'; hearingNumber?: 1 | 2 | 3 }
  | { kind: 'hearing_lobby'; hearingNumber?: 1 | 2 | 3 }
  | { kind: 'hearing_intro' }
  | { kind: 'bench_chat' }
  | { kind: 'press'; unlocksStatementId?: string; triggersPressAllAdvance?: boolean }
  | { kind: 'press_all_advance'; nextHearingIndex: number }
  | { kind: 'objection_success' }
  | { kind: 'followup_success' }
  | { kind: 'motive_success' }
  | { kind: 'intermission'; nextHearingIndex: number }
  | { kind: 'hearing1_dismissal'; nextPhase?: 2 | 3 }
  | { kind: 'mid_dialogue'; nextPhase?: 2 | 3 }
  | { kind: 'verdict_ruling' }
  | { kind: 'epilogue' }
  | { kind: 'dismissal_verdict'; verdictStamp?: VerdictStampKind }
  | { kind: 'penalty'; reopenModal?: PenaltyReopenModal };

export interface SavedDialogueState {
  queue: DialogueLine[];
  index: number;
  ctx: DialogueQueueContext;
}

export interface SavedProgress {
  caseId?: CaseId;
  investigationPhase?: 1 | 2 | 3;
  screen: GameScreen;
  activeZone: ZoneId;
  discoveredEvidenceIds: string[];
  inspectedHotspotIds: string[];
  readTalkTopicIds: string[];
  foundInspectionClueIds: string[];
  completedAssayIds: string[];
  ftirRan?: boolean;
  flaggedFtirBandIds?: string[];
  workbenchOverlayRan?: boolean;
  flaggedHardwareIds?: string[];
  flaggedDiscrepancyIds?: string[];
  chromatogramRan: boolean;
  flaggedPeakIds: string[];
  crossReferencedMsdsIds: string[];
  inspectedPidIds: string[];
  seenTutorials: {
    investigation: boolean;
    forensicLab: boolean;
    crossExamination: boolean;
  };
  seenSpotlights?: SeenSpotlights;
  currentHearingIndex: number;
  unlockedStatementIds: string[];
  pressedStatementIds?: string[];
  credibility: number;
  mistakesCount: number;
  hintsUsed: number;
  bestRank?: 'S' | 'A' | 'B';
  /** Exact dialogue & scene checkpoint so Continue resumes precisely where the player left off */
  activeDialogue?: SavedDialogueState | null;
  hearingPhase?: HearingSubPhase;
  statementIndex?: number;
  pendingFollowUp?: boolean;
  followUpStepIndex?: number;
  pendingMotiveProof?: boolean;
  witnessMoodOverride?: CharacterMood | null;
  showEpilogueSummary?: boolean;
  visitedZones?: ZoneId[];
  metCharacterIds?: SpeakerId[];
  announcedZoneUnlockIds?: ZoneId[];
  presentedWitnessReactionIds?: string[];
  matchedEvidencePairIds?: string[];
  savedAt: string;
}
