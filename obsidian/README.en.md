# `obsidian/` — the vault's canonical configuration

> 🇧🇷 Portuguese version: [`README.md`](README.md)

The files in this folder are the contents of the `.obsidian/` directory of a new vault assembled with the kit's recommended stack. Copy them, swap the placeholders, apply them in the order described below.

**The rationale behind every choice is in [`docs/en/05-stack-and-plugins.md`](../docs/en/05-stack-and-plugins.md).** This README is only the procedure.

> ⚠️ **Prerequisite:** Obsidian **≥ 1.12.2** desktop. Templater requires `minAppVersion 1.12.2` and the core `bases` plugin only exists from 1.9 onward. Below that, Templater won't load and `.base` files open as raw text.

---

## 1. Placeholders

Every path that depends on your project is in the `{{NAME}}` format. **Replace all twelve before applying any file.** The examples in the third column are the folder conventions used throughout the rest of the kit — adapt them to the tree you defined.

| Placeholder | What it is | Example |
|---|---|---|
| `{{SISTEMA}}` | Folder for the schema and the agent manual | `00-Sistema` |
| `{{TEMPLATES}}` | Single templates folder | `00-Sistema/Templates` |
| `{{ENTIDADES}}` | People, organizations and the like | `01-Entidades` |
| `{{DOMINIO_1}}` | The vault's first topic area | `03-Operacoes` |
| `{{DOMINIO_2}}` | Second topic area | `04-Projetos` |
| `{{CONHECIMENTO}}` | Timeless concepts | `05-Conhecimento` |
| `{{FONTES_RAW}}` | Raw sources — **immutable** | `06-Fontes-Raw` |
| `{{DIARIO}}` | Daily notes | `07-Diario` |
| `{{CANVAS}}` | Canvases and drawings | `08-Canvas` |
| `{{PAINEIS}}` | `.base` files | `09-Paineis` |
| `{{INBOX}}` | Quick capture | `11-Inbox` |
| `{{REUNIOES}}` | Meeting minutes | `12-Reunioes` |

**Bulk replacement (PowerShell), from the kit root:**

