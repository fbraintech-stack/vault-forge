---
name: vault-tldr
description: Fecha a sessão de trabalho — resume decisões, informações novas e próximas ações, salva na pasta certa, apende no log.md e atualiza o documento de retomada RETOMAR-*.md do projeto. Use quando o usuário disser "tldr", "fecha a sessão", "salva o que fizemos", "registra a sessão", "vou parar por aqui", "encerrar", ou quando uma sessão de trabalho relevante terminar.
---

# vault-tldr — fechar a sessão sem perder o fio

> **Escopo.** Esta skill cobre o caso simples: sessão curta, um destino, uma página. Para a
> **sessão longa** — muitas decisões, caminhos descartados, vários agentes, ou risco de salvar
> duas vezes — use a operação canônica `*save` (skill `vault-save`), que destila em cinco
> categorias, mostra o plano antes de escrever e é idempotente. Em divergência de procedimento,
> `vault-save` vence.

Uma sessão de trabalho que termina sem registro custa a próxima sessão inteira em reconstrução de
contexto. Esta skill converte a conversa em três artefatos: uma **página**, uma **entrada de log**
e um **ponteiro de retomada**.

---

## Quando disparar

- O usuário diz: *"tldr"*, *"fecha a sessão"*, *"salva o que a gente fez"*, *"vou parar por aqui"*,
  *"encerrar"*, *"registra isso"*.
- Uma sessão de trabalho relevante terminou (entrega concluída, decisão fechada, bloqueio
  resolvido) — dispare **sem esperar o pedido**.
- Antes de uma troca de contexto grande (mudar de projeto, limpar histórico).

---

## Condições que BLOQUEIAM a execução

| ID | Condição | Ação |
|----|----------|------|
| V-TLDR-01 | A sessão não produziu decisão, informação nova nem ação pendente | **VETO** — não crie página de "conversamos sobre X". Páginas vazias poluem o índice e viram órfãs no `vault-lint`. Apenas confirme que não há o que registrar. |
| V-TLDR-02 | Não existe `log.md` | **VETO** — o vault está incompleto. Criar via `vault-setup`/`vault-schema` antes. |
| V-TLDR-03 | A pasta de destino inferida não existe no `types.yaml` | **VETO** — não crie pasta nova por conta própria. Pergunte ou use o daily. |
| V-TLDR-04 | O resumo conteria afirmação que o agente não consegue rastrear até algo dito na conversa ou lido no vault | **VETO parcial** — corte a afirmação. O resumo registra o que aconteceu, não o que o modelo supõe. |
| V-TLDR-05 | Destino seria dentro de `06-Fontes-Raw/` | **VETO** — resumo de sessão é wiki, nunca fonte. |

---

## Procedimento

### Passo 1 — Resumir em três eixos

Sempre estes três, nesta ordem. Se um estiver vazio, escreva "—" em vez de inventar conteúdo.

1. **Decisões tomadas** — o que foi decidido e **por quê**. O porquê é o que tem validade daqui
   a seis meses.
2. **Informações novas** — sobre pessoas, organizações, projetos, números, ferramentas.
3. **Próximas ações** — cada uma com **dono** e **prazo**. Ação sem dono não é ação.
   Formato: `- [ ] **[[Responsável]]** — {ação} 📅 YYYY-MM-DD`

### Passo 2 — Rotear para a pasta certa

**Leia a tabela de roteamento do `types.yaml`** (campo `pasta:` de cada tipo). Não use tabela
hard-coded nesta skill — o vault de cada usuário tem tipos diferentes.

Heurística de escolha do tipo:

| A sessão foi majoritariamente sobre... | Tipo |
|---|---|
| uma organização / cliente | `organizacao` |
| uma pessoa | `pessoa` |
| um trabalho com começo, meio e fim | `projeto` |
| um jeito de fazer algo, repetível | `processo` |
| uma escolha técnica ou estratégica com alternativas | `decisao` (ADR) |
| uma ideia atemporal, transferível | `conceito` |
| nada disso / conversa mista | fica no **daily de hoje**, seção `## ✅ O que fiz` |

### Passo 3 — Escrever a página

- Página nova → template `.agent.md` do tipo, placeholders `YYYY-MM-DD` resolvidos.
- Página existente → acrescentar uma seção datada; **não** sobrescrever o histórico.
- Nomenclatura de arquivo: sem acentos, `YYYY-MM-DD` quando for datado.
- Inserir wikilinks para toda entidade mencionada que tenha página.

### Passo 4 — Apender no `log.md`

Obrigatório, mesmo quando o conteúdo foi só para o daily.

### Passo 5 — Atualizar o `RETOMAR-{projeto}.md`

O ponteiro de retomada entre sessões. Regras:

- Vive na **raiz do projeto/vault**, um por projeto.
- Se já existe → a sessão nova entra **no topo** (ordem cronológica reversa).
- Se não existe → criar como `RETOMAR-{nome-do-projeto}.md`.
- Cada bloco de sessão:

  ```markdown
  ## 📍 Sessão YYYY-MM-DD — {título}

  > [!success] TL;DR
  > {uma frase} — registro primário em [[{página}]] / `log.md`

  **O que foi feito**
  - …

  **Decisões (e por quê)**
  - …

  **Arquivos criados/alterados**
  - `caminho/arquivo.md`

  **Pendências**
  - [ ] …

  **Como retomar:** leia `RETOMAR-{projeto}.md` e continue.
  ```
- O `RETOMAR` é **só um ponteiro**. O registro completo vive no `log.md`, nos dailies e nas
  páginas. Não duplique conteúdo longo aqui.

### Passo 6 — Fechar com a pergunta

> *"Tem mais alguma coisa para registrar antes de fechar?"*

---

## Sessões com múltiplos agentes / pipeline

Se a sessão envolveu vários agentes ou especialistas entregando outputs distintos, além do
`RETOMAR` (que é resumo executivo), salve o **detalhe de cada agente em arquivo separado**:

1. subpasta `pipeline/` (ou `agentes/`) dentro do projeto;
2. um arquivo por fase, numerado: `01-{fase}-{agente}.md`, `02-...`;
3. cada arquivo com o output **completo** daquele especialista — tabelas, dados, frameworks;
4. um `00-INDICE.md` listando os arquivos e o que cada um contém.

Motivo: o `RETOMAR` serve para retomar rápido; os arquivos por agente servem para consultar a
fundo o raciocínio depois. O resumo sozinho perde o detalhe.

---

## O que registrar no log

```markdown
## [YYYY-MM-DD] decision | {contexto} — {o que mudou}

{1-3 frases}. Decisões: {lista curta}. Páginas tocadas: [[A]], [[B]].
Pendências: {N} ações com dono e prazo. Retomada: `RETOMAR-{projeto}.md`.
```

Use o tipo `decision` quando houve decisão; `nota` quando foi só registro; `build` quando a
sessão produziu artefato (código, página de vendas, script).
