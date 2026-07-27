---
name: vault-save
description: Destila uma sessão inteira de trabalho com o agente em registro estruturado no vault — separa decisões (com o porquê), o que foi feito, pendências em sintaxe de tarefa, aprendizados e o que foi descartado e por quê; mostra o plano de escrita antes de escrever; e roteia cada bloco para o daily, o log.md, as páginas-wiki afetadas, o RETOMAR do projeto e, se houve vários agentes, uma pasta de pipeline com um arquivo por agente. Roda como `*save` (fim de sessão) ou `*save --parcial` (checkpoint no meio). Use quando o usuário disser "save", "salva a sessão", "registra o que a gente fez", "fecha a sessão", "vou parar por aqui", "checkpoint", ou quando uma sessão longa terminar sem registro.
---

# vault-save — a sessão de trabalho vira registro

As outras operações do kit são **cirúrgicas**: `*salva` guarda um item, `*ingest` processa uma
fonte, `*processa-inbox` drena o dia, a captura passiva pega um fato. Nenhuma delas pega **a
sessão inteira** — a conversa de três horas com o agente — e a converte em vault.

`*save` é essa operação. Ela existe porque a alternativa é depender da memória do agente para
lembrar de escrever o diário, o log e a retomada no fim do expediente, e memória de agente é
exatamente o tipo de garantia frouxa que este kit existe para eliminar.

> **Relação com `vault-tldr`:** `vault-tldr` é a porta de entrada conversacional ("tldr",
> "fecha a sessão") e cobre o caso simples: uma sessão curta que rendeu uma página. `vault-save`
> é a operação canônica completa — destilação em cinco categorias, plano antes da escrita,
> idempotência e pipeline multi-agente. Sessão longa, ou sessão com mais de um destino: use
> `*save`. Em conflito de procedimento, **este arquivo vence**.

---

## O princípio: destilar, não transcrever

Uma sessão de trabalho é longa, cheia de tentativa e erro, caminho abandonado e conversa
operacional. **Salvar tudo é tão ruim quanto não salvar nada** — vira lixo indexado que polui a
busca, infla o índice e enche o grafo de páginas que ninguém vai reler.

| Sobrevive à sessão | Morre com a sessão |
|---|---|
| Decisões — **com o porquê** | A conversa em si, turno a turno |
| O que foi feito — arquivos, comandos que importaram, commits | Saída bruta de comando, stack trace já resolvido |
| Pendências — em sintaxe de tarefa consultável | Pendência descrita em prosa no meio de um parágrafo |
| Aprendizados — a armadilha que custou tempo | Tentativa que não ensinou nada |
| **Descartes** — o que foi analisado e recusado, e por quê | Qualquer conteúdo sem destino concreto no vault |

**Por que o descarte é a categoria mais valiosa e a mais esquecida:** decisão rejeitada que
ninguém registrou volta como "ideia nova" daqui a dois meses, e o time paga de novo o custo da
análise. Registrar *"consideramos X, recusamos porque Y"* é o que impede o retrabalho circular.

Regra de corte, aplicável item a item: **se o agente não consegue nomear o arquivo do vault em
que aquilo vai morar, aquilo não entra.** Conteúdo sem destino não é conhecimento, é ruído.

---

## Quando disparar

- O usuário diz: *"save"*, *"salva a sessão"*, *"registra o que a gente fez"*,
  *"fecha a sessão"*, *"vou parar por aqui"*, *"encerra"*, *"checkpoint"*.
- Uma sessão de trabalho relevante terminou — entrega concluída, decisão fechada, bloqueio
  resolvido. **Dispare sem esperar o pedido.**
- Antes de uma troca de contexto grande: mudar de projeto, limpar o histórico, trocar de agente.
- **Checkpoint obrigatório** (dispare `*save --parcial` sozinho): a sessão passou de ~2 horas,
  ou fechou uma decisão irreversível, ou produziu mais de 10 arquivos, e ainda não foi salva.

---

## Condições que BLOQUEIAM a execução

