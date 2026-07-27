---
title: Setup process — the nine phases (F0–F8)
tipo: doc-processo
publico-alvo: AI agent that will install a Memex vault from scratch
---

> 🇧🇷 Portuguese version: [`06-processo-de-setup.md`](../pt-BR/06-processo-de-setup.md)

# 06 — Setup process: F0 to F8

> **This document's axiom:** a process that can go backwards isn't a process, it's a conversation.
> Every phase is unidirectional. Failure does not roll back: **failure aborts the run and restarts with a new `run_id`**.

This document defines **how** a kit vault comes into being. What each phase receives, what it
writes to disk, what must be true before it starts, what must be true for it to finish, and
**who** executes it.

---

## 1. Structural rules (they outrank any individual phase)

| # | Rule | Practical consequence |
|---|---|---|
| **R1** | **Unidirectional flow.** No phase returns to the previous one. | Failure in `Fn` ⇒ `ABORTED` + a new run from `F0`/`F1` with a new `run_id`. There is no "fix it and resume where you left off" when the veto is structural. |
| **R2** | **Every phase produces an artifact on disk.** | A phase with no file written = a phase that was not executed. Conversation memory is not a deliverable. |
| **R3** | **Every veto condition has an executor.** | Each `VETO-n` points to a runnable command. With no executor, it is demoted to a *convention* and cannot be cited as a control (see `07-vetoes-and-gates.md`). |
| **R4** | **Read-back is mandatory.** | No action is declared complete based on the tool's response — only on re-reading the real state (file, `git status`, `data.json`, `vault-doctor` output). |
| **R5** | **The trail is append-only.** | `_kit/runs/<run_id>/` and `log.md` only ever receive *appends*. Editing history is `VETO-15`. |
| **R6** | **Testimony ≠ derivation.** | What the human said (`01-entrevista.yaml`) and what the agent decided (`02-contrato.yaml`) live in separate files. Mixing them makes it impossible to re-derive the contract when the derivation rules change, and impossible to know exactly what was approved. |

### Execution directory

Every run writes to:

```
_kit/runs/<run_id>/
```

`run_id` is unique per installation attempt (suggested: `YYYY-MM-DD-<letter>`, e.g. `2026-07-26-a`).
An aborted run **is not deleted** — it stays on disk as a record of what failed.

---

## 2. The state machine

```
INIT ──► ENTREVISTA ──► CONTRATO ──► ESQUELETO ──► SCHEMA ──► ENFORCEMENT ──► UI ──► SEED ──► ACEITE ──► LIVE
  │            │             │             │           │             │          │       │         │
  └────────────┴─────────────┴─────────────┴───────────┴─────────────┴───────────┴───────┴─────────┘
                                            │
                                            ▼
                                        ABORTED   (terminal)
```

The current state lives in `_kit/runs/<run_id>/state.json`.

**There is no return edge anywhere in the graph.** Every transition points either to the next
state or to `ABORTED`. The only way out of `ABORTED` is to create a new `run_id`.

Additional states:

| State | When | Exit |
|---|---|---|
| `SUSPENSO` | The human abandons the interview with coverage < 100%. Nothing is created outside `_kit/runs/<run_id>/`. | 7-day TTL. Resuming requires handing the human a 3-line summary of what was already said and obtaining an explicit `continue` — their context expired too. Once the TTL lapses ⇒ `ABORTED` (transcript preserved). |
| `SKIPPED_BY_CONTRACT` | A phase marker, not a run marker. Applies only to `F6`. | The run proceeds normally. |

### Why there is no return edge

Because rolling back preserves **state derived from an abandoned hypothesis**. If the taxonomy
changes mid-installation, half the pages obey the old schema and half the new one — and the
lint starts lying: it validates against the current manifest and approves files that were born
under a different one. A hybrid vault doesn't throw an error; it produces the wrong result with
the appearance of being right.

The same holds for the interview. If the vault's classification axis changes after the branch
questions have already been asked, those answers were gathered under a different hypothesis.
Reusing the **transcript as reading material** is legitimate economy; reusing an **answer as an
answer** is assembling somebody else's vault.

---

## 3. The nine phases

Executor: **A** = AI agent · **H** = human. Wherever `H` appears, the agent **stops and waits**.
It does not simulate, does not presume, does not fill in.

---

### F0 — Environment pre-flight

