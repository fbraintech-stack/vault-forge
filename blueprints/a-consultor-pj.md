# Blueprint A — Consultor / PJ para UM cliente

**Letra:** `A` · **Rótulo:** Consultor/PJ — um cliente · **`minimo_do_ramo`: 4**

> **Ponto de chegada da entrevista (F1) — não é ponto de partida.**
> Este documento serve para **conferir** uma derivação já feita a partir de `01-entrevista.yaml`. Nada aqui entra no `02-contrato.yaml` sem `origem.citacao` verificável (C-P09).

---

## 1. Para quem é

Profissional PJ que presta serviço continuado para **um único contratante** — normalmente com dia fixo de dedicação, uma pessoa que manda demanda e um contrato que mistura fixo com variável. O vault existe porque há um **terceiro** que cobra prestação de contas: o que foi combinado, em que pé está, quanto rendeu.

Diferença crítica para o arquétipo F: aqui o cliente é **um**, com várias frentes internas. Em F são vários clientes com a mesma frente repetida.

Exemplo fictício usado neste blueprint: consultor de automação atendendo o **Grupo Farol** (unidades *Instituto Farol*, *Farol Centro Clínico*), head **Bianca**, colega **Rafael**, produto digital **PlanejaPro**.

---

## 2. Sinais na entrevista que levam aqui

| Pergunta | Sinal literal esperado na fala | O que confirma |
|---|---|---|
| P0.1 | "meu cliente", "contrato", "presto serviço", "PJ", "consultoria" — **um** cliente | `arquetipo.primario: A` |
| P0.1 | "faço um dia por semana pra eles", "sou externo" | Existência de terceiro ⇒ rastreabilidade obrigatória |
| P0.2 | "a Bianca pediu X e eu levei 40 minutos pra achar o que a gente decidiu" | Dor de **recuperação de decisão** ⇒ `05-Conhecimento/` e/ou `12-Reunioes/` |
| P0.3 | "call gravada toda semana", "ela manda documento e planilha no Drive" | Subpastas de `06-Fontes-Raw/` + gatilho de T1 |
| P0.4 | "o que a gente combinou sobre isso?", "em que pé está o lançamento?" | Especificação de tipos: `reuniao`, `lancamento` |
| P0.5 | "meu dia pra eles é segunda", "call de status toda segunda de manhã" | Cadência semanal ancorada ⇒ `07-Diario/` + resumo na véspera |
| P0.6 | 5–15 nomes, com **≥2 organizações** e **≥3 pessoas com papel** | `01-Empresas/` (R-PASTA-01) e `02-Pessoas/` (R-PASTA-02) |
| P0.7 | "primeira vez com Obsidian" + "quero repositório" | Modo completo assistido: `nivel_tecnico: iniciante`, teto de 4 plugins |
| A1 | "tem 5% do que faturar dos produtos que eu ajudar a montar" | Parte variável ⇒ `10-Contrato-e-Metas/` + tipo `meta` + painel |
| A2 | "a Bianca manda demanda que é praticamente ordem; o Rafael sugere" | ≥2 fontes de demanda com pesos ⇒ `11-Inbox-Demandas/` + `*triar` |
| A4 | "automação interna" e "lançamento de produto digital" | Blocos OPERACOES e MARKETING |
| A5 | "fica no WhatsApp, quando fica" | Captura passiva + Inbox rápido no daily |

---

## 3. As perguntas do ramo

`minimo_do_ramo[A] = 4` · **Obrigatórias: A1, A2, A4, A5** · Condicionais: A3, A4b.

### A1 — sempre
> "Seu combinado com esse cliente é o quê: horas por semana, entregas fechadas, ou retainer aberto? E tem alguma parte variável — comissão, participação, bônus por resultado?"

```
SE existe parte variável ENTÃO 10-Contrato-e-Metas/ + tipo `meta` + painel de faturamento
SE só horas fixas        ENTÃO 10-Contrato-e-Metas/ simplificado (acordos), sem painel
```

### A2 — sempre
> "Quem te passa demanda? Me diz os nomes e, pra cada um, se o que vem dele é ordem, pedido negociável ou sugestão."

```
SE ≥2 fontes de demanda com pesos diferentes ENTÃO 11-Inbox-Demandas/ + tipo `demanda` + operação *triar
SE 1 fonte única                             ENTÃO inbox simples (lista), sem board
```

### A3 — condicional
```
SE P0.6 listou ≥2 empresas/marcas do mesmo cliente ENTÃO perguntar A3
```
> "Você citou {X} e {Y}. Elas têm processos e times separados, ou é tudo a mesma operação com nomes diferentes?"