| ID | Condição | Ação |
|----|----------|------|
| V-SAVE-01 | Não existe `00-Sistema/AGENTS.md` | **VETO** — não é um vault. Rodar `vault-setup`. |
| V-SAVE-02 | Não existe `log.md` | **VETO** — vault incompleto. Rodar `vault-schema` antes. |
| V-SAVE-03 | A destilação (Passo 1) resultou nas **cinco** categorias vazias | **VETO** — a sessão não produziu registro. Diga isso em uma frase e pare. Não invente conteúdo para justificar a operação, e não crie página de "conversamos sobre X". |
| V-SAVE-04 | O plano de escrita (Passo 3) não foi apresentado ao humano | **VETO** — sessão longa produz muita escrita; escrever sem mostrar é o mesmo defeito de um gate que devolve booleano em vez de mostrar o que vai fazer. |
| V-SAVE-05 | Algum destino cai dentro de `06-Fontes-Raw/` | **VETO absoluto** — a sessão **não é fonte bruta**. Fonte é o que foi depositado de fora; sessão é trabalho, e trabalho é wiki. |
| V-SAVE-06 | Um item sobreviveu à destilação mas não tem arquivo de destino nomeado | **VETO do item** (não da operação) — corte o item ou dê destino a ele. Ver a regra de corte acima. |
| V-SAVE-07 | Uma afirmação do resumo não é rastreável a algo dito na sessão ou lido no vault | **VETO parcial** — corte a afirmação. O registro documenta o que aconteceu, não o que o modelo supõe que aconteceu. |
| V-SAVE-08 | A pasta de destino inferida não consta como `pasta:` de nenhum tipo no `types.yaml` | **VETO** — não invente camada. Pergunte, ou deixe no daily. |
| V-SAVE-09 | A sessão já foi salva e o marcador de idempotência existe | **Não é veto** — muda o modo para ATUALIZAR (Passo 0). Nunca duplique. |
| V-SAVE-10 | O agente não sabe a data de hoje com certeza | **VETO** — pergunte. Registro com data errada contamina o log, o daily e o resumo semanal. |

---

## Passo 0 — Detectar se esta sessão já foi salva (idempotência)

Rodar `*save` duas vezes na mesma sessão **não pode produzir dois registros**. Antes de qualquer
coisa:

1. Resolver o daily de hoje: `07-Diario/YYYY-MM-DD.md`.
2. `Grep` no daily pelo marcador literal `<!-- vault-save `.

O marcador tem este formato exato e fica na **última linha** do daily:

```markdown
<!-- vault-save sessao:2026-07-26-01 estado:final hora:19:42 log:"## [2026-07-26] save | integração da agenda" -->
```

| Achado | Modo | O que fazer |
|---|---|---|
| Nenhum marcador | **CRIAR** | Fluxo normal, Passos 1 a 7. |
| Marcador com `estado:parcial`, mesmo `sessao:` | **ATUALIZAR** | Reescrever os blocos existentes no lugar (daily, entrada de log apontada por `log:`, bloco do RETOMAR). Nada de blocos novos. Ao final, promover o marcador para `estado:final` se for um `*save` completo. |
| Marcador com `estado:final`, mesmo `sessao:` | **ATUALIZAR** | Só se apareceu conteúdo novo depois do save. Reescrever os mesmos blocos; **proibido** apender uma segunda entrada de log para a mesma sessão. Se nada mudou, responda *"esta sessão já está salva em {log}"* e pare. |
| Marcador de uma sessão **anterior** do mesmo dia (`sessao:` diferente) | **CRIAR** | Sessão nova no mesmo dia: incremente o sufixo (`-02`) e crie normalmente. |

O `sessao:` é `{YYYY-MM-DD}-{NN}`, com `NN` sequencial dentro do dia. A entrada de log e o bloco
do RETOMAR são **encontrados** pelo texto guardado em `log:` — é o que permite reescrever em vez
de repetir.

> Idempotência aqui significa **reescrever o mesmo bloco**, não pular a operação. Uma sessão que
> continuou depois do checkpoint tem registro a atualizar.

---

## Passo 1 — Destilar em cinco categorias

Percorra a sessão inteira uma vez e classifique. **As cinco categorias são fixas e sempre
aparecem no plano.** Categoria sem conteúdo é declarada vazia com `—`; nunca se inventa item
para preencher seção.

