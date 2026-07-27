---
title: Arquitetura — camadas, pastas e o que é parametrizável
tipo: doc-arquitetura
publico-alvo: agente de IA que vai gerar a estrutura de um vault novo
---

# 02 — Arquitetura

> **O que é este arquivo.** A especificação da estrutura de pastas do vault: o que é núcleo irredutível, o que se decide por entrevista com o usuário, e por que cada camada existe.
> **Quando ler.** No momento de **gerar** um vault novo, e sempre que surgir dúvida sobre onde uma página deve morar.
> **Aviso central.** O que está abaixo **não é uma árvore para copiar**. É um gerador. Copiar a árvore de outro projeto é o erro mais comum e o mais caro de desfazer.

---

## 1. Leia isto antes de criar qualquer pasta

Três regras que governam tudo neste documento:

1. **A árvore é derivada, não copiada.** Existe um núcleo de 8 itens que é sempre igual (§3). Todo o resto vem de uma entrevista com o usuário sobre o domínio dele (§5).
2. **Nome de pasta é decidido na geração e nunca depois.** Renomear uma pasta quebra coisas silenciosamente (§7). Se há dúvida sobre o nome, resolva a dúvida antes de criar, não depois.
3. **Menos é mais no dia 1.** Um vault com 8 pastas que é usado vale mais que um com 25 que assusta. Camadas de valor incremental (§6) são adicionáveis a qualquer momento; a estrutura errada não é removível a qualquer momento.

---

## 2. As duas classes de item

| Classe | Definição | Regra de geração |
|---|---|---|
| **Núcleo irredutível** | Sem ele o padrão Memex deixa de funcionar | Criar **sempre**, com o nome canônico. Não perguntar. |
| **Derivado da entrevista** | Depende do domínio, do contrato e das frentes de trabalho | **Perguntar antes de criar.** Nome e existência vêm da resposta. |

---

## 3. Núcleo irredutível — os 8 itens

Estes oito existem em todo vault gerado por este kit. Se algum for cortado, o sistema deixa de ser um Memex e vira uma pasta de anotações.

| # | Item | Por que é irredutível |
|---|---|---|
| 1 | `00-Sistema/AGENTS.md` | O **schema**. Sem ele o LLM improvisa a estrutura a cada sessão. |
| 2 | `06-Fontes-Raw/` | A **camada imutável**. É o ground truth que permite refazer a wiki se ela apodrecer. |
| 3 | `.githooks/pre-commit` | O **veto físico** que torna o item 2 real. Sem hook, imutabilidade é só uma boa intenção. |
| 4 | `index.md` | O **catálogo**. O LLM lê o índice antes de toda `*query`; sem ele, varre o vault inteiro ou responde de memória. |
| 5 | `log.md` | A **memória append-only**. Torna o sistema auditável e alimenta o resumo semanal. |
| 6 | `07-Diario/` + template `Daily.md` (com `## 📥 Inbox rápido`, `## ✅ O que fiz`, `## 🧭 Decisões`, `## ⏭️ Pendências / próximo passo`, `## 🔗 Páginas tocadas`) | A **camada de diário**. É o alvo da captura passiva **e** o lugar onde o trabalho do dia vira registro consultável e a pendência vira coisa visível. Ver §3.1. |
| 7 | `00-Sistema/Templates/` com no mínimo `Fonte.md`, `Daily.md` e os tipos de entidade do domínio | Garante frontmatter consistente — sem isso os painéis não enxergam as páginas. |
| 8 | As operações `*ingest`, `*query`, `*salva`, `*processa-inbox`, `*lint` | O motor. Definidas em `03-operacoes.md`. |

**Tudo o mais é camada de valor incremental** — poderosa, mas adicionável depois: painéis, canvas, inbox de demandas, reuniões, resumo semanal, kanban.

### 3.1 Por que a camada de diário é núcleo, e não uma preferência

