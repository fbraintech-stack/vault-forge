# Blueprint I — Preparação para prova

**Letra:** `I` · **Rótulo:** Preparação para prova · **`minimo_do_ramo`: 3**

> **Ponto de chegada da entrevista (F1) — não é ponto de partida.**
> Serve para conferir a derivação e achar o que faltou perguntar. Sem `origem.citacao` verificável, nada entra (C-P09).

---

## 1. Para quem é

Quem estuda para uma prova com **data e escopo definidos**: concurso, residência, exame de ordem, certificação técnica, vestibular. O terceiro é a **banca**, e o prazo é o organizador natural de tudo.

Este arquétipo tem uma particularidade que nenhum outro tem: **a estrutura de pastas já existe fora do vault**. Se há edital, ele é o índice. Inventar outra taxonomia é trabalho puro contra o estudante.

Exemplo fictício: **Wesley**, concurso de analista em tribunal regional, prova em 8 meses, edital publicado, resolve 60 questões por semana.

---

## 2. Sinais na entrevista que levam aqui

| Pergunta | Sinal literal esperado na fala | O que confirma |
|---|---|---|
| P0.1 | "concurso", "prova", "residência", "OAB", "certificação" | `arquetipo.primario: I` |
| P0.2 | "errei de novo a mesma questão de licitação e não lembrava por quê" | Dor de **erro repetido** ⇒ tipo `erro` é a pasta de maior valor |
| P0.3 | "PDF de aula", "caderno de questões", "resumo do professor" | `06-Fontes-Raw/Aprendizado/` + `Diversos/` |
| P0.4 | "o que eu já errei sobre esse tema?", "o que essa banca costuma cobrar?" | Especifica `erro` e `resumo` |
| P0.5 | "estudo antes do trabalho, todo dia", "simulado no sábado" | Cadência diária ⇒ daily notes obrigatórias |
| P0.6 | Nomes de matérias, bancas, professores, leis | Volume = número de matérias do edital |
| P0.7 | "primeira vez" + "só na máquina" | Modo enxuto: máx. 4 plugins, `enforcement: convencao` |
| I1 | "prova em 8 meses e eu tenho o edital" | **O edital É a estrutura de pastas** — não invente outra |
| I2 | "faço questão todo dia; quando erro, releio a aula" | Faz questões ⇒ tipo `erro` prioritário |
| I3 | "reviso o que errei toda sexta" | Revisão real ⇒ `spaced-repetition` liberado |

---

## 3. As perguntas do ramo

`minimo_do_ramo[I] = 3` · **Obrigatórias: I1, I2, I3.**

### I1 — sempre
> "Qual é a prova e qual a data? E você já tem o edital ou a lista de conteúdos?"

```
SE tem edital ENTÃO o edital É a estrutura de pastas — não invente outra
SE não tem    ENTÃO estrutura por matéria conforme a pessoa listar
```

A data também determina a cadência: prazo com data final ⇒ **contagem regressiva + marcos** (§7.7 do PROTOCOL).

### I2 — sempre
> "Como você estuda hoje: videoaula, PDF, questões, resumo? E o que você faz com o erro numa questão?"

```
SE faz questões ENTÃO tipo `erro` (caderno de erro) é a pasta de maior valor — priorize
SE só lê        ENTÃO Resumos/ + revisão espaçada
```

O caderno de erro é o maior ativo deste arquétipo: é o único material 100% personalizado que o estudante produz.

### I3 — sempre
> "Você revisa o que já estudou, ou só avança? Se revisa, com que frequência?"

```
SE revisa    ENTÃO plugin spaced-repetition com decks[] (um por matéria ativa)
SE não revisa ENTÃO NÃO instalar revisão espaçada — vira dívida
```

> **Não instale revisão espaçada para quem não revisa.** Deck vazio com contador de atraso é o formato mais eficiente de fazer alguém abandonar um vault.

---

## 4. Transversais que costumam disparar

| Transversal | Gatilho típico em I | Por quê |
|---|---|---|
| **T1** — fluxo de transcrição | Se assiste videoaula e gera transcrição/legenda | Se não gera, a aula não entra como texto: entra como referência com anotação |
| **T2** — convenção dupla de reunião | Praticamente nunca; talvez mentoria recorrente | Sem reunião recorrente, **não** criar `12-Reunioes/` |
| **T3** — sensibilidade | Praticamente nunca | Material de estudo é público ou licenciado, não sigiloso |

---

## 5. A estrutura resultante

### 5.1 Árvore típica (I1 = tem edital, I2 = faz questões)

