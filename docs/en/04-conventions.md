---
title: Conventions — naming, tagging and recording
tipo: doc-convencoes
publico-alvo: AI agent that writes inside a Memex vault
---

> 🇧🇷 Portuguese version: [`04-convencoes.md`](../pt-BR/04-convencoes.md)

# 04 — Conventions

> **What this file is.** The rules of form: how to name files, write dates, build wikilinks, apply tags, use callouts, record in the log and write the index.
> **When to read it.** Before writing the first page, and whenever a formatting doubt comes up.
> **Why it matters.** A convention broken here does not raise an error — it breaks the weekly summary parse, disappears from filtered views and vanishes from the graph. The failures in this document are all **silent**.

---

## 1. File naming

### 1.1 General rules

| Rule | Correct | Wrong |
|---|---|---|
| PascalCase with spaces | `Clinica Zona Norte.md` | `clinica_zona_norte.md` |
| **No accents in the file name** | `Automacoes/`, `Integracoes/` | `Automações/` |
| No redundant suffixes | `Processo de Agendamento.md` | `Processo de Agendamento - nota.md` |
| Dates always `YYYY-MM-DD` | `2026-03-04` | `04/03/2026`, `04-03-2026` |
| Subfolders in PascalCase with hyphens | `Paginas-de-Vendas/` | `paginas de vendas/` |

> **Why no accents in the name:** compatibility with URLs, git and command-line tools on mixed systems. **The content is fully accented**; only the file name is not. That asymmetry is deliberate.

### 1.2 Patterns by type

| Type | Pattern | Example (fictional) |
|---|---|---|
| Daily | `YYYY-MM-DD.md` — **flat, no per-year subfolder** (see section 2) | `2026-03-04.md` |
| Weekly summary | `YYYY-W##.md` (ISO week, 2 digits) | `2026-W10.md` |
| Dated source | `YYYY-MM-DD - {Origin} - {Subject} ({format}).md` | `2026-03-04 - Reuniao de Alinhamento - Fluxo de Agendamento (transcricao).md` |
| Meeting | `YYYY-MM-DD - {Type} {Participants} ({subject}).md` | `2026-03-04 - Alinhamento Coordenacao + Consultoria (fluxo de agendamento).md` |
| Request | `YYYY-MM-DD - {Subject} - {Requester}.md` | `2026-03-04 - Automatizar Confirmacao de Consulta - Coordenacao Zona Sul.md` |
| Entity / person / concept | The thing's proper name | `Rede de Clinicas Aurora.md` |
| Resumption | `RETOMAR-{project}.md` | `RETOMAR-integracao-agenda.md` |

**Unique-name rule:** before creating, check whether a page with the same name or a close synonym already exists. A duplicated entity is the most expensive defect to fix — it splits the graph into two pieces that never rejoin on their own.

---

## 2. Dates

- One format across the whole vault: **`YYYY-MM-DD`**. In frontmatter, in file names, in prose, in the log.

> 🔒 **For the dailies, that format is a functional requirement — not an aesthetic preference.**
>
> The date format configured in `daily-notes.json` must be **`YYYY-MM-DD`, flat, with no folder prefix**. With a format that embeds folders (`YYYY/YYYY-MM-DD`, `YYYY/MMMM/YYYY-MMM-DD`), there are reports that the **`Daily notes: Open previous/next daily note` commands disappear from the Command Palette** — and since the journal is mandatory in this kit, losing native day-to-day navigation is not a cosmetic detail.
>
> Anyone wanting dailies split into per-year subfolders is trading native navigation for folder organization. **You don't need that trade:** the grouping by year and month comes from the temporal navigation `.base`, without touching the format. See `05-stack-and-plugins.md`, section 4b.
>
> ❓ **Not verified:** whether the bug still occurs on Obsidian 1.12.7. Reported in the official forum's *Bug graveyard*, with no resolution status. The rule is conservative.
- Time, when needed: **`HH:MM`** in 24h.
- Week: **ISO**, `YYYY-W##` (`##` always two digits: `2026-W07`, not `2026-W7`).
- Relative dates ("last week", "yesterday") **never** go into a wiki page — resolve them to the absolute date before writing. A page is read months later; "yesterday" does not survive.

---

## 3. Wikilinks

### 3.1 Rules