Um vault não existe só para **não perder dado**. Ele existe para três coisas: **organizar o projeto**, **pesquisar o que já se sabe** e **saber o que precisa ser feito e o que ficou pendente**. As duas primeiras são atendidas pela wiki, pela zona imutável de fontes e pelo `index.md`. A terceira não é atendida por nenhuma delas — é atendida pelo diário.

Três funções, nenhuma substituível:

| Função | O que o diário resolve | O que acontece sem ele |
|---|---|---|
| **Continuidade** | Retomar de onde parou. A sessão seguinte lê o último daily e sabe em que ponto o trabalho estava. | Cada sessão recomeça do zero e reconstrói contexto por adivinhação. |
| **Rastreabilidade** | Registrar *o que foi feito* e *o que foi decidido* no dia em que aconteceu, com link para as páginas tocadas. | O vault mostra o estado final e não mostra o caminho. Ninguém consegue responder "por que isso ficou assim?". |
| **Pendência visível** | O que ficou por fazer vira uma tarefa consultável (`- [ ] … 📅 YYYY-MM-DD`), não um parágrafo solto no meio de uma página. | O vault guarda **o que se sabe** mas não sabe **o que falta**. Pendência vira memória do humano — e memória do humano é onde o trabalho morre. |

Por isso a camada de diário fica ao lado da zona imutável de fontes, da wiki e do schema: são os quatro pilares. Cortar o diário não deixa o vault menor, deixa o vault **cego para o próprio trabalho em aberto**.

**Consequência para quem gera o vault:** o diário **não é derivado da entrevista**. Ninguém pergunta se a pessoa quer um diário — pelo mesmo motivo que ninguém pergunta se ela quer o `index.md`. A entrevista descobre **o que precisa estar no diário** (que seções fazem sentido no domínio dela) e **com que ritmo** o registro acontece. A existência não está em jogo. Isso vale inclusive no vault mínimo.

---

## 4. A árvore de referência (com marcação de origem)

Abaixo, uma instanciação **completa** do padrão. Leia a coluna de marcação, não os nomes.

Legenda: 🔒 núcleo (nome canônico) · ⚙️ parametrizável (o conceito fica, o nome muda) · 🔴 totalmente derivado da entrevista · ➕ camada incremental

```
{repo-raiz}/                          ← repositório git; o vault é uma subpasta dele
├── .githooks/
│   ├── pre-commit                    🔒 veto físico: bloqueia modificação nas fontes raw
│   └── README.md                     🔒 instalação, teste manual, roadmap de vetos
├── .gitignore
└── {nome-do-vault}/                  ⚙️ daqui pra baixo é o vault Obsidian
    ├── 00-Sistema/                   🔒
    │   ├── AGENTS.md                 🔒 O SCHEMA — manual do LLM, fonte de verdade das regras
    │   ├── Manual de Uso.md          ➕ manual do HUMANO (atalhos, plugins, troubleshooting)
    │   ├── Templates/                🔒 um .md por tipo de página
    │   ├── Scripts/                  ➕ automações (resumo semanal, etc.)
    │   ├── Prompts/                  ➕ prompts reutilizáveis
    │   └── Checkpoints/              ➕ snapshots de estado de projetos grandes
    ├── 01-{Entidade-Ancora}/         ⚙️ ex.: Clientes / Unidades / Areas / Organizacoes
    ├── 02-Pessoas/                   🔒 (nome canônico; conteúdo derivado)
    ├── 03-{Frente-1}/                🔴 uma camada por frente de trabalho
    │   └── {subpastas por artefato}  🔴
    ├── 04-{Frente-2}/                🔴 idem — só existe se houver 2ª frente
    │   └── {subpastas por artefato}  🔴
    ├── 05-Conhecimento/              🔒 conceitos atemporais
    │   └── {subpastas de domínio}    🔴
    ├── 06-Fontes-Raw/                🔒 ⚠️ IMUTÁVEL
    │   ├── {subcategorias}           ⚙️ ex.: Docs / Transcricoes / Artigos / Aprendizado
    │   └── _assets/                  🔒 imagens baixadas localmente
    ├── 07-Diario/                    🔒 camada de diário — núcleo, nunca derivada da entrevista
    │   ├── YYYY-MM-DD.md             🔒 registro do dia: feito · decidido · pendente · páginas tocadas
    │   └── Resumos/                  ➕ YYYY-W##.md gerados por script
    ├── 08-Canvas/                    ➕ visão espacial do grafo
    ├── 09-Panoramas/                 ➕ dashboards declarativos (.base)
    ├── 10-Contrato-e-Metas/          ➕ escopo, metas, cadência
    ├── 11-Inbox-Demandas/            ➕ porta de entrada única de pedidos externos
    │   ├── README.md                 ➕ define o fluxo + veto conditions
    │   ├── Backlog-Demandas.md       ➕ board kanban
    │   └── YYYY-MM-DD - {assunto} - {solicitante}.md
    ├── 12-Reunioes/                  ➕ agenda + memória curada (zona mutável)
    ├── index.md                      🔒 CATÁLOGO
    ├── log.md                        🔒 LINHA DO TEMPO append-only
    └── RETOMAR-{projeto}.md          ➕ ponteiro de retomada de sessão
```