```
vault/
├── 00-Sistema/                          [schema]    R-OBR-01
│   ├── Templates/                       [schema]    R-OBR-02
│   ├── types.yaml                       [schema]    R-OBR-03
│   └── AGENTS.md                        [schema]    R-OBR-05
├── Materias/                            [wiki]      R-PASTA-14 — ESPELHA O EDITAL
│   ├── 01-Direito-Administrativo/       [wiki]      item do edital, literal
│   ├── 02-Direito-Constitucional/       [wiki]      item do edital, literal
│   └── 03-Portugues/                    [wiki]      item do edital, literal
├── Erros/                               [wiki]      I2 = faz questões — a pasta de maior valor
├── 06-Fontes-Raw/                       [imutavel]  R-OBR-04 — path FIXO
│   ├── Aprendizado/                     [imutavel]  R-RAW-01 (aula, PDF, apostila)
│   └── Diversos/                        [imutavel]
├── 07-Diario/                           [diario]    R-OBR-08 — NÚCLEO, sempre (aqui o ritmo é diário)
├── index.md                             [wiki]      R-OBR-06 — o painel de cobertura do edital
└── log.md                               [wiki]      R-OBR-07
```

Contagem de 1º nível: **4 pastas**. Alvo 5, teto 6. `Resumos/` entra como 5ª quando I2 = "só lê".

> As subpastas de `Materias/` são **cópia literal do edital**, na ordem e com os nomes do edital. Não renomeie para ficar "mais bonito": o estudante procura pelo nome que a banca usou.

### 5.2 Tipos ativados

| `id` | Pasta | Frontmatter obrigatório além da base |
|---|---|---|
| `erro` | `Erros/` | `questao`, `minha_resposta`, `resposta_correta`, `conceito_raiz` |
| `conceito` | `Materias/**` (ou `05-Conhecimento/`) | `definicao_curta`, `fontes` |
| `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` |
| `daily` | `07-Diario/` | `data` |
| `resumo-semana` | `07-Diario/Resumos/` | `semana`, `periodo` — só com cadência semanal ativa |

O campo `conceito_raiz` do tipo `erro` é o que transforma caderno de erro em diagnóstico: é ele que permite ao `*query` responder "quais conceitos eu mais erro".

### 5.3 Plugins típicos

| `id` | Forma da config |
|---|---|
| `templater-obsidian` | `folder_templates: [{pasta, template}]` — `erro` e `conceito` |
| `spaced-repetition` | `decks[]` — um deck por matéria ativa. **Só com I3 = revisa** |
| `calendar` | `pasta_diario`, `formato_data` |
| `bases` (ou `dataview`) | `paineis: [{nome, tipo_alvo, colunas[], filtro}]` — ex.: "Erros por conceito raiz", `tipo_alvo: [erro]`, `colunas: [conceito_raiz, created]` |

Com teto de 4 plugins, esses quatro são exatamente a configuração-alvo. Não sobra vaga: kanban, `tasks` e `excalidraw` ficam de fora.

> ⚠️ **Atenção ao motivo do corte.** `tasks` e `excalidraw` são **ESSENCIAIS** no stack de referência (seção 3.5 de `docs/pt-BR/05-stack-e-plugins.md`). Aqui eles caem **por teto**, não por serem dispensáveis — registre em `excluidos[]` com `motivo_classe: fora_do_teto`. Em I o corte se sustenta porque o cronograma de estudo já vive fora do vault e a matéria é texto, não diagrama. **Se o estudante for `intermediario` ou `avancado`, o teto sobe e os dois entram.**

### 5.4 Operações ativas

| Comando | Escreve em | Proibido em | Origem |
|---|---|---|---|
| `*ingest <fonte>` | wiki, diario, schema | imutavel | obrigatória |
| `*query <pergunta>` | wiki | imutavel | obrigatória |
| `*lint` | wiki | imutavel | obrigatória |
| `*new <tipo> <nome>` | wiki, diario | imutavel | derivada de `tipos` |
| `*resumo-semana` | diario | imutavel | derivada da cadência (revisão semanal) |
| *capture passiva* + `*salva` | diario, wiki | imutavel | se registra erro no meio da resolução, sem parar |

---

## 6. Cadência típica

| Item | Valor típico em I |
|---|---|
| `daily_notes` | **`true` — sempre** (`R-OBR-08`). Em I o ritmo é diário por natureza: a daily registra o que foi visto e os erros do dia |
| `weekly_notes` | `false` |
| `resumo_periodico` | `semanal`, na véspera do dia de revisão ou do simulado |
| Prazo com data (I1) | **Contagem regressiva + marcos** a partir da data da prova — obrigatório |

A contagem regressiva não é enfeite: é o que reorganiza a prioridade das matérias conforme a prova se aproxima, e é o único arquétipo em que a estrutura tem data de validade conhecida.


