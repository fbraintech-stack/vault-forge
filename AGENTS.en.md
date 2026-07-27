> 🇧🇷 Portuguese version: [`AGENTS.md`](AGENTS.md)

# AGENTS.md — Read this file first

> **You are an AI agent.** Someone cloned this repository and asked you to build a vault.
> This file is your runbook. Follow it in order. Do not improvise.
>
> *(English documentation: [`docs/en/`](docs/en/) · [`README.en.md`](README.en.md))*

---

## 0. What this repository does

It builds an **LLM-maintained Obsidian vault** — an interlinked wiki that an AI agent
writes and maintains, fed by sources a human deposits and that are never altered.

The pattern comes from Andrej Karpathy's [`llm-wiki.md`](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
gist (Apr 2026), with a conceptual ancestor in Vannevar Bush, *"As We May Think"* (1945).
This kit adds to the original blueprint the layer it lacks: **executable guarantees**.

**The idea in one sentence:** instead of running RAG on every question, compile the sources
**once** into an interlinked wiki and query the wiki. It is a persistent artifact that compounds in value.

**Why it works now and did not before:** human wikis die from maintenance cost.
LLMs don't get bored, don't forget to update a cross-reference, and can touch 15 files in one pass.

---

## 1. The rule you cannot break

> **Do not copy the example structure. Derive the structure from the interview.**

This is mistake #1 and the easiest one to make. Every example in this repository is an **illustration**,
never a template to fill in. A vault with twelve folders nobody asked for is abandoned on day 12.

If you catch yourself creating a folder because "the model has one", **stop**. Go back to the interview.

---

## 2. The path, in order

| Phase | What to do | Document |
|---|---|---|
| **F0** | Pre-flight: check Obsidian ≥ 1.12, git installed, write permission | [`docs/en/06-setup-process.md`](docs/en/06-setup-process.md) |
| **F1** | **Adaptive interview** — discover the real use | [`interview/PROTOCOL.pt-BR.md`](interview/PROTOCOL.pt-BR.md) |
| **F2** | Contract: present the configuration and obtain recorded approval | same as F1 |
| **F3** | Skeleton: create the folders derived from the interview | [`docs/en/02-architecture.md`](docs/en/02-architecture.md) |
| **F4** | Schema: generate the vault's `AGENTS.md` and `types.yaml` | [`templates/`](templates/) |
| **F5** | Enforcement: install the immutability git hook | [`scripts/githooks/`](scripts/githooks/) |
| **F6** | Interface: install and configure the plugins | [`obsidian/`](obsidian/) |
| **F7** | Seed: create the first real pages and ingest the first source | [`docs/en/03-operations.md`](docs/en/03-operations.md) |
| **F8** | Acceptance: run `vault-doctor` and the blind agent test | [`docs/en/07-vetoes-and-gates.md`](docs/en/07-vetoes-and-gates.md) |

**The flow is unidirectional.** There is no going back a phase. If something fails, the run is aborted and
restarts with a new `run_id` — never "fix it and carry on". From F2 onwards (contract approved),
changing the taxonomy produces a hybrid vault where half obeys one schema and half obeys another,
and the lint starts lying.

Each run lives in `_kit/runs/<run_id>/`.

---

## 3. Before writing any file

Check, in this order:

1. Did the interview finish and produce the YAML profile? *If not → go back to F1.*
2. Did the human approve explicitly, and is the approval recorded with a hash? *If not → you have no authorization.*
3. Does what you are about to build carry the same hash as what was shown to them? *If it diverged → stop and show it again.*
4. Is there git in the destination directory? *If not → initialize it first.*

**No `mkdir` happens before those four items.**

---

## 4. The four layers (the model)

| Layer | Role | Who writes | Mutability |
|---|---|---|---|
| **Raw sources** | The origin truth: transcripts, PDFs, documents | The human deposits | **Immutable** — protected by a git hook |
| **Wiki** | The curated, interlinked knowledge | The AI agent | Rewritten freely |
| **Schema** | The operating rules (`AGENTS.md` + `types.yaml`) | Human and agent, together | Co-evolution |
| **Journal** (`07-Diario/`) | The record of the work: what was done, what was decided, **what is still pending** and the pages touched | Human and agent | Appended throughout the day |

**All four are core.** None is derived from the interview. The journal ships in every vault, including
the minimal one: the interview discovers **what needs to be in it** and **at what rhythm**, never whether it exists.

**Golden rule:** when the source and the wiki diverge, **update the wiki** and record the divergence.
The source is untouchable. Do not "fix" it — it is what was said, not what should have been said.

---

## 5. When something goes wrong

| Situation | What to do |
|---|---|
| The human did not answer enough | Deliver the **minimum vault** (3 folders). Do not invent the rest. |
| You do not know a piece of data | **Ask.** Never fill it in by plausibility — that is this kit's failure mode #2. |
| The interview was abandoned | State `SUSPENSO`, valid for 7 days. On resumption, give back a 3-line summary before continuing. |
| The hook blocked a legitimate operation | Use the audited escape hatch. **Never** `--no-verify` without a record. |
| `vault-doctor` failed the vault | Fix it and run again. A vault that does not pass the doctor is not delivered. |

---

## 6. Full documentation

- **Methodology and conceptual model** → [`docs/en/01-methodology.md`](docs/en/01-methodology.md)
- **Folder architecture** → [`docs/en/02-architecture.md`](docs/en/02-architecture.md)
- **Canonical operations** (ingest, query, lint, save…) → [`docs/en/03-operations.md`](docs/en/03-operations.md)
- **Conventions** (names, dates, links, tags, log) → [`docs/en/04-conventions.md`](docs/en/04-conventions.md)
- **Stack and plugins** → [`docs/en/05-stack-and-plugins.md`](docs/en/05-stack-and-plugins.md)
- **Setup process** → [`docs/en/06-setup-process.md`](docs/en/06-setup-process.md)
- **Vetoes and gates** → [`docs/en/07-vetoes-and-gates.md`](docs/en/07-vetoes-and-gates.md)
- **Known pitfalls** → [`docs/en/08-pitfalls.md`](docs/en/08-pitfalls.md)

**Skills** available in [`skills/`](skills/) · **Templates** in [`templates/`](templates/) ·
**Obsidian configuration** in [`obsidian/`](obsidian/) · **Scripts** in [`scripts/`](scripts/)

---

## 7. The final test

Before saying you are done, apply the **blind agent test**:

> Can a second agent, with no history of this conversation, reading only the `AGENTS.md`
> you generated inside the vault, execute a canonical operation **without asking any questions**?

If the answer is no, the vault is not ready — however pretty it looks.
