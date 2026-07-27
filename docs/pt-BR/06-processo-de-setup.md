---
title: Processo de setup — as nove fases (F0–F8)
tipo: doc-processo
publico-alvo: agente de IA que vai instalar um vault Memex do zero
---

# 06 — Processo de setup: F0 a F8

> **Axioma deste documento:** um processo que pode voltar não é processo, é conversa.
> Toda fase é unidirecional. Falha não retrocede: **falha aborta o run e recomeça com `run_id` novo**.

Este documento define **como** um vault do kit nasce. O que cada fase recebe, o que ela
grava em disco, o que precisa ser verdade antes dela começar, o que precisa ser verdade
para ela terminar, e **quem** a executa.

---

## 1. Regras estruturais (valem acima de qualquer fase)

| # | Regra | Consequência prática |
|---|---|---|
| **R1** | **Fluxo unidirecional.** Nenhuma fase volta à anterior. | Falha em `Fn` ⇒ `ABORTED` + novo run a partir de `F0`/`F1` com `run_id` novo. Não existe "corrige e continua de onde parou" quando o veto é estrutural. |
| **R2** | **Toda fase produz artefato em disco.** | Fase sem arquivo gravado = fase não executada. Memória de conversa não é entrega. |
| **R3** | **Todo veto tem executor.** | Cada `VETO-n` aponta para um comando rodável. Sem executor, é rebaixado a *convenção* e não pode ser citado como controle (ver `07-vetos-e-gates.md`). |
| **R4** | **Read-back obrigatório.** | Nenhuma ação é declarada concluída pela resposta da ferramenta — só pela releitura do estado real (arquivo, `git status`, `data.json`, saída do `vault-doctor`). |
| **R5** | **Append-only no rastro.** | `_kit/runs/<run_id>/` e `log.md` só recebem *append*. Editar histórico é `VETO-15`. |
| **R6** | **Testemunho ≠ derivação.** | O que o humano disse (`01-entrevista.yaml`) e o que o agente decidiu (`02-contrato.yaml`) vivem em arquivos separados. Misturar os dois impede re-derivar o contrato quando as regras de derivação mudarem, e impede saber o que exatamente foi aprovado. |

### Diretório de execução

Todo run grava em:

```
_kit/runs/<run_id>/
```

`run_id` é único por tentativa de instalação (sugestão: `YYYY-MM-DD-<letra>`, ex. `2026-07-26-a`).
Run abortado **não é apagado** — permanece em disco como registro do que falhou.

---

## 2. A máquina de estados

```
INIT ──► ENTREVISTA ──► CONTRATO ──► ESQUELETO ──► SCHEMA ──► ENFORCEMENT ──► UI ──► SEED ──► ACEITE ──► LIVE
  │            │             │             │           │             │          │       │         │
  └────────────┴─────────────┴─────────────┴───────────┴─────────────┴───────────┴───────┴─────────┘
                                            │
                                            ▼
                                        ABORTED   (terminal)
```

O estado corrente vive em `_kit/runs/<run_id>/state.json`.

**Não existe aresta de retorno em nenhum ponto do grafo.** Toda transição aponta ou para o
estado seguinte, ou para `ABORTED`. De `ABORTED` só se sai criando um `run_id` novo.

Estados adicionais:

| Estado | Quando | Saída |
|---|---|---|
| `SUSPENSO` | Humano abandona a entrevista com cobertura < 100%. Nada é criado fora de `_kit/runs/<run_id>/`. | TTL de 7 dias. Retomada exige devolver ao humano um resumo de 3 linhas do que já foi dito e obter `continua` explícito — o contexto dele também expirou. Vencido o TTL ⇒ `ABORTED` (transcrição preservada). |

#### Transição declarada: validação reprovando na F3, depois do contrato aprovado

```
CONTRATO ──(validate-perfil exit ≠ 0 no passo (a) da F3)──► ABORTED
```

O caso existe e precisa de aresta nomeada: o contrato foi **aprovado** pelo humano e mesmo
assim o validador reprova — porque o validador mudou, porque o `--write` anterior nunca
aconteceu, ou porque a aprovação saiu com `validacao: nao_executada`.