```powershell
Get-ChildItem -Path .\obsidian -Recurse -Filter *.json | ForEach-Object {
  (Get-Content $_.FullName -Raw) `
    -replace '\{\{TEMPLATES\}\}', '00-Sistema/Templates' `
    -replace '\{\{DIARIO\}\}',    '07-Diario' `
    -replace '\{\{DOMINIO_1\}\}', '03-Operacoes' |
  Set-Content $_.FullName -Encoding UTF8
}
```

> ⚠️ **Do not replace `{{DATE:...}}` or `{{VALUE:...}}` in `quickadd/data.json`.** They are not this kit's placeholders — they are **QuickAdd's own syntax** and must survive intact. The regexes above only touch the names in the table; keep that discipline if you write your own.
>
> ⚠️ Same for `{{date}}` in `obsidian-git/data.json` — that's the Obsidian Git date token.

---

## 2. The rule that breaks everything if ignored

> **Never edit a `data.json` with Obsidian open.**

Each plugin keeps its settings **in memory** while it's active, and **rewrites the file when it's disabled or when the app closes**. If you edit the JSON with Obsidian open and then close normally, the plugin overwrites your edit with whatever it had in memory. You see no error at all — the config simply didn't take, and you'll spend half an hour looking for a syntax error that doesn't exist.

**The correct order is always:** close (or `Reload app without saving`) → edit → reload.

---

## 3. Application order, in stages

Order matters for a mechanical reason: a `data.json` pasted **before the plugin exists** is ignored; pasted **with the plugin enabled** it gets overwritten.

> **Relationship to the kit's F0–F8 phases.** The stages below are the mechanical detail of installing Obsidian, not a parallel process. They fit inside the phases defined in [`docs/en/06-setup-process.md`](../docs/en/06-setup-process.md), which remains the authority on the vault creation flow. The numbering is kept separate (Stage 0–5 × F0–F8) precisely so the two aren't confused.

### Stage 0 — Structure (Obsidian CLOSED)

1. Create the vault folder and **the entire folder tree** referenced by `folder_templates`.
   > **The folders must exist BEFORE the folder templates.** Templater doesn't create folders — it only matches paths. A missing folder means a template that never fires, silently.
2. Put the templates in `{{TEMPLATES}}/`. The names must match exactly those in `templater-obsidian/data.json`.
3. `git init` at the vault root. Obsidian Git requires an already-initialized repository (`basePath: ""` means "the vault root").
4. Copy `gitignore-recomendado.txt` from this folder to `.gitignore` at the vault root. **Before the first commit** — otherwise `workspace.json` is already in the history.

### Stage 1 — Core (Obsidian OPEN)

5. Open the vault → **Trust author** (required for community plugins).
6. Settings → *Community plugins* → **Turn on community plugins**.
7. Close Obsidian and copy: `core-plugins.json`, `daily-notes.json`, `templates.json`, `graph.json`, `app.json`, `appearance.json`, `hotkeys.json`. Reopen.

### Stage 2 — Install the plugins

8. Install **in this order** — it reflects conceptual, not technical, dependency:

   | # | Plugin | Why this position |
   |---|---|---|
   | 1 | **Templater** | Everything else assumes the folder templates |
   | 2 | **Linter** | Install early, **but don't enable rules yet** — see Stage 5 |
   | 3 | **Local REST API with MCP** | Independent |
   | 4 | **QuickAdd** | **After Templater** — the choices point to templates that Templater processes |
   | 5 | **Find orphaned files** | Independent |
   | 6 | **Tasks** | Registers the `TQ_*` types in `types.json` by itself — don't create them by hand |
   | 7 | **Advanced URI**, **Omnisearch**, **Tag Wrangler** | Independent, any time |
   | 8 | **Obsidian Git** | **Last**, and only after `git init`. Enabled too early, the first auto-commit captures a half-finished vault. |

9. **Enable each plugin right after installing it** — the toggle is what writes the id into `community-plugins.json`.

### Stage 3 — Apply the configurations

10. **Close Obsidian completely.**
11. Copy each `plugins/<id>/data.json` from this folder into the vault's `.obsidian/plugins/<id>/`.
12. Reopen Obsidian.

### Stage 4 — Validation

| Test | Expected |
|---|---|
| Create a note in `{{DOMINIO_1}}/Processos` | It's born with `Processo.md`'s frontmatter |
| Ctrl+P → *QuickAdd: Nova Demanda* | Asks for the title and creates `{{INBOX}}/YYYY-MM-DD - Titulo.md` |
| Open a `.base` file in `{{PAINEIS}}` | The table renders. If it opens as text: the core `bases` plugin is off, or Obsidian < 1.9 |
| Type `- [ ] test` and click the checkbox twice | It becomes `[/]` and then `[x]` with a date ✅ |
| Wait 15 min, or Ctrl+P → *Git: Commit all changes* | A commit `vault: auto-commit YYYY-MM-DD HH:mm` appears |

### Stage 5 — Linter, last and slowly

The Linter is the only plugin in the stack that **edits your files in bulk**. Its own documentation warns that certain rule combinations produce undesired results.

1. **Commit the whole vault.** No exceptions.
2. Enable **only the YAML rules**. Those are the ones that solve the real problem (divergent frontmatter).
3. Run it over **one folder**, not the vault. Check the diff in git.
4. Only then run it across the whole vault, and add other categories **one at a time**.

---

## 4. How to reload a plugin after editing its `data.json`

Three routes. Pick whichever is convenient — they all work.

**Via CLI** (requires Obsidian **open** and the `obsidian` CLI installed):

```powershell
obsidian plugin:reload id=templater-obsidian
obsidian dev:errors
```

With more than one vault open, specify which:

```powershell
obsidian vault="meu-vault" plugin:reload id=quickadd
```

**Via the interface** (always works, no CLI needed):

- **Method A — toggle.** Settings → *Community plugins* → switch the plugin's toggle off → back on. It re-reads `data.json` from disk.
- **Method B — `Reload app without saving`.** Ctrl+P → *Reload app without saving*. Reloads all of Obsidian **without writing the in-memory state**. It's the right command when you've just hand-edited JSON — closing "normally" would overwrite the edit.
- **Method C — the safest.** Close Obsidian → edit → reopen.

---

## 5. Inventory of this folder

### App configuration

| File | Contents | Placeholders |
|---|---|---|
| `core-plugins.json` | 30 core plugins. `bases: true` (mandatory), `sync: false`, `templates: false` (Templater takes over) | — |
| `community-plugins.json` | The stack's 10 ids, in load order | — |
| `daily-notes.json` | Only `folder`. **No `template` key** — a deliberate decision, see below | `{{DIARIO}}` |
| `templates.json` | Folder and formats for core Templates, kept as a fallback | `{{TEMPLATES}}` |
| `graph.json` | 6 color groups by tag, empty `search` | example tags |
| `app.json` · `appearance.json` · `hotkeys.json` | `{}` — literally empty | — |

**On `daily-notes.json` without `template`:** if core defines a template for the journal **and** Templater has a folder template for the same folder with `trigger_on_file_creation: true`, both fire and the content comes out duplicated. This kit resolves that by giving authority to Templater, which has access to `tp.date` and `tp.file`. **If you prefer the opposite**, remove the journal folder template from `templater-obsidian/data.json` and add `"template": "{{TEMPLATES}}/Daily"` here. Choose one, never both.

**On `sync: false`:** one vault, one sync authority. Obsidian Sync and Obsidian Git in the same vault are two authorities writing the same files. If you use Sync **instead of** git, invert it: `sync: true` and don't install Obsidian Git.

**On `graph.json`:** cosmetic and optional. The tags (`#fonte`, `#diario`, `#projeto`, `#pessoa`, `#conceito`, `#pendencia`) are **generic examples** — swap them for your own taxonomy. Note that Obsidian evaluates the groups in order and **the first match wins**: a tag duplicated across two groups means the second one is dead code.

