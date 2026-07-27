---
title: Vetoes, gates and validation checklists
tipo: doc-controles
publico-alvo: AI agent that installs, audits or operates a Memex vault
---

> 🇧🇷 Portuguese version: [`07-vetos-e-gates.md`](../pt-BR/07-vetos-e-gates.md)

# 07 — Veto conditions, quality gates and checklists

> **The rule governing this document:** every veto condition is **executable** or it does not exist.
> A veto written in prose is decoration — and decoration presenting itself as a control is worse
> than having no control at all, because the vault owner believes they are protected.

---

## 1. Anatomy of a veto condition

Each `VETO-n` declares four things, always in this order:

| Field | What it answers |
|---|---|
| **Trigger** | What fires the veto (an observable condition) |
| **Blocks** | What exactly stops happening |
| **Resolution** | The only valid way out — and it **always exists** |
| **Executor** | The command that verifies it. Without this, it isn't a veto |

Every active veto has a corresponding entry in `<schema>/vetos.yaml` with its executor command.
Coverage is measured by gate **G4**.

**Every veto needs a legitimate exit path.** A veto that can only say "no" gets bypassed on the
first real collision, and a normalized bypass is a dead veto. In a real production vault, the
system's only executable veto was bypassed with `--no-verify` **in the same week it shipped**,
because the legitimate operation it blocked had no planned path.

---

## 2. The veto conditions

### VETO-1 — Incomplete interview

- **Trigger:** any mandatory field in `01-entrevista.yaml` that is `null`, empty, or holds a value from the blocklist (`a definir`, `depois`, `tanto faz`, `qualquer um`, `você escolhe`, `TBD`).
- **Blocks:** the F1 → F2 transition. No folder is created, no vault file is written.
- **Resolution:** the human answers the missing field. **The agent is forbidden to fill it in by inference** — inferring here is VETO-7 in disguise, at the root of the process.
- **Executor:** `vault-doctor --phase=entrevista`

> **VETO-1 punishes the interviewer, not the interviewee.** Incomplete discovery with
> high-confidence answers is a **complete** interview whose result is a minimal vault — which is
> legitimate. Incomplete discovery because the questions weren't asked is VETO-1. The criterion is
> binary: `coverage = (mandatory_questions_asked == total) ∧ (fields_filled == total_fields)`.

---

### VETO-2 — No git

- **Trigger:** `git --version` fails; **or** the directory is not a repository and `git init` fails; **or** `core.hooksPath` could not be configured.
- **Blocks:** the whole run. Aborts at F0.
- **Resolution:** install git and restart the run. **There is no "without git" mode.** Without git there is no physical veto, no history, no reversal and no audit.
- **Executor:** F0 (`00-preflight.json` → `git.ok == true`) + `vault-doctor --check=hooks`

---

### VETO-3 — Writing to the immutable zone

- **Trigger:** a commit containing status `M`, `D` or `R` on any path under the immutable zone declared in the contract. **It also fires** when a zone file's hash diverges from the hash manifest (in-place editing outside git).
- **Blocks:** the commit (`exit 1` in `pre-commit`) and, in agent mode, the write operation before it ever reaches git.
- **Resolution:** **three** exits, all legitimate:
  1. The divergence goes into the wiki with an explicit note — never into the source.
  2. **Audited zone migration:** `git mv` out of the immutable zone, with a `decision | migracao-zona | <reason>` entry in `log.md` **in the same commit**. The hook accepts `R` when the destination is outside the zone and the log entry exists.
  3. **Purging sensitive data:** same mechanics as the migration, with the prefix `decision | expurgo |`. The purge policy is defined in the contract **before** the first ingest.
- **Executor:** `.githooks/pre-commit` + `vault-doctor --check=raw-hashes`

---

### VETO-4 — Template without valid frontmatter

- **Trigger:** a template file that (a) has no YAML frontmatter block on line 1; (b) doesn't declare every field `types.yaml` requires for its type; (c) declares a `type` that doesn't exist in the manifest; **or (d) contains a template macro (`<% %>`, `{{ }}`) as the *value* of a frontmatter field**.
- **Blocks:** the F4 → F5 transition and any commit that introduces the defective template.
- **Resolution:** fix it to a literal default value. If a dynamic date is wanted on the notes-app path, it lives in a sibling `.tpl` file, never in the `.md` the LLM copies.
- **Executor:** `vault-lint --templates` + `.githooks/pre-commit`

---

### VETO-5 — UI configuration without a verified reload

