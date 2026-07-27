# `scripts/` — the vault-forge enforcement layer

> 🇧🇷 Portuguese version: [`README.md`](README.md)

These are the veto executors. Without them, what `AGENTS.md` calls a "veto" is a convention — and
a convention blocks nothing.

**No script here has a project path baked in.** Everything comes from configuration. A hook that
ships from the factory with one specific folder name inside it breaks on the next project, and the
fastest fix always ends up being to turn the hook off.

---

## 1. Configuration: `.vaultforge/config`

A `KEY=VALUE` file, one key per line, at the vault root. It is the single source of paths.

```ini
# obrigatório — o hook falha fechado sem isto
IMMUTABLE_ZONE=06-Fontes

# opcionais (mostrados com os valores padrão)
LOG_FILE=log.md
INDEX_FILE=index.md
SCHEMA_FILE=00-Sistema/AGENTS.md
TYPES_FILE=00-Sistema/types.yaml
TEMPLATES_DIR=00-Sistema/Templates
SUMMARY_DIR=07-Diario
LOG_MAX_LINES=800
REQUIRED_HEADINGS=Zonas:Operacoes:Nomenclatura:Frontmatter:Vetos:Comandos

# listas separadas por ':' — sem valor padrão; o check vira WARN se não forem definidas
WIKI_DIRS=01-Area:02-Outra
CONTRACT_DIRS=00-Sistema:01-Area:06-Fontes:07-Diario
UI_STATE_FILES=.obsidian/workspace.json:.obsidian/workspace-mobile.json

# marcadores das portas de saída auditadas do VETO-3
MIGRATION_MARKER=decision | migracao-zona |
PURGE_MARKER=decision | expurgo |
```

*(The comments above are kept verbatim from the shipped file. In English: `IMMUTABLE_ZONE` is
mandatory — the hook fails closed without it; the next block is optional, shown with default
values; the `:`-separated lists have no defaults, and the corresponding check becomes `WARN` if
they aren't set; the last two are the markers for VETO-3's audited exit paths.)*

**Resolution order** (the first one that exists wins):

1. environment variable — `VAULTFORGE_IMMUTABLE_ZONE`, `VAULTFORGE_LOG_FILE`, …
2. `git config` — `vaultforge.immutablezone`, `vaultforge.logfile`, …
3. `.vaultforge/config`

Multiple immutable zones: separate them with `:` (e.g. `06-Fontes:99-Arquivo-Morto`).

---

## 2. The scripts

| File | What it does | Runs on |
|---|---|---|
| `githooks/pre-commit` | Executor for VETO-3 (immutable zone) and VETO-15 (append-only log). Blocks the commit | bash |
| `githooks/install.sh` | Installs the hooks, configures `core.hooksPath` **and reads it back to confirm** | bash |
| `githooks/install.ps1` | The same, in PowerShell | pwsh / Windows PowerShell |
| `vault-doctor.sh` | Health check, 14 checks, aggregate exit code | bash |
| `vault-doctor.ps1` | The same, in PowerShell | pwsh / Windows PowerShell |
| `Gerar-Resumo-Semana.ps1` | Periodic summary built from the append-only log | pwsh / Windows PowerShell |

---

### 2.1 `githooks/pre-commit`

What it blocks:

| Situation | Verdict |
|---|---|
| **Creation** (`A`) of a file in the immutable zone | allowed — that's how the zone is fed |
| **Modification** (`M`) of an existing file in the zone | **blocked**, always |
| **Deletion** (`D`) in the zone | blocked, except with an audited purge entry in the same commit |
| **Move within** the zone (`R` with source and destination both in the zone) | **blocked**, always. The immutable zone doesn't get reorganized |
| **Migration out of** the zone (`R` with a destination outside) | allowed **with** an audited migration entry in the same commit |
| **Removal of lines** from the append-only log | blocked (VETO-15) |
| Immutable zone not configured | **blocks everything** (fail closed) |

**The audited exit path.** A veto that can only say "no" gets bypassed with `--no-verify` on the
first real collision, and a normalized bypass is a dead veto. To migrate a file out of the zone,
append to the log, **in the same commit**:

```
## [2026-07-26] decision | migracao-zona | fonte-b.md — amadurece como página de wiki
```

```bash
git mv 06-Fontes/fonte-b.md 01-Area/fonte-b.md
echo '## [2026-07-26] decision | migracao-zona | fonte-b.md — amadurece' >> log.md
git add -A && git commit -m "chore: migração de zona auditada"   # passa
```

Without the log entry, the same commit is blocked. The entry must cite the **file name** — a
generic record doesn't count as an audit.

The hook also appends a line to `.vaultforge/hook-runs.log` on every execution. That's the input
for the bypass check: commits with no matching execution expose `--no-verify`. The file is local
and the installer adds it to `.gitignore`.

---

### 2.2 `githooks/install.sh` / `install.ps1`

**This is the countermeasure for the kit's most silent risk.** `git clone` doesn't carry local
configuration: `core.hooksPath` isn't inherited, and the new copy runs with zero vetoes — with no
symptom whatsoever. Every file is there, the manual announces the vetoes, and nothing is executed.

That's why the installer **doesn't trust its own write**: after configuring, it re-reads the real
state and compares. If `git config --get core.hooksPath` doesn't return the expected value, or if
the hook doesn't exist or isn't executable, it exits 1 and says the hooks are **not** active.

The installer also fails when no immutable zone is configured through any of the three routes —
because a hook with no post would block every commit, and the person would find out at the worst
possible moment.

---

### 2.3 `vault-doctor.sh` / `vault-doctor.ps1`

Read-only. It never writes to the vault.

Checks implemented in this reference:

| ID | What it verifies | Severity |
|---|---|---|
| C01 | `AGENTS.md` exists and has every mandatory section | FAIL |
| C02 | Every `type:` used in the vault exists in `types.yaml` | FAIL |
| C03 | Every wiki page has valid, single frontmatter with a `type` field | FAIL |
| C04 | Zero template macros (`<%`, `{{`) in published frontmatter | FAIL |
| C05 | Zero broken internal links | FAIL |
| C06 | `index.md` reconciled with the filesystem, **in both directions** | FAIL |
| C07 | Zero top-level folders outside the contract, and no contract folder missing | FAIL |
| C08 | `core.hooksPath` configured and hook present/executable | FAIL |
| C12 | Log with no line removals relative to `HEAD` | FAIL |
| C14 | UI state files ignored by git | WARN |
| C17 | A source deposited in the immutable zone and never ingested | WARN |
| C19 | Log above the line limit (rotation due) | WARN |
| C20 | A hard fact with no link to a source and no hypothesis marker | WARN |
| C21 | Daily notes configuration: `format` declared, flat, folder present and filenames matching | FAIL / WARN |

### C21 in detail — why the date format is a requirement, not a matter of taste

The flat format (`YYYY-MM-DD`, no per-year subfolder) **is not a preference**: the
`Daily notes: Open previous/next daily note` commands stop working when the format contains a
folder separator. Since the journal layer is core and the kit's temporal navigation relies on
those commands and on the `.base`, a format with a slash breaks daily use of the vault without
raising any error — the command simply does not show up in the palette.

The four cases, with the actual output:

| Situation | Severity | Message |
|---|---|---|
| `format` missing | **WARN** | the default works, but the requirement is left unprotected against future change |
| `format` contains `/` | **FAIL** | breaks navigation; switch to `YYYY-MM-DD` and move dailies into a single folder |
| `folder` does not exist | **FAIL** | same class as pitfall A9 — a path pointing at nothing |
| Files not matching the format | **WARN** | orphaned dailies that navigation cannot reach; rename them or adjust `format` |

Verified across five scenarios (the four above plus the correct case) in both implementations,
with exit codes `0` / `1` / `2` agreeing between `vault-doctor.sh` and `vault-doctor.ps1`.

The remaining checks from the dossier (C09 zone hashes, C10 veto coverage, C11 script idempotency,
C13 bypass audit, C15/C16/C18 content metrics) require the hash manifest and `vault-lint`, which
are per-vault F5 artifacts. They are **not** implemented here — and that is written down rather
than faked, because an announced-but-unimplemented check is exactly the defect VETO-10 exists to
prevent.

