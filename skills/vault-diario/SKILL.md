---
name: vault-diario
description: Abre o dia — cria ou lê o daily note de hoje, varre as pastas acionáveis, o inbox rápido e as reuniões com ação pendente, e devolve as 3 prioridades do dia. Use quando o usuário disser "bom dia", "diário", "o que tem para hoje", "abrir o dia", "por onde começo", "meu daily" ou iniciar a primeira sessão do dia no vault.
---

# vault-diario — briefing matinal do vault

Uma skill curta de propósito. Ela **não organiza nada** — só lê o vault e devolve as três coisas
que importam hoje. Organizar é trabalho do `vault-captura` e do `vault-ingest`.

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
| V-DIA-02 | Não existe o template `Daily.agent.md` | **VETO** de criação do daily — criar um daily sem as seções fixas quebra a captura passiva, que escreve em `## 📥 Inbox rápido`. Pedir para rodar `vault-schema`. |
| V-DIA-03 | Já existe daily de hoje **e** ele já tem conteúdo | **Não sobrescrever.** Ler e complementar; nunca recriar. |
| V-DIA-04 | O sistema não sabe a data de hoje com certeza | **VETO** — pergunte a data. Um daily com data errada contamina todo o histórico. |

---

## Procedimento

### Passo 1 — Resolver o daily de hoje

Caminho: `07-Diario/YYYY-MM-DD.md`.

- **Existe** → ler integralmente.
- **Não existe** → criar a partir de `00-Sistema/Templates/Daily.agent.md`, substituindo os
  placeholders `YYYY-MM-DD` pela data real. Nunca copie a variante `Daily.md` (ela contém macros
  Templater que só o Obsidian resolve).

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
| Daily de ontem | itens não marcados em `## Amanhã` |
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
