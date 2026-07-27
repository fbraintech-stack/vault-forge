---
title: Pitfalls — the replication risk matrix
tipo: doc-riscos
publico-alvo: AI agent replicating the kit in a new project
---

> 🇧🇷 Portuguese version: [`08-armadilhas.md`](../pt-BR/08-armadilhas.md)

# 08 — Pitfalls: risk matrix and countermeasures

> This document catalogues the failure modes of **replicating** an LLM-maintained vault in a new
> project. Each risk comes with an **executable countermeasure** — a command, a hook or a check.
> A risk with no executable countermeasure doesn't make this list; it becomes blog copy.

Notation: `P` = probability, `I` = impact, both from 1 to 5.

---

## 1. The three that kill the kit

If there's only time to armour three, these are them. All three produce **the same illusion**: a
vault that looks ready, looks governed and looks truthful — and is none of the three. It's against
that illusion that `vault-doctor` exists.

---

### R01 · Copying by imitation — copying the tree instead of deriving it · P5 I5

**What happens.** The operator looks at a nice example vault, copies the folder tree, the
templates and the `AGENTS.md`, swaps two names, and declares it installed. Skips the interview
entirely — or runs a decorative interview whose answers change nothing, because the structure was
decided before any question was asked.

**Why it's fatal.** The folder tree is the only part of the system that **encodes the owner's
mental model**. Copied, it encodes somebody else's mental model. The vault ends up technically
correct and humanly useless: the owner doesn't know where things go, so they put nothing in; the
agent follows a schema that doesn't match the real work; and in three weeks it's a dead folder
that looks good.

Worse: the copy also imports the original's **contingent decisions**. That vault had 11 folders
because that owner had three organizations and two fronts. The new owner has a single project,
and inherits 11 folders of which 8 will never receive a file — which fires the empty-folder
`WARN`s until somebody turns the doctor off for being noisy.

**Countermeasure (executable):**

| # | Mechanism | Verification |
|---|---|---|
| 1 | **The kit doesn't ship a copyable example vault.** It ships a generator + an interview script. There is no `exemplo/` folder to drag around | absence is verifiable: `test ! -d exemplo/` |
| 2 | The tree is **generated** from `02-contrato.yaml`, which is derived from `01-entrevista.yaml` | F3 fails if the contract doesn't exist |
| 3 | Every structural component carries an `origem` with a **literal quote** of what the owner said — not a question ID | `vault-doctor --check=origem-citacao`: a component whose `origem` has an empty `citacao` fails |
| 4 | Default-density ceiling: `count(origem == default) / count(components) > 0.30 ⇒ minimal mode mandatory` | check in F2. A mostly-inferred vault is a generic vault wearing the appearance of a personalized one — the worst possible product from this kit |
| 5 | `C07` fails on a top-level folder outside the contract (in both directions) | `vault-doctor --check=drift` |

**Vetoes/gates:** VETO-1, VETO-11, G1.

> **Golden rule:** if you can install the kit without talking to the owner, the kit is broken.

---

### R05 · The LLM fills the vault with plausibility · P4 I5

**What happens.** With no source available, the model generates the page anyway. Believable dates,
round numbers, process names that "make sense", relationships between entities that sound right.
None of it came from anywhere.

**Why it's the most destructive failure mode.** Because the result *looks good*. A badly formatted
page is spotted in seconds; a well-written false page enters the index, gets read by future
queries, becomes input for other pages, and the error propagates with interest. Six months later
nobody can tell what came from a source and what came from inference — and the vault, whose entire
purpose is to be reliable memory, becomes a generator of unjustified confidence.

**Countermeasure (executable):**

| # | Mechanism | Verification |
|---|---|---|
| 1 | **Automatic heuristic:** a wiki page with zero links to the immutable zone **and** containing hard-fact patterns (monetary values, percentages, dates, unlinked proper nouns) | `C20` / `vault-lint --check=unsourced` |
| 2 | **Declared rule:** `AGENTS.md` requires the agent to record, in the `log.md` ingest entry, the source of every claim written | auditable by reading the log; cross-referenced in `C17` |
| 3 | **Three exits, none of them "leave it as is":** cite the source, demote it to an explicitly marked hypothesis, or delete it | `VETO-7` blocks the commit |
| 4 | **Mandatory seed with a real source from the owner.** A fictitious demo source doesn't satisfy it | `VETO-14` / `C-seed` |
| 5 | **A seed page declares `conteudo_origem ∈ {citacao, fonte_raw, vazio}`.** No first page of the vault is born from conversation memory | check in F2 |

**Vetoes/gates:** VETO-7, VETO-14, G5.

> The heuristic catches carelessness. The declared rule catches the rest. Neither is enough alone —
> which is why this is the kit's only **double** veto.

---

