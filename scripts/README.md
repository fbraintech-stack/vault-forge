# `scripts/` — camada de enforcement do vault-forge

Estes são os executores dos vetos. Sem eles, o que o `AGENTS.md` chama de "veto" é
convenção — e convenção não bloqueia nada.

**Nenhum script aqui tem caminho de projeto embutido.** Tudo vem de configuração. Um hook que
sai de fábrica com o nome de uma pasta específica dentro quebra no projeto seguinte, e a
correção mais rápida sempre acaba sendo desligar o hook.

---

## 1. Configuração: `.vaultforge/config`

Arquivo `KEY=VALUE`, uma chave por linha, na raiz do vault. É a única fonte de caminhos.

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

**Ordem de resolução** (o primeiro que existir vence):

1. variável de ambiente — `VAULTFORGE_IMMUTABLE_ZONE`, `VAULTFORGE_LOG_FILE`, …
2. `git config` — `vaultforge.immutablezone`, `vaultforge.logfile`, …
3. `.vaultforge/config`

Várias zonas imutáveis: separe por `:` (ex.: `06-Fontes:99-Arquivo-Morto`).

---

## 2. Os scripts

| Arquivo | O que faz | Roda em |
|---|---|---|
| `githooks/pre-commit` | Executor de VETO-3 (zona imutável) e VETO-15 (log append-only). Bloqueia o commit | bash |
| `githooks/install.sh` | Instala os hooks, configura `core.hooksPath` **e relê para confirmar** | bash |
| `githooks/install.ps1` | O mesmo, em PowerShell | pwsh / Windows PowerShell |
| `vault-doctor.sh` | Health-check, 14 checks, exit code agregado | bash |
| `vault-doctor.ps1` | O mesmo, em PowerShell | pwsh / Windows PowerShell |
| `Gerar-Resumo-Semana.ps1` | Resumo periódico a partir do log append-only | pwsh / Windows PowerShell |

---

### 2.1 `githooks/pre-commit`

O que ele bloqueia:

| Situação | Veredito |
|---|---|
| **Criação** (`A`) de arquivo na zona imutável | permitido — é como a zona é alimentada |
| **Modificação** (`M`) de arquivo existente na zona | **bloqueado**, sempre |
| **Remoção** (`D`) na zona | bloqueado, exceto com entrada de expurgo auditada no mesmo commit |
| **Movimentação dentro** da zona (`R` origem e destino na zona) | **bloqueado**, sempre. Zona imutável não se reorganiza |
| **Migração para fora** da zona (`R` com destino fora) | permitido **com** entrada de migração auditada no mesmo commit |
| **Remoção de linhas** do log append-only | bloqueado (VETO-15) |
| Zona imutável não configurada | **bloqueia tudo** (fail-closed) |

**A porta de saída auditada.** Um veto que só sabe dizer "não" é bypassado com `--no-verify`
na primeira colisão real, e bypass normalizado é veto morto. Para migrar um arquivo para fora
da zona, acrescente ao log, **no mesmo commit**:

```
## [2026-07-26] decision | migracao-zona | fonte-b.md — amadurece como página de wiki
```

```bash
git mv 06-Fontes/fonte-b.md 01-Area/fonte-b.md
echo '## [2026-07-26] decision | migracao-zona | fonte-b.md — amadurece' >> log.md
git add -A && git commit -m "chore: migração de zona auditada"   # passa
```

Sem a entrada de log, o mesmo commit é bloqueado. A entrada precisa citar o **nome do
arquivo** — registro genérico não vale como auditoria.

O hook também acrescenta uma linha em `.vaultforge/hook-runs.log` a cada execução. É o
insumo do check de bypass: commits sem execução correspondente denunciam `--no-verify`. O
arquivo é local e o instalador o coloca no `.gitignore`.

---

### 2.2 `githooks/install.sh` / `install.ps1`

**É o contra-mecanismo do risco mais silencioso do kit.** `git clone` não traz configuração
local: `core.hooksPath` não é herdado, e a cópia nova roda com zero vetos — sem nenhum
sintoma. Todos os arquivos estão lá, o manual anuncia os vetos, e nada é executado.