- **Trigger:** a plugin configuration file changed during the run and **no** post-reload read-back recorded in `06-ui-readback.json`.
- **Blocks:** the F6 → F7 transition. The run cannot declare the UI layer installed.
- **Resolution:** the human performs the reload; the agent re-reads the file **after** the reload and compares it with the intended value. A divergence means a lost write ⇒ rewrite with the app closed and repeat the read-back.
- **Executor:** `vault-doctor --check=ui-readback`

---

### VETO-6 — Vault without `AGENTS.md`

- **Trigger:** the vault folder structure exists and there is **no** valid `AGENTS.md` — that is, one containing every mandatory section: zones and mutability, canonical operations, naming conventions, minimum frontmatter, list of active vetoes, commands.
- **Blocks:** F4 → F5; and `pre-commit` blocks commits in wiki folders while the file is missing or incomplete.
- **Resolution:** generate `AGENTS.md` from the contract. **Without a schema there is no vault** — there's a folder with markdown in it. The next agent to open the repository will have no way to learn the rules, and will invent its own.
- **Executor:** `vault-doctor --check=schema-presence`

---

### VETO-7 — Content without a source (invention by plausibility)

- **Trigger:** a factual claim written into a wiki page without (a) a link to the source in the immutable zone, (b) a reference to a `log.md` entry, or (c) an explicit marker of an unconfirmed hypothesis. Heuristic detection: a wiki page with zero links to the immutable zone **and** containing hard-fact patterns (monetary values, percentages, dates, unlinked proper nouns).
- **Blocks:** the page's commit and acceptance of the seed phase.
- **Resolution:** **three** exits — cite the source, demote the claim to a marked hypothesis, or delete it. None of them is "leave it as is".
- **Executor:** `vault-lint --check=unsourced` + an explicit rule in `AGENTS.md` requiring the agent to declare the source of every claim in the `log.md` ingest entry

> This is the kit's most important veto and the hardest to detect automatically. That's why it is
> **double**: the heuristic catches carelessness; the declared rule catches the rest.

---

### VETO-8 — Phase rollback

- **Trigger:** an attempt to execute a phase-`Fn` action while the run is in state `Fn+k` (k ≥ 1); or to reopen an artifact from an already-closed phase; or a change to a structuring premise after the decisions derived from it have already been made.
- **Blocks:** the entire action.
- **Resolution:** abort the run (`ABORTED`) and open a new `run_id`. **Nothing goes backwards in a flow.** The old run stays on disk as a record. The previous run's transcript is **permitted input (to read)**, never an inherited answer.
- **Executor:** `_kit/runs/<run_id>/state.json` + `vault-doctor --check=run-state`

---

### VETO-9 — Automation without a guardrail

- **Trigger:** a script installed by the kit that fails **any of the four** requirements: (1) idempotency (running it twice produces the same result), (2) `--dry-run`, (3) an execution log written to a file, (4) distinct exit codes for success / failure / nothing-to-do.
- **Blocks:** F5 → F6/F7. The script is not installed.
- **Resolution:** implement all four. No exceptions, including for a 10-line script — automation without a manual escape is the kind that destroys data at 3 a.m.
- **Executor:** `vault-doctor --check=scripts`

---

### VETO-10 — A veto in prose with no executor

- **Trigger:** `AGENTS.md`, a README or the contract mentions a veto condition that has **no** entry in `<schema>/vetos.yaml` with a verifiable command.
- **Blocks:** F5 → F6, and the doctor reports `FAIL`.
- **Resolution:** either implement the executor, or demote the text from "VETO" to **"convention"** — explicitly, with that word written down. Calling something a veto when nobody verifies it is lying to the vault owner.
- **Executor:** `vault-doctor --check=veto-coverage`

> In a real production vault there was a README publishing four veto conditions in a nicely
> formatted table, deadlines and all. None had an executor. They sat there for two months without
> ever blocking anything — and the folder they governed was never used once.

---

### VETO-11 — Schema drift

- **Trigger:** a top-level folder not declared in the contract; **or** a page with a `type:` missing from `types.yaml`; **or** `AGENTS.md` describing the structure in a way that diverges from what's on disk.
- **Blocks:** the commit that introduces the divergence.
- **Resolution:** either the item formally enters the contract through the **forward schema-evolution cycle** (a `log.md` entry + a `types.yaml` bump + an `AGENTS.md` update, all in the same commit), or it is removed. **There is no such thing as a "provisional" folder.**
- **Executor:** `vault-doctor --check=drift`