---

## 5. O porquê de cada camada

Use esta tabela para decidir se a camada entra e com que nome.

| Camada | Por que existe | Classe | Pergunta a fazer na entrevista |
|---|---|---|---|
| `00-Sistema/` | Separa **as regras** do **conteúdo**. Sem isso o schema se dilui e o LLM não sabe onde está a lei. Prefixo `00-` mantém no topo do explorer. | 🔒 | — |
| `01-{Entidade-Ancora}/` | Entidades organizacionais são a **âncora do grafo** — quase toda página aponta para uma. | ⚙️ | *"Qual é a unidade em torno da qual tudo gira? Cliente? Unidade física? Área? Produto?"* |
| `02-Pessoas/` | Segunda âncora. Registrar papel, canal preferido e estilo de comunicação transforma o vault num CRM interno leve. | 🔒 | *"Quem são as pessoas recorrentes? Quem decide o quê?"* |
| `03-` e `04-` | **As frentes de trabalho.** Aqui o vault vira específico. Regra genérica: *uma camada numerada por frente de entrega, com subpastas por tipo de artefato.* | 🔴 | *"Quais são suas frentes de entrega? Que tipos de artefato cada uma produz?"* |
| `05-Conhecimento/` | Separa conhecimento **atemporal** (conceitos, metodologias) de conhecimento **situado** (o que aconteceu neste projeto). Sem isso, aprendizado transferível fica preso ao caso. | 🔒 | *"Que domínios teóricos você quer acumular independente do cliente?"* |
| `06-Fontes-Raw/` | O **ground truth**. Imutabilidade é o que dá valor probatório. | 🔒 | *"Que tipos de fonte você recebe? (documentos, transcrições, artigos, material de curso)"* |
| `07-Diario/` | **Camada de diário.** Continuidade (retomar de onde parou), rastreabilidade (o que foi feito e decidido, com data) e — a função que nenhuma outra camada cobre — **pendência visível**: o que ficou por fazer vira tarefa consultável em vez de texto solto. Também é onde a captura passiva cai. `Resumos/` é a agregação semanal (➕). Ver §3.1. | 🔒 | Nunca *"você quer um diário?"*. Só *"o que precisa estar no registro do seu dia, e com que ritmo?"* |
| `08-Canvas/` | Visão espacial do grafo. Serve para o humano **ver** a estrutura. | ➕ | *"Você quer mapas visuais? (mapa organizacional, pipeline, roadmap)"* |
| `09-Panoramas/` | **Dashboards declarativos.** É o que faz o frontmatter valer a pena: sem painéis, `type:` e `status:` são metadados mortos. | ➕ | *"Quais visões você quer consultar toda semana?"* |
| `10-Contrato-e-Metas/` | Ancoragem econômica. Permite ao LLM responder *"isso está no escopo?"*. | ➕ | *"Existe um contrato/escopo formal que delimita o trabalho?"* |
| `11-Inbox-Demandas/` | **Porta de entrada única.** Evita que pedido externo vire tarefa sem registro de quem pediu e do que exatamente foi dito. | ➕ | *"Você recebe pedidos de terceiros que precisam de triagem?"* |
| `12-Reunioes/` | Zona **mutável** de reunião, separada da transcrição **imutável**. Permite preparar pauta antes e curar decisões depois sem tocar no registro literal. | ➕ | *"Você tem reuniões recorrentes que geram decisões?"* |
| `index.md` | O LLM **lê o índice primeiro** em toda `*query`. | 🔒 | — |
| `log.md` | Memória institucional append-only e parseável por ferramentas de linha de comando. | 🔒 | — |
| `RETOMAR-*.md` | Ponteiro de retomada entre sessões de IA. Sessão nova entra **no topo**. | ➕ | — |

