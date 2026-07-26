---
type: decisao
status: proposta
tags: [decisao]
created: YYYY-MM-DD
updated: YYYY-MM-DD
decisores: []
data-decisao:
escopo:
decisao-substitui:
decisao-substituida-por:
---

# {{titulo}}

> [!success] Decisão
> **{a escolha, em uma frase}** — decidido em {YYYY-MM-DD} por {[[decisores]]}.

## Contexto

{o que estava acontecendo que obrigou a decidir. Sem isso, a decisão parece arbitrária daqui a
seis meses.}

## Forças em jogo

-
-

## Alternativas consideradas

| # | Alternativa | A favor | Contra | Por que não foi escolhida |
|---|---|---|---|---|
| 1 | | | | — **escolhida** |
| 2 | | | | |
| 3 | | | | |

## Decisão

## Consequências

**Esperadas (positivas):**
-

**Aceitas (custos que assumimos de olhos abertos):**
-

**A monitorar:**
- [ ] {sinal que indicaria que a decisão foi errada} — revisar em 📅 YYYY-MM-DD

## O que teria que mudar para revermos isso

-

## Páginas relacionadas

- [[ ]]

<!--
AGENTE:
- Registro de decisão (ADR) é IMUTÁVEL no espírito: decisão errada não se apaga nem se reescreve.
  Ela vira `status: substituida` e ganha `decisao-substituida-por: "[[Nova Decisão]]"`.
  A nova decisão preenche `decisao-substitui` apontando de volta.
- "Alternativas consideradas" com uma linha só é sinal de que não houve decisão — houve
  execução. Nesse caso, use outro tipo de página.
- `decisores` é lista de wikilinks entre aspas.
- `status`: proposta → aceita | rejeitada; depois pode virar substituida | revogada.
Remova este comentário.
-->
