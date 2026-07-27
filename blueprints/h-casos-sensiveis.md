# Blueprint H — Profissional com casos (saúde, jurídico, terapia)

**Letra:** `H` · **Rótulo:** Profissional com casos · **`minimo_do_ramo`: 3**

> **Ponto de chegada da entrevista (F1) — não é ponto de partida.**
> Confira aqui a derivação. Nada entra sem `origem.citacao` verificável (C-P09).

> 🔒 **T3 é OBRIGATÓRIA neste ramo.** Assuma sigilo até prova em contrário.

---

## 1. Para quem é

Profissional que atende pessoas caso a caso e precisa de duas coisas em tempos diferentes: **preparo antes** do atendimento e **registro depois**. Fisioterapeuta, psicólogo, nutricionista, advogado, assistente social, fonoaudiólogo.

O que separa este arquétipo de todos os outros é que a decisão de arquitetura mais importante não é de estrutura, é de **compliance**: onde o dado pode viver. Errar isso não gera pasta vazia — gera responsabilidade profissional.

Exemplo fictício: **Dra. Noemi**, advogada previdenciarista, ~40 processos ativos, pseudonimização por `Caso-001`.

---

## 2. Sinais na entrevista que levam aqui

| Pergunta | Sinal literal esperado na fala | O que confirma |
|---|---|---|
| P0.1 | "meus casos", "meus pacientes", "prontuário", "processos judiciais" | `arquetipo.primario: H` ⇒ **T3 obrigatória** |
| P0.2 | "chegou na audiência e eu não lembrava do que tinha sido combinado na primeira consulta" | Dor de **preparo** ⇒ tipo `caso` com estado atual |
| P0.3 | "documento que o cliente manda", "exame", "peça do processo", "áudio de consulta" | Subpastas de `06-Fontes-Raw/` — **com regra de sigilo** |
| P0.4 | "em que pé está o caso X?", "o que eu já tentei com essa pessoa?" | Especifica `caso` (preparo) e `atendimento` (registro) |
| P0.5 | "atendo terça e quinta", "audiência quando marca" | Cadência de preparo pré-atendimento |
| P0.6 | Nomes que **não devem** entrar no vault como estão | Gatilho de pseudonimização, não de `02-Pessoas/` |
| P0.7 | Qualquer resposta | Independente: sync em nuvem **desligado** se T3/H1 = sim |
| H1 | "sim, tem nome e CPF", "tem regra do conselho", "LGPD" | Bloqueia repositório público (C-P07 / VETO-16) |
| H2 | "antes eu preciso do histórico; depois eu registro a conduta" | **Dois tipos distintos:** `caso` e `atendimento` |
| H3 | "eu reconsulto protocolo / jurisprudência" | `05-Conhecimento/` separado de `Casos/` |

---

## 3. As perguntas do ramo

`minimo_do_ramo[H] = 3` · **Obrigatórias: H1, H2, H3** · **T3 obrigatória** (transversal).

### H1 — sempre (compliance primeiro)
> "Antes de qualquer coisa: esse material tem dado identificável de pessoa — nome, documento, informação de saúde? Existe alguma regra profissional sobre onde isso pode ser guardado (conselho, LGPD, sigilo)?"

```
SE sim ENTÃO
  sync em nuvem DESLIGADO · repositório privado ou nenhum
  seção "Regras de sigilo" no TOPO do AGENTS.md
  convenção de pseudonimização (Caso-001) sugerida
  NUNCA propor repositório público          # C-P07 / VETO-16 bloqueia F3 e F5
```

Esta é a primeira pergunta do ramo por desenho: a resposta muda o que pode ser proposto em tudo que vem depois.

### H2 — sempre
> "O que você precisa ter à mão **antes** de um atendimento, e o que precisa registrar **depois**?"

Dois tipos distintos: `caso` (preparo, estado vigente) e `atendimento` (registro, evento datado). **Não force um só** — juntar os dois produz uma página que cresce sem fim e não serve nem para preparar nem para registrar.

### H3 — sempre
> "Fora os casos, você acumula conhecimento técnico — protocolo, jurisprudência, artigo, técnica? Você reconsulta isso?"

```
SE sim ENTÃO 05-Conhecimento/ separado de Casos/
             o LLM só cruza as duas camadas sob pedido explícito
SE não ENTÃO sem camada de conhecimento
```

### T3 — obrigatória neste ramo
> "Tem algum tipo de informação aí que não pode sair da sua máquina ou que tem regra de sigilo (dado de paciente, dado de cliente, contrato)?"

```
SE sim ENTÃO
  sensibilidade.dado_sensivel = true
  sensibilidade.sync_nuvem_permitido = false
  git.repositorio ∈ {privado, nenhum}      # C-P07 / VETO-16 — BLOQUEANTE
  seção "Regras de sigilo" no topo do AGENTS.md
```

---

## 4. Transversais que costumam disparar

