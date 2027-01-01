#!/usr/bin/env node
/**
 * Alex Chen: Ace Engineer — Automated Codebase Hygiene Audit
 *
 * Verifies non-functional codebase invariants without altering runtime behavior:
 *   1. Zero unused files under src/assets/
 *   2. Zero forbidden spoiler / UI-meta terms in src/data/ dialogue & exhibits
 *   3. Zero highlightTerms inside CROSS_EXAMINATIONS across Episodes 01-04
 *   4. Zero external runtime URLs (http/https) in src/ (excluding w3.org SVG namespaces)
 *   5. Exhibit thumbnail coverage and uniqueness across Episodes 01-04
 *   6. Cross-examination pacing & structural integrity across Episodes 01-04
 *   7. Zero narrative Case Record (non-timestamp narrator / callout) dialogue lines across src/data/
 *   8. Zero cross-case character/facility/sample leaks & required dismissal verdict wiring
 *   9. Unique bespoke investigation zone backdrops & zero CSS filter reuse hacks (Case 01, 03, 04, and all future cases)
 *  10. Local asset integrity & portable GitHub deployment (relative base, unignored assets, size bounds, zero root-absolute asset paths)
 *  11. Classic 1-2 sentence dialogue box pacing (<=2 sentences, <=130 chars for 2-sentence boxes) across episodes, testimonies, and tutorials
 *  12. Minimum scene examination points per investigation room (>= 3 calibrated hotspots per room across all episodes)
 *  13. Courtroom penalty stance integrity, zero dead wrongEvidenceFeedback blocks & penalty template pacing/spoiler safety
 *  14. Canonical terminology consistency across UI, registry, tutorials & case data (zero non-dramatic synonym drift)
 *  15. Culprit motivation diversity — ban repetitive QX / executive / division bonus motives in Case 02+ and all future cases
 *  16. Forensic lab & MSDS cross-reference integrity — valid MSDS links, zero-deadlock lab backing, zero 3D-vs-Workbench hardware overlap, and active instrument tutorials (Cases 01–04 & future Case 05+)
 *  17. Natural courtroom follow-up prompting — Chair Morales & Maya lead-in lines before follow-up prompts must not name specific lab equipment, tests, blueprints, or UI containers
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const ASSETS_DIR = path.join(SRC_DIR, 'assets');
const DATA_DIR = path.join(SRC_DIR, 'data');

const EPISODE_FILES = [
  {
    label: 'Case 01',
    file: 'caseData.ts',
    ceExport: 'CROSS_EXAMINATIONS',
    evExports: ['EVIDENCE_ITEMS'],
    zonesExport: 'INVESTIGATION_ZONES',
    enforceUniqueZoneBackdrops: true,
  },
  {
    label: 'Case 02',
    file: 'case02Data.ts',
    ceExport: 'CASE_02_CROSS_EXAMINATIONS',
    evExports: ['CASE_02_EVIDENCE_ITEMS'],
    zonesExport: 'CASE_02_ZONES',
    // Legacy Episode 02 intentionally reuses day/night time-of-day variants and shared lab backdrops
    enforceUniqueZoneBackdrops: false,
  },
  {
    label: 'Case 03',
    file: 'case03Data.ts',
    ceExport: 'CASE_03_CROSS_EXAMINATIONS',
    evExports: ['CASE_03_EVIDENCE_ITEMS'],
    zonesExport: 'CASE_03_ZONES',
    enforceUniqueZoneBackdrops: true,
  },
  {
    label: 'Case 04',
    file: 'case04Data.ts',
    ceExport: 'CASE_04_CROSS_EXAMINATIONS',
    evExports: ['CASE_04_EVIDENCE_ITEMS'],
    zonesExport: 'CASE_04_ZONES',
    enforceUniqueZoneBackdrops: true,
  },
];

const errors = [];
const summary = [];

function walkFiles(dir, predicate = () => true) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, predicate));
    } else if (predicate(full)) {
      results.push(full);
    }
  }
  return results;
}

function rel(filePath) {
  return path.relative(ROOT, filePath).replace(/\\/g, '/');
}

function stripComments(source) {
  let out = '';
  let i = 0;
  let inStr = null;
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];
    if (inStr) {
      out += ch;
      if (ch === '\\' && i + 1 < source.length) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === inStr) inStr = null;
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      inStr = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < source.length && source[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] === '\n') out += '\n';
        i += 1;
      }
      i += 2;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

/**
 * Extracts the balanced bracket slice `[...]` for `export const <name> ... = [...]`.
 */
function extractExportedArray(source, exportName) {
  const anchorRe = new RegExp(`(?:export\\s+)?const\\s+${exportName}\\b[^=]*=\\s*\\[`);
  const match = anchorRe.exec(source);
  if (!match) return null;
  const startBracket = match.index + match[0].length - 1;
  let depth = 0;
  let inStr = null;
  for (let i = startBracket; i < source.length; i += 1) {
    const ch = source[i];
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '[') depth += 1;
    else if (ch === ']') {
      depth -= 1;
      if (depth === 0) {
        return source.slice(startBracket, i + 1);
      }
    }
  }
  return null;
}

/**
 * Splits top-level `{ ... }` object literals inside a `[ ... ]` array string.
 */
function splitTopLevelObjects(arraySlice) {
  const items = [];
  let depth = 0;
  let objStart = -1;
  let inStr = null;
  for (let i = 1; i < arraySlice.length - 1; i += 1) {
    const ch = arraySlice[i];
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '{') {
      if (depth === 0) objStart = i;
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0 && objStart >= 0) {
        items.push(arraySlice.slice(objStart, i + 1));
        objStart = -1;
      }
    }
  }
  return items;
}

