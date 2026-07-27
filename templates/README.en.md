# vault-forge templates

> 🇧🇷 Portuguese version: [`README.md`](README.md)

Eleven page types, each in **two variants**, plus the `types.yaml` that serves as the contract
between them and the `vault-lint` skill.

---

## Why two variants of every template

This is the costliest defect in the original model, and the reason this folder is shaped the way it is.

Templates in an Obsidian vault normally use macros from the **Templater** plugin as a frontmatter
**value**:

```yaml
created: <% tp.date.now("YYYY-MM-DD") %>
```

That works perfectly **when the note is created inside Obsidian**: Templater intercepts the file
creation and resolves the macro before writing.

But this kit's primary mode of operation is different: **the page is created by an AI agent**,
writing the file straight to disk, outside the application. On that path Templater never runs. The
macro is written **literally**, and the damage cascades:

1. the frontmatter becomes invalid — `created` stops being a date and turns into a string with
   quotes, parentheses and `%`;
2. `.base` panels **can no longer sort or filter by date**;
3. `vault-lint` flags the page in check 5e, and it has to be fixed by hand;
4. in large vaults, this happens across dozens of pages before anyone notices.

### The solution

Each type exists in two files, with explicit roles:

| File | Who uses it | What stands in for the date |
|---|---|---|
| `Name.md` | **human**, creating the note inside Obsidian | Templater macro: `<% tp.date.now("YYYY-MM-DD") %>` |
| `Name.agent.md` | **AI agent**, writing the file directly | literal placeholder: `YYYY-MM-DD` |

The agent reads the `.agent.md` variant, **replaces `YYYY-MM-DD` with the real date** and
`{{titulo}}` with the page name, removes the instruction comment at the bottom, and writes. No
macros, no broken frontmatter.

> **Rule for the agent:** never copy a `.md` (the human variant) to create a page.
> If you find `<%` in the file you're about to write, you picked the wrong template.
> Check 7 in `vault-schema` and check 5e in `vault-lint` exist precisely to catch this.

---

## The files

| Type | Human variant | Agent variant | Default destination folder |
|---|---|---|---|
| `daily` **(core)** | `Daily.md` | `Daily.agent.md` | `07-Diario/` |
| `fonte` | `Fonte.md` | `Fonte.agent.md` | `06-Fontes-Raw/` |
| `reuniao` | `Reuniao.md` | `Reuniao.agent.md` | `12-Reunioes/` |
| `pessoa` | `Pessoa.md` | `Pessoa.agent.md` | `02-Pessoas/` |
| `organizacao` | `Organizacao.md` | `Organizacao.agent.md` | `01-Organizacoes/` |
| `projeto` | `Projeto.md` | `Projeto.agent.md` | `04-Entregas/Projetos/` |
| `processo` | `Processo.md` | `Processo.agent.md` | `03-Operacoes/Processos/` |
| `conceito` | `Conceito.md` | `Conceito.agent.md` | `05-Conhecimento/` |
| `demanda` | `Demanda.md` | `Demanda.agent.md` | `11-Inbox-Demandas/` |
| `decisao` | `Decisao.md` | `Decisao.agent.md` | `05-Conhecimento/Decisoes/` |
| `resumo-semana` | `Resumo-Semana.md` | `Resumo-Semana.agent.md` | `07-Diario/Resumos/` |

> **`daily` is irreducible core** (`nucleo: true` in `types.yaml`). It exists in every vault this kit
> generates, including the minimal one, and is **not derived from the interview** — the interview
> defines the content and the rhythm of the record, never whether the journal exists.
> See `docs/en/02-architecture.md` §3.1.

`types.yaml` — the contract: for each type, the folder, the mandatory fields, the optional ones and
the closed vocabulary for `status`. It's the file `vault-lint` consumes in check 5.

### Document template — not a page type

| File | Produces | Audience |
|---|---|---|
| `Manual-de-Uso.agent.md` | `<schema zone>/Manual de Uso.md` | the **human** who owns the vault |

The manual is the counterpart of `AGENTS.md`: one tells the agent what it may do, the other tells
the person what to type. It is **parameterised by the interview contract** (folders, types,
plugins, operations, cadence and git policy vary per vault) and is generated in phase F4 by the
`vault-schema` skill. The manual's body is pt-BR — it is written for the vault's owner.

> It does **not** go into `types.yaml` and does **not** count towards F4's
> `count(types) == count(templates)` postcondition. There is no human `.md` variant: nobody
> creates a manual from inside Obsidian.

---

## Placeholders in the `.agent.md` variant

| Placeholder | Replace with |
|---|---|
| `YYYY-MM-DD` | the real date, in ISO format (`2026-03-16`) |
| `YYYY-W##` | the ISO week with two digits (`2026-W12`) |
| `{{titulo}}` | the page name, identical to the file name without `.md` |
| `{text in single braces}` | real content, or delete the line |

Single braces (`{like this}`) mark **prose to be written**, not variables to interpolate. If you
don't have the information, delete the line instead of filling it with a guess — a page with
invented data is worse than an incomplete page, because `vault-contexto` will treat it as fact.

---

## Installing into a vault

Copy **both** sets into `00-Sistema/Templates/` and `types.yaml` into `00-Sistema/`.

**Windows (PowerShell):**
```powershell
Copy-Item .\templates\*.md   -Destination .\00-Sistema\Templates\
Copy-Item .\templates\types.yaml -Destination .\00-Sistema\
```

**Unix:**
```bash
cp templates/*.md 00-Sistema/Templates/
cp templates/types.yaml 00-Sistema/
```

Then, in Obsidian: Settings → Templater → `Template folder location` =
`00-Sistema/Templates`. The `.agent.md` variants will be visible in Templater's list and that is
expected — just don't use them manually. If you'd rather hide them from the menu, move them to
`00-Sistema/Templates/agent/` and adjust the path in the skills.

---

## Conventions that apply to every template

- **Minimum frontmatter on every page:** `type`, `status`, `tags`, `created`, `updated`.
- **Dates always `YYYY-MM-DD`.**
- **A wikilink inside frontmatter goes in quotes:** `owner: "[[Ana Ribeiro]]"`,
  `participantes: ["[[Ana Ribeiro]]", "[[Bruno Salles]]"]`.
- **File names without accents** (the content is accented; the name is not) — for compatibility
  with URLs, git and the command line.
- **`updated` changes every time the page changes.** It's the field `vault-lint` uses to detect
  stale claims.
- **Callouts have fixed semantics:** `> [!info]` identification · `> [!warning]` divergence or
  risk · `> [!success]` decision made · `> [!todo]` current status · `> [!question]` agenda ·
  `> [!quote]` literal text from a source.
- **Tasks:** `- [ ] **[[Owner]]** — action 📅 YYYY-MM-DD ⏫`
  (`📅` due date · `⏫` high · `🔼` medium · `🔽` low).

---

## Adding a new type

Don't edit `types.yaml` by hand. Use the **`vault-schema`** skill — it validates the side effects
that slip by unnoticed: a missing template, a missing icon in the `.base` panel, a mandatory field
no existing page has, and a removed status that is still in use.