### R03 · Clone on a new machine without `core.hooksPath` · P5 I5

**What happens.** The vault is cloned onto a second machine — either by another person, or by the
same owner on a laptop. `git clone` **does not carry local configuration**. `core.hooksPath` is
local repository config, not versioned. The new copy runs with **zero vetoes**.

**Why it's fatal — and why it's the worst of the three.** Because there is no symptom. Every file
is there: `.githooks/pre-commit` exists, `AGENTS.md` announces the vetoes, `vetos.yaml` lists the
executors. Everything *looks* installed. Except no hook is ever invoked, and the owner happily
commits writes to the immutable zone, broken templates and unsourced pages — for weeks — convinced
they're protected.

By the time someone finally runs the doctor, the damage is already spread across the history.

**Countermeasure (executable):**

| # | Mechanism | Verification |
|---|---|---|
| 1 | **Mandatory bootstrap script** (`githooks/install.ps1` / `install.sh`) that configures `core.hooksPath` **and reads the configuration back** to confirm (read-back) | the script itself exits with a code ≠ 0 if the read-back doesn't match |
| 2 | `C08` in the doctor: `git config core.hooksPath` points to the kit's path **and** the hook exists **and** is executable | `vault-doctor --check=hooks` — severity `FAIL` |
| 3 | The doctor runs on `post-checkout` and **fails loudly** on the first operation after a clone without hooks | `post-checkout` hook installed by the bootstrap |
| 4 | `C13` audits commits that didn't go through the hook and reports `FAIL` until a justification exists | `vault-doctor --check=bypass-audit` |
| 5 | The vault's `README` opens with the hook installation line — not buried in section 7 | verifiable by regex in the generated README |

**Vetoes/gates:** VETO-2, G4.

> Relying on the operator remembering to run `git config core.hooksPath` guarantees that half the
> copies end up with no vetoes. **Installing the enforcement must be one command, and that command
> must verify itself.**

---

## 2. Full risk matrix

| # | Risk | P | I | Executable countermeasure | Veto/Gate |
|---|---|:-:|:-:|---|---|
| **R01** | **Copying by imitation** — copying the tree instead of deriving it from the interview | 5 | 5 | The kit ships no copyable vault; tree generated from the contract; `origem` with a literal quote; 30% default ceiling; `C07` | VETO-1, VETO-11, G1 |
| **R02** | Templates broken on the LLM path (a template macro as a frontmatter value) | 4 | 5 | `VETO-4(d)` blocks macros in values; `vault-new <type> <name>` creates a page without depending on the UI | VETO-4, G2 |
| **R03** | **Clone without `core.hooksPath`** — the copy runs with no vetoes and nobody notices | 5 | 5 | `install.sh`/`install.ps1` with read-back; `C08`; doctor on `post-checkout`; `C13` | VETO-2, G4 |
| **R04** | Immutable zone polluted on day 1 (everything goes to raw, drafts included) | 4 | 4 | The interview forces the "arrives finished × matures" distinction; `VETO-3` with an audited migration path prevents the reflex bypass | VETO-3 |
| **R05** | **The LLM fills in with plausibility** — convincing, unsupported pages | 4 | 5 | Double `VETO-7` (heuristic `C20` + source-declaration rule); seed with a real source | VETO-7, VETO-14, G5 |
| **R06** | Interview cut short out of haste ("we'll adjust it later") | 5 | 4 | `VETO-1` with a blocklist of strings; F2 won't open with an empty field; no folder created beforehand | VETO-1 |
| **R07** | Taxonomy rework mid-installation, leaving half the vault on the old schema | 3 | 5 | F2 is the point of no return; a change ⇒ `ABORTED` + a new run. A hybrid vault never comes into existence | VETO-8 |
| **R08** | Lost UI configs: written with the app open, overwritten on close | 4 | 3 | `app_closed_at` before the write; reload confirmed; read-back comparing read × intended | VETO-5, VETO-13 |
| **R09** | Abandonment in week 3 — vault installed, nobody ingests anything | 4 | 4 | `C17` (source deposited and not ingested); `C16` (stale draft); `--stats` measuring the query/ingest ratio; `criterio_de_sucesso` formally re-evaluated | G6 |
| **R10** | Decorative vetoes — the kit replicated with vetoes in prose out of laziness about writing executors | 4 | 5 | `VETO-10` + `G4` (coverage) + mandatory adversarial test in F5. An untested veto = a nonexistent veto | VETO-10, G4 |
| **R11** | `AGENTS.md` drift — the vault evolves, the manual doesn't; the next agent operates wrongly | 5 | 4 | `C07`/`C02` (drift) in `pre-commit`; schema evolution as a mandatory forward cycle; **G7 re-runnable at any time** | VETO-11, G7 |
| **R12** | Silently broken automation — auto-commit fails inside the plugin, nobody sees it | 3 | 4 | The doctor checks "last commit more than X ago" and divergence with the remote; no automation without a log file | VETO-9 |
| **R13** | Normalized bypass — `--no-verify` becomes a habit at the first friction | 4 | 5 | Every veto has a documented legitimate path; `C13` audits hook-less commits and reports `FAIL` until there's a justification in `log.md` | VETO-15 |
| **R14** | Tool coupling — the kit assumes one specific app and dies for anyone using another editor or only the CLI | 3 | 3 | `superficie_ui` is an interview field; F6 is conditional; no core veto or script depends on the UI | — |
| **R15** | Type overload — the interview yields 25 types, 25 templates, and nothing gets filled in | 3 | 3 | Hard limit of 3–15 types in F1; a new type later enters through the evolution cycle, at a visible cost | VETO-1 |
| **R16** | Brownfield collision — the kit overwrites an existing project file | 2 | 5 | F0 classifies `BROWNFIELD` ⇒ `ADITIVO` mode; a path collision aborts the run **before** writing | VETO-3 |
| **R17** | Sensitive data in the immutable zone with no way to purge it | 2 | 5 | The contract defines the purge policy **before** the first ingest: purging is an audited zone migration, never `--no-verify` | VETO-3, VETO-16 |
| **R18** | Inconsistent multi-agent behaviour — different models interpret `AGENTS.md` differently | 4 | 3 | Rules written in imperative, verifiable form, never aspirational; the final verification is always `vault-doctor`, not the model's reading; **G7 run with a different model from the one that installed** | G7 |