function extractNestedArray(objectSlice, propName) {
  const re = new RegExp(`\\b${propName}\\s*:\\s*\\[`);
  const match = re.exec(objectSlice);
  if (!match) return null;
  const startBracket = match.index + match[0].length - 1;
  let depth = 0;
  let inStr = null;
  for (let i = startBracket; i < objectSlice.length; i += 1) {
    const ch = objectSlice[i];
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '[') depth += 1;
    else if (ch === ']') {
      depth -= 1;
      if (depth === 0) {
        return objectSlice.slice(startBracket, i + 1);
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// 1. Unused static assets check
// ---------------------------------------------------------------------------
const sourceFiles = walkFiles(SRC_DIR, (f) => /\.(ts|tsx|css|html)$/.test(f));
const allSourceText = sourceFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const assetFiles = walkFiles(ASSETS_DIR);
let unusedAssets = 0;

for (const assetPath of assetFiles) {
  const baseName = path.basename(assetPath);
  if (!allSourceText.includes(baseName)) {
    unusedAssets += 1;
    errors.push(`[unused-asset] ${rel(assetPath)} is not referenced anywhere in src/`);
  }
}
summary.push(`Assets checked: ${assetFiles.length} (${unusedAssets} unused)`);

// ---------------------------------------------------------------------------
// 2. Forbidden spoiler & UI-meta terms in src/data/
// ---------------------------------------------------------------------------
const FORBIDDEN_DATA_TERMS = [
  { name: 'surprise witness', re: /surprise witness/i },
  { name: 'stand-out witness', re: /stand-out witness/i },
  { name: 'Statement added', re: /Statement added/i },
  { name: 'Motive showdown', re: /Motive showdown/i },
  { name: '3D Inspector', re: /3D Inspector/i },
  { name: 'Bench Assays tab', re: /Bench Assays tab/i },
  { name: 'FTIR tool', re: /FTIR tool/i },
  { name: 'GC-MS tab', re: /GC-MS tab/i },
  { name: 'preliminary', re: /\bpreliminary\b/i, skipFile: 'caseRegistry.ts' },
  {
    name: 'pacing spoiler (final session/hearing/testimony/stand/etc.)',
    re: /\bfinal\s+(session|hearing|testimony|cross-examination|stand|statement|round|account|witness|confrontation|phase|trial)\b/i,
  },
  {
    name: 'pacing spoiler (last/closing session/hearing/testimony/etc.)',
    re: /\b(last|closing)\s+(session|hearing|testimony|cross-examination|stand|round)\b/i,
  },
];

const dataFiles = walkFiles(DATA_DIR, (f) => f.endsWith('.ts'));
let forbiddenHits = 0;

for (const filePath of dataFiles) {
  const fileName = path.basename(filePath);
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const lines = cleaned.split('\n');
  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    for (const rule of FORBIDDEN_DATA_TERMS) {
      if (rule.skipFile && fileName === rule.skipFile) continue;
      if (rule.re.test(line)) {
        forbiddenHits += 1;
        errors.push(`[forbidden-term] ${rel(filePath)}:${idx + 1} contains "${rule.name}"`);
      }
    }
  }
}
summary.push(`Data terminology scan: ${dataFiles.length} files (${forbiddenHits} forbidden hits)`);

// ---------------------------------------------------------------------------
// 3. Zero highlightTerms inside CROSS_EXAMINATIONS
// ---------------------------------------------------------------------------
let ceHighlightHits = 0;
for (const ep of EPISODE_FILES) {
  const filePath = path.join(DATA_DIR, ep.file);
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const ceSlice = extractExportedArray(cleaned, ep.ceExport);
  if (!ceSlice) {
    errors.push(`[ce-parse] Could not locate ${ep.ceExport} in ${ep.file}`);
    continue;
  }
  if (/\bhighlightTerms\s*:/.test(ceSlice)) {
    ceHighlightHits += 1;
    errors.push(`[ce-highlight] ${ep.label} (${ep.file}) contains highlightTerms inside ${ep.ceExport}`);
  }
}
summary.push(`Cross-examination spoiler highlights: ${ceHighlightHits}`);

// ---------------------------------------------------------------------------
// 4. Zero external runtime URLs (http/https) in src/ and index.html
// ---------------------------------------------------------------------------
let externalUrlHits = 0;
const indexHtmlPath = path.join(ROOT, 'index.html');
const urlScanFiles = fs.existsSync(indexHtmlPath) ? [...sourceFiles, indexHtmlPath] : sourceFiles;
for (const filePath of urlScanFiles) {
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const lines = cleaned.split('\n');
  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    const matches = line.match(/https?:\/\/[^\s'"`<>)]+/g);
    if (!matches) continue;
    for (const url of matches) {
      if (/^https?:\/\/www\.w3\.org\//.test(url)) continue;
      externalUrlHits += 1;
      errors.push(`[external-url] ${rel(filePath)}:${idx + 1} references "${url}"`);
    }
  }
}
summary.push(`External runtime URLs in src/ & index.html: ${externalUrlHits}`);

// ---------------------------------------------------------------------------
// 5. Exhibit thumbnail coverage & uniqueness across Episodes 01-04
// ---------------------------------------------------------------------------
const seenThumbnails = new Map();
let totalExhibits = 0;

for (const ep of EPISODE_FILES) {
  const filePath = path.join(DATA_DIR, ep.file);
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  for (const evExport of ep.evExports) {
    const evSlice = extractExportedArray(cleaned, evExport);
    if (!evSlice) {
      errors.push(`[exhibit-parse] Could not locate ${evExport} in ${ep.file}`);
      continue;
    }
    const items = splitTopLevelObjects(evSlice);
    for (const item of items) {
      totalExhibits += 1;
      const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(item);
      const id = idMatch ? idMatch[1] : '(unknown)';
      const thumbMatch = /\bthumbnailUrl\s*:\s*([^,\n}]+)/.exec(item);
      if (!thumbMatch) {
        errors.push(`[missing-thumbnail] ${ep.label} exhibit "${id}" is missing thumbnailUrl`);
        continue;
      }
      const thumbExpr = thumbMatch[1].trim();
      if (seenThumbnails.has(thumbExpr)) {
        errors.push(
          `[duplicate-thumbnail] ${ep.label} exhibit "${id}" reuses ${thumbExpr} already used by ${seenThumbnails.get(thumbExpr)}`
        );
      } else {
        seenThumbnails.set(thumbExpr, `${ep.label}:${id}`);
      }
    }
  }
}
summary.push(`Exhibits verified: ${totalExhibits} (${seenThumbnails.size} unique thumbnails)`);

// ---------------------------------------------------------------------------
// 6. Cross-Examination pacing & structural integrity across Episodes 01-04
// ---------------------------------------------------------------------------
let totalCes = 0;
let totalPressToAdd = 0;

for (const ep of EPISODE_FILES) {
  const filePath = path.join(DATA_DIR, ep.file);
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const ceSlice = extractExportedArray(cleaned, ep.ceExport);
  if (!ceSlice) continue;

  const hearings = splitTopLevelObjects(ceSlice);
  let epTotal = 0;
  let epPressToAdd = 0;
  const epStatementIds = new Set();

  for (let hIdx = 0; hIdx < hearings.length; hIdx += 1) {
    const hObj = hearings[hIdx];
    const hIdMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(hObj);
    const hId = hIdMatch ? hIdMatch[1] : `ce-${hIdx + 1}`;
    const isPressAll = /\brequiresPressAllToAdvance\s*:\s*true\b/.test(hObj);
    const statementsSlice = extractNestedArray(hObj, 'statements');
    if (!statementsSlice) {
      errors.push(`[ce-structure] ${ep.label} ${hId} has no statements array`);
      continue;
    }

    const statements = splitTopLevelObjects(statementsSlice);
    const parsedStatements = statements.map((st) => {
      const idM = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(st);
      const unlocksM = /\bunlocksStatementId\s*:\s*['"]([^'"]+)['"]/.exec(st);
      const unlockedByM = /\bunlockedByPressStatementId\s*:\s*['"]([^'"]+)['"]/.exec(st);
      const hasUpdatedShout = /shout\s*:\s*['"]TESTIMONY_UPDATED['"]/.test(st);
      return {
        id: idM ? idM[1] : null,
        unlocksStatementId: unlocksM ? unlocksM[1] : null,
        unlockedByPressStatementId: unlockedByM ? unlockedByM[1] : null,
        hasUpdatedShout,
      };
    });

    for (const st of parsedStatements) {
      if (!st.id) {
        errors.push(`[ce-structure] ${ep.label} ${hId} has a statement without an id`);
        continue;
      }
      if (epStatementIds.has(st.id)) {
        errors.push(`[duplicate-statement-id] ${ep.label} duplicates statement id "${st.id}"`);
      }
      epStatementIds.add(st.id);
    }

    const idSet = new Set(parsedStatements.map((s) => s.id).filter(Boolean));
    const hiddenStatements = parsedStatements.filter((s) => Boolean(s.unlockedByPressStatementId));
    const visibleStatements = parsedStatements.filter((s) => !s.unlockedByPressStatementId);
    const unlockTriggers = parsedStatements.filter((s) => Boolean(s.unlocksStatementId));
    const hasPressToAdd = hiddenStatements.length > 0 || unlockTriggers.length > 0;

    if (!isPressAll) {
      epTotal += 1;
      totalCes += 1;
      if (hasPressToAdd) {
        epPressToAdd += 1;
        totalPressToAdd += 1;
      }
    }

    // Rule: CE 1 of each episode must be Direct (no Press-to-Add)
    if (hIdx === 0 && hasPressToAdd) {
      errors.push(`[ce-pacing] ${ep.label} opening CE (${hId}) should be Direct, not Press-to-Add`);
    }

    // Rule: Press-to-Add CEs must show >= 3 upfront visible statements
    if (hasPressToAdd && visibleStatements.length < 3) {
      errors.push(
        `[ce-pacing] ${ep.label} ${hId} has only ${visibleStatements.length} upfront visible statements (minimum 3)`
      );
    }

    // Rule: Bidirectional pairing between unlocksStatementId and unlockedByPressStatementId
    for (const st of unlockTriggers) {
      if (!idSet.has(st.unlocksStatementId)) {
        errors.push(
          `[ce-pairing] ${ep.label} ${hId} statement "${st.id}" unlocks missing "${st.unlocksStatementId}"`
        );
      } else {
        const target = parsedStatements.find((s) => s.id === st.unlocksStatementId);
        if (target && target.unlockedByPressStatementId !== st.id) {
          errors.push(
            `[ce-pairing] ${ep.label} ${hId} statement "${target.id}" unlockedByPressStatementId does not match "${st.id}"`
          );
        }
      }
    }
    for (const st of hiddenStatements) {
      if (!idSet.has(st.unlockedByPressStatementId)) {
        errors.push(
          `[ce-pairing] ${ep.label} ${hId} hidden statement "${st.id}" references missing trigger "${st.unlockedByPressStatementId}"`
        );
      } else {
        const trigger = parsedStatements.find((s) => s.id === st.unlockedByPressStatementId);
        if (trigger && trigger.unlocksStatementId !== st.id) {
          errors.push(
            `[ce-pairing] ${ep.label} ${hId} trigger "${trigger.id}" does not unlock "${st.id}"`
          );
        }
      }
    }

    // Rule: Zero orphan TESTIMONY_UPDATED shouts on Direct CEs
    if (!hasPressToAdd) {
      for (const st of parsedStatements) {
        if (st.hasUpdatedShout) {
          errors.push(
            `[ce-orphan-shout] ${ep.label} direct CE ${hId} statement "${st.id}" still has TESTIMONY_UPDATED shout`
          );
        }
      }
    }
  }

  const ratio = epTotal > 0 ? epPressToAdd / epTotal : 0;
  if (ratio < 0.4 || ratio > 0.5) {
    errors.push(
      `[ce-pacing] ${ep.label} Press-to-Add ratio is ${(ratio * 100).toFixed(1)}% (${epPressToAdd}/${epTotal}); expected 40%-50%`
    );
  }
}
summary.push(
  `Cross-Examinations verified: ${totalCes} standard CEs (${totalPressToAdd} Press-to-Add, ${(
    (totalPressToAdd / Math.max(1, totalCes)) *
    100
  ).toFixed(1)}%)`
);

// ---------------------------------------------------------------------------
// 7. Zero narrative Case Record (non-timestamp narrator / callout) lines
// ---------------------------------------------------------------------------
let narrativeCaseRecordHits = 0;
let validTimestampCount = 0;

for (const filePath of dataFiles) {
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const lines = cleaned.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    // Check every narrator dialogue entry: only green date/time/location timestamps are allowed.
    if (/\bspeakerId\s*:\s*['"]narrator['"]/.test(line)) {
      let blockStart = i;
      while (blockStart > Math.max(0, i - 6) && !lines[blockStart].includes('{')) {
        blockStart -= 1;
      }
      let blockEnd = i;
      while (blockEnd < Math.min(lines.length - 1, i + 8) && !lines[blockEnd].includes('}')) {
        blockEnd += 1;
      }
      const blockText = lines.slice(blockStart, blockEnd + 1).join(' ');
      if (/\bstyle\s*:\s*['"]timestamp['"]/.test(blockText)) {
        validTimestampCount += 1;
      } else {
        narrativeCaseRecordHits += 1;
        errors.push(
          `[narrative-case-record] ${rel(filePath)}:${i + 1} uses speakerId: 'narrator' without style: 'timestamp' (narrative Case Record lines are forbidden)`
        );
      }
    }

    // Disallow style: 'callout' narration boxes anywhere in campaign data.
    if (/\bstyle\s*:\s*['"]callout['"]/.test(line)) {
      narrativeCaseRecordHits += 1;
      errors.push(
        `[narrative-case-record] ${rel(filePath)}:${i + 1} uses style: 'callout' (narrative Case Record callouts are forbidden)`
      );
    }

    // Disallow spoofing a "Case Record" nameplate via speakerNameOverride.
    if (/\bspeakerNameOverride\s*:\s*['"]Case Record['"]/i.test(line)) {
      narrativeCaseRecordHits += 1;
      errors.push(
        `[narrative-case-record] ${rel(filePath)}:${i + 1} overrides speaker nameplate to "Case Record"`
      );
    }
  }
}
summary.push(
  `Narrative Case Record lines: ${narrativeCaseRecordHits} (${validTimestampCount} green timestamps preserved)`
);

// ---------------------------------------------------------------------------
// 8. Cross-case name/facility/sample leakage & dismissal verdict isolation
// ---------------------------------------------------------------------------
let crossCaseLeakHits = 0;

// 8a. Ensure App.tsx never imports Case 01's legacy dismissal helper directly
const appSource = stripComments(fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8'));
if (/\bgetDismissalVerdictDialogue\b/.test(appSource)) {
  crossCaseLeakHits += 1;
  errors.push('[dismissal-leak] src/App.tsx still references legacy getDismissalVerdictDialogue instead of caseDef.getDismissalVerdict');
}

// 8b. Ensure every registered episode wires getDismissalVerdict in caseRegistry.ts
const registrySource = stripComments(fs.readFileSync(path.join(DATA_DIR, 'caseRegistry.ts'), 'utf8'));
const dismissalWirings = (registrySource.match(/\bgetDismissalVerdict\s*:/g) || []).length;
// 1 interface declaration + N episode definitions
if (dismissalWirings < EPISODE_FILES.length + 1) {
  crossCaseLeakHits += 1;
  errors.push(
    `[dismissal-missing] src/data/caseRegistry.ts has ${dismissalWirings - 1} getDismissalVerdict wirings; expected ${EPISODE_FILES.length}`
  );
}

// 8c. Shared UI & tutorial files must never hardcode episode-specific names, facilities, or sample codes
const SHARED_NEUTRAL_FILES = [
  path.join(DATA_DIR, 'spotlightTours.ts'),
  path.join(SRC_DIR, 'components', 'GameOverView.tsx'),
  path.join(SRC_DIR, 'components', 'CourtroomHearingView.tsx'),
  path.join(SRC_DIR, 'hooks', 'useCourtroomHandlers.ts'),
];

const EPISODE_SIGNATURES = [
  {
    ownerFile: 'caseData.ts',
    label: 'Case 01',
    patterns: [
      /\bElena\s+Rostova\b/i,
      /\bHalcyon\b/i,
      /\bMarcus\s+Vance\b/i,
      /\bSample\s*#204-B\b/i,
      /\bReactor\s+R-204\b/i,
    ],
  },
  {
    ownerFile: 'case02Data.ts',
    label: 'Case 02',
    patterns: [
      /\bMeridian\s+Petrochem\b/i,
      /\bVictor\s+Hale\b/i,
      /\bDerrick\s+Shaw\b/i,
      /\bNadia\s+Kov[aá]cs\b/i,
      /\b#E410-S\b/i,
    ],
  },
  {
    ownerFile: 'case03Data.ts',
    label: 'Case 03',
    patterns: [
      /\bCaledon\s+Gas\b/i,
      /\bGrant\s+Mercer\b/i,
      /\bTessa\s+Lindholm\b/i,
      /\bDevon\s+Brooks\b/i,
      /\bPriya\s+Nair\b/i,
    ],
  },
  {
    ownerFile: 'case04Data.ts',
    label: 'Case 04',
    patterns: [
      /\bApex\s+Elastomers\b/i,
      /\bLeo\s+Alvarez\b/i,
      /\bHana\s+Takahashi\b/i,
      /\bSoren\s+Lindqvist\b/i,
      /\bNora\s+Castellanos\b/i,
      /\bMartin\s+Gallagher\b/i,
    ],
  },
];

for (const sharedPath of SHARED_NEUTRAL_FILES) {
  if (!fs.existsSync(sharedPath)) continue;
  const cleaned = stripComments(fs.readFileSync(sharedPath, 'utf8'));
  for (const sig of EPISODE_SIGNATURES) {
    for (const pat of sig.patterns) {
      const m = cleaned.match(pat);
      if (m) {
        crossCaseLeakHits += 1;
        errors.push(`[cross-case-shared-leak] ${rel(sharedPath)} references ${sig.label} term "${m[0]}"`);
      }
    }
  }
}

// 8d. Episode data files must not leak another episode's character or facility names
for (const ep of EPISODE_FILES) {
  const filePath = path.join(DATA_DIR, ep.file);
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  for (const sig of EPISODE_SIGNATURES) {
    if (sig.ownerFile === ep.file) continue;
    for (const pat of sig.patterns) {
      const m = cleaned.match(pat);
      if (m) {
        crossCaseLeakHits += 1;
        errors.push(`[cross-case-episode-leak] ${rel(filePath)} (${ep.label}) references ${sig.label} term "${m[0]}"`);
      }
    }
  }
}

summary.push(`Cross-case name/dismissal leaks: ${crossCaseLeakHits}`);

// ---------------------------------------------------------------------------
// 9. Unique bespoke investigation zone backdrops & zero CSS filter reuse hacks
//    (Enforced for Case 01, Case 03, Case 04, and all future Episode 05+)
// ---------------------------------------------------------------------------
const seenEnforcedZoneBackdrops = new Map();
let totalEnforcedZones = 0;
let zoneBackdropViolations = 0;

for (const ep of EPISODE_FILES) {
  if (ep.enforceUniqueZoneBackdrops === false) continue;
  const filePath = path.join(DATA_DIR, ep.file);
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const zonesSlice = extractExportedArray(cleaned, ep.zonesExport);
  if (!zonesSlice) {
    zoneBackdropViolations += 1;
    errors.push(`[zone-parse] Could not locate ${ep.zonesExport} in ${ep.file}`);
    continue;
  }

  const zones = splitTopLevelObjects(zonesSlice);
  const epBackdrops = new Map();

  for (const zoneObj of zones) {
    totalEnforcedZones += 1;
    const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(zoneObj);
    const zoneId = idMatch ? idMatch[1] : '(unknown-zone)';
    const backdropMatch = /\bbackdropImage\s*:\s*([^,\n}]+)/.exec(zoneObj);

    if (!backdropMatch) {
      zoneBackdropViolations += 1;
      errors.push(`[missing-zone-backdrop] ${ep.label} zone "${zoneId}" is missing backdropImage`);
      continue;
    }

    const backdropExpr = backdropMatch[1].trim();
    if (epBackdrops.has(backdropExpr)) {
      zoneBackdropViolations += 1;
      errors.push(
        `[duplicate-zone-backdrop] ${ep.label} zone "${zoneId}" reuses ${backdropExpr} already used by zone "${epBackdrops.get(backdropExpr)}"`
      );
    } else {
      epBackdrops.set(backdropExpr, zoneId);
    }

    if (seenEnforcedZoneBackdrops.has(backdropExpr)) {
      zoneBackdropViolations += 1;
      errors.push(
        `[cross-episode-zone-backdrop] ${ep.label} zone "${zoneId}" borrows ${backdropExpr} already owned by ${seenEnforcedZoneBackdrops.get(backdropExpr)}`
      );
    } else {
      seenEnforcedZoneBackdrops.set(backdropExpr, `${ep.label}:${zoneId}`);
    }

    if (/\bbackdropFilterClass\s*:/.test(zoneObj)) {
      zoneBackdropViolations += 1;
      errors.push(
        `[zone-backdrop-filter-hack] ${ep.label} zone "${zoneId}" uses backdropFilterClass instead of bespoke zone lighting art`
      );
    }
  }
}
summary.push(
  `Enforced zone backdrops verified: ${totalEnforcedZones} (${seenEnforcedZoneBackdrops.size} unique, ${zoneBackdropViolations} violations)`
);

// ---------------------------------------------------------------------------
// 10. Local asset integrity & portable GitHub deployment checks
// ---------------------------------------------------------------------------
let deployPortabilityViolations = 0;
const MAX_SINGLE_ASSET_BYTES = 10 * 1024 * 1024; // 10 MB ceiling (well below GitHub's 100 MB limit)

// 10a. Verify vite.config.ts uses portable relative base: './'
const viteConfigPath = path.join(ROOT, 'vite.config.ts');
if (!fs.existsSync(viteConfigPath)) {
  deployPortabilityViolations += 1;
  errors.push('[deploy-base] vite.config.ts not found');
} else {
  const viteConfigCleaned = stripComments(fs.readFileSync(viteConfigPath, 'utf8'));
  if (!/\bbase\s*:\s*['"]\.\/['"]/.test(viteConfigCleaned)) {
    deployPortabilityViolations += 1;
    errors.push(
      '[deploy-base] vite.config.ts must declare base: \'./\' so built asset paths stay portable on GitHub Pages subpaths and root domains'
    );
  }
}

// 10b. Verify .gitignore does not exclude local media assets
const gitignorePath = path.join(ROOT, '.gitignore');
if (fs.existsSync(gitignorePath)) {
  const ignoreLines = fs
    .readFileSync(gitignorePath, 'utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#') && !l.startsWith('!'));
  const dangerousIgnoreRe = /^(?:\/?src\/assets\/?|\/?assets\/?|\*\.jpe?g|\*\.png|\*\.webp|\*\.wav|\*\.mp3|\*\.ogg)$/i;
  for (const rule of ignoreLines) {
    if (dangerousIgnoreRe.test(rule)) {
      deployPortabilityViolations += 1;
      errors.push(`[gitignore-assets] .gitignore rule "${rule}" would prevent local assets from being pushed to GitHub`);
    }
  }
}

// 10c. Verify all local assets under src/assets/ are non-empty and within safe GitHub push size
let totalAssetBytes = 0;
for (const assetPath of assetFiles) {
  const stat = fs.statSync(assetPath);
  totalAssetBytes += stat.size;
  if (stat.size === 0) {
    deployPortabilityViolations += 1;
    errors.push(`[empty-asset] ${rel(assetPath)} is 0 bytes`);
  } else if (stat.size > MAX_SINGLE_ASSET_BYTES) {
    deployPortabilityViolations += 1;
    errors.push(
      `[oversized-asset] ${rel(assetPath)} is ${(stat.size / (1024 * 1024)).toFixed(2)} MB (limit: 10 MB per asset)`
    );
  }
}

// 10d. Verify zero hardcoded root-absolute /src/assets/ or /assets/ string paths in src/ or index.html
const ROOT_ABS_ASSET_RE = /['"`]\/(?:src\/)?assets\/[^'"`]+['"`]/g;
for (const filePath of urlScanFiles) {
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const lines = cleaned.split('\n');
  for (let idx = 0; idx < lines.length; idx += 1) {
    const matches = lines[idx].match(ROOT_ABS_ASSET_RE);
    if (!matches) continue;
    for (const hit of matches) {
      deployPortabilityViolations += 1;
      errors.push(
        `[hardcoded-root-asset-path] ${rel(filePath)}:${idx + 1} uses hardcoded root-absolute path ${hit}; use a static ES import instead`
      );
    }
  }
}

summary.push(
  `GitHub & deployment asset portability: ${(totalAssetBytes / (1024 * 1024)).toFixed(1)} MB across ${assetFiles.length} local files (${deployPortabilityViolations} violations)`
);

// ---------------------------------------------------------------------------
// 11. Classic 1-2 sentence dialogue box pacing across episodes, testimonies & tutorials
// ---------------------------------------------------------------------------
const CLASSIC_PAIR_MAX_CHARS = 130;
const TESTIMONY_SINGLE_MAX_CHARS = 135;
const ABBREV_TOKEN = '\uE000';
const DECIMAL_TOKEN = '\uE001';
const ELLIPSIS_TOKEN = '\uE002';
const PROTECTED_ABBREVS =
  /\b(Dr|Mr|Ms|Mrs|Prof|Sgt|Lt|Capt|St|Jr|Sr|vs|No|Inc|Ltd|Corp|Dept|Fig|Eq|Ref|Spec|Approx|min|max)\./gi;

function hasBalancedOuterParens(text) {
  if (!text.startsWith('(') || !text.endsWith(')')) return false;
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '(') depth += 1;
    else if (text[i] === ')') {
      depth -= 1;
      if (depth === 0 && i < text.length - 1) return false;
    }
  }
  return depth === 0;
}

function splitPacingSentences(rawText) {
  const trimmed = rawText.trim();
  if (!trimmed) return [];
  const masked = trimmed
    .replace(/\b(?:P\.E|Ph\.D|U\.S|B\.S|M\.S|e\.g|i\.e|a\.m|p\.m|G\.M)\./gi, (m) =>
      m.replace(/\./g, ABBREV_TOKEN)
    )
    .replace(PROTECTED_ABBREVS, (m) => m.replace(/\./g, ABBREV_TOKEN))
    .replace(/(^|[\s(])([A-Z])\.(?=\s+[A-Z][a-z])/g, `$1$2${ABBREV_TOKEN}`)
    .replace(/(\d)\.(\d)/g, `$1${DECIMAL_TOKEN}$2`)
    .replace(/\.\.\.(?=\s*[a-z,;:—–-])/g, ELLIPSIS_TOKEN)
    .replace(/(^|\s)\.\.\.(?=[A-Za-z"'“(\[])/g, `$1${ELLIPSIS_TOKEN}`);

  const parts = masked
    .split(/(?<=[.!?]["'”’)\]]*)\s+(?=(?:["'“(\[]|\.{3})?[A-Z0-9])/g)
    .map((p) =>
      p
        .replace(new RegExp(ABBREV_TOKEN, 'g'), '.')
        .replace(new RegExp(DECIMAL_TOKEN, 'g'), '.')
        .replace(new RegExp(ELLIPSIS_TOKEN, 'g'), '...')
        .trim()
    )
    .filter(Boolean);
  return parts.length > 0 ? parts : [trimmed];
}

function findArrayDialogueObjects(src) {
  const results = [];
  const stack = [];
  let inStr = null;
  let inLineComment = false;
  let inBlockComment = false;
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    const next = src[i + 1];
    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (inStr) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '/' && next === '/') {
      inLineComment = true;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === '{' || ch === '[') {
      stack.push({ type: ch, start: i, hasChildObj: false });
    } else if (ch === '}' || ch === ']') {
      const top = stack.pop();
      if (top && top.type === '{') {
        if (stack.length > 0 && stack[stack.length - 1].type === '{') {
          stack[stack.length - 1].hasChildObj = true;
        }
        const parentType = stack.length > 0 ? stack[stack.length - 1].type : null;
        if (parentType === '[' && !top.hasChildObj) {
          const slice = src.slice(top.start, i + 1);
          if (
            /\bid\s*:/.test(slice) &&
            /\bspeakerId\s*:/.test(slice) &&
            /\btext\s*:/.test(slice) &&
            !/\bpressDialogue\s*:/.test(slice)
          ) {
            results.push(slice);
          }
        }
      }
    }
  }
  return results;
}

function unquoteJsLiteral(raw) {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith('`') && trimmed.endsWith('`') && !trimmed.includes('${'))
  ) {
    try {
      return Function(`return (${trimmed});`)();
    } catch {
      return null;
    }
  }
  return null;
}

let pacingBoxesChecked = 0;
let pacingViolations = 0;

for (const ep of EPISODE_FILES) {
  const filePath = path.join(DATA_DIR, ep.file);
  const rawSource = fs.readFileSync(filePath, 'utf8');

  // 11a. Static DialogueLine objects across episode data
  const dlgObjs = findArrayDialogueObjects(rawSource);
  for (const obj of dlgObjs) {
    if (/\bstyle\s*:\s*['"]timestamp['"]/.test(obj)) continue;
    const textMatch = /\btext\s*:\s*('(?:\\.|[^'])*'|"(?:\\.|[^"])*"|`(?:\\.|[^`$])*`)/.exec(obj);
    if (!textMatch) continue;
    const textVal = unquoteJsLiteral(textMatch[1]);
    if (!textVal) continue;
    pacingBoxesChecked += 1;

    const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(obj);
    const idLabel = idMatch ? idMatch[1] : '(unknown)';
    const trimmed = textVal.trim();
    const isThought = /\bstyle\s*:\s*['"]thought['"]/.test(obj) && hasBalancedOuterParens(trimmed);
    const inner = isThought ? trimmed.slice(1, -1).trim() : trimmed;
    const sents = splitPacingSentences(inner);

    if (sents.length > 2) {
      pacingViolations += 1;
      errors.push(
        `[dialogue-pacing] ${ep.label} line "${idLabel}" has ${sents.length} sentences (max 2 per box)`
      );
    } else if (sents.length === 2 && trimmed.length > CLASSIC_PAIR_MAX_CHARS) {
      pacingViolations += 1;
      errors.push(
        `[dialogue-pacing] ${ep.label} line "${idLabel}" pairs 2 long sentences (${trimmed.length} chars > ${CLASSIC_PAIR_MAX_CHARS}; split into 2 boxes)`
      );
    }
  }

  // 11b. TestimonyStatement boxes in CROSS_EXAMINATIONS
  const cleaned = stripComments(rawSource);
  const ceSlice = extractExportedArray(cleaned, ep.ceExport);
  if (ceSlice) {
    const ces = splitTopLevelObjects(ceSlice);
    for (const ce of ces) {
      const stSlice = extractNestedArray(ce, 'statements');
      if (!stSlice) continue;
      for (const st of splitTopLevelObjects(stSlice)) {
        const beforePress = st.split('pressDialogue')[0];
        const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(beforePress);
        const textMatch = /\btext\s*:\s*('(?:\\.|[^'])*'|"(?:\\.|[^"])*")/.exec(beforePress);
        if (!textMatch) continue;
        const textVal = unquoteJsLiteral(textMatch[1]);
        if (!textVal) continue;
        pacingBoxesChecked += 1;
        const idLabel = idMatch ? idMatch[1] : '(statement)';
        const sents = splitPacingSentences(textVal);
        if (sents.length > 2) {
          pacingViolations += 1;
          errors.push(
            `[testimony-pacing] ${ep.label} statement "${idLabel}" has ${sents.length} sentences (max 2)`
          );
        } else if (sents.length === 2 && textVal.length > CLASSIC_PAIR_MAX_CHARS) {
          pacingViolations += 1;
          errors.push(
            `[testimony-pacing] ${ep.label} statement "${idLabel}" pairs 2 long sentences (${textVal.length} chars > ${CLASSIC_PAIR_MAX_CHARS})`
          );
        } else if (textVal.length > TESTIMONY_SINGLE_MAX_CHARS) {
          pacingViolations += 1;
          errors.push(
            `[testimony-pacing] ${ep.label} statement "${idLabel}" is too long for a single testimony box (${textVal.length} chars > ${TESTIMONY_SINGLE_MAX_CHARS})`
          );
        }
      }
    }
  }
}

// 11c. Maya Spotlight Tutorial speechText cards
const spotlightPath = path.join(DATA_DIR, 'spotlightTours.ts');
if (fs.existsSync(spotlightPath)) {
  const spotlightSrc = stripComments(fs.readFileSync(spotlightPath, 'utf8'));
  const stepMatches = [
    ...spotlightSrc.matchAll(
      /\bid\s*:\s*['"]([^'"]+)['"][\s\S]{0,240}?\bspeechText\s*:\s*('(?:\\.|[^'])*'|"(?:\\.|[^"])*")/g
    ),
  ];
  for (const m of stepMatches) {
    const stepId = m[1];
    const speech = unquoteJsLiteral(m[2]);
    if (!speech) continue;
    pacingBoxesChecked += 1;
    const sents = splitPacingSentences(speech);
    if (sents.length > 2) {
      pacingViolations += 1;
      errors.push(
        `[spotlight-pacing] spotlightTours.ts step "${stepId}" has ${sents.length} sentences (max 2)`
      );
    } else if (sents.length === 2 && speech.length > CLASSIC_PAIR_MAX_CHARS) {
      pacingViolations += 1;
      errors.push(
        `[spotlight-pacing] spotlightTours.ts step "${stepId}" pairs 2 long sentences (${speech.length} chars > ${CLASSIC_PAIR_MAX_CHARS})`
      );
    }
  }
}

summary.push(
  `Dialogue box pacing verified: ${pacingBoxesChecked} boxes checked (${pacingViolations} violations)`
);

// ---------------------------------------------------------------------------
// 12. Minimum scene examination points per investigation room (>= 3 hotspots)
// ---------------------------------------------------------------------------
const MIN_HOTSPOTS_PER_ZONE = 3;
let totalZonesHotspotChecked = 0;
let totalHotspotsCounted = 0;
let sparseZoneViolations = 0;

for (const ep of EPISODE_FILES) {
  const filePath = path.join(DATA_DIR, ep.file);
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const zonesSlice = extractExportedArray(cleaned, ep.zonesExport);
  if (!zonesSlice) {
    sparseZoneViolations += 1;
    errors.push(`[zone-hotspots-parse] Could not locate ${ep.zonesExport} in ${ep.file}`);
    continue;
  }

  const zones = splitTopLevelObjects(zonesSlice);
  for (const zoneObj of zones) {
    totalZonesHotspotChecked += 1;
    const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(zoneObj);
    const zoneId = idMatch ? idMatch[1] : '(unknown-zone)';
    const hotspotsSlice = extractNestedArray(zoneObj, 'hotspots');
    const hotspotCount = hotspotsSlice ? splitTopLevelObjects(hotspotsSlice).length : 0;
    totalHotspotsCounted += hotspotCount;
    if (hotspotCount < MIN_HOTSPOTS_PER_ZONE) {
      sparseZoneViolations += 1;
      errors.push(
        `[sparse-zone-hotspots] ${ep.label} zone "${zoneId}" has only ${hotspotCount} examination point(s) (minimum ${MIN_HOTSPOTS_PER_ZONE} per room)`
      );
    }
  }
}

summary.push(
  `Zone examination points verified: ${totalHotspotsCounted} across ${totalZonesHotspotChecked} rooms (min ${MIN_HOTSPOTS_PER_ZONE}/room, ${sparseZoneViolations} violations)`
);

// ---------------------------------------------------------------------------
// 13. Courtroom penalty stance integrity, zero dead wrongEvidenceFeedback & template pacing
// ---------------------------------------------------------------------------
const VALID_PENALTY_STANCES = new Set(['rival', 'tense', 'solemn', 'ally']);
let penaltyStanceDeclarations = 0;
let penaltyTemplateStringsChecked = 0;
let penaltyHygieneViolations = 0;

for (const ep of EPISODE_FILES) {
  const filePath = path.join(DATA_DIR, ep.file);
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));

  if (/\bwrongEvidenceFeedback\s*:/.test(cleaned)) {
    penaltyHygieneViolations += 1;
    errors.push(
      `[dead-wrong-evidence] ${ep.label} (${ep.file}) defines unused wrongEvidenceFeedback; route penalties through penaltyStance instead`
    );
  }

  for (const m of cleaned.matchAll(/\bpenaltyStance\s*:\s*['"]([^'"]+)['"]/g)) {
    penaltyStanceDeclarations += 1;
    if (!VALID_PENALTY_STANCES.has(m[1])) {
      penaltyHygieneViolations += 1;
      errors.push(
        `[invalid-penalty-stance] ${ep.label} (${ep.file}) uses unsupported penaltyStance "${m[1]}"`
      );
    }
  }

  // Also guard against accidental duplicate dialogue line IDs inside cross-examinations
  const ceSlice = extractExportedArray(cleaned, ep.ceExport);
  if (ceSlice) {
    for (const ceObj of splitTopLevelObjects(ceSlice)) {
      const ceIdMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(ceObj);
      const ceId = ceIdMatch ? ceIdMatch[1] : '(unknown-ce)';
      const seenLineIds = new Set();
      for (const idMatch of ceObj.matchAll(/\bid\s*:\s*['"]([^'"]+)['"]\s*,\s*\n\s*speakerId\s*:/g)) {
        const lineId = idMatch[1];
        if (seenLineIds.has(lineId)) {
          penaltyHygieneViolations += 1;
          errors.push(
            `[duplicate-ce-dialogue-id] ${ep.label} CE "${ceId}" repeats dialogue line id "${lineId}"`
          );
        }
        seenLineIds.add(lineId);
      }
    }
  }
}

const wrongPresPath = path.join(SRC_DIR, 'utils', 'wrongPresentationDialogue.ts');
if (!fs.existsSync(wrongPresPath)) {
  penaltyHygieneViolations += 1;
  errors.push('[penalty-engine-missing] src/utils/wrongPresentationDialogue.ts not found');
} else {
  const wrongPresCleaned = stripComments(fs.readFileSync(wrongPresPath, 'utf8'));
  for (const stance of ['tense', 'solemn', 'ally']) {
    if (!new RegExp(`\\b${stance}\\s*:\\s*\\[`).test(wrongPresCleaned)) {
      penaltyHygieneViolations += 1;
      errors.push(
        `[missing-penalty-stance-pool] src/utils/wrongPresentationDialogue.ts is missing "${stance}" template pool`
      );
    }
  }
  const tplFieldRe =
    /\b(?:mayaCorrection|sterlingTaunt|sterlingReply)\s*:\s*('(?:\\.|[^'])*'|"(?:\\.|[^"])*")/g;
  for (const m of wrongPresCleaned.matchAll(tplFieldRe)) {
    const textVal = unquoteJsLiteral(m[1]);
    if (!textVal) continue;
    penaltyTemplateStringsChecked += 1;
    const sents = splitPacingSentences(textVal);
    if (sents.length > 2) {
      penaltyHygieneViolations += 1;
      errors.push(
        `[penalty-template-pacing] wrongPresentationDialogue.ts template has ${sents.length} sentences (max 2): "${textVal.slice(0, 60)}"`
      );
    } else if (sents.length === 2 && textVal.length > CLASSIC_PAIR_MAX_CHARS) {
      penaltyHygieneViolations += 1;
      errors.push(
        `[penalty-template-pacing] wrongPresentationDialogue.ts 2-sentence template exceeds ${CLASSIC_PAIR_MAX_CHARS} chars (${textVal.length}): "${textVal.slice(0, 60)}"`
      );
    }
    for (const rule of FORBIDDEN_DATA_TERMS) {
      if (rule.re.test(textVal)) {
        penaltyHygieneViolations += 1;
        errors.push(
          `[penalty-template-forbidden] wrongPresentationDialogue.ts template contains "${rule.name}"`
        );
      }
    }
  }
}

summary.push(
  `Courtroom penalty stances verified: ${penaltyStanceDeclarations} overrides, ${penaltyTemplateStringsChecked} template replies (${penaltyHygieneViolations} violations)`
);

// ---------------------------------------------------------------------------
// 14. Canonical terminology consistency across UI, registry, tutorials & case data
// ---------------------------------------------------------------------------
const CANONICAL_TERM_RULES = [
  {
    name: 'Episode (use "Case" in player-facing text)',
    re: /['"`][^'"`\n]*\b(?:Episode\s+\d+|More Episodes|previous episode)\b[^'"`\n]*['"`]|>\s*More Episodes Coming Soon\s*</i,
    scope: 'all',
  },
  {
    name: 'Disciplinary Hearing (use "CSB Safety Hearing")',
    re: /Disciplinary Hearing/i,
    scope: 'all',
  },
  {
    name: 'Hearing Chamber (use "Hearing Room" / "CSB Safety Hearing Room")',
    re: /Hearing Chamber/i,
    scope: 'all',
  },
  {
    name: 'INQUIRY RECESSED/DISMISSED or OPEN INQUIRY (use HEARING RECESSED / OPEN INVESTIGATION)',
    re: /\b(?:INQUIRY RECESSED|INQUIRY DISMISSED|OPEN INQUIRY)\b/,
    scope: 'all',
  },
  {
    name: 'MSDS Reference Library (use "MSDS Library")',
    re: /MSDS Reference Library/i,
    scope: 'all',
  },
  {
    name: 'Physical & Chemical Lab Workbench (use "Lab Workbench")',
    re: /Physical & Chemical Lab Workbench/i,
    scope: 'all',
  },
  {
    name: 'Open Bench Chemical Assays / Wet-Bench Assay UI prompt (use "Open Bench Assays" / "Bench Assay")',
    re: /\b(?:Open Bench Chemical Assays|Present Wet-Bench Assay|quantitative wet-bench assay)\b/i,
    scope: 'all',
  },
  {
    name: 'Non-courtroom Exhibit UI label (use "Evidence" outside formal courtroom submissions)',
    re: /\b(?:Show Exhibit|Inspect 3D Exhibit|No exhibits logged|No physical exhibits collected|Select an exhibit thumbnail|Select Matching Exhibit|Selected base exhibit|INSPECTING EXHIBIT|EXHIBIT UPDATED|3D Evidence Viewer)\b/,
    scope: 'ui',
  },
  {
    name: 'Unhyphenated "Cross Examination" (use "Cross-Examination")',
    re: /\bCross Examination\b/i,
    scope: 'all',
  },
];

const terminologyFiles = walkFiles(SRC_DIR, (f) => /\.(ts|tsx)$/.test(f));
let terminologyViolations = 0;

for (const filePath of terminologyFiles) {
  const relPath = rel(filePath);
  const isUiScope =
    relPath.startsWith('src/components/') ||
    relPath === 'src/App.tsx' ||
    relPath === 'src/data/spotlightTours.ts';
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const lines = cleaned.split('\n');
  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    for (const rule of CANONICAL_TERM_RULES) {
      if (rule.scope === 'ui' && !isUiScope) continue;
      if (rule.re.test(line)) {
        terminologyViolations += 1;
        errors.push(`[terminology-drift] ${relPath}:${idx + 1} violates "${rule.name}"`);
      }
    }
  }
}

summary.push(
  `Canonical terminology consistency verified: ${terminologyFiles.length} files (${terminologyViolations} violations)`
);

// ---------------------------------------------------------------------------
// 15. Culprit motivation diversity — ban repetitive "QX bonus" motives in Case 02+ & future cases
//     (Case 01 remains grandfathered as the sole original Q4 corporate bonus opener.)
// ---------------------------------------------------------------------------
const NON_CASE01_MOTIVE_FILES = [
  ...walkFiles(DATA_DIR, (f) => /case(?:0[2-9]|[1-9]\d)Data\.ts$/.test(path.basename(f))),
  ...walkFiles(path.join(SRC_DIR, 'components', 'three'), (f) =>
    /case(?:0[2-9]|[1-9]\d)Models\.ts$/.test(path.basename(f))
  ),
];

const BANNED_QX_BONUS_PATTERNS = [
  {
    name: 'Quarterly "QX ... bonus" motive',
    re: /\bQ[1-4]\b[^.\n]{0,45}\bbonus\b|\bbonus\b[^.\n]{0,45}\bQ[1-4]\b/i,
  },
  {
    name: 'Quarterly / executive / division / zero-shutdown bonus motive',
    re: /\b(?:quarterly|executive|division|zero-shutdown|clean-air|production|delivery)\s+bonus\b/i,
  },
];

let bonusMotiveViolations = 0;

for (const filePath of NON_CASE01_MOTIVE_FILES) {
  const relPath = rel(filePath);
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const lines = cleaned.split('\n');
  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    for (const rule of BANNED_QX_BONUS_PATTERNS) {
      if (rule.re.test(line)) {
        bonusMotiveViolations += 1;
        errors.push(
          `[banned-qx-bonus-motive] ${relPath}:${idx + 1} matches "${rule.name}" (QX/executive bonus motives are retired after Case 01)`
        );
      }
    }
  }
}

summary.push(
  `Culprit motivation diversity (zero QX/executive bonus in Case 02+): ${NON_CASE01_MOTIVE_FILES.length} files (${bonusMotiveViolations} violations)`
);

// ---------------------------------------------------------------------------
// 16. Forensic lab & MSDS cross-reference integrity (Cases 01–04 & Case 05+)
// ---------------------------------------------------------------------------
const registryPath = path.join(DATA_DIR, 'caseRegistry.ts');
const registryCleaned = stripComments(fs.readFileSync(registryPath, 'utf8'));

/**
 * Parses a loader function body in caseRegistry.ts (`async function loadCaseXXDefinition()`)
 * and returns its data import filename plus which `data.<EXPORT>` arrays are actively wired.
 */
function parseRegisteredCases(source) {
  const results = [];
  const fnRe = /async\s+function\s+(loadCase\d+Definition)\s*\(\)\s*:\s*Promise<CaseDefinition>\s*\{/g;
  let match;
  while ((match = fnRe.exec(source)) !== null) {
    const fnName = match[1];
    const startIdx = match.index + match[0].length - 1;
    let depth = 0;
    let endIdx = startIdx;
    let inStr = null;
    for (let i = startIdx; i < source.length; i += 1) {
      const ch = source[i];
      if (inStr) {
        if (ch === '\\') {
          i += 1;
          continue;
        }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') {
        inStr = ch;
        continue;
      }
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          endIdx = i;
          break;
        }
      }
    }
    const body = source.slice(startIdx, endIdx + 1);
    const importMatch = /import\(['"]\.\/([^'"]+)['"]\)/.exec(body);
    if (!importMatch) continue;
    const dataFile = `${importMatch[1]}.ts`;
    const extractWire = (prop) => {
      const m = new RegExp(`\\b${prop}\\s*:\\s*data\\.([A-Za-z0-9_]+)`).exec(body);
      return m ? m[1] : null;
    };
    results.push({
      fnName,
      dataFile,
      evidenceExport: extractWire('evidenceItems'),
      gcmsExport: extractWire('gcmsPeaks'),
      msdsExport: extractWire('msdsRecords'),
      assaysExport: extractWire('benchAssays'),
      ftirExport: extractWire('ftirBands'),
      hardwareExport: extractWire('hardwareSpecimens'),
      body,
    });
  }
  return results;
}