A saída é `ABORTED`, sem exceção, com `motivo: validacao_reprovada_em_f3` e a saída literal do
validador gravada em `_kit/runs/<run_id>/state.json`. **Não há aresta de volta para
`ENTREVISTA` nem para `CONTRATO`** — corrigir a entrevista sob um contrato já aprovado é
exatamente o retrocesso que a R1 proíbe, e produziria um contrato aprovado cujo objeto de
aprovação mudou depois da assinatura. O caminho é `run_id` novo, com a transcrição do run
abortado disponível como leitura.
| `SKIPPED_BY_CONTRACT` | Marcação de fase, não de run. Só se aplica a `F6`. | O run avança normalmente. |

### Por que não há aresta de retorno

Porque retrocesso preserva **estado derivado de uma hipótese abandonada**. Se a taxonomia
muda no meio da instalação, metade das páginas obedece o schema velho e metade o novo — e
o lint passa a mentir: ele valida contra o manifesto atual e aprova arquivos que nasceram
sob outro. Vault híbrido não dá erro; dá resultado errado com cara de certo.

O mesmo vale para a entrevista. Se o eixo de classificação do vault muda depois que as
perguntas de ramo já foram feitas, aquelas respostas foram colhidas sob outra hipótese.
Reaproveitar a **transcrição como leitura** é economia legítima; reaproveitar **resposta
como resposta** é montar o vault de outra pessoa.

---

## 3. As nove fases

Executor: **A** = agente de IA · **H** = humano. Onde estiver `H`, o agente **para e espera**.
Não simula, não presume, não preenche.

---

### F0 — Pré-voo do ambiente

| Campo | Definição |
|---|---|
| **Executor** | A |
| **Entrada** | Caminho absoluto do diretório-alvo + sistema operacional |
| **Pré-condição** | Diretório-alvo existe **ou** pode ser criado; o operador tem permissão de escrita |
| **Ação** | Detectar `git --version`; presença de `.git`; runtime de script (`pwsh -v` / `bash --version` / `node -v`); presença da superfície de UI declarada; classificar o diretório como `VAZIO` ou `BROWNFIELD` |
| **Saída** | `_kit/runs/<run_id>/00-preflight.json` — inventário do ambiente + `run_id` + `state.json` inicial |
| **Pós-condição** | `git.ok == true` **e** diretório classificado, com o valor gravado no JSON |
| **Vetos aplicáveis** | VETO-2, VETO-8, VETO-11 |

Diretório `BROWNFIELD` (já tem arquivos) **não bloqueia**, mas trava o modo de instalação em
`ADITIVO`: o kit nunca sobrescreve arquivo pré-existente. Se um caminho do kit colidiria com
um arquivo existente, o run aborta antes de escrever qualquer byte.

---

### F1 — Entrevista de contexto

| Campo | Definição |
|---|---|
| **Executor** | **H responde**, A conduz e transcreve |
| **Entrada** | `00-preflight.json` + roteiro de entrevista do kit |
| **Pré-condição** | F0 concluída com `git` presente |
| **Ação** | Aplicar o roteiro fechado de perguntas obrigatórias, uma por vez. Resposta vaga é **reperguntada, nunca interpretada**. Cada pergunta enviada e cada resposta são apendadas em `transcricao.jsonl` |
| **Saída** | `_kit/runs/<run_id>/01-entrevista.yaml` (**testemunho literal, imutável após o fim da fase**) + `transcricao.jsonl` |
| **Pós-condição** | Zero campos `null`; zero valores da lista de bloqueio (`a definir`, `depois`, `tanto faz`, `qualquer um`, `você escolhe`, `TBD`); toda resposta com campo `literal` contendo a transcrição da fala |
| **Vetos aplicáveis** | VETO-1, VETO-7, VETO-16 |

**Campos obrigatórios** (a ausência de qualquer um é VETO-1):