---

## 3. Configuration pitfalls observed in a real production vault

The ones above are process risks. These are concrete defects, found while auditing a vault that
had been operating for months. None of them stopped the system from working — all of them degraded
trust in it.

---

### A1 · Journal template applied twice

**The defect.** The same daily note template was configured in **two** mechanisms at once: in the
daily notes plugin (template field) **and** in a per-folder template rule pointing at the same
journal folder. When the day's note was created, both fired. The result was a file with a
duplicated header, sometimes with two frontmatter blocks — which makes the file invalid for any
YAML parser and silently removes it from every query that filters on metadata.

**Why nobody notices.** The note "works": it opens, you write, it saves. Only the parser complains,
and the parser talks to nobody until a lint exists.

**Countermeasure:**
- Contract rule: **a folder is the target of at most one automatic template mechanism.**
- F6 check: for each folder, count how many automation sources reference it; `> 1` fails.
- Runtime check: a page with more than one opening `---` frontmatter block ⇒ `FAIL` in `C03`.

---

### A2 · Two template plugins colliding on the same folder

**The defect.** A quick-capture plugin and the per-folder template plugin were both configured to
act on the same folder, with different templates. Which one won depended on load order and on the
path by which the user created the file — shortcut, command or click. The same note type was born
in two different formats, at random.

**Why it's expensive.** It breaks the premise that "every file of type X has fields Y". A lint
written against that premise starts raising false positives on half the files, and the operator's
natural response is to loosen the lint — which is how enforcement dies.

**Countermeasure:**
- Same rule as A1: one folder, one mechanism.
- The contract records, per folder, **which** mechanism owns it and which template it uses.
- `vault-lint --templates` runs against `types.yaml`, not against whatever the plugin thinks — the
  source of truth is the manifest, and a divergence shows up as `FAIL`, not as a tolerated
  exception.

---

### A3 · Interface state file under version control

**The defect.** The UI layout/state file (panel positions, open tabs) was being committed. It
changes every time the app opens. Effects:

- Every `git status` shows dirty, even with no work done — and "dirty is normal" is the beginning
  of the end of any commit discipline.
- Periodic auto-commit produces dozens of commits containing no knowledge at all, polluting the
  history that ought to be the vault's institutional memory.
- Syncing between two machines produces a merge conflict in a file nobody wants to resolve.

**Countermeasure:**
- The `.gitignore` generated in F3 already ignores the UI state files declared in the contract.
- `C14` (`WARN`): `git check-ignore` confirms each one is ignored.
- If the file was already committed: `git rm --cached <file>` + an entry in `log.md`. Removing it
  from the index without deleting it from disk is the right operation, and it needs to be written
  down in `AGENTS.md`.

---

### A4 · Orphaned templates

**The defect.** There were templates in the templates folder that no vault type used — leftovers
from earlier reorganizations. And the reverse: types declared in the manual with no corresponding
template.

**Why it matters.** An agent that needs to create a page of type X and finds three plausible
templates picks one by name similarity. Choosing by similarity is guessing, and guessing in F4
becomes invalid frontmatter in F7.