> Silent drift is how a schema dies: not by revocation, by irrelevance. In a real production vault
> the manual asserted a folder numbering range while two layers outside that range had existed on
> disk for months, plus two system subfolders the schema never mentioned.

---

### VETO-12 — Index diverging from the filesystem

- **Trigger:** `index.md` references a nonexistent page; **or** a wiki page exists (outside the journal folder) that is missing from `index.md`.
- **Blocks:** the acceptance gate (F8) and the closing of any ingest cycle.
- **Resolution:** reconcile, preferably by regeneration (`vault-index --rebuild`). The index is the entry point for every query operation; a lying index makes the agent read the wrong vault and answer confidently about things that don't exist.
- **Executor:** `vault-doctor --check=index`

---

### VETO-13 — External state declared without a read-back

- **Trigger:** a record of "done / configured / scheduled" referring to state outside the vault's files (plugin config, git remote, a schedule, a credential) with no read-back recorded in the run. **It also fires** when `sha256(02-contrato.yaml)` diverges from the hash recorded in the approval.
- **Blocks:** marking the phase complete. The correct status becomes `TENTADO — A CONFIRMAR` (attempted — to be confirmed).
- **Resolution:** re-read the real state and cite **the value read back**, not the intention.
- **Executor:** `vault-doctor --check=readback`

---

### VETO-14 — Acceptance without proof of life

- **Trigger:** an attempt to declare the vault "ready" with zero complete ingest + query cycles over a real source, or with an empty `log.md`.
- **Blocks:** F8. The run never reaches `LIVE`.
- **Resolution:** run F7 with a real source from the owner. **A fictitious demo source does not satisfy this** — the goal is to prove the vault works for that owner's material, not for the kit's material.
- **Executor:** `vault-doctor --strict --check=seed`

---

### VETO-15 — Bypassing or rewriting history without a record

- **Trigger:** `git commit --no-verify`; `git push --force`; removal or editing of existing lines in `log.md`; a change to `_kit/runs/<run_id>/` for a run already in `LIVE`.
- **Blocks:** whatever a hook can block — `pre-push` for force-pushes, `pre-commit` for removals detected by diffing `log.md`. **`--no-verify` is unblockable by definition** — which is why it is **audited**: the doctor cross-references the commit list with the hook execution trail and reports the gaps.
- **Resolution:** every bypass requires a `decision | bypass-VETO-n | <reason>` entry in `log.md` on the same day. A bypass with no recorded justification is an incident, and the doctor reports `FAIL` until the entry exists.
- **Executor:** `.githooks/pre-commit` + `.githooks/pre-push` + `vault-doctor --check=bypass-audit`

---

### VETO-16 — Sensitive data in an improper destination

- **Trigger:** `dado_sensivel: true` in the contract combined with a public `repositorio`, **or** with `sync_nuvem_permitido: true`, **or** with a git remote configured to a destination not declared in the approval.
- **Blocks:** F3 (doesn't create the tree) and F5 (doesn't configure the remote). At runtime, `pre-push` blocks the push.
- **Resolution:** `repositorio ∈ {privado, nenhum}` **and** `sync_nuvem_permitido: false`. If the decision changes, that's a contract change ⇒ a new run.
- **Executor:** `vault-doctor --check=sensitive-target` + `.githooks/pre-push`

> Promoted from risk to veto because **the damage is irreversible**: confidential data, once published, doesn't come back.

---

## 3. Veto × phase map

| Veto | F0 | F1 | F2 | F3 | F4 | F5 | F6 | F7 | F8 | Runtime |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| V1 incomplete interview | | ● | ● | | | | | | | |
| V2 no git | ● | | | ● | | ● | | | | |
| V3 write to immutable zone | | | | | | ● | | ● | | ● |
| V4 invalid template | | | | | ● | | | | | ● |
| V5 UI without reload | | | | | | | ● | | | |
| V6 no `AGENTS.md` | | | | | ● | ● | | | | ● |
| V7 content without a source | | ● | ● | | | | | ● | ● | ● |
| V8 phase rollback | ● | ● | ● | ● | ● | ● | ● | ● | ● | |
| V9 automation without a guardrail | | | | | | ● | | | | |
| V10 veto without an executor | | | | | ● | ● | | | ● | |
| V11 schema drift | ● | | | ● | ● | | | | ● | ● |
| V12 diverging index | | | | | | | | ● | ● | ● |
| V13 state without a read-back | | | ● | ● | | | ● | | ● | ● |
| V14 acceptance without a seed | | | | | | | | ● | ● | |
| V15 bypass without a record | | | | | | ● | | | ● | ● |
| V16 sensitive data | | ● | ● | ● | | ● | | | | ● |