| Campo | Por que é bloqueante |
|---|---|
| `vault_path` (caminho absoluto) + `vault_nome` | Sem alvo físico, F3 não tem onde construir |
| `ambiente` (SO, shell, `VAZIO`/`BROWNFIELD`) | Carregado de F0; determina o modo de instalação |
| `dono` (nome + papel) | Define voz e escopo do `AGENTS.md` |
| `dominio` (do que o vault trata, 1 frase) | Sem isso, a taxonomia é chute |
| `frentes[]` (1 a 4 eixos) | Definem as pastas de topo. Mais de 4 = fragmentação; menos de 1 = vault sem eixo |
| `tipos_de_entidade[]` (3 a 15) | Cada tipo vira template + entrada no manifesto. Acima de 15, o dono não mantém |
| `campos_obrigatorios_por_tipo` | Sem isso não existe `types.yaml`, logo não existe lint, logo VETO-4 e o gate de schema nascem inexecutáveis |
| `raw_nome_canonico` | É o caminho que o hook de imutabilidade protege. Sem ele, o veto não é gerável |
| `artefatos_imutaveis[]` × `artefatos_que_amadurecem[]` | Zona é propriedade **do artefato**, nunca do tema (ver §5) |
| `cadencia` (diária / semanal / eventual) | Define o **ritmo** do diário (por dia de calendário × por sessão de trabalho) e se há resumo periódico. **Não** define se a pasta de diário existe: `07-Diario/` é núcleo e entra sempre |
| `idioma` | Trava o idioma de templates e mensagens |
| `sync` (git remoto sim/não + URL + provedor) | Define se hooks e auto-commit fazem sentido |
| `dado_sensivel` (booleano) + `sync_nuvem_permitido` | Insumo de VETO-16 |
| `superficie_ui` | Se `nenhuma`, F6 é pulada **por design**, não por esquecimento |
| `criterio_de_sucesso` (1 frase verificável, com verbo) | É o que o gate final vai medir |

**Loop de refinamento.** Enquanto nada foi escrito fora de `_kit/runs/<run_id>/` e o contrato
não foi aprovado, ajustar a proposta é trabalho *dentro* da fase, não retorno *à* fase:

```
REFINAMENTO  ⟺  (aprovado == false) ∧ (bytes escritos fora de _kit/runs/<run_id>/ == 0)
caso contrário ⟹ RETROCESSO ⟹ VETO-8 ⟹ ABORTED + run_id novo
```

Orçamento: descoberta ≤ 18 perguntas; ajuste ≤ 2 por rodada, ≤ 6 no total; ≤ 3 rodadas.
Terceira rodada encerrada sem aprovação ⇒ uma proposta final mínima congelada ⇒ aprovação
explícita ou `ABORTED`. **Vault não aprovado não nasce.** Estourar o orçamento de rodadas é
problema do processo, não licença para agir sem consentimento.

**Consentimento por omissão.** Resposta em `{"não sei", "você que sabe", "tanto faz",
"qualquer coisa", silêncio}` é classificada `aprovado_por_omissao`: o escopo de construção
fica limitado à camada obrigatória mínima, e a revisão vai para `pendencias` com
`resolver_ate`. Ninguém constrói onze pastas sob consentimento por omissão.

---

### F2 — Contrato do vault · **ponto de não-retorno**

| Campo | Definição |
|---|---|
| **Executor** | A gera, **H aprova** |
| **Entrada** | `01-entrevista.yaml` |
| **Pré-condição** | Entrevista 100% completa (pós-condição de F1 verde) |
| **Ação** | Derivar **mecanicamente** da entrevista: árvore de pastas com `zona` por pasta, manifesto de tipos (`types.yaml`), matriz de mutabilidade, lista de vetos ativos com executor, lista de scripts a instalar. Renderizar em `02-contrato.md` para leitura humana e apresentar |
| **Saída** | `02-contrato.yaml` + `02-contrato.md` + `03-aprovacao.yaml` |
| **Pós-condição** | `03-aprovacao.yaml` contém `sha256` do contrato, `sha256` da apresentação exibida, a **fala literal** do humano, `aprovado_por` e `aprovado_em`; e `apresentado_em < aprovado_em` |
| **Vetos aplicáveis** | VETO-1, VETO-7, VETO-13, VETO-16 |