### Plugin configuration

**Extracted from a real production vault** — safe to copy as-is:

| File | Notes |
|---|---|
| `plugins/templater-obsidian/data.json` | 17 folder templates. `enable_system_commands: false` and `user_scripts_folder: ""` are a **security stance**, not an oversight |
| `plugins/obsidian-git/data.json` | Auto-commit every 15 min, **push disabled** (`disablePush: true`) |
| `plugins/quickadd/data.json` | 4 example choices. The `migrations` block is **mandatory** |
| `plugins/obsidian-tasks-plugin/data.json` | Cycle `[ ]` → `[/]` → `[x]`, with `[-]` for cancelled |
| `plugins/dataview/data.json` | **JS off** on both flags. Only install it if you need the escape hatch |
| `plugins/obsidian-excalidraw-plugin/data.json` | **Only the 9 keys that matter.** Optional |

> **On Templater:** the arrays with an empty string — `"templates_pairs": [["",""]]`, `"enabled_templates_hotkeys": [""]`, `"startup_templates": [""]`, `"ignore_folders_on_creation": [{"folder":""}]` — **are not a bug.** They're placeholders the plugin expects. Removing them can make Templater fail when opening its settings. **Copy them as they are.**
>
> **On QuickAdd:** the `migrations` block with its 11 `true` flags is internal version state. Without it, the plugin runs migrations at boot and **may rewrite your choices**. Don't remove it.
>
> **On Excalidraw:** the plugin's real `data.json` has 173 top-level keys, most of them cache, palettes and session state. **Don't copy the complete file from another vault.** Use these 9 keys, or just set the folder through the interface.

**Empty skeletons (`{}`)** — ❓ **schema not verified**, configure through the interface:

`plugins/obsidian-linter/data.json` · `plugins/obsidian-local-rest-api/data.json` · `plugins/omnisearch/data.json` · `plugins/find-unlinked-files/data.json` · `plugins/tag-wrangler/data.json` · `plugins/obsidian-advanced-uri/data.json`

The forensic dossier this kit came from covered a vault that **did not have those six plugins installed**. Filling the files with invented keys would be worse than leaving them empty: the plugin would load a partially invalid config instead of its own defaults. **A `{}` is safe** — the plugin regenerates the defaults on first run.

> 🔒 **Special case: `obsidian-local-rest-api`.** This `data.json` stays empty **for security reasons too**. The plugin generates an **API token**, and a token is a credential: it doesn't go to git, it doesn't go into a public kit, it doesn't go into a prompt. Generate your own through the plugin's interface and keep it out of version control. And **don't expose the port outside the machine** — no binding to `0.0.0.0` "just to test".

---

## 6. What to version

See `gitignore-recomendado.txt` in this folder, with the line-by-line rationale and a marker for what is official documentation and what is community consensus.

**Summary:** version the configuration files — they are the replicable product. Ignore session state, cache and plugin binaries, which only generate commit noise.
