# `_kit/bin/` — executores da F1 e da F2

| Executor | Fase | O que faz | Exit 0 significa |
|---|---|---|---|
| [`validate-perfil.mjs`](#validate-perfilmjs) | F1 | Roda os 25 checks `C-P01…C-P25` contra o run | `APTO_PARA_APRESENTACAO` |
| [`render-apresentacao.mjs`](#render-apresentacaomjs) | F2 | Gera `apresentacao-rev<N>.md` — o texto que o humano vê e aprova | apresentação gerada + os dois `sha256` |

Os dois compartilham o mesmo parser de YAML (o do `validate-perfil.mjs`, importado), a mesma
convenção de flags (`--run`, `--help`, argumento posicional aceito) e a mesma tabela de exit
codes (`0` ok · `1` conteúdo reprovado · `2` erro de uso/arquivo ausente).

O fluxo completo dos dois está em [Fluxo completo](#fluxo-completo-renderizar--mostrar--aprovar--validar--construir).

---

## `validate-perfil.mjs`

Validador do run de entrevista da **F1**. Implementa os **25 checks `C-P01…C-P25`** do
protocolo de entrevista adaptativa **v3.1** (`06-entrevista-adaptativa-v2.md`, §7.3).

> **Artefatos aceitos: `schema_versao: "3.0"`.** Um run da v2.1 (`"2.0"`) reprova no `C-P11` com
> instrução de migração. O eixo virou de **dor** para **função** (`funcoes[]` no lugar de `dores[]`),
> o diário virou núcleo com ritmo próprio (bloco `diario{}`; `cadencia.daily_notes` **removido**) e o
> teto de perguntas caiu de 18 para **12**. Revalidar um run v2.1 no binário v3.1 não é upgrade — o
> run precisa ser **reemitido**.

> **Regra autobloqueante do kit:** enquanto este executor não existir e não rodar, a F1
> não pode declarar validação — ela grava `validacao: nao_executada` e isso **bloqueia a F3**.
> Um kit sem validador não constrói vault, em vez de construir sem verificar.

- **Node ≥ 18**, ESM puro, **zero dependências**, sem rede.
- Lê `00-run.yaml`, `01-entrevista.yaml`, `02-contrato.yaml`, `03-aprovacao.yaml`,
  `transcricao.jsonl`, `ajustes.jsonl` (opcional) e `apresentacao-rev<N>.md`.
- Escreve `validacao-rev<N>.json` **apenas com `--write`** (por padrão não toca em nada).

### Atestação — o relatório não pode ser forjável por transcrição (§9.2)

Um JSON de saída cujos campos são todos strings é um **template de fabricação da própria
validação**: basta copiar. Por isso todo relatório carrega, além do veredito:

| Campo | O que é |
|---|---|
| `arquivos_validados[]` | Um registro `{path, sha256, bytes}` por arquivo **lido** — os 4 YAML, `transcricao.jsonl`, `ajustes.jsonl` (se existir) e a `apresentacao-rev<N>.md` da rodada vigente |
| `executor_sha256` | `sha256` do próprio `validate-perfil.mjs` — qual binário produziu este relatório |
| `assinatura` | `sha256` de `JSON.stringify({arquivos_validados, resultados, executor_sha256})`, com `resultados` reduzido a `{id, status, detalhe}` na ordem de saída |

A receita da assinatura é publicada de propósito: o **PASSO 0 do gate de construção** (§10.6.2)
recalcula os hashes dos arquivos e a assinatura, e **bloqueia** em qualquer divergência. Forjar o
passe deixa de ser digitar um veredito e passa a exigir forjar hashes de arquivos que a F3 relê.

A função está exportada — a F3 recalcula com o mesmo código, não com uma reimplementação:

```js
import { calcularAssinatura } from './validate-perfil.mjs';
const recalculada = calcularAssinatura(rel.arquivos_validados, rel.resultados, rel.executor_sha256);
// recalculada !== rel.assinatura  →  BLOQUEIA: "o relatório é de outra versão dos arquivos"
```

---

## Como rodar

### Windows (PowerShell ou cmd)

```powershell
node _kit\bin\validate-perfil.mjs --run _kit\runs\2026-07-26-a1
node _kit\bin\validate-perfil.mjs --run _kit\runs\2026-07-26-a1 --json
node _kit\bin\validate-perfil.mjs --run _kit\fixtures\run-valido --strict
```

Conferir o exit code no PowerShell:

```powershell
node _kit\bin\validate-perfil.mjs --run _kit\runs\2026-07-26-a1
echo $LASTEXITCODE
```

### Unix (bash / zsh / Git Bash)

```bash
node _kit/bin/validate-perfil.mjs --run _kit/runs/2026-07-26-a1
echo $?
```

### Flags

| Flag | O que faz |
|---|---|
| `--run <dir>` | Diretório do run a validar (também aceito como argumento posicional). |
| `--json` | Saída estruturada, schema `memex-kit/validacao` (mesmo formato da §7.4). |
| `--strict` | Avisos passam a contar como bloqueios (exit 1 com aviso). |
| `--check=<id>` | Roda **um** check só (`--check=C-P09`). Útil no loop de correção. |
| `--write` | Grava `validacao-rev<N>.json` dentro do run. |
| `--help` | Ajuda. |

### Exit codes

| Código | Significado | O que fazer |
|---|---|---|
| **0** | Nenhum BLOQUEIO. Veredito `APTO_PARA_APRESENTACAO`. | Pode gerar `apresentacao-rev<N>.md` e seguir para o gate de aprovação. Avisos ainda aparecem e devem ser mencionados na confirmação. |
| **1** | Pelo menos um BLOQUEIO. Veredito `BLOQUEADO`. | **Não** apresente, **não** construa. Corrija o que a mensagem indica e rode de novo. |
| **2** | Erro de uso, diretório/artefato ausente ou falha de execução. | Confira o caminho do `--run` e se os cinco artefatos obrigatórios existem. Trate como bloqueio. |

---

## Severidades

| Severidade | Efeito |
|---|---|
| `BLOQUEIO` | Não gera apresentação, não constrói. Exit 1. |
| `AVISO` | Registra e mostra na confirmação. Exit 0 (vira bloqueio com `--strict`). |
| `FORCA_MINIMO` | O run pode seguir, mas **em `modo: minimo`**. Na prática: se o contrato já está em `modo: minimo`, o executor emite AVISO; se está em `completo`, vira **BLOQUEIO** — porque o contrato contradiz a regra que ele mesmo disparou (M1/M4). |

**Precedências implementadas:**
- `C-P19` (VETO-1, cobertura) roda **primeiro**. Se falha, nenhum outro check roda —
  sem cobertura não existe contrato para validar (os demais saem como `nao_executado`).
- `FORCA_MINIMO` de `C-P01`/`C-P20` é resolvido contra `modo` antes de qualquer leitura de teto.

---

## Os 25 checks

| ID | Severidade | O que verifica |
|---|---|---|
| **C-P19** | BLOQUEIO (VETO-1) | Cobertura: as 7 perguntas da Camada 0 foram feitas, toda transversal gatilhada (T1/T2/T3) foi feita, as perguntas de ramo alcançaram `minimo_do_ramo[arquétipo]` e os campos obrigatórios de `01-entrevista.yaml` estão preenchidos. Roda primeiro; falhou, os outros 23 não rodam. |
| **C-P01** | FORCA_MINIMO | Trindade completa: `fonte`, `decisao` e `cadencia` com `confianca ∈ {alta, media}` e nenhuma com lastro `default`. Não bloqueia por si só — obriga `modo: minimo` (M1). |
| **C-P02** | BLOQUEIO / AVISO | `count(pastas de 1º nível) ≤ teto[arquétipo]` (bloqueia) e `> alvo[arquétipo]` (avisa). **Conta as pastas obrigatórias também** — o teto mede carga de navegação (7±2 itens no primeiro nível), e a pessoa enxerga `00-Sistema/`, `06-Fontes-Raw/` e `07-Diario/` como qualquer outra. Em `modo: minimo`, exige no máximo 3 pastas de wiki não obrigatórias e de 1 a 4 tipos. |
| **C-P03** | BLOQUEIO | Todo tipo declara `pasta` e essa pasta existe em `pastas[]` (invariante tipo↔pasta). |
| **C-P04** | BLOQUEIO | Toda pasta de zona `wiki`/`inbox`/`diario` com `container: false` tem ≥1 tipo ou ≥1 seed. Pasta vazia é dívida cognitiva. |
| **C-P05** | BLOQUEIO | Todo plugin está na tabela de gatilhos da §5.5 e tem `origem` registrada. |
| **C-P06** | BLOQUEIO | `nivel_tecnico: iniciante ⇒ ≤ 4 plugins`; fora disso vale o teto de plugins do arquétipo. |
| **C-P07** | BLOQUEIO (VETO-16) | `dado_sensivel == true ⇒ git.repositorio ∈ {privado, nenhum}` **e** `sync_nuvem_permitido == false`. |
| **C-P08** | BLOQUEIO | **O diário como núcleo, num único check.** `07-Diario/` presente, `zona: diario`, fora de `excluidos[]`, com `origem.tipo: obrigatorio` — e o tipo `daily` idem; `tipos[daily].secoes_do_corpo` entre 1 e 5 (saem da P6); `diario.ritmo ∈ {diario, por_sessao}` no testemunho; `cadencia.resumo_periodico` exige ritmo de calendário na Trindade; e **`cadencia.daily_notes` não pode existir** — removido na v3.0. |
| **C-P09** | BLOQUEIO | **O check que sustenta o protocolo.** Toda `origem.tipo: humano` tem `citacao` que é **substring exata** da `resposta_literal` da linha `transcricao_n` indicada; toda `derivado` tem `deriva_de` que resolve para um componente existente; toda `obrigatorio` cita a regra `R-OBR-*`. Vale também para `lastro[]` de `01-entrevista.yaml`. |
| **C-P10** | BLOQUEIO (VETO-13) | Duplo hash: `sha256(02-contrato.yaml)` == o aprovado, `sha256(apresentacao-rev<N>.md)` == o registrado, `render_confere != false`, `classificacao` autoriza construir, `resposta_humana.literal` existe, e `aprovado_por_omissao ⇒ modo: minimo`. **Bloqueia também se o `03-aprovacao.yaml` ainda tiver a chave `aprovado_pelo_humano`** — removida do kit na v2.1: booleano rotulado "flag de conveniência" é convite para o próximo consumidor ler a flag em vez do hash. |
| **C-P11** | BLOQUEIO | Os 4 YAML fazem parse, declaram o `schema` certo, **`schema_versao: "3.0"`** e `run_id` coerente; as linhas de `transcricao.jsonl`/`ajustes.jsonl` são JSON válido com os campos mínimos. Artefato em `"2.0"` recebe mensagem de migração. |
| **C-P12** | BLOQUEIO | `vault.path` absoluto e válido para `ambiente.so`, igual ao `ambiente.vault_path` confirmado, `destino_estado ∈ {vazio, brownfield, inexistente}` e `confirmado_pelo_humano == true`. |
| **C-P13** | BLOQUEIO / AVISO | Toda pasta declara `zona` válida e `zonas.imutavel.path` existe. O path canônico é fixo em `06-Fontes-Raw/`; divergir só é aceito com `path_canonico: false` (brownfield), e aí emite AVISO. |
| **C-P14** | BLOQUEIO | Todo tipo tem `template`, `status_valores` e `frontmatter_obrigatorio` (com `campo` e `tipo`); nenhum campo do manifesto contém macro `{{...}}`/`<%...%>` (VETO-4). |
| **C-P15** | BLOQUEIO | `plugins[].config` é objeto tipado conforme §5.5 (nunca prosa), com as chaves esperadas por plugin; `quickadd` no máximo 5 atalhos. |
| **C-P16** | BLOQUEIO | Toda operação declara `fluxo[]`, `escreve_em[]`, `proibido_em[]` e `vetos[]`; nenhuma escreve na zona `imutavel` (VETO-3). |
| **C-P17** | BLOQUEIO | Todo `seed.paginas[]` tem `conteudo_origem ∈ {citacao, fonte_raw, vazio}` (`modelo` é proibido — VETO-7), tipo existente, e quando é `citacao` a citação é verificada contra a transcrição. |
| **C-P18** | BLOQUEIO | Existe ≥1 `criterio_de_sucesso` completo (`enunciado`, `medida`, `alvo`, `horizonte`) com `deriva_de` apontando para um id de **`funcoes[]`** — `dores[]` não existe mais (v3.0). **O critério da função de `rank: 1` é obrigatório**: sem ele não há como medir o que o vault existe para fazer. |
| **C-P20** | FORCA_MINIMO | `densidade_default ≤ 0,30` sobre pastas + tipos + plugins + operações com `origem.tipo != obrigatorio` — o núcleo (schema, zona imutável, **diário**) fica **fora do denominador**, porque não foi escolha de ninguém. Acima do limite, obriga `modo: minimo` (M4). |
| **C-P21** | AVISO / BLOQUEIO | **`descoberta ≤ 12`** (teto) com **AVISO acima de 9** (alvo) — o teto bloqueia sozinho, o alvo aconselha. Mais: `ajuste ≤ 6` no total e `≤ 2` por rodada; um estouro desses = AVISO, dois ou mais = BLOQUEIO. |
| **C-P22** | BLOQUEIO | Toda `pendencia` tem `bloqueante` (booleano), `dono` e `resolver_ate`; qualquer `bloqueante: true` bloqueia. |
| **C-P23** | BLOQUEIO | Todo `excluidos[]` tem `motivo_classe` válido, `motivo_humano` e `apresentar_na_confirmacao: true` — todos são apresentados na confirmação. `motivo_classe: removido_a_pedido` (o humano **pediu** para tirar) exige `ajuste_n` apontando para uma linha real de `ajustes.jsonl`; o motivo específico prevalece sobre o genérico — item pedido para tirar **nunca** é `fora_do_teto`. |
| **C-P24** | BLOQUEIO / AVISO | `git.ativo == false ⇒ zonas.imutavel.enforcement == convencao` (e o rótulo não pode chamar de "veto" o que ninguém verifica — VETO-10); com `hook_git`, `git.hook_alvo` tem que ser o mesmo path da zona imutável. |
| **C-P25** | BLOQUEIO | **O `por_sessao` como mecanismo, não como rótulo.** `diario.ritmo == por_sessao` ⇒ `plugins[calendar].config.auto_create == false` **e** `criar_daily_se_ausente` no `fluxo[]` de `capture_passiva` **e** de `*salva`. É o que cumpre a promessa de não gerar ~30 notas vazias num mês sem trabalho: sem isso, `por_sessao` e `diario` produziriam artefatos idênticos, e enum que não muda saída nenhuma é rótulo. |

---

## `render-apresentacao.mjs`

Render da **apresentação da F2**: lê o `02-contrato.yaml` de um run e gera
`apresentacao-rev<N>.md` — o texto **exato** que será exibido ao humano no gate de aprovação
(§10.2 do `PROTOCOL.pt-BR.md`).

> **Por que existe.** A apresentação é **gerada, nunca escrita à mão**. Se a foto (o que o
> humano viu) e a planta (o que a máquina vai construir) fossem dois objetos autorais, o humano
> aprovaria uma coisa e o kit construiria outra. Aqui elas são **duas projeções do mesmo
> objeto**, e a divergência vira comparação de `sha256` em vez de julgamento — é isso que faz o
> duplo hash da §10.6 significar alguma coisa.

- **Node ≥ 18**, ESM puro, **zero dependências**, sem rede.
- Lê `02-contrato.yaml` (a derivação) e `01-entrevista.yaml` (o testemunho — de onde saem
  "O que eu entendi de você" e o critério de sucesso).
- Escreve **um** arquivo: `apresentacao-rev<N>.md` dentro do run. Com `--stdout` ou
  `--hash-only`, não escreve nada.

### O que o documento contém

| Seção | De onde vem |
|---|---|
| O que eu entendi de você | `dono.contexto_uma_frase` + a Trindade (`fonte`, `decisao`, `cadencia`) do testemunho |
| Como a gente vai saber que deu certo | `criterio_de_sucesso[]` (`horizonte`, `enunciado`, `alvo`) |
| A estrutura que eu proponho | árvore de `pastas[]`, com comentário nas linhas de 1º nível |
| **Por que cada peça está aí** | um por um os componentes com `origem.tipo: humano`, **amarrados à citação literal** — a pessoa discorda do vínculo, não da pasta |
| O que vem junto | componentes `derivado`, com o "vem junto com {X}" resolvido de `deriva_de` |
| **O que fui EU que sugeri (você não pediu)** | componentes `default` — marcados como palpite do agente, nunca como pedido da pessoa |
| A base do sistema | componentes `obrigatorio` (§7.1), fora da tabela de citações |
| O que vai ser automático | uma frase por operação, derivada do `fluxo[]` |
| **O que eu deixei DE FORA de propósito** | `excluidos[]` **inteiro**, com `motivo_humano`. Contenção visível é contenção aprovável |
| O que ficou pra decidir depois | `pendencias[]` (marcando as `bloqueante: true`) |
| Números + observação de alvo | contagens + o aviso do C-P02 quando passa do alvo do arquétipo |
| As três saídas | aprova / ajusta / enxuga mais |

**Nível técnico.** O documento respeita `dono.nivel_tecnico`:

| `iniciante` | `avancado` |
|---|---|
| Nada de YAML cru, nada de jargão: aplica a tabela de tradução da §11.3 (`plugin` → "recurso do Obsidian", `scaffold` → "montagem da estrutura", `frontmatter` → "fichinha do topo da nota"…) | Mantém o vocabulário técnico e marca a `zona` de cada pasta na árvore (`[wiki]`, `[imutavel]`…) |

### Determinismo

Mesmo contrato + mesmo testemunho + mesma revisão ⇒ **o mesmo byte**. Sem timestamp, sem
ordenação instável, sem aleatoriedade: as listas saem na ordem do documento YAML. O hash
depende disso.

Duas travas de integridade, ambas com exit 1:

- **Drift do testemunho** — se `sha256(01-entrevista.yaml)` não bater com
  `gerado_de_sha256` do contrato, o render **recusa**: o contrato foi derivado de outra versão
  do que a pessoa disse.
- **Apresentação já exibida** — sem `--rev`, o executor começa pela `revisao` do contrato e
  **sobe até achar um número livre**; "livre" é arquivo ausente ou byte a byte idêntico. Ele
  nunca sobrescreve com conteúdo diferente uma apresentação que o humano já viu (§10.6 manda
  gerar revisão nova, não editar a antiga).

### Como rodar

#### Windows (PowerShell ou cmd)

```powershell
node _kit\bin\render-apresentacao.mjs --run _kit\runs\2026-07-26-a1
node _kit\bin\render-apresentacao.mjs --run _kit\runs\2026-07-26-a1 --rev 2
node _kit\bin\render-apresentacao.mjs --run _kit\runs\2026-07-26-a1 --stdout
node _kit\bin\render-apresentacao.mjs --run _kit\runs\2026-07-26-a1 --hash-only
echo $LASTEXITCODE
```

#### Unix (bash / zsh / Git Bash)

```bash
node _kit/bin/render-apresentacao.mjs --run _kit/runs/2026-07-26-a1
node _kit/bin/render-apresentacao.mjs --run _kit/runs/2026-07-26-a1 --rev 2
node _kit/bin/render-apresentacao.mjs --run _kit/runs/2026-07-26-a1 --stdout
node _kit/bin/render-apresentacao.mjs --run _kit/runs/2026-07-26-a1 --hash-only
echo $?
```

### Flags

| Flag | O que faz |
|---|---|
| `--run <dir>` | **Obrigatória.** Diretório do run (também aceita como argumento posicional). |
| `--rev <N>` | Revisão a renderizar. Default: a próxima revisão livre a partir da `revisao` do contrato. |
| `--stdout` | Imprime a apresentação na saída padrão e **não grava** arquivo (o resumo com os hashes vai para stderr). |
| `--hash-only` | Não grava nem imprime o documento: só os dois `sha256`, prontos para colar. |
| `--help` | Ajuda. |

### Exit codes

| Código | Significado | O que fazer |
|---|---|---|
| **0** | Apresentação gerada. | Mostre o arquivo à pessoa **sem editar nada** e registre os dois `sha256` no `03-aprovacao.yaml`. |
| **1** | Contrato (ou testemunho) inválido/incompleto: campo obrigatório faltando, `modo` fora de `{completo, minimo}`, `excluidos[]` sem `motivo_humano`, YAML que não faz parse, ou drift do `gerado_de_sha256`. | Corrija o que a mensagem lista e re-derive. **Não** apresente. |
| **2** | Erro de uso, diretório/arquivo ausente ou falha de execução. | Confira o `--run` e se `02-contrato.yaml` e `01-entrevista.yaml` existem. Trate como bloqueio. |

### A saída para o `03-aprovacao.yaml`

O executor imprime os dois hashes já no formato que o schema espera — é só colar na rodada
que está sendo apresentada:

```
  Para colar em 03-aprovacao.yaml, na rodada que esta sendo apresentada:

    apresentacao:
      arquivo: "apresentacao-rev2.md"
      sha256: "sha256:f799b22ae28b55b60745d22b5d7eb4c53228fafdf377acfe5d70f04c2c4a1449"
    objeto_aprovado:
      arquivo: "02-contrato.yaml"
      sha256: "sha256:4c7ea92e728cc912d0a5fe08800b66c33a3e9c84522583581eeaf465e5cced4a"
```

---

## Fluxo completo: renderizar → mostrar → aprovar → validar → construir

```
        validate-perfil  →  render-apresentacao  →  humano  →  03-aprovacao.yaml
              (F1)                  (F2)                            (F2)
                                                                      ↓
                                                  validate-perfil (de novo) → F3
```

1. **Validar antes de apresentar.** Veredito `APTO_PARA_APRESENTACAO`, 0 bloqueios.
   Bloqueio aqui = não existe proposta para mostrar.
   ```bash
   node _kit/bin/validate-perfil.mjs --run _kit/runs/2026-07-26-a1 --write
   ```
2. **Renderizar.** Gera o texto exato que será exibido, e imprime os dois `sha256`.
   ```bash
   node _kit/bin/render-apresentacao.mjs --run _kit/runs/2026-07-26-a1
   ```
3. **Mostrar.** Exiba **o conteúdo do arquivo gerado**, sem reescrever nem resumir — o que
   for mostrado fora dele não está sob hash nenhum. Feche com as três saídas: aprova, ajusta,
   ou enxugo mais.
4. **Aprovar.** Registre no `03-aprovacao.yaml` a rodada com: `apresentacao.arquivo` +
   `apresentacao.sha256`, `objeto_aprovado.sha256`, `resposta_humana.literal` (as **palavras
   exatas** da pessoa), `classificacao`, `vinculo.render_confere` e `aprovacao_vigente`.
   Pediu ajuste? Nova `revisao` no contrato, nova rodada, volta ao passo 1.
5. **Validar de novo (o gate).** É o **PASSO 0** da lista normativa da §10.6.2 — não é opcional
   nem nota de rodapé. Além do exit code e do veredito, a F3 **recalcula** os
   `arquivos_validados[].sha256` contra o disco e a `assinatura`; divergência bloqueia com
   "o relatório é de outra versão dos arquivos". Só depois vêm os hashes do contrato (PASSO 1) e
   da apresentação (PASSO 2).
   ```bash
   node _kit/bin/validate-perfil.mjs --run _kit/runs/2026-07-26-a1 --write
   ```
6. **Construir (F3).** Só com exit 0 no passo 5 e `estado: APROVADO` no `00-run.yaml`.
   Antes disso, nenhum `mkdir` fora de `_kit/runs/<run_id>/`.

> **Nunca edite `apresentacao-rev<N>.md` na mão.** Editar depois de apresentar quebra o
> `C-P10` — que é exatamente o ponto dele. Mudou alguma coisa? Nova revisão do contrato, novo
> render, nova rodada de aprovação.

---

## Fixtures de teste

Em `_kit/fixtures/`. Caso **fictício e genérico** (Grupo Aurora) — nenhum dado de cliente real.

| Fixture | Esperado |
|---|---|
| `run-valido-v3/` | exit **0**, `APTO_PARA_APRESENTACAO`, 23 OK e **2 avisos intencionais** (C-P02: 11 pastas contra alvo 8 · C-P21: 12 perguntas contra alvo 9) |
| `run-invalido-cobertura/` | exit **1**, BLOQUEIO em **C-P19** (perguntas de ramo abaixo do mínimo — os outros 24 saem como `nao_executado`) |
| `run-invalido-sensivel/` | exit **1**, BLOQUEIO em **C-P07** (`dado_sensivel: true` com sync em nuvem ligado — VETO-16) |
| `run-invalido-origem/` | exit **1**, BLOQUEIO em **C-P17** (`conteudo_origem: modelo` numa página semeada — VETO-7) |
| `run-invalido-citacao/` | exit **1**, BLOQUEIO em **C-P09** (citação que não é substring da transcrição) |
| `run-invalido-hash/` | exit **1**, BLOQUEIO em **C-P10** (sha256 do contrato aprovado diverge) |
| `run-invalido-densidade/` | exit **1**, BLOQUEIO em **C-P20** (densidade de `default` 0,32 — 13 de 41 — com `modo: completo`) |
| `run-invalido-diario/` | exit **1**, BLOQUEIO em **C-P08** (diário com origem `derivado`) |
| `run-invalido-plugins/` | exit **1**, BLOQUEIO em **C-P06** (6 plugins com `nivel_tecnico: iniciante`) |
| `run-invalido-porsessao/` | exit **1**, BLOQUEIO em **C-P25** (`por_sessao` com `calendar.auto_create: true`) |

**As dez** trazem `esperado.json` com `check_alvo`, exit code, veredito, resumo, os 25 status por
check e os 15 `derivados` — conferidos campo a campo pelo `conferir-bateria.mjs`. A bateria exercita
**9 dos 25 checks na direção negativa**; a lista do que ainda só aparece como `ok` está no
`fixtures/README.md` e é para encolher. As quatro fixtures v2.1 foram aposentadas em
`_kit/fixtures/_aposentadas-v2.1/`; o porquê está no
[`../fixtures/README.md`](../fixtures/README.md).

Rodar a bateria inteira, com conferencia contra o `esperado.json` de cada fixture:

```bash
node _kit/fixtures/conferir-bateria.mjs
```

```powershell
node _kitixturesconferir-bateria.mjs
```

---

## Dívida técnica registrada

| Dívida | Prazo | Por quê |
|---|---|---|
| **Aceitar `P0.1…P0.7` além de `P1…P7`** como IDs da Camada 0 (e ler os gatilhos de T1/T2 tanto da `P0.3`/`P0.5` quanto da `P2`/`P5`) | Sai quando as fixtures v2.1 aposentadas forem apagadas | São as mesmas 7 perguntas com rótulo diferente, e aceitar os dois evitou quebrar a bateria durante a migração. Mas **tolerar dois rótulos para a mesma coisa é tolerância que vira ambiguidade**: o próximo run pode misturar os dois e passar. O suporte ao formato antigo sai junto com o último artefato que precisa dele. |

## Subset de YAML aceito

O validador não usa biblioteca externa: traz um parser próprio, restrito de propósito.

**Aceito:** mapas em bloco, sequências em bloco (inclusive na mesma indentação da chave),
coleções em fluxo (`[a, b]`, `{a: b, c: [d]}`), escalares com e sem aspas, `null`/`~`,
booleanos, inteiros, decimais, comentários `#` fora de aspas e `---` de abertura.

**Recusado com erro explícito** (nunca em silêncio): escalares de bloco `|` e `>`,
âncoras/aliases (`&`, `*`), tags (`!!`) e múltiplos documentos por arquivo.
Os quatro artefatos do kit cabem nesse subset por construção (decisão B2 da v2.0:
zero `;` inline, zero prosa multilinha).