**A prova de aprovação é hash, não booleano.** Um campo `aprovado: true` escrito pelo
próprio agente que fez a proposta é autocertificação: garante que *alguma coisa* foi
aprovada, nunca que foi **esta** coisa. Entre a aprovação e o `mkdir`, o YAML pode mudar — por
ajuste, por correção, por bug — e o booleano continua verde, mentindo. Por isso o registro
guarda dois hashes, e F3 confere ambos antes do primeiro `mkdir`:

```
sha256(02-contrato.yaml) == aprovacao.objeto_aprovado.sha256 ?
   não → VETO-13. BLOQUEIA. "O que vou construir não é o que foi aprovado."
render(02-contrato.yaml) == conteúdo de 02-contrato.md apresentado ?
   não → VETO-13. BLOQUEIA. "O que foi mostrado não é o que está no contrato."
```

Dois hashes, duas comparações, zero julgamento.

#### O ponto de não-retorno

**A aprovação do contrato fecha o run.** Depois dela, mudar taxonomia, tipos ou zonas exige
**run novo**, não edição.

Três razões, todas verificáveis:

1. **Vault híbrido.** Taxonomia alterada no meio da instalação produz metade das páginas sob
   o schema velho e metade sob o novo. O lint valida contra o manifesto atual — e aprova
   arquivos que nasceram sob outro. O sistema de garantias passa a mentir em vez de falhar.
2. **A aprovação perde o objeto.** O humano aprovou um contrato com um hash específico.
   Editar o contrato depois invalida a única prova de consentimento que existe.
3. **O enforcement é gerado do contrato.** O hook de imutabilidade, o `types.yaml`, os
   headings do `AGENTS.md` — tudo é derivado de F2. Mudar a fonte sem regenerar produz vetos
   que protegem caminhos que não existem mais.

Antes de F2, mudar é grátis: nada foi escrito no mundo. Depois de F2, mudar custa um run
inteiro — e isso é intencional. O custo é o que faz a entrevista ser levada a sério.

---

### F3 — Esqueleto e controle de versão

| Campo | Definição |
|---|---|
| **Executor** | A |
| **Entrada** | `02-contrato.yaml` aprovado + `03-aprovacao.yaml` + resultado do validador da F1 |
| **Pré-condição** | Validação **executada nesta fase** com `resumo.bloqueios == 0` e `veredito == APTO_PARA_APRESENTACAO` **e** duplo check de hash da §F2 verde |
| **Ação** | Executar, **nesta ordem**, os passos (a), (b) e (c) da lista normativa abaixo. Nenhum diretório é criado antes de (a) e (b) terminarem verdes |
| **Saída** | Árvore física + commit inicial com o hash registrado no run |
| **Pós-condição** | `git log` ≥ 1 commit; diff bidirecional entre a árvore em disco e a do contrato == vazio; `git status --porcelain` == vazio |
| **Vetos aplicáveis** | VETO-1, VETO-2, VETO-11, VETO-13, VETO-16 |

#### Lista normativa da F3 — a ordem é obrigatória

**(a) Re-executar o validador da entrevista, contra o run:**

```bash
node _kit/bin/validate-perfil.mjs --run _kit/runs/<run_id> --write
```

| Exit code | Significado | O que a F3 faz |
|:-:|---|---|
| `0` | Nenhum bloqueio | prossegue para (b) |
| `1` | Ao menos um bloqueio | **run vai para `ABORTED`**, motivo registrado |
| `2` | Erro de uso, artefato ausente, falha de execução | **run vai para `ABORTED`**, motivo registrado |

Qualquer exit code diferente de zero aborta. **Não existe "roda mesmo assim"** — se o validador
não consegue rodar, o run não tem como afirmar que a entrevista é válida.

O `--write` grava `_kit/runs/<run_id>/validacao-rev<N>.json`. A F3 confere nele:
`resumo.bloqueios == 0`, `veredito == APTO_PARA_APRESENTACAO` e `resumo.nao_executados == 0`.
O último importa porque o validador **para em cascata**: se o check de cobertura da entrevista
falha, os demais são marcados `nao_executado` em vez de rodar — e um resumo com zero bloqueios
e vinte e três checks não executados não é uma validação verde, é uma validação que não
aconteceu.

**(b) Conferir o duplo hash da aprovação** (§F2): `sha256(02-contrato.yaml)` contra
`objeto_aprovado.sha256`, e o render do contrato contra `apresentacao.sha256`. Divergência ⇒
VETO-13 ⇒ `ABORTED`.

