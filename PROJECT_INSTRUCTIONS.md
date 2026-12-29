# Alex Chen: Ace Engineer — Project Instructions & Canon Guide

> **Purpose:** Persistent engineering, writing, gameplay, and continuity rules for **Alex Chen: Ace Engineer** (a local-first chemical-engineering courtroom & forensic investigation visual novel). Follow this document on every new episode, dialogue edit, UI tweak, or bug fix so the mystery stays spoiler-free, natural, consistent, and self-contained.

---

## 1. Core Mystery Pillars & Zero-Spoiler Contract

**Alex Chen: Ace Engineer** is a game of **secret, mystery, and deduction**. Players must earn every twist by inspecting physical evidence, running forensic lab tests, pressing witnesses, and spotting contradictions themselves.

1. **Zero Spoilers Anywhere Player-Facing:**
   - Never reveal the culprit, the motive, an upcoming witness, a hidden second clue, or the final twist in:
     - Case Select cards, episode blurbs, zone subtitles, or hotspot sublabels.
     - Initial evidence descriptions (`summary`) or character bios (`bio`) prior to discovery.
     - Investigation dialogue, lobby dialogue, Maya's hints, wrong-statement nudges, or Arthur Sterling's wrong-evidence pushback.
     - Button labels, modal headers, tab titles, or toast notifications.
2. **Earn Every Clue Through Action:**
   - Evidence obtained before inspection starts with observable, neutral facts only. Hidden clues appear only after the player discovers them in the 3D Evidence Inspector, runs a Forensic Lab test (GC-MS, FTIR, Bench Assays, MSDS, P&ID), or unlocks them through witness testimony.
   - Wrong-guess feedback must stay **strictly in character** and **100% non-spoiling** (reserve hints exclusively for the opt-in **Ask Maya** button):
     - **5-Beat Wrong-Presentation Sequence**: Every wrong courtroom presentation (wrong CE statement, wrong CE exhibit, direct lab reading, or `TAKE THAT!` follow-up) plays a rotating 5-beat exchange: (1) Alex bluffs confidently while naming the presented item (`OBJECTION!` / `TAKE THAT!`), (2) Alex blanks out mid-argument (`shock`), (3) Maya flags the mismatch with zero spoilers, (4) Arthur Sterling laughs and taunts Alex, and (5) **Chair Clara Morales (`judge`, `sfx: 'gavel'`)** formally overrules the submission right as credibility shatters (`-1`).
     - **`wrongStatementFeedback` & `followUpSteps` `wrongFeedback`**: Spoken by **Chair Clara Morales** on Beat 5—**never** naming the target testimony statement, exact P&ID tag, FTIR wavenumber, GC-MS peak/ppm, bench assay title, MSDS sheet title, or required exhibit title.
3. **Never Telegraph Twists or Story Pacing in UI Copy & Dialogue:**
   - Never label a character as `"culprit"`, `"suspect"`, `"surprise witness"`, or `"stand-out witness"` in player-facing text.
   - Never use labels like `"Motive Showdown"`, `"Final Boss"`, `"Statement Added!"`, or `"Secret Clue Found!"` in player-facing copy.
   - Never telegraph when an episode, hearing, or witness sequence is ending with phrases like `"final session"`, `"final hearing"`, `"final testimony"`, `"final cross-examination"`, `"final stand"`, `"final statement"`, `"final account"`, or `"one last cross-examination"` (in dialogue, timestamp cards, transition tags, or readiness hints)—always use neutral session numbering (`Session 2`, `Session 3`, `Hearing 3`, `recalled cross-examination`, `Statement: ...`).
   - Let dramatic beats land in-scene (e.g., an abrupt `"OBJECTION!"` from the gallery or a witness freezing when caught).
4. **Motivation Before Unlocking New Areas:**
   - Whenever an investigation zone unlocks conditionally (`unlockRequiresEvidenceIds` / `unlockRequiresTalkTopicIds`), play an `unlockDialogue` beat where Alex and Maya explicitly state *why* they have a reason to go check that area next.

---

## 2. Plain-English & Meta-Language Rules

Dialogue must read like **natural spoken English** among working engineers, operators, mechanics, clerks, and hearing officers—never like a textbook, an AI narrator, or a UI tutorial.

### Banned Player-Facing Meta Terms
Do **not** put these phrases inside character dialogue, witness statements, evidence summaries, or subtitles:
- `"3D Inspector"` / `"3D Evidence Inspector"` -> say `"inspect it closely"`, `"turn it over"`, `"look at the back"`, `"check the casing"`.
- `"Case File"` / `"Court Record"` (inside spoken lines) -> say `"our folder"`, `"our records"`, `"the evidence"`, `"the file"`.
- `"Bench Assays tab"` / `"FTIR tool"` / `"GC-MS tab"` / `"Lab UI"` -> say `"run the bench tests"`, `"run an FTIR scan"`, `"check the lab readout"`.
- `"Statement added!"` / `"Testimony updated!"` -> let the witness naturally add or revise their claim in speech, or let Chair Morales note it for the record.
- `"Surprise witness"` / `"Stand-out witness"` / `"Motive showdown"` -> never announce narrative tropes out loud.
- `"Final session"` / `"Final hearing"` / `"Final testimony"` / `"Final cross-examination"` / `"Final stand"` / `"Final statement"` / `"Last session"` / `"Last cross-examination"` -> say `"Session 3"`, `"Hearing 3"`, `"the next session"`, `"recalled cross-examination"`, `"your full account"`, or `"Statement: [Witness]"` so players cannot tell in advance when an episode ends.
- `"Preliminary"` (as a leftover draft/status label in finished case copy or headings).
- `"Press every statement"` (except when genuinely needed as an in-world hint in a press-all dead-end gate; keep phrasing natural: `"press every line he gave"`).

### Technical Language: Keep vs. Rewrite
Keep real, concrete equipment tags, chemical names, and measured readings that anchor the mystery—rewrite dense academic or refinery jargon into clear everyday speech.

| Keep (Concrete & Grounding) | Rewrite (Avoid Dense Jargon in Speech) |
|---|---|
| Equipment tags: `R-204`, `T-410`, `E-410B`, `T-305`, `V-312`, `GS-305`, `P-305` | `"hydrostatic flash vaporization"` -> `"water flashing into steam"` |
| Measured numbers: `pH 7.4`, `485 ppm`, `172.0 °C`, `320 psi`, `2565 cm⁻¹` | `"thermocouple cold-junction offset bias"` -> `"a brass spacer tricking the temperature gauge by 18 degrees"` |
| Real instruments: `GC-MS`, `FTIR`, `MSDS`, `P&ID`, `strip chart` | `"heterogeneous catalytic polymerization excursion"` -> `"runaway heat reaction turning the batch into solid plastic"` |
| Real chemicals: `Benzyl Chloride`, `BHT`, `ethylene glycol`, `caustic soda`, `hydrogen sulfide` | `"caustic alkalinity exhaustion below stoichiometric threshold"` -> `"spent caustic wash that dropped near plain water"` |
| Short safety terms: `lockout tag`, `rupture disc`, `spectacle blind`, `bypass valve` | `"interlock bypass actuation telemetry"` -> `"someone cut the lockout wire and cracked the bypass valve open"` |

### In-Character Technical & Engineering Explanations (Permanent Rule)
Whenever a new chemical, mechanical, or plant-engineering term is introduced in dialogue (such as *exothermic runaway*, *rupture disc*, *spectacle blind*, *water hammer*, *reboiler*, *thermowell*, *FTIR spectrometer*, *slop oil*, *sour gas*, *caustic scrubber*, *sensor drift*, *bypass loop*, *CSTR*, *mechanical shaft seal*, *emergency quench*, *TBC stabilizer*, *preload shim*, or *Lockout-Tagout tag*), weave a brief, natural plain-English explanation into the dialogue so every player grasps the physical stakes without needing an engineering degree:
- **Allowed Explainers:**
  - **Maya Patel (`maya`)** — crisp everyday analogies or clarifying notes for the record.
  - **Arthur Sterling (`sterling`)** — lightly taunting explanations aimed `"for the gallery"` or `"for the record"` to flex theatrical authority.
  - **Plant Operators, Mechanics, Chemists, Engineers, or Plant Bosses** — grounded shop-floor talk or smug technical lecturing true to their role.
- **Strictly Forbidden Explainer:** **NEVER** have **Chair Clara Morales (`judge`)** explain or lecture on engineering or chemical terms. She presides impartially over procedure and rulings only.
- **Keep Alex Chen Sharp (`alex`):** Alex is a licensed Professional Engineer (P.E.)—never write him asking basic textbook definitions (`"Wait, what is a reboiler?"`). Frame explanations as directed toward **Maya**, **the gallery**, or **the official hearing record**, with Alex staying razor-sharp and snapping back or building directly on the engineering mechanics.

### Classic 1–2 Sentence Dialogue Box Pacing (Permanent Rule)
Keep every dialogue box crisp, scannable, and true to classic Ace Attorney pacing on both desktop and mobile:
- **1–2 Sentences Per Box (Max ~130 Characters for Pairs):** Every non-timestamp `DialogueLine` box MUST contain **1–2 sentences max**. If a box contains 3+ sentences, OR pairs 2 sentences totaling over **~130 characters** (more than 1 long sentence), split it into 2 or more consecutive dialogue boxes—even for the same character.
- **One-Shot Effects, Thoughts & Highlights on Split Beats:** Keep one-shot dramatic effects (`shout`, `sfx`, `flash`, `shake`, `cutInSpeaker`, `triggersPenaltyImpact`) on the opening box, keep `introducesCharacterId` on the exact box where the character reveals their name (keeping `speakerNameOverride: '???'` on any preceding beat), place `grantsEvidenceId` on the exact handoff beat, balance `( ... )` parentheses on every split `style: 'thought'` box, and keep tutorial `highlightTerms` only on chunks containing those words.
- **Witness Testimony & Spotlight Tutorials:** Keep each cross-examination `TestimonyStatement` as a single Press/Present slot tightened to **1–2 short sentences (<= 135 characters)**, and keep every Maya spotlight tutorial card (`src/data/spotlightTours.ts`) within the same 1–2 sentence / <= 130-char ceiling.
- **Runtime Guardrail & Hygiene Audit:** Both `startDialogue` (`src/App.tsx`) and `triggerInLabEvidenceCommentary` (`src/hooks/useInvestigationHandlers.ts`) pass queues through `normalizeDialogueQueue` (`src/utils/dialoguePacing.ts`) to guarantee even dynamically interpolated lines obey the rule, and Hygiene Audit Check #11 enforces it automatically across all cases, testimonies, and tutorials.