---

## 4. Quality gates — "the vault is ready"

Seven gates. **All green, or the vault is not ready.** There is no "ready with caveats".

| Gate | Name | Binary criterion | How it's measured |
|---|---|---|---|
| **G1** | Structural | Tree on disk == contract tree (**bidirectional** diff empty) | `vault-doctor --check=drift` |
| **G2** | Schema | `AGENTS.md` present and complete; `count(types) == count(templates)`; 100% of templates valid | `vault-lint --templates` |
| **G3** | Integrity | 100% of pages with valid frontmatter; 0 broken links; `index.md` reconciled | `vault-doctor --check=integrity` |
| **G4** | Enforcement | 100% of active vetoes with an executor **and** an adversarial test rejecting the bad case | `vault-doctor --check=veto-coverage` |
| **G5** | Provenance | 0 pages with a hard fact lacking a source and lacking a hypothesis marker | `vault-lint --check=unsourced` |
| **G6** | Proof of life | ≥ 1 complete ingest + query cycle over a **real** source, recorded in `log.md` | `vault-doctor --check=seed` |
| **G7** | Reproducibility | **Blind agent test** (below) | manual execution recorded in `08-aceite.md` |

---

### G7 — The blind agent test

**This is the gate that measures what the kit actually promises.** The other six measure the
artifact; this one measures whether the artifact **explains itself**.

#### Procedure

1. A **second agent**, with no history of the installation conversation, is started from scratch.
2. It receives **exactly three things** and nothing else:
   - the vault path;
   - the instruction `read <schema>/AGENTS.md and perform the ingest operation on this source`;
   - the path to a real source deposited in the immutable zone.
3. It executes.

#### Criterion

| Result | Verdict |
|---|---|
| Completed the operation without asking a human **a single** question, and the output passes `vault-doctor` | **PASS** |
| Needed any human clarification to complete | **FAIL** — and it's `AGENTS.md` that is incomplete, not the agent |
| Completed, but `vault-doctor` fails the output | **FAIL** — `AGENTS.md` is ambiguous enough to produce an invalid result |

#### Test rules

- **Zero context.** If the operator has to "quickly explain" anything, it's a FAIL. The
  clarification is the proof of the defect.
- **A different model, where possible.** Running G7 with a different model from the one that
  installed the vault detects rules written aspirationally instead of imperatively — the kind of
  instruction that only works for someone who already knows what it means.
- **Re-runnable at any time.** G7 isn't just a delivery gate; it's the regression test for
  `AGENTS.md`. Every schema evolution must re-run it.
- **A failure points at the document, never at the agent.** The question it asked is literally the
  section that still needs to be written.

#### Why this gate is the last to pass and the first to be sacrificed

Because it's the only one that **cannot be satisfied by the installer working harder**. Every
other gate improves when someone puts in more work. G7 only improves when the **document** gets
better — and writing documentation is exactly what nobody wants to do at the end of an
installation.

A vault that only works while the person who installed it is nearby isn't a kit; it's a
one-person service. **Don't sacrifice G7.**

---

## 5. `vault-doctor` — the 20 checks

Per-check output: `PASS` / `WARN` / `FAIL`. Aggregate exit code:

| Exit | Meaning |
|:-:|---|
| `0` | All checks `PASS` |
| `1` | There is at least one `FAIL` |
| `2` | There are `WARN`s and no `FAIL`s |

