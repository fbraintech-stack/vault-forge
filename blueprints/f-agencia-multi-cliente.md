# Blueprint F — Agência com múltiplos clientes

**Letra:** `F` · **Rótulo:** Agência multi-cliente · **`minimo_do_ramo`: 3**

> **Ponto de chegada da entrevista (F1) — não é ponto de partida.**
> Confira aqui se a derivação faz sentido. Toda pasta precisa de `origem.citacao` verificável (C-P09), ou ser `derivado`, ou ser da camada obrigatória.

---

## 1. Para quem é

Agência, estúdio ou freelancer com **carteira**: vários contratantes ao mesmo tempo, com trabalho parecido repetido para cada um. O que define este arquétipo não é o número de clientes — é a **repetição do processo entre eles**.

O valor está em dois lugares opostos: no **repetível** (playbook escrito uma vez, linkado por todos) e no **isolamento** (informação de um cliente que não pode aparecer misturada com a de outro). Errar qualquer um dos dois destrói o vault: sem playbook ele vira N vaults copiados; sem isolamento ele vira risco contratual.

Exemplo fictício: agência **Casa Bordô**, 6 clientes ativos — *Padaria Sino*, *Clínica Ventura*, *Ótica Belmiro* e mais três — rotatividade de 1 a 2 por trimestre.

---

## 2. Sinais na entrevista que levam aqui

| Pergunta | Sinal literal esperado na fala | O que confirma |
|---|---|---|
| P0.1 | "meus clientes" (**plural**), "agência", "carteira", "contas" | `arquetipo.primario: F` |
| P0.2 | "mandei o relatório da Clínica Ventura com dado da Padaria Sino dentro" | Dor de **isolamento** ⇒ regra explícita no AGENTS.md |
| P0.3 | "material que cada cliente manda", "acesso, briefing, planilha" | `06-Fontes-Raw/Docs-Cliente/` + subpasta por cliente se o volume pedir |
| P0.4 | "em que pé está a conta X?", "o que a gente combinou com o Y?" | Painéis agregados + tipo por entrega |
| P0.5 | "reunião de status com cada cliente", "fechamento no dia 30" | Cadência agregada, não por cliente |
| P0.6 | **16+ nomes com agrupamento natural** (nomes que se agrupam por cliente) | Confirma multi-tenant (F) |
| P0.7 | "já uso" + "quero git" | Modo completo; git é forte aliado do isolamento por histórico |
| F1 | "tenho 6 ativos, entra e sai um por trimestre" | 4–15 ⇒ `Clientes/{Nome}/` **enxuta e idêntica** + camada compartilhada |
| F1b | "preciso ver status de entrega e próximo vencimento de todos" | Define os painéis agregados |
| F2 | "onboarding é sempre igual; o resto varia" | Repetível ⇒ `05-Conhecimento/Playbooks/` |
| F3 | "dado da Clínica não pode encostar no da Ótica" | Isolamento por pasta + regra no AGENTS.md |

---

## 3. As perguntas do ramo

`minimo_do_ramo[F] = 3` · **Obrigatórias: F1, F2, F3** · Condicional: F1b (Camada 2).

### F1 — sempre
> "Quantos clientes ativos você tem hoje e quantos entram e saem por trimestre?"

```
SE ≤3 estáveis              ENTÃO Clientes/{Nome}/ com estrutura completa
SE 4–15                     ENTÃO Clientes/{Nome}/ ENXUTA e idêntica + camada compartilhada
SE >15 OU alta rotatividade ENTÃO estrutura enxuta obrigatória + perguntar F1b
```

### F1b — escala (Camada 2)
> "Com esse volume, o que você precisa ver **de todos os clientes ao mesmo tempo**? Ex.: status de entrega, faturamento, próximo vencimento."