| Field | Definition |
|---|---|
| **Executor** | A |
| **Input** | Absolute path of the target directory + operating system |
| **Precondition** | The target directory exists **or** can be created; the operator has write permission |
| **Action** | Detect `git --version`; presence of `.git`; script runtime (`pwsh -v` / `bash --version` / `node -v`); presence of the declared UI surface; classify the directory as `VAZIO` (empty) or `BROWNFIELD` |
| **Output** | `_kit/runs/<run_id>/00-preflight.json` — environment inventory + `run_id` + initial `state.json` |
| **Postcondition** | `git.ok == true` **and** the directory classified, with the value written into the JSON |
| **Applicable vetoes** | VETO-2, VETO-8, VETO-11 |

A `BROWNFIELD` directory (one that already has files) **does not block**, but it locks the
installation mode to `ADITIVO` (additive): the kit never overwrites a pre-existing file. If a kit
path would collide with an existing file, the run aborts before writing a single byte.

---

### F1 — Context interview

| Field | Definition |
|---|---|
| **Executor** | **H answers**, A conducts and transcribes |
| **Input** | `00-preflight.json` + the kit's interview script |
| **Precondition** | F0 completed with `git` present |
| **Action** | Apply the closed script of mandatory questions, one at a time. A vague answer is **re-asked, never interpreted**. Every question sent and every answer are appended to `transcricao.jsonl` |
| **Output** | `_kit/runs/<run_id>/01-entrevista.yaml` (**literal testimony, immutable once the phase ends**) + `transcricao.jsonl` |
| **Postcondition** | Zero `null` fields; zero values from the blocklist (`a definir`, `depois`, `tanto faz`, `qualquer um`, `você escolhe`, `TBD` — i.e. "to be defined", "later", "whatever", "any of them", "you choose", "TBD"); every answer carries a `literal` field containing the transcript of what was said |
| **Applicable vetoes** | VETO-1, VETO-7, VETO-16 |

**Mandatory fields** (missing any one of them is VETO-1):

| Field | Why it blocks |
|---|---|
| `vault_path` (absolute path) + `vault_nome` | With no physical target, F3 has nowhere to build |
| `ambiente` (OS, shell, `VAZIO`/`BROWNFIELD`) | Carried over from F0; determines the installation mode |
| `dono` (name + role) | Defines the voice and scope of `AGENTS.md` |
| `dominio` (what the vault is about, 1 sentence) | Without it, the taxonomy is guesswork |
| `frentes[]` (1 to 4 axes) | They define the top-level folders. More than 4 = fragmentation; fewer than 1 = a vault with no axis |
| `tipos_de_entidade[]` (3 to 15) | Each type becomes a template + an entry in the manifest. Above 15, the owner won't maintain them |
| `campos_obrigatorios_por_tipo` | Without it there is no `types.yaml`, therefore no lint, therefore VETO-4 and the schema gate are born unexecutable |
| `raw_nome_canonico` | It's the path the immutability hook protects. Without it, the veto can't be generated |
| `artefatos_imutaveis[]` × `artefatos_que_amadurecem[]` | Zone is a property **of the artifact**, never of the topic (see §5) |
| `cadencia` (daily / weekly / occasional) | Determines the **rhythm** of the journal (per calendar day vs. per work session) and whether there's a periodic summary. It does **not** determine whether the journal folder exists: `07-Diario/` is core and always ships |
| `idioma` | Locks the language of templates and messages |
| `sync` (git remote yes/no + URL + provider) | Determines whether hooks and auto-commit make sense |
| `dado_sensivel` (boolean) + `sync_nuvem_permitido` | Input to VETO-16 |
| `superficie_ui` | If `nenhuma` (none), F6 is skipped **by design**, not by oversight |
| `criterio_de_sucesso` (1 verifiable sentence, with a verb) | It's what the final gate will measure |

**Refinement loop.** As long as nothing has been written outside `_kit/runs/<run_id>/` and the
contract has not been approved, adjusting the proposal is work *within* the phase, not a return
*to* the phase:

```
REFINAMENTO  ⟺  (aprovado == false) ∧ (bytes written outside _kit/runs/<run_id>/ == 0)
otherwise    ⟹ ROLLBACK ⟹ VETO-8 ⟹ ABORTED + new run_id
```