---

## 6. Camadas incrementais — ordem recomendada de adoção

Não gere tudo no dia 1. Ordem que minimiza abandono:

| Fase | O que adicionar | Gatilho |
|---|---|---|
| **0 — MVP** | Os 8 itens do núcleo (§3) — **incluindo `07-Diario/` e o template `Daily.md`**, que entram no dia 1 mesmo no vault mínimo | Sempre |
| **1** | `12-Reunioes/` + convenção dupla com transcrições | Primeira reunião com transcrição |
| **2** | `09-Panoramas/` (2 ou 3 painéis, não 11) | ~30 páginas — quando o índice começa a ficar longo |
| **3** | `11-Inbox-Demandas/` | Primeiro pedido externo que precisou de triagem |
| **4** | `07-Diario/Resumos/` + script de resumo semanal | ~4 semanas de log acumulado |
| **5** | `08-Canvas/`, `10-Contrato-e-Metas/` | Sob demanda |
| **6** | Busca vetorial local (fase avançada) | ~200 páginas — quando o `index.md` deixa de bastar |

---

## 7. ⚠️ Renomear pasta depois quebra coisas — decida o nome na geração

Este é o acoplamento mais perigoso da arquitetura, e ele é **silencioso**: nada dá erro, os painéis só ficam vazios.

### 7.1 O que quebra

| Quebra | Mecanismo | Sintoma |
|---|---|---|
| **Painéis declarativos (`.base`)** | Os filtros usam `file.inFolder("03-Operacoes")` com o nome literal da pasta | Painel abre vazio ou perde metade das linhas. **Nenhuma mensagem de erro.** |
| **Folder-templates do Templater** | O mapa pasta→template guarda paths literais (ex.: `03-Operacoes/Gargalos` → `Gargalo.md`) | Arquivo novo nasce em branco, sem frontmatter → fica invisível nos painéis (efeito cascata da linha acima) |
| **Configs core do Obsidian** | Daily notes e Templates apontam pastas por path literal | Daily nasce no lugar errado; captura passiva escreve fora do vault esperado |
| **Wikilinks com path** | Links do tipo `[[03-Operacoes/Pagina]]` | Link quebrado |
| **O hook de pre-commit** | `PROTECTED_DIR` é um caminho relativo à raiz do repositório, incluindo o nome da pasta do vault | **O veto para de proteger e ninguém percebe.** Este é o pior dos cinco. |

### 7.2 A regra operacional

> **O nome de cada pasta é decidido durante a geração, em conversa com o usuário, e é definitivo. Não existe "depois a gente ajusta".**

Na prática, o agente que gera o vault deve:

1. Perguntar os nomes das camadas 🔴 e ⚙️ **antes** de criar qualquer arquivo.
2. Confirmar a lista completa com o usuário, escrita, antes de executar.
3. Só então criar pastas, painéis, folder-templates e o hook — todos derivados da mesma lista.

### 7.3 Se renomear for inevitável

Procedimento obrigatório, na ordem:

