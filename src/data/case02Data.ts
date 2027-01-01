import type {
  ChemicalAssay,
  ChromatogramPeak,
  CrossExaminationChallenge,
  DialogueLine,
  DismissalVerdictResult,
  EvidenceItem,
  FtirBand,
  InvestigationZone,
  MsdsRecord,
  PidComponent,
  SavedProgress,
} from '../types/game';
import { ASSETS } from './assets';

// ============================================================================
// EPISODE 02: TURNABOUT DISTILLATION — MERIDIAN PETROCHEM · COLUMN T-410
// ============================================================================

export const CASE_02_PROLOGUE: DialogueLine[] = [
  {
    id: 'c2-pro-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'March 14, 2024 · 06:15 AM\nMeridian Petrochem — Fractionation Block T-410, Port Beaumont',
  },
  {
    id: 'c2-pro-2',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    sfx: 'shock',
    shake: 'light',
    text: 'Three-forty-six in the morning, Alex!',
  },
  {
    id: 'c2-pro-2-b',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Reboiler E-410B blew its bottom vapor line into a forty-foot flare plume, and Meridian’s lawyers somehow beat the fire marshal to the gate?!',
  },
  {
    id: 'c2-pro-3',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'Easy, Maya—catch your breath before you drop that dispatch sheet over the railing.',
  },
  {
    id: 'c2-pro-3-b',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'A flash eruption on a thirty-meter naphtha column is going to bring out every corporate suit in Port Beaumont.',
  },
  {
    id: 'c2-pro-4',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'I know... My older brother worked graveyard rounds on a fractionation tower just like T-410.',
  },
  {
    id: 'c2-pro-4-c',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: "He called the reboiler the tower's beating furnace—if stray liquid ever flashes into steam inside it, the volume explodes over a thousandfold in seconds.",
  },
  {
    id: 'c2-pro-5-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Yet before the steel even cools, management always points straight at the board operator. Not on our watch.',
  },
  {
    id: 'c2-pro-6',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Agreed. Every molecule leaves a receipt—even after a forty-foot fireball.',
  },
  {
    id: 'c2-pro-7',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: 'Poetic as ever, "Ace." Though I am afraid your receipts will be disappointingly blank this morning.',
  },
  {
    id: 'c2-pro-8',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Arthur Sterling?! Wait—Meridian Petrochem retained you before dawn?!',
  },
  {
    id: 'c2-pro-9',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: "Meridian's general counsel called me at four in the morning—and unlike my last client, I verified every page myself.",
  },
  {
    id: 'c2-pro-9-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Certified dry feedstock, spotless catch-basin chemistry, and a board operator who froze at her console.',
  },
  {
    id: 'c2-pro-10',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'With Reboiler E-410B locked behind a 220 °C cordon until tonight, the Board opens at 11:00 AM—bring hard proof, Mr. Chen, not hunches.',
  },
  {
    id: 'c2-pro-10b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'You checked the front pages, Counsel. Let us see how well your story holds up once we read the steel.',
  },
  {
    id: 'c2-pro-11',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'thought',
    text: '(A hearing at eleven before the reboiler even cools? Sterling is betting we cannot gather enough proof to keep the case open.)',
  },
  {
    id: 'c2-pro-11-c',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'thought',
    text: '(Let us start on the T-410 Tower Deck.)',
  },
];

// ============================================================================
// EVIDENCE ITEMS (5 Exam 1 + 5 Brand-New Exam 2 Exhibits)
// ============================================================================

export const CASE_02_EVIDENCE_ITEMS: EvidenceItem[] = [
  // ---- EXAMINATION 1 EXHIBITS ----
  {
    id: 'c2_ev_pid',
    title: 'Unit T-410 Fractionation Block P&ID',
    shortTitle: 'Unit T-410 P&ID',
    category: 'Equipment Blueprint',
    investigationPhase: 1,
    summary:
      'Piping & Instrumentation Diagram for Heavy Naphtha Column T-410, showing Reboiler E-410B, Thermowell TI-410B, Bypass Jumper V-412, Overhead Condenser E-411, Reflux Drum D-410, and Flare Header FL-410.',
    upgradedSummary:
      'Unit T-410 P&ID maps the full fractionation circuit—including Bypass Jumper V-412 connecting the lower turnaround piping to Reboiler E-410B\'s bottom sump, Thermowell TI-410B on the shell return, and Overhead Relief FL-410.',
    thumbnailUrl: ASSETS.propC2PidDistillation,
    linkedTool: 'pid',
  },
  {
    id: 'c2_ev_flare_log',
    title: 'Overhead Flare & Pressure Strip Log',
    shortTitle: 'Flare & Pressure Log',
    category: 'Plant Logs & Sensor Data',
    investigationPhase: 1,
    summary:
      'Continuous strip log from Column T-410 Overhead Pressure Transmitter PT-410 and Flare Header FL-410. Inspect both sides closely.',
    upgradedSummary:
      'Front log proves Flare Header FL-410 spiked sharply at 03:40 AM—SIX MINUTES before TI-410B ever moved off 172 °C. Back relief ledger records PSV-410 chattering three times between 03:40 and 03:45 AM.',
    thumbnailUrl: ASSETS.propC2FlareLog,
    linkedTool: 'samples',
    inspectionModel: 'c2_flare_log',
    inspectionClues: [
      {
        id: 'c2_clue_flare_spike',
        face: 'front',
        label: '03:40 AM Flare Surge Trace',
        shortBadge: '03:40 AM Surge',
        xPercent: 52,
        yPercent: 48,
        findingText:
          'FL-410 gas flow jumped from 40 kg/h to 1,890 kg/h at 03:40:15 AM—six full minutes before the 03:46 AM reboiler alarm!',
        contradictionNote:
          'Contradicts any claim that column pressure stayed flat until 03:46 AM.',
      },
      {
        id: 'c2_clue_flare_relief',
        face: 'back',
        label: 'PSV-410 Chatter Tally',
        shortBadge: 'PSV-410 Chatter',
        xPercent: 50,
        yPercent: 54,
        findingText:
          'Reverse relief-valve log shows Overhead Safety Valve PSV-410 lifted and chattered three times (03:40, 03:42, 03:44 AM) from sudden trapped steam and vapor surges.',
        contradictionNote:
          'Proves violent vapor flashing was already rocking Column T-410 while TI-410B still read flat.',
      },
    ],
  },
  {
    id: 'c2_ev_dcs_log',
    title: 'T-410 DCS Historian Printout',
    shortTitle: 'T-410 DCS Historian',
    category: 'Plant Logs & Sensor Data',
    investigationPhase: 1,
    summary:
      'Night-shift DCS trend table for Reboiler E-410B temperature (TI-410B) and sump level (LI-410B). Inspect front and reverse sides closely.',
    upgradedSummary:
      'Front trend shows TI-410B eerily locked at 172.0 °C until rupture. Back sump-level ledger reveals an unexplained +14,000 L bottom sump jump at 02:10 AM (and a secondary surge at 03:15 AM) while feed rate stayed constant.',
    thumbnailUrl: ASSETS.propC2DcsHistorian,
    linkedTool: 'samples',
    inspectionModel: 'c2_dcs_sheet',
    inspectionClues: [
      {
        id: 'c2_clue_dcs_flatline',
        face: 'front',
        label: 'TI-410B 172.0 °C Flatline',
        shortBadge: '172.0 °C Flatline',
        xPercent: 50,
        yPercent: 44,
        findingText:
          'TI-410B recorded an unnaturally rigid 172.0 °C from 02:00 AM through 03:45 AM despite rising steam-oil duty—zero thermal ripple even during the 03:40 AM flare surge.',
        contradictionNote:
          'Suggests TI-410B was either thermally insulated by fouling or artificially offset.',
      },
      {
        id: 'c2_clue_dcs_sump',
        face: 'back',
        label: '02:10 AM Sump-Level Jump',
        shortBadge: '+14,000 L Jump',
        xPercent: 50,
        yPercent: 56,
        findingText:
          'Reverse sump-level log shows LI-410B jumped by +14,000 L between 02:10 AM and 02:22 AM (plus a secondary churn at 03:15 AM) even though upstream feed valve FV-401 never moved!',
        contradictionNote:
          'Proves an unlogged liquid charge entered the bottom circuit at 02:10 AM.',
      },
    ],
  },
  {
    id: 'c2_ev_desalter_cert',
    title: 'Upstream Desalter Feedstock Certificate',
    shortTitle: 'Desalter Feed Cert',
    category: 'Safety Violation Report',
    investigationPhase: 1,
    summary:
      'Delivery moisture and salt certificate for the crude heavy-naphtha feed entering Column T-410 from Desalter D-100. Inspect both sides closely.',
    upgradedSummary:
      'Front certificate confirms feedstock moisture stayed below 15 ppm H₂O (bone-dry spec). Reverse custody log verifies zero desalter carryover or brine upsets all shift—ruling out wet upstream crude.',
    thumbnailUrl: ASSETS.propC2DesalterCert,
    linkedTool: 'samples',
    inspectionModel: 'c2_desalter_cert',
    inspectionClues: [
      {
        id: 'c2_clue_desalter_dry',
        face: 'front',
        label: 'Moisture < 15 ppm H₂O',
        shortBadge: '< 15 ppm H₂O',
        xPercent: 52,
        yPercent: 46,
        findingText:
          'Certified online Karl Fischer feed analyzer: 11.4 ppm H₂O (Spec Limit < 15 ppm). Upstream naphtha entering T-410 was bone-dry.',
        contradictionNote:
          'Disproves any claim that wet crude from the upstream desalter caused a boil-over.',
      },
      {
        id: 'c2_clue_desalter_seal',
        face: 'back',
        label: 'Custody Seal & Zero-Trip Audit',
        shortBadge: 'Zero Desalter Trips',
        xPercent: 50,
        yPercent: 58,
        findingText:
          'Reverse transfer audit confirms Desalter D-100 brine interface stayed steady at 42% all night—zero carryover alarms from 23:30 PM through 04:00 AM.',
        contradictionNote:
          'Confirms any water or polar liquid inside E-410B entered downstream of the desalter.',
      },
    ],
  },
  {
    id: 'c2_ev_surface_gcms',
    title: 'Surface Catch-Basin GC-MS Report',
    shortTitle: 'Surface GC-MS Report',
    category: 'Mass Spectrometry',
    investigationPhase: 1,
    summary:
      'GC-MS analysis of liquid skimmed from the open concrete catch basin outside Reboiler E-410B at 05:45 AM. Shows clean heavy naphtha with zero detected contaminants.',
    upgradedSummary:
      'GC-MS confirms the outer catch basin held clean heavy naphtha with a slight trace of fresh flush hydrocarbon (n-Decane at 0.45% wt)—still leaving the chemistry inside locked Reboiler E-410B unproven.',
    thumbnailUrl: ASSETS.propC2SurfaceGcms,
    linkedTool: 'gcms',
  },

  // ---- EXAMINATION 2 BRAND-NEW EXHIBITS ----
  {
    id: 'c2_ev_sump_vial',
    title: 'Reboiler Sump Vial #E410-S',
    shortTitle: 'Sump Vial #E410-S',
    category: 'Laboratory Sample',
    investigationPhase: 2,
    summary:
      'Sealed deep-sump sample drawn directly from Reboiler E-410B\'s lower drain after the 220 °C thermal lockout cleared. Inspect closely in 3D and analyze on the FTIR Spectrometer.',
    upgradedSummary:
      'Close inspection reveals two separate liquid layers (dark naphtha over cloudy water-and-glycol sludge) plus an emerald-cyan UV glow ring. Verified by FTIR Spectrometer (3360 cm⁻¹ water/glycol dip and 1242 cm⁻¹ diphenyl-oxide thermal oil dip).',
    thumbnailUrl: ASSETS.propC2SumpVial,
    linkedTool: 'ftir',
    inspectionModel: 'c2_sump_vial_360',
    inspectionClues: [
      {
        id: 'c2_clue_sump_phase',
        face: 'front',
        label: 'Separated Water & Glycol Layer',
        shortBadge: '2-Phase Sludge',
        xPercent: 50,
        yPercent: 64,
        findingText:
          'Unlike clean naphtha, Sump Vial #E410-S splits into two sharp layers: hydrocarbon on top and dense, cloudy amber-gray water-and-glycol sludge at the bottom!',
        contradictionNote:
          'Proves heavy water-and-glycol liquid pooled inside E-410B—directly contradicting Hale\'s "pure dry naphtha" claim.',
      },
      {
        id: 'c2_clue_sump_uv',
        face: 'back',
        label: 'Emerald-Cyan UV Glow Ring',
        shortBadge: 'UV Glow Ring',
        xPercent: 50,
        yPercent: 48,
        findingText:
          'Under UV light along the rear glass boundary, an unmistakable emerald-cyan glow rings the layer line—classic diphenyl-oxide thermal oil!',
        contradictionNote:
          'Indicates heat-transfer oil (Therminol VP-1) leaked from E-410B\'s tubes into the process shell.',
      },
    ],
  },
  {
    id: 'c2_ev_thermowell',
    title: 'Fouled Thermowell Assembly TI-410B',
    shortTitle: 'Thermowell TI-410B',
    category: 'Broken Plant Equipment',
    investigationPhase: 2,
    summary:
      'Sheared stainless-steel temperature probe assembly unbolted from Reboiler E-410B\'s shell nozzle by Samir Okafor. Rotate it 360° to examine both the probe tip and rear flange.',
    upgradedSummary:
      'Broken probe sheath is encrusted with charred, blistered thermal-oil coke (insulating the sensor), while a brass tamper collar stamped "-18 °C BIAS" is wedged under the rear hex nut—faking the 172 °C reading.',
    thumbnailUrl: ASSETS.propC2ThermowellProbe,
    linkedTool: 'samples',
    inspectionModel: 'thermowell_probe_3d',
    inspectionClues: [
      {
        id: 'c2_clue_tw_coke',
        face: 'front',
        label: 'Blistered Thermal-Oil Coke Crust',
        shortBadge: 'Coke Encrustation',
        xPercent: 56,
        yPercent: 50,
        findingText:
          'A thick, glassy black crust of baked diphenyl-oxide oil coats the bent probe tip—insulating the sensor and delaying heat readings by over six minutes!',
        contradictionNote:
          'Explains why Flare FL-410 surged 6 minutes before TI-410B reacted—and matches the burnt-oil FTIR dip at 1715 cm⁻¹.',
      },
      {
        id: 'c2_clue_tw_collar',
        face: 'back',
        label: 'Tampered "-18 °C" Bias Collar',
        shortBadge: '-18 °C Bias Collar',
        xPercent: 44,
        yPercent: 46,
        findingText:
          'Wedged behind the rear transmitter flange nut is an unauthorized brass calibration shim stamped "-18 °C BIAS / MASK 190°C→172°C" with fresh wrench burrs!',
        contradictionNote:
          'Proves TI-410B was deliberately rigged to display a calm 172 °C while E-410B actually cooked above 190 °C.',
      },
    ],
  },
  {
    id: 'c2_ev_tube_report',
    title: 'E-410B Tube-Bundle Integrity Report',
    shortTitle: 'Tube Integrity Report',
    category: 'Integrity Report',
    investigationPhase: 2,
    summary:
      'Ultrasonic tube-wall inspection report for Reboiler E-410B pulled from Meridian\'s QA integrity binder. Inspect both front table and reverse approval stamp.',
    upgradedSummary:
      'Front report dated March 3, 2024 logs 14% tube-wall thinning and diphenyl-oxide micro-weeping across Tubes 18–24. Back page carries Victor Hale\'s red stamp: "DEFER TO Q2 — PRODUCTION HOLD · V.H." to avoid a $2.4M Q1 turnaround penalty.',
    thumbnailUrl: ASSETS.propC2TubeReport,
    linkedTool: 'samples',
    inspectionModel: 'c2_tube_report',
    inspectionClues: [
      {
        id: 'c2_clue_tube_wall',
        face: 'front',
        label: '14% Wall Thinning & Micro-Weeping',
        shortBadge: '14% Tube Thinning',
        xPercent: 50,
        yPercent: 48,
        findingText:
          'Ultrasonic tube scan dated March 3, 2024 flags critical 14% wall loss on Reboiler E-410B Tubes 18–24 with confirmed diphenyl-oxide micro-weeping into the process shell—MANDATORY SHUTDOWN RECOMMENDED.',
        contradictionNote:
          'Proves Hale knew E-410B\'s heating tubes were leaking thermal oil 11 days before the eruption.',
      },
      {
        id: 'c2_clue_tube_defer',
        face: 'back',
        label: 'Hale\'s "DEFER TO Q2" Stamp',
        shortBadge: '$2.4M Deferral Stamp',
        xPercent: 50,
        yPercent: 56,
        findingText:
          'Reverse executive override box stamped in red: "DEFER TO Q2 — PRODUCTION HOLD · V.H." Margin note: "Shutdown triggers $2.4M Q1 contract shortfall penalty—hold until April turnaround."',
        contradictionNote:
          'Establishes Hale\'s $2.4M financial motive for concealing the failing reboiler.',
      },
    ],
  },
  {
    id: 'c2_ev_weighbridge_slip',
    title: 'South Gate Weighbridge Slip #WG-210',
    shortTitle: 'Weighbridge Slip #WG-210',
    category: 'Gate & Transfer Log',
    investigationPhase: 2,
    summary:
      'Automated axle-scale ticket printed at Meridian\'s South Gate Truck Scale during the night shift of March 14, 2024. Inspect front and reverse sides closely.',
    upgradedSummary:
      'Front ticket logs an unmarked vacuum tanker entering at 01:58 AM weighing 36.4 tons (LOADED) and exiting at 02:24 AM weighing 22.1 tons (EMPTY)—delivering 14.3 tons INTO Meridian. Back stub routes it to Bay 4 with NO driver name printed.',
    thumbnailUrl: ASSETS.propC2WeighbridgeSlip,
    linkedTool: 'samples',
    inspectionModel: 'c2_weighbridge_slip',
    inspectionClues: [
      {
        id: 'c2_clue_wb_weights',
        face: 'front',
        label: '36.4 t IN → 22.1 t OUT (-14.3 t)',
        shortBadge: '14.3 t Delivered IN',
        xPercent: 50,
        yPercent: 48,
        findingText:
          'Scale Ticket #WG-210: INBOUND 01:58 AM = 36.4 metric tons (LOADED). OUTBOUND 02:24 AM = 22.1 metric tons (EMPTY). Net delta: 14.3 tons (~14,000 L) UNLOADED INSIDE MERIDIAN!',
        contradictionNote:
          'Shatters any claim that the midnight tanker arrived empty to haul waste OUT.',
      },
      {
        id: 'c2_clue_wb_bay',
        face: 'back',
        label: 'Bay 4 Night Pass (Unlisted Driver)',
        shortBadge: 'Bay 4 Night Pass',
        xPercent: 50,
        yPercent: 54,
        findingText:
          'Reverse gate authorization routes unmarked contractor tanker TRK-99X straight to Bay 4 Reboiler Alley under "SUPERVISOR NIGHT ESCORT — DRIVER ID OMITTED."',
        contradictionNote:
          'Ties the 01:58–02:24 AM tanker directly to Bay 4 right during the 02:10 AM sump-level spike.',
      },
    ],
  },
  {
    id: 'c2_ev_slop_ticket',
    title: 'Slop-Transfer & Bypass Ticket #M-904',
    shortTitle: 'Slop Ticket #M-904',
    category: 'Gate & Transfer Log',
    investigationPhase: 2,
    summary:
      'Oil-stained contractor voucher recovered by Samir Okafor behind Bypass Valve V-412\'s sheet-metal guard plate. Inspect both front and reverse sides closely.',
    upgradedSummary:
      'Front lists a decoy "Routine Basin Wash." Back carries handwritten dump orders: "OPEN V-412 · 02:10 AM · 14,000 L RECLAIMED GLYCOL SLOP · HOLD TI-410B AT 172C", supervisor code SUP-VH-04, and a $12,000 off-book cash kickback paid to Hale.',
    thumbnailUrl: ASSETS.propC2SlopTicket,
    linkedTool: 'samples',
    inspectionModel: 'c2_slop_ticket',
    inspectionClues: [
      {
        id: 'c2_clue_slop_order',
        face: 'front',
        label: 'Suspicious "Routine Flush" Header',
        shortBadge: 'Crossed-Out Manifest',
        xPercent: 50,
        yPercent: 45,
        findingText:
          'Front voucher #M-904 is billed as "Bay 4 Catch-Basin Vacuum Rinse — No Process Tie-In", with a heavily crossed-out manifest code.',
        contradictionNote:
          'The crossed-out manifest code and odd "No Process Tie-In" wording do not match a voucher tucked behind Bypass Valve V-412.',
      },
      {
        id: 'c2_clue_slop_back',
        face: 'back',
        label: '02:10 AM V-412 Dump & $12,000 Kickback',
        shortBadge: 'SUP-VH-04 · $12K Kickback',
        xPercent: 50,
        yPercent: 56,
        findingText:
          'Back instructions in black marker: "OPEN V-412 · 02:10 AM · 14,000 L RECLAIMED GLYCOL SLOP · HOLD TI-410B AT 172C · AUTH: SUP-VH-04 · $12,000 CASH KICKBACK TO SUP-VH-04 ON EXIT."',
        contradictionNote:
          'Directly links Victor Hale (SUP-VH-04) to the illegal midnight glycol-slop dump through Bypass V-412.',
      },
    ],
  },
];

// ============================================================================
// GC-MS PEAKS (Exam 1 — Clean Surface Catch-Basin Naphtha Baseline!)
// ============================================================================

export const CASE_02_GCMS_PEAKS: ChromatogramPeak[] = [
  {
    id: 'c2_peak_heptane',
    retentionTimeMin: 3.15,
    widthMin: 0.35,
    measuredConc: 18.4,
    specConc: 18.5,
    unit: '% wt',
    compoundName: 'n-Heptane (Light Fraction)',
    formula: 'C₇H₁₆',
    isAnomalous: false,
    forensicNote:
      'Normal light paraffinic cut matching Meridian heavy naphtha baseline. Zero abnormality in the surface catch-basin sample.',
    mzFragments: [
      { mz: 43, relIntensity: 100, label: 'C₃H₇⁺' },
      { mz: 71, relIntensity: 54, label: 'C₅H₁₁⁺' },
      { mz: 100, relIntensity: 22, label: 'M⁺' },
    ],
  },
  {
    id: 'c2_peak_toluene',
    retentionTimeMin: 5.4,
    widthMin: 0.42,
    measuredConc: 31.2,
    specConc: 31.0,
    unit: '% wt',
    compoundName: 'Toluene (Aromatic Cut)',
    formula: 'C₇H₈',
    isAnomalous: false,
    linkedMsdsId: 'msds_c2_naphtha',
    forensicNote:
      'Within 0.2% of target heavy naphtha specification. Surface catch-basin fluid shows no sign of thermal cracking or polar dilution.',
    mzFragments: [
      { mz: 91, relIntensity: 100, label: 'C₇H₇⁺ (Tropylium)' },
      { mz: 92, relIntensity: 68, label: 'M⁺' },
      { mz: 65, relIntensity: 16 },
    ],
  },
  {
    id: 'c2_peak_xylene',
    retentionTimeMin: 8.1,
    widthMin: 0.46,
    measuredConc: 48.9,
    specConc: 49.0,
    unit: '% wt',
    compoundName: 'Mixed Xylenes (Heavy Naphtha)',
    formula: 'C₈H₁₀',
    isAnomalous: false,
    linkedMsdsId: 'msds_c2_naphtha',
    forensicNote:
      'Dominant heavy naphtha cut completely in spec—matching Meridian\'s claim that the liquid skimmed from the outer concrete catch basin was ordinary clean naphtha.',
    mzFragments: [
      { mz: 91, relIntensity: 100, label: 'C₇H₇⁺' },
      { mz: 106, relIntensity: 62, label: 'M⁺' },
      { mz: 77, relIntensity: 14 },
    ],
  },
  {
    id: 'c2_peak_trace_wash',
    retentionTimeMin: 11.2,
    widthMin: 0.3,
    measuredConc: 0.45,
    specConc: 0.05,
    unit: '% wt',
    compoundName: 'Fresh Flush Naphtha Marker (n-Decane)',
    formula: 'C₁₀H₂₂',
    isAnomalous: true,
    anomalyDirection: 'spike',
    linkedMsdsId: 'msds_c2_naphtha',
    forensicNote:
      'Slightly elevated clean flush-oil hydrocarbon marker (0.45% vs 0.05% spec)—suggests the outer catch basin was freshly rinsed, though it cannot by itself prove what sat inside Reboiler E-410B.',
    mzFragments: [
      { mz: 57, relIntensity: 100, label: 'C₄H₉⁺', isDiagnostic: true },
      { mz: 71, relIntensity: 48 },
      { mz: 142, relIntensity: 18, label: 'M⁺', isDiagnostic: true },
    ],
  },
];

