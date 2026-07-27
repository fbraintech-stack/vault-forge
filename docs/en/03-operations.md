---
title: Operations — the vault's executable procedures
tipo: doc-operacional
publico-alvo: AI agent that operates a Memex vault day to day
---

> 🇧🇷 Portuguese version: [`03-operacoes.md`](../pt-BR/03-operacoes.md)

# 03 — Operations

> **What this file is.** The execution manual. Every canonical operation is written as a procedure: **input → numbered steps → output → what to record in the log**.
> **When to read it.** Every time you are about to run an operation. Do not improvise the steps — they exist because each one covers a known failure mode.
> **Convention.** Operations are invoked with the `*` prefix (e.g. `*ingest`). **Passive capture** (§10) runs with no command at all and is the system's most frequent operation.

---

## 0. Summary table

| Command | What it does | Typical cadence |
|---|---|---|
| `*ingest <source>` | Processes a raw source and integrates it into the wiki | Per source received |
| `*query <question>` | Answers from the wiki, with citations, and archives the answer | On demand |
| `*lint` | Health-check of the graph | **Scheduled**, weekly or monthly |
| `*new <type> <name>` | Creates a page from a template | On demand |
| `*salva [<type>:] <content>` | Surgical capture straight into a page | On demand |
| `*processa-inbox [YYYY-MM-DD]` | Drains the daily's quick inbox | Daily or weekly |
| `*triar <request>` | Triages an external request: accept / negotiate / reject / queue | Per request received |
| `*panorama` | Reviews and updates the declarative dashboards | After introducing a new type or layer |
| `*resumo-semana` | Generates the weekly summary from the log | Weekly |
| `*synthesize` | Sweeps the wiki looking for a recurring theme with no page | Monthly |
| `*audit` | Audits the architecture against the contracted scope | Quarterly or on demand |
| `*save` | Distills the **whole work session** and routes it to its destinations in the vault | At the end of every session |
| `*save --parcial` | Checkpoint in the middle of a long session, without ending it | Every ~2h of session |
| *(no command)* | **Passive capture** in the daily | Continuous |

**Universal rule:** every operation that changes the vault ends with an entry in `log.md`. No exceptions. The format is in `04-conventions.md`.

---

## 1. `*ingest` — a raw source becomes integrated knowledge

**Input.** A file deposited in `06-Fontes-Raw/{categoria}/`, plus the ingestion request. (Or autonomous detection of a new, not-yet-ingested file.)

**Preconditions (check before starting):**
- The file is **inside** `06-Fontes-Raw/`. If it is outside, move it there **first** — that is the only move allowed, and only before the first commit.
- If it is a PDF, audio or video: transcribe/extract **first** and deposit the transcript as `.md` next to the original, also in `06-Fontes-Raw/`. The original raw file stays.

**Steps:**

1. **Read the source in full.** Do not sample. Do not summarize without having read the entire text.
2. **Present the key points to the human in chat and wait for confirmation.** This step is mandatory and cannot be skipped for sources containing contractual, financial or decision data. It validates your interpretation **before** it contaminates N pages.
3. **Create the source page** in `06-Fontes-Raw/{categoria}/`, from the `Fonte.md` template:
   - frontmatter: `categoria`, `formato`, `autor`, `url`, `data-publicacao`, `data-ingest`, `status: ingerida`
   - body: one-sentence summary (`> [!quote]` callout) · numbered key points · notable quotes · list of wiki pages touched · contradictions detected · open questions
   > ⚠️ **The source page is born complete.** After the first commit the physical veto prevents altering it.
4. **Touch the relevant wiki pages — normally 5 to 15.** Work through them in this order:
   - anchor entities mentioned → `01-…`
   - people mentioned → `02-Pessoas/` (create a page if the person is new)
   - affected workstream artifacts → `03-…`, `04-…`
   - theoretical concepts → `05-Conhecimento/`
   - if there is a corresponding meeting → update the page in `12-Reunioes/` and fill in the `transcricao_link:` field