Por isso o instalador **não confia na própria escrita**: depois de configurar, ele relê o
estado real e compara. Se `git config --get core.hooksPath` não devolver o valor esperado, ou
se o hook não existir ou não for executável, ele sai com exit 1 e diz que os hooks **não**
estão ativos.

O instalador falha também quando nenhuma zona imutável está configurada por nenhuma das três
vias — porque um hook sem posto bloquearia todos os commits, e a pessoa descobriria isso no
pior momento possível.

---

### 2.3 `vault-doctor.sh` / `vault-doctor.ps1`

Somente leitura. Nunca escreve no vault.

Checks implementados nesta referência:

| ID | O que verifica | Severidade |
|---|---|---|
| C01 | `AGENTS.md` existe e tem todas as seções obrigatórias | FAIL |
| C02 | Todo `type:` usado no vault existe em `types.yaml` | FAIL |
| C03 | Toda página de wiki tem frontmatter válido, único e com campo `type` | FAIL |
| C04 | Zero macro de template (`<%`, `{{`) em frontmatter publicado | FAIL |
| C05 | Zero links internos quebrados | FAIL |
| C06 | `index.md` reconciliado com o filesystem, **nos dois sentidos** | FAIL |
| C07 | Zero pastas de topo fora do contrato, e nenhuma pasta do contrato ausente | FAIL |
| C08 | `core.hooksPath` configurado e hook presente/executável | FAIL |
| C12 | Log sem remoção de linhas em relação ao `HEAD` | FAIL |
| C14 | Arquivos de estado de UI ignorados pelo git | WARN |
| C17 | Fonte depositada na zona imutável e nunca ingerida | WARN |
| C19 | Log acima do limite de linhas (rotação devida) | WARN |
| C20 | Fato duro sem link para fonte nem marcação de hipótese | WARN |
| C21 | Configuração das daily notes: `format` declarado, plano, pasta existente e nomes conferindo | FAIL / WARN |

Os checks restantes do dossiê (C09 hashes da zona, C10 cobertura de veto, C11 idempotência
dos scripts, C13 auditoria de bypass, C15/C16/C18 métricas de conteúdo) exigem o manifesto de
hashes e o `vault-lint`, que são artefatos de fase F5 gerados por vault. Eles **não** estão
implementados aqui — e isso está escrito em vez de fingido, porque check anunciado e não
implementado é exatamente o defeito que VETO-10 existe para impedir.

Detecção da armadilha do template duplicado: C03 reprova arquivo cujas duas primeiras linhas
são `---`, que é a assinatura de dois mecanismos de template aplicados sobre a mesma nota.

### C21 em detalhe — por que o formato de data é requisito, não estética

O formato plano (`YYYY-MM-DD`, sem subpasta por ano) **não é preferência**: os comandos
`Daily notes: Open previous/next daily note` deixam de funcionar quando o formato contém
separador de pasta. Como a camada de diário é núcleo e a navegação temporal do kit se apoia
nesses comandos e no `.base`, um formato com barra quebra o uso diário do vault sem emitir
erro nenhum — o comando simplesmente não aparece na paleta.

Os quatro casos, com a saída real:

| Situação | Severidade | Mensagem |
|---|---|---|
| `format` ausente | **WARN** | o default funciona, mas o requisito fica desprotegido contra mudança futura |
| `format` com `/` | **FAIL** | quebra a navegação; trocar por `YYYY-MM-DD` e mover as dailies para uma pasta única |
| `folder` inexistente | **FAIL** | mesma classe da armadilha A9 — caminho apontando para o vazio |
| Arquivos fora do formato | **WARN** | dailies órfãs que a navegação não alcança; renomear ou ajustar o `format` |

Verificado nos cinco cenários (os quatro acima mais o caso correto) nas duas implementações,
com exit codes `0` / `1` / `2` conferindo entre `vault-doctor.sh` e `vault-doctor.ps1`.

`WARN` que aparece por falta de configuração (`WIKI_DIRS`, `CONTRACT_DIRS`, `UI_STATE_FILES`
não definidos) fecha com uma linha no `.vaultforge/config`. **Todo `WARN` tem fechamento em um
comando** — doctor que só resmunga é ignorado em duas semanas.

---

### 2.4 `Gerar-Resumo-Semana.ps1`

Lê o log append-only, filtra a janela de dias, agrupa por tipo e por dia, e grava um resumo em
markdown.