Budget: discovery ≤ 18 questions; adjustments ≤ 2 per round, ≤ 6 in total; ≤ 3 rounds.
A third round closed without approval ⇒ one frozen minimal final proposal ⇒ explicit approval
or `ABORTED`. **An unapproved vault is never born.** Blowing the round budget is a process
problem, not a licence to act without consent.

**Consent by omission.** An answer in `{"I don't know", "you decide", "whatever",
"anything works", silence}` is classified `aprovado_por_omissao`: the construction scope is
limited to the minimum mandatory layer, and the review goes to `pendencias` with
`resolver_ate`. Nobody builds eleven folders on consent by omission.

---

### F2 — Vault contract · **point of no return**

| Field | Definition |
|---|---|
| **Executor** | A generates, **H approves** |
| **Input** | `01-entrevista.yaml` |
| **Precondition** | Interview 100% complete (F1 postcondition green) |
| **Action** | Derive **mechanically** from the interview: folder tree with a `zona` per folder, type manifest (`types.yaml`), mutability matrix, list of active vetoes with executors, list of scripts to install. Render into `02-contrato.md` for human reading and present it |
| **Output** | `02-contrato.yaml` + `02-contrato.md` + `03-aprovacao.yaml` |
| **Postcondition** | `03-aprovacao.yaml` contains the `sha256` of the contract, the `sha256` of the presentation that was shown, the human's **literal words**, `aprovado_por` and `aprovado_em`; and `apresentado_em < aprovado_em` |
| **Applicable vetoes** | VETO-1, VETO-7, VETO-13, VETO-16 |

**Proof of approval is a hash, not a boolean.** An `aprovado: true` field written by the very
agent that made the proposal is self-certification: it guarantees that *something* was approved,
never that **this** thing was. Between approval and the `mkdir`, the YAML can change — through an
adjustment, a correction, a bug — and the boolean stays green, lying. That's why the record
stores two hashes, and F3 checks both before the first `mkdir`:

```
sha256(02-contrato.yaml) == aprovacao.objeto_aprovado.sha256 ?
   no → VETO-13. BLOCK. "What I'm about to build is not what was approved."
render(02-contrato.yaml) == the content of 02-contrato.md that was presented ?
   no → VETO-13. BLOCK. "What was shown is not what's in the contract."
```

Two hashes, two comparisons, zero judgement.

#### The point of no return

**Approving the contract closes the run.** After that, changing taxonomy, types or zones requires
a **new run**, not an edit.

Three reasons, all verifiable:

1. **Hybrid vault.** A taxonomy changed mid-installation produces half the pages under the old
   schema and half under the new one. The lint validates against the current manifest — and
   approves files that were born under a different one. The guarantee system starts lying
   instead of failing.
2. **The approval loses its object.** The human approved a contract with a specific hash.
   Editing the contract afterwards invalidates the only proof of consent that exists.
3. **Enforcement is generated from the contract.** The immutability hook, `types.yaml`, the
   `AGENTS.md` headings — everything is derived from F2. Changing the source without regenerating
   produces vetoes that protect paths that no longer exist.

Before F2, changing is free: nothing has been written into the world. After F2, changing costs a
whole run — and that's intentional. The cost is what makes the interview be taken seriously.

---

### F3 — Skeleton and version control

| Field | Definition |
|---|---|
| **Executor** | A |
| **Input** | Approved `02-contrato.yaml` + `03-aprovacao.yaml` |
| **Precondition** | The double hash check from §F2 is green |
| **Action** | Create the tree exactly as specified in the contract (an empty folder gets a `.gitkeep`); `git init` if needed; write `.gitignore` (mandatorily ignoring the UI state files, e.g. `workspace.json` / `workspace-mobile.json`); copy the run's `ajustes.jsonl` into the first `log.md` entry; initial commit |
| **Output** | Physical tree + initial commit with the hash recorded in the run |
| **Postcondition** | `git log` ≥ 1 commit; bidirectional diff between the on-disk tree and the contract's tree == empty; `git status --porcelain` == empty |
| **Applicable vetoes** | VETO-2, VETO-11, VETO-13, VETO-16 |

> The diff is **bidirectional**: a contract folder missing from disk fails, and a folder on disk
> that isn't in the contract fails too. Drift always starts with the second case.

---

### F4 — Schema layer

