# 🔨 vault-forge

**A kit for building AI-maintained Obsidian vaults — derived from an interview, not copied from a mold.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Obsidian](https://img.shields.io/badge/Obsidian-%E2%89%A5%201.12-7c3aed)](https://obsidian.md)
[![pt-BR](https://img.shields.io/badge/docs-pt--BR-009c3b)](docs/pt-BR/)
[![English](https://img.shields.io/badge/docs-English-1e40af)](docs/en/)

> 🇧🇷 **Versão em português:** [README.md](README.md)

---

## The problem

You accumulate meeting transcripts, PDFs, documents, voice notes. Every time you need an
answer, you dump everything into a chat and hope the model finds it. It works once. By the
tenth time you're paying to re-read the same material and getting answers that contradict
the previous ones.

A wiki would solve this — but human-maintained wikis die. Nobody has the discipline to
update fifteen cross-references after every meeting.

## The idea

Compile your sources **once** into an interlinked wiki. Query the wiki, not the sources.
And leave maintenance to something that doesn't get tired:

> *"LLMs don't get bored, don't forget to update a cross-reference, and can touch 15 files in one pass."*
> — Andrej Karpathy, [`llm-wiki.md`](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)

The pattern is his. This repository adds what the blueprint lacks: **guarantees that actually run**.

---

## What makes this different

The internet is full of "Obsidian vault templates". They fail for the same reason: they hand
you somebody else's folder tree. You install twelve folders, use three, and abandon it on day 12.

Here, **nothing is copied**. The agent runs an adaptive interview — each answer determines the
next question — and the structure is *derived* from your actual usage. If you don't have a
source, a decision, and a cadence, it gives you three folders and tells you why.

| | Typical template | vault-forge |
|---|---|---|
| **Structure** | Fixed, copied | Derived from an interview |
| **Source immutability** | Convention ("don't edit") | Git hook that blocks the commit |
| **Validation** | None | 16 veto conditions + health check with exit code |
| **Written for** | A human reading a README | An AI agent executing |
| **Proof it works** | "Trust me" | Blind-agent test |

---

## Usage

```bash
git clone https://github.com/fbraintech-stack/vault-forge.git
cd vault-forge
```

Open Claude Code (or any agent that reads `AGENTS.md`) in the folder and say:

```
Read AGENTS.md and build my vault.
```

The agent will interview you. Answer honestly — including when the answer is "I don't
actually do that". The interview caps at 18 questions and stops on its own once it saturates.

At the end it presents the proposed configuration **tied to your own words** and waits for
explicit approval. Only then does a single file get created.

---

## The four layers

| Layer | Role | Who writes | Mutability |
|---|---|---|---|
| **Raw sources** | Ground truth | You drop them in | **Immutable** — enforced by git hook |
| **Wiki** | Curated, interlinked knowledge | The AI agent | Freely rewritten |
| **Schema** | Operating rules | Both of you | Co-evolving |
| **Journal** | The record of the work: what was done, what was decided and **what is still pending** | Both of you | Appended throughout the day |

All four ship in **every** generated vault, including the minimal one. The journal in particular is
not optional and is never asked about in the interview: a vault does not exist only to avoid losing
data — it exists to organize the project, to search it, and to know what is missing. Without a
journal, the vault stores what is known but does not know what is left to do.

**Golden rule:** when a source and the wiki disagree, update the **wiki** and record the
divergence. The source is what was said — not what should have been said.

---

## ⚠️ Translation status

The documentation (`docs/`) is available in **both English and Portuguese**. The **interview
protocol** (`interview/`) and the **blueprints** (`blueprints/`) — roughly 4,900 lines — are
currently **Portuguese-only**.

This does not block usage: an AI agent reads Portuguese without trouble, and `AGENTS.md` drives the
flow in both languages. But a human reader who doesn't speak Portuguese will find the centerpiece of
the kit in the wrong language. Translation is planned; contributions are welcome.

## What's inside

```
vault-forge/
├── AGENTS.md              ← entry point for the AI agent
├── interview/             ← the adaptive interview protocol
├── docs/en/               ← methodology, architecture, operations, conventions,
│   └── pt-BR/               stack, process, vetoes and known pitfalls
├── templates/             ← page templates + types.yaml (schema)
├── obsidian/              ← canonical plugin configuration
├── scripts/               ← git hooks, vault-doctor, utilities
├── skills/                ← vault operation skills
└── blueprints/            ← profiles per usage archetype
```

---

## Design decisions worth explaining

**Unidirectional flow.** There is no going back a phase. A failure aborts the run and starts
clean. Patching mid-flight produces a hybrid vault — half obeys one schema, half obeys another,
and validation starts lying to you.

**Immutability with an audited exit.** The git hook blocks source edits but allows legitimate
migration between zones, with a record. A veto without an exit teaches users to disable the
veto — which is exactly what happened in the reference vault, on the day the veto was born.

**Templates in two variants.** Templater macros only resolve inside Obsidian. When an agent
creates the page, the macro is written literally and the frontmatter breaks. So every template
ships as `.md` (human) and `.agent.md` (agent).

**Bases over Dataview.** Bases is core, declarative and parseable. DataviewJS executes
JavaScript with access to Obsidian's `app` object — in a vault that ingests external sources,
that's an attack surface, not a convenience.

**Lean stack, by data not taste.** Plugins with no maintenance for over a year were left out,
with their last-update date documented.

---

## Credits

- **Original architecture:** [`llm-wiki.md`](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f), Andrej Karpathy (Apr 2026)
- **Conceptual ancestor:** Vannevar Bush, *"As We May Think"* (1945)
- **Obsidian:** [obsidian.md](https://obsidian.md)

Built from a real production vault — two months of operation, a few hundred pages, and an
adversarial audit that found thirteen defects. The defects became tests.

## License

MIT — see [LICENSE](LICENSE).
