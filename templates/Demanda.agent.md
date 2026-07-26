---
type: demanda
status: nova
tags: [demanda]
created: YYYY-MM-DD
updated: YYYY-MM-DD
solicitante:
frente:
prioridade:
organizacao:
prazo:
card-resultante:
---

# {{titulo}}

> [!info] Entrada
> Pedido de {[[Solicitante]]} em {YYYY-MM-DD}, por {canal}.

## Pedido textual (na íntegra)

> [!quote] Transcrição literal — não interpretar, não resumir
>

## Interpretação

{o que eu entendi que está sendo pedido}

## Perguntas para o solicitante

- [ ]

---

## Triagem

| Campo | Valor |
|---|---|
| Frente | |
| Tipo de card derivado | |
| Prioridade | |
| Decisão | {ACEITAR / NEGOCIAR ESCOPO / REJEITAR / ENFILEIRAR} |
| Motivo | |
| Data da triagem | YYYY-MM-DD |

### Card resultante

- [[ ]]

---

## Histórico

| Data | Evento |
|---|---|
| YYYY-MM-DD | Demanda registrada |

<!--
AGENTE — vetos deste tipo:
  V-INBOX-01  sem `solicitante` no frontmatter → não pode ser triada
  V-INBOX-02  sem "Pedido textual (na íntegra)" preenchido → sem fonte literal, vira interpretação
  V-INBOX-03  decisão ACEITAR sem `card-resultante` linkado → o fluxo cai no vazio
  V-INBOX-04  status `nova` há mais de 7 dias → triagem atrasada

Regras do inbox:
  - Fluxo unidirecional: uma vez triada, a demanda NUNCA volta para `nova`.
  - Append-only: demanda rejeitada FICA aqui, com o motivo registrado. Nunca apagar.
  - O "Pedido textual" é transcrição literal do que a pessoa escreveu ou falou. Se você
    parafraseou, a seção está errada.
  - Nome do arquivo: YYYY-MM-DD - {Assunto} - {Solicitante}.md
Remova este comentário.
-->
