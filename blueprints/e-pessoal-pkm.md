# Blueprint E — Pessoal / PKM

**Letra:** `E` · **Rótulo:** Pessoal/PKM · **`minimo_do_ramo`: 3**

> **Ponto de chegada da entrevista (F1) — não é ponto de partida.**
> Também é o **default seguro** do roteador: `SE indefinido após P0.1 + desempate ENTÃO ramo_E + modo: minimo`.

> ⚠️ **Ramo com a maior taxa de vault morto. A obrigação do agente aqui é cortar agressivamente.**

---

## 1. Para quem é

Pessoa montando um vault para si mesma, sem terceiro cobrando nada. Sem cliente, sem banca, sem audiência. Por isso não há prestação de contas, e sem prestação de contas o único combustível é hábito que **já existe**.

Este é o arquétipo onde o viés da completude ("quero todas as pastas pra caso um dia precise") mais aparece e mais destrói. É também o destino de quem chegou indefinido em P0.1 — nesse caso, `modo: minimo` é obrigatório (M5).

Exemplo fictício: **Iara**, anota receita e ideia de reforma no bloco de notas do celular, estuda astronomia amadora de forma contínua.

---

## 2. Sinais na entrevista que levam aqui

| Pergunta | Sinal literal esperado na fala | O que confirma |
|---|---|---|
| P0.1 | "só pra mim", "minha vida", "minhas ideias", "meus estudos" | `arquetipo.primario: E` |
| P0.1 | Indefinido mesmo após a pergunta de desempate | `ramo_E` como default seguro + `modo: minimo` (M5) |
| P0.2 | "nunca aconteceu de perder nada importante" | **Alerta forte.** Se P0.3 também for fraca ⇒ Vault Mínimo (§6.6 do PROTOCOL) |
| P0.3 | Lista curta ou vazia | Poucas subpastas em `06-Fontes-Raw/`; talvez só `Diversos/` |
| P0.4 | "onde eu li aquilo sobre X?" | Única pergunta recorrente ⇒ um tipo, uma pasta |
| P0.5 | "nada fixo, é bem solto" | **Sem daily notes** (C-P08 bloqueia) |
| P0.6 | **0 a 4 nomes** | Vault enxuto. Corte camadas. Provável E ou vault prematuro |
| P0.7 | "primeira vez" + "só na máquina" | Modo enxuto: máx. 4 plugins, `zonas.imutavel.enforcement: convencao` |
| E1 | "quase nada, só umas notas soltas no celular" | ⇒ `modo: minimo`, **sem discussão** |
| E2 | "receita eu volto pra ler; desabafo eu nunca releio" | Separa wiki (relê) de diário/inbox (descarrega) |
| E3 | "estudo astronomia faz uns dois anos" | `05-Conhecimento/{assunto}/` vira o núcleo |
| E4 | "uso Todoist e funciona" | `tarefas_externas: true` — **não** transformar o vault em gerenciador de tarefas |

---

## 3. As perguntas do ramo

`minimo_do_ramo[E] = 3` · **Obrigatórias: E1, E2, E3** · Condicional: E4.

### E1 — sempre (o teste de sobrevivência)
> "Sem pensar no ideal: nos últimos 30 dias, o que você de fato anotou em algum lugar — bloco de notas do celular, papel, Notion, qualquer coisa? Me dá exemplos reais."

```
SE quase nada anotado ENTÃO modo: minimo (§6.6 do PROTOCOL), sem discussão
SE 1 tipo             ENTÃO vault de 3 pastas em torno desse tipo
SE 3+ tipos           ENTÃO vault padrão E (máx. 5 pastas de 1º nível)
```

### E2 — sempre
> "Dessas coisas que você anota, quais você **volta pra ler depois** e quais você anota só pra tirar da cabeça?"

O que se relê vira **wiki**; o que só descarrega vira **diário/inbox**. Descarga mental precisa de velocidade, não de taxonomia — não peça frontmatter para o que a pessoa escreve andando na rua.

### E3 — sempre
> "Você tem algum assunto que estuda de forma contínua, que se acumula ao longo do tempo?"

```
SE sim ENTÃO 05-Conhecimento/{assunto}/ é o núcleo do vault
SE não ENTÃO sem camada de conhecimento
```

