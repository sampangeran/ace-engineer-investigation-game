import type { DialogueLine } from '../types/game';

export const CLASSIC_DIALOGUE_PAIR_MAX_CHARS = 130;

const ABBREV_TOKEN = '\uE000';
const DECIMAL_TOKEN = '\uE001';
const ELLIPSIS_TOKEN = '\uE002';

const PROTECTED_ABBREVIATIONS =
  /\b(Dr|Mr|Ms|Mrs|Prof|Sgt|Lt|Capt|St|Jr|Sr|vs|No|Inc|Ltd|Corp|Dept|Fig|Eq|Ref|Spec|Approx|min|max)\./gi;

function hasBalancedOuterParens(text: string): boolean {
  if (!text.startsWith('(') || !text.endsWith(')')) return false;
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth === 0 && i < text.length - 1) return false;
    }
  }
  return depth === 0;
}

/**
 * Splits prose into individual sentences while protecting chemical/engineering tokens,
 * titles (Dr., P.E.), initials (L. Alvarez, G.M.), decimals (14.3, 0.52%), and ellipses.
 */
export function splitIntoSentences(rawText: string): string[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  const masked = trimmed
    // Multi-dot acronyms/degrees (P.E., U.S., Ph.D., e.g., i.e., a.m., p.m.)
    .replace(/\b(?:P\.E|Ph\.D|U\.S|B\.S|M\.S|e\.g|i\.e|a\.m|p\.m|G\.M)\./gi, (m) =>
      m.replace(/\./g, ABBREV_TOKEN)
    )
    // Common titles & abbreviations
    .replace(PROTECTED_ABBREVIATIONS, (m) => m.replace(/\./g, ABBREV_TOKEN))
    // Single-letter name initials like "L. Alvarez" or "M. Gallagher"
    .replace(/(^|[\s(])([A-Z])\.(?=\s+[A-Z][a-z])/g, `$1$2${ABBREV_TOKEN}`)
    // Decimal readings like 14.3, 0.52%, 172.0
    .replace(/(\d)\.(\d)/g, `$1${DECIMAL_TOKEN}$2`)
    // Ellipses: protect leading ellipses ("...Wait") or ellipses followed by lowercase
    .replace(/\.\.\.(?=\s*[a-z,;:—–-])/g, ELLIPSIS_TOKEN)
    .replace(/(^|\s)\.\.\.(?=[A-Za-z"'“(\[])/g, `$1${ELLIPSIS_TOKEN}`);

  const rawParts = masked
    .split(/(?<=[.!?]["'”’)\]]*)\s+(?=(?:["'“(\[]|\.{3})?[A-Z0-9])/g)
    .map((part) =>
      part
        .replace(new RegExp(ABBREV_TOKEN, 'g'), '.')
        .replace(new RegExp(DECIMAL_TOKEN, 'g'), '.')
        .replace(new RegExp(ELLIPSIS_TOKEN, 'g'), '...')
        .trim()
    )
    .filter(Boolean);

  return rawParts.length > 0 ? rawParts : [trimmed];
}

/**
 * Groups sentences into classic visual-novel boxes:
 * - Never more than 2 sentences per box
 * - Pairs 2 sentences only when their combined length stays within `maxPairChars` (~130)
 */
export function groupSentencesIntoBoxes(
  sentences: string[],
  maxPairChars: number = CLASSIC_DIALOGUE_PAIR_MAX_CHARS
): string[] {
  const boxes: string[] = [];
  let i = 0;
  while (i < sentences.length) {
    const first = sentences[i];
    if (i + 1 < sentences.length) {
      const second = sentences[i + 1];
      const combined = `${first} ${second}`;
      if (combined.length <= maxPairChars) {
        boxes.push(combined);
        i += 2;
        continue;
      }
    }
    boxes.push(first);
    i += 1;
  }
  return boxes;
}

/**
 * Splits a single DialogueLine into 1+ consecutive boxes obeying the classic
 * 1-2 sentence / ~130-char pair ceiling. Idempotent for already-compliant lines.
 */
export function normalizeDialogueLine(
  line: DialogueLine,
  maxPairChars: number = CLASSIC_DIALOGUE_PAIR_MAX_CHARS
): DialogueLine[] {
  if (line.style === 'timestamp' || !line.text) {
    return [line];
  }

  const trimmed = line.text.trim();
  const isThoughtWrapped = line.style === 'thought' && hasBalancedOuterParens(trimmed);
  const innerText = isThoughtWrapped ? trimmed.slice(1, -1).trim() : trimmed;
  const sentences = splitIntoSentences(innerText);

  if (sentences.length <= 1) {
    return [line];
  }

  const pairBudget = isThoughtWrapped ? Math.max(40, maxPairChars - 2) : maxPairChars;
  const boxes = groupSentencesIntoBoxes(sentences, pairBudget);

  if (boxes.length <= 1) {
    return [line];
  }

  return boxes.map((box, idx) => {
    const formattedText = isThoughtWrapped ? `(${box})` : box;
    const isFirst = idx === 0;
    const isLast = idx === boxes.length - 1;

    const filteredHighlights =
      line.highlightTerms && line.highlightTerms.length > 0
        ? line.highlightTerms.filter((term) =>
            formattedText.toLowerCase().includes(term.toLowerCase())
          )
        : undefined;

    const chunk: DialogueLine = {
      id: `${line.id}__p${idx + 1}`,
      speakerId: line.speakerId,
      mood: line.mood,
      style: line.style,
      text: formattedText,
    };

    if (line.speakerNameOverride !== undefined) {
      chunk.speakerNameOverride = line.speakerNameOverride;
    }
    if (filteredHighlights && filteredHighlights.length > 0) {
      chunk.highlightTerms = filteredHighlights;
    }
    if (isFirst) {
      if (line.sfx !== undefined) chunk.sfx = line.sfx;
      if (line.shake !== undefined) chunk.shake = line.shake;
      if (line.flash !== undefined) chunk.flash = line.flash;
      if (line.shout !== undefined) chunk.shout = line.shout;
      if (line.cutInSpeaker !== undefined) chunk.cutInSpeaker = line.cutInSpeaker;
      if (line.triggersPenaltyImpact !== undefined) {
        chunk.triggersPenaltyImpact = line.triggersPenaltyImpact;
      }
      if (line.introducesCharacterId !== undefined) {
        chunk.introducesCharacterId = line.introducesCharacterId;
      }
    }
    if (isLast && line.grantsEvidenceId !== undefined) {
      chunk.grantsEvidenceId = line.grantsEvidenceId;
    }

    return chunk;
  });
}

export function normalizeDialogueQueue(
  lines: DialogueLine[],
  maxPairChars: number = CLASSIC_DIALOGUE_PAIR_MAX_CHARS
): DialogueLine[] {
  const out: DialogueLine[] = [];
  for (const line of lines) {
    out.push(...normalizeDialogueLine(line, maxPairChars));
  }
  return out;
}