Define os **painéis agregados** — que neste arquétipo valem mais que a estrutura por cliente. Cada item citado vira uma entrada em `paineis[]` do plugin `bases`/`dataview`, com `tipo_alvo`, `colunas[]` e `filtro`.

### F2 — sempre (a pergunta do repetível)
> "O que você faz **igual** para todos os clientes, e o que é específico de cada um?"

```
O repetível  → 05-Conhecimento/Playbooks/ (uma vez, linkado por todos)
O específico → dentro da pasta de cada cliente
```

Se não nomear nada repetível, escave **uma vez**:
> "Se entrasse um cliente novo amanhã, quais são os 5 primeiros passos que você faria, independente de quem for?"

### F3 — sempre
> "Tem informação de um cliente que não pode, de jeito nenhum, aparecer misturada com a de outro?"

```
SE sim ENTÃO isolamento por pasta
            + regra explícita no AGENTS.md: o LLM NÃO cruza clientes numa mesma
              resposta sem autorização
            + git.repositorio ∈ {privado, nenhum}   # C-P07 / VETO-16 se houver dado sensível
```

---

## 4. Transversais que costumam disparar

| Transversal | Gatilho típico em F | Por quê |
|---|---|---|
| **T3** — sensibilidade | Quase sempre: acesso, credencial, dado comercial de terceiro | Se sim: `sync_nuvem_permitido: false`, repositório privado ou nenhum. **Bloqueante** (C-P07 / VETO-16) |
| **T2** — convenção dupla de reunião | Call de status recorrente com cliente | "Os dois" ⇒ `12-Reunioes/` (pauta) + `06-Fontes-Raw/Transcricoes/` (registro) |
| **T1** — fluxo de transcrição | Se as calls são gravadas | Define pré-etapa de transcrição no `*ingest` |

---

## 5. A estrutura resultante

### 5.1 Árvore típica (F1 = 4–15 clientes)

```
vault/
├── 00-Sistema/                          [schema]    R-OBR-01
│   ├── Templates/                       [schema]    R-OBR-02
│   ├── types.yaml                       [schema]    R-OBR-03
│   └── AGENTS.md                        [schema]    R-OBR-05 (+ regra de NÃO CRUZAR clientes)
├── Clientes/                            [wiki]      R-PASTA-15 — container
│   ├── Padaria-Sino/                    [wiki]      estrutura ENXUTA e IDÊNTICA
│   ├── Clinica-Ventura/                 [wiki]      idem
│   └── Otica-Belmiro/                   [wiki]      idem
├── 05-Conhecimento/                     [wiki]      R-PASTA-05
│   └── Playbooks/                       [wiki]      F2 — o repetível, escrito UMA vez
├── 06-Fontes-Raw/                       [imutavel]  R-OBR-04 — path FIXO
│   ├── Docs-Cliente/                    [imutavel]  R-RAW-01 (subpasta por cliente se o volume pedir)
│   ├── Transcricoes/                    [imutavel]  T1/T2
│   └── Diversos/                        [imutavel]
├── 07-Diario/                           [diario]    R-OBR-08 — NÚCLEO, sempre
│   └── Resumos/                         [diario]    R-PASTA-07 — derivado da cadência
├── 09-Panoramas/                        [wiki]      R-PASTA-09 — F1b pediu visão agregada explícita
├── 12-Reunioes/                         [wiki]      R-PASTA-12 (T2 = "os dois")
├── index.md                             [wiki]      R-OBR-06
└── log.md                               [wiki]      R-OBR-07
```

> **Estrutura de cliente é idêntica entre clientes.** Se `Padaria-Sino/` tem `Entregas/` e `Clinica-Ventura/` não tem, o vault deixou de ser navegável. Divergência por cliente só nasce de citação específica.

### 5.2 Tipos ativados

