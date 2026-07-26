---
name: vault-contexto
description: Carrega tudo que o vault sabe sobre uma entidade (pessoa, organização, projeto, produto, cliente, processo) seguindo backlinks em vez de pastas fixas, e devolve um briefing acionável em 6 campos. Use quando o usuário disser "me atualiza sobre X", "contexto de X", "o que sei sobre X", "briefing do projeto X", "vou falar com fulano" ou antes de qualquer reunião ou decisão sobre uma entidade.
---

# vault-contexto — briefing de qualquer entidade

Funciona para **qualquer `type` do vault**. Não é uma skill de "cliente" nem de "projeto" — é
*"carregue tudo que o vault sabe sobre X e me devolva algo acionável"*.

---

## Quando disparar

- *"me atualiza sobre {X}"*, *"contexto de {X}"*, *"o que a gente sabe sobre {X}"*,
  *"briefing do {X}"*, *"como está o {X}"*.
- Antes de uma reunião com alguém ou sobre algo.
- Antes de uma decisão que envolve uma entidade específica.
- Quando o usuário menciona uma entidade que tem página e claramente perdeu o fio.

---

## Condições que BLOQUEIAM a execução

| ID | Condição | Ação |
|----|----------|------|
| V-CTX-01 | A entidade não tem página no vault | **Não invente o briefing.** Diga que não há página, mostre as menções soltas encontradas em texto plano, e ofereça criar a página via `vault-captura`. |
| V-CTX-02 | Existem múltiplas páginas candidatas com nome parecido | **PARAR e desambiguar.** Liste as candidatas com `type` e `updated`. Nunca escolha sozinho. |
| V-CTX-03 | O briefing exigiria afirmação sem página ou fonte que a sustente | **Corte a afirmação** ou marque-a explicitamente como lacuna. Toda linha do briefing carrega o `[[link]]` que a sustenta. |
| V-CTX-04 | A entidade tem página mas todos os dados estão com `updated` há mais de 90 dias | **Entregue o briefing com aviso de obsolescência** no topo. Não apresente dado velho como corrente. |

Esta skill é **somente leitura**. Ela nunca cria nem edita página — exceto o arquivamento
opcional do passo 6, que só acontece a pedido do usuário.

---

## Procedimento

### Passo 1 — Resolver a entidade

1. Busca exata pelo nome do arquivo.
2. Busca por `aliases` no frontmatter.
3. Busca em texto (`obsidian search query="{nome}"` ou `Grep`).

Com o Obsidian aberto, `obsidian read file="{nome}"` resolve como wikilink e é o caminho mais
direto. Se a CLI não estiver disponível, leia o arquivo direto — o resultado é idêntico.

### Passo 2 — Seguir o grafo, não as pastas

Este é o ponto da skill. Colete, nesta ordem:

| Camada | Como obter | Com Obsidian fechado |
|---|---|---|
| a própria página | leitura integral | `Read` |
| **backlinks** (quem aponta para ela) | `obsidian backlinks file="{nome}"` | `Grep` por `[[{nome}` no vault |
| links de saída | wikilinks no corpo da página | leitura |
| menções em texto plano sem wikilink | `obsidian search query="{nome}"` | `Grep` pelo nome literal |
| daily notes que a citam | filtrar backlinks por `07-Diario/` | `Grep` em `07-Diario/` |
| entradas de log | linhas de `log.md` que citam o nome | `Grep` em `log.md` |

Leia integralmente as páginas de primeiro grau. Para as de segundo grau, leia só o frontmatter e
o callout de topo — o suficiente para saber o estado.

### Passo 3 — Montar o briefing em 6 campos

Sempre estes seis, sempre nesta ordem:

```
📌 {Nome da entidade}  ·  type: {tipo}  ·  status: {status}  ·  atualizado em {updated}

1. O QUE É         {1-2 frases}
2. QUEM ESTÁ ENVOLVIDO  {pessoas com papel, como wikilinks}
3. EM QUE ESTÁGIO  {status atual + o que já aconteceu, com datas}
4. ÚLTIMA INTERAÇÃO  {data + o que foi + onde está registrado}
5. PRÓXIMO PASSO   {a ação em aberto, com dono}
6. PRAZO           {data, ou "sem prazo definido"}

🔗 Páginas relacionadas: [[A]] · [[B]] · [[C]]
⚠️ Lacunas: {o que o vault não sabe e provavelmente deveria}
```

Regras de rigor:

- **Toda afirmação carrega o link que a sustenta.** Se não há link, é lacuna, não afirmação.
- Campo sem dado → escreva `—` e liste em "Lacunas". Nunca preencha por inferência.
- Datas explícitas sempre. "Recentemente" não é informação.

### Passo 4 — Sinalizar contradições

Se duas páginas dizem coisas incompatíveis sobre a entidade, mostre as duas versões no briefing
com suas datas, e registre o achado para o `vault-lint` (verificação #1).

### Passo 5 — Fechar com a pergunta

> *"O que você quer fazer com {X} agora?"*

### Passo 6 — Arquivar (opcional, só a pedido)

Se o briefing revelou uma síntese que não existia — uma comparação, um diagnóstico, um mapa —
ofereça salvá-la como página nova via `vault-captura`. Resposta boa não deve morrer no chat.

---

## O que registrar no log

Briefing de leitura **não gera entrada em `log.md`** — consultar não muda o vault.

Duas exceções:

1. O briefing foi arquivado como página nova (passo 6) →
   `## [YYYY-MM-DD] query | {entidade} — briefing arquivado em [[Página]]`
2. O briefing revelou contradição ou lacuna estrutural →
   `## [YYYY-MM-DD] lint | {entidade} — {contradição/lacuna} detectada durante briefing`