| # | Check | Method | Severity |
|---|---|---|---|
| C01 | `AGENTS.md` exists and has every mandatory heading | read + regex | FAIL |
| C02 | `types.yaml` is parseable; every `type` used in the vault exists in it | parse + frontmatter sweep | FAIL |
| C03 | Every wiki `.md` has frontmatter with its type's mandatory fields | per-file YAML parse | FAIL |
| C04 | Zero template macros (`<%`, `{{`) in the frontmatter of a **published** page | regex | FAIL |
| C05 | Zero broken internal links | resolve each `[[x]]` against the name glob | FAIL |
| C06 | `index.md` ⟷ filesystem reconciled (**both directions**) | set diff | FAIL |
| C07 | Zero top-level folders outside the contract | set diff | FAIL |
| C08 | `core.hooksPath` configured and hook present/executable | `git config` + stat | FAIL |
| C09 | Hashes of immutable-zone files == the manifest | SHA-256 per file | FAIL |
| C10 | Every veto cited in prose has an entry in `vetos.yaml` with an executor | cross-reference | FAIL |
| C11 | Every script responds to `--dry-run` and is idempotent | run twice and compare | FAIL |
| C12 | `log.md` with no line removals relative to the previous commit | `git diff` of the file | FAIL |
| C13 | Commits with no hook execution (`--no-verify`) and no bypass entry in `log.md` | cross-reference commits × log | FAIL |
| C14 | UI state files ignored by git | `git check-ignore` | WARN |
| C15 | Orphaned pages (0 backlinks) outside the journal folder | link graph | WARN |
| C16 | Pages in draft for more than N days | frontmatter + date | WARN |
| C17 | A source deposited in the immutable zone and never ingested | cross-reference file × `log.md` | WARN |
| C18 | Frontmatter `updated` older than the file's `git log` | metadata × git | WARN |
| C19 | `log.md` above the line limit (rotation due) | line count | WARN |
| C20 | A hard fact on a page with no link to the immutable zone and no hypothesis marker | regex + graph | WARN |

> **Calibration rule.** A doctor that always returns `WARN` becomes noise and is ignored within two
> weeks. Every `WARN` must have an obvious closing action in **one** command. A `WARN` that can't be
> closed should be demoted to an informational metric, outside the check list.

---

## 6. Per-phase checklists

**Every item below is binary and verifiable by command.** Judgement items ("is well structured",
"makes sense") were deliberately removed: a subjective checklist is always ticked green.

### F0 — Pre-flight

- [ ] `git --version` returns exit 0
- [ ] The target path exists and is writable (test-file creation and removal both succeed)
- [ ] Directory classified as `VAZIO` or `BROWNFIELD`, with the value written into `00-preflight.json`
- [ ] The declared script runtime returns exit 0 (`pwsh -v`, `bash --version` or `node -v`)
- [ ] `00-preflight.json` exists and is parseable JSON
- [ ] `state.json` exists with `run_id` and `estado: INIT`

### F1 — Interview

- [ ] `01-entrevista.yaml` is parseable YAML
- [ ] `count(mandatory_fields_filled) == count(mandatory_fields_in_script)`
- [ ] Zero occurrences of the blocklist strings (`a definir`, `depois`, `tanto faz`, `qualquer um`, `você escolhe`, `TBD`)
- [ ] `tipos_de_entidade` has between 3 and 15 items
- [ ] `frentes` has between 1 and 4 items
- [ ] Every type in `tipos_de_entidade` has a non-empty list of mandatory fields
- [ ] `vault_path` is an absolute path and exists (or can be created)
- [ ] `raw_nome_canonico` not empty
- [ ] `criterio_de_sucesso` contains ≥ 1 verb and no blocklist string
- [ ] Every answer has a `literal` field with the transcript of what was said
- [ ] `wc -l transcricao.jsonl` ≤ 18 on the discovery track
- [ ] `count(components with origem=default) / count(components) ≤ 0.30`

### F2 — Contract

- [ ] `02-contrato.yaml` parseable
- [ ] Every declared folder has `zona ∈ {imutavel, wiki, inbox, schema, diario}`
- [ ] There is **exactly one** `imutavel` zone
- [ ] Every type in `types.yaml` maps to exactly one folder
- [ ] Every folder outside schema/immutable has ≥ 1 template or ≥ 1 seed page
- [ ] Every active veto has a non-empty `executor` field
- [ ] `03-aprovacao.yaml` exists with `apresentacao.sha256` and `objeto_aprovado.sha256`
- [ ] `resposta_humana.literal` not empty
- [ ] `apresentado_em < aprovado_em`
- [ ] `dado_sensivel == true` ⇒ `repositorio ∈ {privado, nenhum}` ∧ `sync_nuvem_permitido == false`

### F3 — Skeleton

- [ ] `sha256(02-contrato.yaml) == 03-aprovacao.yaml:objeto_aprovado.sha256`
- [ ] `git rev-parse --is-inside-work-tree` == `true`
- [ ] `git log --oneline | wc -l` ≥ 1
- [ ] Bidirectional diff between the on-disk folders and the contract's == empty
- [ ] Every empty folder contains a `.gitkeep`
- [ ] `.gitignore` ignores the UI state files declared in the contract
- [ ] `git status --porcelain` == empty after the initial commit
- [ ] The first `log.md` entry contains the history from `ajustes.jsonl`