1. **Always** use `[[Name]]` when mentioning an entity that has a page. An entity cited in plain text is invisible in the graph — that is finding #5 of `*lint`.
2. Custom display: `[[Name|displayed text]]`. Systematic use for roles: `[[Ana Ribeiro|Ana (coordenação)]]`.
3. Pointing to a section: `[[Name#Section Title]]`.
4. Block anchor for quotable passages: `^block-id` at the end of the line; reference it with `[[Name#^block-id]]`.
5. **In frontmatter, wikilinks go in quotes:**
   ```yaml
   transcricao_link: "[[2026-03-04 - Reuniao de Alinhamento (transcricao)]]"
   participantes: ["[[Ana Ribeiro]]", "[[Marcos Lima]]"]
   ```
   Without quotes, the YAML parser breaks.

### 3.2 Linking policy

- **First mention** of an entity on each page → wikilink. Subsequent mentions on the same page → optional (plain text is acceptable so as not to clutter the reading).
- **Bidirectionality:** when creating a new page, guarantee at least one **inbound** link from an existing page. A page with no backlink is born an orphan.
- **Do not link** generic concepts that will never have a page ("process", "meeting", "client" in the ordinary sense).

---

## 4. Tag taxonomy

### 4.1 The pattern

Two classes of tag:

**(a) Type tags — flat, mirroring the frontmatter's `type:`.**
```
#empresa  #pessoa  #projeto  #processo  #conceito  #fonte  #reuniao  #demanda
```

**(b) Dimensional tags — hierarchical, in the format `#{dimension}/{value}`.**
```
#frente/operacoes        #frente/marketing
#unidade/zona-norte      #unidade/zona-sul
#produto/plano-basico
```

The convention is **extensible by new dimension**, never by a loose tag. If you need to mark a new facet, create a dimension (`#canal/…`, `#fase/…`) and **declare it in the schema** — do not invent a stray flat tag.

### 4.2 Rules

| Rule | Detail |
|---|---|
| No accents | `#operacoes`, not `#operações` |
| Lowercase, hyphen as separator | `#pagina-de-vendas` |
| Dimension value as a slug | `#unidade/zona-norte` |
| Type tag mirrors the frontmatter | If `type: processo`, the tag is `#processo` |
| Every new dimension is declared in the schema | An undeclared dimension is a `*lint` finding |

### 4.3 What is generic and what belongs to the project

| Element | Class |
|---|---|
| The `#{dimension}/{value}` pattern | Generic — always replicate it |
| The `#frente/*` dimension | Generic in concept; **values** derived from the project's workstreams |
| Entity dimensions (`#unidade/*`, `#cliente/*`) | Fully derived from the project |
| Type tags | Derived from the templates created |

---

## 5. Callouts — fixed semantics

Callouts are not decoration. Each one carries contractual meaning, and `*lint` looks for them.

| Callout | Mandatory use |
|---|---|
| `> [!info]` | Summary/identification at the top of the page. Practically every template opens with one. |
| `> [!warning]` | **Divergence between source and wiki** · pain point · pending definition |
| `> [!success]` | Decision taken · event completed · positive conclusion |
| `> [!todo]` | Current in-progress status · scheduled item |
| `> [!question]` | Open question · agenda item |
| `> [!quote]` | One-sentence summary of a source · verbatim quote |

**Canonical divergence format** (the most important of the set):

```markdown
> [!warning] Divergência
> A fonte [[2026-01-10 - Documento de Escopo]] afirma X.
> A fonte [[2026-03-04 - Reuniao de Alinhamento (transcricao)]], mais recente, afirma Y.
> **Resolvido por recência: a wiki sustenta Y.** A afirmação X permanece registrada
> na fonte original e não foi alterada.
```

Note that the callout records the **resolution**, not just the conflict. A divergence callout with no declared resolution is a `*lint` finding.

---

## 6. The `log.md` format

### 6.1 The contract

The file header declares its own rules:

```markdown
> Append-only. Toda operação ganha entrada com prefixo `## [YYYY-MM-DD] {tipo} | <título>`.
> Parseável por linha de comando: grep -E '^## \[' log.md
```

**Entry format:**

```markdown
## [YYYY-MM-DD] {type} | {context} — {what changed}

One or more body paragraphs: what was done, why, pages touched.
```

The title pattern is **`{context} — {what changed}`**. A title that only states the context ("alignment meeting") is useless in the weekly summary; it has to say what changed.

Examples (fictional):
```
## [2026-03-04] ingest | Transcricao do alinhamento de marco — fluxo de agendamento remapeado, 8 paginas tocadas
## [2026-03-05] decision | Confirmacao de consulta — decidido usar mensagem automatica em vez de ligacao
## [2026-03-09] resumo-semana | 2026-W10 gerado retroativamente (23 entradas)
```

### 6.2 Hard rules

1. **Append-only.** Never edit or reorder previous entries. A correction becomes a new entry.
2. **One `##` line per operation.** The body may have several paragraphs, but never another `##`.
3. **Date in brackets**, in the exact format. The parser depends on it.
4. **Pipe (`|`) with a space on each side**, separating type from title.
5. **Passive capture produces no entry.** Only the `*processa-inbox` that drains it does.