| # | Categoria | O que entra | O que NÃO entra |
|---|---|---|---|
| 1 | **Decisões** | O que foi decidido **e o porquê**. O porquê é a parte que se perde e a única com validade daqui a seis meses. Uma linha por decisão. | Preferência estética sem consequência; escolha que ninguém vai reabrir. |
| 2 | **O que foi feito** | Arquivos criados/alterados (caminho relativo), comandos que **mudaram estado**, commits (hash curto + assunto), páginas do vault tocadas. | `ls`, `cat`, leitura, comando que falhou e foi refeito, saída bruta. |
| 3 | **Pendências** | Sintaxe de tarefa consultável: `- [ ] {ação} 📅 YYYY-MM-DD [[Página]]` — com dono quando houver: `- [ ] **[[Fulano]]** — {ação} 📅 YYYY-MM-DD`. | Pendência em prosa. Se está em prosa, o vault não enxerga; reescreva como task ou corte. |
| 4 | **Aprendizados** | A armadilha que custou tempo, com o sintoma e a saída. Formato: *"{sintoma} → causa: {causa} → saída: {o que resolveu}"*. | "Aprendi que é bom testar." Aprendizado genérico é ruído. |
| 5 | **Descartes** | O caminho analisado e **recusado**, com o motivo. Formato: *"{opção} — RECUSADA: {motivo}"*. | Coisa que nunca foi seriamente avaliada. Descarte é decisão negativa, não lista de tudo que não se fez. |

**Teste de cada item antes de aceitá-lo:** *daqui a seis meses, alguém lendo isto entende sem
precisar da conversa?* Se depende do contexto do chat, reescreva até não depender — ou corte.

**Aprendizado e descarte migram.** Se o aprendizado é transferível (vale além deste projeto),
o destino é a camada de conhecimento (`05-Conhecimento/`), não o daily. Se o descarte foi uma
escolha técnica com alternativas avaliadas, o destino é uma página do tipo `decisao` (ADR) — que
é onde alternativa recusada é cidadã de primeira classe.

---

## Passo 2 — Rotear por destino

Cada bloco destilado vai para **um** lugar primário. Duplicar o mesmo conteúdo em três arquivos
é o modo de falha oposto ao de não salvar: o vault passa a ter três versões que divergem.

| Destino | O que vai para lá | O que **não** vai |
|---|---|---|
| **Daily de hoje** — `07-Diario/YYYY-MM-DD.md` | Categoria 2 → `## ✅ O que fiz` · Categoria 1 (uma linha por decisão, sem o desenvolvimento) → `## 🧭 Decisões tomadas` · Categoria 3 → `## ⏭️ Pendências / próximo passo` · páginas tocadas → `## 🔗 Páginas tocadas` · aprendizado **não** transferível (só vale neste caso) → `## 💡 Insights / Descobertas` | Aprendizado longo e transferível, descarte fundamentado, output de agente. O daily é folha do dia, não arquivo de raciocínio. |
| **`log.md`** | **Uma** entrada, formato canônico, tipo `save` (ver "O que registrar no log"). | Uma entrada por categoria. Uma sessão = uma entrada. |
| **Páginas-wiki afetadas** | A atualização de conteúdo nas páginas que **esta sessão mudou** — e só nelas. Reescreva o trecho superado; não empilhe errata no fim. | Página nova "resumo da sessão de 26/07". Sessão não é entidade do domínio; ela não merece página própria. |
| **`RETOMAR-{projeto}.md`** (raiz do projeto) | Estado atual em 1 frase + **a próxima ação, uma só, concreta** + ponteiros para o registro primário. Sessão nova entra **no topo**. | Cópia integral do que já está no daily e no log. O RETOMAR é ponteiro, não arquivo. |
| **`pipeline/` do projeto** (só em sessão multi-agente) | Um arquivo por agente/fase com o **output completo** daquele especialista + um `00-INDICE.md`. | Nada, se a sessão teve um agente só. Não crie a pasta por hábito. |
| **`index.md`** | Uma linha por página **nova** criada nesta sessão. | Página atualizada (já está no índice). |

