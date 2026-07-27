---
name: vault-setup
description: Cria um vault Obsidian completo do zero no diretório atual — faz UMA pergunta em texto livre, infere a persona, mostra um preview em árvore e só então constrói pastas em camadas, AGENTS.md, types.yaml, templates, index.md, log.md, painéis .base e o git hook de imutabilidade. Use quando o usuário pedir "criar vault", "montar meu segundo cérebro", "vault-setup", "quero um vault Obsidian" ou estiver numa pasta vazia querendo começar um sistema de conhecimento.
---

# vault-setup — construir o vault do zero

Esta skill é a porta de entrada do kit. Ela constrói um **vault em camadas com mutabilidade
declarada** (padrão "wiki persistente mantida por LLM"), não uma pasta com markdown solto.

---

## Quando disparar

- O usuário diz: *"criar vault"*, *"montar um vault Obsidian"*, *"quero um segundo cérebro"*,
  *"vault-setup"*, *"começar meu sistema de conhecimento"*.
- O usuário abriu o agente numa pasta vazia e perguntou por onde começar.
- **Não** disparar quando já existe `00-Sistema/AGENTS.md` no diretório — nesse caso o vault já
  existe; use `vault-schema` para evoluí-lo.

---

## Condições que BLOQUEIAM a execução

Verifique **antes** de escrever qualquer arquivo. Se alguma falhar, pare e explique.

| ID | Condição | Ação |
|----|----------|------|
| V-SETUP-01 | Já existe `00-Sistema/AGENTS.md` no diretório | **VETO** — vault já existe. Oferecer `vault-schema` em vez de sobrescrever. |
| V-SETUP-02 | O diretório atual contém arquivos `.md` não vazios sem relação com o vault | **PARAR e perguntar** — o usuário pode estar na pasta errada. Nunca misturar. |
| V-SETUP-03 | O usuário não respondeu à pergunta única | **VETO** — sem perfil não há inferência de persona; não construir "no chute". |
| V-SETUP-04 | O usuário não digitou a palavra `construir` (ou equivalente inequívoco) após o preview | **VETO** — preview é obrigatório; nunca construir sem confirmação. |
| V-SETUP-05 | O caminho de destino não é gravável | **VETO** — reportar o erro do sistema, não seguir parcialmente. |

---

## Procedimento

### Passo 1 — Uma pergunta só, texto livre

Exiba exatamente **uma** mensagem. Não faça perguntas de esclarecimento depois dela.

```
Antes de montar seu vault, me conta em texto livre (pode ser um parágrafo):

  • O que você faz no dia a dia?
  • O que mais escapa da sua cabeça hoje?
  • Isso é para trabalho, para vida pessoal, ou os dois?
  • Você já tem arquivos (docs, transcrições, PDFs) para importar?
```

### Passo 2 — Inferir e mostrar o preview

Da resposta, infira **sem perguntar de novo**:

1. **Papel/persona** → define as camadas `03-` e `04-` (as "frentes de trabalho").
2. **Dor principal** → define quais skills opcionais sugerir.
3. **Escopo** (trabalho / pessoal / ambos) → define se existe camada `10-Contrato-e-Metas/`.
4. **Entidade âncora** → define o nome da camada `01-` (`Organizacoes`, `Clientes`, `Unidades`,
   `Areas`, `Disciplinas`...).

Tabela de inferência de referência (adapte, não trate como fechada):

| Papel inferido | `01-` | Frente 1 (`03-`) | Frente 2 (`04-`) |
|---|---|---|---|
| Prestador de serviço / consultor | `01-Clientes` | `03-Operacoes` | `04-Entregas` |
| Gestor / dono de negócio | `01-Organizacoes` | `03-Operacoes` | `04-Comercial` |
| Pesquisador / estudante | `01-Areas` | `03-Pesquisa` | `04-Producao` |
| Criador de conteúdo | `01-Canais` | `03-Producao` | `04-Distribuicao` |
| Uso pessoal | `01-Contextos` | `03-Rotinas` | `04-Projetos` |