**(c) Só então o primeiro `mkdir`:** criar a árvore exatamente como no contrato (pasta vazia
recebe `.gitkeep`); `git init` se necessário; gravar `.gitignore` (obrigatoriamente ignorando os
arquivos de estado de UI declarados no contrato); copiar `ajustes.jsonl` do run para a primeira
entrada de `log.md`; commit inicial.

> **Por que (a) vem antes de (b), e por que (a) existe.** O protocolo da F1 é autobloqueante por
> design: quando o validador não roda, ele grava `validacao: nao_executada` e a construção
> **deveria** travar. Mas o registro sozinho não trava nada — quem trava é quem confere. Uma
> lista de passos de F3 que confere apenas os hashes de aprovação é implementada ao pé da letra
> por um agente literal, que constrói o vault sem nunca ter rodado o validador: os hashes
> conferem (o contrato realmente é o aprovado) e mesmo assim o contrato pode carregar bloqueios
> conhecidos e não resolvidos. Hash prova **procedência**; validador prova **validade**. São
> perguntas diferentes, e a F3 precisa das duas respondidas.
>
> A re-execução é o **read-back** da validação: a F3 não confia no status gravado no run, ela
> reproduz o resultado. Status gravado é intenção; exit code de agora é fato.

> O diff é **bidirecional**: pasta do contrato que não existe em disco reprova, e pasta em
> disco que não está no contrato também. Drift começa sempre pelo segundo caso.

---

### F4 — Camada de schema

| Campo | Definição |
|---|---|
| **Executor** | A |
| **Entrada** | `02-contrato.yaml` + esqueleto |
| **Pré-condição** | F3 verde |
| **Ação** | Gravar `<schema>/AGENTS.md`, `<schema>/types.yaml` (manifesto legível por máquina), `<schema>/vetos.yaml`, um template por tipo declarado, `index.md` e `log.md` válidos |
| **Saída** | `AGENTS.md` + `types.yaml` + `vetos.yaml` + N templates |
| **Pós-condição** | `count(types) == count(templates)`; cada template declara `type` presente em `types.yaml`; o frontmatter de cada template é superconjunto dos campos obrigatórios do seu tipo; zero macros em **valor** de frontmatter |
| **Vetos aplicáveis** | VETO-4, VETO-6, VETO-10, VETO-11 |

**Requisito de dupla leitura (não negociável).** Todo template precisa ser válido nas duas
vias de consumo: pelo app de notas (via plugin de template) **e** por cópia direta de um LLM
pelo filesystem. Na prática isso significa **valor literal padrão no frontmatter**; macro de
data dinâmica vive num arquivo `.tpl` irmão, nunca no `.md` que o agente copia.

Em um vault real em produção observou-se o oposto: todos os templates usavam uma macro de
data como valor de `created:`. O modo de operação primário declarado no próprio manual era
"o agente cria a página copiando o template" — e o agente gravava a macro literal. Resultado:
frontmatter inválido em toda página criada pela via principal, ordenação por data quebrada, e
o lint reprovando a saída do próprio sistema.

---

### F5 — Camada de enforcement

| Campo | Definição |
|---|---|
| **Executor** | A |
| **Entrada** | Contrato + schema instalado |
| **Pré-condição** | F4 verde |
| **Ação** | Instalar `.githooks/pre-commit` e `pre-push`; configurar `core.hooksPath` **e reler a configuração**; instalar `vault-doctor` e `vault-lint`; instalar os scripts periódicos do contrato; **provocar cada veto ativo em sandbox e registrar o `exit_code`** |
| **Saída** | Hooks + scripts + `05-enforcement.json` com o resultado de cada teste adversarial |
| **Pós-condição** | **Cada veto ativo foi testado com um caso que ele deve rejeitar, e rejeitou.** E um caso legítimo de controle passou com `exit 0` |
| **Vetos aplicáveis** | VETO-3, VETO-9, VETO-10, VETO-15, VETO-16 |