| `id` | Pasta | Frontmatter obrigatório além da base |
|---|---|---|
| `empresa` | `Clientes/{Nome}/` | `setor`, `papel_no_trabalho` |
| `pessoa` | `02-Pessoas/` (ou dentro do cliente) | `organizacao`, `papel`, `canal_de_contato` |
| `projeto` | `Clientes/{Nome}/Projetos/` | `objetivo`, `inicio`, `fim_previsto` |
| `conceito` | `05-Conhecimento/` e `Playbooks/` | `definicao_curta`, `fontes` |
| `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` |
| `daily` | `07-Diario/` | `data` |
| `resumo-semana` | `07-Diario/Resumos/` | `semana`, `periodo` |
| `reuniao` | `12-Reunioes/` | `data`, `participantes`, `transcricao_link` |
| `meta` | `10-Contrato-e-Metas/` | `indicador`, `baseline`, `alvo`, `janela` — só se citou contrato com variável |

Todo tipo que vive dentro de `Clientes/` deve ter um campo de cliente no frontmatter, para os painéis agregados filtrarem sem cruzar.

### 5.3 Plugins típicos

| `id` | Forma da config |
|---|---|
| `templater-obsidian` | `folder_templates: [{pasta, template}]` — o template de cliente é o mesmo para todos |
| `bases` (ou `dataview`) | `paineis: [{nome, tipo_alvo, colunas[], filtro}]` — **o coração deste arquétipo**; um painel por item citado em F1b |
| `calendar` | `pasta_diario`, `formato_data` |
| `obsidian-git` | `auto_commit_min`, `push_automatico: false`, `mensagem_padrao` |
| `quickadd` | `atalhos: [{nome, tipo, pasta, template}]` — máx. 5; "novo cliente" é o atalho mais valioso |

### 5.4 Operações ativas

| Comando | Escreve em | Proibido em | Origem |
|---|---|---|---|
| `*ingest <fonte>` | wiki, diario, schema | imutavel | obrigatória |
| `*query <pergunta>` | wiki | imutavel | obrigatória |
| `*lint` | wiki | imutavel | obrigatória |
| `*new <tipo> <nome>` | wiki, diario | imutavel | derivada de `tipos` |
| `*panorama` | wiki | imutavel | derivada de `09-Panoramas/` — recalcula painéis a partir do frontmatter |
| `*resumo-semana` | diario | imutavel | derivada da cadência |
| *isolamento de contexto* | — | — | **F3 = sim.** Regra no AGENTS.md: o LLM não cruza clientes numa mesma resposta sem autorização |

---

## 6. Cadência típica

| Item | Valor típico em F |
|---|---|
| `daily_notes` | **`true` — sempre** (`R-OBR-08`). Em F o ritmo é naturalmente diário: dia de trabalho fixo e muitos contextos por dia |
| `weekly_notes` | `false` |
| `resumo_periodico` | `semanal`, na **véspera** do dia de status; agregado por cliente |
| `gatilho` | Reunião de status / fechamento mensal citado em P0.5 |

O resumo semanal em F é agregado: uma seção por cliente ativo, gerada a partir do `log.md` e do frontmatter — nunca escrito à mão cliente a cliente.


> **O diário é núcleo, não opção.** `07-Diario/` + o tipo `daily` entram em **todo** vault gerado pelo kit (`R-OBR-08`), do mais completo ao mínimo. Nenhuma pergunta da entrevista decide se ele existe — P0.5 e o ramo decidem **o ritmo** e **o conteúdo** do registro. Motivo: o vault não serve só para não perder dado; serve para organizar o projeto, pesquisar e **saber o que falta**. O diário é o instrumento dessa terceira função.
>
> **O que o registro guarda em F:** **por cliente**: o que andou em cada conta, a decisão tomada com cada uma e a pendência nomeando o cliente e a data. Em F o diário é o que impede que uma conta suma por três semanas sem ninguém notar.
>
> **Se P0.5 vier sem compromisso fixo:** o diário **continua existindo**. O que cai é o resumo periódico automático (`07-Diario/Resumos/`, `R-PASTA-07`, derivado de `cadencia.resumo_periodico`) e o registro passa a ser **por sessão de trabalho** em vez de por dia de calendário. A pendência com data (`- [ ] ... 📅 YYYY-MM-DD`) é obrigatória nos dois ritmos.