**Decisão estrutural com alternativas avaliadas** (categorias 1 + 5 juntas) não cabe em linha de
daily: crie/atualize uma página do tipo `decisao` e deixe no daily apenas a linha com o
`[[wikilink]]`. O caminho de leitura fica: daily → página da decisão → o porquê completo.

**Antes de escrever no daily, garanta que ele existe.** Se `07-Diario/YYYY-MM-DD.md` não existe,
crie-o a partir de `00-Sistema/Templates/Daily.agent.md` (nunca a variante `Daily.md`, que tem
macros do Templater), com os placeholders de data resolvidos. Não pergunte se deve criar — a
camada de diário é núcleo. Se o template não existir, **VETO**: rode `vault-schema` antes.

---

## Passo 3 — Mostrar o plano antes de escrever

Obrigatório (V-SAVE-04). Lista **numerada**, com caminho de arquivo e verbo explícito
(`criar` / `atualizar`), e a destilação resumida. Formato:

```
📦 *save — sessão 2026-07-26-01 · modo CRIAR

Destilei a sessão em:
  1 Decisões (2) · 2 Feito (6 arquivos, 1 commit) · 3 Pendências (3)
  4 Aprendizados (1) · 5 Descartes (1)

Vou escrever:
  1. ATUALIZAR  07-Diario/2026-07-26.md — 6 linhas em "O que fiz", 2 decisões,
                3 pendências com data, 4 páginas tocadas
  2. APENDER    log.md — 1 entrada `save`
  3. CRIAR      04-Entregas/Projetos/Integracao Agenda.md — projeto novo (type: projeto)
  4. ATUALIZAR  05-Conhecimento/Timezone em API de calendario.md — o aprendizado
  5. CRIAR      03-Operacoes/Decisoes/Fila de sincronizacao.md — decisão + alternativa recusada
  6. ATUALIZAR  RETOMAR-integracao-agenda.md — bloco no topo + próxima ação
  7. ATUALIZAR  index.md — 2 linhas novas

Descartado do registro (não entra no vault):
  • 40 min depurando credencial expirada — não ensinou nada
  • saída bruta dos testes

Confirma? (s / ajustar / cancelar)
```

Se o humano pedir ajuste, **refaça o plano inteiro** e mostre de novo. Não execute um plano
parcialmente aprovado.

Em `*save --parcial` (ver adiante) o plano continua obrigatório, mas pode ser condensado numa
lista de 3 a 5 linhas — o volume é menor.

---

## Passo 4 — Escrever, nesta ordem

A ordem importa: as páginas nascem antes de serem referenciadas, e o marcador vai por último
porque ele é a prova de que tudo terminou.

1. **Daily** (criando-o antes, se preciso).
2. **Páginas-wiki** — novas a partir do template `.agent.md` do tipo, com placeholders resolvidos;
   existentes por reescrita do trecho superado. Toda página nova ganha ao menos um wikilink de
   entrada a partir de página existente — senão nasce órfã.
3. **Arquivos de pipeline**, se a sessão foi multi-agente (ver abaixo).
4. **`index.md`** — só as páginas novas.
5. **`RETOMAR-{projeto}.md`** — bloco no topo (ver abaixo).
6. **`log.md`** — a entrada única.
7. **Marcador de idempotência** — última linha do daily, com o texto exato da entrada de log
   em `log:`.

### Bloco do RETOMAR

```markdown
## 📍 Sessão YYYY-MM-DD — {título curto}

> [!success] Estado atual
> {uma frase: onde a coisa está agora}

**Próxima ação:** {uma única ação concreta, executável sem reler nada}

**Decisões desta sessão:** [[Página da decisão]] · registro completo em `log.md`
**Pendências:** {N} — abertas no daily de YYYY-MM-DD
**Descartado:** {opção} (motivo em [[Página da decisão]])
```

Uma sessão = um bloco, sempre no topo. Se já existe bloco desta mesma sessão (modo ATUALIZAR),
**reescreva-o no lugar**.

### Sessão multi-agente