function extractStringArrayField(objText, fieldName) {
  const m = new RegExp(`\\b${fieldName}\\s*:\\s*\\[([^\\]]*)\\]`).exec(objText);
  if (!m) return [];
  return [...m[1].matchAll(/['"]([^'"]+)['"]/g)].map((x) => x[1]);
}

const registeredCases = parseRegisteredCases(registryCleaned);
let labCasesChecked = 0;
let labMsdsLinksChecked = 0;
let labHardwareSpecimensChecked = 0;
let labConsistencyViolations = 0;

for (const rc of registeredCases) {
  const dataPath = path.join(DATA_DIR, rc.dataFile);
  if (!fs.existsSync(dataPath)) {
    labConsistencyViolations += 1;
    errors.push(`[lab-audit-missing-file] ${rc.fnName} imports missing data file "${rc.dataFile}"`);
    continue;
  }
  labCasesChecked += 1;
  const dataCleaned = stripComments(fs.readFileSync(dataPath, 'utf8'));

  // Collect MSDS records defined in this case file
  const msdsExportName = rc.msdsExport;
  const msdsIds = new Set();
  const relevantMsdsIds = new Set();
  if (msdsExportName) {
    const msdsSlice = extractExportedArray(dataCleaned, msdsExportName);
    if (!msdsSlice) {
      labConsistencyViolations += 1;
      errors.push(`[lab-msds-parse] ${rc.dataFile}: could not extract ${msdsExportName}`);
    } else {
      for (const obj of splitTopLevelObjects(msdsSlice)) {
        const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(obj);
        if (!idMatch) continue;
        msdsIds.add(idMatch[1]);
        const isNotRelevant = /\bisCaseRelevant\s*:\s*false\b/.test(obj);
        if (!isNotRelevant) {
          relevantMsdsIds.add(idMatch[1]);
        }
      }
    }
  }

  // Collect all active lab findings wired for this case in caseRegistry.ts
  const backedMsdsIds = new Set();
  const inspectLabArray = (exportName, kind, requireAnomalousForBacking) => {
    if (!exportName) return;
    const arrSlice = extractExportedArray(dataCleaned, exportName);
    if (!arrSlice) {
      labConsistencyViolations += 1;
      errors.push(`[lab-array-parse] ${rc.dataFile}: could not extract ${exportName}`);
      return;
    }
    for (const obj of splitTopLevelObjects(arrSlice)) {
      const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(obj);
      const itemId = idMatch ? idMatch[1] : '(unknown)';
      const isAnomalous = /\bisAnomalous\s*:\s*true\b/.test(obj);
      const linkedMatch = /\blinkedMsdsId\s*:\s*['"]([^'"]+)['"]/.exec(obj);
      const secondaryIds = extractStringArrayField(obj, 'secondaryMsdsIds');
      const allLinked = [
        ...(linkedMatch ? [linkedMatch[1]] : []),
        ...secondaryIds,
      ];

      for (const msdsId of allLinked) {
        labMsdsLinksChecked += 1;
        if (msdsExportName && !msdsIds.has(msdsId)) {
          labConsistencyViolations += 1;
          errors.push(
            `[lab-broken-msds-link] ${rc.dataFile} ${kind} "${itemId}" references unknown MSDS id "${msdsId}"`
          );
        }
        if (!requireAnomalousForBacking || isAnomalous) {
          backedMsdsIds.add(msdsId);
        }
      }
    }
  };

  inspectLabArray(rc.gcmsExport, 'GC-MS peak', true);
  inspectLabArray(rc.ftirExport, 'FTIR band', true);
  inspectLabArray(rc.assaysExport, 'Bench Assay', false);

  // 16b. Every case-relevant MSDS record in an active MSDS library must have >= 1 active lab backing
  if (msdsExportName) {
    for (const msdsId of relevantMsdsIds) {
      if (!backedMsdsIds.has(msdsId)) {
        labConsistencyViolations += 1;
        errors.push(
          `[lab-unbacked-msds] ${rc.dataFile} case-relevant MSDS "${msdsId}" has no active anomalous GC-MS peak, anomalous FTIR band, or Bench Assay linked to it (would deadlock lab-first MSDS cross-referencing)`
        );
      }
    }
  }

  // 16c. Hardware Workbench specimens must declare modelId and must NOT duplicate 3D Inspection clues
  if (rc.hardwareExport) {
    const hwSlice = extractExportedArray(dataCleaned, rc.hardwareExport);
    if (!hwSlice) {
      labConsistencyViolations += 1;
      errors.push(`[lab-hw-parse] ${rc.dataFile}: could not extract ${rc.hardwareExport}`);
    } else {
      const hwEvidenceIds = new Set();
      for (const obj of splitTopLevelObjects(hwSlice)) {
        labHardwareSpecimensChecked += 1;
        const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(obj);
        const specId = idMatch ? idMatch[1] : '(unknown)';
        const evMatch = /\bevidenceId\s*:\s*['"]([^'"]+)['"]/.exec(obj);
        if (evMatch) hwEvidenceIds.add(evMatch[1]);
        if (!/\bmodelId\s*:\s*['"][^'"]+['"]/.test(obj)) {
          labConsistencyViolations += 1;
          errors.push(
            `[lab-hw-missing-3d-model] ${rc.dataFile} HardwareSpecimen "${specId}" is missing a 3D modelId`
          );
        }
      }

      if (rc.evidenceExport && hwEvidenceIds.size > 0) {
        const evSlice = extractExportedArray(dataCleaned, rc.evidenceExport);
        if (evSlice) {
          for (const evObj of splitTopLevelObjects(evSlice)) {
            const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(evObj);
            if (!idMatch || !hwEvidenceIds.has(idMatch[1])) continue;
            if (/\binspectionModel\s*:/.test(evObj) || /\binspectionClues\s*:/.test(evObj)) {
              labConsistencyViolations += 1;
              errors.push(
                `[lab-hw-3d-overlap] ${rc.dataFile} evidence "${idMatch[1]}" is on the Physical Hardware Bench and must not also declare duplicate inspectionModel/inspectionClues`
              );
            }
          }
        }
      }
    }
  }

  // 16d. Verify every wired tutorial briefing in caseRegistry.ts resolves to a real non-empty export
  for (const tutMatch of rc.body.matchAll(
    /\b(?:gcmsIntro|ftirIntro|assaysIntro|workbenchPhysicalIntro|workbenchChemicalIntro)\s*:\s*data\.([A-Za-z0-9_]+)/g
  )) {
    const tutExport = tutMatch[1];
    const tutSlice = extractExportedArray(dataCleaned, tutExport);
    if (!tutSlice || splitTopLevelObjects(tutSlice).length === 0) {
      labConsistencyViolations += 1;
      errors.push(
        `[lab-missing-tutorial] ${rc.dataFile}: wired tutorial "${tutExport}" is missing or empty`
      );
    }
  }
}

