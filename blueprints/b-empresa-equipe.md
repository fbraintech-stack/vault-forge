# Blueprint B — Empresa / equipe com processos internos

**Letra:** `B` · **Rótulo:** Empresa/Equipe · **`minimo_do_ramo`: 3**

> **Ponto de chegada da entrevista (F1) — não é ponto de partida.**
> Use para conferir a derivação de `01-entrevista.yaml` → `02-contrato.yaml`. Componente sem `origem.citacao` verificável não entra (C-P09).

---

## 1. Para quem é

Empresa pequena ou média, ou um time dentro dela, que quer parar de perder **como as coisas são feitas**. O vault é organizacional, não pessoal: mais de uma pessoa lê, algumas escrevem, e o valor está em processo documentado, gargalo nomeado e decisão registrada.

O terceiro aqui não é cliente — é o **próximo colega**, incluindo o que ainda vai ser contratado. Isso muda tudo: escrita concorrente vira problema real e git deixa de ser preferência.

Exemplo fictício: **Metalúrgica Aurora**, 14 pessoas, coordenador **Cléber** (operações), **Sueli** (financeiro), processo problemático = "orçamento até liberação de corte".

---

## 2. Sinais na entrevista que levam aqui

| Pergunta | Sinal literal esperado na fala | O que confirma |
|---|---|---|
| P0.1 | "minha empresa", "meu time", "nossos processos", "a equipe" | `arquetipo.primario: B` |
| P0.1 | "a gente" no lugar de "eu" ao descrever o trabalho | Vault multi-autor ⇒ regras de escrita no AGENTS.md |
| P0.2 | "o Cléber saiu de férias e ninguém sabia mandar o orçamento" | Dor de **conhecimento tácito** ⇒ tipo `processo` |
| P0.3 | "planilha", "e-mail de pedido", "PDF de fornecedor", "ata de reunião" | Subpastas de `06-Fontes-Raw/` (`Docs-Internos/`, `Conversas/`) |
| P0.4 | "quem é o dono desse processo?", "como a gente faz quando X?" | Especifica os tipos `processo` e `gargalo` |
| P0.5 | "reunião de diretoria toda terça", "fechamento no dia 5" | Cadência + gatilho de T2 |
| P0.6 | 5–15 nomes com papéis internos e alguns fornecedores | `02-Pessoas/` (R-PASTA-02) e possivelmente `01-Empresas/` |
| P0.7 | "já uso" + "quero git" | Modo completo com hook `pre-commit` na zona imutável |
| B1 | "somos 3 que escrevem, o resto só lê" | 2–5 escritores ⇒ **git obrigatório** + seção "quem edita o quê" |
| B2 | "trava sempre quando volta pro financeiro" | Par `processo` + `gargalo` (as-is/to-be) |
| B3 | "tem um POP antigo no Drive, desatualizado" | `06-Fontes-Raw/Docs-Internos/` + `*ingest` de onboarding |
| B4 | "a gente entrega laudo pro cliente e isso precisa ficar aqui" | Camada de entrega externa |

---

## 3. As perguntas do ramo

`minimo_do_ramo[B] = 3` · **Obrigatórias: B1, B2, B3** · Condicionais: B1b (Camada 2), B4.

### B1 — sempre
> "Quantas pessoas vão **escrever** nesse vault, e quantas só vão ler?"

```
SE escritores = 1     ENTÃO tratar como ramo A internalizado
SE escritores 2–5     ENTÃO git obrigatório + seção "quem edita o quê" no AGENTS.md
SE escritores >5      ENTÃO perguntar B1b
```

### B1b — escala de escrita (Camada 2)
> "Com esse tanto de gente escrevendo, o que acontece hoje quando duas pessoas mexem no mesmo documento? Vocês já têm alguma regra?"

Se não houver regra, sinalize honestamente: acima de 5 escritores simultâneos, ofereça **leitura ampla + escrita concentrada em 2–3 curadores**. Não prometa concorrência que o Obsidian + git não entrega para leigos.