### Canonical Terminology & Anti-Synonym Standard (Permanent Rule)
Never use different terms when referring to the same game concept across menus, HUD chrome, curtains, timestamps, tooltips, case cards, lab tools, or routine procedural copy. **Vary phrasing ONLY when genuinely needed for drama, courtroom tension, character voice, or natural storyline flow** (for example, Arthur Sterling threatening a *"Disciplinary Order"* or demanding to *"end this inquiry here"*, or Case 04's deliberate false-accusation climax around *"prime suspect"* / *"He is NOT the culprit!"*).

| Concept | Canonical Term | Avoid / Replace | Allowed Dramatic / In-World Exceptions |
|---|---|---|---|
| **Chapter / Scenario** | **Case** (`Case 01`–`Case 04`, `More Cases Coming Soon`, `Clear previous case to unlock`) | `Episode 01`–`04`, `More Episodes Coming Soon`, `previous episode` | None in player-facing text |
| **Official Proceeding** | **CSB Safety Hearing** (short: **the hearing**) | `Disciplinary Hearing`, `Inquiry` in curtains, headers, case subtitles, or bios | Dramatic counsel/witness speech (`"Disciplinary Order"`, *"end this inquiry here"*) |
| **Courtroom Venue** | **Hearing Room** (full: **CSB Safety Hearing Room**) | `Hearing Chamber`, `Disciplinary Hearing Chamber` | None in UI, curtains, or timestamps |
| **Hearing Pause / Dismissal** | **Hearing Recess** / **Hearing Dismissed** | `INQUIRY RECESSED`, `INQUIRY DISMISSED`, `OPEN INQUIRY` | Natural speech (*"recess"*, *"warrant"*) |
| **Collected Items (General)** | **Evidence** (Investigation, Case File, 3D inspection, torn-evidence matching, acquisition/update banners) | `Show Exhibit` in investigation, `No exhibits logged`, `Inspect 3D Exhibit`, `INSPECTING EXHIBIT`, `EXHIBIT UPDATED`, `Select Matching Exhibit` | Concrete physical nouns (`vial`, `logbook`, `tag`, `strip chart`, `note`) |
| **Formal Courtroom Submissions** | **Exhibit** (active Hearing Cross-Examination & Follow-Up presentations entered on the record) | Mixing `Present Evidence` and `Present This Exhibit` inconsistently inside courtroom prompts | Natural spoken courtroom phrasing (*"submit this exhibit for the record"*) |
| **Record Binder (UI)** | **Case File** (tabs: **Evidence**, **Characters**) | `Court Record`, `Evidence Binder` in UI | Inside spoken dialogue, always use natural speech (*"our folder"*, *"our records"*, *"the file"*) |
| **Forensic Lab Hub** | **Forensic Lab** | `Chemical Lab` in shared hints/prompts | In-world plant rooms keep facility names (e.g., *Meridian Wet Chemistry & FTIR Lab*) |
| **3D Inspection Tool** | **3D Evidence Inspector** (tab: **3D Evidence**; action: **Inspect in 3D**) | `3D Evidence Viewer`, `3D Evidence Inspection`, `Inspect 3D Exhibit`, `3D viewer` | Never name UI tools in spoken character dialogue—say *"inspect it closely"* / *"turn it over"* |
| **Lab Equipment Names** | **GC-MS Analyzer** (`GC-MS`), **Bench Chemical Assays** (tab/button: **Bench Assays**), **FTIR Spectrometer** (`FTIR`), **MSDS Library** (`MSDS`), **P&ID Blueprint** (`P&ID`), **Lab Workbench** | `MSDS Reference Library`, `Open Bench Chemical Assays`, `Wet-Bench Assay` in UI prompts, `Physical & Chemical Lab Workbench`, `P&ID Schematic` | Chemists/operators may naturally say *"wet-bench rack"* or *"wall blueprint"* in speech |
| **Presiding Official** | **Chair Clara Morales** / **Madam Chair** | `Judge`, `Your Honor`, `Presiding Officer` | None in player-facing text |
| **Courtroom Standing** | **Credibility** | `Standing`, `Strikes`, `Integrity` (for the player meter) | In-world engineering titles keep *Integrity* (e.g., *Tube-Bundle Integrity Report*) |
| **Cross-Examination** | **Cross-Examination** (always hyphenated) | Unhyphenated `Cross Examination` | Natural speech |

- **Automated Enforcement:** Hygiene Audit Check #14 in `scripts/audit-hygiene.mjs` guards these canonical UI/registry/data terms on every case and future episode so inconsistent synonyms cannot creep back in.

---

## 3. Canonical Timeline & Episode 01–04 Story Bible

> **[SPOILER SECTION — INTERNAL AUTHORING REFERENCE ONLY]**
> Never leak facts from this section into player-facing text before the player proves them in-game.

### Campaign Progression (`localStorage` Sequential Unlocks)
1. **Episode 01 (`case-01`)** — Unlocked by default.
2. **Episode 02 (`case-02`)** — Unlocks upon clearing Episode 01.
3. **Episode 03 (`case-03`)** — Unlocks upon clearing Episode 02.
4. **Episode 04 (`case-04`)** — Unlocks upon clearing Episode 03.
5. **Episode 05+ (`case-05`...)** — Future episodes pick up the unresolved `#MASK-00-UNTRACED` thread from Episode 04 without spoiling future culprits early.

### Episode Title Naming Standard (Ace Attorney Lineage)
- Every episode title MUST evoke the classic Ace Attorney case-naming tradition (e.g., `Turnabout [Story Motif]`, `Turnabout in the [Setting/Element]`, or iconic series homages like `Farewell, My ...`) while tying directly to that episode's central incident or dramatic mystery—never generic equipment/process nouns (`Distillation`, `Scrubber`, `Polymer`), and **zero spoilers** in titles or subtitles.

---

### Episode 01: *Turnabout Blowout* (`case-01`)
- **Facility & Unit:** Halcyon Specialty Chemicals · Reactor Unit 204
- **Incident Date & Time:** December 18 · `02:14 AM` — Exothermic runaway & pressure rupture in Batch Reactor `R-204`.
- **Structure:** 1 Hearing · 6 Cross-Examinations.
- **Culprit:** **Dr. Elena Rostova** (Director of Process Engineering & QA).
- **Truth & Evidence Chain:**
  - Expired **Lot `#84`** Benzyl Chloride (hydrolyzed to `2.88%` Benzyl Alcohol, `14.80%` polymer spike at RT `8.42 min`, depleted `0.02%` BHT stabilizer at RT `11.65 min`) was re-stenciled and masked as **Lot `#88`**.
  - Override `OVR-V204B` and coolant/vent line `V-207` left `R-204` unprotected while an over-rated **`320 psi`** rupture disc (`RD-204`, far above the `185 psi` MAWP) was installed behind a spectacle blind.
  - Rostova buried OSHA inspection citation **`#PSM-204-9`**.
  - **Motive:** Protecting a **`$180,000`** Q4 plant delivery/production bonus.

### Episode 02: *Turnabout Boil-Over* (`case-02`)
- **Facility & Unit:** Meridian Petrochem · Heavy-Naphtha Distillation Column `T-410`
- **Incident Date & Time:** March 14 · `03:46 AM` — Flash boil-over and tube rupture in Reboiler `E-410B`.
- **Structure:** 2 Hearings · 7 Cross-Examinations (Investigation Phase 1 -> Hearing 1 -> Investigation Phase 2 -> Hearing 2).
- **Culprit:** **Victor Hale** (Plant Operations Manager).
- **Truth & Evidence Chain:**
  - Hale deferred the March 3 ultrasonic tube-wall inspection showing **`14%` wall thinning** on `E-410B` Tubes 18–24 to avoid a **`$2.4M`** turnaround/delivery penalty.
  - Between `01:58 AM` and `02:24 AM`, vacuum tanker driver **Derrick Shaw** (`TRK-99X`) dumped **`14.3 tons` (`14,000 L`)** of aqueous ethylene-glycol slop into `T-410` via Valve `V-412` for **`$12,000` cash** (Ticket `#M-904`).
  - Fouled oxidized coke (FTIR `1715 cm⁻¹`) and a **`-18 °C` brass bias collar** on thermowell `TI-410B` masked true `>190 °C` skin temperatures as a calm `172.0 °C`.
  - **`6,420 ppm` H₂O** and **`8.4%` glycol** triggered a flash boil-over (`03:40 AM` flare `FL-410` surge -> `03:46 AM` rupture), followed by a `05:30 AM` catch-basin rinse with clean naphtha to hide the residue.

### Episode 03: *Turnabout in the Mist* (`case-03`)
- **Facility & Unit:** Caledon Gas Recovery · Acid-Gas Scrubber Block `G-300` (Tower `T-305`, Stack `FL-300`)
- **Incident Date & Time:** June 08 · `01:30 AM` — Toxic hydrogen sulfide (`H₂S`) plume hospitalizing two night contractors.
- **Structure:** 3 Hearings · 9 Cross-Examinations (`2 + 3 + 4`), with 3 Investigation Phases (`Scrubber Deck` -> `Control Room`; `Caustic Sump` -> `Scrubbing Lab`; `Director Annex` -> `Stack Perimeter`).
- **Culprit:** **Grant Mercer** (Plant Operations Director).
- **Stand-Out Climax Witness:** **Tessa Lindholm** (Junior Office/Process Staff — introduced in Phase 1 at the Scrubber Deck, nervous in Phase 3 at the Stack Perimeter, bursts into Hearing 3 CE 3 right before Chair Morales closes the case).
- **Truth & Evidence Chain:**
  - On May 29, an internal inspection ordered an immediate 4-day shutdown to patch `T-305`'s corroded liner; Mercer stamped the back page `"HOLD REPAIR UNTIL AUGUST — KEEP RUNNING"` with initials **`G.M.`**.
  - On June 06, the Annex office held back the fresh caustic soda refill, leaving `T-305`'s wash depleted to **`pH 7.4`** (FTIR `2565 cm⁻¹` dissolved `H₂S` + `2060 cm⁻¹` bisulfide; GC-MS **`485 ppm` H₂S** vs. `4 ppm` stack limit).
  - Overnight on June 08:
    - `12:15–12:35 AM`: Operator **Devon Brooks** stepped out for coffee.
    - `12:18 AM`: Gate attendant **Rosa Delgado** saw a hooded utility-cart driver carrying a bolt cutter toward Bypass Valve `V-312` (unlogged; snipped steel lockout wire).
    - `12:30 AM`: Control-room printer jammed while printing an override sheet; a duplicate copy stuck behind the back roller.
    - `12:35 AM`: Caustic Circulation Pump **`P-305`** was switched OFF manually (no fault trip).
    - `01:08–01:30 AM`: Stack Sensor **`GS-305`** was blinded with clear packing tape across its inlet grille (flat `0.0 ppm` front trace vs. **`01:12 AM`** reverse-side backup pressure spike).
  - **Climax Beat Order (Hearing 3 · CE 3 -> CE 4 — Preserve Exactly):**
    1. Alex presses all 3 statements of Grant Mercer's CE 3 testimony (`requiresPressAllToAdvance: true`)—every line holds up on paper; no contradiction is found.
    2. Alex and Maya admit they hit a dead end and lose hope.
    3. Arthur Sterling laughs and taunts Alex.
    4. Chair Clara Morales prepares to clear Grant Mercer.
    5. **Tessa Lindholm** shouts `"OBJECTION!"` (`cutInSpeaker: 'lindholm'`).
    6. **Alex, Maya, Sterling, and Chair Clara** each react with a single `"!"` line in `shocked` mood.
    7. Tessa introduces the **Signed Backup Override Printout** (`c3_ev_tessa_override_log`, keycard `GM-104`, Grant Mercer's signature) recovered from behind the jammed printer roller.
    8. In Hearing 3 · CE 4, Alex shatters Mercer's denial with Tessa's printout (`OBJECTION!`), Sterling demands **motive**, and Alex presents the **Q2 Clean-Air Bonus Directive** (`c3_ev_incentive_memo`: `$1.8M` June delivery penalty + **`$210,000`** personal bonus) with **`TAKE THAT!`**.

### Episode 04: *Farewell, My Alibi* (`case-04`)
- **Facility & Unit:** *Apex Elastomers · Polymerization Wing* — Continuous Stirred-Tank Reactor **`CSTR-9`**.
- **Incident Date & Time:** September 23 · `11:58 PM` (prior night) — Mechanical shaft seal runaway pressure excursion venting styrene monomer mist; emergency quench stopped rupture seconds before failure; two operators treated and released.
- **Structure:** 3 Hearings · 11 Cross-Examinations (`3 + 3 + 5`), with 3 Investigation Phases (Hearing 1 capped at 2 initial exhibits; Hearing 2 finale presents **Leo Alvarez's Case File profile** via `TAKE THAT!` to compel a recess and subpoena him for Hearing 3; Investigation Phase 3 opens the Emergency Quench Bay).
- **Standalone Forensic System:** Dedicated **Physical & Chemical Lab Workbench** tab (3D/2D macro hardware inspection of `FV-904`, `PRV-909`, and `Quench Gasket` + chemical chromatogram overlay and discrepancy audit comparing forged `QA Certificate #P9-22` vs. archived raw trace).
- **Anti-Climax Twist & Winning Verdict (`NOT GUILTY`):**
  - Alex corners **Leo Alvarez** (`alvarez`) as the apparent culprit in Hearing 3, but right before Chair Morales renders a Guilty verdict, **Hana Takahashi** (`takahashi` — Leo's friend, introduced in Phase 1 before Hearing 2) erupts with `"OBJECTION!"` (`cutInSpeaker: 'takahashi'`) and testifies.
  - Cross-examining Hana proves Leo was coerced via an encrypted `11:05 PM` threat call (`#MASK-00-UNTRACED`) threatening his sister's clinic care, while `Feed Drum D-901` was spiked with `610–640 ppm` Cumene Hydroperoxide before `09:20 PM` (prior to Leo's shift) and `PRV-909` was jammed with an unauthorized `+6.5 mm` brass preload shim. **Dr. Soren Lindqvist** forged `Certificate #P9-22` out of panic.
  - **Winning Verdict:** **`NOT GUILTY`** — Leo Alvarez is fully cleared. The identity of the coercer (`#MASK-00-UNTRACED`) is intentionally left in mystery for future episodes (**100% spoiler-free**).

---

## 4. Complete Cast Voice & Persona Guide

Every line of dialogue must match the speaker's established cadence, knowledge level, and emotional register.

### Recurring Core Cast
- **Alex Chen, P.E.** (`alex`) — *Lead Chemical Safety Investigator (CSB)*. Methodical, grounded, calm under fire, sharp when closing a contradiction. Uses parenthetical `( ... )` internal thoughts (`style: 'thought'`) to connect clues without lecturing the player. Never smug before proof is in hand.
- **Maya Patel** (`maya`) — *Junior Process Analyst & Co-Counsel*. Energetic, observant, empathetic toward plant workers, quick to spot practical angles or call out corporate spin. Keeps morale up and acts as the player's natural sounding board.
- **Arthur Sterling** (`sterling`) — *Opposing Corporate Counsel*. Polished, theatrical, cutting, and protective of his corporate client until hard proof breaks his defense. Dismissive on wrong presentations; dramatically composed when withdrawing a lost defense (`"Madam Chair... [Company] withdraws its defense..."`).
- **Chair Clara Morales** (`judge`) — *CSB Hearing Chair*. Formal, impartial, concise, firm with the gavel (`sfx: 'gavel'` / `'slam'`). Opens every new witness's first appearance with a `"state your full name and role"` oath prompt. **Never** appears in the Case File Profiles tab (`speakerId: 'judge'` excluded from `profileOrder`), and **never** explains technical or engineering terms (keep explanations on Maya, Sterling, or plant personnel).

### Episode 01 Cast (*Halcyon Specialty Chemicals*)
- **Marcus Vance** (`marcus`) — *Night-Shift Board Operator*. Stressed, defensive at first because management pinned the runaway on him, candid once facts clear him.
- **Dr. Elena Rostova** (`rostova`) — *Director of Process Engineering & QA*. Icy, hyper-articulate, condescending toward field staff, cracks sharply when her QA falsification and bonus memo are exposed.

### Episode 02 Cast (*Meridian Petrochem*)
- **Samir Okafor** (`okafor`) — *Turnaround Mechanic & Union Steward*. Blunt, protective of his crew, practical hands-on knowledge of piping and tube inspections.
- **Nadia Kovács** (`kovacs`) — *Senior Board Operator*. Precise, tired, disciplined—notices subtle temperature and flare behavior even when instruments lie.
- **Victor Hale** (`hale`) — *Plant Operations Manager*. Smooth executive charm masking ruthless cost-cutting; pivots fast when caught until the tanker ticket and collar corner him.
- **Derrick Shaw** (`shaw`) — *Vacuum Tanker Driver (`TRK-99X`)*. Nervous, street-smart, reluctant contractor who folds once the cash ticket and midnight gate timestamps trap him.

### Episode 03 Cast (*Caledon Gas Recovery*)
- **Rosa Delgado** (`delgado`) — *Night Gate Attendant (Evidence-giver only; does not testify)*. Warm, sharp-eyed, dry humor, zero patience for corporate excuses about "cold June weather."
- **Kenji Sato** (`sato`) — *Scrubbing QA Lab Chemist (Evidence-giver only; does not testify)*. Calm, understated, precise—lets numbers and samples speak (`"Numbers do not lie"`).
- **Devon Brooks** (`brooks`) — *Night-Shift Control-Room Operator (Hearing 1 witness)*. Anxious, earnest, eager to prove he didn't miss an alarm; honest about stepping out for coffee once pressed.
- **Priya Nair** (`nair`) — *Area Mechanic (Hearing 2 witness)*. Straightforward, matter-of-fact, mechanically grounded; immediately owns up when shown the diagonal bolt-cutter marks on `V-312` and the `pH 7.4` reading.
- **Grant Mercer** (`mercer`) — *Plant Operations Director (Hearing 2 & 3 witness; culprit)*. Composed, calculating, sleekly confident that no paper trail survived; explodes only when Tessa's jammed-printer copy and the 22-days-to-June-30 bonus memo dismantle him.
- **Tessa Lindholm** (`lindholm`) — *Junior Office/Process Staff (Introduced Phase 1; Hearing 3 stand-out climax witness)*. Soft-spoken, visibly anxious, afraid of retaliation early on, but morally brave when innocent workers' injuries and a pending unjust clearance force her to shout `"OBJECTION!"`.

### Episode 04 Cast (*Apex Elastomers*)
- **Leo Alvarez** (`alvarez`) — *Senior Polymerization Technician (`CSTR-9`)*. Eleven-year veteran with a spotless record; guarded and visibly carrying silent dread until cleared `NOT GUILTY`.
- **Hana Takahashi** (`takahashi`) — *Rotating Equipment Reliability Engineer*. Close friend of Leo, crisp with calipers and seal specs; fearless when interrupting Hearing 3 with `"OBJECTION!"` to expose Leo's coercion.
- **Dr. Soren Lindqvist** (`lindqvist`) — *Lead Polymer QA & Chromatography Chemist*. Dry, methodical perfectionist who panics when his `10:34 PM` certificate reprint is compared against the archived raw chromatogram.
- **Nora Castellanos** (`castellanos`) — *Night-Shift Maintenance Coordinator*. Procedural seal-shop custodian insisting `FV-904` suffered ordinary wear until scored stem flats shatter her claim.
- **Martin Gallagher** (`gallagher`) — *Plant Security & Shift Records Clerk*. Matter-of-fact binder keeper whose badge access log (`LA-409` at `11:12 PM`) drives the Hearing 2 subpoena turn.

---

## 5. Gameplay & Hearing Parity Standards

Every new episode must meet **100% mechanical and presentation parity** with Episodes 01–03:

1. **New Character Introduction Banners (`introducesCharacterId`) & Natural Meet-Cutes:**
   - Every newly introduced case character in `profileOrder` MUST have `introducesCharacterId: '<id>'` on the exact dialogue line where they first introduce themselves (either in zone `entryDialogue` or on their first witness-stand oath answer).
   - **Avoid Stiff "Name, Occupation" Roll-Calls:** Investigation introductions should feel organic, lively, and true to each character's persona—open with a brief Alex & Maya room observation or a mid-action moment (e.g., Maya reaching for a lab folder before Dr. Rostova shouts *"Stop! Don't touch that!"*, Tessa bumping into Maya and reconciling, Samir warning about a steaming drain grate, Devon muttering over his console, Kenji speaking without looking up from his fume hood). Reserve formal title-first introductions strictly for courtroom witness-stand oaths or deliberately stiff corporate executives.
   - **Pre-Intro Mystery Nameplate (`speakerNameOverride: '???'`):** Whenever an unmet character speaks *before* giving their name, set `speakerNameOverride: '???'` so the nameplate hides their identity until the exact line where they say their name and trigger the New Character Banner.
   - Never skip characters introduced on the stand (e.g., Derrick Shaw in Ep 02, Grant Mercer in Ep 03).
   - Back-to-back intros in the same `entryDialogue` work natively because `App.tsx` pauses and resumes sequentially on each banner.
2. **Chair Clara Morales Witness Oath Intros:**
   - First time a witness takes the stand in an episode: Chair Morales opens with `sfx: 'gavel'` and `"Witness, please state your full name and role at [Facility] for the Board."`, followed by the witness stating their name and role.
   - Returning testimonies for the same witness: brief `"under oath"` recall line from Chair Morales.
3. **Fade-to-Black Curtains & Timestamp Cards:**
   - Every cross-examination object MUST specify `transitionTag` (e.g., `'TESTIMONY I'`, `'TESTIMONY III · SESSION 2'`) and `transitionTitle` (e.g., `'Witness: Devon Brooks'`).
   - Every investigation zone `entryDialogue`, hearing lobby, corridor intermission, prologue, and epilogue MUST open with a `narrator` line using `style: 'timestamp'` (`"Month DD, HH:MM AM/PM\nLocation"`).
4. **Courtroom Shouts & Audio Parity:**
   - Every cross-examination `pressDialogue` opening line MUST be spoken by `alex` with `shout: 'HOLD_IT'` and `sfx: 'shout_holdit'`.
   - Every main contradiction `objectionSuccessDialogue` opening line MUST include `shout: 'OBJECTION'`, `sfx: 'shout_objection'`, `cutInSpeaker: 'alex'`, `flash: true`, `shake: 'heavy'`.
   - Every `followUpSteps` `successDialogue` opening line (P&ID pin, GC-MS peak, FTIR peak, MSDS rule, or Motive proof) MUST include `shout: 'TAKE_THAT'`, `sfx: 'shout_takethat'`, `cutInSpeaker: 'alex'`, `flash: true`, `shake: 'heavy'`.
   - Do **not** require every pressed testimony statement to update testimony or grant evidence—mix flavor/context press responses with decisive press clues so pressing stays natural.
5. **Evidence Inspection Rules:**
   - **Physical exhibits** (vials, reports, damaged equipment, tags, memos) use the 3D Evidence Inspector (`inspectionModel` + `inspectionClues`) with a mix of **1-clue** and **2-clue** objects.
   - **Conversation notes** received by talking to a character (e.g., Rosa's Gate Note, Tessa's Handoff Note, Kenji's Batch Note, Tessa's Override Printout) set `isNoteOnly: true` so no redundant "Inspect 3D" button appears, while still providing a dedicated story-matched thumbnail icon.
6. **Unified 5-Beat Penalty Flow & Zero-Spoiler Courtroom Rulings (Do Not Break):**
   - Wrong presentations in Cross-Examinations (`OBJECTION!`) and `TAKE THAT!` follow-ups follow one consistent sequence: temporarily hide the modal -> play the rotating 5-beat sequence (Alex bluffing about the exact presented item -> Alex blanking out -> Maya flagging the mismatch without spoilers -> Arthur Sterling laughing & taunting -> Chair Clara Morales overruling with gavel) -> deduct 1 credibility + shatter badge + penalty SFX on Beat 5 -> automatically reopen the modal for retry (unless credibility hits 0).
   - Every `wrongStatementFeedback` and `followUpSteps` `wrongFeedback` MUST be written in Chair Morales's impartial `"Overruled! ... Penalty to the investigative team."` voice with zero leaked target statements, wavenumbers, retention times, ppm values, assay names, MSDS titles, or exhibit names.
7. **Press-All Dead-End Gate (`requiresPressAllToAdvance`):**
   - Supported natively by `CrossExaminationChallenge`. Set `targetStatementId: '__press_all_only__'`, `acceptedEvidenceIds: []`, `pressAllPresentHint`, and `afterPressAllDialogue` to stage a climax where pressing every line reveals no contradiction before a dramatic intervention.
8. **Zero Yellow Underlines Outside Tutorials (`highlightTerms`):**
   - `highlightTerms` (which renders amber-yellow underlined text in `DialogueBox`) is reserved **strictly for tutorial briefings** (e.g., Maya's Episode 01 tutorials, Episode 02's FTIR tutorial, and interactive spotlight tours).
   - **Never** add `highlightTerms` to witness testimony statements, press dialogue, investigation talk, or regular story dialogue—highlighting contradiction phrases spoils deduction. `CourtroomHearingView` also intentionally omits `highlightTerms` on testimony statements as a guardrail.
9. **Follow-Up Tool Lead-In Dialogues (Zero Abrupt Pop-Ups):**
   - Every `followUpSteps` window (`pid`, `gcms`, `ftir`, `msds`, `assays`, `case_file`) MUST be preceded by a dramatic 3-beat courtroom lead-in at the end of `objectionSuccessDialogue` (or the prior step's `successDialogue` in multi-step chains):
     1. Alex's `OBJECTION!` / `TAKE THAT!` exposing the contradiction or finding.
     2. Witness and/or Arthur Sterling reacting or pushing back on the record.
     3. Chair Clara Morales (`speakerId: 'judge'`, `sfx: 'gavel'`) explicitly prompting Alex to bring up the diagram, lab spectrum/chromatogram, assay, MSDS sheet, or motive exhibit before the tool modal opens.
10. **Emotion-Focused, Zero-Spoiler Bench Chats (`postTestimonyChat`):**
    - Every cross-examination `postTestimonyChat` (played between the Witness Testimony pass and Cross-Examination) MUST be a snappy **2-line Maya & Alex bench exchange** reacting to the witness's tone, nerves, evasiveness, or courtroom tension.
    - **Never** name the exact target exhibit, lab tab, target statement, or meta-mechanic (e.g., never say *"check the breaker sheet"*, *"press all three statements"*, or name a hidden motive figure) inside `postTestimonyChat` or `HEARING*_LOBBY`.
11. **Smooth Between-Testimony Intermissions, Witness Handoffs & Non-Repetitive Transitions:**
    - Avoid abrupt 1-line `intermissionAfter` cuts; give the chamber 2–4 punchy lines so victories register and counsel pivots feel earned.
    - Whenever witnesses change on the stand, Chair Morales MUST formally excuse the outgoing witness (`sfx: 'gavel'`) and summon the incoming witness, paired with a quick character/bench reaction.
    - Never repeat the exact same prompt back-to-back across `followUpSteps.successDialogue` -> `intermissionAfter` -> the next testimony's `introDialogue`.
    - Hearing dismissals (`dismissHearingAfter`) that trigger a warrant or recess MUST earn the warrant on-screen through a natural courtroom exchange before Chair Morales bangs the gavel.
12. **Varied Episode Introductions & Zero Narrative "Case Record" Lines Game-Wide:**
    - Every episode's `PROLOGUE` MUST open with a clean `narrator` `style: 'timestamp'` date/time/location card (`index 0`).
    - **Zero Narrative "Case Record" Anywhere in the Game:** Reserve `speakerId: 'narrator'` **exclusively** for classic green `style: 'timestamp'` date/time/location cards (episode openings, zone entries, hearing lobbies, recesses, verdicts, and epilogues). **Never** use a narrative `Case Record` box (`speakerId: 'narrator'` without `style: 'timestamp'`, `style: 'callout'`, stage directions, exposition dumps, or "evidence added" announcements) anywhere in any prologue, investigation, hearing, cross-examination, intermission, verdict, or epilogue—deliver every dramatic action and beat through live character dialogue and reactions instead. (Enforced automatically by Hygiene Audit Check #7.)
    - **Vary the opening scene style across episodes** so consecutive episodes never repeat the same opener format (e.g., Ep 01: *Quiet Dawn Solo Monologue*; Ep 02: *High-Energy Partner Dispatch Cold Open*; Ep 03: *Immediate Sensory Field Crisis*; Ep 04: *Rival Confrontation Cold Open*). Future episodes should pick a fresh angle (e.g., an urgent phone call, witness-in-distress arrival, emergency siren lockdown, or mid-briefing argument).
13. **Mandatory Post-Verdict Rivalry Epilogue (Alex & Arthur Sterling):**
    - Every episode's `EPILOGUE` MUST include a post-verdict **Courthouse Corridor / Lobby rivalry scene** featuring **Arthur Sterling (`speakerId: 'sterling'`)** exchanging sharp, in-character banter with Alex and Maya after the verdict.
    - Preserve Sterling's canonical depth established in Episodes 01–04: theatrical and competitive, yet governed by a strict ethical line against corrupt clients covering up worker injuries or faceless extortionists railroading innocent technicians.
14. **Cross-Examination Pacing & Press-to-Add Balance Standard (40%–50% Ratio):**
    - **Target Ratio:** Every episode MUST maintain **40%–50% Press-to-Add** cross-examinations (`unlocksStatementId` / `unlockedByPressStatementId`) and **50%–60% Direct Contradiction** cross-examinations (plus at most one optional `requiresPressAllToAdvance` dead-end climax where narratively earned).
    - **Open Direct:** Every episode's **CE 1** MUST be a **Direct Contradiction** so the opening courtroom round rewards sharp reading immediately without hidden press friction.
    - **Minimum 3 Upfront Visible Statements:** Every Press-to-Add CE MUST display at least **3 visible upfront statements** before pressing unlocks the 4th (or later) target statement—never ship a 2-statement press funnel.
    - **Alternating Cadence:** Alternate Press-to-Add and Direct CEs across each hearing and avoid 3+ consecutive testimonies of the exact same type.
    - **Full Synchronization:** Every Press-to-Add trigger statement MUST define `unlocksStatementId` matching a statement with `unlockedByPressStatementId`, include a `shout: 'TESTIMONY_UPDATED'` + `sfx: 'chime'` press beat, and pair with progressive `mayaHints` guiding the player to press first. Direct CEs MUST contain **0** orphan `TESTIMONY_UPDATED` shouts and never falsely tell players to press to unlock testimony.
15. **Cumulative, Non-Exclusive Signature Mechanisms (All Existing & Future Cases):**
    - **Mandatory Distinct Non-Equipment Debut Per Episode:** Every episode (including **Episode 05+**) MUST introduce at least one distinct, story-fitted **investigation or deduction mechanism** beyond adding new Forensic Lab equipment (never rely on a new lab instrument alone to differentiate an episode).
    - **Never Exclusive — Carry Forward Where Story-Fitted:** Mechanisms debuted in earlier episodes belong to the shared campaign toolkit—carry them forward into existing and future episodes whenever they strengthen the mystery, witness psychology, or pacing (without forcing them into scenes where they feel artificial).
    - **Canonical Campaign Mechanism Catalog (Debut -> Carried-Forward):**
      - **Episode 01 Debut — Manual Talk-to-Witness Evidence Unlocks (`grantsEvidenceId` on Talk topics):** Gating key physical documents or witness records behind specific manual Talk questions (e.g., questioning Dr. Elena Rostova in the QA Lab). Carried forward across Episodes 02, 03, and 04.
      - **Episode 02 Debut — Prerequisite-Gated Investigation Area Unlocks (`unlockRequiresEvidenceIds` / `unlockRequiresTalkTopicIds` + `unlockDialogue`):** Unlocking new plant rooms only once Alex and Maya uncover an earned story lead, driven by a reactive idle-investigation watcher so natural motivation banter always plays cleanly after tutorials or lab actions (with zero floating `"New Area Unlocked"` toast banners). Carried forward across Episodes 03 and 04 (`c4_seal_shop`, `c4_security_desk`, `c4_locker_corridor`), with backward-compatible `visitedZones` checks for existing saves.
      - **Episode 03 Debut — Zero-Penalty Present Evidence in Investigation (`presentReactions` / `defaultPresentFallback`):** Classic Ace Attorney field confrontation allowing players to show Case File exhibits in **every** investigation room (all witnesses and Maya Patel alike) as soon as the player holds at least one exhibit (zero credibility penalty, warm amber `Show Exhibit` mode, unlockable Character Notes, and story-gated progress beats like convincing Devon Brooks or reassuring Tessa Lindholm). Carried forward non-exclusively across every room in Episodes 01, 02, 03, and 04.
      - **Episode 04 Debut — Interactive Physical Evidence Matching (`PhysicalEvidenceMatch` / `EvidenceMatchModal.tsx`):** Forensic reconstruction workbench where players pair two related exhibits (non-punitive wrong-pair feedback) and physically align interlocking tear edges via touch/pointer drag, compact fine-nudge/tilt controls, or keyboard shortcuts to log a verified match across both exhibits (debuting with `Lockout Tag #LOTO-912` + `Unsigned Threat Slip` in Case 04 Phase 3).
      - **Episode 05+ Guidance:** Debut a fresh non-equipment mechanism suited to the mystery (e.g., timeline/log-sequence reconstruction, multi-witness statement cross-comparison, locked keypad/valve-code deduction, or sealed-room route tracing) while freely reusing Talk-gated handoffs, prerequisite area unlocks, witness field presentations, and physical evidence matching wherever the storyline benefits.
16. **Context-Aware Courtroom Penalty Stances, 3-Beat Serious Pacing & Live-Record Dismissals (All Existing & Future Cases):**
    - **Mandatory Narrative Stance Audit (`penaltyStance`):** Never allow Arthur Sterling to deliver a smug, laughing rivalry taunt after he has withdrawn his defense, sided with Alex, conceded a key point mid-testimony, grown visibly uneasy/solemn, or been cornered in a tense climax. Set `penaltyStance` on every affected `CrossExaminationChallenge` and/or individual `FollowUpStep` (where an active follow-up step overrides its parent testimony):
      - `'rival'` *(default)* — Classic **5-beat** comedic penalty flow (`Alex bluff -> Alex blank -> Maya nudge -> Sterling smug taunt -> Chair Morales overrule & penalty`) for standard adversarial hearings.
      - `'tense'` — Streamlined **3-beat** penalty (`Alex focused claim -> Sterling sweating, cornered pushback with zero laughter -> Chair Morales overrule & penalty`) for cornered climaxes (e.g., Case 03 Testimony 9’s motive follow-up after Mercer’s meltdown).
      - `'solemn'` — Streamlined **3-beat** penalty (`Alex earnest challenge -> Sterling calm, grave, strictly-by-the-record check with zero gloating -> Chair Morales overrule & penalty`) for high-gravity scenes (e.g., Case 04 Hearing 3 `c4_ce8`–`c4_ce11` where Maya notes Sterling is uneasy and not smiling).
      - `'ally'` — Streamlined **3-beat** penalty (`Alex misfired submission -> Sterling stern-ally course correction urging Alex to stay sharp -> Chair Morales overrule & penalty`) whenever Sterling has stepped back or sided with Alex (e.g., Case 02 Testimony 7 after *"Investigator Chen—finish this"*, and Case 04 Testimony 11 Follow-Up Step 2 after Sterling concedes Leo is not the mastermind).
    - **Single-Source Penalty Pipeline (Zero Dead Feedback Blocks):** Never author unused `wrongEvidenceFeedback` arrays on cross-examinations. Customize Chair Morales’s judicial rulings solely through `wrongStatementFeedback` and `FollowUpStep.wrongFeedback`, and drive Sterling’s reaction posture through `penaltyStance`. (Enforced automatically by Hygiene Audit Check #13.)
    - **Live-Record Dismissal Verdict Continuity:** Whenever a witness enters a partial admission or confession mid-hearing (such as Case 02 Testimony 7’s unauthorized-disposal admission or Case 04 Hearing 3’s coerced confession), `getDismissalVerdict(hearingIndex)` MUST reflect the exact open charge standing on the record without spoiling later twists.

---

## 6. Visual, UI, Audio & Local-Only Engineering Rules

1. **100% Local, Zero External Runtime Dependencies:**
   - **Zero** external APIs, **zero** backend servers, **zero** AI SDKs, and **zero** remote CDN URLs (`fonts.googleapis.com`, external image hosts, etc.).
   - Self-host typography via `@fontsource` (`bricolage-grotesque`, `plus-jakarta-sans`, `jetbrains-mono`).
   - Import all portraits, backdrops, and voice/SFX assets via **Vite static ES imports** (`src/data/assets.ts` and `src/utils/audio.ts`) and keep `base: './'` in `vite.config.ts` so `npm run build` emits portable relative `./assets/...` URLs that work intact on both subpath hosts (GitHub Pages) and root domains (Vercel, Netlify, Cloudflare Pages).
   - Keep all media under `src/assets/` non-empty, safely under 10 MB per file, never ignored by `.gitignore`, and never referenced via hardcoded root-absolute `/src/assets/...` or `/assets/...` paths.
   - Persist player state and sequential episode unlocks strictly in `localStorage` (`src/utils/storage.ts`).
2. **Unified Top Navigation Bar & Clean UI:**
   - Keep one unified top navigation bar (no cluttered floating HUD pills, no telemetry/status badges, no `window.alert` / `window.open`).
   - Minimal functional icons only (Lucide icons); maintain zero-pill discipline on metadata.
   - **Forensic Lab Modal (`ForensicHubModal.tsx`)** remembers the player's last active lab tab across opens/closes and scopes lab datasets cleanly per `caseId` and `investigationPhase`.
3. **Exhibit Thumbnail Parity & Zero-Reuse Standard (All Episodes & Future Cases):**
   - **Zero Reuse Across Exhibits:** Every exhibit (`EvidenceItem`) in every episode MUST have its own dedicated, unique `thumbnailUrl` imported statically via `ASSETS` in `src/data/assets.ts` (0% reuse across the campaign). Never fall back to a generic emblem, an empty `thumbnailUrl`, or another exhibit's icon unless the story explicitly depicts the exact same physical item.
   - **3D Model & Story Consistency:** Each thumbnail MUST match the exhibit's actual 3D inspection model silhouette, hardware materials, liquid phase colors, and document board/accent palette (or its exact physical form described in dialogue for `isNoteOnly: true` notes and lab dossiers).
   - **Unified Anime Prop Style:** Square `1:1` (`512×512` local `.jpg`), bold dark anime ink outlines, crisp cel-shading, centered composition with ~15% breathing margin, subtle warm amber backlight on a solid deep midnight-navy `#080D18` backdrop—cleanly legible from `56×56` Case File tiles up to `144×144` Evidence Acquired showcases.
   - **Zero Spoilers on Thumbnails:** Show only the neutral exterior or front side of an object—never draw hidden 3D clues (rear deferral stamps, clear packing tape, brass offset shims, UV fluorescence rings, or secret cash notes) onto the Case File thumbnail.
   - **Clean Slicing Hygiene:** When generating multi-prop contact sheets, slice each cell into standalone local `.jpg` files with zero white/grid border bleed and delete all uncut temporary sheet files before delivery.
4. **3D Evidence Inspector (`EvidenceInspector3D.tsx`) & Mandatory 3D-to-Thumbnail Visual Parity:**
   - **Thumbnails Are the Visual Source of Truth:** Every inspectable 3D model (`src/components/three/case*Models.ts`) MUST faithfully match its Case File anime thumbnail in **3D silhouette, aspect ratio/orientation (portrait vs. landscape vs. circular vs. cylindrical), key hardware trim, and primary color/material palette**—never fall back to a generic flat vertical clipboard when the Case File thumbnail shows a hardcover logbook, spiral notebook, tabbed folder, wide perforated ticket, unrolling strip chart, chamfered lockout tag, or bespoke industrial prop.
   - **Match Form-Factor Archetypes & Materials:** Reuse shared form-factor builders in `src/components/three/exhibitPrimitives.ts` (clipboards with matched clip styles, curled page corners, tabbed folders, hardcover/spiral books, tractor-feed tickets, notched vouchers, unrolling strip charts, torn notes, ribbed/crimp vial caps) and build composite multi-part `THREE.Group` assemblies (`LatheGeometry`, `ExtrudeGeometry`, `TubeGeometry`) for custom hardware and glass vials—matching surface finishes (matte paper, glossy glass, brushed metal, warm brass, colored tabs/straps/padlocks).
   - **Preserve Clues, Legibility & WebGL Hygiene:** Keep every front/back `clueId`, raycast hit zone, camera framing, and spoiler-free initial view intact; apply `SRGBColorSpace` to all procedural canvas textures; provide lightweight `MeshStandardMaterial` fallbacks for software WebGL (`isSoftwareGl`); and dispose every geometry, material, and texture cleanly on unmount.
   - **Mobile 3D Touch-Rotation & Stage Isolation Standard (All Future Cases):**
     - Mount the Three.js WebGL canvas inside an isolated, React-empty `<div ref={canvasMountRef} />` nested inside a `touch-none overscroll-none` stage container, and attach `OrbitControls` to the outer stage wrapper with `controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }` plus a `{ passive: false }` `touchmove` scroll lock so scrollable parent modals (`ForensicHubModal`) never hijack touch drags or fire `pointercancel`.
     - Projected 3D clue pins MUST allow touch/mouse drags that begin on a pin to orbit smoothly—only stationary taps (`<= 12px` touch / `<= 7px` mouse) or keyboard activations select a pin. Keep the camera toolbar wrapper `pointer-events-none` (with `pointer-events-auto` on buttons only), update projected pin positions via refs with zero per-frame React re-renders, and keep compact **Rotate Left / Rotate Right** buttons alongside Zoom, Flip, and Reset controls.
   - **Mathematical 3D Hotspot & Anchor Placement Standard (All Future Cases):**
     - **Never eyeball or hardcode** 3D clue pin coordinates on textured flat surfaces or curved labels, and **never double-apply** `exhibit.group.position` offsets inside `clueAnchors` (because `ThreeExhibitStage` already transforms every anchor by `exhibit.group.matrixWorld`).
     - Always derive flat-sheet hit zones and `clueAnchors` mathematically from painted canvas pixel rectangles via `canvasRectToPlaneLocal()` (setting `isBackFace: true` for Y-flipped back faces and passing any sub-group `rotationZ` / `groupOffset`), and derive curved-cylinder label anchors via `canvasRectToCylinderLocal()` using the exact `radius`, `height`, `meshY`, `thetaStart`, `thetaLength`, and `rotationY` of the label mesh.
     - For bespoke multi-part 3D hardware (valves, springs, gaskets, probes, cartridges, wire tags), anchor every pin directly onto the exact target feature's surface coordinate in local `exhibit.group` space—and when a clue spans both a printed label callout and a physical seal/feature (such as Case 01's Sample Vial `"Lot #84"` and sliced yellow cap), anchor the pin directly onto the printed text while keeping both meshes in `hitTargets`.
5. **Audio (`src/utils/audio.ts`):**
   - Procedural Web Audio synth BGM + bundled voice WAVs (`HOLD IT!`, `OBJECTION!`, `TAKE THAT!`) with consistent per-speaker voice clips; gavel, slam, shock, evidence chime, and credibility shatter SFX. Keep `alex` as the speaker of `HOLD_IT` lines so the voice cue plays reliably.
6. **Cast Portrait & 2×2 Expression Sheet Standard (Shoulder-to-Hair Consistency):**
   - **Every speaking character in `CHARACTERS` (excluding `narrator`) MUST use a `1:1` 2×2 shoulder-to-hair expression sheet (`expressionSheetUrl`)**—**never** a tall `2:3` single portrait (`portraitUrl` only), which square avatars crop tightly at the neck.
   - **Mandatory Sheet Composition:** `1:1` square (`2×2` grid: TL = `neutral`, TR = `confident`, BL = `thinking`/`sweating` with baked sweatdrop, BR = `shocked`/`breakdown`), crisp shoulder-to-hair bust framing showing full upper shoulders and collar/uniform details matching Alex Chen, Maya Patel, and Arthur Sterling, clean dark-navy `#1A2438` background, thin dark quadrant borders (never thick white margins).
   - **Mandatory Calibration:** Set `hasBakedSweatdrop: true` in `src/data/caseData.ts` and add a matching 4-quadrant calibration entry (`tl`, `tr`, `bl`, `br`) in `SHEET_QUADRANT_CALIBRATION` inside `src/components/CharacterPortrait.tsx` so stage portraits, dialogue avatars, Case File profiles, and courtroom cut-ins stay 100% locked from shoulder to hair with zero divider bleed.
7. **Unified Forensic Lab Equipment UI/UX, Zero `X/Y` Counters & Phone-Scrollable Lab Menu (All Future Cases):**
   - **Shared Equipment Primitives:** Every lab instrument (`BenchAssayLab`, `FtirSpectrometerLab`, `GcmsMsdsLab`, `MsdsLibraryView`, `PidBlueprintViewer`, `LabWorkbenchPanel`, and any new Episode 05+ equipment) MUST reuse `LabEquipmentHeader`, `LabCourtroomBanner`, and `LabHelpButton` (`src/components/lab/LabPrimitives.tsx`) inside a flat, single-elevation `flex flex-col gap-3.5` layout—never nested full-bleed dark boxes, mismatched cyan/amber courtroom banners, or inconsistent tutorial button names (always `"How to Use"`).
   - **Zero `X/Y` Progress Counters & Zero Unfound-Clue Hints:** Never display `X/Y` completion counters (such as `(found/total)` on mechanical hardware specimens, `Assays Logged: X / Y`, or `X Sheets · Y Linked`), running finding tallies in equipment headers, or unfound-clue markers (such as `*` on inactive diagnostic lenses) in any lab tool or 3D Evidence Inspector. Only show clean per-item logged state *after* the player discovers or completes that item.
   - **Case-Aware Sample & Reference Labels:** Always pass episode-specific sample and control labels from `CaseDefinition` (`benchSampleLabel`, `benchSpecLabel`, `ftirSampleLabel`, `ftirRefLabel`, `gcmsSampleCode`, `gcmsSpecLabel`) so shared lab tools never leak a previous episode's sample text.
   - **Phone-Scrollable Lab Menu & Inner Switchers:** In `ForensicHubModal.tsx`, phone and narrow viewports MUST keep the modal title and `Close` button on row 1 and place all Lab Menu tabs in a dedicated full-width horizontally swipeable row below (`w-full min-w-0 overflow-x-auto overscroll-x-contain scrollbar-hide touch-pan-x`) with `>= 42px` touch targets, subtle scroll-edge fades, and automatic centering of the active tab. Inner equipment switchers (sub-modes, specimen lists, lens selectors) must likewise scroll cleanly on narrow phone widths without clipping.
8. **Case-Scoped Zero-Credibility Dismissal Verdicts, Cross-Case Name Isolation & Anime Courtroom FX Parity (All Future Cases):**
   - **Mandatory `getDismissalVerdict` Per Episode:** Every episode registered in `src/data/caseRegistry.ts` MUST implement `getDismissalVerdict(hearingIndex): { dialogue, verdictStamp }`, naming **only** the active hearing's witness/defendant and facility without spoiling later twists. Never fall back to Episode 01's dismissal dialogue (`Dr. Elena Rostova` / `Halcyon`) or hardcode `'NOT_GUILTY'` for exoneration episodes (e.g., when defending an innocent client on a coerced confession, zero credibility rules the client `GUILTY`).
   - **Zero Cross-Case Leaks in Shared UI & Tutorials:** Shared tutorials (`src/data/spotlightTours.ts`, `MAYA_*_INTRO_DIALOGUE`), courtroom prompts, and `GameOverView` MUST remain 100% episode-neutral (never hardcoding `Sample #204-B`, `Lot #88`, `Sump Vial #E410-S`, `clean heavy naphtha`, or any episode-specific character or facility name).
   - **Consistent Anime Courtroom FX Language:** Final verdicts (`GUILTY` / `NOT GUILTY`) use the full-screen `AnimeVerdictStage` (gavel strike -> diagonal speedline slash -> skewed manga stamp slams, with `NOT GUILTY` slamming a single wide `"NOT"` slab + dramatic pause before rapidly cascading `"G"` `"U"` `"I"` `"L"` `"T"` `"Y"` -> dual-axis `victory`/`defeat` finale) and cross-examination/case updates (`TESTIMONY_UPDATED` / `EVIDENCE_UPDATED`) use the Diagonal Anime Slash + Kinetic Stamp Lock-In ribbon, keeping heavy `#090D16` ink strokes, Ben-Day halftones, and `prefers-reduced-motion` parity consistent across every episode.
9. **Bespoke 1-to-1 Investigation Zone Backdrops & Calibrated Hotspots (All Existing & Future Cases):**
   - **Zero Zone Backdrop Reuse:** Every investigation zone in Episode 01, Episode 03, Episode 04, and **all future Episodes 05+** MUST have its own dedicated, statically imported `16:9` anime visual novel background in `src/data/assets.ts`. Never reuse another zone's backdrop within the same episode, never borrow another episode's facility backdrop (such as Episode 01's `controlRoomBg` or `qaLabBg`), and never apply `backdropFilterClass` dim/hue/saturation CSS hacks to disguise reused backgrounds. (Legacy Episode 02's intentional time-of-day variants remain grandfathered only.)
   - **Minimum 3 Calibrated Examination Points Per Room:** Every investigation room across Episodes 01–04 and **all future Episodes 05+** MUST provide at least **3 visually calibrated scene examination points (`hotspots.length >= 3`)**, balancing core evidence pickups with atmospheric banter, plain-English engineering flavor, and subtle non-required leads—never ship a 1- or 2-hotspot room. (Enforced automatically by Hygiene Audit Check #12.)
   - **Art & Hotspot Calibration:** Generate bespoke zone scenes with zero characters, zero garbled text, and clear prop staging matching the zone's timestamp lighting; inspect every generated backdrop directly and calibrate each hotspot's `xPercent`/`yPercent` onto its exact painted prop.

---

## 7. Mandatory Pre-Delivery Audit Checklist

Run every item below before delivering any new episode or content update:

### A. Spoiler, Pacing-Leak, Meta-Language & Non-Tutorial Highlight Grep
```bash
grep -rnIE "surprise witness|stand-out witness|Statement added|Motive showdown|3D Inspector|Bench Assays tab|FTIR tool|GC-MS tab|preliminary|\b(final|last|closing)\s+(session|hearing|testimony|cross-examination|stand|statement|round|account|witness|confrontation|phase|trial)\b" src/data/
grep -rn "highlightTerms" src/data/
```
- Spoiler/pacing/meta grep must return **0 player-facing matches** (comments included—keep even code comments clean; enforced automatically by Hygiene Audit Check #2).
- `highlightTerms` grep must return matches **only** inside tutorial briefings (`MAYA_*_TUTORIAL`, `MAYA_*_INTRO_DIALOGUE`, and `spotlightTours.ts`)—**0** matches on witness testimonies or regular story dialogue.

### B. Zero External Runtime URLs Check
```bash
grep -rnIE "https?://" src/ index.html | grep -v "xmlns" | grep -v "w3.org"
```
- Must return **0 runtime asset/CDN/API URLs**.

### C. Episode Parity Count Verification (Example for `case03Data.ts`)
Verify counts match the episode's cast, zone, and cross-examination design:
- `introducesCharacterId:` count == total new characters in `profileOrder` (Case 03: **6**).
- `transitionTag:` count == total cross-examinations (Case 03: **9**).
- `shout: 'HOLD_IT'` count == total `pressDialogue:` blocks (Case 03: **26**).
- `shout: 'TAKE_THAT'` count == total `followUpSteps` entries (Case 03: **5**).
- Zone `style: 'timestamp'` count == total investigation zones (Case 03: **6** zones + prologue + 3 lobbies + 2 corridor intermissions + epilogue = **13** total).
- Every first-time witness CE opens with Chair Morales (`speakerId: 'judge'`, `sfx: 'gavel'`) requesting full name and role.
- Every `followUpSteps` trigger across the episode is immediately preceded by witness/counsel pushback + an explicit Chair Morales (`speakerId: 'judge'`, `sfx: 'gavel'`) prompt before the tool modal opens.
- Every `postTestimonyChat` block is a 2-line emotion-focused Maya & Alex exchange with zero exhibit/statement/mechanic spoilers, and zero duplicate prompts appear across `followUpSteps.successDialogue` -> `intermissionAfter` -> next `introDialogue`.
- Every `wrongStatementFeedback` block is spoken by Chair Morales (`speakerId: 'judge'`, `sfx: 'gavel'`) with zero target-statement spoilers (0 Maya spoiler hints on wrong objections).
- No `wrongEvidenceFeedback` or `followUpSteps.wrongFeedback` line gives away the required exhibit name, peak/ppm, wavenumber, bench assay title, or MSDS sheet title.
- **Cross-Examination Pacing Ratio:** Press-to-Add count is **40%–50%** of the episode's cross-examinations, CE 1 is Direct, every Press-to-Add CE has **>=3 upfront visible statements**, every `unlocksStatementId` matches an `unlockedByPressStatementId` pair with `TESTIMONY_UPDATED` + `sfx: 'chime'`, and **0** Direct CEs contain orphan `TESTIMONY_UPDATED` shouts.
- **Whole-Episode Story-Harmony Dialogue Audit:** Verify all timestamps, timeline spans, hearing recess/suspension wording, character titles/backstories, dynamic next-step hints (zero unfound-clue label leaks), and progressive `mayaHints` harmonize end-to-end across Prologues, Investigation zones, Hearings, Intermissions, Verdicts, and Epilogues.
- **Classic 1–2 Sentence Dialogue Box Pacing:** Confirm every non-timestamp `DialogueLine`, every `TestimonyStatement`, every courtroom penalty template, and every Maya spotlight tutorial card obeys the 1–2 sentence / <= 130-char pair ceiling (enforced automatically by Hygiene Audit Checks #11 & #13 and protected at runtime by `normalizeDialogueQueue`).
- **Context-Aware Courtroom Penalty Stances & Live-Record Dismissals:** Audit every testimony and individual `FollowUpStep` for shifts in Sterling’s alliance or courtroom mood and set `penaltyStance` (`'tense'`, `'solemn'`, or `'ally'`) wherever default `'rival'` comedy taunts would break continuity; verify **0** dead `wrongEvidenceFeedback` blocks exist and confirm `getDismissalVerdict(hearingIndex)` matches any mid-hearing admission or confession on the record.
- **Cumulative Non-Exclusive Signature Mechanisms:** Confirm the episode debuts at least one distinct, story-fitted non-equipment mechanism beyond new lab instruments, and reuses earlier campaign mechanisms (Talk-gated evidence handoffs, prerequisite area unlocks with `unlockDialogue`, zero-penalty witness field presentations, physical evidence matching) wherever they strengthen the investigation without breaking legacy saves.

### D. Exhibit Thumbnail Zero-Reuse, Coverage & 3D Silhouette Parity Check
Run a quick static and visual check across `src/data/caseData.ts`, `src/data/case02Data.ts`, `src/data/case03Data.ts`, `src/data/case04Data.ts` (and any new episode data file):
- Every `EvidenceItem` across all episodes defines a non-empty `thumbnailUrl: ASSETS.prop...`.
- **0 duplicate `thumbnailUrl` references** across all exhibits in the campaign.
- **0 leftover uncut `prop_sheet_*.jpg`** master sheets in `src/assets/images/`.
- **100% 3D Model <-> Thumbnail Shape & Material Parity:** Side-by-side visual audit confirms every inspectable 3D exhibit matches its Case File anime thumbnail in 3D silhouette, orientation, hardware attachments (clips, tabs, rings, caps, flanges, padlocks), and primary color/material finishes—while keeping all hidden 3D clues off the neutral thumbnail and clearly inspectable in 3D.
- **Mobile 3D Touch Rotation & Mathematical 3D Hotspot Accuracy:** Confirm 1-finger touch drag orbiting, 2-finger pinch zoom/rotate, drag-over-pin orbiting, and Rotate Left/Right controls work smoothly inside scrollable mobile modals with zero scroll hijack; confirm every flat-sheet and curved-label 3D clue pin is derived via `canvasRectToPlaneLocal()` / `canvasRectToCylinderLocal()` directly onto its painted text/callout, and every hardware clue pin sits cleanly on its target feature in local `exhibit.group` space (with zero double-applied `group.position` offsets).

### E. Portrait Framing, Opening Variety & Rivalry Epilogue Check
- **100% Expression Sheet Coverage:** Every speaker in `CHARACTERS` (except `narrator`) defines `expressionSheetUrl` (no `portraitUrl`-only characters) AND has a `SHEET_QUADRANT_CALIBRATION` entry in `src/components/CharacterPortrait.tsx`.
- **Zero Narrative `Case Record` Lines Game-Wide:** Every episode's `PROLOGUE` starts with `style: 'timestamp'` with a distinct opening scene style compared to the previous episode, and the entire game contains **0** non-timestamp `speakerId: 'narrator'` lines or `style: 'callout'` narration boxes (enforced by Hygiene Audit Check #7).
- **Mandatory Rivalry Epilogue:** Every episode's `EPILOGUE` includes at least one Arthur Sterling (`speakerId: 'sterling'`) rivalry dialogue exchange.

### F. Unified Lab Equipment UI/UX, Zero `X/Y` Counter & Mobile Tab Scroll Check
- Confirm every lab equipment view uses `LabEquipmentHeader`, crimson `LabCourtroomBanner`, red `Present` CTAs, uniform `"How to Use"` tutorial triggers, and episode-accurate sample/reference labels from `caseRegistry.ts`.
- Confirm **0** `X/Y` progress counters (`({found}/{total})`, `X / Y`, running finding tallies) or unfound-clue hints (`*`) appear anywhere in lab equipment or 3D inspection views.
- Confirm the Forensic Lab menu tab bar scrolls horizontally end-to-end on phone viewports (`375px`–`430px`) with zero clipped tabs.

### G. Cross-Case Isolation, Unique Zone Backdrops & GitHub Asset Portability (`npm run audit:hygiene`)
- Confirm every episode defines `getDismissalVerdict` in `src/data/caseRegistry.ts`, `src/App.tsx` never imports Episode 01's dismissal helper directly, shared tutorials/UI contain zero episode-specific names or sample codes, and no episode data file leaks character or facility names from another episode.
- Confirm every investigation zone in Case 01, Case 03, Case 04, and every new Episode 05+ defines a 100% unique `backdropImage` with zero cross-zone reuse, zero cross-episode borrowing, and zero `backdropFilterClass` CSS dim/tint hacks.
- Confirm every investigation room across all episodes defines at least **3 visually calibrated scene examination points** (`hotspots.length >= 3`, enforced automatically by Hygiene Audit Check #12), confirm every `penaltyStance` override is valid with **0** dead `wrongEvidenceFeedback` arrays (Check #13), and confirm all player-facing UI, registry, curtain, lab, and routine case copy obeys the Canonical Terminology Glossary with **0** synonym regressions (Check #14).
- Confirm `vite.config.ts` retains `base: './'`, `.gitignore` never excludes `src/assets/`, every local asset is non-empty and under 10 MB, and zero hardcoded root-absolute `/src/assets/` or `/assets/` string paths exist.
- Run `npm run audit:hygiene` and confirm all 14 automated checks pass with 0 violations.

### H. Build & Type/Lint Check
- Always co-execute **`compile_applet`** and **`lint_applet`** together before finishing the turn; both must exit cleanly with zero errors.

### I. New-Case Asset & GitHub Deployment Checklist (Case 05+)
Follow these steps on every new case before pushing to GitHub and deploying:
1. **Save All New Media Locally:** Place every new bespoke `16:9` zone backdrop, `1:1` 2×2 cast expression sheet, `1:1` exhibit thumbnail, and any new `.wav` shout/audio clip directly inside `src/assets/images/` or `src/assets/audio/`. Verify every file is non-empty (`> 0 bytes`), safely under `10 MB` per file, and has zero leftover uncut contact sheets or unused assets.
2. **Use Static ES Imports Only:** Register every new image in `src/data/assets.ts` (`ASSETS`) and every new audio file in `src/utils/audio.ts` via relative ES imports. Never reference assets via external `http://`/`https://` URLs or hardcoded root-absolute `/src/assets/...` or `/assets/...` string paths.
3. **Wire Case Isolation & Hygiene Audit Coverage:**
   - Implement `getDismissalVerdict(hearingIndex)` for the new case in `src/data/caseRegistry.ts` (matching any mid-hearing admissions or confessions on the record), and assign `penaltyStance` (`'tense'`, `'solemn'`, or `'ally'`) on every testimony or `FollowUpStep` where Sterling shifts out of default `'rival'` posture.
   - Add the new case entry to `EPISODE_FILES` (leaving `enforceUniqueZoneBackdrops: true`) and add its cast/facility names to `EPISODE_SIGNATURES` inside `scripts/audit-hygiene.mjs` so all 14 automated checks (including `>= 3` examination points per room, courtroom penalty stance hygiene, and canonical terminology consistency) guard the new case automatically.
4. **Preserve Portable Build & Git Tracking:** Keep `base: './'` in `vite.config.ts`, keep `@fontsource/*` fonts self-hosted, and ensure `.gitignore` never ignores `src/assets/`, `.jpg`, `.png`, `.webp`, or `.wav` files.
5. **Run the Pre-Push Verification Gate:** Run `npm run audit:hygiene` (all 14 checks green with 0 violations), `compile_applet`, and `lint_applet`, then confirm `dist/index.html` emits relative `./assets/...` script and stylesheet URLs so the deployment stays intact on both GitHub Pages subpaths and root-domain hosts (Vercel, Netlify, Cloudflare Pages).

---

## 8. Known Audit Gaps & Optional Future Polish

- **Case 03 Bespoke Scrubber Backdrops (Completed):** All 6 Case 03 plant zones (`c3_scrubber_deck`, `c3_control_room`, `c3_caustic_sump`, `c3_scrubbing_lab`, `c3_director_annex`, `c3_stack_perimeter`) and the Case 03 prologue now use dedicated 16:9 anime visual novel illustrations progressing from June 08 dawn (`06:35 AM`) to golden hour (`05:10 PM`), with zero CSS hue-rotate hacks and all 13 examination hotspots calibrated directly onto their painted props.
- **Campaign-Wide Zero-Reuse Exhibit Thumbnails (Completed):** All 32 exhibits across Episodes 01 (9), 02 (10), and 03 (13) now use 32 unique, spoiler-free, 3D-consistent and story-matched anime prop thumbnails (6 retained Episode 01 originals + 26 new bespoke icons), with `isNoteOnly: true` preserved on all 4 Case 03 conversation notes.
- **Natural Character Introductions & Mystery Nameplates (Completed):** Rewrote investigation introductions across Episodes 01, 02, and 03 to replace stiff name-and-title roll-calls with natural Alex-and-Maya scene openers, mid-action encounters (including Dr. Elena Rostova startling Maya in the QA Lab and Tessa bumping into Maya on the Scrubber Deck), and `speakerNameOverride: '???'` pre-intro nameplates.
- **Campaign-Wide Courtroom Continuity, Follow-Up Lead-Ins & Bench Chat Polish (Completed):** Audited and polished all 22 testimonies across Episodes 01, 02, and 03 so every follow-up window (`P&ID`, `GC-MS`, `FTIR`, `MSDS`, `Assays`, `Motive`) has witness/counsel pushback + an explicit Chair Morales gavel lead-in, all 22 `postTestimonyChat` blocks are 2-line emotion-focused zero-spoiler Maya & Alex exchanges, all between-testimony intermissions and witness swaps flow smoothly without duplicate prompts, and Episode 03's Session 2 warrant recess and corridor bridge are fully earned.
- **Full-Cast 2×2 Portrait Alignment, Varied Episode Openings & Rivalry Epilogues (Completed):** Upgraded all 5 Episode 04 characters (`alvarez`, `takahashi`, `lindqvist`, `castellanos`, `gallagher`) to `1:1` 2×2 shoulder-to-hair expression sheets matching Alex, Maya, and Sterling, audited and calibrated all 21 cast members in `SHEET_QUADRANT_CALIBRATION`, removed `Case Record` callout introductions in favor of 4 distinct opening scene styles across Episodes 01–04, and added Arthur Sterling Courthouse Corridor rivalry epilogues to Episodes 03 and 04.
- **Campaign-Wide Cross-Examination Pacing Rebalance & Story-Harmony Dialogue Audit (Completed):** Rebalanced all 33 cross-examinations across Episodes 01–04 to **15/33 Press-to-Add (45.5%)** (`Ep 01: 3/6`, `Ep 02: 3/7`, `Ep 03: 4/9 + 1 Press-All`, `Ep 04: 5/11`) with CE 1 Direct and >=3 upfront statements on every Press-to-Add testimony, plus a full story-harmony and zero-spoiler dialogue audit across all four episodes (including fixing Episode 03's 12:15–12:35 AM coffee-break timeline, harmonizing Episode 01/02 hearing recess wording and timestamps, and scrubbing dynamic clue/answer spoilers).
- **Campaign-Wide 3D Exhibit Silhouette & Material Parity (Completed):** Reshaped and re-materialized all 29 inspectable 3D models across Episodes 01–04 (`case01Models.ts`–`case04Models.ts` + reusable form-factor builders in `exhibitPrimitives.ts`) so every 3D object matches its Case File anime thumbnail in silhouette, aspect ratio, hardware trim, and color/material finish while keeping every `clueId` and hit zone intact, and codified the parity gate in Sections 6 & 7 for all future episodes.
- **Unified Forensic Lab Equipment UI/UX, Zero `X/Y` Counters & Phone-Scrollable Lab Menu (Completed):** Introduced shared `LabEquipmentHeader`, `LabCourtroomBanner`, and `LabHelpButton` primitives (`src/components/lab/LabPrimitives.tsx`), harmonized all 6 lab tools plus `EvidenceInspector3D` to one consistent flat header/card/crimson-courtroom-banner system with case-aware sample labels, stripped all `X/Y` progress counters and unfound-clue `*` markers across every lab instrument, upgraded `ForensicHubModal.tsx` to a full-width swipeable Lab Menu tab row below the header on phones, and codified these standards in Sections 6 & 7 for all future cases.
- **Case 04 Bespoke Zone Backdrops & Automated Unique-Backdrop Guardrail (Completed):** Generated three bespoke 16:9 anime visual novel backgrounds for Case 04's previously reused zones (`c4_seal_shop`, `c4_security_desk`, `c4_locker_corridor`) so all 6 Case 04 zones have unique art, removed the `backdropFilterClass` dim workaround on `c4_locker_corridor`, calibrated all 5 hotspots onto their painted props, and added automated Check #9 in `scripts/audit-hygiene.mjs` plus Section 6/7 rules to enforce 1-to-1 unique zone backdrops for Case 04 and all future episodes.
- **Local Asset Integrity & Portable GitHub Deployment (Completed):** Verified all 97 local images and audio clips (~38.8 MB total, zero external runtime URLs, unignored in `.gitignore`) plus self-hosted `@fontsource` fonts, configured portable relative `base: './'` in `vite.config.ts` so `dist/index.html` emits `./assets/...` URLs for both GitHub Pages subpaths and root-domain hosts, added automated Check #10 in `scripts/audit-hygiene.mjs`, and added the Episode 05+ New-Case Asset & GitHub Deployment Checklist in Section 7I.
- **Zero-Spoiler Pacing Language Scrub & Guardrail (Completed):** Replaced all 21 pacing-spoiler references (`"final session"`, `"final hearing"`, `"final testimony"`, `"final cross-examination"`, `"final stand"`, `"final statement"`, `"final account"`, `"one last cross-examination"`) across Episodes 01–04 dialogue, timestamp cards, transition tags, and readiness hints with neutral session/hearing labels (`Session 3`, `Hearing 3`, `recalled cross-examination`), codified the rule in Sections 1, 2, and 7A, and blocked these patterns automatically in Hygiene Audit Check #2.
- **Campaign-Wide Mobile 3D Touch-Rotation & Mathematical Hotspot Realignment (Completed):** Fixed mobile 3D orbiting across all exhibits by isolating the WebGL mount div, locking modal touch-scroll with `touch-none overscroll-none` + `{ passive: false }` `touchmove`, attaching `OrbitControls` to the full stage with drag-forwarding clue pins, moving marker projection to zero-rerender refs, and adding compact Rotate Left/Right controls; added `canvasRectToPlaneLocal()` and `canvasRectToCylinderLocal()` helpers in `exhibitPrimitives.ts` and realigned all misaligned 3D clue pins across Cases 01–04 (including anchoring Case 01 Sample Vial's pin directly onto `"Lot #84"` while keeping the sliced cap tappable), and codified both standards in Sections 6.4 and 7D for Episode 05+.
- **Campaign-Wide Classic 1–2 Sentence Dialogue Box Pacing (Completed):** Split 595 dense multi-sentence dialogue boxes across Episodes 01–04 into crisp 1–2 sentence beats (keeping one-shot shouts/SFX on opening beats, character intros on name-reveal beats, balanced `( ... )` wrappers on thoughts, and filtered tutorial highlights), tightened all 12 long witness testimony statements, wrong-presentation penalty templates, and Maya spotlight tutorial cards, wired an idempotent runtime normalizer (`src/utils/dialoguePacing.ts`) into both `startDialogue` and in-lab commentary queues, and codified the standard in Section 2, Section 7, and automated Hygiene Audit Check #11 for all future episodes.
- **Campaign-Wide Cumulative Non-Exclusive Signature Mechanisms (Completed):** Debuted zero-penalty **Present Evidence in Investigation** in Case 03 (including Phase 3 readiness gating on reassuring Tessa Lindholm at Stack Perimeter) and expanded it across **every** investigation room in Cases 01–04 (including Samir Okafor in Case 02 and Maya Patel in Cases 01 and 04, shown whenever the player holds at least one exhibit) with unlockable Character Notes and polite fallbacks; removed the floating `"New Area Unlocked"` toast banner completely and upgraded **Prerequisite-Gated Area Unlocks** (`c4_seal_shop`, `c4_security_desk`, `c4_locker_corridor`, plus Cases 02–03) to a reactive idle-investigation watcher so `unlockDialogue` always fires cleanly after tutorials and lab actions; debuted **Interactive Physical Evidence Matching** (`EvidenceMatchModal.tsx`) in Case 04 Phase 3 to pair and physically align the jagged tear edges of `Lockout Tag #LOTO-912` and the `Unsigned Threat Slip`; and codified the permanent non-exclusive debut + carry-forward rule in Section 5.15 and Section 7C for Episode 05+.
- **Campaign-Wide Investigation Room Examination-Point Parity & Minimum-Density Standard (Completed):** Audited all 21 investigation rooms across Cases 01–04 and added 12 visually calibrated scene examination points across the 10 sparse rooms in Case 03 (`+5`: `13 -> 18`, 3/room) and Case 04 (`+7`: `11 -> 18`, 3/room) delivering atmospheric banter, plain-English engineering flavor, and subtle non-required leads without altering readiness gates; codified the permanent `>= 3` examination points per room requirement in Sections 6.9, 7G, and 7I and enforced it automatically via Hygiene Audit Check #12 in `scripts/audit-hygiene.mjs`.
- **Campaign-Wide Context-Aware Courtroom Penalty Stances & Dialogue Streamlining (Completed):** Audited all 33 cross-examinations and follow-up steps across Cases 01–04, introduced `CourtroomPenaltyStance` (`'rival' | 'tense' | 'solemn' | 'ally'`) with step-level `FollowUpStep` overrides and streamlined 3-beat serious penalties (`src/utils/wrongPresentationDialogue.ts`), wired `'ally'` onto Case 02 Testimony 7 (`c2-h7`) and Case 04 Testimony 11 Step 2 (`c4_ce11`), `'tense'` onto Case 03 Testimony 9’s motive follow-up (`c3_ce_9`), and `'solemn'` across Case 04 Hearing 3 (`c4_ce8`–`c4_ce11`), aligned Case 02 Testimony 7’s dismissal verdict with the open willful-endangerment charge, removed all 33 dead `wrongEvidenceFeedback` arrays across Cases 01–04, codified the permanent rule in Section 5.16 and Sections 7C/7G/7I for Episode 05+, and added automated Hygiene Audit Check #13 in `scripts/audit-hygiene.mjs`.
- **Whole-Game Canonical Terminology Audit, Future-Case Standard & Start Fresh Confirmation Dialog (Completed):** Standardized player-facing terminology across all menus, curtains, timestamps, lab tools, Case File, spotlight tutorials, and Cases 01–04 (`Case` everywhere instead of `Episode`, `CSB Safety Hearing` & `Hearing Room` instead of `Disciplinary Hearing` / `Hearing Chamber` / `Inquiry`, `Evidence` in investigation/Case File/3D/matching with `Exhibit` reserved for formal courtroom submissions, `3D Evidence Inspector` / `Inspect in 3D`, `MSDS Library`, `Bench Chemical Assays` / `Bench Assays`, and `Lab Workbench`) while preserving intentional dramatic speech exceptions; codified the permanent Canonical Terminology & Anti-Synonym Standard + Glossary Table in Section 2 and added automated Hygiene Audit Check #14 in `scripts/audit-hygiene.mjs`; and replaced the double-tap New Case overwrite bar in `MainMenuFlow.tsx` with a dedicated, accessible **Start Fresh?** confirmation dialog displaying saved checkpoint context alongside explicit `Cancel` and `Start Fresh` buttons.
- **Internal Code Comments:** If touching `src/data/case02Data.ts` in a future pass, keep comments clean of phrases like `"Motive Showdown"` so even developer-side greps stay spotless.
