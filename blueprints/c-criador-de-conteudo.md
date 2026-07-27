# Blueprint C — Criador de conteúdo

**Letra:** `C` · **Rótulo:** Criador de conteúdo · **`minimo_do_ramo`: 3**

> **Ponto de chegada da entrevista (F1) — não é ponto de partida.**
> Serve para conferir a derivação. Nenhuma pasta entra por estar aqui: precisa de `origem.citacao` verificável (C-P09), ou ser `derivado`, ou ser da camada obrigatória.

---

## 1. Para quem é

Quem publica com regularidade em um ou mais canais e vive do fluxo **ideia → produção → publicado**. O terceiro é a **audiência**, e o gargalo quase nunca é escrever: é lembrar da ideia, achar a referência e saber o que já foi publicado.

O ativo de maior ROI deste arquétipo é o **swipe file** — referências alheias com a anotação de *por que funcionou*. É o que separa criador com acervo de criador que recomeça do zero toda semana.

Exemplo fictício: **Tainá**, canal `@cozinha-de-terca`, publica Instagram 3x/semana e newsletter quinzenal, vende o **Curso Panela Cheia**.

---

## 2. Sinais na entrevista que levam aqui

| Pergunta | Sinal literal esperado na fala | O que confirma |
|---|---|---|
| P0.1 | "meu canal", "meus posts", "conteúdo", "audiência", "newsletter" | `arquetipo.primario: C` |
| P0.2 | "tive uma ideia no ônibus e perdi", "não achei a referência que eu tinha guardado" | Dor de **captura** ⇒ `Ideias/` + captura rápida |
| P0.3 | "print de post que eu salvo", "áudio meu de ideia", "PDF de estudo" | `06-Fontes-Raw/Swipe/`, `Assets/`, `Diversos/` |
| P0.4 | "qual versão dessa copy performou melhor?", "eu já falei disso?" | Especifica o tipo `conteudo` com `status` e histórico |
| P0.5 | "gravo toda quarta", "newsletter sai sexta sim, sexta não" | Cadência de produção ⇒ `07-Diario/` + calendário editorial |
| P0.6 | Nomes de formatos, séries, parceiros, patrocinadores | `02-Pessoas/` só se houver ≥3 pessoas com papel |
| P0.7 | "primeira vez" + "só na máquina" | Modo enxuto: máx. 4 plugins, `zonas.imutavel.enforcement: convencao` |
| C1 | "Instagram 3x/semana, newsletter quinzenal" | ≥2 canais com frequências diferentes ⇒ `Conteudo/{Canal}/` + calendário |
| C2 | "ideia → roteiro → gravado → editado → publicado" | Os estados **literais** viram o enum de `status` do tipo `conteudo` |
| C3 | "salvo no 'salvos' do Instagram e nunca mais olho" | `06-Fontes-Raw/Swipe/` + tipo `referencia` |
| C4 | "vendo o Curso Panela Cheia pelos stories" | Liga conteúdo a produto ⇒ bloco MARKETING |

---

## 3. As perguntas do ramo

`minimo_do_ramo[C] = 3` · **Obrigatórias: C1, C2, C3** · Condicional: C4.

### C1 — sempre
> "Em quais canais você publica e com que frequência cada um? Ex.: Instagram 3x/semana, YouTube 1x/semana, newsletter quinzenal."

```
SE ≥2 canais com frequências diferentes ENTÃO Conteudo/{Canal}/ + painel de calendário editorial
SE 1 canal                              ENTÃO Conteudo/ plano
```

### C2 — sempre (a pergunta do pipeline)
> "Descreve o caminho de um post desde a ideia até publicado. Quantas etapas tem e onde ele costuma travar?"

Os estados nomeados pela pessoa viram **literalmente** o enum de `status` do tipo `conteudo` e as colunas do board. **Não invente estados.**

```
SE travamento = "ideia"            ENTÃO Ideias/ + captura rápida (o gargalo é entrada)
SE travamento = "edição/produção"  ENTÃO 06-Fontes-Raw/Swipe/ (o gargalo é matéria-prima)
```

### C3 — sempre (o swipe file)
> "Você guarda referências — posts de outras pessoas, headlines, formatos que funcionaram? Se guarda, onde?"

```
SE guarda     ENTÃO 06-Fontes-Raw/Swipe/ + tipo `referencia` com campo "por que funcionou"
SE não guarda ENTÃO propor mesmo assim, em 1 frase; é o ativo de maior ROI deste arquétipo
```

### C4 — condicional
```
SE C1 ou P0.1 citou produto, curso, mentoria, patrocínio ENTÃO perguntar C4
```
> "Você vende alguma coisa por esses canais? Se sim, o conteúdo precisa estar ligado ao que você vende, ou eles vivem separados?"

```
SE ligado    ENTÃO bloco MARKETING: 04-Marketing-e-Lancamentos/Produtos/ (+ Funis/ se citou funil)
SE separados ENTÃO não criar o bloco; conteúdo vive sozinho
```