5. **Rewrite, don't stack.** If the new source contradicts or supersedes what is written, **rewrite that passage of the page**. Tacking an errata paragraph onto the end is an execution failure.
6. **Reconcile contradictions** using the tie-breaking rule: recency → authority → record both versions with a `> [!warning] Divergência` callout linking both sources.
7. **Insert bidirectional wikilinks.** Every cited entity that has a page becomes `[[Link]]`; and the entity's page gains a mention of the new source.
8. **Update `index.md`** if pages were born — with a rich descriptive line, not just the name.
9. **Append to `log.md`.**

**Output:** 1 source page + 5 to 15 updated wiki pages + `index.md` + `log.md`.

**Log:** `## [YYYY-MM-DD] ingest | {source title} — {what changed in the wiki}` + a paragraph listing the pages touched.

**Acceptance criterion:**
> An ingest that touched **only** the source page has failed — the source was archived, not integrated. If it touched fewer than 5 pages, justify that explicitly in the body of the log entry.

**Failure modes to avoid:**
| Failure | Symptom |
|---|---|
| Silent ingest | Wrote 12 pages without showing anything to the human first |
| Shallow ingest | Only created the source page |
| Stacking ingest | Added a paragraph at the end instead of rewriting the wrong passage |
| Orphan ingest | Created pages with no inbound wikilink — invisible in the graph |

---

## 2. `*query` — ask the wiki and archive the answer

**Input.** A question about the domain.

**Steps:**

1. **Read `index.md` first.** Always. It tells you which pages to go after. **Never start from the model's memory.**
2. **Read the identified pages in full.** Not partially, not by snippet search — the synthesis depends on the complete context.
3. **If the index does not cover the question:** search by content across the vault, and record the index gap as a finding for the next `*lint`.
4. **Synthesize with citations.** Every claim carries the `[[wikilink]]` of the page or source that backs it. A claim with no backing in the vault must be explicitly marked as *"not recorded in the vault"*.
5. **Choose the output format** according to the nature of the answer: prose, comparison table, diagram, or a new dashboard if the answer is structural.
6. **Archive answers with lasting value as a new page.** Comparisons, analyses, findings and reasoned decisions **do not die in the chat**. Trivial questions ("what's the status of X?") do not produce a page.
7. **Update `index.md`** if you archived.
8. **Append to `log.md`.**

**Output:** an answer in chat + (conditionally) a newly archived page.

**Log:** `## [YYYY-MM-DD] query | {condensed question} — {conclusion in half a line}`

**Acceptance criterion:** no claim in the answer without a citation or without an explicit mark that it is not recorded.

---

## 3. `*lint` — health-check of the graph

**Input.** The command, or a scheduled trigger.

> **Schedule this operation.** On-demand maintenance is maintenance that never happens. Vaults rot in silence. Minimum cadence: monthly; recommended: weekly.

**Steps:** sweep the vault checking, in this order:

| # | Check | What to look for | Action |
|---|---|---|---|
| 1 | **Contradictions** | Two pages asserting incompatible things | Reconcile by recency/authority; if unresolved, `> [!warning] Divergência` callout + cross-link **on both** |
| 2 | **Stale claims** | A claim superseded by a more recent source | Rewrite the claim; note the date it was superseded |
| 3 | **Orphan pages** | No backlinks at all | Suggest connections, or propose archiving |
| 4 | **Concept without a page** | A recurring term that never became a note | Create a stub in `05-Conhecimento/` and list it in the report |
| 5 | **Missing cross-references** | An entity cited in plain text while having a page | Insert the wikilink |
| 6 | **Inconsistent frontmatter** | `type:` that does not match the template; missing required field; `status:` outside the vocabulary | Normalize |
| 7 | **Data gaps** | An unbacked claim that would warrant research | List as pending (do not invent the data) |
| 8 | **Pages invisible in dashboards** | A page with no frontmatter at all | Add the minimum frontmatter |
| 9 | **Schema amendments** | A recurring pattern not written in `AGENTS.md` | **Propose the amendment** to the human |

**Output:** a report with the findings **and the proposed next steps**, grouped by severity. Mechanical fixes (5, 6, 8) may be applied directly; the rest are proposals.

**Log:** `## [YYYY-MM-DD] lint | {N} findings — {summary}` + a body with the list.

---