Depois mostre o preview em árvore ASCII e **espere**:

```
Aqui está o seu vault — pronto para construir quando quiser.

📁 meu-vault
├── 00-Sistema/            Schema, templates e scripts (as regras)
│   ├── AGENTS.md          Manual do agente — fonte de verdade
│   ├── types.yaml         Schema de tipos (o lint valida contra ele)
│   ├── Templates/         11 templates tipados
│   └── Scripts/           Gerar-Resumo-Semana (.ps1 e .sh)
├── 01-Organizacoes/       Entidades — a âncora do grafo
├── 02-Pessoas/            Uma nota por stakeholder
├── 03-Operacoes/          FRENTE 1 — Processos/ Gargalos/ Automacoes/
├── 04-Entregas/           FRENTE 2 — Projetos/ Produtos/
├── 05-Conhecimento/       Conceitos atemporais
├── 06-Fontes-Raw/         ⚠️ IMUTÁVEL — material bruto, nunca editado
├── 07-Diario/             NÚCLEO — registro do dia (feito · decidido · pendente) + Resumos/
├── 08-Canvas/             Mapas visuais (.canvas)
├── 09-Panoramas/          Dashboards declarativos (.base)
├── 11-Inbox-Demandas/     Porta de entrada única de pedidos externos
├── 12-Reunioes/           Pauta + memória curada (o literal fica no raw)
├── index.md               Catálogo — lido antes de toda consulta
└── log.md                 Linha do tempo append-only

Skills instaladas: vault-diario · vault-captura · vault-tldr · vault-ingest
                   vault-contexto · vault-lint · vault-schema
                   (vault-diario e a camada 07-Diario/ são núcleo — entram sempre)

Digite "construir" para criar isso, ou me diga o que mudar.
```

### Passo 3 — Construir

Só depois de `construir`. Use comandos do sistema operacional do usuário.

**Windows (PowerShell):**
```powershell
$pastas = @(
  "00-Sistema\Templates","00-Sistema\Scripts","00-Sistema\Prompts",
  "01-Organizacoes","02-Pessoas",
  "03-Operacoes\Processos","03-Operacoes\Gargalos","03-Operacoes\Automacoes",
  "04-Entregas\Projetos","04-Entregas\Produtos",
  "05-Conhecimento","06-Fontes-Raw\Documentos","06-Fontes-Raw\Transcricoes",
  "06-Fontes-Raw\Artigos","07-Diario\Resumos","08-Canvas","09-Panoramas",
  "11-Inbox-Demandas","12-Reunioes"
)
foreach ($p in $pastas) { New-Item -ItemType Directory -Force -Path $p | Out-Null }
```

**Unix (bash/zsh):**
```bash
mkdir -p 00-Sistema/{Templates,Scripts,Prompts} 01-Organizacoes 02-Pessoas \
  03-Operacoes/{Processos,Gargalos,Automacoes} 04-Entregas/{Projetos,Produtos} \
  05-Conhecimento 06-Fontes-Raw/{Documentos,Transcricoes,Artigos} \
  07-Diario/Resumos 08-Canvas 09-Panoramas 11-Inbox-Demandas 12-Reunioes
```

Em seguida, nesta ordem:

1. **`00-Sistema/AGENTS.md` e `00-Sistema/types.yaml`** — delegue para a skill `vault-schema`
   (é ela que gera e valida os dois). Não escreva esses arquivos à mão aqui.
2. **`00-Sistema/Templates/`** — copie os templates do kit (`templates/*.agent.md` e
   `templates/*.md`). Explique a dualidade ao usuário em uma frase: *"a variante `.agent.md` é a
   que eu uso; a `.md` é a que o Templater usa quando você cria a nota dentro do Obsidian."*
3. **`index.md`** — nasce **vazio, só com a estrutura**: um heading `##` por camada, na ordem
   numérica, e nada mais.
