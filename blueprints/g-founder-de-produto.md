# Blueprint G — Founder de produto

**Letra:** `G` · **Rótulo:** Founder de produto · **`minimo_do_ramo`: 2**

> **Ponto de chegada da entrevista (F1) — não é ponto de partida.**
> Serve para conferir a derivação e achar o que faltou perguntar. Sem `origem.citacao` verificável, nada entra (C-P09).

---

## 1. Para quem é

Quem constrói um produto próprio — SaaS, app, produto físico, infoproduto com roadmap — e toma decisões que precisam sobreviver ao esquecimento. É o único arquétipo com `minimo_do_ramo = 2`, porque duas perguntas já determinam quase toda a estrutura: **estágio** (G1) e **decisão repetida** (G2).

O item de maior valor aqui não é pasta nenhuma: é o tipo `decisao`. Founder que decide duas vezes a mesma coisa paga o custo em retrabalho e em confiança do time.

Exemplo fictício: **Késia**, construindo o SaaS **RotaLeve** (roteirização para entregadores autônomos), sócio **Danilo**, 30 usuários testando.

---

## 2. Sinais na entrevista que levam aqui

| Pergunta | Sinal literal esperado na fala | O que confirma |
|---|---|---|
| P0.1 | "minha startup", "meu produto", "meu SaaS", "meu app" | `arquetipo.primario: G` |
| P0.2 | "a gente refez o onboarding do jeito que já tinha sido descartado em março" | Dor de **esquecimento de decisão** ⇒ tipo `decisao` |
| P0.3 | "conversa com usuário", "print de feedback", "planilha de métricas" | `06-Fontes-Raw/Conversas/`, `Assets/`, `Diversos/` |
| P0.4 | "por que a gente decidiu assim mesmo?", "o que o usuário reclamou disso?" | Especifica `decisao` e a camada de feedback |
| P0.5 | "toda sexta a gente olha número", "sprint de duas semanas" | Cadência + gatilho do resumo |
| P0.6 | Nomes de features, telas, integrações, usuários-chave | Volume; se vierem nomes de **clientes** plural, reavaliar F |
| P0.7 | "já uso" + "quero git" | Modo completo; founder técnico costuma aceitar o hook |
| G1 | "tem uns 30 testando, ninguém pagando ainda" | Estágio **testando** ⇒ `Feedback/` + `Hipoteses/` |
| G2 | "a gente já decidiu duas vezes o modelo de cobrança" | Tipo `decisao` vira o item de maior valor |
| G3 | "o Danilo precisa saber por que a gente escolheu isso" | ADR com público de leitura ⇒ registro obrigatório do motivo |

---

## 3. As perguntas do ramo

`minimo_do_ramo[G] = 2` · **Obrigatórias: G1, G2** · Condicional: G3.

### G1 — sempre
> "Seu produto já tem usuário pagante, usuário testando, ou ainda está sendo construído?"

```
SE construindo ENTÃO Produto/ + Decisoes/ (ADR leve)
SE testando    ENTÃO + Feedback/ (raw de conversas) + Hipoteses/
SE pagante     ENTÃO + Metricas/ + Suporte/ (dúvidas recorrentes)
```

Os estágios são **cumulativos**: pagante inclui o que veio de testando, que inclui o que veio de construindo. Não recomeçar a árvore a cada estágio.

### G2 — sempre
> "Que decisão de produto você já tomou mais de uma vez porque esqueceu que já tinha decidido?"

Se houver resposta, o tipo `decisao` (contexto, opções, escolha, motivo, data) é **o item de maior valor do vault**. A decisão citada vira a primeira página seed.

Se a resposta for "não lembro de nenhuma", não force: o tipo `decisao` só entra com citação, e sem ela G vira um vault de produto sem ADR.

### G3 — condicional
```
SE há sócio ou time ENTÃO perguntar G3
```
> "Tem outra pessoa que precisa saber por que as coisas foram decididas do jeito que foram?"

```
SE sim ENTÃO campo `motivo` do tipo `decisao` é obrigatório e não aceita vazio
            + git recomendado (histórico é prova de quando se decidiu)
            + seção "quem lê o quê" no AGENTS.md
```

---

## 4. Transversais que costumam disparar

| Transversal | Gatilho típico em G | Por quê |
|---|---|---|
| **T1** — fluxo de transcrição | Entrevista com usuário gravada (muito comum no estágio "testando") | A transcrição da conversa é fonte primária: vai inteira para `06-Fontes-Raw/Transcricoes/` |
| **T2** — convenção dupla de reunião | Sprint review / weekly com sócio | "Os dois" ⇒ `12-Reunioes/` + par imutável em raw |
| **T3** — sensibilidade | Dado de usuário do produto, credencial de infraestrutura | Se sim: `sync_nuvem_permitido: false`, `git.repositorio ∈ {privado, nenhum}` (C-P07 / VETO-16). Nunca commitar credencial |

