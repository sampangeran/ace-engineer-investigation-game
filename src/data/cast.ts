import type { CampaignCase, CaseId, SpeakerId } from '../types/game';
import { ASSETS } from './assets';

export const CHARACTERS: Record<
  SpeakerId,
  {
    name: string;
    badgeColor: string;
    bio: string;
    caseBios?: Partial<Record<CaseId, string>>;
    progressiveNotes?: {
      requiresTalkTopicId?: string;
      requiresPresentId?: string;
      text: string;
    }[];
    portraitUrl?: string;
    expressionSheetUrl?: string;
    hasBakedSweatdrop?: boolean;
    side: 'left' | 'right' | 'center';
  }
> = {
  alex: {
    name: 'Alex Chen, P.E.',
    badgeColor: '#2563EB',
    bio: 'Assigned to uncover the root cause behind chemical plant incidents through physical evidence, plant logs, and sworn testimony.',
    caseBios: {
      'case-01':
        'Investigating the 02:14 AM Batch Reactor R-204 flange rupture at Halcyon Specialty Chemicals through physical evidence, plant logs, and sworn testimony.',
      'case-02':
        'Investigating the 03:46 AM Reboiler E-410B rupture at Meridian Petrochem to uncover what triggered the eruption in Column T-410.',
      'case-03':
        'Investigating the 01:30 AM toxic gas release at Caledon Gas Recovery to find out how untreated fumes escaped Scrubber Block G-300.',
      'case-04':
        'Investigating the 11:58 PM mechanical seal excursion in Continuous Reactor CSTR-9 at Apex Elastomers through hardware forensics, chemical audits, and sworn testimony.',
    },
    expressionSheetUrl: ASSETS.alexSheet,
    side: 'left',
  },
  maya: {
    name: 'Maya Patel',
    badgeColor: '#0EA5E9',
    bio: 'Partnering closely with Alex on field inspections, laboratory analysis, and piecing together plant records.',
    caseBios: {
      'case-01':
        'Partnering closely with Alex across Unit 204 to inspect equipment, run lab analyses, and cross-check plant records before the hearing.',
      'case-02':
        'Teaming with Alex across Meridian Petrochem to inspect equipment, run analytical lab tests, and piece together the sequence of events behind the Column T-410 blast.',
      'case-03':
        'Working alongside Alex across Scrubber Block G-300 to check plant hardware, test fluid samples, and sort out what really happened during the night shift.',
      'case-04':
        'Teaming with Alex across Apex Elastomers to inspect damaged valves, audit polymer QA records, and track every clue across three hearings.',
    },
    portraitUrl: ASSETS.mayaPortrait,
    expressionSheetUrl: ASSETS.mayaSheet,
    side: 'left',
  },
  vance: {
    name: 'Marcus Vance',
    badgeColor: '#D97706',
    bio: 'Met inside Control Room B shortly after the Unit 204 rupture. Has monitored the Unit 204 DCS board for twelve years and says this 02:14 AM incident is his first.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'talk_vance_shift',
        text: 'Recalls finishing the Reactor R-204 charge at 01:15 AM and hearing pipe rattle in the cooling jacket around 01:55 AM.',
      },
      {
        requiresTalkTopicId: 'talk_vance_bypass',
        text: 'Blames maintenance for leaving Bypass Valve V-207 loose and insists any problem came from QA.',
      },
      {
        requiresTalkTopicId: 'talk_vance_printer',
        text: 'Dismissed the blank DCS thermal printout near 02:00 AM as routine printer feed jitter.',
      },
      {
        requiresPresentId: 'c1_pres_vance_proof',
        text: 'Grew visibly rattled when shown physical evidence from Unit 204, admitting the cooling loop never stabilized on his board.',
      },
    ],
    portraitUrl: ASSETS.vancePortrait,
    expressionSheetUrl: ASSETS.vanceSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  rostova: {
    name: 'Dr. Elena Rostova',
    badgeColor: '#DC2626',
    bio: "Met inside Halcyon's QA Lab after the rupture. Crisp and uncompromising, she is fiercely protective of the lab's calibrated analytical instruments.",
    progressiveNotes: [
      {
        requiresTalkTopicId: 'talk_rostova_purity',
        text: 'Confirms her signature stands on the Batch #204-B certification, but refuses to discuss reaction kinetics outside the hearing.',
      },
      {
        requiresTalkTopicId: 'talk_rostova_relief',
        text: 'Maintains that every maintenance and regulatory filing under her division follows written protocol and routes further questions through Arthur Sterling.',
      },
      {
        requiresTalkTopicId: 'talk_rostova_bonus',
        text: 'Reluctantly surrendered a $180,000 Q4 Zero-Downtime Incentive memo under the CSB warrant, dismissing it as standard corporate policy.',
      },
    ],
    portraitUrl: ASSETS.rostovaPortrait,
    expressionSheetUrl: ASSETS.rostovaSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  sterling: {
    name: 'Arthur Sterling',
    badgeColor: '#991B1B',
    bio: 'Sharp, theatrical opposing counsel hired to defend facility management at Safety Board hearings and push back aggressively against any unsupported claim.',
    caseBios: {
      'case-01':
        'Opposing counsel representing Halcyon Specialty Chemicals before the Safety Board. Sharp, theatrical, and determined to push back against any unsupported claim.',
      'case-02':
        'Opposing counsel representing Meridian Petrochem before the Safety Board. Sharp, theatrical, and quick to challenge any claim not backed by hard evidence.',
      'case-03':
        'Opposing counsel representing Caledon Gas Recovery before the Safety Board. Calm, sharp-tongued, and eager to pin the release on a frozen sensor and night-shift carelessness.',
    },
    expressionSheetUrl: ASSETS.sterlingSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  judge: {
    name: 'Chair Clara Morales',
    badgeColor: '#B45309',
    bio: 'Presides over the Chemical Safety Board Safety Hearing.',
    expressionSheetUrl: ASSETS.judgeSheet,
    side: 'center',
  },
  hale: {
    name: 'Victor Hale',
    badgeColor: '#DC2626',
    bio: 'Met outside the yellow thermal lockout cordon surrounding Reboiler E-410B. Calm and composed, he cautions investigators that the vessel shell is still radiating over 220 °C.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c2_talk_hale_cause',
        text: 'Blames the blast on board-operator error, claiming Nadia Kovács let Reflux Drum D-410 surge and destabilize the tower.',
      },
      {
        requiresTalkTopicId: 'c2_talk_hale_flush',
        text: 'Defends the spotless 05:45 AM surface GC-MS sample as representative of spilled process naphtha following routine fire-foam washdown.',
      },
    ],
    expressionSheetUrl: ASSETS.haleSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  kovacs: {
    name: 'Nadia Kovács',
    badgeColor: '#0284C7',
    bio: 'Met inside the T-410 Control Room while checking the night-shift console. Visibly anxious and pleading for investigators to examine the real DCS strip before blame falls on her.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c2_talk_kovacs_shift',
        text: 'Insists TI-410B stayed dead-steady at 172.0 °C right up until Reflux Drum D-410 began foaming at 03:41 AM and the vapor line blew.',
      },
      {
        requiresTalkTopicId: 'c2_talk_kovacs_hale',
        text: 'Reports that Victor Hale buzzed the intercom around 02:05 AM about a Bay 4 bridle purge and told her not to trip the tower if sump level LI-410B flickered.',
      },
      {
        requiresTalkTopicId: 'c2_talk_kovacs_apology',
        text: 'Points out that any large overnight tanker entering Meridian grounds would have been logged by the automated South Gate Weighbridge.',
      },
      {
        requiresPresentId: 'c2_pres_kovacs_pressure',
        text: 'Confided after reviewing the shift paperwork that Victor Hale warned her not to trip Column T-410 during the overnight run.',
      },
    ],
    expressionSheetUrl: ASSETS.kovacsSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  okafor: {
    name: 'Samir Okafor',
    badgeColor: '#D97706',
    bio: 'Met on the Column T-410 Lower Deck shortly after the blast. Blunt and cooperative, he expresses relief that outside investigators arrived to examine Block T-410.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c2_talk_okafor_lockout',
        text: 'Warns against trusting any clean surface sample pulled from the outer catch basin, noting he saw a flush hose coiled by Bay 4 at 05:30 AM.',
      },
      {
        requiresTalkTopicId: 'c2_talk_okafor_headlights',
        text: 'Recalls hearing diesel air-brakes from a heavy truck near Bay 4 around 02:00 AM despite no scheduled turnaround flush.',
      },
      {
        requiresTalkTopicId: 'c2_talk_okafor_flush_proof',
        text: 'Confirms seeing Victor Hale rinse the outer concrete catch basin with clean naphtha at 05:30 AM while E-410B stayed under thermal lockout.',
      },
      {
        requiresPresentId: 'c2_pres_okafor_hardware',
        text: 'Confirmed upon seeing the E-410B hardware evidence that his turnaround crew had already raised safety warnings on the reboiler weeks earlier.',
      },
    ],
    expressionSheetUrl: ASSETS.okaforSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  shaw: {
    name: 'Derrick Shaw',
    badgeColor: '#E11D48',
    bio: "Independent driver of vacuum tanker rig TRK-99X, summoned to testify during the reconvened hearing. Indignantly denies any accusation of dumping illegal slop into Meridian's tower.",
    expressionSheetUrl: ASSETS.shawSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  brooks: {
    name: 'Devon Brooks',
    badgeColor: '#0EA5E9',
    bio: 'Met inside the G-300 Control Room shortly after the gas release. Tired and defensive, he insists the scrubber stayed inside safe limits while he watched the board.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c3_talk_brooks_alarm',
        text: 'Says the main gas alarm stayed quiet until after 01:30 AM and blames a cold snap for fogging the stack monitor.',
      },
      {
        requiresTalkTopicId: 'c3_talk_brooks_rounds',
        text: 'Admits stepping away for a quick coffee break shortly after midnight while relying on the steady green strip readout.',
      },
      {
        requiresPresentId: 'c3_pres_brooks_tamper',
        text: 'Shocked upon seeing the tampered stack sensor evidence, confirming the console sat unattended while someone had access near midnight.',
      },
    ],
    expressionSheetUrl: ASSETS.brooksSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  nair: {
    name: 'Priya Nair',
    badgeColor: '#14B8A6',
    bio: 'Met beside the Caustic Sump basin below Scrubber Tower T-305. Direct and practical, she keeps careful track of valves, tags, and repair tickets.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c3_talk_nair_valve',
        text: 'Pointed out that someone clipped the padlock wire on Bypass Valve V-312 well before the morning crew arrived.',
      },
      {
        requiresTalkTopicId: 'c3_talk_nair_flush',
        text: 'Says the sump smelled strongly of rotten eggs right after the release, far sharper than a normal washdown.',
      },
    ],
    expressionSheetUrl: ASSETS.nairSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  mercer: {
    name: 'Grant Mercer',
    badgeColor: '#B91C1C',
    bio: 'Met inside the Director Annex overlooking Scrubber Block G-300. Polished and guarded, he insists the plant followed every written rule and points to the morning readings.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c3_talk_mercer_policy',
        text: 'Maintains that no one in management approves running around a broken scrubber and blames the incident on a sudden sensor fault.',
      },
      {
        requiresTalkTopicId: 'c3_talk_mercer_schedule',
        text: 'Confirmed that Caledon faced a June 30 EPA Title V clean-air permit renewal right around the date of the release.',
      },
    ],
    expressionSheetUrl: ASSETS.mercerSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  delgado: {
    name: 'Rosa Delgado',
    badgeColor: '#D97706',
    bio: 'Met at the Scrubber Deck gatehouse soon after dawn. Warm, observant, and no-nonsense, she keeps a handwritten pocket pad for every late-night entry.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c3_talk_rosa_shift',
        text: 'Handed over her handwritten gate note confirming an unscheduled maintenance cart stopped near Valve V-312 after midnight.',
      },
    ],
    expressionSheetUrl: ASSETS.delgadoSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  sato: {
    name: 'Kenji Sato',
    badgeColor: '#10B981',
    bio: 'Met inside the Scrubbing Lab beside rows of glass flasks and test strips. Quiet and methodical, he refuses to let guesswork replace a clean bench check.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c3_talk_kenji_caustic',
        text: 'Shared his refill batch note showing the caustic tank was due for fresh soda ash two days before the incident.',
      },
    ],
    expressionSheetUrl: ASSETS.satoSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  lindholm: {
    name: 'Tessa Lindholm',
    badgeColor: '#6366F1',
    bio: 'Met near the Scrubber Deck during the morning briefing. Soft-spoken and tense, she clearly knows the night-shift routines better than she lets on.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c3_talk_tessa_intro',
        text: 'Mentioned that the printer behind the desk jammed right around 12:30 AM and handed over a brief note about the shift handoff.',
      },
      {
        requiresTalkTopicId: 'c3_talk_tessa_perimeter',
        text: 'Looked deeply uneasy by the stack fence and admitted she saw a printed backup slip earlier that morning, though she was reluctant to speak up.',
      },
      {
        requiresPresentId: 'c3_pres_tessa_resolve',
        text: 'Resolved to stop staying quiet after seeing proof that liner repairs were deferred and Pump P-305 was manually shut off.',
      },
    ],
    expressionSheetUrl: ASSETS.lindholmSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  alvarez: {
    name: 'Leo Alvarez',
    badgeColor: '#2563EB',
    bio: 'Senior Polymerization Technician assigned to Continuous Reactor CSTR-9 at Apex Elastomers. Eleven years on the night floor with a spotless safety record, though unusually guarded since midnight.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c4_talk_leo_rounds',
        text: 'Maintains his 11:00 PM CSTR-9 manifold walkdown looked normal, though he grew tense when asked about badge LA-409.',
      },
      {
        requiresTalkTopicId: 'c4_talk_leo_quench',
        text: 'Quickly changed the subject whenever anyone mentioned the emergency quench bay behind the technician lockers.',
      },
      {
        requiresPresentId: 'c4_pres_leo_flats',
        text: 'Noted that the scarred wrench flats on Flush Valve FV-904 do not match the calibrated torque wrenches issued on his night shift.',
      },
    ],
    expressionSheetUrl: ASSETS.alvarezSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  takahashi: {
    name: 'Hana Takahashi',
    badgeColor: '#0EA5E9',
    bio: 'Rotating Equipment Reliability Engineer at Apex Elastomers and a close friend of Leo Alvarez. Meticulous with mechanical seals, calipers, and torque specs.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c4_talk_hana_valve',
        text: 'Confirmed Flush Valve FV-904 came straight off the CSTR-9 barrier-fluid manifold after the midnight seal trip and urged Alex to check the stem flats.',
      },
      {
        requiresTalkTopicId: 'c4_talk_hana_leo',
        text: 'Worried deeply that Leo has been acting pale and evasive ever since taking a late-night phone call near the locker corridor.',
      },
      {
        requiresPresentId: 'c4_pres_hana_cardstock',
        text: 'Recognized the safety-yellow crib cardstock on Lockout Tag #LOTO-912 and suggested checking whether the jagged edge matches the locker-corridor slip.',
      },
    ],
    expressionSheetUrl: ASSETS.takahashiSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  lindqvist: {
    name: 'Soren Lindqvist',
    badgeColor: '#10B981',
    bio: 'Lead Polymer QA & Chromatography Chemist at Apex Elastomers. Dry, methodical, and particular about styrene stabilizer ratios and archived raw instrument traces.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c4_talk_soren_tbc',
        text: 'Explained that styrene monomer requires at least 12 ppm TBC inhibitor to prevent uncontrolled self-polymerization inside CSTR-9.',
      },
    ],
    expressionSheetUrl: ASSETS.lindqvistSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  castellanos: {
    name: 'Nora Castellanos',
    badgeColor: '#D97706',
    bio: 'Night-Shift Maintenance Coordinator and seal-shop custodian at Apex Elastomers. Crisp, procedural, and insistent that the CSTR-9 flush manifold failed from routine mechanical wear.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c4_talk_nora_seal',
        text: 'Claims Flush Valve FV-904 was untouched during the night shift and blames the excursion on routine seal aging.',
      },
    ],
    expressionSheetUrl: ASSETS.castellanosSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  gallagher: {
    name: 'Martin Gallagher',
    badgeColor: '#64748B',
    bio: 'Plant Security & Shift Records Clerk overseeing Polymerization Wing badge doors, tool locker sign-outs, and corridor access timestamps.',
    progressiveNotes: [
      {
        requiresTalkTopicId: 'c4_talk_martin_badges',
        text: 'Kept the master keycard binder for the Polymerization Wing and noted an unscheduled 11:12 PM entry recorded under badge LA-409.',
      },
    ],
    expressionSheetUrl: ASSETS.gallagherSheet,
    hasBakedSweatdrop: true,
    side: 'right',
  },
  narrator: {
    name: 'Case Record',
    badgeColor: '#10B981',
    bio: 'Official case log.',
    side: 'center',
  },
};