**Countermeasure:**
- `count(types) == count(templates)` is a binary postcondition of F4.
- Every template declares a `type` present in `types.yaml` — `VETO-4(c)`.
- Every type in `types.yaml` maps to exactly one template — check in F2/F4.
- A template referenced by no type ⇒ `FAIL` in `C02`, not `WARN`. An orphan is debt, and debt that
  only produces a warning is never paid.

---

### A5 · A saved search inside the graph configuration file

**The defect.** The graph view's configuration file contained a saved query with terms from a
one-off piece of work — a filter that made sense on a particular afternoon and stayed there.
Effects: the graph opens filtered by default and shows a fraction of the vault, giving the owner
(and any agent that asks for a screenshot) the impression that the vault is smaller and sparser
than it is.

**Why it's on this list.** It's the purest example of **ephemeral state frozen as configuration**.
The same class of defect as A3, with a different symptom: instead of dirtying the diff, it lies
about the content.

**Countermeasure:**
- The contract distinguishes **configuration** (versioned, declared, with a known intended value)
  from **state** (ignored by git). A graph view file is state.
- If it's versioned by choice, the intended value goes into the contract and the F6 read-back
  compares the file against that value — a leftover filter shows up as a divergence.
- General rule, applicable to any app: **a file the app rewrites by itself on close is state, not
  configuration.** If you can't declare its intended value in the contract, it shouldn't be in git.

---

### A6 · A monolithic log with no rotation

**The defect.** A single append-only log file, mixing every entry type, passed a thousand lines in
two months. It's the vault's institutional memory, and it has already exceeded the size at which
an agent reads it in full — in practice it starts being read by sampling, and the memory becomes
random.

**Countermeasure:**
- Period-based rotation defined in the contract (`log/<period>.md` + a log index), automated.
- `C19` (`WARN`): line count above the configured limit.
- Rotation is `append` + creating a new file — never editing the previous one, which preserves
  `VETO-15`.

---

### A7 · Commit automation with no failure visibility

**The defect.** Periodic auto-commit running inside the notes app, with push disabled. When
`pre-commit` fires and blocks, the failure happens **inside the plugin** — the owner never sees a
terminal. The result is a vault that *thinks* it's committing and isn't, with a manual push nobody
remembers to do.

**Countermeasure:**
- If auto-commit is enabled in the contract, `vault-doctor` gains a mandatory check for "last
  commit more than X ago" and for divergence with the remote.
- **Silent automation requires an external alarm.** Automation that can't fail loudly needs a
  watchdog that can.

---

### A8 · Passive capture with no limit and no off switch

**The defect.** An automatic capture mode wrote into the journal everything the model considered
"factually relevant", without asking. No filter, no ceiling, no off command, and no verifiable
criterion for "relevant" — that is, unsupervised writing with the model's judgement setting the
trigger. The log itself recorded an intention to "evaluate in a week whether a filter is needed";
the evaluation never happened.

**Countermeasure:**
- Passive capture is **opt-in** in the contract, never the default.
- An explicit off command, documented in `AGENTS.md`.
- A daily entry ceiling.
- **Mandatory draining:** an item captured and not processed after N days becomes a `WARN` (`C16`).


---

### A9 · A plugin path pointing at a folder that doesn't exist

**The defect.** In Excalidraw's `data.json`, `templateFilePath` pointed at
`Excalidraw/Template.excalidraw` — **a folder that did not exist in that vault** (drawings went
to `08-Canvas`, per the `folder` key). It was a leftover factory default, never reviewed. The
consequence: drawing creation broke, and the error message didn't point at the cause.

**Why it's the same family as A4 (orphaned templates).** Plugin config stores **paths as text**,
and text goes unverified until someone uses the feature. A wrong path in JSON is
indistinguishable from a right one — until it fails.

**Counter-mechanism:**
- **Folder before plugin.** Every destination folder (`{{CANVAS}}` for Excalidraw,
  `{{TEMPLATES}}` for Templater) exists **before** the plugin is enabled.
- **An empty field beats a wrong field.** The kit ships `templateFilePath: ""`,
  `cropFolder: ""` and `annotateFolder: ""`: empty falls back to the plugin's default; a wrong
  path breaks silently. Only fill it in after the file exists.
- **Smoke test in validation:** create a drawing and confirm it was born in the right folder
  (Stage 4 of `obsidian/README.en.md`).

---

## 4. Final rule

Three patterns run through every pitfall above:

1. **What isn't verified doesn't exist.** That holds for vetoes, for gates, for plugin
   configuration and for the claim "it's installed".
2. **What looks ready is more dangerous than what looks broken.** Copying by imitation, plausible
   invention and a clone without hooks share exactly this property — and they're the three that
   kill the kit.
3. **A veto with no exit path teaches the user to turn the veto off.** Every rule in this kit has a
   legitimate, audited path for the operation it blocks. When it doesn't, it will be bypassed — and
   the bypass becomes a habit in the first week.