| Field | Definition |
|---|---|
| **Executor** | A |
| **Input** | `02-contrato.yaml` + skeleton |
| **Precondition** | F3 green |
| **Action** | Write `<schema>/AGENTS.md`, `<schema>/types.yaml` (machine-readable manifest), `<schema>/vetos.yaml`, one template per declared type, plus a valid `index.md` and `log.md` |
| **Output** | `AGENTS.md` + `types.yaml` + `vetos.yaml` + N templates |
| **Postcondition** | `count(types) == count(templates)`; every template declares a `type` present in `types.yaml`; each template's frontmatter is a superset of its type's mandatory fields; zero macros in frontmatter **values** |
| **Applicable vetoes** | VETO-4, VETO-6, VETO-10, VETO-11 |

**Dual-read requirement (non-negotiable).** Every template must be valid on both consumption
paths: through the notes app (via the template plugin) **and** by direct copy from an LLM through
the filesystem. In practice that means **a literal default value in the frontmatter**; a dynamic
date macro lives in a sibling `.tpl` file, never in the `.md` the agent copies.

In a real production vault the opposite was observed: every template used a date macro as the
value of `created:`. The primary mode of operation declared in the manual itself was "the agent
creates the page by copying the template" — and the agent wrote the macro literally. Result:
invalid frontmatter on every page created through the main path, date sorting broken, and the
lint failing the system's own output.

---

### F5 — Enforcement layer

| Field | Definition |
|---|---|
| **Executor** | A |
| **Input** | Contract + installed schema |
| **Precondition** | F4 green |
| **Action** | Install `.githooks/pre-commit` and `pre-push`; configure `core.hooksPath` **and read the configuration back**; install `vault-doctor` and `vault-lint`; install the contract's periodic scripts; **provoke every active veto in a sandbox and record the `exit_code`** |
| **Output** | Hooks + scripts + `05-enforcement.json` with the result of each adversarial test |
| **Postcondition** | **Every active veto was tested with a case it must reject, and it rejected it.** And a legitimate control case passed with `exit 0` |
| **Applicable vetoes** | VETO-3, VETO-9, VETO-10, VETO-15, VETO-16 |

An untested veto is a nonexistent veto. Installing the hook without provoking the failure is a
false delivery — the hook may have a syntax error, a wrong path, or simply never be invoked
because `core.hooksPath` didn't take.

Testing the legitimate case is equally mandatory: a hook that blocks normal operation gets
uninstalled in the first week, and the veto dies with it.

---

### F6 — UI layer · **conditional**

| Field | Definition |
|---|---|
| **Executor** | A configures, **H confirms the reload** |
| **Input** | `superficie_ui` from the contract |
| **Precondition** | F5 green. If `superficie_ui: nenhuma`, the phase is marked `SKIPPED_BY_CONTRACT` and the run proceeds |
| **Action** | Close the app (record `app_closed_at`); write the configs; ask the human to reload (record `reload_confirmed_at`); **re-read every changed file after the reload** |
| **Output** | Configs written + `06-ui-readback.json` with the values read back |
| **Postcondition** | For each config: `valor_lido == valor_pretendido` (value read == value intended). A divergence means a lost write ⇒ rewrite with the app closed and repeat |
| **Applicable vetoes** | VETO-5, VETO-13 |

Notes apps tend to rewrite their configuration files on close, **overwriting edits made while the
app was open**. A config written ≠ a config active. Only the reload is human; the verification
is not.

No veto or core script in the kit depends on the UI surface. It's an optional layer — that's what
lets the kit survive for people who use another editor or only the CLI.

---

### F7 — Seed · proof of life

| Field | Definition |
|---|---|
| **Executor** | **H provides the source**, A runs the cycle |
| **Input** | **One real source from the owner**, deposited in the immutable zone |
| **Precondition** | F5 green (F6 green or skipped by contract) |
| **Action** | Run the full canonical cycle once: `ingest` → wiki pages → `index.md` → `log.md`. Then run `query` against what just came in |
| **Output** | ≥ 3 wiki pages, updated `index.md`, 2 entries in `log.md` (ingest + query), commit |
| **Postcondition** | `vault-doctor` == `PASS` **and** the `query` response cites at least one page created during the ingest |
| **Applicable vetoes** | VETO-7, VETO-12, VETO-14 |

