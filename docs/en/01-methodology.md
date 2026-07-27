---
title: Methodology — the conceptual model of the LLM-maintained vault
tipo: doc-conceitual
publico-alvo: AI agent that will build or operate a Memex vault
---

> 🇧🇷 Portuguese version: [`01-metodologia.md`](../pt-BR/01-metodologia.md)

# 01 — Methodology

> **What this file is.** The complete mental model of the pattern `vault-forge` implements: an Obsidian vault whose content is written and maintained by an LLM, not by a human.
> **When to read it.** Before anything else. Nothing in files `02`, `03` and `04` makes sense without the four layers and the golden rule defined here.
> **What is NOT here.** The folder tree (see `02-architecture.md`), the operation algorithms (`03-operations.md`) and the writing conventions (`04-conventions.md`).

---

## 1. The thesis in one sentence

> **The human deposits raw material and asks the questions. The LLM turns that material into navigable knowledge. The raw material is never altered.**

This is not "using Obsidian with AI". The difference is structural: the vault is split into **layers with different mutability**, and that difference is enforced by machine (git hook, deny rules), not by user discipline.

Knowledge does not live in the chat, does not live in the model's memory, does not live in a folder of PDFs. It lives in a markdown wiki interlinked by wikilinks, with a **catalog** (`index.md`) and a **timeline** (`log.md`).

---

## 2. The four layers

| # | Layer | Who writes | Mutability | Role |
|---|---|---|---|---|
| 1 | **Raw sources** (`06-Fontes-Raw/`) | Human deposits; LLM only reads | **NEVER modify** — enforced by a pre-commit hook | Ground truth. It is what makes it possible to rebuild everything else if the wiki rots. |
| 2 | **Wiki** (numbered content layers) | **The LLM, entirely** | Free — the LLM rewrites at will | The compiled knowledge: entity pages, concept pages, synthesis pages |
| 3 | **Schema** (`00-Sistema/AGENTS.md` + templates) | Co-written by human + LLM | Deliberate co-evolution | The operating rules. It is what turns a generic chatbot into a disciplined wiki maintainer. |
| 4 | **Journal** (`07-Diario/`) | Human + LLM | Append throughout the day | The record of the work: what was done, what was decided, **what is still pending** and which pages were touched. It is the target of passive capture. |

All four are irreducible core — none of them is derived from the user interview.
The supporting layers, which *are* optional, complement them with their own mutability:

| Layer | Mutability | Why |
|---|---|---|
| **Request inbox** | Append-only after triage | A rejected request stays on record with its reason — audit trail |
| **Meetings** (agenda + curated memory) | Mutable | A dual zone alongside the immutable transcript: you can edit the note without touching the verbatim record |

### 2.0 Why the journal is a core layer

A vault does not exist only to **avoid losing data**. It exists for three things: to **organize the project**, to **search what is already known**, and to **know what needs to be done and what is still pending**.

Layers 1–3 cover the first two. The third has no other owner: it is the journal. It delivers continuity (picking up where you left off), traceability (what was done and decided, dated) and — the essential part — **visible pending work**: whatever is left undone becomes a dated, queryable task instead of a loose paragraph or a thing the human has to remember.

Without that layer, the vault stores **what is known** but does not know **what is missing**. That is why the journal exists in every vault this kit generates, including the minimal one, and why nobody asks the user whether they want a journal. The interview discovers **what needs to be in it** and **at what rhythm** — never whether it exists.

### 2.1 Why the schema is a layer, not a detail

Without the schema, the LLM improvises: it invents a folder, invents a field name, forgets to update the index. The schema is a file read at the start of every session that answers three questions:

1. **Where does each page type live?** (type → folder map)
2. **Which fields must every page carry?** (minimum frontmatter)
3. **Which steps does every operation require?** (the algorithm for `*ingest`, `*query`, etc.)

And the schema **evolves**: whenever a `*lint` pass detects a recurring pattern that isn't written down, the operation must propose an amendment to the schema. A schema frozen on installation day rots along with the vault.

---

## 3. The golden rule

> **If the source and the wiki diverge, update the WIKI (with an explicit note about the divergence). The source is untouchable.**

What the agent actually does on detecting a conflict, in order:

1. **Rewrites** the affected wiki page in light of the current evidence — it does not tack an errata paragraph onto the end.
2. **Inserts a divergence callout** (`> [!warning] Divergência`) explaining the conflict and linking both versions.
3. **Deposits a new source** (`{file}-v2.md`) next to the old one, if the correction came from new material. Never overwrites.