summary.push(
  `Forensic lab & MSDS cross-reference integrity verified: ${labCasesChecked} cases, ${labMsdsLinksChecked} MSDS links, ${labHardwareSpecimensChecked} 3D hardware specimens (${labConsistencyViolations} violations)`
);

// ---------------------------------------------------------------------------
// 17. Natural courtroom follow-up prompting — Chair Morales & Maya lead-in
//     lines must ask for proof without naming specific lab tools or tests
// ---------------------------------------------------------------------------
const FOLLOWUP_PROMPT_TOOL_PATTERNS = [
  { name: 'GC-MS / chromatogram', re: /\b(?:GC-MS|chromatogram)\b/i },
  { name: 'FTIR / infrared band or dip', re: /\bFTIR\b|\binfrared\s+(?:absorption\s+)?(?:band|dip)\b/i },
  { name: 'Bench Assays / wet-bench', re: /\b(?:Bench\s+Assays?|wet-bench)\b/i },
  { name: 'MSDS Library', re: /\bMSDS(?:\s+Library)?\b/i },
  { name: 'P&ID / Equipment Blueprint', re: /\bP&ID\b|\bEquipment\s+Blueprint\b/i },
  { name: 'Case File / Lab Workbench UI callout', re: /\b(?:open\s+(?:your\s+)?Case\s+File|Lab\s+Workbench|Hardware\s+Bench|Chemical\s+Audit|Chemical\s+Discrepancy\s+Bench)\b/i },
  { name: 'Specific diagnostic tool phrasing', re: /\b(?:hardware\s+diagnostics|hardware\s+inspection|diagnostic\s+scan|analytical\s+readout|raw\s+instrument\s+trace)\b/i },
];