export function getCharacterBio(speakerId: SpeakerId, caseId: CaseId = 'case-01'): string {
  const char = CHARACTERS[speakerId];
  return char.caseBios?.[caseId] ?? char.bio;
}

export function getCharacterUnlockedNotes(
  speakerId: SpeakerId,
  readTalkTopicIds: string[] = [],
  presentedWitnessReactionIds: string[] = []
): string[] {
  const notes = CHARACTERS[speakerId]?.progressiveNotes ?? [];
  return notes
    .filter(
      (entry) =>
        (entry.requiresTalkTopicId && readTalkTopicIds.includes(entry.requiresTalkTopicId)) ||
        (entry.requiresPresentId && presentedWitnessReactionIds.includes(entry.requiresPresentId))
    )
    .map((entry) => entry.text);
}

export const CAMPAIGN_CASES: CampaignCase[] = [
  {
    id: 'case-01',
    episodeNumber: 'Case 01',
    title: 'Turnabout Blowout',
    subtitle: 'Batch Reactor R-204 Incident',
    facility: 'Halcyon Specialty Chemicals · Unit 204',
    incidentDate: 'December 18, 2023 · 02:14 AM',
    status: 'playable',
    summary:
      'At 2:14 AM, Batch Reactor R-204 blew its bolts off. Halcyon calls it a freak accident—step onto Unit 204 and find out what really happened before the 9:45 AM hearing.',
    teaserTags: ['Investigation', 'Forensic Lab', 'CSB Safety Hearing'],
  },
  {
    id: 'case-02',
    episodeNumber: 'Case 02',
    title: 'Turnabout Boil-Over',
    subtitle: 'Fractionation Column T-410 Incident',
    facility: 'Meridian Petrochem · Fractionation Block',
    incidentDate: 'March 14, 2024 · 03:46 AM',
    status: 'playable',
    requiresCaseCleared: 'case-01',
    summary:
      'A 03:46 AM boil-over fireball erupted from Fractionation Column T-410. Inspect plant hardware closely, run forensic lab analyses, and put Meridian Petrochem under oath.',
    teaserTags: ['Field Investigation', 'Bench Assays & FTIR', '3D Equipment'],
  },
  {
    id: 'case-03',
    episodeNumber: 'Case 03',
    title: 'Turnabout in the Mist',
    subtitle: 'Scrubber Block G-300 Gas Release',
    facility: 'Caledon Gas Recovery · Scrubber Block G-300',
    incidentDate: 'June 08, 2024 · 01:30 AM',
    status: 'playable',
    requiresCaseCleared: 'case-02',
    summary:
      'At 1:30 AM, a cloud of sour gas drifted out of Scrubber Block G-300 and sent two night-shift contractors to the clinic. Walk the plant, test the samples, and get to the bottom of it across three hearings.',
    teaserTags: ['3 Hearings', 'Chemical Samples', '3D Equipment'],
  },
  {
    id: 'case-04',
    episodeNumber: 'Case 04',
    title: 'Farewell, My Alibi',
    subtitle: 'Continuous Reactor CSTR-9 Excursion',
    facility: 'Apex Elastomers · Polymerization Wing',
    incidentDate: 'September 22, 2024 · 11:58 PM',
    status: 'playable',
    requiresCaseCleared: 'case-03',
    summary:
      'At 11:58 PM, a mechanical seal excursion froze Continuous Reactor CSTR-9 solid. Inspect damaged valves, audit chemical lab reports, and follow the truth across three tense hearings.',
    teaserTags: ['3 Hearings', 'Lab Workbench', 'Hardware & Chemical Audit'],
  },
];