// ============================================================================
// BENCH CHEMICAL ASSAYS (Introduced in Examination 2 for Sump Vial #E410-S!)
// ============================================================================

export const CASE_02_BENCH_ASSAYS: ChemicalAssay[] = [
  {
    id: 'c2_assay_kf',
    name: 'Karl Fischer Moisture Test',
    methodTag: 'ASTM D6304 · H₂O',
    sampleMeasured: '6,420',
    specLimit: '< 50',
    unit: 'ppm H₂O',
    idleColor: '#1E293B',
    reactedColor: '#D97706',
    controlColor: '#38BDF8',
    visualDescription:
      'The test cell turns deep amber immediately as it measures a huge load of free water trapped in the E-410B sump sample.',
    contradictionSummary:
      '6,420 ppm H₂O is 128× above the 50 ppm dry-naphtha limit—flashing violently to steam inside a 190 °C reboiler shell!',
  },
  {
    id: 'c2_assay_glycol',
    name: 'Periodic Acid / Schiff Glycol Test',
    methodTag: 'ASTM E202 · GLYCOL',
    sampleMeasured: 'POSITIVE (8.4% wt)',
    specLimit: 'NEGATIVE (0.0%)',
    unit: 'Ethylene Glycol',
    idleColor: '#334155',
    reactedColor: '#DB2777',
    controlColor: '#CBD5E1',
    visualDescription:
      'The glycol reagent turns vivid crimson-magenta within seconds, while the clean naphtha control stays completely colorless.',
    contradictionSummary:
      'Confirms 8.4% wt reclaimed ethylene glycol wash slop inside Reboiler E-410B—an industrial antifreeze phase that has no business inside a dry naphtha column!',
  },
  {
    id: 'c2_assay_uv_dpo',
    name: 'UV-365 nm Diphenyl Oxide Fluorescence Screen',
    methodTag: 'UV-365 · FLUORESCENCE',
    sampleMeasured: 'POSITIVE (1,940 ppm)',
    specLimit: 'DARK (0 ppm)',
    unit: 'Diphenyl Oxide',
    idleColor: '#0F172A',
    reactedColor: '#10B981',
    controlColor: '#0F172A',
    visualDescription:
      'Under 365 nm UV light, diphenyl-oxide oil gives off an intense emerald-cyan glow right along the boundary between the liquid layers.',
    contradictionSummary:
      'Confirms strong diphenyl-oxide fluorescence (1,940 ppm)—matching Therminol VP-1 heat-transfer oil present directly inside E-410B\'s process shell!',
  },
];

// ============================================================================
// FTIR SPECTROMETER BANDS (4000 → 500 cm⁻¹)
// ============================================================================

export const CASE_02_FTIR_BANDS: FtirBand[] = [
  {
    id: 'ftir_oh_3360',
    wavenumberCm1: 3360,
    widthCm1: 210,
    sampleTransmittance: 18,
    refTransmittance: 95,
    functionalGroup: 'Water & Glycol Dip (O–H Bond)',
    assignment: 'Ethylene Glycol & Free Water Phase',
    isAnomalous: true,
    linkedMsdsId: 'msds_c2_glycol',
    secondaryMsdsIds: ['msds_c2_slop'],
    forensicNote:
      'Deep broad dip centered at 3360 cm⁻¹ (18% light passed vs. 95% for clean naphtha). Unmistakable infrared signature of water and ethylene-glycol slop inside Sump Vial #E410-S.',
  },
  {
    id: 'ftir_co_1715',
    wavenumberCm1: 1715,
    widthCm1: 75,
    sampleTransmittance: 28,
    refTransmittance: 94,
    functionalGroup: 'Burnt-Oil Dip (C=O Bond)',
    assignment: 'Oxidized Thermal-Oil Coke (TI-410B Fouling)',
    isAnomalous: true,
    linkedMsdsId: 'msds_c2_dpo',
    forensicNote:
      'Sharp dip at 1715 cm⁻¹ (28% light passed) matches the scraped crust from Thermowell TI-410B—proving leaking heat-transfer oil cooked onto the probe above 190 °C.',
  },
  {
    id: 'ftir_coc_1242',
    wavenumberCm1: 1242,
    widthCm1: 68,
    sampleTransmittance: 22,
    refTransmittance: 92,
    functionalGroup: 'Thermal-Oil Ether Dip (C–O–C Bond)',
    assignment: 'Diphenyl Oxide (Therminol VP-1) Leakage',
    isAnomalous: true,
    linkedMsdsId: 'msds_c2_dpo',
    forensicNote:
      'Sharp thermal-oil fingerprint at 1242 cm⁻¹ (22% light passed vs. 92% clean baseline) is absent in crude naphtha—proving E-410B\'s heating tubes leaked Therminol VP-1 straight into the reboiler sump.',
  },
  {
    id: 'ftir_arom_748',
    wavenumberCm1: 748,
    widthCm1: 58,
    sampleTransmittance: 46,
    refTransmittance: 48,
    functionalGroup: 'Hydrocarbon Baseline Dip (C–H Bond)',
    assignment: 'Heavy Naphtha / Xylenes Matrix (Control)',
    isAnomalous: false,
    linkedMsdsId: 'msds_c2_naphtha',
    forensicNote:
      'Expected hydrocarbon band at 748 cm⁻¹ closely matching the clean heavy naphtha reference overlay (46% vs. 48%). Normal background signal.',
  },
];

// ============================================================================
// MSDS REFERENCE LIBRARY (Case 02 Chemicals)
// ============================================================================

export const CASE_02_MSDS_RECORDS: MsdsRecord[] = [
  {
    id: 'msds_c2_naphtha',
    chemicalName: 'Heavy Petroleum Naphtha (Column T-410 Feed)',
    formula: 'C₇–C₁₀ Mixture',
    casNumber: '64742-48-9',
    nfpa: { health: 1, flammability: 3, instability: 0 },
    flashPointC: '38 °C',
    thermalDecompositionC: '> 340 °C (stable under 210 °C)',
    incompatibilities: ['Strong oxidizers', 'Entrained free water above 120 °C'],
    criticalClause:
      'Dry heavy naphtha (< 50 ppm H₂O) boils smoothly across 155–185 °C with zero spontaneous vapor-flash eruption.',
    section10Summary:
      'Chemically stable under normal fractionation temperatures. Sudden vapor-flash eruptions in dry naphtha reboilers require an external low-boiling contaminant phase entering the hot shell.',
    investigationPhase: 1,
    isCaseRelevant: false,
  },
  {
    id: 'msds_c2_glycol',
    chemicalName: 'Aqueous Ethylene Glycol Wash Slop',
    formula: 'HOCH₂CH₂OH + H₂O',
    casNumber: '107-21-1',
    nfpa: { health: 2, flammability: 1, instability: 0 },
    flashPointC: '111 °C (glycol)',
    thermalDecompositionC: 'Water phase flashes violently at 100 °C (> 1,600× vapor expansion)',
    incompatibilities: ['Hot hydrocarbon reboilers (> 140 °C)', 'Superheated thermal-oil shells'],
    criticalClause:
      'SECTION 10 BOIL-OVER WARNING: Introducing water-and-glycol slop (> 500 ppm H₂O) into a >170 °C hydrocarbon reboiler causes heavy liquid to sink and then flash violently to steam!',
    section10Summary:
      'Dense water and glycol sink beneath hot naphtha until rising heat turns the layers over and triggers sudden steam flashing—expanding 1,600-fold and rupturing column vapor lines.',
    contradictsHearingId: 'c2-h5',
    investigationPhase: 2,
    isCaseRelevant: true,
  },
  {
    id: 'msds_c2_dpo',
    chemicalName: 'Diphenyl Oxide / Biphenyl Heat-Transfer Oil (Therminol VP-1)',
    formula: 'C₁₂H₁₀O',
    casNumber: '101-84-8',
    nfpa: { health: 2, flammability: 1, instability: 0 },
    flashPointC: '115 °C',
    thermalDecompositionC: 'Cokes rapidly on hot metal surfaces > 190 °C with air/water ingress',
    incompatibilities: ['Water phases (rapid breakdown & crusting)', 'Oxidizing atmospheres'],
    criticalClause:
      'SECTION 9 & 10 DIAGNOSTICS: Glows bright emerald-cyan under UV-365 nm light with a sharp 1242 cm⁻¹ FTIR dip; bakes into an insulating black crust on temperature probes when leaking into wet shells.',
    section10Summary:
      'Tube-side heating oil running at 265 °C inside E-410B. Any tube leak contaminates the process shell, coats sensors in insulating burnt-oil coke (1715 cm⁻¹), and destabilizes column boiling.',
    contradictsHearingId: 'c2-h7',
    investigationPhase: 2,
    isCaseRelevant: true,
  },
  {
    id: 'msds_c2_slop',
    chemicalName: 'Reclaimed Refinery Tank-Bottom Slop Oil',
    formula: 'Mixed C₆–C₁₄ + Glycol/Brine',
    casNumber: '68476-34-6',
    nfpa: { health: 2, flammability: 3, instability: 1 },
    flashPointC: '42 °C',
    thermalDecompositionC: 'Foaming & violent bumping > 110 °C',
    incompatibilities: ['Direct injection into fired/thermal-oil reboilers without water removal'],
    criticalClause:
      'REGULATORY PROHIBITION: Uncertified reclaimed slop carrying > 5% water/glycol must be routed to licensed off-site hazardous disposal—NEVER bypassed into live fractionation reboilers.',
    section10Summary:
      'Illegal on-site disposal of wet slop through live column sumps avoids hazardous-waste tipping fees while creating extreme boil-over detonation risk.',
    investigationPhase: 2,
    isCaseRelevant: true,
  },
];

// ============================================================================
// UNIT T-410 P&ID BLUEPRINT COMPONENTS
// ============================================================================

export const CASE_02_PID_COMPONENTS: PidComponent[] = [
  {
    id: 'T-410',
    tag: 'T-410',
    name: 'Heavy Naphtha Fractionation Column',
    type: 'reactor',
    designSpec: '32-tray steel tower · 172 °C bottoms · 115 psi max safe pressure',
    incidentReading: 'Violent bottom shockwave at 03:46 AM; lower vapor nozzle sheared',
    statusLabel: 'Critical',
    telemetryNotes: 'Tower pressure spiked sharply between 03:40 and 03:46 AM during the upset.',
    failureMechanism: 'Cause under investigation—rupture originated at the lower reboiler vapor return nozzle.',
    x: 42,
    y: 44,
  },
  {
    id: 'E-410B',
    tag: 'E-410B',
    name: 'Kettle Reboiler (Therminol VP-1 Heated)',
    type: 'vessel',
    designSpec: '265 °C VP-1 tube side · 172 °C shell process side · < 50 ppm H₂O',
    incidentReading: 'Ruptured at 03:46 AM; sealed behind 220 °C thermal safety cordon',
    statusLabel: 'Critical',
    telemetryNotes: 'Provides continuous heating to Column T-410 using circulating Therminol VP-1 heat-transfer oil on the tube side.',
    failureMechanism: 'Internal shell chemistry and tube bundle condition require direct post-cooldown inspection.',
    x: 68,
    y: 72,
  },
  {
    id: 'TI-410B',
    tag: 'TI-410B',
    name: 'Reboiler Return Thermowell Transmitter',
    type: 'piping',
    designSpec: '316SS immersion probe · ±0.5 °C calibration tolerance',
    incidentReading: 'Reported steady 172.0 °C on DCS historian through 03:45 AM',
    statusLabel: 'Nominal',
    telemetryNotes: 'Primary reboiler shell temperature sensor feeding the T-410 Control Room board and high-temperature alarms.',
    failureMechanism: 'Physical probe condition cannot be verified until the E-410B thermal lockout clears.',
    x: 56,
    y: 66,
  },
  {
    id: 'V-412',
    tag: 'V-412',
    name: 'Reboiler Sump Turnaround Bypass Valve',
    type: 'valve',
    designSpec: 'Locked-closed turnaround drain/flush jumper · safety seal required',
    incidentReading: 'Scheduled closed during normal operation; turnaround flush tie-in',
    statusLabel: 'Nominal',
    telemetryNotes: 'Connects the lower turnaround hose manifold directly to Reboiler E-410B\'s bottom sump, downstream of Desalter D-100.',
    failureMechanism: 'Provides a direct physical tie-in to the reboiler bottom circuit if opened during live operation.',
    x: 84,
    y: 78,
  },
  {
    id: 'E-411',
    tag: 'E-411',
    name: 'Overhead Vapor Condenser',
    type: 'vessel',
    designSpec: 'Shell-and-tube air/water cooler · 68 °C outlet',
    incidentReading: 'Overhead vapor condenser serving Tray 32 outlet',
    statusLabel: 'Faulted',
    telemetryNotes: 'Condenses overhead heavy-naphtha vapor leaving Tray 32 before routing liquid to Reflux Drum D-410.',
    failureMechanism: 'Cooling capacity can be overwhelmed if an abnormal vapor slug rises up Column T-410.',
    x: 68,
    y: 22,
  },
  {
    id: 'D-410',
    tag: 'D-410',
    name: 'Overhead Reflux Accumulator Drum',
    type: 'vessel',
    designSpec: '45% liquid level · automatic reflux return to Tray 32',
    incidentReading: 'Automated overhead reflux drum · check DCS sheet for shift levels',
    statusLabel: 'Nominal',
    telemetryNotes: 'Collects condensed overhead distillate and maintains automated reflux return to the top of Column T-410.',
    failureMechanism: 'Rapid level swings indicate abnormal overhead vapor carryover from the column.',
    x: 84,
    y: 36,
  },
  {
    id: 'FL-410',
    tag: 'FL-410',
    name: 'Overhead Relief PSV-410 & Flare Header',
    type: 'relief',
    designSpec: 'PSV-410 set 108 psi · normal purge 40 kg/h',
    incidentReading: 'Emergency overhead relief path · check flare strip-chart for incident readings',
    statusLabel: 'Critical',
    telemetryNotes: 'Emergency pressure-relief path protecting Column T-410 overhead vapor space; logs continuous mass flow.',
    failureMechanism: 'Discharges excess overhead vapor to the plant flare whenever tower pressure exceeds 108 psi.',
    x: 20,
    y: 22,
  },
];

// ============================================================================
// INVESTIGATION ZONES (3 Phase 1 Zones + 3 Phase 2 Zones — Progressive Unlock!)
// ============================================================================