> **O diário é núcleo, não opção.** `07-Diario/` + o tipo `daily` entram em **todo** vault gerado pelo kit (`R-OBR-08`), do mais completo ao mínimo. Nenhuma pergunta da entrevista decide se ele existe — P0.5 e o ramo decidem **o ritmo** e **o conteúdo** do registro. Motivo: o vault não serve só para não perder dado; serve para organizar o projeto, pesquisar e **saber o que falta**. O diário é o instrumento dessa terceira função.
>
> **O que o registro guarda em I:** **o que estudou, o que errou e o que precisa revisar** — o erro do dia é o insumo mais valioso deste arquétipo. A pendência vira o agendamento da revisão (`- [ ] revisar {tópico} 📅 YYYY-MM-DD`), que é o que conecta o diário à revisão espaçada.
>
> **Se P0.5 vier sem compromisso fixo:** o diário **continua existindo**. O que cai é o resumo periódico automático (`07-Diario/Resumos/`, `R-PASTA-07`, derivado de `cadencia.resumo_periodico`) e o registro passa a ser **por sessão de trabalho** em vez de por dia de calendário. A pendência com data (`- [ ] ... 📅 YYYY-MM-DD`) é obrigatória nos dois ritmos.

---

## 7. Tetos

| Métrica | Valor |
|---|---|
| Alvo de pastas de 1º nível | **5** |
| Teto que bloqueia | **6** |
| Teto de plugins | **4** |

> `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban → spaced-repetition`. Em I o teto do arquétipo já é 4, então coincidem (C-P06).
>
> ⚠️ Atenção ao corte: `spaced-repetition` é o **último** da ordem. Se I3 = revisa e o estudante é iniciante, é preciso cortar outro plugin para mantê-lo — normalmente `bases`. Registre o corte em `excluidos[]` com `motivo_classe: fora_do_teto`.

As subpastas de `Materias/` **não contam** para o teto de 1º nível: `Materias/` é container único.

---

## 8. O que NÃO incluir, e por quê

| Item | Motivo | `motivo_classe` |
|---|---|---|
| Taxonomia própria quando existe edital | O edital já é a estrutura; inventar outra obriga a traduzir toda busca | `nao_citado` |
| `spaced-repetition` com I3 = "só avanço" | Deck que ninguém revisa vira dívida com contador de atraso | `nao_citado` |
| `Erros/` com I2 = "só leio, não faço questão" | Caderno de erro sem questão resolvida nasce vazio | `nao_citado` |
| Matéria do edital que a pessoa disse que já domina e não vai estudar | Pasta sem uso previsto nos próximos 30 dias | `nao_citado` |
| Cronograma detalhado de 8 meses gerado pelo agente | Planejamento inventado sem lastro; Armadilha 9 | `pedido_sem_rotina` |
| Cronograma de estudo replicado dentro do vault | O cronograma já vive fora e não se beneficia de estar aqui. **Não confundir com o plugin `obsidian-tasks-plugin`**, que é ESSENCIAL e trata de outra coisa: *"revisar este conceito quando chegar o gabarito"*. Em I ele pode cair, mas só **por teto** (`fora_do_teto`), nunca por já existir cronograma externo | `pedido_sem_rotina` |
| `12-Reunioes/`, `11-Inbox-Demandas/`, `10-Contrato-e-Metas/` | Não há terceiro demandante nem contrato | `nao_citado` |
| `bases` quando iniciante e I3 = revisa | Corte para manter `spaced-repetition` dentro das 4 vagas | `fora_do_teto` |
| Estrutura por banca depois de a pessoa mudar duas vezes a resposta de I1 | Segunda contradição no mesmo campo | `contradicao_repetida` |
| `Resumos/` derivado de "acho que eu resumo às vezes" | Sem lastro de comportamento real | `confianca_baixa` |

---

## 9. Riscos específicos deste perfil

| Risco | Sintoma observável | Mitigação |
|---|---|---|
| **Vault que consome o tempo de estudo** — organizar vira procrastinação legítima | O estudante passa mais tempo formatando nota do que resolvendo questão | Teto de 5 pastas e 4 plugins. Captura de erro tem que caber em 20 segundos, ou não acontece durante a resolução |
| **Edital traduzido** — renomear matérias para nomes "melhores" | O estudante busca "Controle de Constitucionalidade" e não acha porque virou "Constitucional II" | Nomes **literais** do edital, na ordem do edital (R-PASTA-14) |
| **Revisão espaçada instalada por padrão** | Deck com 300 cards atrasados na terceira semana; o estudante fecha o vault | I3 arbitra. Sem revisão declarada, o plugin não entra |
| **Caderno de erro sem conceito raiz** — registra a questão, não o motivo do erro | Páginas `erro` com `conceito_raiz` vazio; nenhum padrão emerge | Campo `frontmatter_obrigatorio` (R-TIPO-24). `*lint` acusa; sem ele o caderno é só um arquivo de questões |
| **Estrutura sem data de validade** — o vault continua igual na semana da prova | Prioridade das matérias idêntica a 8 meses atrás | Contagem regressiva + marcos (I1). Reprioritização entra no `*resumo-semana` |
| **Vault abandonado após a prova sem decisão** | Estrutura morta ocupando espaço mental | Combinar na entrega: depois da prova, o vault vira acervo (arquivar) ou base do próximo ciclo — decisão por **run de evolução** (§12 do PROTOCOL), não por edição improvisada |