4. **`log.md`** — nasce com o cabeçalho de contrato:

   ```markdown
   # Log do vault

   > Append-only. Toda operação ganha uma entrada com o prefixo
   > `## [YYYY-MM-DD] {tipo} | <título>`.
   > Tipos: ingest · query · lint · capture · processa-inbox · save · decision · nota · schema
   > Parse (PowerShell): Select-String -Pattern "^## \[" log.md | Select-Object -Last 5
   > Parse (Unix):       grep -E '^## \[' log.md | tail -5
   ```
5. **`09-Panoramas/`** — gere 3 `.base` iniciais usando a skill `obsidian-bases`:
   `Painel Geral.base`, `Indice do Diario.base`, `Pendencias.base`.
   O índice do diário usa o filtro `'/^\d{4}-\d{2}-\d{2}$/.matches(file.basename)'`.
6. **`06-Fontes-Raw/LEIA-ME.md`** — uma página curta declarando a imutabilidade da camada.
7. **Git + veto de imutabilidade** (opcional, mas recomende):

   ```bash
   git init
   git config core.hooksPath .githooks
   ```
   Crie `.githooks/pre-commit` com `PROTECTED_DIR` apontando para o caminho **relativo à raiz do
   repositório** da pasta `06-Fontes-Raw/`. O hook bloqueia `M`, `D`, `R` e permite só `A`.
   Em Windows, o hook roda via Git Bash (que acompanha o Git for Windows) — funciona sem ajuste.

### Passo 4 — Injeção de contexto

```
Última coisa — como você quer que o contexto do vault seja carregado?

1. Global (recomendado) — adiciono uma linha ao seu CLAUDE.md de usuário, e o contexto do
   vault carrega em toda sessão desta máquina
2. Manual — eu te dou a linha para colar nos projetos em que fizer sentido
3. Só o vault — funciona automaticamente quando você roda o agente de dentro desta pasta
```

Caminho do arquivo de usuário: `%USERPROFILE%\.claude\CLAUDE.md` (Windows) ou
`~/.claude/CLAUDE.md` (Unix). Linha a acrescentar:

```markdown
## Meu contexto pessoal
No início de cada sessão, leia {caminho absoluto do vault}/00-Sistema/AGENTS.md.
```

### Passo 5 — Saída final

Liste o que foi criado, e então **os dois passos manuais que só o usuário pode fazer**:

1. Abrir o Obsidian → *Abrir pasta como cofre* → apontar para este diretório.
   - Windows: `Start-Process "obsidian://open?path=$([uri]::EscapeDataString((Get-Location).Path))"`
   - macOS: `open -a Obsidian`
   - Linux: `xdg-open obsidian://open?path=$(pwd)`
   - Se o Obsidian não estiver instalado, apenas informe o caminho — **não** tente instalar nada.
2. Obsidian → Configurações → Geral → **habilitar a Interface de Linha de Comando**
   (é o que libera a skill `obsidian-cli`; sem isso, todas as skills caem no modo de
   leitura/escrita direta de arquivo, que funciona igual, só é mais lento).

Termine devolvendo o turno:

> *"Vault pronto. Abri o diário de hoje — é onde vai ficar o que você fez, o que decidiu e o que ficou pendente. Por onde começamos?"*

> **Não pergunte se a pessoa quer diário.** `07-Diario/` e o tipo `daily` são núcleo irredutível
> (`R-OBR-08`): entram em todo vault, inclusive no mínimo. Crie o daily do dia da entrega junto com
> a estrutura — o vault nasce já sabendo registrar o que falta fazer.

---

## O que registrar no log

Uma única entrada, apendida em `log.md`:

```markdown
## [YYYY-MM-DD] decision | vault criado — persona {papel}, camadas 03-{Frente1} e 04-{Frente2}

Estrutura construída com N pastas, 11 templates, 3 painéis .base e veto de imutabilidade
{ativo|não instalado}. Injeção de contexto: {global|manual|só o vault}.
```

Substitua `YYYY-MM-DD` pela data real de hoje antes de escrever.