### E4 — condicional
```
SE citou "tarefa", "lembrete", "to-do", "projeto pessoal" ENTÃO perguntar E4
```
> "Você já tem um lugar onde suas tarefas moram — Todoist, Google Tasks, papel? Ou está tudo espalhado?"

> **Regra dura:** se já existe gerenciador de tarefas funcionando, **não** transforme o vault em gerenciador de tarefas. Grave `tarefas_externas: true`.

---

## 4. Transversais que costumam disparar

| Transversal | Gatilho típico em E | Por quê |
|---|---|---|
| **T1** — fluxo de transcrição | Raro; só se manda áudio para si mesmo e transcreve | Quase sempre **não** dispara |
| **T2** — convenção dupla de reunião | Praticamente nunca — sem reunião recorrente, sem `12-Reunioes/` | Se disparar em E, reavalie o arquétipo |
| **T3** — sensibilidade | Diário íntimo, saúde pessoal, finanças | Se sim: `sync_nuvem_permitido: false` e `git.repositorio ∈ {privado, nenhum}` (C-P07 / VETO-16) |

---

## 5. A estrutura resultante

### 5.1 Árvore típica (E com um assunto contínuo)

```
vault/
├── 00-Sistema/                          [schema]    R-OBR-01
│   ├── Templates/                       [schema]    R-OBR-02
│   ├── types.yaml                       [schema]    R-OBR-03
│   └── AGENTS.md                        [schema]    R-OBR-05
├── 05-Conhecimento/                     [wiki]      R-PASTA-05 — E3 = sim (o núcleo)
│   └── {Assunto}/                       [wiki]      só o assunto CITADO
├── 06-Fontes-Raw/                       [imutavel]  R-OBR-04 — path FIXO
│   └── Diversos/                        [imutavel]  R-RAW-01 (material esporádico)
├── 07-Diario/                           [diario]    R-PASTA-07 — SÓ se há compromisso fixo em P0.5
├── index.md                             [wiki]      R-OBR-06
└── log.md                               [wiki]      R-OBR-07
```

Contagem de 1º nível: **4 pastas** — exatamente o alvo. Sem compromisso fixo, `07-Diario/` cai e sobram 3.

### 5.2 Árvore em `modo: minimo` (E1 = quase nada anotado)

```
vault/
├── 00-Sistema/                          [schema]    camada obrigatória
├── 06-Fontes-Raw/                       [imutavel]  camada obrigatória — path FIXO
│   └── Diversos/                        [imutavel]
├── Notas/                               [wiki]      a ÚNICA pasta de wiki (1 tipo)
├── index.md                             [wiki]
└── log.md                               [wiki]
```

`modo: minimo` = camada obrigatória + **no máximo 3 pastas de wiki** + **1 a 4 tipos**. Nada mais.

### 5.3 Tipos ativados

| `id` | Pasta | Frontmatter obrigatório além da base |
|---|---|---|
| `conceito` | `05-Conhecimento/` | `definicao_curta`, `fontes` |
| `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` |
| `daily` | `07-Diario/` | `data` — só se `07-Diario/` existir |
| `nota` (genérico, só no modo mínimo) | `Notas/` | nenhum além da base — velocidade acima de taxonomia |

Base comum: `type`, `status`, `tags`, `created`, `updated`. Em E, resista a acrescentar campo: cada campo obrigatório é um motivo a mais para não anotar.

### 5.4 Plugins típicos

| `id` | Forma da config |
|---|---|
| `templater-obsidian` | `folder_templates: [{pasta, template}]` — 1 a 2 pares, não mais |
| `calendar` | `pasta_diario`, `formato_data` — só com `07-Diario/` ativo |
| `quickadd` | `atalhos: [{nome, tipo, pasta, template}]` — 1 atalho de captura rápida |
| `bases` | `paineis: [{nome, tipo_alvo, colunas[], filtro}]` — só com ≥3 tipos com frontmatter |

### 5.5 Operações ativas

| Comando | Escreve em | Proibido em | Origem |
|---|---|---|---|
| `*ingest <fonte>` | wiki, diario, schema | imutavel | obrigatória |
| `*query <pergunta>` | wiki | imutavel | obrigatória |
| `*lint` | wiki | imutavel | obrigatória |
| `*new <tipo> <nome>` | wiki | imutavel | derivada — **só com ≥2 tipos**; no modo mínimo com 1 tipo, não entra |
| `*salva [<tipo>:] <conteúdo>` | wiki, diario | imutavel | só se houve captura passiva ativada |

