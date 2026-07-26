---
type: resumo-semana
status: gerado
tags: [resumo-semana]
created: YYYY-MM-DD
updated: YYYY-MM-DD
semana-iso: YYYY-W##
data-inicio: YYYY-MM-DD
data-fim: YYYY-MM-DD
total-entradas-log:
---

# Resumo da semana YYYY-W##

> [!info] Janela
> {YYYY-MM-DD} a {YYYY-MM-DD} · {N} entradas no `log.md`

## Estatísticas

| Tipo de entrada | Quantidade |
|---|---|
| ingest | |
| capture | |
| decision | |
| build | |
| query | |
| lint | |
| nota | |

## Entradas por tipo

### decision

-

### ingest

-

### build

-

## Pendências da semana

- [ ]

## Próximas prioridades

1.
2.
3.

## Log

<!-- entradas brutas de log.md da janela, em ordem cronológica -->

<!--
AGENTE / SCRIPT:
- Nome do arquivo: YYYY-W##.md (semana ISO, ## com dois dígitos), em 07-Diario/Resumos/.
- O parser do log.md DEVE usar a regex `##\s+\[(\d{4}-\d{2}-\d{2})\]\s+([\w-]+)\s+\|\s+(.+)`.
  Usar `(\w+)` em vez de `([\w-]+)` trunca silenciosamente tipos com hífen
  (`processa-inbox`, `resumo-semana`) — é um defeito conhecido, não repita.
- Cinco guardrails obrigatórios ao gerar por script:
    1. idempotência   — rodar duas vezes não corrompe
    2. logging        — apender no log.md ao final
    3. manual escape  — flag --dry-run / -DryRun que mostra sem escrever
    4. audit trail    — backup do arquivo anterior com timestamp antes de sobrescrever
    5. failure mode   — exit code != 0 com mensagem "VETO:" quando a pré-condição falha
- Gravar em UTF-8 sem BOM.
Remova este comentário.
-->