### 6.3 Why the format is rigid

The log is the only structure in the vault read by a **script**, not by an LLM. Breaking the format breaks the weekly summary, and the feedback is fast — the week simply shows up empty. The reference regex is:

```
##\s+\[(\d{4}-\d{2}-\d{2})\]\s+([\w-]+)\s+\|\s+(.+)
```

> ⚠️ Note the `([\w-]+)`. `\w` on its own **does not match a hyphen** — types like `resumo-semana` would be truncated silently. Any new implementation must use the class with the hyphen.

---

## 7. The log's type vocabulary — a design decision

This section documents a decision worth understanding before you copy it, because the reference model **got this wrong** and the mistake is instructive.

### 7.1 What happened in the reference model

The schema declared **7 canonical types**: `ingest`, `query`, `lint`, `capture`, `processa-inbox`, `decision`, `nota`.

Actual measurement after 245 entries:

| Type | Occurrences | Was it in the schema? |
|---|---|---|
| `decision` | 49 | ✅ |
| `build` | 39 | ❌ |
| `capture` | 27 | ✅ |
| `ingest` | 19 | ✅ |
| `nota` | 16 | ✅ |
| `fix` | 14 | ❌ |
| `query` | 7 | ✅ |
| `resumo-semana` | 5 | ❌ |
| `design`, `contrato` | 4 each | ❌ |
| **~40 ad-hoc types** | 1 to 3 each | ❌ (`deploy`, `plano`, `status`, `milestone`, `pesquisa`…) |

In other words: the vocabulary **drifted from 7 to ~50** without anyone deciding it. Two unforeseen types (`build`, `fix`) became the 2nd and 6th most frequent — a sign that the original schema simply did not describe the real work.

### 7.2 The problems the drift causes

| Problem | Practical effect |
|---|---|
| **Useless grouping** | The weekly summary groups by type. With ~50 types, it produces 20 sections of 1 item each. |
| **Impossible to filter** | "Show me every decision" misses everything recorded as `plano`, `status`, `milestone` |
| **No error signal** | An invented type does not error anywhere. The drift is invisible until someone measures it. |
| **Silent truncation** | Hyphenated types broke the original version's parser (§6.3) and vanished from the summary |

### 7.3 This kit's rule

> **A small, locked core + extensions declared explicitly in the project's schema.**

**Locked core — 8 types, valid in any vault generated by this kit:**

| Type | When to use it |
|---|---|
| `ingest` | A raw source was integrated into the wiki |
| `query` | A question was answered from the wiki |
| `lint` | A health-check was run |
| `capture` | Surgical capture (`*salva`) or `*processa-inbox` |
| `decision` | A decision was taken and recorded |
| `build` | Something was built/delivered |
| `fix` | Something broken was fixed |
| `nota` | A record that fits none of the above — **and it is the only wildcard** |

**Extension:** a project may add types, but **only by declaring them in `AGENTS.md`**, with one sentence of definition each. An undeclared type is a `*lint` finding — the lint compares the types used in the log against the declared list and reports the intruders.

### 7.4 Why lock it (and why not lock it further)

**Why lock it:** the value of the log lies in **aggregation**. A vocabulary nobody can enumerate from memory aggregates nothing; it turns into prose with decorative punctuation. Eight types fit in the writer's head and produce summary sections with critical mass.

**Why not reduce it further:** the original 7 failed precisely because they were centered on **vault operations** (`ingest`, `lint`) and ignored the **real work** the vault tracks. `build` and `fix` became the most used types after `decision` because they describe what actually happens in an operational vault. A core with nowhere to fit "I delivered X" and "I fixed Y" forces invention — and invention does not stop at two.

**Why allow declared extension:** locking it completely would produce the same result by another route — everything becomes `nota` and the log loses granularity. The explicit declaration is the toll: adding a type is possible, but it demands a conscious decision and a line of definition in the schema. That separates "we need a new type" from "I couldn't remember which one to use".

**Practical rule for the agent:** when in doubt between a core type and a new one, **use the core one**. Only propose an extension when the same uncovered concept has come up at least 3 times — and propose it to the human, with the count.