```
SE separados   ENTÃO 01-Empresas/ com uma página por unidade + tag #empresa/{slug}
SE mesma coisa ENTÃO uma página só; não fragmentar
```

### A4 — sempre (define as frentes)
> "Se você tivesse que dividir tudo que faz pra esse cliente em 2 ou 3 blocos grandes, quais seriam? Ex.: 'automação interna' e 'lançamento de produto'."

```
SE frente contém {processo, automação, gargalo, integração, agente, fluxo}
  ENTÃO bloco OPERACOES
SE frente contém {lançamento, funil, copy, anúncio, e-mail, página, conversão}
  ENTÃO bloco MARKETING
SE frente não bate com bloco conhecido
  ENTÃO perguntar A4b
```

> **Regra de subpasta (endurecida):** dentro de um bloco, **só nasce a subpasta que tiver citação literal própria**. Instanciar o bloco inteiro por reflexo é a Armadilha 2 e reprova em C-P04.

### A4b — Camada 2 (frente desconhecida ou detalhamento)
> "Nessa frente de {nome}, que tipo de coisa você produz? Me dá 3 exemplos de arquivo ou entrega que sai daí."

Cada entrega recorrente vira **um tipo** em `tipos[]`, com pasta e template próprios.

### A5 — se P0.2 citou perda de decisão
> "Quando você e {pessoa} decidem alguma coisa, hoje isso fica registrado onde?"

```
SE "em lugar nenhum" OU "no WhatsApp" ENTÃO ativar *capture passiva + Inbox rápido no daily
```

---

## 4. Transversais que costumam disparar

| Transversal | Gatilho típico em A | Por quê |
|---|---|---|
| **T1** — fluxo de transcrição | P0.3 quase sempre cita "call gravada" | Define se `*ingest` tem pré-etapa de transcrição (Whisper/Otter) ou se o áudio fica cru |
| **T2** — convenção dupla de reunião | P0.5 cita call de status recorrente | "Os dois" ⇒ `12-Reunioes/` (wiki) + `06-Fontes-Raw/Transcricoes/` (imutável), ligados por `transcricao_link` |
| **T3** — sensibilidade | Só se citar contrato sigiloso, dado de cliente final ou "não pode vazar" | Se sim: `git.repositorio ∈ {privado, nenhum}` (C-P07 / VETO-16, bloqueante) |

---

## 5. A estrutura resultante

### 5.1 Árvore típica

```
vault/
├── 00-Sistema/                          [schema]    R-OBR-01
│   ├── Templates/                       [schema]    R-OBR-02
│   ├── types.yaml                       [schema]    R-OBR-03
│   └── AGENTS.md                        [schema]    R-OBR-05
├── 01-Empresas/                         [wiki]      R-PASTA-01  (P0.6: ≥2 organizações)
├── 02-Pessoas/                          [wiki]      R-PASTA-02  (P0.6: ≥3 pessoas com papel)
├── 03-Operacoes/                        [wiki]      R-PASTA-03  container — bloco OPERACOES
│   ├── Processos/                       [wiki]      só com citação A4b
│   ├── Gargalos/                        [wiki]      só com citação A4b
│   └── Automacoes/                      [wiki]      só com citação A4b
├── 04-Marketing-e-Lancamentos/          [wiki]      R-PASTA-04  container — bloco MARKETING
│   ├── Produtos/                        [wiki]      só com citação A4b
│   ├── Lancamentos/                     [wiki]      só com citação A4b
│   └── Funis/                           [wiki]      só com citação A4b
├── 05-Conhecimento/                     [wiki]      R-PASTA-05  (P0.4 citou reconsulta)
├── 06-Fontes-Raw/                       [imutavel]  R-OBR-04 — path FIXO
│   ├── Transcricoes/                    [imutavel]  R-RAW-01 (call gravada semanal)
│   ├── Docs-Cliente/                    [imutavel]  R-RAW-01 (documento e planilha)
│   └── Diversos/                        [imutavel]  R-RAW-01 (material esporádico)
├── 07-Diario/                           [diario]    R-OBR-08 — NÚCLEO, sempre
│   └── Resumos/                         [diario]    R-PASTA-07 — derivado de cadencia.resumo_periodico
├── 10-Contrato-e-Metas/                 [wiki]      R-PASTA-10 (A1 com parte variável)
├── 11-Inbox-Demandas/                   [inbox]     R-PASTA-11 (A2 com ≥2 demandantes)
├── 12-Reunioes/                         [wiki]      R-PASTA-12 (T2 = "os dois")
├── index.md                             [wiki]      R-OBR-06
└── log.md                               [wiki]      R-OBR-07
```