Veto não testado é veto inexistente. Instalar o hook sem provocar a falha é entrega falsa —
o hook pode ter erro de sintaxe, caminho errado, ou simplesmente não estar sendo invocado
porque `core.hooksPath` não pegou.

O teste do caso legítimo é igualmente obrigatório: um hook que bloqueia operação normal é
desinstalado na primeira semana, e o veto morre junto.

---

### F6 — Camada de UI · **condicional**

| Campo | Definição |
|---|---|
| **Executor** | A configura, **H confirma o reload** |
| **Entrada** | `superficie_ui` do contrato |
| **Pré-condição** | F5 verde. Se `superficie_ui: nenhuma`, a fase é marcada `SKIPPED_BY_CONTRACT` e o run avança |
| **Ação** | Fechar o app (registrar `app_closed_at`); escrever as configs; pedir o reload ao humano (registrar `reload_confirmed_at`); **reler cada arquivo alterado depois do reload** |
| **Saída** | Configs gravadas + `06-ui-readback.json` com os valores relidos |
| **Pós-condição** | Para cada config: `valor_lido == valor_pretendido`. Divergência = escrita perdida ⇒ reescrever com o app fechado e repetir |
| **Vetos aplicáveis** | VETO-5, VETO-13 |

> **Relação com as Etapas 0–5 do `obsidian/README.md`.** Aquelas etapas são o **detalhe
> mecânico executado DENTRO da F6** — não um processo paralelo, não uma alternativa a ela. A
> numeração é separada (Etapa 0–5 × F0–F8) justamente para não se confundirem: as fases
> governam o run, as etapas descrevem a sequência de cliques e arquivos de uma superfície
> específica. Quem manda é a F6: as pré-condições, o read-back e os vetos desta fase valem
> sobre as etapas, e concluir as Etapas 0–5 **não** conclui a F6 enquanto o
> `06-ui-readback.json` não existir com `valor_lido == valor_pretendido`.

Apps de notas costumam regravar seus arquivos de configuração ao fechar, **sobrescrevendo
edições feitas com o app aberto**. Config escrita ≠ config ativa. Só o reload é humano; a
verificação não.

Nenhum veto ou script do núcleo do kit depende da superfície de UI. Ela é camada opcional —
é o que permite o kit sobreviver a quem usa outro editor ou só CLI.

---

### F7 — Seed · prova de vida

| Campo | Definição |
|---|---|
| **Executor** | **H fornece a fonte**, A executa o ciclo |
| **Entrada** | **Uma fonte real do dono**, depositada na zona imutável |
| **Pré-condição** | F5 verde (F6 verde ou pulada por contrato) |
| **Ação** | Rodar o ciclo canônico completo uma vez: `ingest` → páginas de wiki → `index.md` → `log.md`. Depois rodar `query` contra o que acabou de entrar |
| **Saída** | ≥ 3 páginas de wiki, `index.md` atualizado, 2 entradas em `log.md` (ingest + query), commit |
| **Pós-condição** | `vault-doctor` == `PASS` **e** a resposta do `query` cita ao menos uma página criada no ingest |
| **Vetos aplicáveis** | VETO-7, VETO-12, VETO-14 |

Fonte fictícia de demonstração **não** satisfaz. O objetivo é provar que o vault serve para o
material **daquele dono**, não para o material do kit. Vault entregue sem seed é um esqueleto:
sem uma passagem completa pelo ciclo, ninguém sabe se o ciclo funciona.

---

### F8 — Aceite e handover

| Campo | Definição |
|---|---|
| **Executor** | A apresenta, **H aceita** |
| **Entrada** | Todos os artefatos do run |
| **Pré-condição** | F7 verde |
| **Ação** | Rodar `vault-doctor --strict`; executar o **teste do agente cego** (G7); apresentar os 7 gates; colher aceite explícito; entregar o documento de operação diária |
| **Saída** | `08-aceite.md` com `aceito_por`, `aceito_em` e a **saída literal** do doctor |
| **Pós-condição** | Estado do run == `LIVE`. A pasta `_kit/runs/<run_id>/` torna-se **imutável** |
| **Vetos aplicáveis** | VETO-10, VETO-12, VETO-14, VETO-15 |