### B2 — sempre
> "Qual processo interno de vocês é o que mais dá problema hoje? Me descreve o caminho que ele percorre — quem começa, quem passa pra quem, onde trava."

Ativa o par `processo` + `gargalo` (as-is/to-be com quantificação de gap). O ponto de travamento nomeado vira a **primeira página seed** do vault.

### B3 — sempre
> "Vocês têm alguma coisa escrita hoje — POP, manual, planilha de processo, playbook? Onde está e está atualizado?"

```
SE existe legado ENTÃO 06-Fontes-Raw/Docs-Internos/ + primeira rodada de *ingest como onboarding
SE não existe    ENTÃO bootstrap_por: captura
```

### B4 — condicional
```
SE citou cliente externo ou entrega para fora ENTÃO perguntar B4
```
> "Além dos processos internos, vocês entregam alguma coisa pra cliente externo que também precisa ficar registrada aqui?"

Se sim e os clientes forem vários com estrutura repetida, **reavalie o arquétipo**: pode ser F com camada B secundária. Mudança de `arquetipo.primario` após a Camada 1 ⇒ ABORT + run novo.

---

## 4. Transversais que costumam disparar

| Transversal | Gatilho típico em B | Por quê |
|---|---|---|
| **T2** — convenção dupla de reunião | Quase sempre: P0.5 traz reunião recorrente de diretoria/time | "Os dois" ⇒ `12-Reunioes/` (wiki, pauta) + `06-Fontes-Raw/Transcricoes/` (imutável), ligados por `transcricao_link` |
| **T1** — fluxo de transcrição | Só se a reunião for gravada | Define se `*ingest` tem pré-etapa de transcrição |
| **T3** — sensibilidade | Dado de funcionário, folha, contrato de fornecedor | Se sim: `sync_nuvem_permitido: false`, `git.repositorio ∈ {privado, nenhum}` (C-P07 / VETO-16) |

---

## 5. A estrutura resultante

### 5.1 Árvore típica

```
vault/
├── 00-Sistema/                          [schema]    R-OBR-01
│   ├── Templates/                       [schema]    R-OBR-02
│   ├── types.yaml                       [schema]    R-OBR-03
│   └── AGENTS.md                        [schema]    R-OBR-05  (+ seção "quem edita o quê")
├── 01-Empresas/                         [wiki]      R-PASTA-01  (só se P0.6 trouxe ≥2 organizações)
├── 02-Pessoas/                          [wiki]      R-PASTA-02  (papéis internos)
├── 03-Operacoes/                        [wiki]      R-PASTA-03  container — o núcleo deste arquétipo
│   ├── Processos/                       [wiki]      B2
│   ├── Gargalos/                        [wiki]      B2 (ponto de travamento nomeado)
│   ├── Automacoes/                      [wiki]      só com citação própria
│   └── Integracoes/                     [wiki]      só se citou sistema falando com sistema
├── 05-Conhecimento/                     [wiki]      R-PASTA-05  (se há saber técnico reconsultado)
├── 06-Fontes-Raw/                       [imutavel]  R-OBR-04 — path FIXO
│   ├── Docs-Internos/                   [imutavel]  B3 (POP, manual, planilha legada)
│   ├── Transcricoes/                    [imutavel]  T1/T2
│   └── Diversos/                        [imutavel]
├── 07-Diario/                           [diario]    R-OBR-08 — NÚCLEO, sempre
│   └── Resumos/                         [diario]    R-PASTA-07 — derivado da cadência
├── 12-Reunioes/                         [wiki]      R-PASTA-12 (T2 = "os dois")
├── index.md                             [wiki]      R-OBR-06
└── log.md                               [wiki]      R-OBR-07
```

Contagem de 1º nível: 8 pastas. Alvo 7, teto 10 — cabe, mas `01-Empresas/` e `05-Conhecimento/` são os primeiros a cair se faltar citação.