let followUpLeadLinesChecked = 0;
let followUpPromptToolViolations = 0;

function checkFollowUpLeadDialogue(epLabel, ceId, dialogueSlice) {
  if (!dialogueSlice) return;
  for (const lineObj of splitTopLevelObjects(dialogueSlice)) {
    const spkMatch = /\bspeakerId\s*:\s*['"]([^'"]+)['"]/.exec(lineObj);
    if (!spkMatch || (spkMatch[1] !== 'judge' && spkMatch[1] !== 'maya')) continue;
    const textMatch = /\btext\s*:\s*('(?:\\.|[^'])*'|"(?:\\.|[^"])*")/.exec(lineObj);
    if (!textMatch) continue;
    const textVal = unquoteJsLiteral(textMatch[1]);
    if (!textVal) continue;
    followUpLeadLinesChecked += 1;
    const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(lineObj);
    const lineId = idMatch ? idMatch[1] : '(unknown)';
    for (const rule of FOLLOWUP_PROMPT_TOOL_PATTERNS) {
      if (rule.re.test(textVal)) {
        followUpPromptToolViolations += 1;
        errors.push(
          `[followup-prompt-names-tool] ${epLabel} CE "${ceId}" ${spkMatch[1]} line "${lineId}" names specific tool/test (${rule.name}): "${textVal.slice(0, 80)}"`
        );
      }
    }
  }
}