Não existe "pronto com ressalvas". Ressalva é dívida sem data de vencimento — em um vault
real em produção, uma entrega marcada "passa com ressalvas" seguia com as mesmas ressalvas
abertas dois meses depois.

---

## 4. Tabela-resumo

| Fase | Executor | Artefato de saída | Gate de passagem |
|---|---|---|---|
| **F0** Pré-voo | A | `00-preflight.json` | `git` presente; diretório classificado |
| **F1** Entrevista | H + A | `01-entrevista.yaml`, `transcricao.jsonl` | 0 campos vazios, 0 strings evasivas |
| **F2** Contrato | A → **H** | `02-contrato.yaml/.md`, `03-aprovacao.yaml` | duplo hash confere; `aprovado_por` gravado |
| **F3** Esqueleto | A | árvore + commit inicial | validador reexecutado com exit 0, duplo hash confere, e diff bidirecional árvore × contrato == vazio |
| **F4** Schema | A | `AGENTS.md`, `types.yaml`, `vetos.yaml`, N templates | `count(types) == count(templates)` |
| **F5** Enforcement | A | hooks + scripts + `05-enforcement.json` | todo veto testado reprovou o caso ruim e aprovou o caso bom |
| **F6** UI | A → **H** | configs + `06-ui-readback.json` | valores relidos == pretendidos |
| **F7** Seed | H + A | páginas + `index.md` + `log.md` | doctor `PASS` + query cita o ingest |
| **F8** Aceite | A → **H** | `08-aceite.md` | 7 gates verdes, incluindo o agente cego |

---

## 5. Zona é propriedade do artefato, nunca do tema

Erro clássico de modelagem: decidir a mutabilidade pela **pasta temática**. Em um vault real
em produção, tudo que dizia respeito a reuniões foi para a zona imutável — inclusive reuniões
*agendadas*, que por natureza mudam. O remendo foi criar uma camada nova só para elas; o
defeito conceitual só apareceu quando o veto de imutabilidade bloqueou uma operação legítima.

A entrevista (F1) pergunta explicitamente:

- **O que chega pronto e nunca muda?** → zona imutável
- **O que nasce incompleto e amadurece?** → zona de wiki

Um mesmo tema pode ter artefatos nos dois lados. Isso é normal e esperado.

---

## 6. O que permanece humano, por decisão explícita

| # | Permanece humano | Motivo |
|---|---|---|
| N1 | As respostas da entrevista (F1) | Automatizar = inferir = inventar o vault de outra pessoa |
| N2 | A aprovação do contrato (F2) | Ponto de não-retorno precisa de dono. Aprovação automática é aprovação de ninguém |
| N3 | Decidir o que é fonte | Ingest automático de tudo entope o vault e destrói o sinal |
| N4 | A síntese do ingest | É o trabalho intelectual do sistema. Automatizar isso é trocar o vault por um indexador |
| N5 | O reload da UI | Depende do ciclo de vida do app. A **verificação** automatiza; o ato, não |
| N6 | Resolver contradição entre fontes | Máquina sinaliza, humano decide |
| N7 | `git push` | Publicação é ato deliberado |
| N8 | O aceite final (F8) | O critério de sucesso foi declarado por um humano em F1; só ele fecha |
| N9 | Deleção de qualquer arquivo | Sem exceção. O kit não deleta — marca como arquivado e move, com confirmação |

---

## 7. Resumo em uma tela

- **9 fases** unidirecionais, F0 a F8. Falha não volta: aborta e recomeça com `run_id` novo.
- **Ponto de não-retorno:** F2, a aprovação do contrato. Depois dele, taxonomia é imutável **dentro do run**.
- **Prova de aprovação é hash**, não booleano — dois hashes conferidos antes do primeiro `mkdir`.
- **Antes dos hashes, a F3 reexecuta o validador da entrevista.** Hash prova procedência; validador prova validade. Exit ≠ 0 ⇒ `ABORTED`.
- **`ABORTED` é terminal** e o run abortado fica em disco.
- **Zona é propriedade do artefato**, nunca do tema.
- **9 pontos permanecem humanos** por decisão declarada, não por limitação técnica.

> Ver `07-vetos-e-gates.md` para os vetos, os gates e os checklists binários de cada fase.