Contagem de 1º nível: 11 pastas + `index.md` + `log.md`. Alvo 8, teto 12 — dentro, mas **no limite**: se `05-Conhecimento/` ou `12-Reunioes/` não tiverem citação própria, cortar.

### 5.2 Tipos ativados

| `id` | Pasta | Frontmatter obrigatório além da base |
|---|---|---|
| `empresa` | `01-Empresas/` | `setor`, `papel_no_trabalho` |
| `pessoa` | `02-Pessoas/` | `organizacao`, `papel`, `canal_de_contato` |
| `processo` | `03-Operacoes/Processos/` | `owner_atual`, `frequencia`, `cliente_do_processo` |
| `gargalo` | `03-Operacoes/Gargalos/` | `processo_pai`, `impacto`, `quantificado` |
| `automacao` | `03-Operacoes/Automacoes/` | `gatilho`, `ferramenta`, `processo_pai` |
| `produto` | `04-.../Produtos/` | `publico`, `preco`, `estagio` |
| `lancamento` | `04-.../Lancamentos/` | `produto`, `data_inicio`, `meta` |
| `funil` | `04-.../Funis/` | `produto`, `etapas`, `metrica_principal` |
| `conceito` | `05-Conhecimento/` | `definicao_curta`, `fontes` |
| `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` |
| `daily` | `07-Diario/` | `data` |
| `resumo-semana` | `07-Diario/Resumos/` | `semana`, `periodo` |
| `meta` | `10-Contrato-e-Metas/` | `indicador`, `baseline`, `alvo`, `janela` |
| `demanda` | `11-Inbox-Demandas/` | `solicitante`, `peso`, `decisao` |
| `reuniao` | `12-Reunioes/` | `data`, `participantes`, `transcricao_link` |

Base comum em todo tipo: `type`, `status`, `tags`, `created`, `updated`.

### 5.3 Plugins típicos

| `id` | Forma da config |
|---|---|
| `templater-obsidian` | `folder_templates: [{pasta, template}]` — um par por tipo com pasta |
| `bases` (ou `dataview`) | `paineis: [{nome, tipo_alvo, colunas[], filtro}]` — ex.: "Demandas Abertas" filtrando `decisao == pendente` |
| `calendar` | `pasta_diario: "07-Diario/"`, `formato_data: "YYYY-MM-DD"` |
| `obsidian-git` | `auto_commit_min: 15`, `push_automatico: false`, `mensagem_padrao` |

### 5.4 Operações ativas

| Comando | Escreve em | Proibido em | Origem |
|---|---|---|---|
| `*ingest <fonte>` | wiki, diario, schema | imutavel | obrigatória (R-OP-01) |
| `*query <pergunta>` | wiki | imutavel | obrigatória (R-OP-02) |
| `*lint` | wiki | imutavel | obrigatória (R-OP-03) |
| `*new <tipo> <nome>` | wiki, diario, inbox | imutavel | derivada de `tipos` (≥2 tipos) |
| *capture passiva* | diario | imutavel, wiki | A5 = "no WhatsApp" |
| `*salva [<tipo>:] <conteúdo>` | wiki, diario | imutavel | derivada de capture passiva |
| `*processa-inbox [data]` | wiki, diario | imutavel | derivada de capture passiva |
| `*triar <demanda>` | inbox | imutavel | derivada de `11-Inbox-Demandas/` |
| `*resumo-semana` | diario | imutavel | derivada de `cadencia.resumo_periodico` |

---

## 6. Cadência típica

| Item | Valor típico em A |
|---|---|
| `daily_notes` | **`true` — sempre.** Camada de núcleo (`R-OBR-08`); P0.5 (compromisso semanal) define só o ritmo |
| `weekly_notes` | `false` |
| `resumo_periodico` | `semanal` |
| `gatilho` | **véspera** do dia de trabalho (ex.: domingo à noite, para a segunda) |
| Prazo com data final | Só se A1/A4 citarem entrega datada ⇒ contagem regressiva |