## 4. `*new <type> <name>` — create a page from a template

**Input.** A type (it must exist in `00-Sistema/Templates/`) and a name.

**Steps:**

1. Resolve `<type>` → `00-Sistema/Templates/{Tipo}.md`. If it does not exist, **stop** and ask whether the template should be created (a schema decision, not a content one).
2. Determine the destination folder from the **type→folder map** in `AGENTS.md`.
3. Check whether a page with that name or a close synonym already exists. If it does → **update the existing one**, do not duplicate.
4. Create the file with the correct naming (see `04-conventions.md`), resolving the template's placeholders:
   - date placeholder → today's date in `YYYY-MM-DD` format
   - title placeholder → the file name
   > ⚠️ If the agent writes the file **outside Obsidian** (via a write tool), the template plugin's placeholders **are not resolved automatically** — the agent has to substitute them by hand, otherwise the page is born with raw syntax in the frontmatter and becomes unreadable to the dashboards.
5. Fill in what is already known. Do not leave the page as an empty form.
6. Insert at least one inbound wikilink from an existing page — a new page with no backlink is born an orphan.
7. Update `index.md`.
8. Append to `log.md`.

**Log:** `## [YYYY-MM-DD] nota | new {type} page: {name}`

---

## 5. `*salva` — surgical capture

**Input.** `*salva: <content>` or `*salva <type>: <content>`.

The difference from passive capture: here the human **wants the page now**, they don't want the content waiting in the daily's inbox.

**Steps:**

1. **Classify the type.** If the human stated it, use it. If not, infer it and state the inference in the final confirmation.
2. **Identify the target page:** does it exist? → update. Does it not? → create.
3. **Apply the type's template**, if it is a new page.
4. **Integrate, don't append.** The content goes into the right section of the page, not as a loose block at the end.
5. **Insert wikilinks** for mentioned entities that have pages.
6. **Update `index.md`** if a page was born.
7. **Append to `log.md`.**
8. **Confirm in 1 sentence:** what was saved and where.

**Log:** `## [YYYY-MM-DD] capture | {title} — saved to [[Page]]`

---

## 6. `*processa-inbox` — drain the daily's inbox

**Input.** `*processa-inbox` (default: today) or with an explicit date.

**Steps:**

1. **Read every entry** in the `## 📥 Inbox rápido` section of the indicated daily.
2. **Classify item by item** into four destinations:
   - **becomes a new page** (it is an entity, concept or artifact)
   - **updates an existing page** (it is a new fact about something already mapped)
   - **becomes a request** (it is an external ask → goes to the request inbox, it does not become a task directly)
   - **stays where it is** (it is a note of the day, with no structural value)
3. **Present the numbered plan before executing.** Mandatory whenever there are items with financial or contractual data or a strategic decision.
4. **Execute:** create/update pages, apply templates, insert wikilinks.
5. **Mark each processed entry** in the daily's inbox with `✅` + the wikilink of the page created or updated. Unprocessed entries stay unmarked — that is what allows reprocessing later without duplicating.
6. **Update `index.md`** if pages were born.
7. **Append to `log.md`.**

**Output:** N pages created/updated + a daily with marked entries.

**Log:** `## [YYYY-MM-DD] processa-inbox | {N} items processed from {daily's date}`

**Acceptance criterion:** no item may leave the inbox without a recorded destination. An item with no destination = information that fell into the void.

---

## 7. `*triar` — triaging an external request

**Input.** A card in `11-Inbox-Demandas/` with `status: nova`.

**Entry vetoes (check BEFORE triaging):**

| ID | Condition | Action |
|---|---|---|
| V-INBOX-01 | Card with no `solicitante:` in the frontmatter | **VETO.** Do not triage. Ask who requested it. |
| V-INBOX-02 | Card with no verbatim transcription of the request | **VETO.** Without the literal source, triage becomes interpretation. |

**Steps:**