| Transversal | Situação em H | Por quê |
|---|---|---|
| **T3** — sensibilidade | **Obrigatória, sempre** | Regra do roteador: `SE arquetipo_primario = H ENTÃO T3 é OBRIGATÓRIA` |
| **T1** — fluxo de transcrição | Se grava consulta/audiência | Áudio de atendimento é o material mais sensível do vault: nunca sai da máquina |
| **T2** — convenção dupla de reunião | Raro; supervisão clínica ou reunião de escritório | Se disparar, a página de reunião **não** pode conter identificação de caso |

---

## 5. A estrutura resultante

### 5.1 Árvore típica

```
vault/
├── 00-Sistema/                          [schema]    R-OBR-01
│   ├── Templates/                       [schema]    R-OBR-02
│   ├── types.yaml                       [schema]    R-OBR-03
│   └── AGENTS.md                        [schema]    R-OBR-05 — "Regras de sigilo" NO TOPO
├── Casos/                               [wiki]      R-PASTA-13 — isolada, pseudonimizada
│   └── Caso-001/                        [wiki]      atendimentos do caso
├── 05-Conhecimento/                     [wiki]      R-PASTA-05 — H3 = sim; SEPARADA de Casos/
├── 06-Fontes-Raw/                       [imutavel]  R-OBR-04 — path FIXO
│   ├── Docs-Cliente/                    [imutavel]  R-RAW-01 (documento/exame/peça)
│   ├── Transcricoes/                    [imutavel]  T1 — só se grava
│   └── Diversos/                        [imutavel]
├── 07-Diario/                           [diario]    R-OBR-08 — NÚCLEO, sempre
│   └── Resumos/                         [diario]    R-PASTA-07 — derivado da cadência
├── index.md                             [wiki]      R-OBR-06 — sem dado identificável
└── log.md                               [wiki]      R-OBR-07 — sem dado identificável
```

Contagem de 1º nível: 5 pastas. Alvo 6, teto **7** — o teto mais baixo depois de E e I, porque cada pasta a mais é uma superfície a mais onde dado sensível pode parar no lugar errado.

### 5.2 Tipos ativados

| `id` | Pasta | Frontmatter obrigatório além da base |
|---|---|---|
| `caso` | `Casos/` | `identificador_pseudonimizado`, `inicio`, `status_clinico_ou_processual` |
| `atendimento` | `Casos/{caso}/` | `caso_pai`, `data`, `conduta` |
| `conceito` | `05-Conhecimento/` | `definicao_curta`, `fontes` |
| `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` |
| `daily` | `07-Diario/` | `data` |
| `resumo-semana` | `07-Diario/Resumos/` | `semana`, `periodo` |

> **`identificador_pseudonimizado` é obrigatório e não aceita nome real.** O mapa pseudônimo → pessoa, se existir, vive **fora do vault**, no controle do profissional. O vault não é o lugar da chave.

### 5.3 Plugins típicos

| `id` | Forma da config |
|---|---|
| `templater-obsidian` | `folder_templates: [{pasta, template}]` — `caso` e `atendimento` |
| `bases` (ou `dataview`) | `paineis: [{nome, tipo_alvo, colunas[], filtro}]` — ex.: "Casos ativos", `filtro: "status != encerrado"`, **sem coluna identificável** |
| `calendar` | `pasta_diario`, `formato_data` |
| `obsidian-git` | `auto_commit_min`, `push_automatico: false` — **só com repositório privado**; `nenhum` é opção legítima aqui |

Com `dado_sensivel: true`, `push_automatico` é sempre `false` e o push é manual e consciente.

### 5.4 Operações ativas

| Comando | Escreve em | Proibido em | Origem |
|---|---|---|---|
| `*ingest <fonte>` | wiki, diario, schema | imutavel | obrigatória |
| `*query <pergunta>` | wiki | imutavel | obrigatória |
| `*lint` | wiki | imutavel | obrigatória |
| `*new <tipo> <nome>` | wiki, diario | imutavel | derivada de `tipos` |
| `*resumo-semana` | diario | imutavel | derivada da cadência |
| *regra de sigilo* | — | — | **H1 = sim.** Seção obrigatória no topo do AGENTS.md |

A *regra de sigilo* não é uma operação executável: é uma restrição que se aplica a todas as outras. O agente não cruza `Casos/` com `05-Conhecimento/` numa mesma resposta sem pedido explícito.

---

## 6. Cadência típica

| Item | Valor típico em H |
|---|---|
| `daily_notes` | **`true` — sempre** (`R-OBR-08`). Com dias fixos de atendimento o ritmo é diário; fora deles, por sessão |
| `weekly_notes` | `false` |
| `resumo_periodico` | `semanal`, na **véspera** do primeiro dia de atendimento da semana |
| `gatilho` | Preparo pré-atendimento: o resumo lista os casos do dia seguinte com o estado vigente |