for (const ep of EPISODE_FILES) {
  const filePath = path.join(DATA_DIR, ep.file);
  const cleaned = stripComments(fs.readFileSync(filePath, 'utf8'));
  const ceSlice = extractExportedArray(cleaned, ep.ceExport);
  if (!ceSlice) continue;
  for (const ceObj of splitTopLevelObjects(ceSlice)) {
    const fuSlice = extractNestedArray(ceObj, 'followUpSteps');
    if (!fuSlice) continue;
    const fuSteps = splitTopLevelObjects(fuSlice);
    if (fuSteps.length === 0) continue;
    const ceIdMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(ceObj);
    const ceId = ceIdMatch ? ceIdMatch[1] : '(unknown-ce)';

    // Check objectionSuccessDialogue leading into followUpSteps[0]
    checkFollowUpLeadDialogue(ep.label, ceId, extractNestedArray(ceObj, 'objectionSuccessDialogue'));

    // Check any non-final followUpSteps[i].successDialogue leading into followUpSteps[i + 1]
    for (let i = 0; i < fuSteps.length - 1; i += 1) {
      checkFollowUpLeadDialogue(ep.label, ceId, extractNestedArray(fuSteps[i], 'successDialogue'));
    }
  }
}

summary.push(
  `Natural courtroom follow-up prompting verified: ${followUpLeadLinesChecked} Judge/Maya lead-in lines (${followUpPromptToolViolations} violations)`
);