export const CASE_02_ZONES: InvestigationZone[] = [
  // -------------------- EXAMINATION 1 (BEFORE HEARING 1) --------------------
  {
    id: 'c2_tower_deck',
    name: 'Column T-410 Lower Deck',
    shortName: 'T-410 Deck',
    subtitle: 'Meridian Petrochem · Fractionation Block',
    backdropImage: ASSETS.meridianTowerDeckBg,
    objectPosition: 'center center',
    presentNpcId: 'okafor',
    investigationPhase: 1,
    entryDialogue: [
      {
        id: 'c2-z1-e1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'March 14, 2024 · 06:30 AM\nMeridian Petrochem — Column T-410 Lower Deck',
      },
      {
        id: 'c2-z1-e1b',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        text: 'Whoa, look how tall Column T-410 is up close—you can still see scorch marks climbing the lower shell!',
      },
      {
        id: 'c2-z1-e1b-b',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        text: 'Let me step closer to the grating—',
      },
      {
        id: 'c2-z1-e1c',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Careful where you step, Maya—steam is still rising from the deck trench.',
      },
      {
        id: 'c2-z1-e2a',
        speakerId: 'okafor',
        speakerNameOverride: '???',
        mood: 'neutral',
        style: 'speech',
        text: 'Listen to your partner, kid—keep your boots off that drain grate unless you like boiled soles!',
      },
      {
        id: 'c2-z1-e2a-b',
        speakerId: 'okafor',
        speakerNameOverride: '???',
        mood: 'neutral',
        style: 'speech',
        text: 'Wait... those are Safety Board badges, right?',
      },
      {
        id: 'c2-z1-e2b',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Alex Chen, Lead Investigator, and my co-counsel Maya Patel. Good catch on the grate—were you on the deck crew?',
      },
      {
        id: 'c2-z1-e2',
        speakerId: 'okafor',
        mood: 'confident',
        style: 'speech',
        introducesCharacterId: 'okafor',
        text: 'Samir Okafor. I run turnaround maintenance on Block T-410 and look after the crew as union safety steward.',
      },
      {
        id: 'c2-z1-e2-b',
        speakerId: 'okafor',
        mood: 'confident',
        style: 'speech',
        text: 'Glad somebody outside Meridian management finally showed up.',
      },
      {
        id: 'c2-z1-e3',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Appreciate the heads-up, Mr. Okafor. We need to inspect Reboiler E-410B right away.',
      },
      {
        id: 'c2-z1-e4',
        speakerId: 'okafor',
        mood: 'thinking',
        style: 'speech',
        text: 'No dice until dusk—E-410B is still radiating 220 °C under thermal lockout, and nobody crosses that blast cordon safely.',
      },
      {
        id: 'c2-z1-e4-c',
        speakerId: 'okafor',
        mood: 'thinking',
        style: 'speech',
        text: 'Two of my pipefitters were fifty feet from that fireball; if the wind had shifted west, I would be calling their families right now.',
      },
      {
        id: 'c2-z1-e4b',
        speakerId: 'okafor',
        mood: 'confident',
        style: 'speech',
        text: 'Start with the deck P&ID cabinet and the flare strip recorder right here—and do not let upstairs sweet-talk you past what my crew saw.',
      },
    ],
    hotspots: [
      {
        id: 'c2_hs_pid_cabinet',
        label: 'Unit T-410 P&ID & Piping Deck',
        sublabel: 'Transfer valve & field schematic',
        xPercent: 67,
        yPercent: 74,
        kind: 'log',
        grantsEvidenceId: 'c2_ev_pid',
        dialogue: [
          {
            id: 'c2-hs1-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            text: 'Got the laminated Unit T-410 P&ID Blueprint chained beside this transfer manifold!',
          },
          {
            id: 'c2-hs1-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: "Notice Turnaround Bypass Valve V-412—it ties straight into Reboiler E-410B's bottom sump.",
          },
          {
            id: 'c2-hs1-2',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'And look at the overhead circuit: Condenser E-411, Reflux Drum D-410, and Flare Header FL-410.',
          },
          {
            id: 'c2-hs1-2-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Good—now we can trace every line on this tower.',
          },
        ],
      },
      {
        id: 'c2_hs_flare_recorder',
        label: 'Flare Header FL-410 Recorder',
        sublabel: 'Overhead pressure & relief gauges',
        xPercent: 89,
        yPercent: 57,
        kind: 'instrument',
        grantsEvidenceId: 'c2_ev_flare_log',
        dialogue: [
          {
            id: 'c2-hs2-1',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            sfx: 'chime',
            text: 'Alex, look at the Overhead Flare & Pressure Strip Log inside this gauge console!',
          },
          {
            id: 'c2-hs2-1-b',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'The ink needle went completely vertical at 03:40 AM!',
          },
          {
            id: 'c2-hs2-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Six minutes before the 03:46 AM reboiler rupture?',
          },
          {
            id: 'c2-hs2-2-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Let us bag this log and check both sides closely—there may be relief-valve notes on the back.',
          },
        ],
      },
      {
        id: 'c2_hs_tag_rack_e1',
        label: 'Stanchion Tag Plaque',
        sublabel: 'Union lockout & valve tag plate',
        xPercent: 85,
        yPercent: 38,
        kind: 'equipment',
        dialogue: [
          {
            id: 'c2-hs-tr1-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Every single valve lockout tag bolted on Samir\'s stanchion plaque is color-coded and stamped by date... except one bare rivet clip near the bottom.',
          },
          {
            id: 'c2-hs-tr1-2',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'Look at the scratched stencil beside that empty clip—"Bay 4 V-412 Guard Lock."',
          },
          {
            id: 'c2-hs-tr1-2-b',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'Either someone pulled the tag without logging it, or that bypass valve has seen unscheduled hands.',
          },
          {
            id: 'c2-hs-tr1-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: "Honestly, Samir's lockout plaque is tidier than my spice drawer.",
          },
          {
            id: 'c2-hs-tr1-3-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'If a brass lock tag went missing off this column stanchion, it was not an accident.',
          },
        ],
      },
      {
        id: 'c2_hs_bay4_curb_e1',
        label: 'Column T-410 Scorched Shell',
        sublabel: 'Black blast soot streaks on tower',
        xPercent: 49,
        yPercent: 45,
        kind: 'equipment',
        dialogue: [
          {
            id: 'c2-hs-bc1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Heavy black soot tongues lick three stories up Column T-410\'s lower shell—and down through the deck grating I can see fresh dual-axle tire scuffs curving toward Bay 4.',
          },
          {
            id: 'c2-hs-bc1-2',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'That scorched plume is thicker than a normal dry-naphtha flare, too.',
          },
          {
            id: 'c2-hs-bc1-2-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Funny—no midnight tanker deliveries or turnaround flushes are posted anywhere on the deck schedule.',
          },
          {
            id: 'c2-hs-bc1-3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Good catch.',
          },
          {
            id: 'c2-hs-bc1-3-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Nothing we can bag for a courtroom yet, so let us keep our eyes peeled for anything that explains what hit T-410 from below.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c2_talk_okafor_lockout',
        label: 'Reboiler E-410B Thermal Lockout',
        npcId: 'okafor',
        subtleClueSummary: 'Samir explains why E-410B is sealed until evening and warns about surface samples.',
        dialogue: [
          {
            id: 'c2-to-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'How long until Reboiler E-410B cools enough to pull a bottom sump sample and inspect the thermowell?',
          },
          {
            id: 'c2-to-2',
            speakerId: 'okafor',
            mood: 'thinking',
            style: 'speech',
            text: 'At least eight more hours.',
          },
          {
            id: 'c2-to-2-b',
            speakerId: 'okafor',
            mood: 'thinking',
            style: 'speech',
            text: "And take a mechanic's advice: do not trust whatever clean sample Superintendent Hale pulls from the outer concrete catch basin.",
          },
          {
            id: 'c2-to-2-c',
            speakerId: 'okafor',
            mood: 'thinking',
            style: 'speech',
            text: 'I saw a flush hose coiled by Bay 4 at five-thirty this morning.',
          },
        ],
      },
      {
        id: 'c2_talk_okafor_headlights',
        label: 'Night-Shift Activity Around Bay 4',
        npcId: 'okafor',
        subtleClueSummary: 'Samir recalls hearing a vacuum truck near South Gate around 02:00 AM.',
        dialogue: [
          {
            id: 'c2-to-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Did you notice anything strange before the 03:46 AM blast, Mr. Okafor?',
          },
          {
            id: 'c2-to-4',
            speakerId: 'okafor',
            mood: 'thinking',
            style: 'speech',
            text: 'I was wrapping a pump alignment over in Block C around two in the morning when I heard diesel air-brakes down by Bay 4.',
          },
          {
            id: 'c2-to-4-b',
            speakerId: 'okafor',
            mood: 'thinking',
            style: 'speech',
            text: 'Odd hour for a vacuum truck, since no turnaround flush was on my maintenance board.',
          },
          {
            id: 'c2-to-4-c',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'You track every truck coming through the gate from across the plant?',
          },
          {
            id: 'c2-to-4-d',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'Twenty years on refinery iron teaches your ears to flag any unscheduled rig near a hot column—my pipefitters sleep easier when I notice.',
          },
          {
            id: 'c2-to-4-e',
            speakerId: 'okafor',
            mood: 'neutral',
            style: 'speech',
            text: 'Check the control room logs—Nadia Kovács was watching the board all shift.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c2_pres_okafor_deck',
        acceptedEvidenceIds: ['c2_ev_pid', 'c2_ev_flare_log'],
        dialogue: [
          {
            id: 'c2-pr-oka1-1',
            speakerId: 'okafor',
            mood: 'thinking',
            style: 'speech',
            text: 'That piping and flare record lines up with what I heard around Bay 4 before dawn.',
          },
          {
            id: 'c2-pr-oka1-2',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'Take those numbers straight to Nadia in the control room. She watches that board every night.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c2-pr-oka1-fb-1',
        speakerId: 'okafor',
        mood: 'neutral',
        style: 'speech',
        text: 'Not my desk, Investigator. Ask Nadia on the board or check the reboiler perimeter.',
      },
    ],
  },
  {
    id: 'c2_control_room',
    name: 'T-410 Control Room',
    shortName: 'Control Room',
    subtitle: 'Meridian Petrochem · DCS Board',
    backdropImage: ASSETS.controlRoomBg,
    objectPosition: 'center center',
    presentNpcId: 'kovacs',
    investigationPhase: 1,
    unlockRequiresEvidenceIds: ['c2_ev_pid', 'c2_ev_flare_log'],
    unlockDialogue: [
      {
        id: 'c2-unl-cr-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Hold on, Alex—between the P&ID blueprint and that flare strip jumping vertical at 03:40 AM, something was already going wild inside Column T-410 six full minutes before the reboiler blew.',
      },
      {
        id: 'c2-unl-cr-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Then we need to see what the board recorded during those six minutes.',
      },
      {
        id: 'c2-unl-cr-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Let us head up to the T-410 Control Room and check the DCS logs with the night-shift operator.',
      },
    ],
    entryDialogue: [
      {
        id: 'c2-z2-e1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'March 14, 2024 · 07:10 AM\nMeridian Petrochem — Column T-410 Control Room',
      },
      {
        id: 'c2-z2-e1b',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Look at all the trend printouts spread across this console... somebody has been poring over the night shift since before sunrise.',
      },
      {
        id: 'c2-z2-e1c',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Let us not startle her—excuse me, mind if we come in?',
      },
      {
        id: 'c2-z2-e2a',
        speakerId: 'kovacs',
        speakerNameOverride: '???',
        mood: 'shocked',
        style: 'speech',
        shake: 'light',
        text: 'Ah—! Look, I already told Mr. Sterling\'s office I am not signing off on that operator-error summary!',
      },
      {
        id: 'c2-z2-e2b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Whoa, easy—we are not with Sterling! We are Alex Chen and Maya Patel from the Chemical Safety Board.',
      },
      {
        id: 'c2-z2-e2',
        speakerId: 'kovacs',
        mood: 'sweating',
        style: 'speech',
        introducesCharacterId: 'kovacs',
        text: 'Oh... thank goodness. I am Nadia Kovács—eight years running the Column T-410 board without a single safety citation.',
      },
      {
        id: 'c2-z2-e2-b',
        speakerId: 'kovacs',
        mood: 'sweating',
        style: 'speech',
        text: 'I watch every single degree on that screen like a hawk, and my gauge sat rock-steady at 172 °C right up until the floor shook.',
      },
      {
        id: 'c2-z2-e2c',
        speakerId: 'kovacs',
        mood: 'thinking',
        style: 'speech',
        text: 'Please tell me you are actually going to read the real DCS strip before Sterling hangs this whole fire on me.',
      },
      {
        id: 'c2-z2-e3',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'That is exactly why we are here, Ms. Kovács.',
      },
      {
        id: 'c2-z2-e3-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Nobody gets railroaded on our shift—take a breath and show us your console prints and feedstock certs.',
      },
    ],
    hotspots: [
      {
        id: 'c2_hs_dcs_console',
        label: 'DCS Historian Printer',
        sublabel: 'TI-410B & sump level LI-410B',
        xPercent: 10,
        yPercent: 57,
        kind: 'instrument',
        grantsEvidenceId: 'c2_ev_dcs_log',
        dialogue: [
          {
            id: 'c2-hs3-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            sfx: 'chime',
            text: 'Printed the T-410 DCS Historian! Look at TI-410B—dead flat at 172.0 °C right up to 03:45 AM without a single flicker.',
          },
          {
            id: 'c2-hs3-2',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Hang on—there is a whole sump-level ledger printed on the back of that sheet, too! We need to look over both sides carefully.',
          },
        ],
      },
      {
        id: 'c2_hs_desalter_tray',
        label: 'Feedstock Delivery Tray',
        sublabel: 'Upstream Desalter D-100 cert',
        xPercent: 74,
        yPercent: 81,
        kind: 'log',
        grantsEvidenceId: 'c2_ev_desalter_cert',
        dialogue: [
          {
            id: 'c2-hs4-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            text: 'Upstream Desalter Feedstock Certificate!',
          },
          {
            id: 'c2-hs4-1-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'The moisture analyzer certified the heavy naphtha at 11.4 ppm water—well under the 15 ppm dry limit.',
          },
          {
            id: 'c2-hs4-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Bone-dry feed coming from upstream.',
          },
          {
            id: 'c2-hs4-2-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Let us check the reverse transfer seal as well—whatever hit that reboiler did not ride in from the desalter.',
          },
        ],
      },
      {
        id: 'c2_hs_alarm_wall',
        label: 'Alarm Annunciator Displays',
        sublabel: 'Overhead & reboiler trip screens',
        xPercent: 27,
        yPercent: 40,
        kind: 'instrument',
        dialogue: [
          {
            id: 'c2-hs-aw-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Look at the glowing DCS alarm displays—the Reflux Drum D-410 High-Level indicator is still flashing amber, while the TI-410B High-Temp alert right beside it never even tripped.',
          },
          {
            id: 'c2-hs-aw-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'An explosive vapor rupture right beneath a temperature probe, and the high-temperature alarm stayed stone-cold dark...',
          },
          {
            id: 'c2-hs-aw-3',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'Either the laws of thermodynamics took a coffee break at 03:46 AM, or that console was never getting the real temperature from E-410B.',
          },
        ],
      },
      {
        id: 'c2_hs_shift_intercom',
        label: 'Shift Log & Binder Shelf',
        sublabel: 'Night-shift logbook & sticky note',
        xPercent: 51,
        yPercent: 74,
        kind: 'log',
        dialogue: [
          {
            id: 'c2-hs-si-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'Nadia\'s neatly tabbed night-shift logbook sits on the wooden binder shelf under the control window, with a bright yellow sticky note tucked inside the cover.',
          },
          {
            id: 'c2-hs-si-2',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'It reads: "02:05 — VH buzzed, Bay 4 bridle purge, hold tower trip if LI-410B blips."',
          },
          {
            id: 'c2-hs-si-2-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'She even jotted down the exact minute on her own shift binder.',
          },
          {
            id: 'c2-hs-si-3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Hardly the work of a careless operator sleeping through her shift.',
          },
          {
            id: 'c2-hs-si-3-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Though an unsigned sticky note will not sway Arthur Sterling without harder proof.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c2_talk_kovacs_shift',
        label: '03:46 AM Eruption Timeline',
        npcId: 'kovacs',
        subtleClueSummary: 'Nadia swears TI-410B never budged from 172 °C until the vapor line sheared.',
        dialogue: [
          {
            id: 'c2-tk-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'Walk us through the ten minutes before Reboiler E-410B blew, Ms. Kovács.',
          },
          {
            id: 'c2-tk-2',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'I swear on my board certification, TI-410B stayed rock-steady at 172.0 °C!',
          },
          {
            id: 'c2-tk-2-b',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'Reflux Drum D-410 started foaming around 03:41 AM, and before I could even cut reboiler oil duty, the bottom vapor nozzle blew sky-high!',
          },
          {
            id: 'c2-tk-2-c',
            speakerId: 'kovacs',
            mood: 'thinking',
            style: 'speech',
            text: 'Eight years trusting that board with my crew\'s lives, and the whole floor shook while my gauge still smiled back at 172 °C.',
          },
          {
            id: 'c2-tk-2-d',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'An operator can only act on the numbers the instruments give her—and we are going to find out why that screen lied to you.',
          },
        ],
      },
      {
        id: 'c2_talk_kovacs_hale',
        label: 'Superintendent Hale\'s Night Instructions',
        npcId: 'kovacs',
        subtleClueSummary: 'Hale called the board at 02:05 AM telling Nadia to ignore sump-level blips.',
        dialogue: [
          {
            id: 'c2-tk-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Did Superintendent Hale stop by or call the control room earlier in your shift?',
          },
          {
            id: 'c2-tk-4',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'He buzzed the intercom right around 02:05 AM—said maintenance was doing a quick level-bridle purge near Bay 4 and told me not to trip the tower if LI-410B flickered.',
          },
          {
            id: 'c2-tk-4-a',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'You did not question an unlogged purge in the middle of the graveyard shift?',
          },
          {
            id: 'c2-tk-4-b',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'Last autumn, an operator tripped T-410 on a false level blip during a tight March-style contract push and got moved off the board the next week.',
          },
          {
            id: 'c2-tk-4-c',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'So I followed his order—and now Mr. Sterling is calling me to testify first!',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c2_pres_kovacs_pressure',
        acceptedEvidenceIds: ['c2_ev_flare_log', 'c2_ev_desalter_cert', 'c2_ev_dcs_log'],
        dialogue: [
          {
            id: 'c2-pr-kov-1',
            speakerId: 'kovacs',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            text: 'Wait—look at those timestamps side by side! My screen never warned me about that surge!',
          },
          {
            id: 'c2-pr-kov-2',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'Mr. Hale told me straight out not to trip Column T-410 overnight... I should have written it down.',
          },
          {
            id: 'c2-pr-kov-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Seeing the shift records shook loose her admission about Hale. I noted that on Nadia\'s profile.)',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c2-pr-kov-fb-1',
        speakerId: 'kovacs',
        mood: 'sweating',
        style: 'speech',
        text: 'I am sorry, Investigator—I only watched the T-410 board. I do not recognize that item.',
      },
    ],
  },
  {
    id: 'c2_reboiler_perimeter',
    name: 'Reboiler E-410B Perimeter',
    shortName: 'Reboiler Alley',
    subtitle: 'Meridian Petrochem · Thermal Lockout Cordon',
    backdropImage: ASSETS.meridianReboilerAlleyBg,
    objectPosition: 'center center',
    presentNpcId: 'hale',
    investigationPhase: 1,
    unlockRequiresEvidenceIds: ['c2_ev_dcs_log', 'c2_ev_desalter_cert'],
    unlockDialogue: [
      {
        id: 'c2-unl-rp-1',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'A dead-flat 172.0 °C sensor readout on the DCS, bone-dry crude coming in from the desalter... yet the tower still suffered a violent vapor flash.',
      },
      {
        id: 'c2-unl-rp-2',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: "We still need to see the reboiler blast cordon and get management's side of the story.",
      },
      {
        id: 'c2-unl-rp-2-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Let us walk out to the Reboiler E-410B Perimeter and talk to the fractionation superintendent.',
      },
    ],
    entryDialogue: [
      {
        id: 'c2-z3-e1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'March 14, 2024 · 08:05 AM\nMeridian Petrochem — Reboiler E-410B Perimeter Cordon',
      },
      {
        id: 'c2-z3-e1b',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Phew—you can feel the heat radiating off E-410B from ten meters back!',
      },
      {
        id: 'c2-z3-e1b-b',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Alex, think we can duck under the tape to inspect the catch basin?',
      },
      {
        id: 'c2-z3-e2a',
        speakerId: 'hale',
        speakerNameOverride: '???',
        mood: 'confident',
        style: 'speech',
        text: 'I would stay behind that yellow thermal tape if I were you—E-410B\'s shell is still north of 220 °C.',
      },
      {
        id: 'c2-z3-e2b',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Good advice. Alex Chen, Chemical Safety Board—and you are with Meridian operations?',
      },
      {
        id: 'c2-z3-e2',
        speakerId: 'hale',
        mood: 'confident',
        style: 'speech',
        introducesCharacterId: 'hale',
        text: 'Victor Hale, Fractionation Superintendent. Mr. Sterling let me know the Board would be stopping by this morning.',
      },
      {
        id: 'c2-z3-e3',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'We can smell charred hydrocarbon from ten meters back, Mr. Hale. Did your lab already sample the catch basin?',
      },
      {
        id: 'c2-z3-e4',
        speakerId: 'hale',
        mood: 'confident',
        style: 'speech',
        text: 'Standard courtesy for the Board. The surface GC-MS report is sitting right on that field table—help yourself.',
      },
      {
        id: 'c2-z3-e4-b',
        speakerId: 'hale',
        mood: 'confident',
        style: 'speech',
        text: 'You will find our process chemistry spotless.',
      },
    ],
    hotspots: [
      {
        id: 'c2_hs_lockout_cordon',
        label: '220 °C Thermal Lockout Cordon',
        sublabel: 'Barricaded blast zone & flange',
        xPercent: 79,
        yPercent: 79,
        kind: 'equipment',
        dialogue: [
          {
            id: 'c2-hs5-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: "Heat shimmer is still rising behind that yellow-and-black hazard barricade sealing Reboiler E-410B's lower drain and thermowell flange.",
          },
          {
            id: 'c2-hs5-1-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'We literally cannot pull an internal sample or unbolt TI-410B until the thermal lock lifts tonight.',
          },
          {
            id: 'c2-hs5-2',
            speakerId: 'maya',
            mood: 'sweating',
            style: 'speech',
            text: 'Meaning for this morning\'s 11:00 AM hearing, all we have are deck logs, DCS printouts, and Hale\'s surface catch-basin report...',
          },
        ],
      },
      {
        id: 'c2_hs_surface_gcms_tray',
        label: 'Catch-Basin GC-MS Dossier',
        sublabel: '05:45 AM surface sample on catwalk',
        xPercent: 55,
        yPercent: 57,
        kind: 'log',
        grantsEvidenceId: 'c2_ev_surface_gcms',
        dialogue: [
          {
            id: 'c2-hs6-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            sfx: 'chime',
            text: "Loaded Meridian's Surface Catch-Basin GC-MS Report into the Forensic Lab!",
          },
          {
            id: 'c2-hs6-1-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Let us run the GC-MS sweep and check the MSDS sheets right away.',
          },
          {
            id: 'c2-hs6-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Funny how eager Hale is to hand us a spotless 05:45 AM sample scooped from the outer catch basin while Reboiler E-410B itself stays locked behind yellow tape.)',
          },
          {
            id: 'c2-hs6-2-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Let us verify every exhibit before the hearing.)',
          },
        ],
      },
      {
        id: 'c2_hs_scorched_jacket_e1',
        label: 'Scorched Reboiler Insulation',
        sublabel: 'Blistered E-410B shell jacketing',
        xPercent: 24,
        yPercent: 33,
        kind: 'equipment',
        dialogue: [
          {
            id: 'c2-hs-sj1-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Ugh—sniff the air below that blistered shell jacketing on E-410B, Alex. That is not just charred naphtha.',
          },
          {
            id: 'c2-hs-sj1-1-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'There is a weird, syrupy burnt-sugar tang hanging under the soot.',
          },
          {
            id: 'c2-hs-sj1-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Leave it to you to run an olfactory mass spec from five meters back.',
          },
          {
            id: 'c2-hs-sj1-2-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Still, we cannot scrape a sample off that shell while it is radiating 220 °C.',
          },
          {
            id: 'c2-hs-sj1-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Mark my words—once this alley cools down, that charred vessel shell is going to tell a very different story than Mr. Hale\'s tidy binder.',
          },
        ],
      },
      {
        id: 'c2_hs_catch_basin_e1',
        label: 'Concrete Catch-Basin Grate',
        sublabel: 'Freshly rinsed floor drain trench',
        xPercent: 38,
        yPercent: 88,
        kind: 'valve',
        dialogue: [
          {
            id: 'c2-hs-cb1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Look down at this recessed concrete catch-basin grate—the entire trench is glistening with fresh clear rinse runoff, and the soot around the lip has been scrubbed clean.',
          },
          {
            id: 'c2-hs-cb1-2',
            speakerId: 'maya',
            mood: 'sweating',
            style: 'speech',
            text: 'Spotless concrete trench, shimmering clean rinse water, and a spotless 05:45 AM surface sample...',
          },
          {
            id: 'c2-hs-cb1-2-b',
            speakerId: 'maya',
            mood: 'sweating',
            style: 'speech',
            text: 'What a miraculous coincidence, right?',
          },
          {
            id: 'c2-hs-cb1-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Suspicious as this freshly scrubbed grate looks, suspicion alone will not stop Sterling from tearing us apart in the hearing.)',
          },
          {
            id: 'c2-hs-cb1-3-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(We will need hard numbers from the logs and lab.)',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c2_talk_hale_cause',
        label: 'Hale\'s Theory of the Blast',
        npcId: 'hale',
        subtleClueSummary: 'Hale blames Nadia Kovács for letting reflux foam destabilize the tower.',
        dialogue: [
          {
            id: 'c2-th-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'You run Block T-410, Mr. Hale. What is your explanation for a vapor-flash rupture when TI-410B read 172 °C?',
          },
          {
            id: 'c2-th-2',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'Simple board-operator error.',
          },
          {
            id: 'c2-th-2-b',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'Ms. Kovács let Reflux Drum D-410 surge to 84% and dumped cold liquid slugs down the trays until the bottom flashed.',
          },
          {
            id: 'c2-th-2-c',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'Unfortunate—and entirely preventable.',
          },
        ],
      },
      {
        id: 'c2_talk_hale_flush',
        label: 'Bay 4 Catch-Basin Sample',
        npcId: 'hale',
        subtleClueSummary: 'Hale insists the 05:45 AM surface basin sample represents Reboiler E-410B.',
        dialogue: [
          {
            id: 'c2-th-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Was the concrete catch basin washed down at all before your tech pulled the 05:45 AM GC-MS sample?',
          },
          {
            id: 'c2-th-4',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'Fire-suppression foam washdown is standard safety protocol, Ms. Patel.',
          },
          {
            id: 'c2-th-4-b',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'The hydrocarbon layer collected at 05:45 AM came straight from the spilled process naphtha—and as you will see, it is textbook clean.',
          },
          {
            id: 'c2-th-4-c',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Awfully proactive to pull your own catch-basin sample before the Safety Board even cleared the front gate, Mr. Hale.',
          },
          {
            id: 'c2-th-4-d',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'Evidence preservation, Mr. Chen—eighteen years running refineries teaches you to document clean chemistry before regulators start guessing.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c2_pres_hale_paperwork',
        acceptedEvidenceIds: ['c2_ev_desalter_cert', 'c2_ev_surface_gcms', 'c2_ev_flare_log'],
        dialogue: [
          {
            id: 'c2-pr-hale-1',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'Routine Meridian documentation, Investigator. Every signature is properly filed.',
          },
          {
            id: 'c2-pr-hale-2',
            speakerId: 'hale',
            mood: 'neutral',
            style: 'speech',
            text: 'If you think you spotted a discrepancy, bring it before the Board.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c2-pr-hale-fb-1',
        speakerId: 'hale',
        mood: 'confident',
        style: 'speech',
        text: 'Interesting, though hardly relevant to a thermal lockout perimeter. Please keep clear of the tape.',
      },
    ],
  },

  // -------------------- EXAMINATION 2 (BETWEEN HEARING 1 & HEARING 2) --------------------
  {
    id: 'c2_reboiler_sump',
    name: 'Reboiler E-410B Sump Access',
    shortName: 'E-410B Sump',
    subtitle: 'Meridian Petrochem · Lockout Lifted',
    backdropImage: ASSETS.meridianReboilerAlleyBg,
    objectPosition: 'center center',
    presentNpcId: 'okafor',
    investigationPhase: 2,
    entryDialogue: [
      {
        id: 'c2-z4-e1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'March 14, 2024 · 07:45 PM\nMeridian Petrochem — Reboiler E-410B Sump (Thermal Lockout Lifted)',
      },
      {
        id: 'c2-z4-e2',
        speakerId: 'okafor',
        mood: 'confident',
        style: 'speech',
        text: "Lockout tags are off, shell is down to 48 °C, and Chair Morales's recess warrant just put Meridian security on the other side of the fence.",
      },
      {
        id: 'c2-z4-e2-b',
        speakerId: 'okafor',
        mood: 'confident',
        style: 'speech',
        text: 'I left the bottom sump drain untouched for you and cracked the flange bolts loose on the sheared thermowell so we can pull it straight out together.',
      },
      {
        id: 'c2-z4-e3',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: "Thank you, Samir. This morning's inquiry fell apart because we had zero physical chemistry from inside E-410B.",
      },
      {
        id: 'c2-z4-e3-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Tonight, we pull the truth straight out of the steel.',
      },
    ],
    hotspots: [
      {
        id: 'c2_hs_sump_drain',
        label: 'E-410B Bottom Sump Drain',
        sublabel: 'Draw deep-sump vial #E410-S',
        xPercent: 13,
        yPercent: 72,
        kind: 'valve',
        grantsEvidenceId: 'c2_ev_sump_vial',
        dialogue: [
          {
            id: 'c2-hs7-1',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            sfx: 'chime',
            text: 'Whoa!! Look at Reboiler Sump Vial #E410-S—it is separating into TWO completely different layers right in my hand!',
          },
          {
            id: 'c2-hs7-1-b',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Thick amber-gray sludge on the bottom and a weird sheen along the glass!',
          },
          {
            id: 'c2-hs7-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Clean heavy naphtha never separates like that—and our GC-MS cannot run aqueous sludge without ruining its capillary column.',
          },
          {
            id: 'c2-hs7-2-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Let us inspect #E410-S closely, then identify its infrared bonds with the FTIR Spectrometer at the Wet Lab!',
          },
        ],
      },
      {
        id: 'c2_hs_thermowell_flange',
        label: 'Sheared Thermowell TI-410B',
        sublabel: 'Unbolted reboiler sensor nozzle',
        xPercent: 31,
        yPercent: 47,
        kind: 'equipment',
        grantsEvidenceId: 'c2_ev_thermowell',
        dialogue: [
          {
            id: 'c2-hs8-1',
            speakerId: 'okafor',
            mood: 'shocked',
            style: 'speech',
            sfx: 'chime',
            text: 'Easy does it—sliding the thermowell out of nozzle TI-410B right now.',
          },
          {
            id: 'c2-hs8-1-b',
            speakerId: 'okafor',
            mood: 'shocked',
            style: 'speech',
            text: 'For the record, a thermowell is the armored steel pocket shielding the temperature probe inside a boiling vessel—so if burnt crust coats the tip or someone spaces it back with brass, the control room reads cool while the steel cooks!',
          },
          {
            id: 'c2-hs8-1b',
            speakerId: 'okafor',
            mood: 'shocked',
            style: 'speech',
            text: 'And look right here—black blistered crust baked half an inch thick on the tip, plus an odd brass nut sitting behind the flange!',
          },
          {
            id: 'c2-hs8-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Broken plant hardware straight from the blast zone.',
          },
          {
            id: 'c2-hs8-2-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Let us turn TI-410B over and examine every inch of that sheath and rear flange.',
          },
        ],
      },
      {
        id: 'c2_hs_scorched_jacket_e2',
        label: 'Scorched Reboiler Insulation',
        sublabel: 'Cooled blast jacketing up close',
        xPercent: 24,
        yPercent: 33,
        kind: 'equipment',
        dialogue: [
          {
            id: 'c2-hs-sj2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'With the thermal cordon lifted and the shell down to 48 °C, we can finally get right up to that blistered jacketing.',
          },
          {
            id: 'c2-hs-sj2-1-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Look at the glassy dark residue fused onto the shell.',
          },
          {
            id: 'c2-hs-sj2-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Still smells like burnt syrup and hot aromatic oil!',
          },
          {
            id: 'c2-hs-sj2-2-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: "This morning's hearing only got suspended because we were stuck behind yellow tape—not tonight.",
          },
          {
            id: 'c2-hs-sj2-3',
            speakerId: 'okafor',
            mood: 'neutral',
            style: 'speech',
            text: 'Pure naphtha flashes clean and leaves dry soot, Investigator.',
          },
          {
            id: 'c2-hs-sj2-3-b',
            speakerId: 'okafor',
            mood: 'neutral',
            style: 'speech',
            text: 'Sticky glaze like that means something heavier rode the vapor wave out of E-410B.',
          },
        ],
      },
      {
        id: 'c2_hs_catch_basin_e2',
        label: 'Concrete Catch-Basin Grate',
        sublabel: 'Dried trench after morning flush',
        xPercent: 38,
        yPercent: 88,
        kind: 'valve',
        dialogue: [
          {
            id: 'c2-hs-cb2-1',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Look along the lip of the catch-basin grate now that the rinse water has dried—a pale chalky washdown line runs right down the concrete trench!',
          },
          {
            id: 'c2-hs-cb2-2',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: "Meridian's day crew yanked their washdown hose out of Bay 4 ten minutes after Chair Morales signed the recess warrant.",
          },
          {
            id: 'c2-hs-cb2-2-b',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'Left that chalky foam trail right across the grate, though.',
          },
          {
            id: 'c2-hs-cb2-3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Too bad for Victor Hale—flushing the outer grate does not erase what is still sitting inside the reboiler sump.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c2_talk_okafor_flush_proof',
        label: 'Why the Surface Catch Basin Was Clean',
        npcId: 'okafor',
        subtleClueSummary: 'Samir confirms Hale flushed the outer basin at 05:30 AM while E-410B stayed locked.',
        dialogue: [
          {
            id: 'c2-to2-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Samir, if something ugly really erupted out of E-410B, how on earth did Meridian\'s 05:45 AM surface catch-basin GC-MS come back so squeaky clean?',
          },
          {
            id: 'c2-to2-2',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'Because Victor Hale personally ran a clean naphtha rinse across the outer concrete catch basin at 05:30 AM!',
          },
          {
            id: 'c2-to2-2-b',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'He figured the hot 220 °C lockout would stall the CSB long enough to get the hearing dismissed before anyone ever cracked the real sump drain.',
          },
          {
            id: 'c2-to2-2-c',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'A fractionation superintendent hauling a washdown hose himself at half past five in the morning?',
          },
          {
            id: 'c2-to2-2-d',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'In polished leather loafers, no less—first time in a decade Victor Hale touched a valve wheel without a camera crew behind him.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c2_pres_okafor_hardware',
        acceptedEvidenceIds: ['c2_ev_sump_vial', 'c2_ev_thermowell', 'c2_ev_tube_report'],
        dialogue: [
          {
            id: 'c2-pr-oka2-1',
            speakerId: 'okafor',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            text: 'Look at the hardware out of E-410B—no wonder that bundle gave way under load!',
          },
          {
            id: 'c2-pr-oka2-2',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'My turnaround crew flagged that unit weeks ago. Get that straight onto the lab bench!',
          },
          {
            id: 'c2-pr-oka2-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Samir backed up the inspection trail without blinking. I noted that on his profile.)',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c2-pr-oka2-fb-1',
        speakerId: 'okafor',
        mood: 'thinking',
        style: 'speech',
        text: 'Keep that safe for the hearing. Right now I am watching the sump drain and thermowell.',
      },
    ],
  },
  {
    id: 'c2_wet_lab',
    name: 'Meridian Wet Chemistry & FTIR Lab',
    shortName: 'Wet & FTIR Lab',
    subtitle: 'Meridian Petrochem · Analytical Suite',
    backdropImage: ASSETS.qaLabBg,
    objectPosition: 'center center',
    presentNpcId: 'kovacs',
    investigationPhase: 2,
    unlockRequiresEvidenceIds: ['c2_ev_sump_vial', 'c2_ev_thermowell'],
    unlockDialogue: [
      {
        id: 'c2-unl-wl-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: "Two-phase amber sludge straight from E-410B's bottom sump AND half an inch of baked black coke on TI-410B!",
      },
      {
        id: 'c2-unl-wl-1-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Whatever caused this blast is sitting right inside these evidence bags.',
      },
      {
        id: 'c2-unl-wl-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Now we need hard lab numbers Sterling cannot talk his way around.',
      },
      {
        id: 'c2-unl-wl-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: "Let us take these straight into Meridian's Wet Chemistry & FTIR Lab and identify every hidden compound.",
      },
    ],
    entryDialogue: [
      {
        id: 'c2-z5-e1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'March 14, 2024 · 08:30 PM\nMeridian Petrochem — Analytical Wet Chemistry & FTIR Lab',
      },
      {
        id: 'c2-z5-e2',
        speakerId: 'kovacs',
        mood: 'confident',
        style: 'speech',
        text: "Investigator Chen, Ms. Patel—I let myself in with my night keycard as soon as Chair Morales's recess warrant cleared.",
      },
      {
        id: 'c2-z5-e2-b',
        speakerId: 'kovacs',
        mood: 'confident',
        style: 'speech',
        text: 'The FTIR spectrometer is warmed up and calibrated for you.',
      },
      {
        id: 'c2-z5-e3',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'An FTIR Spectrometer—just what we need for heavy sludge and solid crust!',
      },
      {
        id: 'c2-z5-e3-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'FTIR shines infrared light straight through a sample so every chemical bond absorbs at its own exact frequency—like a molecular barcode nobody can wipe off.',
      },
      {
        id: 'c2-z5-e3-c',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'With Sump Vial #E410-S and the crust off TI-410B, we can finally prove what was cooking inside that reboiler!',
      },
    ],
    hotspots: [
      {
        id: 'c2_hs_qa_binder',
        label: 'QA Integrity Archive Binder',
        sublabel: 'E-410B tube-bundle inspection',
        xPercent: 59,
        yPercent: 52,
        kind: 'log',
        grantsEvidenceId: 'c2_ev_tube_report',
        dialogue: [
          {
            id: 'c2-hs9-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            sfx: 'chime',
            text: 'Hold on—look inside the March QA Integrity Binder on this back archive shelf!',
          },
          {
            id: 'c2-hs9-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'An ultrasonic tube-wall inspection of Reboiler E-410B dated March 3—eleven days before the blast!',
          },
          {
            id: 'c2-hs9-2',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Eleven days before the rupture—and there is a bright red stamp on the reverse side! We need to read both pages closely.',
          },
        ],
      },
      {
        id: 'c2_hs_ftir_bench',
        label: 'FTIR Spectrometer Bench',
        sublabel: 'Infrared optical bench & vial tray',
        xPercent: 17,
        yPercent: 61,
        kind: 'instrument',
        dialogue: [
          {
            id: 'c2-hs10-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            text: 'Look at this FTIR spectrometer right here on the bench—the infrared laser is warmed up and Sump Vial #E410-S is already loaded in the blue tray!',
          },
          {
            id: 'c2-hs10-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Once our FTIR scan pins down every foreign bond inside E-410B, we will trace how that 14,000-liter midnight charge slipped past Meridian\'s gates.',
          },
        ],
      },
      {
        id: 'c2_hs_fume_hood',
        label: 'Fume Hood & Glassware Rack',
        sublabel: 'Clean solvent bottles & glassware',
        xPercent: 45,
        yPercent: 47,
        kind: 'equipment',
        dialogue: [
          {
            id: 'c2-hs-fh-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Ooh—spotless infrared crystal windows, fresh reference solvents, and zero chipped borosilicate inside the fume hood!',
          },
          {
            id: 'c2-hs-fh-1-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Do not touch that glassware stand, Alex.',
          },
          {
            id: 'c2-hs-fh-2',
            speakerId: 'alex',
            mood: 'sweating',
            style: 'speech',
            text: 'Hey, I knocked over ONE volumetric flask during senior-year separations lab, and you are still holding it over my head seven years later?',
          },
          {
            id: 'c2-hs-fh-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'You smell like pyridine for a week after a spill like that—trust me, a chemist never forgets.',
          },
          {
            id: 'c2-hs-fh-3-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Stick to the courtroom speeches and leave the pipetting to me!',
          },
        ],
      },
      {
        id: 'c2_hs_custody_fridge',
        label: 'Analytical PC & Custody Log',
        sublabel: 'Priority intake terminal & trays',
        xPercent: 87,
        yPercent: 56,
        kind: 'log',
        dialogue: [
          {
            id: 'c2-hs-cf-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Every routine shift sample on the analytical PC custody queue is signed in by a lab technician—except the 05:45 AM Bay 4 catch-basin entry from this morning.',
          },
          {
            id: 'c2-hs-cf-2',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Signed "V. Hale — urgent priority run."',
          },
          {
            id: 'c2-hs-cf-2-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'No wonder the surface GC-MS was sitting neatly printed on the catwalk before we even cleared the gate.',
          },
          {
            id: 'c2-hs-cf-3',
            speakerId: 'kovacs',
            mood: 'neutral',
            style: 'speech',
            text: 'Management almost never hand-delivers grab vials to the wet lab.',
          },
          {
            id: 'c2-hs-cf-3-b',
            speakerId: 'kovacs',
            mood: 'neutral',
            style: 'speech',
            text: 'When I saw his initials on that bench log tonight, my stomach dropped.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c2_talk_kovacs_apology',
        label: 'After This Morning\'s Suspension',
        npcId: 'kovacs',
        subtleClueSummary: 'Nadia opens up about fearing retaliation and points to the South Gate truck scale.',
        dialogue: [
          {
            id: 'c2-tk2-1',
            speakerId: 'kovacs',
            mood: 'thinking',
            style: 'speech',
            text: 'I am sorry I froze up on the stand this morning, Investigator.',
          },
          {
            id: 'c2-tk2-1-b',
            speakerId: 'kovacs',
            mood: 'thinking',
            style: 'speech',
            text: 'When Sterling waved that spotless surface GC-MS at me, I honestly started doubting my own eyes on the board.',
          },
          {
            id: 'c2-tk2-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'You did not flood that column, Ms. Kovács. Anyone who rigged TI-410B wanted you blind.',
          },
          {
            id: 'c2-tk2-3',
            speakerId: 'kovacs',
            mood: 'confident',
            style: 'speech',
            text: 'Then listen—if 14,000 liters of foreign liquid hit the E-410B sump at 02:10 AM, it could not have teleported through a closed pipe.',
          },
          {
            id: 'c2-tk2-3-b',
            speakerId: 'kovacs',
            mood: 'confident',
            style: 'speech',
            text: 'Every tanker rolling onto Meridian grounds crosses the automated South Gate Weighbridge!',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c2_pres_kovacs_sump',
        acceptedEvidenceIds: ['c2_ev_sump_vial', 'c2_ev_thermowell', 'c2_ev_tube_report'],
        dialogue: [
          {
            id: 'c2-pr-kov2-1',
            speakerId: 'kovacs',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            text: 'That came out of Reboiler E-410B?! No wonder my board readout stayed frozen at 172 °C!',
          },
          {
            id: 'c2-pr-kov2-2',
            speakerId: 'kovacs',
            mood: 'confident',
            style: 'speech',
            text: 'Thank you for believing me, Investigator. Check the South Gate scale once the lab tests finish!',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c2-pr-kov2-fb-1',
        speakerId: 'kovacs',
        mood: 'thinking',
        style: 'speech',
        text: 'I wish I knew more about that, Alex. All I can verify are the T-410 control logs and gate traffic.',
      },
    ],
  },
  {
    id: 'c2_tower_night',
    name: 'South Gate & Bay 4 Transfer Rack',
    shortName: 'South Gate & Bay 4',
    subtitle: 'Meridian Petrochem · Night Trace',
    backdropImage: ASSETS.meridianTowerDeckBg,
    objectPosition: 'center center',
    presentNpcId: 'okafor',
    investigationPhase: 2,
    unlockRequiresEvidenceIds: ['c2_ev_tube_report'],
    unlockRequiresLabReady: true,
    unlockDialogue: [
      {
        id: 'c2-unl-tn-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Our FTIR scan and the March 3 tube-bundle report all line up—thousands of liters of foreign water and glycol flooded Reboiler E-410B around 02:10 AM!',
      },
      {
        id: 'c2-unl-tn-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'And 14,000 liters could not have materialized out of thin air.',
      },
      {
        id: 'c2-unl-tn-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Let us head back outside to the South Gate & Bay 4 Transfer Rack—if a tanker rolled in overnight, the weighbridge and Bypass Valve V-412 will prove it.',
      },
    ],
    entryDialogue: [
      {
        id: 'c2-z6-e1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'March 14, 2024 · 09:40 PM\nMeridian Petrochem — South Gate Scale & Bay 4 Bypass V-412',
      },
      {
        id: 'c2-z6-e2',
        speakerId: 'okafor',
        mood: 'confident',
        style: 'speech',
        text: 'Nadia just radioed from the lab—said your tests came back loaded with water, glycol, and thermal oil!',
      },
      {
        id: 'c2-z6-e2-b',
        speakerId: 'okafor',
        mood: 'confident',
        style: 'speech',
        text: "Come look at what the South Gate scale printer spat out for 01:58 AM... and what I fished from behind Bypass Valve V-412's guard plate.",
      },
      {
        id: 'c2-z6-e3',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'You are saving this entire investigation, Samir. Will you be testifying at tomorrow\'s hearing?',
      },
      {
        id: 'c2-z6-e4',
        speakerId: 'okafor',
        mood: 'thinking',
        style: 'speech',
        text: "Not a chance—Meridian's corporate lawyers would tear up our union maintenance contract before I finished spelling my last name.",
      },
      {
        id: 'c2-z6-e4-b',
        speakerId: 'okafor',
        mood: 'thinking',
        style: 'speech',
        text: 'Keep my name off the witness list, Investigator. The axle weights, chemistry, and vouchers can speak for themselves.',
      },
    ],
    hotspots: [
      {
        id: 'c2_hs_weighbridge_printer',
        label: 'South Gate Weighbridge Printer',
        sublabel: '01:58–02:24 AM axle scale ticket',
        xPercent: 89,
        yPercent: 57,
        kind: 'instrument',
        grantsEvidenceId: 'c2_ev_weighbridge_slip',
        dialogue: [
          {
            id: 'c2-hs11-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            sfx: 'chime',
            text: 'South Gate Weighbridge Slip #WG-210!',
          },
          {
            id: 'c2-hs11-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'An unmarked contractor vacuum tanker rolled IN at 01:58 AM weighing 36.4 tons—and rolled OUT at 02:24 AM weighing 22.1 tons!',
          },
          {
            id: 'c2-hs11-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: '14.3 metric tons lighter on the way out—right across the 02:10 AM sump-level spike!',
          },
          {
            id: 'c2-hs11-2-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: "Notice the driver's name is left blank on the stub, though—let us check the reverse side closely.",
          },
        ],
      },
      {
        id: 'c2_hs_v412_guard',
        label: 'Bypass Valve V-412 Guard Plate',
        sublabel: 'Oil-stained transfer voucher',
        xPercent: 31,
        yPercent: 78,
        kind: 'valve',
        grantsEvidenceId: 'c2_ev_slop_ticket',
        dialogue: [
          {
            id: 'c2-hs12-1',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            text: "Found this folded voucher jammed behind V-412's sheet-metal guard right beneath the bypass handwheel—Slop-Transfer Ticket #M-904.",
          },
          {
            id: 'c2-hs12-1-b',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'Wait until you see what is written on the back!',
          },
          {
            id: 'c2-hs12-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'A hidden transfer voucher tucked right behind Bypass Valve V-412... Let us examine both sides of Ticket #M-904 closely.',
          },
        ],
      },
      {
        id: 'c2_hs_tag_rack_e2',
        label: 'Stanchion Tag Plaque',
        sublabel: 'Lockout tags cleared after recess',
        xPercent: 85,
        yPercent: 38,
        kind: 'equipment',
        dialogue: [
          {
            id: 'c2-hs-tr2-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'All the red thermal-lockout tags from this morning are finally off Samir\'s stanchion plaque—only that same empty "Bay 4 V-412 Guard Lock" clip is still bare under the floodlights.',
          },
          {
            id: 'c2-hs-tr2-2',
            speakerId: 'okafor',
            mood: 'thinking',
            style: 'speech',
            text: 'Whoever unlatched V-412 in the middle of the night never bothered hanging the lockout back up.',
          },
          {
            id: 'c2-hs-tr2-2-b',
            speakerId: 'okafor',
            mood: 'thinking',
            style: 'speech',
            text: "Sloppy work—and right after this morning's hearing got suspended, they probably thought nobody would ever come back here after dark.",
          },
          {
            id: 'c2-hs-tr2-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Underestimating our persistence is starting to become a habit for Mr. Sterling\'s clients.',
          },
        ],
      },
      {
        id: 'c2_hs_bay4_curb_e2',
        label: 'Column T-410 Scorched Shell',
        sublabel: 'Floodlit blast soot above Bay 4',
        xPercent: 49,
        yPercent: 45,
        kind: 'equipment',
        dialogue: [
          {
            id: 'c2-hs-bc2-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Under the night floodlights, those scorched soot plumes up Column T-410\'s shell—and the tanker tracks cutting straight toward Bay 4 below the grating—fit together like puzzle pieces!',
          },
          {
            id: 'c2-hs-bc2-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Meridian\'s morning crew scrubbed the catch basin spotless before this morning\'s hearing, yet nobody could erase those fresh dual-axle tracks or the chemical signature baked into this tower.',
          },
          {
            id: 'c2-hs-bc2-3',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'You hear diesel air-brakes echo through Bay 4 at two in the morning, you know a rig that heavy did not roll in here just to say hello.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c2_talk_okafor_farewell',
        label: 'Before Tomorrow\'s Hearing',
        npcId: 'okafor',
        subtleClueSummary: 'Samir wishes Alex and Maya luck ahead of the reconvened hearing.',
        dialogue: [
          {
            id: 'c2-to3-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Between the sump chemistry, the tampered thermowell, the tube-bundle report, and whatever the South Gate scale and V-412 guard plate turn up tonight, we are finally building an airtight case.',
          },
          {
            id: 'c2-to3-2',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'Good.',
          },
          {
            id: 'c2-to3-2-b',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'Once you finish logging everything out here, give Victor Hale and that silver-tongued counsel of his a lesson in real process engineering tomorrow morning.',
          },
          {
            id: 'c2-to3-2-c',
            speakerId: 'okafor',
            mood: 'thinking',
            style: 'speech',
            text: 'I will be honest—when the Board suspended things this afternoon, half my crew figured we were watching another whitewash.',
          },
          {
            id: 'c2-to3-2-d',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Not while we still have steel to inspect and spectra to present, Samir. Get some rest—we will take it from here.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c2_pres_okafor_truck',
        acceptedEvidenceIds: ['c2_ev_weighbridge_slip', 'c2_ev_slop_ticket'],
        dialogue: [
          {
            id: 'c2-pr-oka3-1',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'Hah! That explains the midnight diesel air-brakes I heard down by Bay 4!',
          },
          {
            id: 'c2-pr-oka3-2',
            speakerId: 'okafor',
            mood: 'confident',
            style: 'speech',
            text: 'Inspect both sides closely before morning. Hale will not talk his way past that paper trail.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c2-pr-oka3-fb-1',
        speakerId: 'okafor',
        mood: 'neutral',
        style: 'speech',
        text: 'Save that for the hearing room tomorrow, Investigator. Check the South Gate scale and V-412 out here.',
      },
    ],
  },
];

// ============================================================================
// FTIR TUTORIAL INTRO DIALOGUE
// ============================================================================

export const MAYA_FTIR_INTRO_DIALOGUE: DialogueLine[] = [
  {
    id: 'c2-ftir-tut-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    sfx: 'chime',
    highlightTerms: ['FTIR'],
    text: 'Quick briefing before we fire up the FTIR spectrometer, Alex!',
  },
  {
    id: 'c2-ftir-tut-1-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['GC-MS', 'FTIR'],
    text: 'We cannot inject heavy aqueous sludge or solid baked crust into a hydrocarbon GC-MS column without wrecking it—only FTIR reads those samples directly!',
  },
  {
    id: 'c2-ftir-tut-1-c',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['FTIR', 'downward dips'],
    text: 'FTIR shines infrared light straight through a sample and drops into downward dips wherever chemical bonds absorb energy.',
  },
  {
    id: 'c2-ftir-tut-2',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'So each dip position along the scale identifies the exact bond inside—and comparing it to clean naphtha exposes every foreign compound.',
  },
  {
    id: 'c2-ftir-tut-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['Run FTIR Scan'],
    text: 'Hit Run FTIR Scan to sweep the full infrared range, tap each deep dip below the baseline, and flag every foreign signal for the hearing!',
  },
  {
    id: 'c2-ftir-tut-3-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['MSDS Library'],
    text: 'Once you flag a foreign dip, jump straight to the MSDS Library to cross-reference the exact chemical spec we need in court!',
  },
  {
    id: 'c2-ftir-tut-3-c',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Let me open the instrument now!',
  },
];

// ============================================================================
// HEARING READY, LOBBY & MID-DIALOGUE SEQUENCES
// ============================================================================

export const CASE_02_READY_H1_DIALOGUE: DialogueLine[] = [
  {
    id: 'c2-r1-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    sfx: 'chime',
    text: 'That is every record we can pull outside the 220 °C thermal cordon, Alex!',
  },
  {
    id: 'c2-r1-2',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: "The 03:40 AM flare surge, the 02:10 AM sump jump, and the dry desalter certificate raise serious questions—even if Hale's catch-basin GC-MS looks suspiciously clean.",
  },
  {
    id: 'c2-r1-2-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Let us head to the 11:00 AM CSB Safety Hearing.',
  },
];

export const CASE_02_HEARING1_LOBBY: DialogueLine[] = [
  {
    id: 'c2-lob1-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'March 14, 2024 · 11:00 AM\nCSB Safety Hearing',
  },
  {
    id: 'c2-lob1-2',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    shake: 'light',
    text: 'Order! This CSB Safety Hearing into the Meridian Petrochem Column T-410 eruption is now in session.',
  },
  {
    id: 'c2-lob1-3',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Madam Chair, Meridian Petrochem moves to close this inquiry and clear management of fault.',
  },
  {
    id: 'c2-lob1-3-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Our feedstock was certified dry, our catch-basin GC-MS is spotless, and board operator error explains the entire upset.',
  },
  {
    id: 'c2-lob1-4',
    speakerId: 'alex',
    mood: 'shocked',
    style: 'speech',
    shout: 'OBJECTION',
    sfx: 'shout_objection',
    shake: 'heavy',
    flash: true,
    text: 'Premature, Counsel!',
  },
  {
    id: 'c2-lob1-4-b',
    speakerId: 'alex',
    mood: 'shocked',
    style: 'speech',
    text: 'The overhead flare spiked six minutes before the reboiler sensor reacted, and an unexplained 14,000-liter jump hit the sump at 02:10 AM!',
  },
  {
    id: 'c2-lob1-4-c',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: 'Indirect charts from outside a locked cordon—without one drop of internal reboiler chemistry, you are asking this Board to indict Meridian on guesswork!',
  },
  {
    id: 'c2-lob1-4-d',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Funny how confident Meridian sounds while a 220 °C barricade sits between us and the sump drain, Mr. Sterling.',
  },
  {
    id: 'c2-lob1-5',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    sfx: 'gavel',
    text: 'Both sides will put their facts on the record. Call Board Operator Nadia Kovács to the witness stand first.',
  },
];

export const CASE_02_MID_DIALOGUE: DialogueLine[] = [
  {
    id: 'c2-mid-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'March 14, 2024 · 02:15 PM\nChemical Safety Board — Courthouse Corridor',
  },
  {
    id: 'c2-mid-2',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'Suspended right on the spot... I cannot believe Sterling actually pulled that off!',
  },
  {
    id: 'c2-mid-2-b',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'Victor Hale walked out of that chamber smiling like he just closed a merger!',
  },
  {
    id: 'c2-mid-3',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Chair Morales made the right call, Maya.',
  },
  {
    id: 'c2-mid-3-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Without a physical sample from inside Reboiler E-410B or the actual temperature probe in our hands, all we had were indirect readings.',
  },
  {
    id: 'c2-mid-4',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'When my brother used to come home off a twelve-hour tower shift smelling like sulfur and steam, he always said the worst part was never the heat—it was knowing management could bury a bad valve under six binders of clean paperwork.',
  },
  {
    id: 'c2-mid-5',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: "Which is why Chair Morales's 24-hour warrant is everything.",
  },
  {
    id: 'c2-mid-5-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Once E-410B cools tonight, no corporate binder can erase what is still sitting at the bottom of that steel shell.',
  },
  {
    id: 'c2-mid-6',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'A word of candid advice, Investigator Chen.',
  },
  {
    id: 'c2-mid-7',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'Coming to gloat, Mr. Sterling?',
  },
  {
    id: 'c2-mid-8',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    text: 'Hardly—I take no pleasure watching a frightened operator sweat on the stand, because guesswork ruins innocent engineers just as easily as guilty executives.',
  },
  {
    id: 'c2-mid-9',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'You have your warrant for Reboiler E-410B tonight—if you find real chemistry proving Meridian lied to me, bring it tomorrow at 9:00 AM.',
  },
  {
    id: 'c2-mid-9-c',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'If you come back empty-handed again, I will shut this case down permanently.',
  },
  {
    id: 'c2-mid-10',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    sfx: 'chime',
    text: 'Alex—my radio! Text from Samir Okafor: "E-410B shell dropped below 50 °C early—thermal lockout just lifted!"',
  },
  {
    id: 'c2-mid-10-b',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'He says: "Get back to Reboiler Alley NOW—you need to see what is inside this sump and probe!"',
  },
  {
    id: 'c2-mid-11',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Round two starts right now, Maya. Grab the wet-chemistry kit—we are heading straight back to Meridian Petrochem!',
  },
];

export const CASE_02_READY_H2_DIALOGUE: DialogueLine[] = [
  {
    id: 'c2-r2-1',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    sfx: 'chime',
    text: 'Every single piece locks together now, Alex—the lab chemistry, the rigged probe, the buried March 3 tube report, and the midnight tanker trail!',
  },
  {
    id: 'c2-r2-2',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Water, ethylene glycol, leaking thermal oil, a rigged temperature sensor, and a $12,000 off-book dump tied straight to Victor Hale.',
  },
  {
    id: 'c2-r2-2-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Sterling asked for hard chemistry—let us deliver it!',
  },
  {
    id: 'c2-r2-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    text: 'Let us pack up our lab binder and grab a few hours of sleep—at 09:00 AM sharp, we walk right back into Chair Morales\'s chamber!',
  },
];

export const CASE_02_HEARING2_LOBBY: DialogueLine[] = [
  {
    id: 'c2-lob2-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'March 15, 2024 · 09:00 AM\nCSB Safety Hearing Room — Reconvened',
  },
  {
    id: 'c2-lob2-2',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    shake: 'light',
    text: 'Order!',
  },
  {
    id: 'c2-lob2-2-b',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    text: "Following expiration of the thermal lockout and execution of this Board's forensic warrant on Reboiler E-410B, this reconvened CSB Safety Hearing is formally in session!",
  },
  {
    id: 'c2-lob2-3',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Madam Chair, Superintendent Victor Hale returns voluntarily to close this inquiry once and for all.',
  },
  {
    id: 'c2-lob2-3-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Let us see whether Investigator Chen finally brought real laboratory evidence—or another stack of conjecture.',
  },
  {
    id: 'c2-lob2-4',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: 'Oh, we brought the reboiler hardware and infrared spectra straight from inside E-410B, Counsel.',
  },
  {
    id: 'c2-lob2-4-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Put Mr. Hale back under oath!',
  },
  {
    id: 'c2-lob2-4-c',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Ambition is admirable, Mr. Chen—just remember that laboratory vials still have to survive cross-examination in this room.',
  },
  {
    id: 'c2-lob2-4-d',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Did you catch the tension in Sterling\'s jaw, Alex?',
  },
  {
    id: 'c2-lob2-4-e',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'He may not know what we pulled out of E-410B, but he knows Hale is hiding something.',
  },
];

// ============================================================================
// CROSS-EXAMINATIONS: 3 IN HEARING 1 + 4 IN HEARING 2 (7 TOTAL)
// Zero testimony highlightTerms · Emotion-focused bench chats · Zero Press spoilers
// ============================================================================

export const CASE_02_CROSS_EXAMINATIONS: CrossExaminationChallenge[] = [
  // --------------------------------------------------------------------------
  // HEARING 1 · TESTIMONY 1 — NADIA KOVÁCS
  // --------------------------------------------------------------------------
  {
    id: 'c2-h1',
    hearingIndex: 0,
    hearingNumber: 1,
    title: 'Testimony 1 — "My Board Stayed Steady at 172 °C"',
    transitionTag: 'TESTIMONY I',
    transitionTitle: 'Witness: Nadia Kovács',
    witnessId: 'kovacs',
    witnessRole: 'Board Operator · Column T-410',
    introDialogue: [
      {
        id: 'c2-h1-in-1',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'Witness, state your name and role on Column T-410 during the March 14 night shift.',
      },
      {
        id: 'c2-h1-in-2',
        speakerId: 'kovacs',
        mood: 'sweating',
        style: 'speech',
        text: 'Nadia Kovács, Senior Board Operator for Fractionation Block T-410.',
      },
      {
        id: 'c2-h1-in-2-b',
        speakerId: 'kovacs',
        mood: 'sweating',
        style: 'speech',
        text: 'I monitored the console from 11:00 PM straight through the 03:46 AM rupture.',
      },
      {
        id: 'c2-h1-in-3',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Simply describe what your instruments showed prior to the rupture, Ms. Kovács.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c2-h1-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Poor Nadia looks like she has not slept a wink since the sirens went off.',
      },
      {
        id: 'c2-h1-chat-1-b',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'She is clutching the rail so tight her knuckles are white.',
      },
      {
        id: 'c2-h1-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'She is not trying to lie maliciously—she genuinely believes her board stayed calm.',
      },
      {
        id: 'c2-h1-chat-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Still, something about how quiet she insists the whole tower stayed feels off.',
      },
    ],
    statements: [
      {
        id: 'c2-h1-s1',
        text: 'Reboiler temperature TI-410B held steady at 172.0 °C throughout the entire early morning shift.',
        pressDialogue: [
          {
            id: 'c2-h1-s1-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Not even a single degree of drift on TI-410B? Usually a live reboiler breathes a degree or two.',
          },
          {
            id: 'c2-h1-s1-p2',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'I thought it was oddly smooth too, honestly, but the trend line sat flat on 172.0 °C right up until the blast!',
          },
        ],
      },
      {
        id: 'c2-h1-s2',
        text: 'Aside from Drum D-410 foaming around 03:41 AM, no overhead pressure or flare alarm tripped before the 03:46 AM rupture.',
        pressDialogue: [
          {
            id: 'c2-h1-s2-p1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Stay with me, Ms. Kovács—this matters for your defense.',
          },
          {
            id: 'c2-h1-s2-p1-b',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'Did any overhead pressure or relief warning ever chime at your console before 03:46 AM?',
          },
          {
            id: 'c2-h1-s2-p2',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'N-no!',
          },
          {
            id: 'c2-h1-s2-p2-b',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'My console never sounded a single overhead flare horn—if anything had tripped before 03:46 AM, I would have shut the tower down immediately!',
          },
        ],
      },
      {
        id: 'c2-h1-s3',
        text: 'I never touched the manual reflux override—Reflux Drum D-410 stayed in automatic mode the entire shift.',
        pressDialogue: [
          {
            id: 'c2-h1-s3-p1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'So when Reflux Drum D-410 surged to 84% at 03:41 AM, you did not manually flood it?',
          },
          {
            id: 'c2-h1-s3-p2',
            speakerId: 'kovacs',
            mood: 'confident',
            style: 'speech',
            text: 'Never! Something pushed liquid foam up from the bottom of the column!',
          },
        ],
      },
      {
        id: 'c2-h1-s4',
        text: 'Nothing in the overhead relief or flare header spiked prior to 03:46 AM—the flare line stayed quiet until the rupture!',
        pressDialogue: [
          {
            id: 'c2-h1-s4-p1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Are you sure the field flare recorder outside stayed flat right up to 03:46 AM, Ms. Kovács?',
          },
          {
            id: 'c2-h1-s4-p2',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'My main console never sounded a flare horn—if something moved outside on the deck, show me the chart!',
          },
        ],
      },
    ],
    targetStatementId: 'c2-h1-s4',
    acceptedEvidenceIds: ['c2_ev_flare_log'],
    objectionSuccessDialogue: [
      {
        id: 'c2-h1-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'Take a look at this, Ms. Kovács—and Madam Chair!',
      },
      {
        id: 'c2-h1-ok-1-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: "This Overhead Flare & Pressure Strip Log pulled right off T-410's deck recorder actually explains why you were blindsided!",
      },
      {
        id: 'c2-h1-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'At 03:40:15 AM—a full minute BEFORE D-410 foamed and SIX MINUTES before the rupture—the overhead flare header rocketed from 40 to 1,890 kg/h!',
      },
      {
        id: 'c2-h1-ok-3',
        speakerId: 'kovacs',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: '03:40 AM?!',
      },
      {
        id: 'c2-h1-ok-3-b',
        speakerId: 'kovacs',
        mood: 'shocked',
        style: 'speech',
        text: 'Wait—how could the overhead flare be screaming for six whole minutes while my reboiler temperature stayed frozen at 172.0 °C?!',
      },
      {
        id: 'c2-h1-ok-4',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        shout: 'HOLD_IT',
        sfx: 'shout_holdit',
        cutInSpeaker: 'sterling',
        shake: 'light',
        text: 'Careful, Mr. Chen! A flare blip merely proves Ms. Kovács missed an overhead upset—it proves nothing about Reboiler E-410B!',
      },
      {
        id: 'c2-h1-ok-5',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen—identify the Unit T-410 instrument whose frozen reading conflicts with the 03:40 AM flare surge!',
      },
    ],
    followUpSteps: [
      {
        tool: 'pid',
        promptTitle: 'Pinpoint the Conflicting Reboiler Sensor or Flare Header',
        promptInstruction:
          'Select the frozen reboiler temperature sensor or the surging overhead flare header on the Unit T-410 P&ID Blueprint.',
        acceptedIds: ['TI-410B', 'FL-410'],
        successMood: 'shocked',
        successDialogue: [
          {
            id: 'c2-h1-fu-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'Right here on the T-410 P&ID!',
          },
          {
            id: 'c2-h1-fu-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'While Flare Header FL-410 vented 1,890 kg/h of vapor at 03:40 AM, Reboiler Thermowell TI-410B did not twitch by a tenth of a degree!',
          },
          {
            id: 'c2-h1-fu-2',
            speakerId: 'sterling',
            mood: 'neutral',
            style: 'speech',
            sfx: 'slam',
            text: 'An interesting six-minute lag—yet still zero proof of foul play on Meridian\'s part!',
          },
        ],
        wrongFeedback:
          'Overruled! That tag does not highlight the conflict between the 03:40 AM flare surge and the frozen reboiler sensor. Penalty to the investigative team.',
      },
    ],
    intermissionAfter: [
      {
        id: 'c2-int1-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'The six-minute lag between FL-410 and TI-410B is entered on the record.',
      },
      {
        id: 'c2-int1-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Ms. Kovács, testify regarding any earlier level anomalies on your shift.',
      },
      {
        id: 'c2-int1-2',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Whoa—Nadia just realized her own console was lying to her for six whole minutes! Watch how she answers this next one, Alex.',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c2-h1-ws',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction in that statement.',
      },
      {
        id: 'c2-h1-ws-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Compare Nadia\'s claim that the overhead flare line stayed quiet until 03:46 AM against the strip recorder we pulled on the Lower Deck.',
      'Hint 2: On Statement 4 ("Nothing in the overhead relief or flare header spiked"), Present the Overhead Flare & Pressure Strip Log.',
      'Hint 3: On the Unit T-410 P&ID Blueprint follow-up, select TI-410B or FL-410 to prove the 6-minute sensor lag!',
    ],
  },

  // --------------------------------------------------------------------------
  // HEARING 1 · TESTIMONY 2 — NADIA KOVÁCS
  // --------------------------------------------------------------------------
  {
    id: 'c2-h2',
    hearingIndex: 1,
    hearingNumber: 1,
    title: 'Testimony 2 — "Must Have Been Wet Feed From Upstream"',
    transitionTag: 'TESTIMONY II',
    transitionTitle: 'Witness: Nadia Kovács',
    witnessId: 'kovacs',
    witnessRole: 'Board Operator · Column T-410',
    introDialogue: [
      {
        id: 'c2-h2-in-1',
        speakerId: 'kovacs',
        mood: 'sweating',
        style: 'speech',
        text: 'Okay—if vapor really flashed six minutes early while TI-410B sat frozen, maybe water got into the tower!',
      },
      {
        id: 'c2-h2-in-1-b',
        speakerId: 'kovacs',
        mood: 'sweating',
        style: 'speech',
        text: 'Let me explain what I saw around two in the morning!',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c2-h2-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'She is grasping for any explanation that gets her off the hook now—you can hear her voice climbing every time she mentions water.',
      },
      {
        id: 'c2-h2-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'She might be right about water flashing inside that column—but her guess about where it came from does not sit right with me.',
      },
    ],
    statements: [
      {
        id: 'c2-h2-s1',
        text: 'At 02:05 AM, Superintendent Hale radioed that maintenance was purging a level bridle near Bay 4.',
        pressDialogue: [
          {
            id: 'c2-h2-s1-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did Mr. Hale give you a work-order number for that midnight bridle purge?',
          },
          {
            id: 'c2-h2-s1-p2',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'N-no, he just said it was routine and told me not to trip the column if the level gauge bounced.',
          },
        ],
      },
      {
        id: 'c2-h2-s2',
        text: 'A few minutes later, Reboiler Sump Level LI-410B jumped up, so I assumed it was just bridle instrument chatter.',
        pressDialogue: [
          {
            id: 'c2-h2-s2-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'A bridle purge moves a gauge by a few percent—not fourteen thousand liters of real volume!',
          },
          {
            id: 'c2-h2-s2-p2',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'I know, I know! Looking back, it stayed high for over an hour—which only makes sense if something wet came in with the crude!',
          },
        ],
      },
      {
        id: 'c2-h2-s3',
        text: 'If water really caused a boil-over inside Column T-410, it had to come down the main feed line from the upstream desalter!',
        pressDialogue: [
          {
            id: 'c2-h2-s3-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You are blaming Upstream Desalter D-100 for sending wet crude into your tower all night?',
          },
          {
            id: 'c2-h2-s3-p2',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'Yes!',
          },
          {
            id: 'c2-h2-s3-p2-b',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'Desalter brine carryover is the ONLY path water can enter Column T-410—upstream feed must have spiked way over the moisture limit!',
          },
          {
            id: 'c2-h2-s3-p3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            shout: 'TESTIMONY_UPDATED',
            text: 'She just blamed wet crude coming from the upstream desalter—now that is on the record!',
          },
        ],
        unlocksStatementId: 'c2-h2-s4',
      },
      {
        id: 'c2-h2-s4',
        unlockedByPressStatementId: 'c2-h2-s3',
        text: 'Upstream crude from Desalter D-100 must have carried wet brine way over the moisture limit into Column T-410!',
        pressDialogue: [
          {
            id: 'c2-h2-s4-p1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did you get a chance to check the custody moisture certificate on your control-room tray after the alarm went off?',
          },
          {
            id: 'c2-h2-s4-p2',
            speakerId: 'kovacs',
            mood: 'sweating',
            style: 'speech',
            text: 'I—I barely had time to glance at it before security cleared the control room!',
          },
        ],
      },
    ],
    targetStatementId: 'c2-h2-s4',
    acceptedEvidenceIds: ['c2_ev_desalter_cert'],
    objectionSuccessDialogue: [
      {
        id: 'c2-h2-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'Take a look at your own Upstream Desalter Feedstock Certificate, Ms. Kovács—this rules out wet crude AND points straight away from your console!',
      },
      {
        id: 'c2-h2-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Online Karl Fischer certification held at 11.4 ppm H₂O—bone-dry and well under the 15 ppm spec—with zero desalter brine trips from 23:30 PM through 04:00 AM!',
      },
      {
        id: 'c2-h2-ok-3',
        speakerId: 'kovacs',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: 'Eleven ppm?! Wait—if upstream feed was bone-dry... then what on earth made my sump level jump at 02:10 AM?!',
      },
      {
        id: 'c2-h2-ok-3-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Hold on! Ruling out upstream brine only proves the witness was guessing—it does not prove Meridian put anything into that sump!',
      },
      {
        id: 'c2-h2-ok-3-c',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'It proves fourteen thousand liters arrived downstream of the desalter, Counsel—right after your superintendent told her to ignore the gauge!',
      },
      {
        id: 'c2-h2-ok-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Present the exact record logging that 02:10 AM sump-level jump so this Board can enter it against Meridian management!',
      },
    ],
    followUpSteps: [
      {
        tool: 'case_file',
        promptTitle: 'Enter the 02:10 AM Sump-Level Anomaly Into Evidence',
        promptInstruction:
          'Present the Case File printout documenting the unexplained +14,000 L bottom sump jump at 02:10 AM.',
        buttonLabel: 'Open Case File',
        acceptedIds: ['c2_ev_dcs_log'],
        successMood: 'shocked',
        successDialogue: [
          {
            id: 'c2-h2-fu-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'Turn over the T-410 DCS Historian!',
          },
          {
            id: 'c2-h2-fu-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Between 02:10 AM and 02:22 AM—minutes after Superintendent Hale told Nadia to ignore the gauge—14,000 liters of unlogged liquid entered Reboiler E-410B!',
          },
          {
            id: 'c2-h2-fu-2',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            shout: 'OBJECTION',
            sfx: 'shout_objection',
            cutInSpeaker: 'sterling',
            shake: 'heavy',
            flash: true,
            text: 'Enough circus theatrics!',
          },
          {
            id: 'c2-h2-fu-2-b',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            text: 'If Mr. Chen insists on casting aspersions at Meridian supervision, I will call Superintendent Victor Hale to the stand myself right now!',
          },
        ],
        wrongFeedback:
          'Overruled! That exhibit does not document the 02:10 AM bottom sump-level anomaly. Penalty to the investigative team.',
      },
    ],
    intermissionAfter: [
      {
        id: 'c2-int2-1',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Ms. Kovács, you are excused from the stand for now. Superintendent Victor Hale—step forward and take your oath!',
      },
      {
        id: 'c2-int2-2',
        speakerId: 'kovacs',
        mood: 'sweating',
        style: 'speech',
        text: 'Th-thank you, Madam Chair... and thank you, Investigator Chen. I knew I was not imagining that gauge jump.',
      },
      {
        id: 'c2-int2-3',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Here comes the big boss himself, Alex—and look how composed he is walking up to that rail.',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c2-h2-ws',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled! That statement is not contradicted by your exhibit.',
      },
      {
        id: 'c2-h2-ws-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Nadia is guessing that water must have come down the main feed line—press her claim about where wet crude could have entered.',
      'Hint 2: Press Statement 3 ("upstream desalter") to unlock Statement 4, then Present the Upstream Desalter Feedstock Certificate.',
      'Hint 3: For the Case File follow-up, present the T-410 DCS Historian showing the 02:10 AM sump-level jump!',
    ],
  },

  // --------------------------------------------------------------------------
  // HEARING 1 · TESTIMONY 3 — VICTOR HALE (ENDS IN HEARING 1 DISMISSAL!)
  // --------------------------------------------------------------------------
  {
    id: 'c2-h3',
    hearingIndex: 2,
    hearingNumber: 1,
    title: 'Testimony 3 — "Spotless Surface Chemistry — Zero Foreign Flow"',
    transitionTag: 'TESTIMONY III',
    transitionTitle: 'Witness: Victor Hale',
    witnessId: 'hale',
    witnessRole: 'Fractionation Superintendent · Meridian Petrochem',
    introDialogue: [
      {
        id: 'c2-h3-in-1',
        speakerId: 'hale',
        mood: 'confident',
        style: 'speech',
        text: 'Victor Hale, Fractionation Superintendent, eighteen years with Meridian Petrochem.',
      },
      {
        id: 'c2-h3-in-1-b',
        speakerId: 'hale',
        mood: 'confident',
        style: 'speech',
        text: "Frankly, Madam Chair, I am embarrassed the Board's time is being wasted on phantom midnight liquids.",
      },
      {
        id: 'c2-h3-in-2',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Kindly address the Board on the chemistry of Unit T-410 and the 02:10 AM sump-level trace, Mr. Hale.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c2-h3-chat-1',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Ugh, look at that smug half-smile—he is not even sweating! He knows the thermal lockout kept us out of Reboiler E-410B.',
      },
      {
        id: 'c2-h3-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Stay sharp, Maya. Even confident witnesses slip when they overstate what the piping can and cannot do.',
      },
    ],
    statements: [
      {
        id: 'c2-h3-s1',
        text: 'Our 05:45 AM Surface Catch-Basin GC-MS proves Unit T-410 contained pure, in-spec heavy naphtha with zero contaminants.',
        pressDialogue: [
          {
            id: 'c2-h3-s1-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'And yet your GC-MS showed an elevated clean flush-oil marker—almost as if someone rinsed the catch basin at 05:30 AM!',
          },
          {
            id: 'c2-h3-s1-p2',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'Routine fire-water housekeeping, Investigator.',
          },
          {
            id: 'c2-h3-s1-p2-b',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'Unless you have a sample from inside E-410B contradicting our GC-MS, that report stands unrefuted.',
          },
        ],
      },
      {
        id: 'c2-h3-s2',
        text: 'Reboiler E-410B runs on an isolated process circuit—nothing from Bay 4\'s truck rack can feed into a live reboiler sump.',
        pressDialogue: [
          {
            id: 'c2-h3-s2-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'An "isolated process circuit," Mr. Hale? You are sure no bypass jumper or maintenance tie-in links Bay 4 to E-410B?',
          },
          {
            id: 'c2-h3-s2-p2',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            shake: 'light',
            text: 'Positive. Bay 4 handles external maintenance drains only—every drop entering a live column passes through the upstream desalter!',
          },
        ],
      },
      {
        id: 'c2-h3-s3',
        text: 'Until the CSB produces real chemical proof of contamination inside E-410B, this inquiry has no case against Meridian.',
        pressDialogue: [
          {
            id: 'c2-h3-s3-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Easy to say while a 220 °C thermal lockout keeps every inspector away from the sump drain!',
          },
          {
            id: 'c2-h3-s3-p2',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'Safety rules are safety rules, Investigator.',
          },
          {
            id: 'c2-h3-s3-p3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Indeed—federal thermal-lockout rules are not a Meridian conspiracy, Mr. Chen, and a closed cordon does not lower your burden of proof!',
          },
          {
            id: 'c2-h3-s3-p4',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Convenient heat does not erase a six-minute flare surge or an unlogged 14,000-liter sump jump, Counsel.',
          },
        ],
      },
      {
        id: 'c2-h3-s4',
        text: 'Bay 4 handles external maintenance drains only—no bypass jumper routes Bay 4 straight into Reboiler E-410B\'s sump!',
        pressDialogue: [
          {
            id: 'c2-h3-s4-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Eighteen years as Superintendent, and you are swearing Bay 4\'s rack is completely isolated from E-410B\'s bottom sump?',
          },
          {
            id: 'c2-h3-s4-p2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'Tch—show me a blueprint if you think you know my tower better than I do!',
          },
        ],
      },
    ],
    targetStatementId: 'c2-h3-s4',
    acceptedEvidenceIds: ['c2_ev_pid'],
    objectionSuccessDialogue: [
      {
        id: 'c2-h3-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'Your own Unit T-410 P&ID Blueprint blows that "strictly isolated circuit" bluff wide open, Mr. Hale!',
      },
      {
        id: 'c2-h3-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Meridian\'s engineering drawing maps a direct turnaround bypass line routing Bay 4\'s truck rack straight into Reboiler E-410B\'s bottom sump—skipping the upstream desalter completely!',
      },
      {
        id: 'c2-h3-ok-3',
        speakerId: 'hale',
        mood: 'sweating',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: 'Ghhk—w-wait a second! That blueprint is full of old maintenance tie-ins—show the Board which line you are even talking about!',
      },
      {
        id: 'c2-h3-ok-3-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Every refinery schematic carries legacy turnaround branches, Madam Chair—unless Mr. Chen can identify an active sump tie-in, this is smoke and mirrors!',
      },
      {
        id: 'c2-h3-ok-3-c',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'There is nothing "legacy" about a direct jumper into Reboiler E-410B\'s bottom sump, Counsel—watch closely!',
      },
      {
        id: 'c2-h3-ok-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Identify the exact bypass line on Unit T-410 that links Bay 4 straight into Reboiler E-410B!',
      },
    ],
    followUpSteps: [
      {
        tool: 'pid',
        promptTitle: 'Pinpoint the Bay 4 Bypass Tie-In on Unit T-410 P&ID',
        promptInstruction:
          'Select the locked bypass valve connecting Bay 4 directly to Reboiler E-410B on the Unit T-410 P&ID Blueprint.',
        acceptedIds: ['V-412'],
        successMood: 'sweating',
        tauntLineId: 'c2-h3-fu-sterling',
        successDialogue: [
          {
            id: 'c2-h3-fu-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'BYPASS VALVE V-412!',
          },
          {
            id: 'c2-h3-fu-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: "A direct turnaround jumper from the Bay 4 hose rack straight into Reboiler E-410B's bottom sump—completely bypassing Desalter D-100!",
          },
          {
            id: 'c2-h3-fu-2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'A-ah! Fine, V-412 ties Bay 4 into the sump for turnaround flushes—which is why it stays locked closed during live operation!',
          },
          {
            id: 'c2-h3-fu-2-b',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'Pointing at a drawing does not prove anyone cracked it open!',
          },
          {
            id: 'c2-h3-fu-sterling',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            shout: 'OBJECTION',
            sfx: 'shout_objection',
            cutInSpeaker: 'sterling',
            shake: 'heavy',
            flash: true,
            text: 'Precisely, Madam Chair!',
          },
          {
            id: 'c2-h3-fu-sterling-b',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            text: "Look at the totality of Investigator Chen's case right now: ZERO internal chemical sample from E-410B, ZERO physical proof TI-410B was tampered with, ZERO proof Bypass V-412 ever opened—and the ONLY GC-MS on record is clean heavy naphtha!",
          },
        ],
        wrongFeedback:
          'Overruled! That component is not the Bay 4 bypass valve linking directly into Reboiler E-410B. Penalty to the investigative team.',
      },
    ],
    dismissHearingAfter: [
      {
        id: 'c2-dis-1',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'I renew Meridian\'s motion to dismiss! You cannot indict a plant superintendent on a blueprint tag and an unexplained gauge blip!',
      },
      {
        id: 'c2-dis-2',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'HOLD_IT',
        sfx: 'shout_holdit',
        shake: 'light',
        text: 'Madam Chair—the only reason we have no sample from inside Reboiler E-410B is the 220 °C thermal lockout!',
      },
      {
        id: 'c2-dis-2-b',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        text: 'Give us access once the steel cools!',
      },
      {
        id: 'c2-dis-3',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        shake: 'heavy',
        text: 'Order!',
      },
      {
        id: 'c2-dis-3-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Mr. Sterling is legally correct on one point: this Board will not sustain charges without concrete physical and chemical evidence from inside Reboiler E-410B.',
      },
      {
        id: 'c2-dis-4',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Accordingly, this hearing is SUSPENDED pending physical proof.',
      },
      {
        id: 'c2-dis-4-b',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        text: "However—given the 03:40 AM flare lag and the 02:10 AM sump jump—I am issuing an Expanded Forensic Warrant granting CSB full access to Reboiler E-410B, Meridian's Wet Chemistry & FTIR Lab, and South Gate records as soon as the unit cools!",
      },
      {
        id: 'c2-dis-4-c',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        text: 'This Board reconvenes tomorrow at 09:00 AM!',
      },
      {
        id: 'c2-dis-5',
        speakerId: 'hale',
        mood: 'sweating',
        style: 'speech',
        text: 'Tch... fine! Search all you want, Investigator—you still will not pin this on me.',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c2-h3-ws',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. No contradiction exists on that line.',
      },
      {
        id: 'c2-h3-ws-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Hale insists Bay 4 has no direct physical tie-in to Reboiler E-410B\'s bottom sump—check our plant piping drawing.',
      'Hint 2: On Statement 4 ("NO direct bypass jumper routing Bay 4"), Present the Unit T-410 P&ID Blueprint.',
      'Hint 3: On the P&ID Blueprint follow-up, pinpoint Bypass Valve V-412!',
    ],
  },

  // --------------------------------------------------------------------------
  // HEARING 2 · TESTIMONY 4 — VICTOR HALE (THERMOWELL & FTIR COKE)
  // --------------------------------------------------------------------------
  {
    id: 'c2-h4',
    hearingIndex: 3,
    hearingNumber: 2,
    title: 'Testimony 4 — "TI-410B Was Clean and Factory-Calibrated"',
    transitionTag: 'TESTIMONY IV',
    transitionTitle: 'Witness: Victor Hale',
    witnessId: 'hale',
    witnessRole: 'Fractionation Superintendent · Meridian Petrochem',
    introDialogue: [
      {
        id: 'c2-h4-in-1',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'Mr. Hale, you remain under oath for this reconvened hearing.',
      },
      {
        id: 'c2-h4-in-1-b',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'Address the six-minute lag between Overhead Flare FL-410 and Reboiler Thermowell TI-410B.',
      },
      {
        id: 'c2-h4-in-2',
        speakerId: 'hale',
        mood: 'confident',
        style: 'speech',
        text: 'Gladly, Madam Chair. Any engineer knows a heavy column takes several minutes for vapor overhead to change bottom liquid readings.',
      },
      {
        id: 'c2-h4-in-2-b',
        speakerId: 'hale',
        mood: 'confident',
        style: 'speech',
        text: 'Our reboiler probe was spotless.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c2-h4-chat-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'He has no idea Samir unbolted TI-410B last night! Look how relaxed his posture is—he thinks yesterday\'s suspension shook us.',
      },
      {
        id: 'c2-h4-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Let him stay comfortable for one more minute. The moment we put steel on the evidence rail, that poise is going to shatter.',
      },
    ],
    statements: [
      {
        id: 'c2-h4-s1',
        text: 'Reboiler E-410B ran smoothly at 172.0 °C all night—there was never any hidden overheating inside the shell.',
        pressDialogue: [
          {
            id: 'c2-h4-s1-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Smoothly at 172.0 °C while the overhead flare vented nearly two tons of vapor an hour?',
          },
          {
            id: 'c2-h4-s1-p2',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            text: 'Overhead tray foaming can lift PSV-410 without touching bottom temperature. Basic distillation physics, Mr. Chen.',
          },
        ],
      },
      {
        id: 'c2-h4-s2',
        text: 'Instrumentation technicians inspected Thermowell TI-410B last month, so its reading was completely trustworthy.',
        pressDialogue: [
          {
            id: 'c2-h4-s2-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Completely trustworthy? Are you swearing TI-410B\'s probe was clean and untouched on factory calibration?',
          },
          {
            id: 'c2-h4-s2-p2',
            speakerId: 'hale',
            mood: 'confident',
            style: 'speech',
            shake: 'light',
            text: 'Absolutely! Thermowell TI-410B was clean stainless steel on factory calibration—zero fouling crust and zero manual offset!',
          },
          {
            id: 'c2-h4-s2-p3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            shout: 'TESTIMONY_UPDATED',
            text: 'He just swore TI-410B had zero fouling and zero tampering—he cannot walk that back now!',
          },
        ],
        unlocksStatementId: 'c2-h4-s4',
      },
      {
        id: 'c2-h4-s3',
        text: 'If Ms. Kovács saw 172 °C on her board, it is because the reboiler genuinely was at 172 °C.',
        pressDialogue: [
          {
            id: 'c2-h4-s3-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Even if someone intentionally wanted the board operator to keep seeing 172 °C no matter how hot E-410B got?',
          },
          {
            id: 'c2-h4-s3-p2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'Preposterous accusation! Nobody at Meridian rigs safety transmitters!',
          },
          {
            id: 'c2-h4-s3-p3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Madam Chair, Investigator Chen is tossing around sabotage accusations without a single piece of hardware on the rail!',
          },
          {
            id: 'c2-h4-s3-p4',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Patience, Counsel—we had Chair Morales\'s warrant last night, and steel speaks louder than rhetoric.',
          },
        ],
      },
      {
        id: 'c2-h4-s4',
        unlockedByPressStatementId: 'c2-h4-s2',
        text: 'Thermowell TI-410B was clean stainless steel on factory calibration—zero fouling crust and zero manual offset!',
        pressDialogue: [
          {
            id: 'c2-h4-s4-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Care to stand by that statement while we lift TI-410B out of our evidence crate, Mr. Hale?',
          },
          {
            id: 'c2-h4-s4-p2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'W-what?! You unbolted the reboiler flange?!',
          },
        ],
      },
    ],
    targetStatementId: 'c2-h4-s4',
    acceptedEvidenceIds: ['c2_ev_thermowell'],
    objectionSuccessDialogue: [
      {
        id: 'c2-h4-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'Then explain THIS sheared steel probe pulled straight from Reboiler E-410B last night—Fouled Thermowell Assembly TI-410B!',
      },
      {
        id: 'c2-h4-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Not only is the immersion sheath buried under blistered black coke—wedged right behind the transmitter hex nut is an unauthorized brass shim stamped "-18 °C BIAS / MASK 190°C→172°C"!',
      },
      {
        id: 'c2-h4-ok-3',
        speakerId: 'hale',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'GAAH!! W-who authorized pulling that flange?!',
      },
      {
        id: 'c2-h4-ok-3-b',
        speakerId: 'hale',
        mood: 'shocked',
        style: 'speech',
        text: 'That black crust is just routine naphtha soot from the fire—not thermal-oil coking!',
      },
      {
        id: 'c2-h4-ok-4',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        shout: 'HOLD_IT',
        sfx: 'shout_holdit',
        cutInSpeaker: 'sterling',
        shake: 'light',
        text: 'Wait—a tampered brass collar is alarming, Mr. Hale...',
      },
      {
        id: 'c2-h4-ok-4-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'You cannot shoot solid baked crust through a gas chromatograph—so prove chemically what fouled TI-410B!',
      },
      {
        id: 'c2-h4-ok-5',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen—present the chemical proof identifying the oxidized thermal-oil coke crust on TI-410B!',
      },
    ],
    followUpSteps: [
      {
        tool: 'ftir',
        promptTitle: 'Identify the Oxidized Thermal-Oil Coke Band via FTIR',
        promptInstruction:
          'Open the FTIR Spectrometer and present the infrared dip proving burnt thermal-oil coke on TI-410B.',
        buttonLabel: 'Open FTIR Spectrometer',
        acceptedIds: ['ftir_co_1715'],
        successMood: 'shocked',
        successDialogue: [
          {
            id: 'c2-h4-fu-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'THE 1715 cm⁻¹ BURNT-OIL DIP (C=O BOND) ON OUR FTIR SPECTRUM!',
          },
          {
            id: 'c2-h4-fu-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Pure heavy naphtha soot never produces that C=O dip—that crust is oxidized heat-transfer oil baked onto TI-410B well above 190 °C!',
          },
          {
            id: 'c2-h4-fu-2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Urk!! Fine—maybe the probe fouled!',
          },
          {
            id: 'c2-h4-fu-2-b',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'That still does not prove water or glycol ever touched Reboiler E-410B!',
          },
        ],
        wrongFeedback:
          'Overruled! That FTIR band does not identify the burnt thermal-oil crust on TI-410B. Penalty to the investigative team.',
      },
    ],
    intermissionAfter: [
      {
        id: 'c2-int4-1',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Thermowell TI-410B tampering and 1715 cm⁻¹ thermal-oil coking are entered into the record.',
      },
      {
        id: 'c2-int4-1-b',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        text: "Now address the internal chemistry of Reboiler E-410B's sump, Mr. Hale!",
      },
      {
        id: 'c2-int4-2',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Boom—that brass shim and burnt-oil scan knocked the smirk right off his face! Keep pressing, Alex!',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c2-h4-ws',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled! That statement is not directly contradicted by your exhibit.',
      },
      {
        id: 'c2-h4-ws-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Hale is coasting on last month\'s routine check—press him on whether TI-410B was really untouched and clean.',
      'Hint 2: Press Statement 2 ("completely trustworthy") to unlock Statement 4, then Present Fouled Thermowell Assembly TI-410B.',
      'Hint 3: In the FTIR Spectrometer follow-up, present the 1715 cm⁻¹ Carbonyl C=O band proving oxidized thermal-oil coke!',
    ],
  },

  // --------------------------------------------------------------------------
  // HEARING 2 · TESTIMONY 5 — VICTOR HALE (BENCH ASSAYS + FTIR + MSDS!)
  // --------------------------------------------------------------------------
  {
    id: 'c2-h5',
    hearingIndex: 4,
    hearingNumber: 2,
    title: 'Testimony 5 — "Zero Water, Zero Glycol — Dry Sump Chemistry"',
    transitionTag: 'TESTIMONY V',
    transitionTitle: 'Witness: Victor Hale',
    witnessId: 'hale',
    witnessRole: 'Fractionation Superintendent · Meridian Petrochem',
    introDialogue: [
      {
        id: 'c2-h5-in-1',
        speakerId: 'hale',
        mood: 'sweating',
        style: 'speech',
        text: 'Look—a maintenance tech must have forgotten a calibration shim on TI-410B! That does not change the chemistry inside E-410B.',
      },
      {
        id: 'c2-h5-in-1-b',
        speakerId: 'hale',
        mood: 'sweating',
        style: 'speech',
        text: 'Dry heavy naphtha does not explode on its own!',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c2-h5-chat-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Aha! Now he is sweating through his lapel!',
      },
      {
        id: 'c2-h5-chat-1-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Notice how fast he pivoted away from the probe straight back to "dry naphtha"?',
      },
      {
        id: 'c2-h5-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'He is banking on nobody checking what actually pooled inside that sealed sump before today.',
      },
      {
        id: 'c2-h5-chat-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Let us dismantle that dry-naphtha fairy tale!',
      },
    ],
    statements: [
      {
        id: 'c2-h5-s1',
        text: 'Even if TI-410B drifted slightly, heavy naphtha stays thermally stable well past 200 °C.',
        pressDialogue: [
          {
            id: 'c2-h5-s1-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Dry heavy naphtha stays stable, Mr. Hale. What happens when heavy polar water and glycol sit underneath it at 190 °C?',
          },
          {
            id: 'c2-h5-s1-p2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'Hypothetical nonsense! There was no water and no glycol anywhere inside my reboiler!',
          },
          {
            id: 'c2-h5-s1-p3',
            speakerId: 'sterling',
            mood: 'thinking',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'A rigged probe still does not supply explosive fuel, Mr. Chen—prove an aqueous phase actually sat inside E-410B or drop the boil-over theory!',
          },
          {
            id: 'c2-h5-s1-p4',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Gladly, Counsel—just wait until your client finishes swearing how bone-dry his sump was.',
          },
        ],
      },
      {
        id: 'c2-h5-s2',
        text: 'The upstream desalter feed stayed bone-dry at 11.4 ppm water—so no aqueous phase could ever reach the bottom sump.',
        pressDialogue: [
          {
            id: 'c2-h5-s2-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Bone-dry through the desalter—unless thousands of liters of wet polar slop bypassed the desalter completely through Bay 4!',
          },
          {
            id: 'c2-h5-s2-p2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'Wild fantasy! Nobody pumped a drop of water or glycol into E-410B!',
          },
        ],
      },
      {
        id: 'c2-h5-s3',
        text: 'Inside the bottom of Reboiler E-410B, you will find nothing except single-phase dry heavy naphtha.',
        pressDialogue: [
          {
            id: 'c2-h5-s3-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Single-phase dry heavy naphtha—you are certain nobody introduced any aqueous phase into the bottom sump?',
          },
          {
            id: 'c2-h5-s3-p2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'Y-yes! Stop repeating yourself—my sump stayed clean and dry all night!',
          },
        ],
      },
      {
        id: 'c2-h5-s4',
        text: 'E-410B\'s bottom sump held single-phase dry naphtha under 50 ppm moisture—zero free water and zero ethylene glycol!',
        pressDialogue: [
          {
            id: 'c2-h5-s4-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Your surface catch basin was flushed at 05:30 AM, Mr. Hale—did you forget we sampled the sealed bottom sump last night?',
          },
          {
            id: 'c2-h5-s4-p2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'Tch... put your precious bottle on the rail then!',
          },
        ],
      },
    ],
    targetStatementId: 'c2-h5-s4',
    acceptedEvidenceIds: ['c2_ev_sump_vial'],
    objectionSuccessDialogue: [
      {
        id: 'c2-h5-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'Feast your eyes on Reboiler Sump Vial #E410-S—drawn straight from E-410B\'s lower drain after the thermal lockout lifted!',
      },
      {
        id: 'c2-h5-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Clean heavy naphtha never separates like this—Sump Vial #E410-S split into dark naphtha floating over dense, cloudy bottom sludge!',
      },
      {
        id: 'c2-h5-ok-3',
        speakerId: 'hale',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'N-no!! Visual separation means nothing—you cannot prove what is in that bottom layer just by eyeing a glass vial!',
      },
      {
        id: 'c2-h5-ok-3-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Cloudy bottom emulsion would flood a hydrocarbon GC-MS column—this Board needs direct molecular proof, not guesswork!',
      },
      {
        id: 'c2-h5-ok-3-c',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'And we brought direct molecular proof straight from Sump Vial #E410-S, Counsel!',
      },
      {
        id: 'c2-h5-ok-4',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen—present direct chemical proof of an aqueous water-and-glycol layer inside Sump Vial #E410-S!',
      },
    ],
    followUpSteps: [
      {
        tool: 'ftir',
        promptTitle: 'Prove Aqueous Glycol Slop on the FTIR Spectrometer',
        promptInstruction:
          'Select the infrared absorption band confirming a broad aqueous water-and-glycol phase on the FTIR Spectrometer and present it.',
        buttonLabel: 'Open FTIR Spectrometer',
        acceptedIds: ['ftir_oh_3360'],
        successMood: 'shocked',
        successDialogue: [
          {
            id: 'c2-h5-fu2-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: '3360 cm⁻¹ BROAD O–H WATER-AND-GLYCOL DIP ON OUR FTIR SCAN!',
          },
          {
            id: 'c2-h5-fu2-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Dropping down to 18% light passed against a 95% clean-naphtha baseline—an unmistakable infrared signature of aqueous ethylene-glycol slop!',
          },
          {
            id: 'c2-h5-fu2-1-c',
            speakerId: 'sterling',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Down to 18% transmittance at 3360 cm⁻¹...?! Mr. Hale—you swore that reboiler sump was bone-dry!!',
          },
          {
            id: 'c2-h5-fu2-2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Ghhk!! Even if a little glycol water somehow slipped in, a spectrum dip alone does not prove it blew a steel vapor line!',
          },
          {
            id: 'c2-h5-fu2-3',
            speakerId: 'judge',
            mood: 'confident',
            style: 'speech',
            sfx: 'gavel',
            text: 'Answer that for the record, Investigator Chen—present the regulatory chemical hazard rule explaining the flash boil-over mechanism!',
          },
        ],
        wrongFeedback:
          'Overruled! That infrared band does not confirm aqueous polar contamination inside Sump Vial #E410-S. Penalty to the investigative team.',
      },
      {
        tool: 'msds',
        promptTitle: 'Prove the Aqueous Glycol Boil-Over Mechanism via MSDS',
        promptInstruction:
          'Open the MSDS Library and present the safety sheet explaining why dense polar wash slop triggers a violent flash boil-over.',
        buttonLabel: 'Open MSDS Library',
        acceptedIds: ['msds_c2_glycol'],
        successMood: 'shocked',
        tauntLineId: 'c2-h5-fu3-sterling',
        successDialogue: [
          {
            id: 'c2-h5-fu3-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'AQUEOUS ETHYLENE GLYCOL MSDS SECTION 10!',
          },
          {
            id: 'c2-h5-fu3-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Heavy water and glycol sink beneath 190 °C naphtha until rising heat turns the layers over and flashes them to steam—expanding 1,600-fold in seconds!',
          },
          {
            id: 'c2-h5-fu3-2',
            speakerId: 'hale',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'Aargh!! Fine—water and glycol got into the sump!',
          },
          {
            id: 'c2-h5-fu3-2-b',
            speakerId: 'hale',
            mood: 'shocked',
            style: 'speech',
            text: 'B-but I had NOTHING to do with any midnight tanker—tell them, Sterling!',
          },
          {
            id: 'c2-h5-fu3-2-c',
            speakerId: 'hale',
            mood: 'shocked',
            style: 'speech',
            text: 'We only had a routine rainwater catch-basin rinse at Bay 4!!',
          },
          {
            id: 'c2-h5-fu3-sterling',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            shout: 'OBJECTION',
            sfx: 'shout_objection',
            cutInSpeaker: 'sterling',
            shake: 'heavy',
            flash: true,
            text: 'HOLD EVERYTHING!!',
          },
          {
            id: 'c2-h5-fu3-sterling-b',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            text: "Since Investigator Chen keeps claiming a midnight contractor tanker dumped slop into Bay 4, I reviewed Mr. Hale's Bay 4 rainwater-rinse invoice last night and subpoenaed the actual driver to clear the air!",
          },
        ],
        wrongFeedback:
          'Overruled! That safety sheet does not explain the boil-over hazard inside Reboiler E-410B. Penalty to the investigative team.',
      },
    ],
    intermissionAfter: [
      {
        id: 'c2-int5-1',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'WAIT—Sterling tracked down the midnight driver?!',
      },
      {
        id: 'c2-int5-1-b',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        text: "The weighbridge slip left the driver's name blank—Hale actually handed Sterling a decoy rainwater-rinse invoice to bring the trucker in!",
      },
      {
        id: 'c2-int5-2',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'If your Bay 4 tanker theory holds water, Mr. Chen, test it under oath right now.',
      },
      {
        id: 'c2-int5-2-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Bailiff—bring in Night-Shift Vacuum Tanker Driver Derrick Shaw!',
      },
      {
        id: 'c2-int5-3',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Derrick Shaw is admitted to the witness stand! Mr. Hale, step aside immediately!',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c2-h5-ws',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled! That statement is not contradicted by your exhibit.',
      },
      {
        id: 'c2-h5-ws-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Hale is swearing E-410B\'s bottom sump held single-phase dry naphtha—put what we pulled straight from the lower drain on the rail.',
      'Hint 2: On Statement 4, Present Reboiler Sump Vial #E410-S, then open the FTIR Spectrometer and present the 3360 cm⁻¹ Broad O–H water-and-glycol band.',
      'Hint 3: Finish by opening the MSDS Library and presenting the Aqueous Ethylene Glycol safety sheet!',
    ],
  },

  // --------------------------------------------------------------------------
  // HEARING 2 · TESTIMONY 6 — SURPRISE WITNESS DERRICK SHAW!
  // --------------------------------------------------------------------------
  {
    id: 'c2-h6',
    hearingIndex: 5,
    hearingNumber: 2,
    title: 'Testimony 6 — "I Arrived Empty to Haul Out Wash Water!"',
    transitionTag: 'TESTIMONY VI',
    transitionTitle: 'Witness: Derrick Shaw',
    witnessId: 'shaw',
    witnessRole: 'Night-Shift Vacuum Tanker Driver · Contractor TRK-99X',
    introDialogue: [
      {
        id: 'c2-h6-in-1',
        speakerId: 'shaw',
        mood: 'confident',
        style: 'speech',
        introducesCharacterId: 'shaw',
        text: "Name's Derrick Shaw, independent vacuum-tanker operator, rig TRK-99X.",
      },
      {
        id: 'c2-h6-in-1-b',
        speakerId: 'shaw',
        mood: 'confident',
        style: 'speech',
        text: "Heard somebody's accusing me of dumping illegal slop into Meridian's tower? Ridiculous!",
      },
      {
        id: 'c2-h6-in-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'thought',
        text: '(We never saw this guy during our plant inspections, and his name was wiped off the gate stub...)',
      },
      {
        id: 'c2-h6-in-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'thought',
        text: '(Sterling ambushed us with the actual midnight driver!)',
      },
      {
        id: 'c2-h6-in-3',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: "Mr. Hale's contractor invoice lists your vacuum rig for a routine rainwater catch-basin rinse at Bay 4 between 01:58 AM and 02:24 AM.",
      },
      {
        id: 'c2-h6-in-3-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Tell the Board plainly what you did, Mr. Shaw.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c2-h6-chat-1',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Whoa, he talks loud and fast—like he is trying to bulldoze straight past our cross-examination!',
      },
      {
        id: 'c2-h6-chat-1-b',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Did you see him glance over at Victor Hale twice just now?',
      },
      {
        id: 'c2-h6-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'That swagger is paper-thin, Maya. Trucks do not lie about gravity—let us press him on that midnight run.',
      },
    ],
    statements: [
      {
        id: 'c2-h6-s1',
        text: 'I rolled through Meridian\'s South Gate at 01:58 AM on a standard overnight catch-basin rinse contract for Bay 4.',
        pressDialogue: [
          {
            id: 'c2-h6-s1-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Standard contract—yet your name was left completely blank on the South Gate pass?',
          },
          {
            id: 'c2-h6-s1-p2',
            speakerId: 'shaw',
            mood: 'confident',
            style: 'speech',
            text: 'Guard was half asleep at two in the morning, pal! Happens all the time on night hauls.',
          },
        ],
      },
      {
        id: 'c2-h6-s2',
        text: 'My vacuum rig entered Bay 4 EMPTY to suck rainwater from the outer concrete basin—I never pumped a drop INTO the plant!',
        pressDialogue: [
          {
            id: 'c2-h6-s2-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Hold on, Mr. Shaw!',
          },
          {
            id: 'c2-h6-s2-p1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'You are swearing under oath that your tanker entered EMPTY at 01:58 AM and exited HEAVIER at 02:24 AM carrying wash water OUT?',
          },
          {
            id: 'c2-h6-s2-p2',
            speakerId: 'shaw',
            mood: 'confident',
            style: 'speech',
            shake: 'light',
            text: 'Damn right! Came in light and empty at 01:58 AM, left heavier at 02:24 AM—zero cargo dropped inside Meridian!',
          },
          {
            id: 'c2-h6-s2-p3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            shout: 'TESTIMONY_UPDATED',
            text: 'GOTCHA! He just swore under oath that his truck entered empty and left heavier!',
          },
        ],
        unlocksStatementId: 'c2-h6-s4',
      },
      {
        id: 'c2-h6-s3',
        text: 'I barely spoke two words to anyone on site—finished in twenty minutes and drove straight back to the highway.',
        pressDialogue: [
          {
            id: 'c2-h6-s3-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Nobody unlocked a process valve for you? Nobody took cash at the gate to let you dump?',
          },
          {
            id: 'c2-h6-s3-p2',
            speakerId: 'shaw',
            mood: 'sweating',
            style: 'speech',
            text: 'W-what kind of crazy talk is that?! I get invoiced net-thirty like every other trucker!',
          },
          {
            id: 'c2-h6-s3-p3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Careful, Investigator Chen—accusing a witness of cash bribery under oath without documentary proof crosses every line in this Hearing Room!',
          },
          {
            id: 'c2-h6-s3-p4',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Relax, Counsel—I prefer letting Meridian\'s own gate scales speak before we get to the cash.',
          },
        ],
      },
      {
        id: 'c2-h6-s4',
        unlockedByPressStatementId: 'c2-h6-s2',
        text: 'My tanker entered South Gate light and EMPTY at 01:58 AM and exited HEAVIER at 02:24 AM—zero cargo dropped inside Meridian!',
        pressDialogue: [
          {
            id: 'c2-h6-s4-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Funny thing about automated truck scales, Mr. Shaw—they remember every single ton.',
          },
          {
            id: 'c2-h6-s4-p2',
            speakerId: 'shaw',
            mood: 'sweating',
            style: 'speech',
            text: 'Gulp... y-you pulled the gate scale printout?!',
          },
        ],
      },
    ],
    targetStatementId: 'c2-h6-s4',
    acceptedEvidenceIds: ['c2_ev_weighbridge_slip'],
    objectionSuccessDialogue: [
      {
        id: 'c2-h6-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'Gravity just caught you in perjury, Mr. Shaw! Read South Gate Weighbridge Slip #WG-210!',
      },
      {
        id: 'c2-h6-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'INBOUND 01:58 AM: 36.4 metric tons—LOADED! OUTBOUND 02:24 AM: 22.1 metric tons—EMPTY!',
      },
      {
        id: 'c2-h6-ok-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'You dumped 14.3 TONS of liquid INTO Bay 4 right during the 02:10 AM sump-level jump!',
      },
      {
        id: 'c2-h6-ok-3',
        speakerId: 'shaw',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'WHOA—HOLD ON!! Okay, okay, maybe I dropped off some wash fluid—b-but I thought it was a legitimate work order!',
      },
      {
        id: 'c2-h6-ok-3-b',
        speakerId: 'shaw',
        mood: 'shocked',
        style: 'speech',
        text: 'You cannot prove it was illegal glycol slop or who let me dump it!!',
      },
      {
        id: 'c2-h6-ok-3-c',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Mr. Shaw—you told my office your rig arrived EMPTY!',
      },
      {
        id: 'c2-h6-ok-3-c2',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Wait—could that 14.3 tons have been routine rinse water delivered on a misprinted work order?!',
      },
      {
        id: 'c2-h6-ok-3-d',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'A misprinted rinse order does not explain an off-book midnight dump—and we found the hidden paper trail proving who authorized it, Counsel!',
      },
      {
        id: 'c2-h6-ok-4',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Present the exact voucher proving what Mr. Shaw dumped through Bypass V-412—and who authorized it!',
      },
    ],
    followUpSteps: [
      {
        tool: 'case_file',
        promptTitle: 'Expose the Illegal Glycol Slop Dump & Supervisor Code',
        promptInstruction:
          'Open the Case File and present the hidden transfer voucher recovered from behind Bypass Valve V-412\'s guard plate.',
        buttonLabel: 'Open Case File',
        acceptedIds: ['c2_ev_slop_ticket'],
        successMood: 'breakdown',
        successDialogue: [
          {
            id: 'c2-h6-fu-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'SLOP-TRANSFER & BYPASS TICKET #M-904!',
          },
          {
            id: 'c2-h6-fu-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Flip it over: "OPEN V-412 · 02:10 AM · 14,000 L RECLAIMED GLYCOL SLOP · HOLD TI-410B AT 172C · AUTH: SUP-VH-04 · $12,000 CASH KICKBACK TO SUP-VH-04"!',
          },
          {
            id: 'c2-h6-fu-2',
            speakerId: 'shaw',
            mood: 'breakdown',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            flash: true,
            text: 'DAMMIT!! I dropped that ticket behind the valve guard in the dark?!',
          },
          {
            id: 'c2-h6-fu-2-b',
            speakerId: 'shaw',
            mood: 'breakdown',
            style: 'speech',
            text: 'Fine—I have two kids and a CDL to feed, I am NOT taking a felony rap for a refinery boss!',
          },
          {
            id: 'c2-h6-fu-2-c',
            speakerId: 'shaw',
            mood: 'breakdown',
            style: 'speech',
            text: 'VICTOR HALE met me at Bay 4, unlocked V-412 himself, and took $12,000 cash from my dispatch so we could dump off-spec glycol slop—dirty waste nobody wants to pay hazardous disposal fees on—straight into the sump!!',
          },
          {
            id: 'c2-h6-fu-3',
            speakerId: 'sterling',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'WHAT?!',
          },
          {
            id: 'c2-h6-fu-3-b',
            speakerId: 'sterling',
            mood: 'shocked',
            style: 'speech',
            text: 'Mr. Hale—you handed me a fake rainwater-rinse invoice to put this man under oath, took a $12,000 kickback to dump wet glycol waste into a live reboiler, AND lied to your own counsel?!',
          },
        ],
        wrongFeedback:
          'Overruled! That exhibit does not establish authorization for the midnight bypass transfer. Penalty to the investigative team.',
      },
    ],
    intermissionAfter: [
      {
        id: 'c2-int6-1',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        shake: 'heavy',
        text: 'Bailiff, detain Mr. Shaw for perjury and illegal hazardous-waste dumping!',
      },
      {
        id: 'c2-int6-1-b',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        text: 'Superintendent Victor Hale—return to the stand IMMEDIATELY for recalled cross-examination!',
      },
      {
        id: 'c2-int6-2',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Whoa—Sterling\'s own midnight witness just blew Hale\'s entire alibi sky-high! Look at Sterling\'s face right now!',
      },
      {
        id: 'c2-int6-3',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Hale lied to his own lawyer and got caught in front of the whole Board. He has nowhere left to hide—let us break his alibi.',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c2-h6-ws',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled! That statement is not contradicted by your exhibit.',
      },
      {
        id: 'c2-h6-ws-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Shaw insists he arrived empty to suck rainwater out—press him hard on whether his truck entered light and left heavier.',
      'Hint 2: Press Statement 2 ("completely EMPTY") to unlock Statement 4, then Present South Gate Weighbridge Slip #WG-210.',
      'Hint 3: For the Case File follow-up, present Slop-Transfer & Bypass Ticket #M-904!',
    ],
  },

  // --------------------------------------------------------------------------
  // HEARING 2 · TESTIMONY 7 — VICTOR HALE (FINAL SHOWDOWN · TUBE DEFERRAL & UV ASSAY)
  // --------------------------------------------------------------------------
  {
    id: 'c2-h7',
    hearingIndex: 6,
    hearingNumber: 2,
    title: 'Testimony 7 — "I Never Knew E-410B\'s Tubes Were Failing!"',
    transitionTag: 'TESTIMONY VII',
    transitionTitle: 'Witness: Victor Hale',
    witnessId: 'hale',
    witnessRole: 'Fractionation Superintendent · Meridian Petrochem',
    penaltyStance: 'ally',
    introDialogue: [
      {
        id: 'c2-h7-in-1',
        speakerId: 'hale',
        mood: 'sweating',
        style: 'speech',
        sfx: 'slam',
        shake: 'heavy',
        text: 'A-alright, fine!!',
      },
      {
        id: 'c2-h7-in-1-b',
        speakerId: 'hale',
        mood: 'sweating',
        style: 'speech',
        text: 'I took a side fee to run off-spec wash fluid through V-412—b-but that is strictly an unauthorized disposal misdemeanor!',
      },
      {
        id: 'c2-h7-in-1-c',
        speakerId: 'hale',
        mood: 'sweating',
        style: 'speech',
        text: 'Reboiler E-410B was mechanically sound and its heating tubes were tight—I had ZERO reason to think the tower would blow!!',
      },
      {
        id: 'c2-h7-in-2',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        text: '...I have no further defense to offer for a man who handed his own counsel a forged alibi, Madam Chair.',
      },
      {
        id: 'c2-h7-in-2-b',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        text: 'Investigator Chen—finish this.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c2-h7-chat-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Look at him gripping the rail—he is desperate to downgrade willful endangerment into a slap-on-the-wrist disposal fine!',
      },
      {
        id: 'c2-h7-chat-1-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Even Sterling stepped back.',
      },
      {
        id: 'c2-h7-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'One last lie left standing, Maya. Let us see how long his "mechanically sound" story holds up under oath.',
      },
    ],
    statements: [
      {
        id: 'c2-h7-s1',
        text: 'I figured a mechanically sound reboiler running normal naphtha would harmlessly boil off the slop overhead with zero blast risk.',
        pressDialogue: [
          {
            id: 'c2-h7-s1-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'If you thought it was harmless, why did your own Ticket #M-904 say "HOLD TI-410B AT 172C"—right where we found that -18 °C brass bias collar?',
          },
          {
            id: 'c2-h7-s1-p2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'B-because I did not want Nadia logging a routine temperature wobble from the slop transfer!',
          },
          {
            id: 'c2-h7-s1-p2-b',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'That is regulatory evasion—not willful endangerment!',
          },
        ],
      },
      {
        id: 'c2-h7-s2',
        text: 'If Reboiler E-410B had a thermal-oil tube leak, I would have shut Block T-410 down immediately—profit never overrides safety!',
        pressDialogue: [
          {
            id: 'c2-h7-s2-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Profit never overrides safety? Not even with a multi-million-dollar Q1 contract penalty looming over your turnaround schedule?',
          },
          {
            id: 'c2-h7-s2-p2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            text: 'N-never!! Show me one shred of proof I ever ignored a tube-integrity warning!',
          },
        ],
      },
      {
        id: 'c2-h7-s3',
        text: 'As far as my office knew, E-410B\'s Therminol VP-1 tube bundle passed inspection with zero wall thinning or leakage.',
        pressDialogue: [
          {
            id: 'c2-h7-s3-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You are swearing to Chair Morales that no March inspection warned your office about wall thinning or weeping in E-410B?',
          },
          {
            id: 'c2-h7-s3-p2',
            speakerId: 'hale',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'Not a single warning crossed my desk—my turnaround schedule was completely above board!',
          },
        ],
      },
      {
        id: 'c2-h7-s4',
        text: 'E-410B had a spotless inspection record—I never received any wall-thinning warning or signed any repair deferral!',
        pressDialogue: [
          {
            id: 'c2-h7-s4-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Care to double-check your own March 3 QA Integrity Binder before you commit to that lie, Mr. Hale?',
          },
          {
            id: 'c2-h7-s4-p2',
            speakerId: 'hale',
            mood: 'shocked',
            style: 'speech',
            text: 'W-wait—how did you get into the QA Integrity Binder?!',
          },
        ],
      },
    ],
    targetStatementId: 'c2-h7-s4',
    acceptedEvidenceIds: ['c2_ev_tube_report'],
    objectionSuccessDialogue: [
      {
        id: 'c2-h7-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'YOUR OWN MARCH 3 TUBE-BUNDLE INTEGRITY & DEFERRAL REPORT DESTROYS THAT LIE, VICTOR HALE!',
      },
      {
        id: 'c2-h7-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Eleven days before the blast, ultrasonic scans logged 14% wall thinning and thermal-oil micro-weeping on Tubes 18–24 with a MANDATORY SHUTDOWN notice!',
      },
      {
        id: 'c2-h7-ok-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'And on the back page sits YOUR red stamp: "DEFER TO Q2 — PRODUCTION HOLD · V.H." to dodge a $2.4 MILLION Q1 contract penalty!',
      },
      {
        id: 'c2-h7-ok-3',
        speakerId: 'hale',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'NO!!',
      },
      {
        id: 'c2-h7-ok-3-b',
        speakerId: 'hale',
        mood: 'shocked',
        style: 'speech',
        text: 'Even if those tubes showed wear on March 3, that faint ring on your vial is just glass glare—you have ZERO molecular proof Therminol VP-1 leaked into the sump!!',
      },
      {
        id: 'c2-h7-ok-3-c',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'You buried a March 3 mandatory shutdown order from Meridian\'s own legal team, Mr. Hale—do not expect me to shield you from the lab data now.',
      },
      {
        id: 'c2-h7-ok-3-d',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Glass glare does not leave a live molecular fingerprint inside Sump Vial #E410-S, Mr. Hale!',
      },
      {
        id: 'c2-h7-ok-4',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Deliver the final molecular proof, Investigator Chen!',
      },
      {
        id: 'c2-h7-ok-4-b',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        text: 'Present the decisive finding confirming live diphenyl-oxide thermal oil inside Sump Vial #E410-S!',
      },
    ],
    followUpSteps: [
      {
        tool: 'ftir',
        promptTitle: 'Final Proof: Confirm Diphenyl Oxide Leakage via FTIR',
        promptInstruction:
          'Open the FTIR Spectrometer and present the infrared absorption band proving Therminol VP-1 heat-transfer oil leaked into the reboiler sump!',
        buttonLabel: 'Open FTIR Spectrometer',
        acceptedIds: ['ftir_coc_1242'],
        successMood: 'breakdown',
        isFinalShowdown: true,
        successDialogue: [
          {
            id: 'c2-h7-fu-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: '1242 cm⁻¹ ARYL ETHER (C–O–C) DIP ON OUR FTIR SCAN—LIVE THERMINOL VP-1 DIPHENYL OXIDE INSIDE SUMP VIAL #E410-S!',
          },
          {
            id: 'c2-h7-fu-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Clean heavy naphtha stays completely flat at 1242 cm⁻¹—matching the UV glow ring on the glass and the 1715 cm⁻¹ burnt-oil crust baked onto TI-410B!',
          },
          {
            id: 'c2-h7-fu-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'heavy',
            text: 'You deferred a failing $2.4M tube bundle leaking 265 °C thermal oil, pocketed $12,000 to dump 14,000 L of wet glycol slop straight onto it through V-412, rigged TI-410B by -18 °C to blind Nadia Kovács, and flushed the catch basin at 05:30 AM to fool this Board!',
          },
          {
            id: 'c2-h7-fu-3',
            speakerId: 'hale',
            mood: 'breakdown',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            flash: true,
            text: 'N-NOOO!! SHUT IT OFF!!',
          },
          {
            id: 'c2-h7-fu-3-b',
            speakerId: 'hale',
            mood: 'breakdown',
            style: 'speech',
            text: 'I saved this refinery forty million dollars over five years—if we had shut Block T-410 down in March, corporate would have hit us with a $2.4 million shortfall penalty and handed my chair to someone else!!',
          },
          {
            id: 'c2-h7-fu-3-c',
            speakerId: 'hale',
            mood: 'breakdown',
            style: 'speech',
            text: 'I thought the tower could hold until April... I THOUGHT IT COULD HOLD!!',
          },
          {
            id: 'c2-h7-fu-4',
            speakerId: 'sterling',
            mood: 'thinking',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Enough, Mr. Hale.',
          },
          {
            id: 'c2-h7-fu-4-b',
            speakerId: 'sterling',
            mood: 'thinking',
            style: 'speech',
            text: 'You turned a live fractionation tower into a disposal pit and tried to bury an innocent operator under the ashes. Madam Chair...',
          },
          {
            id: 'c2-h7-fu-4-c',
            speakerId: 'sterling',
            mood: 'thinking',
            style: 'speech',
            text: 'Meridian Petrochem withdraws its defense of Victor Hale.',
          },
        ],
        wrongFeedback:
          'Overruled! That FTIR band does not prove heat-transfer oil leaked into Sump Vial #E410-S. Penalty to the investigative team.',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c2-h7-ws',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled! That statement is not contradicted by your exhibit.',
      },
      {
        id: 'c2-h7-ws-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Hale swears he never received a wall-thinning warning or deferred repairs—check what we found in the QA Integrity Archive Binder.',
      'Hint 2: On Statement 4 ("never received any wall-thinning warning"), Present the E-410B Tube-Bundle Integrity Report.',
      'Hint 3: For the final FTIR Spectrometer follow-up, present the 1242 cm⁻¹ Aryl Ether (C–O–C) Diphenyl Oxide band!',
    ],
  },
];

// ============================================================================
// VERDICT RULING, EPILOGUE & ROOT CAUSE SUMMARY
// Chair Clara Morales stays strictly judicial (zero personal backstory).
// Arthur Sterling exits cleanly ("Until we meet again") with zero Case 03 teaser.
// ============================================================================

export const CASE_02_VERDICT_RULING: DialogueLine[] = [
  {
    id: 'c2-vr-1',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    shake: 'heavy',
    flash: true,
    text: 'ORDER IN THE CHAMBER! Based on the infrared scans, the rigged probe, the gate records, and the buried tube-bundle report...',
  },
  {
    id: 'c2-vr-2',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    shake: 'heavy',
    text: 'This Board finds Fractionation Superintendent Victor Hale GUILTY of reckless plant safety violations, sensor tampering, and illegal hazardous-slop dumping—and refers both him and Derrick Shaw for federal criminal prosecution!',
  },
  {
    id: 'c2-vr-2-b',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    text: 'Board Operator Nadia Kovács is EXONERATED in full!',
  },
];

export function getCase02DismissalVerdict(hearingIndex: number): DismissalVerdictResult {
  const witnessId = CASE_02_CROSS_EXAMINATIONS[hearingIndex]?.witnessId;
  if (hearingIndex === 6) {
    return {
      verdictStamp: 'NOT_GUILTY',
      dialogue: [
        {
          id: 'c2-dsm-hale-endanger-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board\'s credibility with unsupported challenges.',
        },
        {
          id: 'c2-dsm-hale-endanger-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'Without substantiated proof that Mr. Hale knew Reboiler E-410B\'s tubes were failing, this Board must rule him on the charge of willful endangerment...',
        },
      ],
    };
  }
  if (witnessId === 'kovacs') {
    return {
      verdictStamp: 'NOT_GUILTY',
      dialogue: [
        {
          id: 'c2-dsm-kovacs-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board\'s credibility with unsupported challenges.',
        },
        {
          id: 'c2-dsm-kovacs-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'Without substantiated proof contradicting Column T-410\'s shift record, this Board has no choice but to rule Nadia Kovács and Meridian Petrochem...',
        },
      ],
    };
  }
  if (witnessId === 'shaw') {
    return {
      verdictStamp: 'NOT_GUILTY',
      dialogue: [
        {
          id: 'c2-dsm-shaw-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board\'s credibility with unsupported challenges.',
        },
        {
          id: 'c2-dsm-shaw-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'Without substantiated proof linking the overnight vacuum-tanker run to Reboiler E-410B, this Board has no choice but to rule Derrick Shaw and Meridian Petrochem...',
        },
      ],
    };
  }
  return {
    verdictStamp: 'NOT_GUILTY',
    dialogue: [
      {
        id: 'c2-dsm-hale-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        shake: 'light',
        text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board\'s credibility with unsupported accusations.',
      },
      {
        id: 'c2-dsm-hale-2',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        shake: 'heavy',
        text: 'Without substantiated forensic contradictions on the record, this Board has no choice but to rule Victor Hale and Meridian Petrochem...',
      },
    ],
  };
}

export const CASE_02_EPILOGUE: DialogueLine[] = [
  {
    id: 'c2-epi-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'March 15, 2024 · 04:30 PM\nChemical Safety Board — Courthouse Corridor',
  },
  {
    id: 'c2-epi-2',
    speakerId: 'kovacs',
    mood: 'confident',
    style: 'speech',
    text: 'My board license is clean, my hands finally stopped shaking, and Meridian just put Block T-410 into a full, proper tube-bundle turnaround.',
  },
  {
    id: 'c2-epi-2-b',
    speakerId: 'kovacs',
    mood: 'confident',
    style: 'speech',
    text: 'When everyone upstairs wanted an easy scapegoat, you two actually trusted the numbers. Thank you—truly.',
  },
  {
    id: 'c2-epi-2-c',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'You logged that 02:05 AM call on your own binder and refused to sign a false report—you saved yourself as much as we did, Nadia.',
  },
  {
    id: 'c2-epi-3',
    speakerId: 'okafor',
    mood: 'confident',
    style: 'speech',
    text: 'Told you those axle weights and broken steel would sing louder than any suit, Investigator Chen.',
  },
  {
    id: 'c2-epi-3-b',
    speakerId: 'okafor',
    mood: 'confident',
    style: 'speech',
    text: 'And hey—thanks for keeping my name off the witness list.',
  },
  {
    id: 'c2-epi-3-c',
    speakerId: 'okafor',
    mood: 'confident',
    style: 'speech',
    text: 'My crew still has a unit to rebuild safely, and they know somebody out there actually has their backs.',
  },
  {
    id: 'c2-epi-4',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Just wait until I tell my brother we cleared a night-shift board operator using infrared glycol and thermal-oil dips.',
  },
  {
    id: 'c2-epi-4-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'He is going to frame that FTIR chart in his breakroom!',
  },
  {
    id: 'c2-epi-5',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'You earned that win, Maya.',
  },
  {
    id: 'c2-epi-5-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: "When yesterday's hearing got suspended, most teams would have folded—instead you kept pushing until the steel cooled.",
  },
  {
    id: 'c2-epi-6',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'Credit where it is due, Investigator Chen. Ms. Patel.',
  },
  {
    id: 'c2-epi-7',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Mr. Sterling!',
  },
  {
    id: 'c2-epi-7-b',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Honestly, after you dropped Derrick Shaw onto the stand out of nowhere, I was ready to throw my clipboard across the bench.',
  },
  {
    id: 'c2-epi-7-c',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Though watching your face when that weighbridge slip blew up Hale\'s rainwater invoice almost made it worth the stress.',
  },
  {
    id: 'c2-epi-8',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    text: "Early in my career, a federal panel ruined a good plant engineer's life on a theory that never survived laboratory cross-examination.",
  },
  {
    id: 'c2-epi-8-b',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    text: 'Since that day, I push every investigator to prove their case down to the last molecule—even when my own client turns out to be the villain.',
  },
  {
    id: 'c2-epi-9',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'Fair enough, Counsel. Just make sure your next client lets you read the back pages of their integrity binder first.',
  },
  {
    id: 'c2-epi-10',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Hmph. Two hearings, two clients hiding pages behind my back—do not expect a third free lesson, "Ace."',
  },
  {
    id: 'c2-epi-10-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Until we meet again.',
  },
];

export const CASE_02_ROOT_CAUSE_CHAIN = [
  {
    step: '01 · Deferred Tube-Bundle Failure',
    detail:
      'March 3, 2024 tube-wall inspection flagged 14% wall thinning & diphenyl-oxide micro-weeping on Reboiler E-410B Tubes 18–24; Victor Hale stamped "DEFER TO Q2 — PRODUCTION HOLD" to dodge a $2.4M Q1 penalty.',
  },
  {
    step: '02 · Illegal Midnight Glycol Slop Dump',
    detail:
      'At 01:58–02:24 AM, contractor tanker TRK-99X (Derrick Shaw) delivered 14.3 tons (14,000 L) of reclaimed aqueous ethylene-glycol slop through Bypass Valve V-412, paying Hale a $12,000 cash kickback (Ticket #M-904).',
  },
  {
    step: '03 · Blinded & Tampered Thermowell TI-410B',
    detail:
      'Oxidized diphenyl-oxide coke (FTIR 1715 cm⁻¹) insulated TI-410B while Hale\'s unauthorized -18 °C brass bias collar masked >190 °C heat as a calm 172.0 °C reading on Nadia Kovács\'s board.',
  },
  {
    step: '04 · Superheated Flash Boil-Over & Cover-Up',
    detail:
      'Aqueous ethylene-glycol slop (FTIR 3360 cm⁻¹) and leaking Therminol VP-1 thermal oil (FTIR 1242 cm⁻¹) pooled in the sump and flashed to steam (03:40 AM flare surge → 03:46 AM rupture). Hale flushed the outer catch basin at 05:30 AM before CSB arrived.',
  },
];

// ============================================================================
// READINESS, PROGRESSIVE ZONE UNLOCKS & DYNAMIC HINTS (CASE 02)
// ============================================================================

export function isCase02ZoneUnlocked(zone: InvestigationZone, progress: SavedProgress): boolean {
  const phase = progress.investigationPhase ?? 1;
  if ((zone.investigationPhase ?? 1) !== phase) return false;

  if (zone.unlockRequiresEvidenceIds?.length) {
    const hasAllEv = zone.unlockRequiresEvidenceIds.every((id) =>
      progress.discoveredEvidenceIds.includes(id)
    );
    if (!hasAllEv) return false;
  }

  if (zone.unlockRequiresClueIds?.length) {
    const hasAllClues = zone.unlockRequiresClueIds.every((id) =>
      progress.foundInspectionClueIds.includes(id)
    );
    if (!hasAllClues) return false;
  }

  if (zone.unlockRequiresLabReady) {
    const ftirAnomalousFlagged = (progress.flaggedFtirBandIds ?? []).some((id) => {
      const band = CASE_02_FTIR_BANDS.find((b) => b.id === id);
      return Boolean(band?.isAnomalous);
    });
    if (!progress.ftirRan || !ftirAnomalousFlagged) return false;
  }

  return true;
}

export function getCase02InvestigationReadiness(progress: SavedProgress) {
  const phase = progress.investigationPhase ?? 1;
  const phaseExhibits = CASE_02_EVIDENCE_ITEMS.filter(
    (e) => (e.investigationPhase ?? 1) === phase
  );
  const collectedCount = phaseExhibits.filter((e) =>
    progress.discoveredEvidenceIds.includes(e.id)
  ).length;
  const totalExhibits = phaseExhibits.length;

  const phaseClueIds = phaseExhibits.flatMap((e) =>
    (e.inspectionClues ?? []).map((c) => c.id)
  );
  const allCluesFound = phaseClueIds.every((cid) =>
    progress.foundInspectionClueIds.includes(cid)
  );

  if (phase === 1) {
    const gcmsChecked = progress.chromatogramRan;
    const msdsChecked = true;
    return {
      collectedCount,
      totalExhibits,
      allCluesFound,
      gcmsChecked,
      msdsChecked,
      assaysChecked: true,
      ftirChecked: true,
      isReadyForHearing:
        collectedCount >= totalExhibits && allCluesFound && gcmsChecked && msdsChecked,
    };
  }

  const assaysChecked = true;
  const ftirChecked =
    Boolean(progress.ftirRan) &&
    (progress.flaggedFtirBandIds ?? []).some((id) => {
      const b = CASE_02_FTIR_BANDS.find((x) => x.id === id);
      return Boolean(b?.isAnomalous);
    });
  const msdsChecked =
    progress.crossReferencedMsdsIds.includes('msds_c2_glycol') ||
    progress.crossReferencedMsdsIds.includes('msds_c2_dpo') ||
    progress.crossReferencedMsdsIds.length >= 2;

  return {
    collectedCount,
    totalExhibits,
    allCluesFound,
    gcmsChecked: true,
    msdsChecked,
    assaysChecked,
    ftirChecked,
    isReadyForHearing:
      collectedCount >= totalExhibits &&
      allCluesFound &&
      ftirChecked &&
      msdsChecked,
  };
}

export function getCase02DynamicNextStepHint(
  progress: SavedProgress,
  currentEvidenceId?: string
): string {
  const phase = progress.investigationPhase ?? 1;
  const readiness = getCase02InvestigationReadiness(progress);

  if (readiness.isReadyForHearing) {
    return phase === 1
      ? 'Everything we can collect before the thermal lockout lifts is locked in! Head to the CSB Safety Hearing!'
      : 'Every warrant exhibit, FTIR spectrum, and MSDS cross-reference is complete! Head to the Reconvened Hearing!';
  }

  // Check if current 3D exhibit still has an unlogged clue on front/back (without spoiling its name)
  if (currentEvidenceId) {
    const ev = CASE_02_EVIDENCE_ITEMS.find((e) => e.id === currentEvidenceId);
    if (ev?.inspectionClues?.length) {
      const missing = ev.inspectionClues.find(
        (c) => !progress.foundInspectionClueIds.includes(c.id)
      );
      if (missing) {
        return `Rotate or flip ${ev.shortTitle} over to its ${missing.face} side—there is still something else to check.`;
      }
    }
  }

  // Check any collected phase exhibit with unlogged clues
  const phaseExhibits = CASE_02_EVIDENCE_ITEMS.filter(
    (e) => (e.investigationPhase ?? 1) === phase
  );
  for (const ev of phaseExhibits) {
    if (
      progress.discoveredEvidenceIds.includes(ev.id) &&
      ev.inspectionClues?.some((c) => !progress.foundInspectionClueIds.includes(c.id))
    ) {
      return `Take another look at both sides of ${ev.shortTitle} before we wrap up.`;
    }
  }

  if (phase === 1) {
    if (
      !progress.discoveredEvidenceIds.includes('c2_ev_pid') ||
      !progress.discoveredEvidenceIds.includes('c2_ev_flare_log')
    ) {
      return 'We still have more to look over on the Column T-410 Lower Deck.';
    }
    if (
      !progress.discoveredEvidenceIds.includes('c2_ev_dcs_log') ||
      !progress.discoveredEvidenceIds.includes('c2_ev_desalter_cert')
    ) {
      return 'Let us check the T-410 Control Room for the night-shift logs and feedstock records.';
    }
    if (!progress.discoveredEvidenceIds.includes('c2_ev_surface_gcms')) {
      return 'We should walk out to the Reboiler E-410B Perimeter next and see what management pulled from the basin.';
    }
    if (!progress.chromatogramRan) {
      return 'Let us run the GC-MS sweep on that catch-basin report in the Forensic Lab.';
    }
    return 'Let us double-check any remaining details on our collected exhibits before heading to the hearing.';
  }

  // Phase 2 hints (vague, natural reminders—no unfound clue spoilers)
  if (
    !progress.discoveredEvidenceIds.includes('c2_ev_sump_vial') ||
    !progress.discoveredEvidenceIds.includes('c2_ev_thermowell')
  ) {
    return 'We should finish examining Reboiler E-410B Sump Access while the thermal cordon is open.';
  }
  if (!progress.discoveredEvidenceIds.includes('c2_ev_tube_report')) {
    return 'Check the shelves and benches in the Wet Chemistry & FTIR Lab—there may be archived inspection records in there.';
  }
  if (!readiness.ftirChecked) {
    return 'Let us run the FTIR scan on our sump sample and flag what stands out against clean naphtha.';
  }
  if (
    !progress.discoveredEvidenceIds.includes('c2_ev_weighbridge_slip') ||
    !progress.discoveredEvidenceIds.includes('c2_ev_slop_ticket')
  ) {
    return 'South Gate & Bay 4 is open—let us head back outside and check the truck scale and bypass piping.';
  }
  return 'Let us cross-reference the foreign compounds in the MSDS Library so we are ready for the reconvened hearing.';
}

function getCase02VagueZoneReminder(
  progress: SavedProgress,
  currentEvidenceId?: string
): string {
  const phase = progress.investigationPhase ?? 1;
  const readiness = getCase02InvestigationReadiness(progress);

  if (readiness.isReadyForHearing) {
    return phase === 1
      ? 'That covers everything we can gather outside the cordon—we are ready for the hearing whenever you are.'
      : 'Everything from the sump, lab, and South Gate is logged—we are ready to walk back into the hearing room!';
  }

  if (currentEvidenceId) {
    const ev = CASE_02_EVIDENCE_ITEMS.find((e) => e.id === currentEvidenceId);
    const otherClue = ev?.inspectionClues?.find(
      (c) => !progress.foundInspectionClueIds.includes(c.id)
    );
    if (ev && otherClue) {
      return `Flip ${ev.shortTitle} over to its ${otherClue.face} side too—I bet there is more on it.`;
    }
  }

  if (phase === 1) {
    if (
      !progress.discoveredEvidenceIds.includes('c2_ev_pid') ||
      !progress.discoveredEvidenceIds.includes('c2_ev_flare_log')
    ) {
      return 'Let us finish checking the T-410 Lower Deck before moving on.';
    }
    if (
      !progress.discoveredEvidenceIds.includes('c2_ev_dcs_log') ||
      !progress.discoveredEvidenceIds.includes('c2_ev_desalter_cert')
    ) {
      return 'Let us check the rest of the Control Room next.';
    }
    if (!progress.discoveredEvidenceIds.includes('c2_ev_surface_gcms')) {
      return 'Let us head out to the Reboiler Perimeter next.';
    }
    if (!progress.chromatogramRan) {
      return 'Let us pull up the GC-MS sweep in the Forensic Lab when we get a second.';
    }
    return 'Let us give our collected evidence one more close look before the hearing.';
  }

  if (
    !progress.discoveredEvidenceIds.includes('c2_ev_sump_vial') ||
    !progress.discoveredEvidenceIds.includes('c2_ev_thermowell')
  ) {
    return 'Let us make sure we did not miss anything else around the E-410B Sump Access.';
  }
  if (!progress.discoveredEvidenceIds.includes('c2_ev_tube_report')) {
    return 'Let us keep looking around the Wet Chemistry & FTIR Lab.';
  }
  if (!readiness.ftirChecked) {
    return 'Let us run the FTIR spectrometer next so we have the infrared fingerprint locked in.';
  }
  if (
    !progress.discoveredEvidenceIds.includes('c2_ev_weighbridge_slip') ||
    !progress.discoveredEvidenceIds.includes('c2_ev_slop_ticket')
  ) {
    return 'Let us check around the South Gate & Bay 4 Transfer Rack next.';
  }
  return 'Let us check our remaining evidence and the MSDS Library before the reconvened hearing.';
}

export type Case02EvidenceUpdateEvent =
  | { kind: 'clue'; clueId: string; evidenceId: string }
  | { kind: 'gcms_sweep' }
  | { kind: 'gcms_peak_flag'; peakId: string; compoundName: string; rtMin: number; isAnomalous: boolean }
  | { kind: 'msds_link'; msdsId: string; chemicalName: string }
  | { kind: 'assay'; assayId: string; assayName: string }
  | { kind: 'ftir_sweep' }
  | { kind: 'ftir_band_flag'; bandId: string; wavenumberCm1: number; functionalGroup: string; isAnomalous: boolean };

const CASE_02_CLUE_REACTIONS: Record<string, { alex: string; maya: string }> = {
  c2_clue_flare_spike: {
    alex: 'Look at that timestamp—Flare Header FL-410 shot from 40 to 1,890 kg/h at 03:40:15 AM. That is six full minutes before the reboiler blew!',
    maya: 'Six whole minutes of violent vapor release while management says the column was calm? Keeping that on file!',
  },
  c2_clue_flare_relief: {
    alex: 'Whoa—Overhead Relief Valve PSV-410 lifted and chattered three times between 03:40 and 03:44 AM. Trapped steam and gas were already hammering the top of the tower.',
    maya: 'That relief tally blows a huge hole in any "sudden 03:46 AM surprise" story. Saved to our notes!',
  },
  c2_clue_dcs_flatline: {
    alex: 'TI-410B stayed welded to 172.0 °C from 02:00 AM straight through 03:45 AM—not even a tenth of a degree of ripple while the overhead flare was roaring.',
    maya: 'No real temperature probe sits that dead-flat during an upset unless something is blocking it—or faking the signal.',
  },
  c2_clue_dcs_sump: {
    alex: 'Hold everything—between 02:10 and 02:22 AM, bottom sump level LI-410B jumped by 14,000 liters while the upstream feed valve never even budged!',
    maya: 'Fourteen thousand liters out of thin air in the middle of the night?! Good thing we flipped that printout over!',
  },
  c2_clue_desalter_dry: {
    alex: '11.4 ppm water on the online Karl Fischer analyzer—well below the 15 ppm ceiling. Upstream heavy naphtha entering T-410 was bone-dry.',
    maya: 'So nobody can blame wet crude from upstream for a boil-over. That narrows the problem right down to the tower itself.',
  },
  c2_clue_desalter_seal: {
    alex: 'Zero brine carryover alarms on Desalter D-100 all shift long. Whatever wet liquid hit Reboiler E-410B did not come through the feed line.',
    maya: 'Clean delivery seal all night—which means anything foreign inside E-410B had to enter downstream of the desalter!',
  },
  c2_clue_sump_phase: {
    alex: 'There it is—two separate liquid layers right inside Sump Vial #E410-S. Dark naphtha floating on top of dense, cloudy sludge.',
    maya: 'So much for Hale\'s "pure dry naphtha"! Once we run FTIR on that bottom layer, we will know every foreign bond inside it.',
  },
  c2_clue_sump_uv: {
    alex: 'Under UV light along the rear glass boundary, an emerald-cyan glow rings the layer line. That is thermal-oil fluorescence.',
    maya: 'Diphenyl oxide from the Therminol VP-1 heating tubes?! That should NEVER be inside the process shell!',
  },
  c2_clue_tw_coke: {
    alex: 'Half an inch of glassy, blistered black crust baked straight onto TI-410B\'s probe tip—insulating the sensor like a winter coat.',
    maya: 'No wonder the reading lagged behind the 03:40 AM flare surge! That crust had to have been cooking in there for days.',
  },
  c2_clue_tw_collar: {
    alex: 'Wait a second—look behind the rear transmitter nut! A brass shim stamped "-18 °C BIAS / MASK 190°C→172°C" with fresh wrench scratches!',
    maya: 'Someone literally rigged the transmitter to show a calm 172 °C while the reboiler cooked past 190 °C! Nadia never had a chance on that board!',
  },
  c2_clue_tube_wall: {
    alex: 'March 3 ultrasonic tube scan—eleven days before the blast—warning of 14% wall thinning and diphenyl-oxide micro-weeping on Tubes 18 through 24, with a mandatory shutdown order.',
    maya: 'Eleven days of warning?! That means management knew E-410B\'s heating tubes were weeping thermal oil long before the night shift!',
  },
  c2_clue_tube_defer: {
    alex: 'Look at that red stamp on the back: "DEFER TO Q2 — PRODUCTION HOLD · V.H." Right next to a note about avoiding a $2.4 million Q1 contract penalty.',
    maya: 'Two point four million dollars... Hale gambled the whole fractionation block just to dodge a Q1 shortfall penalty!',
  },
  c2_clue_wb_weights: {
    alex: 'Inbound at 01:58 AM: 36.4 metric tons. Outbound at 02:24 AM: 22.1 metric tons. That tanker dropped 14.3 tons right inside Meridian!',
    maya: 'Fourteen point three tons—almost an exact match for the 14,000-liter sump jump at 02:10 AM!',
  },
  c2_clue_wb_bay: {
    alex: 'Routed straight to Bay 4 Reboiler Alley under "Supervisor Night Escort," with the driver\'s name deliberately left blank.',
    maya: 'Whoever drove that rig into Bay 4 was definitely not supposed to be on the normal shift roster.',
  },
  c2_clue_slop_order: {
    alex: 'Front side is dressed up as a routine "Bay 4 Catch-Basin Vacuum Rinse — No Process Tie-In," with the manifest code scratched out.',
    maya: 'Classic cover paperwork—made to pass a quick glance at the security gate.',
  },
  c2_clue_slop_back: {
    alex: 'Black marker on the back: "OPEN V-412 · 02:10 AM · 14,000 L RECLAIMED GLYCOL SLOP · HOLD TI-410B AT 172C · AUTH: SUP-VH-04 · $12,000 CASH KICKBACK TO SUP-VH-04."',
    maya: 'Twelve thousand in kickback cash, Victor Hale\'s own supervisor code, and explicit orders to crack Bypass V-412 wide open! We have him dead to rights!',
  },
};

const CASE_02_ASSAY_REACTIONS: Record<string, { maya: string; alex: string }> = {
  c2_assay_kf: {
    maya: 'Whoa—6,420 ppm water on the Karl Fischer test! That is more than a hundred times over the 50 ppm dry-naphtha limit!',
    alex: 'Free water pooled inside a 190 °C reboiler shell is a textbook flash-steam bomb. Sterling cannot call that clean naphtha.',
  },
  c2_assay_glycol: {
    maya: 'Instant crimson-magenta on the Periodic Acid/Schiff test—8.4% ethylene glycol right in the sump sample while clean naphtha stays clear!',
    alex: 'Reclaimed ethylene glycol wash slop sitting right at the bottom of E-410B. That explains the syrupy burnt-sugar smell in the alley.',
  },
  c2_assay_uv_dpo: {
    maya: 'Emerald-cyan fluorescence under 365 nm UV—1,940 ppm diphenyl oxide! Clean naphtha stays pitch dark under that lamp!',
    alex: 'That confirms Therminol VP-1 heat-transfer oil crossed straight from the heating tubes into the process shell.',
  },
};

const CASE_02_FTIR_REACTIONS: Record<string, { alex: string; maya: string }> = {
  ftir_oh_3360: {
    alex: 'Flagged that deep water-and-glycol dip at 3360 cm⁻¹—only 18% light passing through compared to 95% on clean naphtha. Pure water-and-glycol signature.',
    maya: 'You could spot a dip that wide from across the courtroom! Locked into our infrared record.',
  },
  ftir_co_1715: {
    alex: 'Flagged the sharp burnt-oil dip at 1715 cm⁻¹. That matches heat-transfer oil cooked into a crust above 190 °C.',
    maya: 'That ties the black crust on Thermowell TI-410B straight to leaking thermal oil!',
  },
  ftir_coc_1242: {
    alex: 'Flagged the 1242 cm⁻¹ thermal-oil dip—completely absent in crude naphtha, and a dead ringer for Therminol VP-1 diphenyl oxide.',
    maya: 'Molecular fingerprint of leaking heat-transfer oil, straight from the sump!',
  },
  ftir_arom_748: {
    alex: '748 cm⁻¹ lines right up with the clean heavy-naphtha reference curve—normal hydrocarbon background.',
    maya: 'Good to have the baseline checked, though the real smoking guns are those three deep foreign dips.',
  },
};

export function buildCase02EvidenceUpdateDialogue(
  event: Case02EvidenceUpdateEvent,
  nextProgress: SavedProgress
): DialogueLine[] {
  const uid = `c2-${event.kind}-${Date.now()}`;

  if (event.kind === 'clue') {
    const reaction = CASE_02_CLUE_REACTIONS[event.clueId];
    const reminder = getCase02VagueZoneReminder(nextProgress, event.evidenceId);
    return [
      {
        id: `${uid}-1`,
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        text: reaction ? reaction.alex : 'Wait—look closely at this detail we just uncovered!',
      },
      {
        id: `${uid}-2`,
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: `${reaction ? reaction.maya : 'Noted and saved!'} ${reminder}`,
      },
    ];
  }

  if (event.kind === 'assay') {
    const reaction = CASE_02_ASSAY_REACTIONS[event.assayId];
    const reminder = getCase02VagueZoneReminder(nextProgress);
    return [
      {
        id: `${uid}-1`,
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        text: reaction ? reaction.maya : `${event.assayName} just came back positive!`,
      },
      {
        id: `${uid}-2`,
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: `${reaction ? reaction.alex : 'Hard wet chemistry—Sterling cannot wave that away.'} ${reminder}`,
      },
    ];
  }

  if (event.kind === 'ftir_sweep') {
    return [
      {
        id: `${uid}-1`,
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        text: 'Whoa—look how sharply those three infrared dips drop below the clean naphtha baseline: 3360, 1715, and 1242 cm⁻¹!',
      },
      {
        id: `${uid}-2`,
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Tap each of those deep dips to see which compound caused it and flag it for the Board!',
      },
    ];
  }

  if (event.kind === 'ftir_band_flag') {
    const reaction = CASE_02_FTIR_REACTIONS[event.bandId];
    const reminder = getCase02VagueZoneReminder(nextProgress);
    return [
      {
        id: `${uid}-1`,
        speakerId: 'alex',
        mood: event.isAnomalous ? 'confident' : 'thinking',
        style: 'speech',
        text: reaction ? reaction.alex : `Flagged the ${event.wavenumberCm1} cm⁻¹ band for the record.`,
      },
      {
        id: `${uid}-2`,
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: `${reaction ? reaction.maya : 'Infrared proof logged!'} ${reminder}`,
      },
    ];
  }

  if (event.kind === 'gcms_sweep') {
    const reminder = getCase02VagueZoneReminder(nextProgress);
    return [
      {
        id: `${uid}-1`,
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Textbook clean heavy naphtha across the board—except for a tiny bump of fresh flush-oil n-Decane out at 11.20 minutes.',
      },
      {
        id: `${uid}-2`,
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: `No wonder Sterling thinks he has this hearing wrapped up—this outer catch basin was practically scrubbed clean. ${reminder}`,
      },
    ];
  }

  if (event.kind === 'gcms_peak_flag') {
    return [
      {
        id: `${uid}-1`,
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: event.isAnomalous
          ? `Flagged that elevated ${event.compoundName} marker at ${event.rtMin.toFixed(2)} min. It hints at a surface rinse, though it still cannot prove what was inside E-410B.`
          : `Noted ${event.compoundName} at ${event.rtMin.toFixed(2)} min—right on spec for clean heavy naphtha.`,
      },
    ];
  }

  const reminder = getCase02VagueZoneReminder(nextProgress);
  return [
    {
      id: `${uid}-1`,
      speakerId: 'alex',
      mood: 'confident',
      style: 'speech',
      text: `Cross-referenced the ${event.chemicalName} safety sheet for our records.`,
    },
    {
      id: `${uid}-2`,
      speakerId: 'maya',
      mood: 'confident',
      style: 'speech',
      text: reminder,
    },
  ];
}