1. **Read the verbatim request** — the section containing the transcription without interpretation. Never triage from the summary.
2. **Check vetoes V-INBOX-01 and 02.** Failed → stop and ask for what is missing.
3. **Classify the workstream** it belongs to (or mark it as hybrid).
4. **Suggest the derived card type(s)** among the types available in the domain.
5. **Propose the decision:**
   | Decision | What to do |
   |---|---|
   | **ACCEPT** | Create the card(s) at the destination **and link back** in the "resulting card" field of the request card |
   | **NEGOTIATE SCOPE** | Record the reason and the counterproposal |
   | **REJECT** | Record the reason (out of scope / no return / not clear enough). **The card STAYS in the inbox** — it is never deleted |
   | **QUEUE** | Record the date it will be revisited |
6. **Assign a priority:** critical (blocks operations) · high (direct impact on the outcome) · medium · low.
7. **Update `status:`** from `nova` to `triada` and move the card on the board.
8. **Append to `log.md`.**

**Non-negotiable inbox principles:**
- **Unidirectional flow** — a request never goes back to `nova` once triaged.
- **Append-only** — a rejected request stays on record with its reason (audit trail).
- **Single source of truth** — any external request enters here **before** anywhere else.

**Exit vetoes (check after triaging):**

| ID | Condition | Rationale |
|---|---|---|
| V-INBOX-03 | A request marked "accepted" with no derived card linked | The flow breaks — the request falls into the void |
| V-INBOX-04 | A request sitting more than 7 days with status `nova` | Triage is mandatory within one weekly cycle |

V-INBOX-04 must be **visible in a dashboard** (a computed column flagging "⚠️ triage overdue"), even without automation.

**Log:** `## [YYYY-MM-DD] triagem | {subject} — {DECISION}, priority {level}`

---

## 8. `*panorama` — keeping the dashboards alive

**Input.** The command, or an automatic trigger: **every time a new `type:` or a new layer is introduced into the vault.**

**Steps:**

1. Collect the `type:` values actually in use in the vault.
2. Compare them with the types covered by the dashboards' icon formulas. An uncovered type shows up without an icon → add it.
3. Check that every content layer appears in at least one view.
4. **Check whether any filter points to a renamed folder** — a filter pointing to a nonexistent folder does not error, it just returns empty.
5. Check for pages with no frontmatter (invisible in any dashboard) and fix them.
6. Append to `log.md`.

**Log:** `## [YYYY-MM-DD] nota | dashboards reviewed — {what changed}`

---

## 9. `*resumo-semana` — weekly aggregation from the log

**Input.** The command. It runs the weekly summary script.

**Script algorithm:**

1. Resolve the vault root and locate `log.md`.
2. **Veto:** `log.md` does not exist → error message prefixed with `VETO:` and a non-zero exit code.
3. Define the window: the last 7 days. Compute the ISO week → `YYYY-W##`.
4. **Parse `log.md`** with the regular expression:
   ```
   ##\s+\[(\d{4}-\d{2}-\d{2})\]\s+([\w-]+)\s+\|\s+(.+)
   ```
   → captures (date, type, title).
   > ⚠️ **Use `([\w-]+)`, not `(\w+)`.** `\w` does not match a hyphen: types like `resumo-semana` or `processa-inbox` would be truncated **silently** and would vanish from the summary.
5. Filter the entries inside the window, group them by type, sort them.
6. Render markdown with frontmatter (`type: resumo-semana`, `semana-iso`, `data-inicio`, `data-fim`, `total-entradas-log`) and sections: Statistics · Entries by type (one subsection per type) · Pending items of the week · Next priorities · Log.
7. If the *dry run* flag was passed → print the preview and exit **without writing**.
8. Create the summaries folder if it does not exist.
9. **Back up before overwriting:** move the previous file to `{file}.backup-{timestamp}`.
10. Write in **UTF-8 without BOM**.
11. **Append to `log.md`.**

**Log:** `## [YYYY-MM-DD] nota | resumo-semana {YYYY-W##} generated ({N} entries)`

### 9.1 The five mandatory guardrails for any script in the kit

Every new script must declare and implement:

| # | Guardrail | Implementation |
|---|---|---|
| 1 | **Idempotency** | Running it twice does not corrupt anything — back up before overwriting |
| 2 | **Logging** | Appends to `log.md` at the end |
| 3 | **Manual escape** | A *dry run* flag that shows without writing |
| 4 | **Audit trail** | Backup of the previous file with a timestamp in the name |
| 5 | **Failure mode** | Non-zero exit code with a message prefixed `VETO:` when a precondition fails |