### 3.1 Tie-breaking rule (mandatory)

When two sources contradict each other and you must choose which claim the wiki will uphold:

```
1st  recency        — the more recent source wins by default
2nd  authority      — tied on date? the source with greater authority wins
                      (signed document > transcript > third-party note)
3rd  still unresolved? — record BOTH versions with a divergence callout
                        and an explicit open question for the human
```

Flagging without resolving is the most common failure mode: a vault full of marked contradictions produces hesitant, useless answers. **Resolving is the default; flagging is the fallback.**

### 3.2 Why source immutability matters

It preserves auditability. Six months later you can still answer *"what was literally said in the meeting on day X?"* without the answer having been contaminated by later re-readings. Without this layer, the vault becomes a game of telephone with itself.

---

## 4. The two entry points

This is where the model described here goes beyond the original pattern (see §6).

```
ENTRY POINT 1 — knowledge born of READING
  human deposits a file in 06-Fontes-Raw/
    → *ingest
      → 5 to 15 wiki pages touched
        → index.md + log.md

ENTRY POINT 2 — knowledge born of EXECUTION
  human mentions something in chat / makes a decision / receives a request
    → passive capture in today's daily ## 📥 Inbox rápido section  (no command)
      → *processa-inbox
        → structured wiki pages
          → index.md + log.md
```

Entry point 2 exists because **there is no "raw source" for a decision made in a conversation**. An operational vault — one tracking live projects, contracts, campaigns, metrics — receives most of its knowledge through this route, not through reading documents. A system with only entry point 1 loses precisely the knowledge that is most expensive to reconstruct.

---

## 5. The three loops

The vault runs at three overlapping speeds. **All three write to `log.md`** — that is what makes the system auditable and what feeds the weekly summary.

| Loop | Cadence | Operations | Human cognitive cost |
|---|---|---|---|
| **Fast** | Continuous, no command | Passive capture in the daily | Zero — the agent saves on its own |
| **Medium** | Daily / weekly, on command | `*processa-inbox`, `*ingest`, `*triar`, `*salva` | Review and approve |
| **Slow** | Weekly / monthly | `*resumo-semana`, `*lint`, `*synthesize`, `*audit` | Read the report and decide |

### 5.1 Why passive capture is the most important mechanism

The biggest risk in any knowledge system is **entry friction**. The fast loop solves it by inverting the default: **the agent saves by default and the human decides later** what becomes a formal page.

- Cost of **losing** information → drops to zero.
- Cost of **organizing** → becomes deferred and batched.

Without this, the vault depends on someone remembering to take notes — and that discipline always fails first in the busiest weeks, which are exactly the weeks that generate the most knowledge.

---

## 6. Why this works now (and did not before)

The argument is Andrej Karpathy's, from the `llm-wiki.md` gist, and it is the core justification for the method:

> "LLMs don't get bored, don't forget to update a cross-reference, and can touch 15 files in one pass."
> — *Andrej Karpathy, `llm-wiki.md` (high-confidence quote; see the fidelity note below)*

**Human wikis do not die from a lack of ideas. They die from maintenance cost.** The work that kills is the boring work: updating a cross-reference, keeping naming consistent, noting the same contradiction across twelve different pages, remembering that page X went stale when page Y changed. No human sustains that for six months. An LLM sustains it indefinitely, because the marginal cost of touching ten more files in a single pass is irrelevant to it.

### 6.1 The contrast with RAG

| | Classic RAG | LLM-maintained wiki |
|---|---|---|
| When synthesis happens | On every question, from scratch | **Once**, at ingestion |
| What accumulates | Nothing — every query starts over | An artifact that compounds |
| Contradictions | Rediscovered (or not) on every query | Already reconciled, with a note |
| Cross-references | Inferred on the fly | Already written into the text |
| Cost of the 100th question | Same as the 1st | Much lower than the 1st |

The useful metaphor: **knowledge treated the way a compiler treats source code** — you pay the preprocessing cost once, and every subsequent run is fast.

---

## 7. Intellectual attribution (honest)

This method was not invented here. The chain runs as follows, from the most distant to the most direct:

| Origin | When | What it contributed |
|---|---|---|
| **Vannevar Bush**, *"As We May Think"* | 1945 | The **conceptual ancestor**: the "Memex", a machine of associative trails between documents. It is the idea that knowledge is organized by links, not by hierarchy. A philosophical contribution, not an operational one. |
| **Andrej Karpathy**, `llm-wiki.md` gist | ~April 2026 | The **direct origin of the architecture**. The three layers (immutable raw / LLM wiki / schema), the three operations (`ingest`, `query`, `lint`), the `index.md` + `log.md` pair, the log entry format `## [YYYY-MM-DD] operation \| Title`, the "one ingest touches 10–15 pages" metric, and the "why it works" argument in §6. |
| **Public critique of the gist** | 2026 | What was missing to make it a system: an ingest that **rewrites** instead of stacking; contradictions **reconciled** instead of merely flagged; maintenance **scheduled** instead of on demand; **unsolicited** synthesis. |
| **This kit** | — | The two original contributions described in §7.1. |

**Quote fidelity note.** The phrases attributed to the gist in this document came from tool-assisted reading, which paraphrases part of the material. They are high-confidence quotes and consistent across independent readings — but if you need to quote Karpathy verbatim in public material, **open the gist and copy it by hand**. The URL is `https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f`.

### 7.1 What this kit adds to the gist

Two things, and it is worth being precise about them because this is where the kit is not derivative:

**(a) The second entry point — daily → wiki.**
The gist assumes a thematic corpus: you read articles and papers on a subject and the LLM compiles them. The model is `raw → wiki`, and that's all. It **does not cover knowledge born of execution**: a decision made in a conversation, a number someone mentioned, a request that arrived by message. There is no "raw source" for that. The kit solves it with passive capture in the daily (§4, entry point 2), drained by `*processa-inbox`. In an operational vault, this entry point carries more volume than `*ingest`.

**(b) The divergence rule that RESOLVES instead of flagging.**
The gist tells `lint` to look for contradictions and stale claims — but it does not say what to do when it finds them. The kit defines the golden rule (§3) and the recency/authority tie-breaking rule (§3.1), and requires `*ingest` to **rewrite** the affected page. The practical difference: a vault that only flags accumulates warnings and produces hesitant answers; a vault that resolves holds a sustained, traceable position.

A third difference, smaller but real: the gist proposes flat `raw/` + `wiki/`. This kit uses a numbered taxonomy by domain (`02-architecture.md`). The gain is navigability for the human; the cost is more routing decisions for the LLM — mitigated by an explicit type→folder map in the schema.

---

## 8. What is invariant and what is parameterizable

Nothing in the model depends on the domain (healthcare, legal, engineering, marketing). What changes from project to project is only:

| Element | Becomes |
|---|---|
| The domain's **entities** | Template types (`Client`, `Site`, `Product`, `Equipment`…) |
| The **workstreams** | Numbered content layers, one per workstream |
| The **stakeholders** | Person pages + valid values for the `solicitante:` field |
| The **tag vocabulary** | Values of the `#frente/*` and `#{entity}/*` families |

The engine is invariant: **immutable raw + wiki + schema + index + log + physical veto + passive capture**.

*Fit example (fictional):* an automation consultancy serving a network of clinics would have `01-Unidades/` (the clinics), `02-Pessoas/` (coordinators, contacts), one layer per contracted workstream (e.g. `03-Processos-Internos/`, `04-Captacao-de-Pacientes/`), and `05-Conhecimento/` for what is transferable to other clients. The engine is the same.

---

## 9. Known failure modes

Recognize these symptoms — each has a defined fix in the other documents:

| Symptom | Diagnosis | Where the fix lives |
|---|---|---|
| An ingest that only created the source page | The source was **archived**, not **integrated** | `03-operations.md` §ingest — the 5–15 page metric |
| Vault full of unresolved divergence callouts | Flagging without reconciliation | §3.1 of this page |
| Pages invisible in the dashboards | Missing frontmatter or wrong `type:` | `04-conventions.md` |
| A log that breaks the weekly summary | Entry format off-standard | `04-conventions.md` §log |
| "Vaults rot in silence" — nobody runs the lint | On-demand maintenance = maintenance never | `03-operations.md` §lint — schedule it |
| Information mentioned in chat that vanished | Passive capture off or not implemented | §5.1 of this page |

---

## 10. Read next

1. `02-architecture.md` — where each thing lives and why.
2. `03-operations.md` — what to execute, step by step.
3. `04-conventions.md` — how to name, tag and record.