Detection of the duplicated-template pitfall: C03 fails a file whose first two lines are both
`---`, which is the signature of two template mechanisms applied to the same note.

A `WARN` that appears because of missing configuration (`WIKI_DIRS`, `CONTRACT_DIRS`,
`UI_STATE_FILES` undefined) closes with one line in `.vaultforge/config`. **Every `WARN` has a
one-command closure** — a doctor that only grumbles is ignored within two weeks.

---

### 2.4 `Gerar-Resumo-Semana.ps1`

Reads the append-only log, filters the day window, groups by type and by day, and writes a summary
in markdown.

Expected input format:

```
## [YYYY-MM-DD] <tipo> | <título> | <detalhe opcional>
```

*(i.e. `## [YYYY-MM-DD] <type> | <title> | <optional detail>`)*

#### The bug that was fixed

The original version captured the type with `(\w+)`. **`\w` does not match a hyphen.** Compound
types — `migracao-zona`, `bypass-VETO-3`, `schema-evolution`, `auto-commit` — failed silently, in
two ways depending on the rest of the line:

- the whole entry was **discarded** and never appeared in the summary; or
- the type was **truncated** (`migracao-zona` → `migracao`), inventing a category in the
  aggregation.

No error was emitted. The report simply lied — and precisely about the most critical operations,
because zone migration and bypass are exactly the ones with compound types.

Demonstration:

```powershell
$linha = '## [2026-07-21] migracao-zona | reuniao.md | virou wiki'
[regex]::Match($linha, '\[(\d{4}-\d{2}-\d{2})\]\s*(\w+)\s*\|').Success     # False — entrada perdida
[regex]::Match($linha, '\[(\d{4}-\d{2}-\d{2})\]\s*([\w-]+)\s*\|').Groups[2].Value  # migracao-zona
```

*(The inline comments read "False — entry lost" and, on the second line, the correctly captured
type.)*

The correct pattern is `([\w-]+)`.

#### Determinism

`-DryRun` prints no clock and `-EndDate` freezes the window, so two consecutive runs produce
identical bytes — which is how you test the idempotency required of every kit script. The real
write is idempotent too: rewriting the same period produces exactly the same file. The timestamp
goes to `.vaultforge/script-runs.log`, outside the artifact.

---

## 3. How to run it

### Windows (PowerShell)

```powershell
# 1. instalar o enforcement (uma vez por CLONE, não uma vez por projeto)
cd C:\caminho\do\vault
C:\caminho\vault-forge\scripts\githooks\install.ps1 `
    -ImmutableZone "06-Fontes" -LogFile "log.md"

# 2. health-check
C:\caminho\vault-forge\scripts\vault-doctor.ps1 -Root .
C:\caminho\vault-forge\scripts\vault-doctor.ps1 -Root . -Strict       # gate de aceite (F8)
C:\caminho\vault-forge\scripts\vault-doctor.ps1 -Root . -Check C08    # um check só
C:\caminho\vault-forge\scripts\vault-doctor.ps1 -Root . -DryRun

# 3. resumo do período
C:\caminho\vault-forge\scripts\Gerar-Resumo-Semana.ps1 -VaultPath . -Days 7 -DryRun
C:\caminho\vault-forge\scripts\Gerar-Resumo-Semana.ps1 -VaultPath . -Days 7
```

*(Step 1: install the enforcement — once per CLONE, not once per project. Step 2: health check;
`-Strict` is the acceptance gate (F8), `-Check C08` runs a single check. Step 3: period summary.
`caminho` = path.)*

If script execution is blocked:

```powershell
Get-ExecutionPolicy -List
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

`pre-commit` is bash. On Windows it runs through the Git Bash that ships with Git for Windows —
you don't need to install anything beyond Git itself.

### Linux / macOS (bash)