---

## 7. Tetos

| Métrica | Valor |
|---|---|
| Alvo de pastas de 1º nível | **6 + 1 por cliente** |
| Teto que bloqueia | **8 + 1 por cliente** |
| Teto de plugins | **6** |

> O "+1 por cliente" pressupõe `Clientes/` como container — a contagem considera as pastas de cliente, não as subpastas internas. Se cada cliente tiver 5 subpastas, a navegação estoura mesmo dentro do teto: **estrutura enxuta e idêntica** é o guarda-corpo real.

> `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban → spaced-repetition`. Prevalece sobre o teto do arquétipo (C-P06).

---

## 8. O que NÃO incluir, e por quê

| Item | Motivo | `motivo_classe` |
|---|---|---|
| Estrutura completa por cliente com 4–15 clientes | F1 determina enxuta e idêntica; completa só com ≤3 estáveis | `fora_do_teto` |
| Pasta para cliente em prospecção | Cliente não fechado não gera trabalho; Armadilha 3 (hipotética) | `nao_citado` |
| `05-Conhecimento/Playbooks/` quando F2 não nomeou nada repetível nem após a escavação | Playbook sem conteúdo é pasta vazia | `confianca_baixa` |
| Duplicar o playbook dentro de cada cliente | Quebra o princípio "escrito uma vez, linkado por todos" | `nao_citado` |
| `11-Inbox-Demandas/` | Demanda de cliente entra pela pasta do cliente, não por inbox único | `nao_citado` |
| CRM / pipeline comercial dentro do vault | Pedido sem rotina descrita; existe ferramenta dedicada | `pedido_sem_rotina` |
| `08-Canvas/` | Só com citação de mapa/diagrama | `nao_citado` |
| Subpasta divergente em um cliente só, pedida no meio da entrevista e depois negada | Segunda contradição no mesmo campo ⇒ parar de arbitrar | `contradicao_repetida` |
| Painéis agregados quando F1b não foi feita (F1 = ≤3 estáveis) | Sem pedido explícito de visão agregada, `09-Panoramas/` não entra (R-PASTA-09) | `nao_citado` |

---

## 9. Riscos específicos deste perfil

| Risco | Sintoma observável | Mitigação |
|---|---|---|
| **Vazamento entre clientes** — o LLM responde citando dado de outra conta | Resposta de `*query` mistura dois clientes | F3 = sim ⇒ regra de isolamento no topo do AGENTS.md, e o agente pede autorização antes de cruzar. Sem isso, é risco contratual, não inconveniência |
| **N vaults copiados** — cada cliente com estrutura própria e divergente | `Clientes/A/` e `Clientes/B/` com árvores diferentes | Estrutura idêntica por decreto; divergência exige citação específica |
| **Explosão de pastas com rotatividade** — cliente que saiu continua ocupando raiz | 20 pastas de cliente, 6 ativos | Convenção de arquivamento: cliente encerrado muda `status` e sai da navegação principal, sem apagar histórico |
| **Playbook que ninguém atualiza** | Página em `Playbooks/` com `updated` de 6 meses atrás | `*lint` marca stale claim. Revisão do playbook entra na cadência do resumo |
| **Confundir F com A** — um contratante com várias unidades vira "multi-cliente" | `Clientes/` com uma organização só, fragmentada | A3 arbitra: unidades do mesmo contratante são `01-Empresas/`, não clientes |
| **Painel sem frontmatter padronizado** | `*panorama` devolve tabela com células vazias | Todo tipo dentro de `Clientes/` precisa do campo de cliente e dos campos que os painéis de F1b consomem |