// ---------------------------------------------------------------------------
// 18. Dialogue quote balance & zero main-CE / follow-up double-present overlap
// ---------------------------------------------------------------------------
let quoteBoxesChecked = 0;
let doublePresentChecked = 0;
let dialogueIntegrityViolations = 0;

for (const ep of EPISODE_FILES) {
  const filePath = path.join(DATA_DIR, ep.file);
  const rawSource = fs.readFileSync(filePath, 'utf8');

  // 18a. No split/unbalanced straight double quotes within a single dialogue box
  for (const obj of findArrayDialogueObjects(rawSource)) {
    if (/\bstyle\s*:\s*['"]timestamp['"]/.test(obj)) continue;
    const textMatch = /\btext\s*:\s*('(?:\\.|[^'])*'|"(?:\\.|[^"])*"|`(?:\\.|[^`$])*`)/.exec(obj);
    if (!textMatch) continue;
    const textVal = unquoteJsLiteral(textMatch[1]);
    if (!textVal) continue;
    quoteBoxesChecked += 1;
    const quoteCount = (textVal.match(/"/g) || []).length;
    if (quoteCount % 2 === 1) {
      const idMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(obj);
      const idLabel = idMatch ? idMatch[1] : '(unknown)';
      dialogueIntegrityViolations += 1;
      errors.push(
        `[unbalanced-dialogue-quote] ${ep.label} line "${idLabel}" has unbalanced double quotes: "${textVal.slice(0, 80)}"`
      );
    }
  }

  // 18b. Main CE acceptedEvidenceIds must not overlap with its own case_file followUpSteps acceptedIds
  const cleaned = stripComments(rawSource);
  const ceSlice = extractExportedArray(cleaned, ep.ceExport);
  if (ceSlice) {
    for (const ceObj of splitTopLevelObjects(ceSlice)) {
      const ceIdMatch = /\bid\s*:\s*['"]([^'"]+)['"]/.exec(ceObj);
      const ceId = ceIdMatch ? ceIdMatch[1] : '(unknown-ce)';
      const mainAccepted = new Set(extractStringArrayField(ceObj, 'acceptedEvidenceIds'));
      const fuSlice = extractNestedArray(ceObj, 'followUpSteps');
      if (!fuSlice || mainAccepted.size === 0) continue;
      for (const fuObj of splitTopLevelObjects(fuSlice)) {
        if (!/\btool\s*:\s*['"]case_file['"]/.test(fuObj)) continue;
        doublePresentChecked += 1;
        const fuAccepted = extractStringArrayField(fuObj, 'acceptedIds');
        for (const id of fuAccepted) {
          if (mainAccepted.has(id)) {
            dialogueIntegrityViolations += 1;
            errors.push(
              `[ce-followup-double-present] ${ep.label} CE "${ceId}" accepts "${id}" in both main objection and case_file follow-up`
            );
          }
        }
      }
    }
  }
}

summary.push(
  `Dialogue quote balance & zero double-present overlap verified: ${quoteBoxesChecked} boxes, ${doublePresentChecked} case-file follow-ups (${dialogueIntegrityViolations} violations)`
);

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
console.log('=== Alex Chen: Ace Engineer Hygiene Audit ===');
for (const line of summary) {
  console.log(`  ✓ ${line}`);
}

if (errors.length > 0) {
  console.error(`\nFound ${errors.length} hygiene violation(s):`);
  for (const err of errors) {
    console.error(`  ✗ ${err}`);
  }
  process.exit(1);
}

console.log('\nAll hygiene checks passed.');