---

## 10. Passive capture — the 3 modes

This is the system's most distinctive mechanism and its highest-volume one. It covers information that arrives **through conversation**, outside any raw source.

### Mode A — Passive (DEFAULT, no command)

> Whenever the human mentions something **factually relevant** — a decision, a data point, a person, a deadline, a number, a contact, an operational observation — the agent **automatically appends** it to the `## 📥 Inbox rápido` section of today's daily.

**Procedure:**

1. Does today's daily exist? No → **create it first**, applying the `Daily.md` template (or `Daily.agent.md` when the agent is the one writing). The `07-Diario/` folder and the template **always exist** — they are irreducible core (`02-architecture.md` §3.1), so this step never fails for lack of a layer: at most the day's file has not been born yet, and creating it is automatic and never asked about.
2. Append to the `## 📥 Inbox rápido` section, in this format:
   ```markdown
   - **{HH:MM}** — {verbatim or lightly condensed content} {[[wikilinks]] where applicable}
   ```
3. **Do not ask. Do not classify. Do not create a page.** It is the raw memory of the day.
4. **Do not log to `log.md`.** Passive capture does not produce a log entry — the volume would make the log useless. The log receives the `*processa-inbox` that drains it later.

**What to capture:** facts, numbers, decisions, names, deadlines, preferences, observations about how something works.
**What not to capture:** small talk, immediate execution requests that leave no fact behind ("run the lint"), and content already recorded elsewhere in the same session.

### Mode B — `*salva` (surgical)

See §5. The human decides that this deserves a page right now.

### Mode C — Active detection (the agent asks first)

When the content is too important to remain a mere inbox line, the agent **asks before saving**. Triggers (the list is parameterizable per project, but these are the core):

- monetary values tied to a contract, product or budget;
- a strategic decision with a date or commitment ("we'll do X by Y");
- a new person with a specific role or contact;
- a scheduled meeting (creates a page in the meetings layer);
- a product/deliverable being defined, or with its scope changed;
- an explicit external request from a stakeholder (goes to the request inbox).

**Question format (use it verbatim):**
> *"This looks like {type}. I want to {action} in {page/location}. Confirm? (y / n / adjust)"*

**Decision table across the modes:**

| Situation | Mode |
|---|---|
| Human mentions a fact in passing | A |
| Human says "save that" | B |
| A fact trips one of the Mode C triggers | C |
| Human deposits a file | `*ingest` |
| A third party makes a request | `*triar` (via the request inbox) |

---

## 11. `*synthesize` — unsolicited synthesis

**Input.** The command, or a scheduled monthly trigger.

An operation that does not exist in the original pattern. It exists because **half the value of a knowledge base is the system telling you "you've mentioned this idea seven times"** — something the human cannot notice on their own.

**Steps:**

1. Sweep the vault (pages + log entries from the last 30 days) looking for:
   - **recurring themes with no page of their own** — a term that appears on N pages but was never defined;
   - **decision patterns** — similar decisions taken repeatedly, suggesting an unwritten implicit rule;
   - **orphan clusters** — groups of pages connected to each other but disconnected from the rest of the graph;
   - **learnings trapped in the case** — situated conclusions that should migrate to `05-Conhecimento/`.
2. **Propose** (do not create automatically) the synthesis pages, with a justification: *"{term} appears on {N} pages since {date} and has no page of its own."*
3. Create the approved ones.
4. Update `index.md` and append to `log.md`.

**Log:** `## [YYYY-MM-DD] nota | synthesize — {N} themes proposed, {M} created`

---

## 12. `*audit` — architecture audit

**Input.** The command. Suggested cadence: quarterly.

The difference from `*lint`: lint audits **the content**; audit audits **the system**.

**Scope:**

| Axis | Question |
|---|---|
| **Gaps** | What does the contracted scope require that the vault does not cover? |
| **Paths into the void** | Where can information get lost? (e.g. an accepted request with no derived card; a meeting with no transcript; a source deposited and never ingested) |
| **Missing vetoes** | Which rule currently depends on discipline and should be blocked by machine? |
| **Automation candidates** | What is done by hand often enough to become a script or a hook? |
| **Stale schema** | What does the vault do in practice that `AGENTS.md` does not describe? |