> **O diário é núcleo, não opção.** `07-Diario/` + o tipo `daily` entram em **todo** vault gerado pelo kit (`R-OBR-08`), do mais completo ao mínimo. Nenhuma pergunta da entrevista decide se ele existe — P0.5 e o ramo decidem **o ritmo** e **o conteúdo** do registro. Motivo: o vault não serve só para não perder dado; serve para organizar o projeto, pesquisar e **saber o que falta**. O diário é o instrumento dessa terceira função.
>
> **O que o registro guarda em A:** por **sessão de trabalho no cliente** — o que foi entregue, a decisão tomada com o cliente (e o porquê) e a pendência que volta na próxima sessão, com o dia em que volta. É o que sustenta o relato do dia de status sem depender de memória.
>
> **Se P0.5 vier sem compromisso fixo:** o diário **continua existindo**. O que cai é o resumo periódico automático (`07-Diario/Resumos/`, `R-PASTA-07`, derivado de `cadencia.resumo_periodico`) e o registro passa a ser **por sessão de trabalho** em vez de por dia de calendário. A pendência com data (`- [ ] ... 📅 YYYY-MM-DD`) é obrigatória nos dois ritmos.

---

## 7. Tetos

| Métrica | Valor |
|---|---|
| Alvo de pastas de 1º nível | **8** |
| Teto que bloqueia | **12** |
| Teto de plugins | **8** |

> `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban → spaced-repetition`. Este limite **prevalece** sobre o teto do arquétipo (C-P06).

Não existe teto de templates: todo tipo tem pasta (C-P03) e toda pasta wiki/inbox/diario tem tipo ou seed (C-P04). Só `fonte` e `daily` podem existir sem pasta de wiki dedicada.

---

## 8. O que NÃO incluir, e por quê

| Item | Motivo | `motivo_classe` |
|---|---|---|
| `08-Canvas/` | Não citou "mapa", "diagrama", "fluxo desenhado" | `nao_citado` |
| `09-Panoramas/` | Sem massa de páginas, painel mostra vazio; criar depois | `nao_citado` |
| `03-Operacoes/Fluxos/`, `/Integracoes/`, `/Agentes-IA/` | Citou processo, gargalo e automação; essas três não apareceram | `nao_citado` |
| `06-Fontes-Raw/Artigos/` | Artigo aparece "de vez em quando" ⇒ vai para `Diversos/` | `nao_citado` |
| Plugin `quickadd` | Teto de 4 plugins para iniciante | `fora_do_teto` |
| Plugin `obsidian-kanban` | Teto de 4 plugins; o inbox começa como lista | `fora_do_teto` |
| Pasta `Projetos/` pedida sem rotina ("seria legal ter") | Feature sem dia de uso descrito | `pedido_sem_rotina` |
| Camada de horas/timesheet quando A1 oscilou entre "retainer" e "por entrega" duas vezes | Segunda contradição no mesmo campo ⇒ parar de arbitrar | `contradicao_repetida` |
| `05-Conhecimento/` quando P0.4 só trouxe "acho que às vezes releio" | Resposta com `confianca: baixa` | `confianca_baixa` |

Todos os itens de `excluidos[]` são **apresentados na confirmação** (`apresentar_na_confirmacao: true`).

---

## 9. Riscos específicos deste perfil

| Risco | Sintoma observável | Mitigação |
|---|---|---|
| **Copiar o vault de referência** — A é o arquétipo do exemplo canônico do kit, então o agente tende a instanciar `11-Inbox-Demandas/` e `12-Reunioes/` por reflexo | Pasta no contrato sem `origem.citacao`, ou citação genérica que não é substring da transcrição | C-P09 bloqueia. Reler `transcricao.jsonl[transcricao_n].resposta_literal` antes de gravar cada `citacao` |
| **Instanciar o bloco inteiro** — criar as 6 subpastas de `03-Operacoes/` porque o bloco existe | `03-Operacoes/Fluxos/` vazia após 30 dias | Só nasce subpasta com citação própria de A4b (Armadilha 2) |
| **Confundir A com F** — cliente com 3 unidades parece multi-cliente | `Clientes/{Nome}/` no contrato com um cliente só | A3 arbitra: unidades do mesmo contratante ⇒ `01-Empresas/`, não `Clientes/` |
| **Estourar o teto de 12** | 13+ pastas de 1º nível | Cortar por `confianca` ascendente; `05-Conhecimento/` e `08-Canvas/` são os primeiros candidatos |
| **Mudar o arquétipo no meio** — a pessoa revela na A2 que atende outros clientes | `arquetipo.primario` alterado após a Camada 1 ter começado | **ABORT do run** + `run_id` novo com `origem_run` (VETO-B7). Transcrição vira input de leitura, nunca resposta herdada |
| **Painel de faturamento sem parte variável** | `10-Contrato-e-Metas/` com painel e A1 respondeu "só horas fixas" | A1 determina: horas fixas ⇒ pasta simplificada de acordos, sem painel e sem tipo `meta` |