---

## 8. `index.md` style

### 8.1 The principle

The index **is not a list of names**. It is a catalog where each line is a dense, dated summary. The reason is operational: the LLM reads the index **before** deciding which pages to open; an index of names forces it to open everything, a descriptive index lets it choose.

### 8.2 The entry format

```markdown
- [[Page Name]] — **NOVO (YYYY-MM-DD)** — {what it is, in 1 to 3 sentences, with
  internal wikilinks and concrete numbers} · ⚠️ {caveat} · 🔴 {blocker}
```

**State markers in use:**

| Marker | Meaning |
|---|---|
| `**NOVO (date)**` | Page created recently |
| `**ATUALIZADO (date)**` | Relevant revision |
| `⚠️` | Caveat, pending item or open divergence |
| `🔴` | Active blocker |
| `✅` | Completed |
| `⏳` | In progress |

### 8.3 Organization

The index **mirrors the folder tree**: one `##` heading per layer, subheadings per subfolder.

```markdown
## 🏢 01 — Unidades
## 👤 02 — Pessoas
## ⚙️ 03 — {Frente 1}
### Processos
### Automações
## 📚 05 — Conhecimento
```

### 8.4 Maintenance rules

1. Every new page enters the index **in the same operation** that created it. It is not a later step.
2. The description is written **for someone who does not know the page** — do not restate the title in other words.
3. `**NOVO**` markers older than ~30 days are removed on the next `*lint` pass.
4. An archived page **leaves the index** and the log entry records the removal.

---

## 9. Frontmatter

### 9.1 The mandatory minimum on every wiki page

```yaml
---
type: {a value from the project's type vocabulary}
status: {a value from that type's status vocabulary}
tags: []
created: YYYY-MM-DD
updated: YYYY-MM-DD
---
```

> ⚠️ **A page with no frontmatter is invisible in the declarative dashboards.** It does not error — it simply does not show up. It is item #1 in any troubleshooting.

### 9.2 Useful optional meta fields

| Field | Use |
|---|---|
| `last_change: YYYY-MM-DD — {description}` | When the change itself needs to be traceable (e.g. a reversed decision) |
| `title:` | In system files (`index`, `log`, `AGENTS`, `RETOMAR`) |

### 9.3 `status:` vocabulary

Each type has its own **closed** set of values. The set lives in the project's schema and is consumed by the dashboards (which translate status into an icon). A status value outside the list shows up without an icon — a visible error signal.

Generic default for artifact types, if the project does not define another:

```
rascunho → em-desenvolvimento → ativo → arquivado
```

---

## 10. Language and writing

- **All content in pt-BR with correct and complete accentuation** — pages, callouts, log entries, index, and the agent's answers in chat.
- **No accents** in: file names, folder names, frontmatter keys, tags and slugs.
- **Write for two readers.** The pages are read by an LLM (which needs rich frontmatter and an opening paragraph stating what the page is about) **and by a human** (who needs readable prose). This is not a conflict: adopt the parseable structure and **refuse** to degrade the writing. A vault written in telegraphese is unreadable to the people who need to trust it.
- **Every page opens with a short paragraph** stating what it is. That serves both as a retrieval summary and as orientation for whoever arrives.

---

## 11. Tasks

Format for an actionable item inside any page:

```markdown
- [ ] Task description 📅 2026-03-10 ⏫
```

| Marker | Meaning |
|---|---|
| `📅` | Due date |
| `⏫` `🔼` `🔽` | High / medium / low priority |
| `➕` | Creation date |
| `✅` | Completion date |

**Meeting action items** follow the format with an explicit owner:
```markdown
- [ ] **[[Ana Ribeiro]]** — enviar o mapeamento do fluxo de agendamento 📅 2026-03-10 ⏫
```

---

## 12. Compliance checklist

Before considering any page written:

- [ ] File name without accents, following the type's pattern
- [ ] Frontmatter present, with `type:` and `status:` from valid vocabularies
- [ ] Content correctly accented
- [ ] Opening paragraph stating what the page is about
- [ ] Every entity that has a page is linked on its first mention
- [ ] At least one inbound backlink exists
- [ ] Absolute dates, `YYYY-MM-DD` format
- [ ] Callouts with the correct semantics; divergences with a declared resolution
- [ ] Tags from the declared vocabulary, no invented flat tag
- [ ] An entry in `index.md` with a description, not just the name
- [ ] An entry in `log.md` with a core type (or a type declared in the schema)