Formato de entrada esperado:

```
## [YYYY-MM-DD] <tipo> | <título> | <detalhe opcional>
```

#### O bug corrigido

A versão original capturava o tipo com `(\w+)`. **`\w` não casa hífen.** Tipos compostos —
`migracao-zona`, `bypass-VETO-3`, `schema-evolution`, `auto-commit` — falhavam em silêncio,
de duas formas conforme o resto da linha:

- a entrada inteira era **descartada** e nunca aparecia no resumo; ou
- o tipo era **truncado** (`migracao-zona` → `migracao`), inventando uma categoria na agregação.

Nenhum erro era emitido. O relatório simplesmente mentia — e justamente sobre as operações
mais críticas, porque migração de zona e bypass são exatamente as que têm tipo composto.

Demonstração:

```powershell
$linha = '## [2026-07-21] migracao-zona | reuniao.md | virou wiki'
[regex]::Match($linha, '\[(\d{4}-\d{2}-\d{2})\]\s*(\w+)\s*\|').Success     # False — entrada perdida
[regex]::Match($linha, '\[(\d{4}-\d{2}-\d{2})\]\s*([\w-]+)\s*\|').Groups[2].Value  # migracao-zona
```

O padrão correto é `([\w-]+)`.

#### Determinismo

`-DryRun` não imprime relógio e `-EndDate` congela a janela, então duas execuções seguidas
produzem bytes idênticos — que é como se testa a idempotência exigida de todo script do kit.
A escrita real também é idempotente: reescrever o mesmo período produz exatamente o mesmo
arquivo. O carimbo de tempo vai para `.vaultforge/script-runs.log`, fora do artefato.

---

## 3. Como rodar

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

Se a execução de scripts estiver bloqueada:

```powershell
Get-ExecutionPolicy -List
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

O `pre-commit` é bash. No Windows ele roda pelo Git Bash que acompanha o Git for Windows — não
é preciso instalar nada além do próprio Git.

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

`Gerar-Resumo-Semana.ps1` roda em Linux e macOS com o PowerShell multiplataforma (`pwsh`):

```bash
pwsh ./scripts/Gerar-Resumo-Semana.ps1 -VaultPath . -Days 7 -DryRun
```

---

## 4. Exit codes

### `githooks/pre-commit`

| Código | Significado |
|:-:|---|
| `0` | Commit liberado |
| `1` | Commit **bloqueado** — violação de veto, ou zona imutável não configurada (fail-closed) |

### `githooks/install.sh` / `install.ps1`

| Código | Significado |
|:-:|---|
| `0` | Hooks instalados **e** confirmados por leitura de retorno |
| `1` | Falha — sem git, fora de repositório, hook ausente/não executável, read-back divergente, ou nenhuma zona imutável configurada |
| `2` | Nada a fazer (já instalado e verificado) |

> Exit 0 aqui significa `core.hooksPath` **lido de volta** com o valor esperado. Não significa
> "o comando de configuração não deu erro".

### `vault-doctor.sh` / `vault-doctor.ps1`

| Código | Significado |
|:-:|---|
| `0` | Todos os checks executados deram `PASS` |
| `1` | Há ao menos um `FAIL`. Com `--strict` / `-Strict`, `WARN` também conta como `FAIL` |
| `2` | Há `WARN` e nenhum `FAIL` |

Uso em automação: `--strict` no gate de aceite (F8), sem `--strict` no dia a dia.

### `Gerar-Resumo-Semana.ps1`

| Código | Significado |
|:-:|---|
| `0` | Resumo gerado (ou impresso, em `-DryRun`) |
| `1` | Falha — log ausente, saída não gravável, parâmetro inválido |
| `2` | **Nada a fazer** — nenhuma entrada de log na janela |

> `2` não é erro. Distinguir "nada a fazer" de "falhou" é requisito de todo script do kit:
> automação que responde a mesma coisa nos dois casos vira ruído e é desligada.

---

## 5. Teste adversarial (obrigatório na fase F5)

Instalar o hook não prova nada. **Provoque a violação e confirme o `exit 1`.**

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

Um hook que reprova T2/T3/T5 **e aprova T1/T4** está funcionando. Um que reprova tudo será
desinstalado na primeira semana, e o veto morre junto.
