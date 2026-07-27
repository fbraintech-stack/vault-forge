---
name: vault-diario
description: Abre o dia — cria (se ainda não existir) ou lê o daily note de hoje, varre as pastas acionáveis, o inbox rápido, as pendências herdadas do último daily e as reuniões com ação pendente, e devolve as 3 prioridades do dia. Skill de núcleo, instalada em todo vault do kit. Use quando o usuário disser "bom dia", "diário", "o que tem para hoje", "abrir o dia", "por onde começo", "meu daily" ou iniciar a primeira sessão do dia no vault.
---

# vault-diario — briefing matinal do vault

Uma skill curta de propósito. Ela **não organiza nada** — só lê o vault e devolve as três coisas
que importam hoje. Organizar é trabalho do `vault-captura` e do `vault-ingest`.

> **Esta skill é sempre instalada.** A camada de diário (`07-Diario/` + o tipo `daily`) é núcleo
> irredutível do kit — existe em todo vault gerado, inclusive no mínimo, e não é derivada da
> entrevista. Logo, abrir e atualizar o diário do dia é **parte do fluxo normal de trabalho**, não
> uma operação opcional que espera pedido. Não há vault deste kit em que esta skill não se aplique.
>
> Corolário operacional: **se o diário de hoje não existe, a skill o cria** — sempre, sem perguntar
> se o usuário quer. A única pergunta legítima é a data (V-DIA-04), nunca a existência.

---

## Quando disparar

- Primeira interação do dia dentro do vault.
- O usuário diz: *"bom dia"*, *"diário"*, *"abre o dia"*, *"o que tem pra hoje"*,
  *"por onde eu começo"*, *"me dá o resumo do dia"*.
- Antes de uma sessão de trabalho longa, para carregar contexto.

---

## Condições que BLOQUEIAM a execução

| ID | Condição | Ação |
|----|----------|------|
| V-DIA-01 | Não existe `00-Sistema/AGENTS.md` | **VETO** — não é um vault. Sugerir `vault-setup`. |
| V-DIA-02 | Não existe o template `Daily.agent.md` | **VETO** de criação do daily — criar um daily sem as seções fixas quebra a captura passiva (que escreve em `## 📥 Inbox rápido`) e a leitura de pendências (que lê `## ⏭️ Pendências / próximo passo`). Pedir para rodar `vault-schema`. Este é o único caso em que o daily de hoje pode não ser criado, e ele é um defeito do vault, não uma escolha do usuário. |
| V-DIA-03 | Já existe daily de hoje **e** ele já tem conteúdo | **Não sobrescrever.** Ler e complementar; nunca recriar. |
| V-DIA-04 | O sistema não sabe a data de hoje com certeza | **VETO** — pergunte a data. Um daily com data errada contamina todo o histórico. |

---

## Procedimento

### Passo 1 — Resolver o daily de hoje

Caminho: `07-Diario/YYYY-MM-DD.md`. A pasta `07-Diario/` **sempre existe** — é núcleo. Se ela não
existir, o vault está quebrado: crie-a e registre a anomalia no `log.md`.

- **Existe** → ler integralmente.
- **Não existe** → **criar agora**, antes de qualquer outra coisa, a partir de
  `00-Sistema/Templates/Daily.agent.md`, substituindo os placeholders `YYYY-MM-DD` pela data real.
  Não pergunte se deve criar. Nunca copie a variante `Daily.md` (ela contém macros Templater que
  só o Obsidian resolve).

Criar o daily é pré-condição de todo o resto desta skill: sem o arquivo do dia não há onde gravar
o foco (Passo 4) nem onde a captura passiva vai apender depois.

Com o Obsidian aberto, `obsidian daily:read` é o caminho mais rápido. Se o comando falhar
(app fechado ou CLI desabilitada), **caia silenciosamente** para leitura direta do arquivo — o
resultado é o mesmo.

### Passo 2 — Varrer as pastas acionáveis

**Não hard-code as pastas.** Leia em `00-Sistema/AGENTS.md` quais camadas estão declaradas como
acionáveis (as que contêm trabalho em aberto, tipicamente `03-`, `04-`, `11-` e `12-`).