**Output:** a report with prioritized findings + proposed schema amendments + a veto roadmap.

**Log:** `## [YYYY-MM-DD] nota | audit — {N} gaps, {M} vetoes proposed`

---

## 12.1 `*save` — the work session becomes a record

**Input.** `*save` at the end of the session, or an autonomous trigger once a relevant session has ended. Variant: `*save --parcial` (§12.2).

Every other operation is surgical — one item (`*salva`), one source (`*ingest`), one day (`*processa-inbox`), one fact (passive capture). This is the only one that takes **the whole work session with the AI agent** and turns it into a structured record. Responsible skill: `vault-save`.

**Principle: distill, do not transcribe.** A session is long, full of trial and error and abandoned paths. Saving everything is as bad as saving nothing — it becomes indexed garbage that pollutes search and the graph.

**Preconditions:** `00-Sistema/AGENTS.md` and `log.md` exist; today's date is known with certainty.

**Steps:**

1. **Detect whether the session was already saved (idempotency).** `Grep` today's daily for the marker `<!-- vault-save `. Format:
   ```markdown
   <!-- vault-save sessao:2026-07-26-01 estado:final hora:19:42 log:"## [2026-07-26] save | calendar integration" -->
   ```
   No marker → **CREATE** mode. Marker for the same session → **UPDATE** mode: rewrite the existing blocks in place (daily, the log entry pointed at by `log:`, the RETOMAR block). **Never append a second log entry for the same session.** Marker from another session on the same day → CREATE with an incremented suffix (`-02`).
2. **Distill into five categories.** All five are fixed and always appear; an empty category is declared empty with `—`. **Never invent an item to fill a section.**
   | # | Category | What goes in |
   |---|---|---|
   | 1 | **Decisions** | What was decided **and why** — the why is the part that gets lost |
   | 2 | **What was done** | Files created/changed, commands that changed state, commits, pages touched |
   | 3 | **Pending items** | In queryable task syntax: `- [ ] {action} 📅 YYYY-MM-DD [[Page]]` — never in prose |
   | 4 | **Learnings** | The trap that cost time: symptom → cause → way out |
   | 5 | **Discards** | What was analysed and **rejected**, and why |

   Discards are the most forgotten and among the most valuable: a rejected decision with no record comes back as a "new idea" two months later, and the analysis is paid for twice.

   **Cut rule:** if the agent cannot name the vault file the item will live in, the item does not go in. Left out: the conversation itself, attempts that taught nothing, and raw command output.
3. **Route by destination** — one primary place per block; duplicating across three files produces three versions that drift apart:
   | Destination | What goes there |
   |---|---|
   | Today's daily | category 2 → `## ✅ O que fiz` · 1 (one line per decision) → `## 🧭 Decisões tomadas` · 3 → `## ⏭️ Pendências / próximo passo` · pages → `## 🔗 Páginas tocadas` |
   | `log.md` | **one** entry, type `save` |
   | Affected wiki pages | the content update on the pages **this session changed** — and only those; rewriting the superseded passage, not stacking an erratum at the end |
   | `RETOMAR-{project}.md` | current state + **the next action** (a single, concrete one), at the top |
   | The project's `pipeline/` | **only in multi-agent sessions**: one file per agent/phase with that specialist's complete output + `00-INDICE.md` |
   | `index.md` | one line per new page |

   A decision with evaluated alternatives (1 + 5) does not fit in a daily line: it becomes a `decisao` page (ADR), and the daily keeps only the wikilink. A transferable learning migrates to `05-Conhecimento/`.
4. **Create today's daily if it does not exist**, from `Daily.agent.md`, before writing anything into it. Do not ask — the journal layer is core.
5. **Present the write plan before writing.** A numbered list with file path and verb (`create`/`update`), plus what was **discarded from the record**. Mandatory: a long session produces a lot of writing, and writing without showing is the same defect as a gate that returns a boolean instead of showing what it is about to do. If the human asks for an adjustment, redo the whole plan and show it again.
6. **Write, in this order:** daily → wiki pages → pipeline files → `index.md` → `RETOMAR` → `log.md` → **idempotency marker** on the daily's last line (last, because it is the proof that everything finished).
7. **Confirm in three lines** and ask whether anything else needs recording.