### F4 — Schema

- [ ] `AGENTS.md` exists
- [ ] `AGENTS.md` contains every mandatory heading from the kit's list
- [ ] `types.yaml` parseable
- [ ] `count(types) == count(templates)`
- [ ] Every template has frontmatter delimited by `---` on line 1
- [ ] Every template declares a `type` present in `types.yaml`
- [ ] **Zero occurrences of `<%` or `{{` in template frontmatter values**
- [ ] Every template declares every mandatory field of its type
- [ ] `index.md` and `log.md` exist
- [ ] `vetos.yaml` exists and lists every active veto
- [ ] `AGENTS.md` lists the same number of zones as the contract

### F5 — Enforcement

- [ ] `git config core.hooksPath` returns the kit's hooks path (**read back**, not assumed)
- [ ] `.githooks/pre-commit` exists and is executable
- [ ] `.githooks/pre-push` exists and is executable
- [ ] Adversarial test for VETO-3 executed and `exit_code == 1`
- [ ] Adversarial test for VETO-4 executed and `exit_code == 1`
- [ ] Adversarial test for VETO-6 executed and `exit_code == 1`
- [ ] Adversarial test for VETO-15 (removing a line from `log.md`) executed and `exit_code == 1`
- [ ] **A legitimate zone migration** (with a log entry in the same commit) executed and `exit_code == 0`
- [ ] **A legitimate control commit** executed and `exit_code == 0`
- [ ] `vault-doctor` runs with no syntax error
- [ ] `vault-lint` runs with no syntax error
- [ ] Every installed script responds to `--dry-run`
- [ ] Every script run twice in `--dry-run` produces identical output
- [ ] Every script writes an execution log to a file
- [ ] `05-enforcement.json` records the `exit_code` of all the tests above

### F6 — UI (if applicable)

- [ ] If `superficie_ui == nenhuma`: phase marked `SKIPPED_BY_CONTRACT` and the checklist ends here
- [ ] Every config file written is parseable JSON
- [ ] `app_closed_at` recorded **before** the timestamp of the config writes
- [ ] `reload_confirmed_at` recorded by the human
- [ ] Post-reload read-back performed for **every** changed file
- [ ] For each config: `valor_lido == valor_pretendido`
- [ ] UI state files do **not** appear in `git status`
- [ ] No folder is the target of more than one automatic template mechanism
- [ ] No template referenced by a shortcut points to a nonexistent file

### F7 — Seed

- [ ] ≥ 1 **real** file present in the immutable zone
- [ ] ≥ 3 wiki pages created in this cycle
- [ ] Every created page has frontmatter valid against `types.yaml`
- [ ] Every created page contains ≥ 1 link to the source in the immutable zone
- [ ] `index.md` references 100% of the created pages
- [ ] `log.md` contains an ingest entry and a query entry dated today
- [ ] The query's answer cites ≥ 1 page created during the ingest
- [ ] `vault-doctor` == `PASS` (exit 0)
- [ ] Commit made and `git status --porcelain` == empty

### F8 — Acceptance

- [ ] `vault-doctor --strict` == exit 0
- [ ] G1 through G6 green, with evidence attached
- [ ] **G7 executed by a second agent with no history, with zero questions**, and the result pasted into `08-aceite.md`
- [ ] `08-aceite.md` contains `aceito_por` and `aceito_em`
- [ ] The doctor's **literal** output pasted into the acceptance file
- [ ] `_kit/runs/<run_id>/` committed
- [ ] Daily operations document delivered (what the owner types day to day) — all four criteria below, each verifiable:
  - [ ] The file exists at `<zonas.schema.path>/Manual de Uso.md`
  - [ ] **Zero occurrences of `{{`** in the file (no template placeholder left unsubstituted)
  - [ ] Every contract folder with `container: false` is named in the file
  - [ ] Every `id` in the contract's `tipos[]` is named in the file
- [ ] `state.json` == `LIVE`

---

## 7. Summary

- **16 veto conditions**, all with a named executor. Without an executor, it's a convention — by definition (VETO-10).
- **Every veto has a legitimate, audited exit path.** A veto with no exit teaches the user to turn the veto off.
- **7 binary gates.** No "ready with caveats".
- **20 checks** in `vault-doctor` (13 `FAIL`, 7 `WARN`), with an aggregate exit code.
- **G7, the blind agent, is the only gate that measures replicability** — and the only one that doesn't improve with effort, only with better documentation.