1. Renomear a pasta.
2. Buscar o nome antigo em **todos** os `.base` e atualizar os filtros `file.inFolder(...)`.
3. Atualizar o mapa de folder-templates.
4. Atualizar as configs de daily notes e templates.
5. Atualizar `PROTECTED_DIR` no hook de pre-commit — **e testar o veto na mão** (tentar commitar uma modificação numa fonte e confirmar que é bloqueada).
6. Buscar wikilinks com path e corrigir.
7. Atualizar o mapa tipo→pasta no `AGENTS.md`.
8. Registrar em `log.md` como entrada `decision`.

---

## 8. Convenção de numeração

Os prefixos `00-` a `12-` existem para **forçar a ordem visual** no explorer de arquivos — sem eles, ordem alfabética. É puramente ergonômico.

Regras:

- `00-` é sempre o sistema (fica no topo).
- Numerar com **dois dígitos**, mesmo abaixo de 10 — `03-`, não `3-`.
- **Deixar lacunas** entre grupos lógicos, para poder inserir depois sem renumerar tudo. Se as frentes ocupam `03-` e `04-`, e você suspeita de uma terceira, planeje o conhecimento em `06-` e não em `05-`.
- Subpastas **não são numeradas** — usam PascalCase com hífens (`Paginas-de-Vendas/`).

---

## 9. O mapa tipo→pasta (contrato de roteamento)

O custo de ter taxonomia rica é que o LLM precisa decidir onde colocar cada página — e pode errar. A mitigação é um **mapa explícito no schema**, sem ambiguidade. Formato:

```yaml
# 00-Sistema/AGENTS.md — seção "Roteamento"
roteamento:
  empresa:        01-{Entidade-Ancora}/
  pessoa:         02-Pessoas/
  {tipo-frente-1}: 03-{Frente-1}/{Subpasta}/
  {tipo-frente-2}: 04-{Frente-2}/{Subpasta}/
  conceito:       05-Conhecimento/{dominio}/
  fonte:          06-Fontes-Raw/{categoria}/
  daily:          07-Diario/
  reuniao:        12-Reunioes/
  demanda:        11-Inbox-Demandas/
```

**Regra de desempate quando uma página caberia em dois lugares:**

1. É conhecimento **transferível a outro projeto**? → `05-Conhecimento/`.
2. Não? É artefato de qual **frente**? → a camada daquela frente.
3. Ainda ambíguo? → onde a maioria dos backlinks já aponta.
4. Persistiu a dúvida? → **perguntar ao humano** e registrar a decisão no schema, para não perguntar duas vezes.

---

## 10. Onde o vault mora dentro do repositório

Detalhe estrutural que importa:

```
{repo-raiz}/          ← o git vive aqui, o hook vive aqui
└── {vault}/          ← o Obsidian abre AQUI
```

Motivos:

- O hook precisa estar na raiz do repo (`.githooks/`), fora do vault, senão vira conteúdo do vault e pode ser editado por engano.
- Repositórios de código de projetos paralelos podem viver ao lado do vault, ignorados pelo `.gitignore` da raiz — assim código e conhecimento coexistem sem se misturar no histórico.
- O caminho protegido no hook é `{vault}/06-Fontes-Raw` — relativo à raiz do repo, e por isso sensível ao nome do vault (§7.1).

---

## 11. Checklist de geração

Antes de dar a estrutura por pronta:

- [ ] Os 8 itens do núcleo existem
- [ ] `07-Diario/` existe e o `Daily.md` tem as seções de **feito · decisões · pendências · páginas tocadas** (a de pendências com sintaxe de tarefa)
- [ ] Nomes das camadas 🔴/⚙️ foram confirmados por escrito com o usuário
- [ ] O hook de pre-commit está instalado e foi **testado na mão** (tentativa de modificar uma fonte é bloqueada)
- [ ] O mapa tipo→pasta está no `AGENTS.md` e cobre todos os templates criados
- [ ] Cada pasta que recebe páginas de um tipo tem folder-template configurado
- [ ] Os filtros dos painéis usam exatamente os nomes de pasta criados
- [ ] `index.md` e `log.md` nasceram **vazios, só com a estrutura** (headings por camada; cabeçalho de contrato no log)
- [ ] Nenhum nome, valor ou dado do projeto de referência sobreviveu nos templates
