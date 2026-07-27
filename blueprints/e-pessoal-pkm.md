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
| P0.5 | "nada fixo, é bem solto" | Diário **continua existindo** (`R-OBR-08`), mas com registro **por sessão** em vez de por dia; sem resumo periódico automático |
| P0.6 | **0 a 4 nomes** | Vault enxuto. Corte camadas. Provável E ou vault prematuro |
| P0.7 | "primeira vez" + "só na máquina" | Modo enxuto: máx. 4 plugins, `zonas.imutavel.enforcement: convencao` |
| E1 | "quase nada, só umas notas soltas no celular" | ⇒ `modo: minimo`, **sem discussão** |
| E2 | "receita eu volto pra ler; desabafo eu nunca releio" | Separa wiki (relê) de diário/inbox (descarrega) |
| E3 | "estudo astronomia faz uns dois anos" | `05-Conhecimento/{assunto}/` vira o núcleo |
| E4 | "uso Todoist e funciona" | `tarefas_externas: true` — **não** transformar o vault em gerenciador de tarefas. **Não significa tirar o plugin Tasks** (seção 8): o vault fica com a pendência ancorada na página; o Todoist fica com a tarefa de execução |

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
>
> ⚠️ **Isso limita o escopo, não remove o plugin.** O Tasks continua entrando (é ESSENCIAL) para as pendências que **só existem junto do contexto** — e não para a lista de afazeres do dia, que continua no app da pessoa. O kit **não sincroniza** os dois, por escolha.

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
├── 07-Diario/                           [diario]    R-OBR-08 — NÚCLEO, sempre (inclusive no modo mínimo)
├── index.md                             [wiki]      R-OBR-06
└── log.md                               [wiki]      R-OBR-07
```

Contagem de 1º nível: **4 pastas** — exatamente o alvo. `07-Diario/` não sai da conta em hipótese nenhuma: é núcleo. Sem compromisso fixo em P0.5, o que muda é o ritmo (registro por sessão) e a ausência de `Resumos/`, não a existência da camada. Se algo precisar cair para respeitar o teto, cai `05-Conhecimento/` — nunca o diário.

### 5.2 Árvore em `modo: minimo` (E1 = quase nada anotado)

```
vault/
├── 00-Sistema/                          [schema]    camada obrigatória
├── 06-Fontes-Raw/                       [imutavel]  camada obrigatória — path FIXO
│   └── Diversos/                        [imutavel]
├── 07-Diario/                           [diario]    R-OBR-08 — NÚCLEO, sempre (inclusive aqui)
├── Notas/                               [wiki]      a ÚNICA pasta de wiki (1 tipo)
├── index.md                             [wiki]
└── log.md                               [wiki]
```

`modo: minimo` = camada obrigatória (**inclui `07-Diario/` e o tipo `daily`**) + **no máximo 3 pastas de wiki** + **1 a 4 tipos**. Nada mais.

> No modo mínimo o diário é a peça que mais trabalha e a que menos custa: uma linha do que foi feito e a pendência com data. É o que impede que o vault mínimo vire uma pasta de notas soltas sem noção do que ficou em aberto.

### 5.3 Tipos ativados

| `id` | Pasta | Frontmatter obrigatório além da base |
|---|---|---|
| `conceito` | `05-Conhecimento/` | `definicao_curta`, `fontes` |
| `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` |
| `daily` **(núcleo)** | `07-Diario/` | `data` — sempre presente (`R-OBR-08`), inclusive no modo mínimo |
| `nota` (genérico, só no modo mínimo) | `Notas/` | nenhum além da base — velocidade acima de taxonomia |

Base comum: `type`, `status`, `tags`, `created`, `updated`. Em E, resista a acrescentar campo: cada campo obrigatório é um motivo a mais para não anotar.

### 5.4 Plugins típicos

| `id` | Forma da config |
|---|---|
| `templater-obsidian` | `folder_templates: [{pasta, template}]` — 1 a 2 pares, não mais |
| `calendar` | `pasta_diario`, `formato_data` — o plugin continua opcional (precisa de gatilho, C-P05); o que não é opcional é a pasta `07-Diario/` |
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
| `daily_notes` | **`true` — sempre.** Camada de núcleo (`R-OBR-08`). Com P0.5 vazia, o registro é **por sessão**, não por dia de calendário |
| `weekly_notes` | `false` |
| `resumo_periodico` | `nenhum`, salvo compromisso fixo real |
| `gatilho` | Só captura sob demanda |

> **O diário é núcleo, não opção.** `07-Diario/` + o tipo `daily` entram em **todo** vault gerado pelo kit (`R-OBR-08`), do mais completo ao mínimo. Nenhuma pergunta da entrevista decide se ele existe — P0.5 e o ramo decidem **o ritmo** e **o conteúdo** do registro. Motivo: o vault não serve só para não perder dado; serve para organizar o projeto, pesquisar e **saber o que falta**. O diário é o instrumento dessa terceira função.
>
> **O que o registro guarda em E:** o mínimo que ainda cumpre a função: uma linha do que foi feito e **o que ficou pendente, com data**. Sem foco do dia obrigatório, sem métricas, sem ritual. Em E o diário é curto de propósito — mas ele existe, porque é a única peça que responde *"o que eu ia fazer com isso?"*.
>
> **Se P0.5 vier sem compromisso fixo:** o diário **continua existindo**. O que cai é o resumo periódico automático (`07-Diario/Resumos/`, `R-PASTA-07`, derivado de `cadencia.resumo_periodico`) e o registro passa a ser **por sessão de trabalho** em vez de por dia de calendário. A pendência com data (`- [ ] ... 📅 YYYY-MM-DD`) é obrigatória nos dois ritmos.

---

## 7. Tetos

| Métrica | Valor |
|---|---|
| Alvo de pastas de 1º nível | **4** |
| Teto que bloqueia | **5** |
| Teto de plugins | **4** |

> `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban → spaced-repetition`. Em E o teto do arquétipo já é 4, então os dois coincidem (C-P06).

Este é o teto mais apertado do kit, e é de propósito: em E não há terceiro cobrando, e estrutura excedente não tem quem a sustente.

---

## 8. O que NÃO incluir, e por quê

> **Correção (esta revisão):** a linha *"`07-Diario/` sem compromisso fixo em P0.5 ⇒ `nao_citado`"* foi **removida** desta tabela. Ela tratava o diário como componente derivado da entrevista, e ele não é: `07-Diario/` passou a ser núcleo irredutível (`R-OBR-08`), como `06-Fontes-Raw/`, `index.md` e `log.md`. O corte que resta é o do **resumo periódico automático** (`07-Diario/Resumos/`), esse sim condicionado a compromisso fixo. Sem gatilho, o diário não vira 60 arquivos vazios — vira registro por sessão, criado só nos dias em que houve trabalho.

> **Correção (esta revisão):** a linha *"Plugin `obsidian-tasks-plugin` com E4 = 'uso Todoist' ⇒ `pedido_sem_rotina`"* foi **removida** desta tabela. Ela tratava gerenciador externo e Tasks como concorrentes, e eles não são: **são escopos diferentes.** Todoist guarda tarefa de **execução e vida** (notificação, celular, recorrência); o Tasks guarda **pendência ancorada no conhecimento** — *"falta confirmar esse dado com fulano"*, *"esta página está incompleta até chegar a fonte"* — que só faz sentido ao lado da página que a gerou. O critério: **se a pendência morre sem o contexto da página, ela pertence ao vault; se sobrevive sozinha numa lista, pertence ao app externo.** `tarefas_externas: true` continua sendo gravado e continua significando *não transformar o vault em gerenciador de tarefas* — mas isso **não** implica tirar o Tasks, que passou a ESSENCIAL (ver seção 3.5 de `docs/pt-BR/05-stack-e-plugins.md`). O que o kit **não** faz, e não pretende fazer, é **sincronizar** com o gerenciador externo: quem quer as duas coisas mantém as duas, com escopos distintos.

| Item | Motivo | `motivo_classe` |
|---|---|---|
| Estrutura PARA / LYT / Zettelkasten completa | Método vendido pelo nome; nenhuma pasta citada pela pessoa | `pedido_sem_rotina` |
| `07-Diario/Resumos/` sem compromisso fixo em P0.5 | Sem cadência ancorada não há o que agregar semanalmente (o diário em si permanece) | `nao_citado` |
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
| **Instalar revisão espaçada por analogia** | `spaced-repetition` num vault sem revisão citada | Cada plugin condicional exige gatilho (C-P05). Sem gatilho, reprova. **Não vale para `tasks`/`excalidraw`**, cujo gatilho é o próprio stack padrão |
| **Chegar aqui por omissão do entrevistador** — pulou perguntas, arquétipo ficou indefinido, entregou mínimo como se fosse diagnóstico | `cobertura == false` no validador | **VETO-1 bloqueia**: sem cobertura não existe contrato nem apresentação. Retomar as perguntas faltantes |
| **Fadiga tratada como resposta** | Três respostas seguidas de ≤5 palavras | S3 dispara. Encerrar com o script de fadiga e entregar o mínimo, combinando revisão — é resultado, não fracasso |