Se a sessão envolveu vários agentes/especialistas entregando outputs distintos:

1. Crie `pipeline/` (ou `agentes/`) na pasta do projeto.
2. Um arquivo por fase, numerado: `01-{fase}-{agente}.md`, `02-…` — cada um com o output
   **completo** daquele especialista: tabelas, dados, frameworks, o raciocínio.
3. Um `00-INDICE.md` listando os arquivos e o que cada um contém.
4. O RETOMAR e o daily **apontam** para o índice; não copiam o conteúdo.

Motivo: o RETOMAR serve para retomar rápido; os arquivos por agente servem para consultar a fundo
o raciocínio depois. Resumo sozinho perde o detalhe que cada especialista trouxe.

---

## Passo 5 — Confirmar em três linhas

```
✅ Sessão 2026-07-26-01 salva.
   7 arquivos · 2 páginas novas · 3 pendências com data · 1 descarte registrado
   Próxima ação: {a próxima ação do RETOMAR}
```

Termine perguntando: *"Tem mais alguma coisa para registrar antes de fechar?"*

---

## A variante `*save --parcial` — checkpoint sem encerrar

Salva o progresso **no meio** de uma sessão longa, sem tratá-la como encerrada.

| | `*save` | `*save --parcial` |
|---|---|---|
| Quando | A sessão terminou | A sessão continua |
| Destilação | As 5 categorias | As 5 categorias (idem — não relaxe o critério) |
| Plano antes de escrever | Obrigatório, completo | Obrigatório, condensado (3-5 linhas) |
| Daily | Todas as seções | Só `## ✅ O que fiz` e `## ⏭️ Pendências` |
| Páginas-wiki | Cria e atualiza | **Só atualiza o que já existe.** Página nova espera o `*save` final — decisão ainda em curso vira página que nasce errada. |
| `log.md` | Entrada `save` | **Nenhuma entrada ainda.** Log só recebe a sessão fechada; checkpoint no log gera três entradas para uma sessão. |
| RETOMAR | Bloco completo | Só a linha **Próxima ação** do bloco (criando o bloco se não houver) |
| `index.md` | Atualiza | Não toca |
| Marcador | `estado:final` | `estado:parcial` |
| Pipeline multi-agente | Cria os arquivos | Cria só os arquivos dos agentes **já concluídos** |

**Por que o `--parcial` não escreve no log:** o `log.md` é a linha do tempo de operações
concluídas e alimenta o `*resumo-semana`. Três checkpoints de uma mesma sessão viram três
entradas e a semana passa a parecer três vezes mais produtiva do que foi.

Quando o `*save` final rodar, ele encontra o marcador `estado:parcial`, entra em modo ATUALIZAR,
reescreve o que o checkpoint deixou, escreve **a** entrada de log e promove o marcador para
`estado:final`.

Dispare o `--parcial` sozinho, sem pedido, quando: a sessão passou de ~2h, ou uma decisão
irreversível foi fechada, ou o contexto está perto de ser comprimido/limpo.

---

## O que registrar no log

Uma entrada por sessão, tipo `save`:

```markdown
## [YYYY-MM-DD] save | {título da sessão} — {o que mudou, em meia linha}

{1-3 frases sobre o que a sessão entregou}.
**Decisões:** {lista curta, cada uma com o porquê em meia linha} → [[Página da decisão]]
**Feito:** {N} arquivos · {commits} · páginas tocadas: [[A]], [[B]]
**Pendências:** {N} abertas com data no daily de YYYY-MM-DD
**Aprendizados:** {o que custou tempo e como se resolve} → [[Página do conceito]]
**Descartado:** {opção} — recusada porque {motivo}
**Retomada:** `RETOMAR-{projeto}.md`
```

As seis linhas em negrito são fixas. Categoria vazia recebe `—` — a ausência é informação:
sessão sem descarte e sessão em que ninguém registrou o descarte se parecem, e a única forma de
distinguir é a linha estar lá dizendo `—`.

Use o tipo `save` sempre — inclusive quando houve decisão. `decision` fica reservado para a
decisão registrada isoladamente, fora de sessão. Uma sessão nunca gera mais de uma entrada.