---

## 6. Cadência típica

| Item | Valor típico em E |
|---|---|
| `daily_notes` | **`false`** na maioria dos casos — P0.5 costuma vir vazia |
| `weekly_notes` | `false` |
| `resumo_periodico` | `nenhum`, salvo compromisso fixo real |
| `gatilho` | Só captura sob demanda |

> Sem gatilho, daily vira 60 arquivos vazios — **C-P08 bloqueia**. Não instale por simpatia.

---

## 7. Tetos

| Métrica | Valor |
|---|---|
| Alvo de pastas de 1º nível | **4** |
| Teto que bloqueia | **5** |
| Teto de plugins | **4** |

> `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → calendar → obsidian-git → quickadd → kanban → tasks → excalidraw → spaced-repetition`. Em E o teto do arquétipo já é 4, então os dois coincidem (C-P06).

Este é o teto mais apertado do kit, e é de propósito: em E não há terceiro cobrando, e estrutura excedente não tem quem a sustente.

---

## 8. O que NÃO incluir, e por quê

| Item | Motivo | `motivo_classe` |
|---|---|---|
| Estrutura PARA / LYT / Zettelkasten completa | Método vendido pelo nome; nenhuma pasta citada pela pessoa | `pedido_sem_rotina` |
| `07-Diario/` sem compromisso fixo em P0.5 | Daily sem gatilho = 60 arquivos vazios | `nao_citado` |
| Plugin `obsidian-tasks-plugin` com E4 = "uso Todoist" | Duplicar gerenciador que já funciona | `pedido_sem_rotina` |
| `01-Empresas/`, `02-Pessoas/`, `10-Contrato-e-Metas/` | Não existe terceiro neste arquétipo | `nao_citado` |
| `09-Panoramas/` e `08-Canvas/` | Sem massa de páginas e sem pedido de visão agregada | `nao_citado` |
| Subpastas de `06-Fontes-Raw/` por tipo de arquivo | P0.3 veio curta; tudo cabe em `Diversos/` | `nao_citado` |
| Pasta "Projetos" pedida como "quero acompanhar meus projetos pessoais" sem descrever um dia de uso | Feature sem rotina | `pedido_sem_rotina` |
| Camada de conhecimento com E3 respondida como "sei lá, várias coisas" | Está na `LISTA_DESISTENCIA`; força redução de escopo | `confianca_baixa` |
| Qualquer estrutura derivada de um campo que a pessoa contradisse duas vezes | Parar de arbitrar na 2ª ocorrência | `contradicao_repetida` |

---

## 9. Riscos específicos deste perfil

| Risco | Sintoma observável | Mitigação |
|---|---|---|
| **Vault de vitrine** — a pessoa descreve o sistema que gostaria de ter, não o que faz | Respostas no futuro ("vou passar a anotar tudo") | E1 é o antídoto: só conta o que foi anotado nos últimos 30 dias. Configure para o comportamento atual |
| **Aceitar "quero tudo"** | 8+ pastas em um vault sem terceiro | Script da Armadilha 6: "monto o que você me contou que usa e deixo o resto pronto pra ligar em um comando". Teto 5 bloqueia |
| **`densidade_default > 0,30`** — muita coisa inferida por talento | Mais de 30% dos componentes com `origem.tipo: default` | M4 força `modo: minimo` automaticamente. Preferir vault pequeno e verdadeiro |
| **Instalar revisão espaçada / gerenciador de tarefas por analogia** | Plugins de I ou de gestão num vault sem revisão nem tarefa citada | Cada plugin exige gatilho (C-P05). Sem gatilho, reprova |
| **Chegar aqui por omissão do entrevistador** — pulou perguntas, arquétipo ficou indefinido, entregou mínimo como se fosse diagnóstico | `cobertura == false` no validador | **VETO-1 bloqueia**: sem cobertura não existe contrato nem apresentação. Retomar as perguntas faltantes |
| **Fadiga tratada como resposta** | Três respostas seguidas de ≤5 palavras | S3 dispara. Encerrar com o script de fadiga e entregar o mínimo, combinando revisão — é resultado, não fracasso |