```bash
chmod +x scripts/githooks/pre-commit scripts/githooks/install.sh scripts/vault-doctor.sh

cd /caminho/do/vault
/caminho/vault-forge/scripts/githooks/install.sh \
    --immutable-zone "06-Fontes" --log-file "log.md"

/caminho/vault-forge/scripts/vault-doctor.sh
/caminho/vault-forge/scripts/vault-doctor.sh --strict
/caminho/vault-forge/scripts/vault-doctor.sh --check=C08
/caminho/vault-forge/scripts/vault-doctor.sh --dry-run
```

`Gerar-Resumo-Semana.ps1` runs on Linux and macOS with cross-platform PowerShell (`pwsh`):

```bash
pwsh ./scripts/Gerar-Resumo-Semana.ps1 -VaultPath . -Days 7 -DryRun
```

---

## 4. Exit codes

### `githooks/pre-commit`

| Code | Meaning |
|:-:|---|
| `0` | Commit allowed |
| `1` | Commit **blocked** — a veto violation, or the immutable zone isn't configured (fail closed) |

### `githooks/install.sh` / `install.ps1`

| Code | Meaning |
|:-:|---|
| `0` | Hooks installed **and** confirmed by read-back |
| `1` | Failure — no git, outside a repository, hook missing/not executable, read-back mismatch, or no immutable zone configured |
| `2` | Nothing to do (already installed and verified) |

> Exit 0 here means `core.hooksPath` was **read back** with the expected value. It does not mean
> "the configuration command didn't error".

### `vault-doctor.sh` / `vault-doctor.ps1`

| Code | Meaning |
|:-:|---|
| `0` | Every executed check returned `PASS` |
| `1` | There is at least one `FAIL`. With `--strict` / `-Strict`, `WARN` also counts as `FAIL` |
| `2` | There are `WARN`s and no `FAIL`s |

Use in automation: `--strict` at the acceptance gate (F8), without `--strict` day to day.

### `Gerar-Resumo-Semana.ps1`

| Code | Meaning |
|:-:|---|
| `0` | Summary generated (or printed, under `-DryRun`) |
| `1` | Failure — log missing, output not writable, invalid parameter |
| `2` | **Nothing to do** — no log entries in the window |

> `2` is not an error. Distinguishing "nothing to do" from "failed" is a requirement for every kit
> script: automation that answers the same thing in both cases becomes noise and gets switched off.

---

## 5. Adversarial test (mandatory in phase F5)

Installing the hook proves nothing. **Provoke the violation and confirm the `exit 1`.**

```bash
# preparação
mkdir -p sandbox && cd sandbox && git init -q .
mkdir -p 06-Fontes .vaultforge
printf 'IMMUTABLE_ZONE=06-Fontes\nLOG_FILE=log.md\n' > .vaultforge/config
printf 'conteudo\n' > 06-Fontes/fonte.md
: > log.md
/caminho/vault-forge/scripts/githooks/install.sh --hooks-path .githooks
git add -A && git commit -qm "esqueleto"

# T1 · criação na zona imutável -> deve PASSAR (0)
printf 'nova\n' > 06-Fontes/nova.md && git add -A && git commit -qm "nova fonte"; echo $?

# T2 · modificação na zona imutável -> deve BLOQUEAR (1)
echo x >> 06-Fontes/fonte.md && git add -A && git commit -qm "edita"; echo $?
git reset --hard HEAD

# T3 · migração sem registro -> deve BLOQUEAR (1)
git mv 06-Fontes/nova.md nova.md && git commit -qm "migra"; echo $?

# T4 · migração COM registro auditado -> deve PASSAR (0)
echo '## [2026-07-26] decision | migracao-zona | nova.md — teste' >> log.md
git add -A && git commit -qm "migração auditada"; echo $?

# T5 · remoção de linha do log -> deve BLOQUEAR (1)
sed -i '1d' log.md && git add -A && git commit -qm "limpa log"; echo $?
```

*(Comments, in order: setup · T1 creation in the immutable zone → must PASS (0) · T2 modification
in the immutable zone → must BLOCK (1) · T3 migration with no record → must BLOCK (1) · T4
migration WITH an audited record → must PASS (0) · T5 removing a log line → must BLOCK (1).)*

A hook that fails T2/T3/T5 **and passes T1/T4** is working. One that fails everything will be
uninstalled in the first week, and the veto dies with it.