---

## 5. A estrutura resultante

### 5.1 Árvore típica (G1 = testando)

```
vault/
├── 00-Sistema/                          [schema]    R-OBR-01
│   ├── Templates/                       [schema]    R-OBR-02
│   ├── types.yaml                       [schema]    R-OBR-03
│   └── AGENTS.md                        [schema]    R-OBR-05
├── Produto/                             [wiki]      G1 — sempre (qualquer estágio)
├── Decisoes/                            [wiki]      G1/G2 — ADR leve; o núcleo de valor
├── Hipoteses/                           [wiki]      G1 = testando
├── Feedback/                            [wiki]      G1 = testando (leitura curada do raw)
├── 06-Fontes-Raw/                       [imutavel]  R-OBR-04 — path FIXO
│   ├── Conversas/                       [imutavel]  R-RAW-01 (conversa com usuário)
│   ├── Transcricoes/                    [imutavel]  T1
│   └── Diversos/                        [imutavel]
├── 07-Diario/                           [diario]    R-OBR-08 — NÚCLEO, sempre
│   └── Resumos/                         [diario]    R-PASTA-07 — derivado da cadência
├── index.md                             [wiki]      R-OBR-06
└── log.md                               [wiki]      R-OBR-07
```

Contagem de 1º nível: 7 pastas. Alvo 6, teto 8. No estágio **pagante**, acrescentam-se `Metricas/` e `Suporte/` — e aí é obrigatório cortar algo: `Hipoteses/` costuma se fundir em `Produto/`.

### 5.2 Tipos ativados

| `id` | Pasta | Frontmatter obrigatório além da base |
|---|---|---|
| `decisao` | `Decisoes/` | `contexto`, `opcoes`, `escolha`, `motivo`, `data` |
| `projeto` | `Produto/` (feature com início e fim) | `objetivo`, `inicio`, `fim_previsto` |
| `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` |
| `daily` | `07-Diario/` | `data` |
| `resumo-semana` | `07-Diario/Resumos/` | `semana`, `periodo` |
| `conceito` | `05-Conhecimento/` | `definicao_curta`, `fontes` — só se há saber reconsultado |
| `meta` | `10-Contrato-e-Metas/` | `indicador`, `baseline`, `alvo`, `janela` — G1 = pagante com métrica citada |
| `reuniao` | `12-Reunioes/` | `data`, `participantes`, `transcricao_link` — T2 = "os dois" |

`Hipoteses/` e `Feedback/` podem viver com seed declarado se nenhum tipo próprio for citado — mas toda pasta wiki precisa de tipo **ou** seed (C-P04).

### 5.3 Plugins típicos

| `id` | Forma da config |
|---|---|
| `templater-obsidian` | `folder_templates: [{pasta, template}]` — o template de `decisao` é o mais importante |
| `bases` (ou `dataview`) | `paineis: [{nome, tipo_alvo, colunas[], filtro}]` — ex.: "Decisões dos últimos 90 dias", `tipo_alvo: [decisao]`, `colunas: [data, escolha, motivo]` |
| `obsidian-git` | `auto_commit_min`, `push_automatico: false`, `mensagem_padrao` |
| `calendar` | `pasta_diario`, `formato_data` |
| `obsidian-excalidraw-plugin` | `pasta` — **stack padrão (ESSENCIAL)**; em G o uso típico é desenhar funil e arquitetura |

### 5.4 Operações ativas

| Comando | Escreve em | Proibido em | Origem |
|---|---|---|---|
| `*ingest <fonte>` | wiki, diario, schema | imutavel | obrigatória |
| `*query <pergunta>` | wiki | imutavel | obrigatória |
| `*lint` | wiki | imutavel | obrigatória |
| `*new <tipo> <nome>` | wiki, diario | imutavel | derivada de `tipos` |
| `*resumo-semana` | diario | imutavel | derivada da cadência |
| *capture passiva* + `*salva` | diario, wiki | imutavel | se P0.2/G2 revelaram decisão perdida em conversa |

---

## 6. Cadência típica

| Item | Valor típico em G |
|---|---|
| `daily_notes` | **`true` — sempre** (`R-OBR-08`). Em G o ritmo é diário: o trabalho no produto acontece todo dia |
| `weekly_notes` | `false` |
| `resumo_periodico` | `semanal`, na **véspera** do dia de revisão de números ou do fim de sprint |
| `gatilho` | Sprint review, weekly com sócio, ou dia fixo de olhar métrica (P0.5) |

Se o produto tem data de lançamento citada, acrescentar **contagem regressiva + marcos** (§7.7 do PROTOCOL), como em D4/I1.