---

## 4. Transversais que costumam disparar

| Transversal | Gatilho típico em C | Por quê |
|---|---|---|
| **T1** — fluxo de transcrição | Se grava vídeo/podcast e usa legenda automática ou Whisper | Define se `*ingest` transcreve antes; a transcrição vira matéria-prima de repurpose |
| **T2** — convenção dupla de reunião | Raro. Só com equipe/editor em call recorrente | Sem reunião recorrente, **não** criar `12-Reunioes/` |
| **T3** — sensibilidade | Raro. Contrato de publi com NDA | Se sim: repositório privado ou nenhum (C-P07 / VETO-16) |

---

## 5. A estrutura resultante

### 5.1 Árvore típica

```
vault/
├── 00-Sistema/                          [schema]    R-OBR-01
│   ├── Templates/                       [schema]    R-OBR-02
│   ├── types.yaml                       [schema]    R-OBR-03
│   └── AGENTS.md                        [schema]    R-OBR-05
├── Ideias/                              [inbox]     C2 travamento = "ideia"
├── Conteudo/                            [wiki]      C1 — container
│   ├── Instagram/                       [wiki]      um por canal CITADO em C1
│   └── Newsletter/                      [wiki]      um por canal CITADO em C1
├── 04-Marketing-e-Lancamentos/          [wiki]      R-PASTA-04 — só se C4 = "ligado"
│   └── Produtos/                        [wiki]      C4 citou produto
├── 05-Conhecimento/                     [wiki]      R-PASTA-05 — só se estuda tema contínuo
├── 06-Fontes-Raw/                       [imutavel]  R-OBR-04 — path FIXO
│   ├── Swipe/                           [imutavel]  C3 (rótulo exibido: "Referências que funcionaram")
│   ├── Assets/                          [imutavel]  print, imagem, criativo
│   ├── Transcricoes/                    [imutavel]  só se T1 = grava e transcreve
│   └── Diversos/                        [imutavel]
├── 07-Diario/                           [diario]    R-OBR-08 — NÚCLEO, sempre
├── index.md                             [wiki]      R-OBR-06
└── log.md                               [wiki]      R-OBR-07
```

Contagem de 1º nível: 7 pastas. Alvo 6, teto 8 — se `05-Conhecimento/` e `04-Marketing-e-Lancamentos/` entrarem juntos sem citação forte, cortar um.

### 5.2 Tipos ativados

| `id` | Pasta | Frontmatter obrigatório além da base |
|---|---|---|
| `conteudo` | `Conteudo/**` | `canal`, `formato`, `data_publicacao` — `status` = **etapas literais do C2** |
| `referencia` | `06-Fontes-Raw/Swipe/` | `autor`, `link`, `por_que_funcionou` |
| `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` |
| `daily` | `07-Diario/` | `data` |
| `produto` | `04-.../Produtos/` | `publico`, `preco`, `estagio` |
| `funil` | `04-.../Funis/` | `produto`, `etapas`, `metrica_principal` |
| `conceito` | `05-Conhecimento/` | `definicao_curta`, `fontes` |
| `pessoa` | `02-Pessoas/` | `organizacao`, `papel`, `canal_de_contato` |

`Ideias/` é zona `inbox`: pode viver com seed em vez de tipo próprio, desde que declarada (C-P04).

### 5.3 Plugins típicos

| `id` | Forma da config |
|---|---|
| `templater-obsidian` | `folder_templates: [{pasta, template}]` |
| `bases` (ou `dataview`) | `paineis: [{nome, tipo_alvo, colunas[], filtro}]` — calendário editorial: `tipo_alvo: [conteudo]`, `colunas: [canal, status, data_publicacao]` |
| `obsidian-kanban` | `board_path`, `colunas[]` = **estados literais do C2** — só se C2 trouxe ≥3 etapas |
| `quickadd` | `atalhos: [{nome, tipo, pasta, template}]` — máx. 5; captura de ideia é o atalho nº 1 |
| `calendar` | `pasta_diario`, `formato_data` |

### 5.4 Operações ativas

| Comando | Escreve em | Proibido em | Origem |
|---|---|---|---|
| `*ingest <fonte>` | wiki, diario, schema | imutavel | obrigatória |
| `*query <pergunta>` | wiki | imutavel | obrigatória |
| `*lint` | wiki | imutavel | obrigatória |
| `*new <tipo> <nome>` | wiki, diario, inbox | imutavel | derivada de `tipos` |
| *capture passiva* + `*salva` | diario, wiki | imutavel | se P0.2 revelou ideia perdida |
| `*processa-inbox [data]` | wiki, diario | imutavel | derivada de capture passiva |
| `*panorama` | wiki | imutavel | só com `09-Panoramas/` (≥3 tipos + pedido explícito) |

---

## 6. Cadência típica

