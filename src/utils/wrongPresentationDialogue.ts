import { CHARACTERS } from '../data/cast';
import type { CaseDefinition } from '../data/caseRegistry';
import type { DialogueLine, FollowUpToolType, SpeakerId } from '../types/game';

export type WrongPresentationKind =
  | 'ce_wrong_statement'
  | 'ce_wrong_evidence'
  | 'ce_wrong_lab'
  | 'followup';

export interface PresentedSelectionMeta {
  label: string;
  isPerson?: boolean;
}

export interface BuildWrongPresentationParams {
  caseDef: CaseDefinition;
  hearingId: string;
  kind: WrongPresentationKind;
  shoutType: 'OBJECTION' | 'TAKE_THAT';
  presented: PresentedSelectionMeta;
  rotationIndex: number;
  judgeOverruleText?: string;
}

export function resolvePresentedSelectionLabel(
  caseDef: CaseDefinition,
  source: 'evidence' | FollowUpToolType,
  selectedId: string
): PresentedSelectionMeta {
  if (source === 'evidence' || source === 'case_file') {
    const ev = caseDef.evidenceItems.find((e) => e.id === selectedId);
    return {
      label: ev ? ev.shortTitle || ev.title : 'this exhibit',
    };
  }

  if (source === 'case_file_profile') {
    const profile = CHARACTERS[selectedId as SpeakerId];
    return {
      label: profile ? profile.name : 'this individual',
      isPerson: true,
    };
  }

  if (source === 'gcms') {
    const peak = caseDef.gcmsPeaks.find((p) => p.id === selectedId);
    return {
      label: peak ? `the ${peak.compoundName} peak` : 'this chromatogram peak',
    };
  }

  if (source === 'ftir') {
    const band = caseDef.ftirBands.find((b) => b.id === selectedId);
    return {
      label: band
        ? `the ${band.wavenumberCm1} cm⁻¹ ${band.functionalGroup} band`
        : 'this infrared band',
    };
  }

  if (source === 'assays') {
    const assay = caseDef.benchAssays.find((a) => a.id === selectedId);
    return {
      label: assay ? `the ${assay.name} assay` : 'this bench assay',
    };
  }

  if (source === 'pid') {
    const comp = caseDef.pidComponents.find((c) => c.id === selectedId);
    return {
      label: comp ? `${comp.tag} (${comp.name})` : 'this equipment unit',
    };
  }

  if (source === 'msds') {
    const rec = caseDef.msdsRecords.find((m) => m.id === selectedId);
    return {
      label: rec ? `the ${rec.chemicalName} MSDS sheet` : 'this safety data sheet',
    };
  }

  if (source === 'workbench_physical') {
    for (const spec of caseDef.hardwareSpecimens ?? []) {
      const defect = spec.defects.find((d) => d.id === selectedId);
      if (defect) {
        return { label: `${spec.tag}’s ${defect.label}` };
      }
    }
    return { label: 'this hardware reading' };
  }

  if (source === 'workbench_chemical') {
    const item = (caseDef.chemicalDiscrepancies ?? []).find((d) => d.id === selectedId);
    return {
      label: item ? `the ${item.parameter} reading` : 'this analytical entry',
    };
  }

  return { label: 'this exhibit' };
}

interface PenaltyBeatTemplate {
  alexBluffItem: (label: string, isTakeThat: boolean) => string;
  alexBluffPerson: (name: string) => string;
  alexBlank: (label: string, isPerson: boolean) => string;
  mayaCorrection: string;
  sterlingTaunt: string;
  defaultJudgeOverrule: (isWrongStatement: boolean) => string;
}