> **O diário é núcleo, não opção.** `07-Diario/` + o tipo `daily` entram em **todo** vault gerado pelo kit (`R-OBR-08`), do mais completo ao mínimo. Nenhuma pergunta da entrevista decide se ele existe — P0.5 e o ramo decidem **o ritmo** e **o conteúdo** do registro. Motivo: o vault não serve só para não perder dado; serve para organizar o projeto, pesquisar e **saber o que falta**. O diário é o instrumento dessa terceira função.
>
> **O que o registro guarda em G:** **a decisão tomada e o que ela fecha** — que caminho deixou de estar aberto, e por quê. Mais o número que mudou no dia e a pendência com data. Founder decide muito e registra pouco; o diário é o antídoto direto disso.
>
> **Se P0.5 vier sem compromisso fixo:** o diário **continua existindo**. O que cai é o resumo periódico automático (`07-Diario/Resumos/`, `R-PASTA-07`, derivado de `cadencia.resumo_periodico`) e o registro passa a ser **por sessão de trabalho** em vez de por dia de calendário. A pendência com data (`- [ ] ... 📅 YYYY-MM-DD`) é obrigatória nos dois ritmos.

---

## 7. Tetos

| Métrica | Valor |
|---|---|
| Alvo de pastas de 1º nível | **6** |
| Teto que bloqueia | **8** |
| Teto de plugins | **5** |

> `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban → spaced-repetition`. Prevalece sobre o teto do arquétipo (C-P06).

Teto de plugins mais baixo que a média (5) é proposital: founder tende a instalar ferramenta por curiosidade técnica, e cada plugin é superfície de manutenção que compete com o produto.

---

## 8. O que NÃO incluir, e por quê

| Item | Motivo | `motivo_classe` |
|---|---|---|
| `Metricas/` e `Suporte/` com G1 = "construindo" | Não há usuário; pasta nasce vazia | `nao_citado` |
| `Feedback/` e `Hipoteses/` com G1 = "construindo" | Idem — só entram no estágio "testando" | `nao_citado` |
| Roadmap com trimestres futuros | Estrutura antecipatória; Armadilha 3 | `nao_citado` |
| Backlog de tarefas do time dentro do vault quando já usa Linear/Jira/Trello | Duplicar gerenciador funcionando. **Não confundir com o plugin `obsidian-tasks-plugin`**, que é ESSENCIAL e cobre outra coisa: a pendência ancorada na página (*"esta decisão depende da entrevista de quinta"*). Backlog é execução; pendência é conhecimento | `pedido_sem_rotina` |
| `11-Inbox-Demandas/` | Não há demandante externo com pesos distintos | `nao_citado` |
| Wiki de código / documentação técnica que já vive no repositório do produto | Duplicação com divergência garantida | `pedido_sem_rotina` |
| Board kanban pedido como "quero ver o fluxo" sem etapas nomeadas | Sem estados literais, o board é decorativo | `pedido_sem_rotina` |
| Tipo `decisao` quando G2 veio "não sei, deve ter acontecido" | Está na `LISTA_DESISTENCIA`; sem lastro | `confianca_baixa` |
| Camada de métricas depois de G1 oscilar duas vezes entre "testando" e "pagante" | Segunda contradição no mesmo campo | `contradicao_repetida` |

---

## 9. Riscos específicos deste perfil

| Risco | Sintoma observável | Mitigação |
|---|---|---|
| **Vault que vira segundo backlog** — duplica a ferramenta de tarefas do time | Card no Linear e página no vault divergem em uma semana | O vault guarda **por que** se decidiu e o que falta **para a página ficar completa**; a ferramenta guarda **o que** o time tem que entregar. Sem sincronia entre os dois, por escolha. Regra escrita no AGENTS.md |
| **Decisão sem motivo** — ADR com escolha registrada e campo `motivo` vazio | Páginas `decisao` com motivo em branco | `motivo` é `frontmatter_obrigatorio` (R-TIPO-21). Com G3 = sim, `*lint` trata vazio como erro, não aviso |
| **Estrutura do estágio errado** — montar para "pagante" quem está construindo | `Metricas/` e `Suporte/` vazias após 30 dias | G1 determina o corte. Estágio futuro entra por **run de evolução** (§12 do PROTOCOL), não por antecipação |
| **Credencial ou dado de usuário no git** | `.env`, token ou export de base commitado | T3 obrigatoriamente perguntada quando há usuário. `.gitignore` explícito; repositório privado ou nenhum (C-P07 / VETO-16) |
| **Pivô que muda o arquétipo** — o produto vira serviço e a pessoa passa a atender clientes | `arquetipo.primario` mudando depois da Camada 1 | **ABORT do run** + `run_id` novo com `origem_run` (VETO-B7). Camada 0 pode ser lida, mas cada resposta reaproveitada precisa ser reconfirmada |
| **Feedback bruto tratado como wiki** — editar a fala do usuário para "limpar" | Modificação sob `06-Fontes-Raw/Conversas/` | Zona imutável: só criação. Com git, o hook `pre-commit` rejeita; sem git, é **convenção** e o AGENTS.md tem que dizer que ninguém verifica (P-05) |