Para cada uma, procure:

| Fonte | O que procurar |
|---|---|
| Pastas acionáveis | páginas com `status` de trabalho em aberto (`em-andamento`, `rodando`, `priorizado`, `em-desenvolvimento`...) segundo o `types.yaml` |
| `11-Inbox-Demandas/` | cards com `status: nova` — e **destaque** os com mais de 7 dias |
| `12-Reunioes/` | `status: agendada` com `data` de hoje ou já vencida sem registro |
| Último daily com conteúdo (ontem ou o último dia trabalhado) | itens `- [ ]` não marcados em `## ⏭️ Pendências / próximo passo` — **esta é a fonte primária**, o que ficou pendente é o que abre o dia |
| Últimos dailies | linhas em `## 🐛 Bloqueios` ainda sem resolução |
| Daily de hoje | entradas ainda não processadas em `## 📥 Inbox rápido` |
| Tasks | linhas `- [ ]` com `📅` vencido ou de hoje, em qualquer página |

Com o Obsidian aberto: `obsidian tasks daily todo` e `obsidian search query="status: nova"`.
Sem ele: `Grep` por `status:` e por `- [ ] ` nas pastas relevantes.

### Passo 3 — Cortar em 3

Escolha **exatamente três** prioridades. O corte é o valor da skill; uma lista de quinze itens
é o mesmo que nenhuma lista. Critério de desempate, nesta ordem:

1. bloqueia outra pessoa ou outra frente;
2. tem prazo vencido ou vencendo hoje;
3. está parado há mais tempo.

### Passo 4 — Devolver o briefing

```
📅 {dia da semana}, {DD de mês de AAAA}

🎯 As 3 de hoje
  1. {item} — {por que é a 1ª} → [[Página]]
  2. {item} — {por quê} → [[Página]]
  3. {item} — {por quê} → [[Página]]

⏳ Também está aberto
  • {N} demandas sem triagem ({M} há mais de 7 dias)
  • {N} reuniões agendadas sem registro pós
  • {N} itens no inbox rápido de hoje

No que vamos trabalhar?
```

Preencha `## 🎯 Foco do dia` do daily com os três itens (máximo 3 — é uma regra do template,
não uma sugestão). Se o usuário responder algo diferente, **atualize o foco** para refletir a
escolha real dele.

### Passo 5 — Terminar com a pergunta

Sempre devolva o turno com *"No que vamos trabalhar?"*. Esta skill não decide sozinha o que fazer.

### Passo 6 — Manter o diário durante o dia (não é opcional)

Abrir o dia é o começo, não o fim. Ao longo da sessão, sem esperar pedido:

| Quando | Onde gravar no daily de hoje |
|---|---|
| Uma tarefa foi concluída | `## ✅ O que fiz` — uma linha, com o wikilink do que foi tocado |
| Uma decisão foi tomada | `## 🧭 Decisões tomadas` — decisão + o porquê em uma frase |
| Algo ficou por fazer | `## ⏭️ Pendências / próximo passo` — `- [ ] o que falta 📅 YYYY-MM-DD [[Página]]`, com a data em que volta à mesa |
| Alguma página foi criada ou alterada | `## 🔗 Páginas tocadas` |
| Um fato solto apareceu na conversa | `## 📥 Inbox rápido` — via captura passiva (`vault-captura`) |

**Nunca encerre uma sessão de trabalho deixando pendência só na conversa.** Pendência que não virou
linha `- [ ]` com data no diário é pendência que o vault não enxerga — e o ponto da camada de
diário é exatamente esse: o vault saber o que falta, e não só o que já se sabe.

---

## O que registrar no log

Abrir o dia **não gera entrada em `log.md`** — seria ruído diário sem informação. O daily já é o
registro.

Exceção: se durante a varredura você encontrar uma **anomalia estrutural** (demanda com mais de
7 dias sem triagem, reunião realizada há mais de 24h sem transcrição vinculada), aí sim apenda:

```markdown
## [YYYY-MM-DD] nota | diário — {N} pendências estruturais detectadas

{lista dos itens e o veto correspondente}
```