const PENALTY_TEMPLATES: PenaltyBeatTemplate[] = [
  {
    alexBluffItem: (label, isTakeThat) =>
      isTakeThat
        ? `Right here, Chair Morales! Look closely at ${label}—it speaks for itself!`
        : `That story falls apart once you look at ${label}! Surely the Board sees the contradiction!`,
    alexBluffPerson: (name) =>
      `Look no further, Chair Morales! Everything points straight to ${name}!`,
    alexBlank: (label, isPerson) =>
      isPerson
        ? `...Wait—why did I just name ${label}...? My mind just went completely blank.`
        : `...Wait—why am I waving ${label} up here...? My mind just went completely blank.`,
    mayaCorrection:
      'Psst—Alex, that does not line up with what we are proving right now! Take another look!',
    sterlingTaunt:
      'Hah! A dazzling leap straight off a cliff, Mr. Chen. Try finishing your thought before shouting.',
    defaultJudgeOverrule: (isWrongStatement) =>
      isWrongStatement
        ? 'Overruled, Mr. Chen! There is no contradiction on that statement—penalty assessed!'
        : 'Overruled, Mr. Chen! That submission fails to prove your claim—penalty assessed!',
  },
  {
    alexBluffItem: (label, isTakeThat) =>
      isTakeThat
        ? `This settles it! ${label} answers the Board’s question beyond a shadow of a doubt!`
        : `Aha! One glance at ${label} blows that entire claim wide open!`,
    alexBluffPerson: (name) =>
      `The missing link is unmistakable—put ${name} on the stand right now!`,
    alexBlank: () =>
      `...Uh, wait a second. I swore I had an airtight argument—where did it go?`,
    mayaCorrection:
      'Alex, stop digging—that is not the match we need! Step back and re-check the details.',
    sterlingTaunt:
      'Heh... All thunder, zero lightning, Investigator. Are you quite finished improvising?',
    defaultJudgeOverrule: (isWrongStatement) =>
      isWrongStatement
        ? 'Overruled! There is no contradiction on that line—credibility penalty assessed!'
        : 'Overruled! That evidence does not support your objection—credibility penalty assessed!',
  },
  {
    alexBluffItem: (label, isTakeThat) =>
      isTakeThat
        ? `Here is the proof! Examine ${label}, and there is nowhere left to hide!`
        : `Not so fast! ${label} directly exposes the flaw in that testimony!`,
    alexBluffPerson: (name) =>
      `The record leaves zero doubt—${name} is the exact name the Board needs!`,
    alexBlank: (label, isPerson) =>
      isPerson
        ? `...Wait—does ${label} actually fit this record...? Let me check my notes...`
        : `...Wait—why does ${label} have nothing to do with what I just said?`,
    mayaCorrection:
      'Whoa, abort, Alex! Wrong pull—do not panic, just check what we need to prove.',
    sterlingTaunt:
      'Hahaha! Watching you bluff into total silence almost makes these hearings worth my afternoon.',
    defaultJudgeOverrule: (isWrongStatement) =>
      isWrongStatement
        ? 'Overruled, Mr. Chen! Challenging the wrong point wastes the Board’s time—penalty assessed!'
        : 'Overruled, Mr. Chen! I see no link between that exhibit and the issue—penalty assessed!',
  },
  {
    alexBluffItem: (label, isTakeThat) =>
      isTakeThat
        ? `Checkmate! ${label} ties the entire mechanism together right now!`
        : `Cornered! ${label} makes that statement completely impossible!`,
    alexBluffPerson: (name) =>
      `Case closed—${name} is clearly the person we must bring before the Board!`,
    alexBlank: () =>
      `...Wait. What "impossible" link?! Why did I shout before checking my own logic?!`,
    mayaCorrection:
      'Yikes—put that back, Alex! Wrong connection—let us rethink this calmly.',
    sterlingTaunt:
      'Hmph—hahaha! "Checkmate," while knocking over his own king. Let us know when you find an argument.',
    defaultJudgeOverrule: (isWrongStatement) =>
      isWrongStatement
        ? 'Overruled! Your objection misses the mark on that statement—penalty assessed!'
        : 'Overruled! Speculation is not proof, Investigator Chen—penalty assessed!',
  },
  {
    alexBluffItem: (label, isTakeThat) =>
      isTakeThat
        ? `Look right here! ${label} is the exact proof the Safety Board asked for!`
        : `Hold everything! Compare that claim against ${label}—the flaw is obvious!`,
    alexBluffPerson: (name) =>
      `Only one logical choice on the roster—summon ${name} immediately!`,
    alexBlank: () =>
      `...Uh-oh, staring right back at me is... nothing. Total brain freeze.`,
    mayaCorrection:
      'Swing and a miss, Alex! Take a fresh look before we try again.',
    sterlingTaunt:
      'Hah! A bold gamble with an empty hand. If nerve won hearings, Mr. Chen, you would be unstoppable.',
    defaultJudgeOverrule: (isWrongStatement) =>
      isWrongStatement
        ? 'Overruled, Mr. Chen! That statement does not contradict your exhibit—credibility penalty!'
        : 'Overruled, Mr. Chen! That exhibit is irrelevant to the point at issue—credibility penalty!',
  },
];

export function buildWrongPresentationDialogue(
  params: BuildWrongPresentationParams
): DialogueLine[] {
  const { hearingId, kind, shoutType, presented, rotationIndex, judgeOverruleText } = params;
  const tpl = PENALTY_TEMPLATES[Math.abs(rotationIndex) % PENALTY_TEMPLATES.length];
  const uid = `${hearingId}-${Date.now()}-${rotationIndex}`;
  const isTakeThat = shoutType === 'TAKE_THAT';
  const isPerson = Boolean(presented.isPerson);
  const isWrongStatement = kind === 'ce_wrong_statement';

  const alexBluffText = isPerson
    ? tpl.alexBluffPerson(presented.label)
    : tpl.alexBluffItem(presented.label, isTakeThat);

  const claraText =
    judgeOverruleText && judgeOverruleText.trim().length > 0
      ? judgeOverruleText.trim()
      : tpl.defaultJudgeOverrule(isWrongStatement);

  return [
    {
      id: `pen-${uid}-1-bluff`,
      speakerId: 'alex',
      mood: 'confident',
      style: 'speech',
      shout: shoutType,
      sfx: isTakeThat ? 'shout_takethat' : 'shout_objection',
      cutInSpeaker: 'alex',
      flash: true,
      shake: 'light',
      text: alexBluffText,
    },
    {
      id: `pen-${uid}-2-blank`,
      speakerId: 'alex',
      mood: 'sweating',
      style: 'speech',
      sfx: 'shock',
      shake: 'light',
      text: tpl.alexBlank(presented.label, isPerson),
    },
    {
      id: `pen-${uid}-3-maya`,
      speakerId: 'maya',
      mood: 'sweating',
      style: 'speech',
      text: tpl.mayaCorrection,
    },
    {
      id: `pen-${uid}-4-sterling`,
      speakerId: 'sterling',
      mood: 'confident',
      style: 'speech',
      sfx: 'slam',
      shake: 'light',
      text: tpl.sterlingTaunt,
    },
    {
      id: `pen-${uid}-5-judge`,
      speakerId: 'judge',
      mood: 'thinking',
      style: 'speech',
      sfx: 'gavel',
      triggersPenaltyImpact: true,
      text: claraText,
    },
  ];
}