O resumo é a peça que mais gera valor aqui — é literalmente o preparo da H2, gerado sozinho. E é também a peça mais sensível: nunca deve conter nome real.


> **O diário é núcleo, não opção.** `07-Diario/` + o tipo `daily` entram em **todo** vault gerado pelo kit (`R-OBR-08`), do mais completo ao mínimo. Nenhuma pergunta da entrevista decide se ele existe — P0.5 e o ramo decidem **o ritmo** e **o conteúdo** do registro. Motivo: o vault não serve só para não perder dado; serve para organizar o projeto, pesquisar e **saber o que falta**. O diário é o instrumento dessa terceira função.
>
> **O que o registro guarda em H:** o atendimento do dia **referenciado por código, nunca por nome**, a conduta decidida e a pendência do caso com data de retomada. ⚠️ O diário herda a regra de sensibilidade do arquétipo: nada identificável entra — nem em pendência, nem no inbox rápido.
>
> **Se P0.5 vier sem compromisso fixo:** o diário **continua existindo**. O que cai é o resumo periódico automático (`07-Diario/Resumos/`, `R-PASTA-07`, derivado de `cadencia.resumo_periodico`) e o registro passa a ser **por sessão de trabalho** em vez de por dia de calendário. A pendência com data (`- [ ] ... 📅 YYYY-MM-DD`) é obrigatória nos dois ritmos.

---

## 7. Tetos

| Métrica | Valor |
|---|---|
| Alvo de pastas de 1º nível | **6** |
| Teto que bloqueia | **7** |
| Teto de plugins | **5** |

> `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban → spaced-repetition`. Prevalece sobre o teto do arquétipo (C-P06).

---

## 8. O que NÃO incluir, e por quê

| Item | Motivo | `motivo_classe` |
|---|---|---|
| Repositório público, com qualquer justificativa | H1/T3 = sim ⇒ bloqueio duro | (não é exclusão: é **VETO-16 / C-P07**, bloqueia F3 e F5) |
| `02-Pessoas/` com nome real de paciente/cliente | Identificação fora do esquema de pseudonimização | `nao_citado` |
| Sync em nuvem de terceiro | `sensibilidade.sync_nuvem_permitido: false` | `nao_citado` |
| Um tipo único juntando preparo e registro | H2 determina dois tipos; juntar destrói os dois usos | `nao_citado` |
| `09-Panoramas/` com colunas identificáveis | Painel que exibe nome é vazamento por design | `nao_citado` |
| `12-Reunioes/` sem reunião recorrente citada | Sem gatilho em P0.5 | `nao_citado` |
| Integração com sistema de prontuário/processo pedida sem descrever a rotina | Feature sem uso semanal descrito, e superfície de risco | `pedido_sem_rotina` |
| `05-Conhecimento/` quando H3 = "raramente reconsulto" | Sem lastro de reconsulta real | `confianca_baixa` |
| Estrutura por área de atuação depois de a pessoa mudar duas vezes a resposta de H2 | Segunda contradição no mesmo campo | `contradicao_repetida` |

---

## 9. Riscos específicos deste perfil

| Risco | Sintoma observável | Mitigação |
|---|---|---|
| **Dado identificável em destino indevido** — nome real no `index.md`, no `log.md` ou no nome do arquivo | Qualquer ocorrência de nome, documento ou dado de saúde fora do esquema | **C-P07 / VETO-16 é bloqueante.** Pseudonimização (`Caso-001`) desde a primeira página; o mapa vive fora do vault |
| **Nome real no nome do arquivo** — o campo do frontmatter é pseudonimizado, mas o arquivo se chama pelo nome da pessoa | `Casos/Maria-da-Silva.md` | O identificador pseudonimizado **é** o nome do arquivo. Regra escrita no AGENTS.md e verificada no `*lint` |
| **Cruzar caso com conhecimento sem pedido** — o agente responde misturando protocolo e dado de paciente | Resposta de `*query` cita conduta e caso na mesma síntese | H3: camadas separadas; cruzamento só sob pedido explícito, declarado no topo do AGENTS.md |
| **Imutabilidade anunciada sem executor** — dizer "camada imutável" sem git e sem hook | AGENTS.md promete o que ninguém verifica | Sem git: `zonas.imutavel.enforcement: convencao`, e o AGENTS.md **tem que dizer** que é convenção não verificada (P-05). Anunciar sem executor é VETO-10 na origem |
| **Backup fora de controle** — a pessoa liga um sync de nuvem depois, por conta própria | Pasta do vault dentro de diretório sincronizado | Confirmar `vault_path` ainda na P0.7 e alertar por escrito: destino fora de pasta sincronizada |
| **Registro que vira prontuário paralelo** — o vault duplica o sistema oficial e diverge | Duas versões da conduta, sem saber qual vale | O vault guarda preparo e raciocínio; o registro oficial continua no sistema regulado. Regra explícita no AGENTS.md |