### 5.2 Tipos ativados

| `id` | Pasta | Frontmatter obrigatório além da base |
|---|---|---|
| `pessoa` | `02-Pessoas/` | `organizacao`, `papel`, `canal_de_contato` |
| `empresa` | `01-Empresas/` | `setor`, `papel_no_trabalho` |
| `processo` | `03-Operacoes/Processos/` | `owner_atual`, `frequencia`, `cliente_do_processo` |
| `gargalo` | `03-Operacoes/Gargalos/` | `processo_pai`, `impacto`, `quantificado` |
| `automacao` | `03-Operacoes/Automacoes/` | `gatilho`, `ferramenta`, `processo_pai` |
| `integracao` | `03-Operacoes/Integracoes/` | `sistema_a`, `sistema_b`, `direcao` |
| `conceito` | `05-Conhecimento/` | `definicao_curta`, `fontes` |
| `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` |
| `daily` | `07-Diario/` | `data` |
| `resumo-semana` | `07-Diario/Resumos/` | `semana`, `periodo` |
| `reuniao` | `12-Reunioes/` | `data`, `participantes`, `transcricao_link` |

### 5.3 Plugins típicos

| `id` | Forma da config |
|---|---|
| `templater-obsidian` | `folder_templates: [{pasta, template}]` |
| `bases` (ou `dataview`) | `paineis: [{nome, tipo_alvo, colunas[], filtro}]` — ex.: "Gargalos abertos" com `filtro: "status != resolvido"` |
| `obsidian-git` | `auto_commit_min`, `push_automatico: false`, `mensagem_padrao` — **obrigatório** com 2–5 escritores |
| `calendar` | `pasta_diario`, `formato_data` |
| `obsidian-excalidraw-plugin` | `pasta` — **stack padrão (ESSENCIAL)**; em B o uso típico é desenhar o fluxo do processo |

### 5.4 Operações ativas

| Comando | Escreve em | Proibido em | Origem |
|---|---|---|---|
| `*ingest <fonte>` | wiki, diario, schema | imutavel | obrigatória |
| `*query <pergunta>` | wiki | imutavel | obrigatória |
| `*lint` | wiki | imutavel | obrigatória |
| `*new <tipo> <nome>` | wiki, diario | imutavel | derivada de `tipos` |
| `*resumo-semana` | diario | imutavel | derivada da cadência |
| `*panorama` | wiki | imutavel | só se `09-Panoramas/` entrou (≥3 tipos com frontmatter **e** pedido explícito) |

---

## 6. Cadência típica

| Item | Valor típico em B |
|---|---|
| `daily_notes` | **`true` — sempre.** Camada de núcleo (`R-OBR-08`). Com âncora mensal o registro fica mais esparso, mas não deixa de existir |
| `weekly_notes` | `true` quando a âncora é mensal (fechamento) |
| `resumo_periodico` | `semanal` na véspera da reunião de time; `mensal` se a âncora for o fechamento |
| `gatilho` | Véspera da reunião recorrente citada em P0.5 |

> **O diário é núcleo, não opção.** `07-Diario/` + o tipo `daily` entram em **todo** vault gerado pelo kit (`R-OBR-08`), do mais completo ao mínimo. Nenhuma pergunta da entrevista decide se ele existe — P0.5 e o ramo decidem **o ritmo** e **o conteúdo** do registro. Motivo: o vault não serve só para não perder dado; serve para organizar o projeto, pesquisar e **saber o que falta**. O diário é o instrumento dessa terceira função.
>
> **O que o registro guarda em B:** o que o time fechou no dia, **a decisão e quem ficou com ela**, e a pendência com dono e data. Em equipe, pendência sem dono nomeado não é pendência — é reclamação.
>
> **Se P0.5 vier sem compromisso fixo:** o diário **continua existindo**. O que cai é o resumo periódico automático (`07-Diario/Resumos/`, `R-PASTA-07`, derivado de `cadencia.resumo_periodico`) e o registro passa a ser **por sessão de trabalho** em vez de por dia de calendário. A pendência com data (`- [ ] ... 📅 YYYY-MM-DD`) é obrigatória nos dois ritmos.