A fictitious demo source does **not** satisfy this. The goal is to prove that the vault works for
**that owner's** material, not for the kit's material. A vault delivered without a seed is a
skeleton: without one complete pass through the cycle, nobody knows whether the cycle works.

---

### F8 — Acceptance and handover

| Field | Definition |
|---|---|
| **Executor** | A presents, **H accepts** |
| **Input** | All the run's artifacts |
| **Precondition** | F7 green |
| **Action** | Run `vault-doctor --strict`; execute the **blind agent test** (G7); present the 7 gates; obtain explicit acceptance; hand over the daily operations document |
| **Output** | `08-aceite.md` with `aceito_por`, `aceito_em` and the doctor's **literal output** |
| **Postcondition** | Run state == `LIVE`. The `_kit/runs/<run_id>/` folder becomes **immutable** |
| **Applicable vetoes** | VETO-10, VETO-12, VETO-14, VETO-15 |

There is no "done with caveats". A caveat is debt with no due date — in a real production vault,
a delivery marked "passes with caveats" still had the same caveats open two months later.

---

## 4. Summary table

| Phase | Executor | Output artifact | Passing gate |
|---|---|---|---|
| **F0** Pre-flight | A | `00-preflight.json` | `git` present; directory classified |
| **F1** Interview | H + A | `01-entrevista.yaml`, `transcricao.jsonl` | 0 empty fields, 0 evasive strings |
| **F2** Contract | A → **H** | `02-contrato.yaml/.md`, `03-aprovacao.yaml` | double hash checks out; `aprovado_por` recorded |
| **F3** Skeleton | A | tree + initial commit | bidirectional diff tree × contract == empty |
| **F4** Schema | A | `AGENTS.md`, `types.yaml`, `vetos.yaml`, N templates | `count(types) == count(templates)` |
| **F5** Enforcement | A | hooks + scripts + `05-enforcement.json` | every veto tested rejected the bad case and approved the good one |
| **F6** UI | A → **H** | configs + `06-ui-readback.json` | values read back == values intended |
| **F7** Seed | H + A | pages + `index.md` + `log.md` | doctor `PASS` + query cites the ingest |
| **F8** Acceptance | A → **H** | `08-aceite.md` | 7 gates green, including the blind agent |

---

## 5. Zone is a property of the artifact, never of the topic

A classic modelling mistake: deciding mutability by **topical folder**. In a real production
vault, everything meeting-related went into the immutable zone — including *scheduled* meetings,
which by nature change. The patch was to create a new layer just for them; the conceptual defect
only surfaced when the immutability veto blocked a legitimate operation.

The interview (F1) asks explicitly:

- **What arrives finished and never changes?** → immutable zone
- **What is born incomplete and matures?** → wiki zone

The same topic can have artifacts on both sides. That's normal and expected.

---

## 6. What stays human, by explicit decision

| # | Stays human | Reason |
|---|---|---|
| N1 | The interview answers (F1) | Automating = inferring = inventing somebody else's vault |
| N2 | Approving the contract (F2) | A point of no return needs an owner. Automatic approval is nobody's approval |
| N3 | Deciding what counts as a source | Automatically ingesting everything clogs the vault and destroys the signal |
| N4 | The synthesis in the ingest | It's the intellectual work of the system. Automating that trades the vault for an indexer |
| N5 | Reloading the UI | It depends on the app's lifecycle. The **verification** is automated; the act is not |
| N6 | Resolving contradictions between sources | The machine flags, the human decides |
| N7 | `git push` | Publishing is a deliberate act |
| N8 | Final acceptance (F8) | The success criterion was declared by a human in F1; only they can close it |
| N9 | Deleting any file | No exceptions. The kit does not delete — it marks as archived and moves, with confirmation |

---

## 7. One-screen summary

- **9 unidirectional phases**, F0 to F8. Failure doesn't go back: it aborts and restarts with a new `run_id`.
- **Point of no return:** F2, the contract approval. After it, taxonomy is immutable **within the run**.
- **Proof of approval is a hash**, not a boolean — two hashes checked before the first `mkdir`.
- **`ABORTED` is terminal** and the aborted run stays on disk.
- **Zone is a property of the artifact**, never of the topic.
- **9 points stay human** by declared decision, not by technical limitation.

> See `07-vetoes-and-gates.md` for the vetoes, the gates and the binary checklists for each phase.