**Output:** updated daily + N wiki pages + `RETOMAR` + 1 log entry + marker.

**Log:** a single entry, type `save`, with six fixed lines:
```markdown
## [YYYY-MM-DD] save | {session title} — {what changed}

**Decisões:** … → [[Page]] · **Feito:** {N} files · {commits} · **Pendências:** {N} with a date
**Aprendizados:** … · **Descartado:** {option} — rejected because {reason} · **Retomada:** `RETOMAR-{project}.md`
```
An empty category gets `—`: a session with no discards and a session where nobody recorded the discards look alike, and the line being there is what tells them apart.

**Vetoes:**

| ID | Condition | Action |
|---|---|---|
| V-SAVE-03 | All five categories came out empty | **VETO** — say there is nothing to record and stop. Do not create a "we talked about X" page. |
| V-SAVE-04 | The plan was not presented | **VETO** — writing without showing is not allowed |
| V-SAVE-05 | A destination falls inside `06-Fontes-Raw/` | **Absolute VETO** — a session is work, not a raw source |
| V-SAVE-06 | An item with no named destination file | **VETO on the item** — cut it or give it a destination |
| V-SAVE-07 | A statement not traceable to the session or the vault | **Partial VETO** — cut the statement |
| V-SAVE-09 | The session already has a marker | Not a veto — switch to UPDATE mode |

**Acceptance criterion:** running `*save` twice in the same session produces **exactly one** set of records. A second run that produced a new log entry failed.

## 12.2 `*save --parcial` — checkpoint without closing

Saves progress in the middle of a long session. Trigger it on your own when the session has passed ~2h, closed an irreversible decision, or the context is about to be cleared.

| | `*save` | `*save --parcial` |
|---|---|---|
| Distillation | 5 categories | 5 categories (the bar does not drop) |
| Plan before writing | Full | Condensed (3-5 lines), still mandatory |
| Daily | All sections | Only `## ✅ O que fiz` and `## ⏭️ Pendências` |
| Wiki pages | Creates and updates | **Only updates what already exists** — a decision still in flight becomes a page born wrong |
| `log.md` | 1 `save` entry | **None** |
| `RETOMAR` | Full block | Only the **next action** line |
| `index.md` | Updates | Untouched |
| Marker | `estado:final` | `estado:parcial` |

**Why the partial does not write to the log:** `log.md` is the timeline of completed operations and feeds `*resumo-semana`. Three checkpoints of one session become three entries, and the week looks three times more productive than it was. The final `*save` finds the `estado:parcial` marker, switches to UPDATE mode, writes **the** log entry and promotes the marker to `estado:final`.

---

## 13. Execution order in a typical session

For an agent starting work in a vault:

```
1. Read 00-Sistema/AGENTS.md          (the rules of this specific vault)
2. Read RETOMAR-*.md if it exists      (where the last session stopped)
3. Read the last ~10 entries of log.md (what happened recently)
4. Make sure today's daily exists — create it if it has not been born yet (the journal layer is core; the day's file is created without asking)
5. → operate (passive capture on the whole time)
6. On wrapping up: *processa-inbox, then **`*save`** — which distills the session and writes the daily (what was done · decisions · **pending items with a date** · pages touched), the affected pages, the log and the RETOMAR in one pass
   (long session: `*save --parcial` every ~2h, without closing it)
```

---

## 14. Universal end-of-operation checklist

Before declaring any operation complete:

- [ ] `index.md` reflects the new pages
- [ ] `log.md` received the entry, in the correct format
- [ ] No new page was left orphaned (no inbound backlink)
- [ ] No new page was left without frontmatter
- [ ] Contradictions found were **resolved**, not merely flagged
- [ ] No file in `06-Fontes-Raw/` was modified
- [ ] The human was told, in 1 to 3 sentences, what changed and where