---

## 7. Tetos

| Métrica | Valor |
|---|---|
| Alvo de pastas de 1º nível | **7** |
| Teto que bloqueia | **10** |
| Teto de plugins | **7** |

> `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban → spaced-repetition`. Prevalece sobre o teto do arquétipo (C-P06). Atenção: com 2–5 escritores, `obsidian-git` é obrigatório e ocupa uma das 4 vagas.

---

## 8. O que NÃO incluir, e por quê

| Item | Motivo | `motivo_classe` |
|---|---|---|
| `10-Contrato-e-Metas/` | Não há contrato com terceiro nem parte variável citada | `nao_citado` |
| `11-Inbox-Demandas/` | Demanda interna já tem sistema (chamado, e-mail); não duplicar | `nao_citado` |
| `09-Panoramas/` | Sem massa de páginas o painel nasce vazio | `nao_citado` |
| `08-Canvas/` | Só entra se citou "mapa", "desenhar o fluxo", "diagrama" | `nao_citado` |
| Fluxo de trabalho da equipe replicado no vault (colunas, atribuição, prazo de entrega) quando a empresa já usa Trello/Asana | Vault não vira gerenciador de tarefas de equipe — **mas o plugin `obsidian-tasks-plugin` permanece** (ESSENCIAL), para a pendência ancorada na página: *"falta confirmar esse número com o financeiro"*. Escopos diferentes, sem sincronia entre eles | `pedido_sem_rotina` |
| Board kanban pedido por um diretor que não descreveu uso | Feature sem rotina | `pedido_sem_rotina` |
| `03-Operacoes/Agentes-IA/` | Ninguém citou agente de IA em operação | `nao_citado` |
| Estrutura por departamento quando B1 oscilou duas vezes entre "todo mundo escreve" e "só eu escrevo" | Segunda contradição no mesmo campo | `contradicao_repetida` |
| `05-Conhecimento/` derivado de "acho que a gente reconsulta umas coisas" | Resposta sem lastro concreto | `confianca_baixa` |

---

## 9. Riscos específicos deste perfil

| Risco | Sintoma observável | Mitigação |
|---|---|---|
| **Vault de uma pessoa disfarçado de vault de time** — só o entrevistado escreve, mas ele fala "a gente" | B1 responde "escritores = 1" | Regra explícita: escritores = 1 ⇒ tratar como ramo A internalizado. Não montar governança para autor único |
| **Prometer colaboração que o git não entrega** — 8 pessoas editando o mesmo arquivo em pastas sincronizadas | Conflito de merge na primeira semana; alguém desiste | B1b: leitura ampla + escrita concentrada em 2–3 curadores, escrito no AGENTS.md |
| **POP legado ingerido e nunca reconciliado** — o manual antigo contradiz o processo descrito na B2 | `*lint` acusa contradição entre página wiki e fonte | Regra de ouro: fonte é intocável; a wiki registra a divergência com nota. Nunca editar `06-Fontes-Raw/` |
| **Mapear processo que ninguém executa** — a empresa descreve o processo ideal, não o real | Página `processo` com `owner_atual` vago e `quantificado: false` | Descida ao Concreto: "me descreve a última vez que esse processo rodou, quem fez o quê" |
| **Dado de funcionário em repositório errado** | T3 = sim e `git.repositorio: publico` no contrato | C-P07 / VETO-16 bloqueia F3 e F5. `repositorio ∈ {privado, nenhum}` é obrigatório |
| **Inchaço por departamento** — uma pasta de 1º nível por área da empresa | 11+ pastas de 1º nível | Teto 10 bloqueia. Departamento é **tag** transversal ou subpasta, não pasta raiz |