| Item | Valor típico em C |
|---|---|
| `daily_notes` | **`true` — sempre.** Camada de núcleo (`R-OBR-08`). Quem publica "quando dá" registra **por sessão de produção**, não por dia |
| `weekly_notes` | `true` quando a âncora é a semana de pauta |
| `resumo_periodico` | `semanal`, na **véspera** do dia de gravação |
| `gatilho` | Dia de gravação ou fechamento da newsletter (P0.5) |

> **O diário é núcleo, não opção.** `07-Diario/` + o tipo `daily` entram em **todo** vault gerado pelo kit (`R-OBR-08`), do mais completo ao mínimo. Nenhuma pergunta da entrevista decide se ele existe — P0.5 e o ramo decidem **o ritmo** e **o conteúdo** do registro. Motivo: o vault não serve só para não perder dado; serve para organizar o projeto, pesquisar e **saber o que falta**. O diário é o instrumento dessa terceira função.
>
> **O que o registro guarda em C:** o que foi produzido ou publicado, a decisão editorial do dia (tema descartado, formato trocado) e a **ideia que ficou na fila** como pendência com data. A fila de ideias é o ativo do criador; deixá-la na cabeça é perdê-la.
>
> **Se P0.5 vier sem compromisso fixo:** o diário **continua existindo**. O que cai é o resumo periódico automático (`07-Diario/Resumos/`, `R-PASTA-07`, derivado de `cadencia.resumo_periodico`) e o registro passa a ser **por sessão de trabalho** em vez de por dia de calendário. A pendência com data (`- [ ] ... 📅 YYYY-MM-DD`) é obrigatória nos dois ritmos.

---

## 7. Tetos

| Métrica | Valor |
|---|---|
| Alvo de pastas de 1º nível | **6** |
| Teto que bloqueia | **8** |
| Teto de plugins | **6** |

> `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban → spaced-repetition`. Prevalece sobre o teto do arquétipo (C-P06). Em C isso costuma custar o kanban e o quickadd — aceitável: o board vira painel do `bases` e a captura volta a ser manual. **O que não se corta por conforto é `tasks`/`excalidraw`**: se caírem, caem por teto, e isso vai para `excluidos[]` com `motivo_classe: fora_do_teto`.

---

## 8. O que NÃO incluir, e por quê

| Item | Motivo | `motivo_classe` |
|---|---|---|
| Uma subpasta por canal que a pessoa "pretende abrir" | Canal futuro não tem publicação; Armadilha 3 (hipotética) | `nao_citado` |
| `12-Reunioes/` | Sem reunião recorrente citada em P0.5 | `nao_citado` |
| `11-Inbox-Demandas/` | Não há demandante externo com peso | `nao_citado` |
| `10-Contrato-e-Metas/` | Só entra se houver contrato de publi com meta citada | `nao_citado` |
| `08-Canvas/` pedido como "grafo bonito" | Feature estética sem rotina de uso descrita | `pedido_sem_rotina` |
| Plugin `spaced-repetition` | Nada a revisar de forma espaçada neste arquétipo | `nao_citado` |
| Board kanban com iniciante | Teto de 4 plugins | `fora_do_teto` |
| `05-Conhecimento/` quando E3-equivalente veio como "às vezes leio umas coisas" | Sem lastro concreto | `confianca_baixa` |
| Pipeline com etapas inventadas depois que C2 mudou de resposta duas vezes | Segunda contradição no mesmo campo ⇒ o tipo `conteudo` sai com `status` mínimo | `contradicao_repetida` |

---

## 9. Riscos específicos deste perfil

| Risco | Sintoma observável | Mitigação |
|---|---|---|
| **Inventar o pipeline** — usar "rascunho/revisão/publicado" em vez das etapas ditas | `status_valores` do tipo `conteudo` sem citação de C2 | Os estados são **literais**. Copiar da `resposta_literal`, verificável por substring (C-P09) |
| **Swipe file que vira lixeira** — referência salva sem `por_que_funcionou` | Páginas `referencia` com o campo vazio | Campo é `frontmatter_obrigatorio` (R-TIPO-20). `*lint` acusa frontmatter incompleto |
| **Uma pasta por canal para canais inativos** | `Conteudo/YouTube/` vazia após 30 dias | Só nasce pasta de canal **citado com frequência** em C1 |
| **Confundir Ideias/ com wiki** — tratar captura como página curada | Ideia capturada exige preencher 5 campos e a pessoa para de capturar | `Ideias/` é zona `inbox`: append-only, velocidade acima de taxonomia. Triagem depois, via `*processa-inbox` |
| **Ligar conteúdo a produto sem C4** | `04-Marketing-e-Lancamentos/` no contrato sem resposta de C4 | C4 é condicional mas **obrigatória** se houve menção a venda. Sem ela, o bloco não entra |
| **Vault vira calendário editorial e nada mais** — a pessoa já usa Notion/Trello para isso | Duplicação de estado entre duas ferramentas; a mais fácil vence e o vault morre | Se já existe board funcionando, registrar e **não** duplicar; o vault fica com swipe + arquivo do publicado |
