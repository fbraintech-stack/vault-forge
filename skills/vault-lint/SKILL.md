---
name: vault-lint
description: Health-check executável do vault — roda 7 verificações reais (contradições, páginas órfãs, conceitos sem página, cross-references faltando, frontmatter fora do types.yaml, lacunas de dados e afirmações desatualizadas), reporta cada achado com caminho de arquivo e próximo passo, e apenda a issue no log.md. Use quando o usuário disser "lint", "health check", "o vault está bagunçado", "audita o vault", "tem link quebrado", ou como rotina mensal.
---

# vault-lint — a única defesa contra entropia

Um vault sem manutenção apodrece de forma previsível: páginas soltas, afirmações que se
contradizem, conceitos citados cem vezes que nunca viraram nota. Esta skill **executa** as sete
verificações — não as descreve.

> **Princípio:** o lint **detecta e propõe**. Ele **não corrige sozinho**, exceto nas correções
> triviais explicitamente marcadas abaixo, e mesmo essas só depois de aprovação em lote.

---

## Quando disparar

- O usuário diz: *"lint"*, *"health check"*, *"audita o vault"*, *"o vault tá bagunçado"*,
  *"tem link quebrado?"*.
- Cadência recomendada: **mensal**, ou a cada ~20 ingests.
- Depois de uma migração, renomeação de pasta ou mudança no `types.yaml`.
- Antes de entregar o vault para outra pessoa.

---

## Condições que BLOQUEIAM a execução

| ID | Condição | Ação |
|----|----------|------|
| V-LINT-01 | Não existe `00-Sistema/types.yaml` | **VETO** — sem contrato de tipos não há o que validar na verificação #5. Rodar `vault-schema` antes. |
| V-LINT-02 | `types.yaml` é YAML inválido | **VETO** — o lint reportaria falso positivo em todas as páginas. Corrigir o schema primeiro. |
| V-LINT-03 | O usuário pediu correção automática em massa sem revisar os achados | **VETO** — o lint propõe, o humano aprova. Correção cega em contradição ou stale claim destrói informação. |
| V-LINT-04 | Vault com menos de 10 páginas | **Alerta** — as verificações #2 (órfãs) e #3 (conceitos) dão ruído em vault novo. Rodar só #5 e #7. |
| V-LINT-05 | Um achado exigiria editar arquivo em `06-Fontes-Raw/` | **VETO** — camada imutável. O achado vira nota de divergência na wiki, nunca correção na fonte. |

---

## Preparação (roda uma vez, antes das 7 verificações)

Monte três estruturas em memória. Todas as verificações consomem delas.

1. **Inventário de páginas** — todo `.md` do vault, exceto `06-Fontes-Raw/` (imutável),
   `00-Sistema/Templates/` e `.obsidian/`. Para cada uma: caminho, nome-base,
   frontmatter parseado, `updated`, `aliases`.
2. **Mapa de links** — para cada página, os wikilinks de saída (`[[...]]`, `[[...|...]]`,
   `[[...#...]]`, `![[...]]`) e, invertendo o mapa, os de entrada.
3. **Contrato de tipos** — `00-Sistema/types.yaml` parseado.

Comandos:

```powershell
# Windows — inventário
Get-ChildItem -Recurse -Filter *.md |
  Where-Object { $_.FullName -notmatch '06-Fontes-Raw|00-Sistema\\Templates|\.obsidian' }
```
```bash
# Unix — inventário
find . -name '*.md' -not -path './06-Fontes-Raw/*' \
  -not -path './00-Sistema/Templates/*' -not -path './.obsidian/*'
```

Use a ferramenta `Grep` para extrair links (`\[\[([^\]|#]+)`) — é mais rápido e portável que
montar o regex em shell. Com o Obsidian aberto, `obsidian backlinks file="X"` dá o mapa de
entrada pronto, mas **não dependa disso**: o lint precisa rodar com o app fechado.

---

## As 7 verificações

### 1. Contradições

**O que procurar:** duas páginas afirmando coisas incompatíveis sobre a mesma entidade.

**Como executar:**
1. Agrupe as páginas por entidade citada (via mapa de links + nome no título).
2. Dentro de cada grupo, extraia as **afirmações factuais tipadas**: números, datas, status,
   valores de campo de frontmatter, papéis de pessoas.
3. Compare pares. Sinalize quando o mesmo campo tem valores diferentes sem que uma das páginas
   declare a mudança (`last_change:` ou callout de divergência).
4. Priorize colisões em: `status`, datas de prazo, valores numéricos, `papel`, `owner`.

**Saída por achado:**
```
[1] CONTRADIÇÃO  ·  03-Operacoes/Processos/Atendimento.md  ×  12-Reunioes/2026-05-04 - Alinhamento.md
    campo: owner-atual → "equipe A" (atualizada 2026-03-01) × "equipe B" (2026-05-04)
    proposta: adotar "equipe B" (mais recente) e inserir callout de divergência nas duas páginas
```
**Correção automática:** ❌ nunca. Só o humano decide qual versão vale.

---

### 2. Páginas órfãs

**O que procurar:** páginas sem nenhum backlink.

**Como executar:** para cada página do inventário, contar entradas no mapa invertido.
Órfã = zero links de entrada.

**Exclusões obrigatórias** (não são órfãs por natureza):
`index.md`, `log.md`, `RETOMAR-*.md`, `00-Sistema/**`, `07-Diario/**` (dailies são folhas por
design), `09-Panoramas/**`, `11-Inbox-Demandas/README.md`.

**Saída por achado:**
```
[2] ÓRFÃ  ·  05-Conhecimento/Cadencia de Reuniao.md  (criada 2026-02-11, 0 backlinks)
    proposta: linkar a partir de [[Processo de Alinhamento]] — ou arquivar
```
**Correção automática:** ❌ — mas ofereça as 2-3 páginas mais plausíveis para o link, com base
em sobreposição de tags e menções em texto plano.

---

### 3. Conceitos sem página

**O que procurar:** termo que aparece muitas vezes no vault e nunca virou nota.

**Como executar:**
1. Extraia candidatos: sequências capitalizadas de 1-3 palavras, siglas de 2-6 letras maiúsculas,
   e termos dentro de `**negrito**` e `==realce==`.
2. Descarte: nomes de arquivo existentes e seus `aliases`, meses, dias da semana, stopwords,
   nomes de ferramentas triviais.
3. Conte ocorrências **em páginas distintas** (não ocorrências totais — isso evita que uma página
   repetitiva crie falso positivo).
4. **Limiar: aparece em ≥ 3 páginas distintas e não tem página própria.**

**Saída por achado:**
```
[3] CONCEITO SEM PÁGINA  ·  "janela de medição"  (7 ocorrências em 4 páginas)
    onde: 03-Operacoes/Processos/A.md, .../B.md, 05-Conhecimento/KPI.md, 07-Diario/2026-06-02.md
    proposta: criar stub em 05-Conhecimento/Janela de Medicao.md (template Conceito)
```
**Correção automática:** ⚠️ **permitida em lote, após aprovação** — criar os stubs a partir de
`Conceito.agent.md` com o campo `status: rascunho` e o corpo listando as páginas de origem.

---

### 4. Cross-references faltando

**O que procurar:** entidade que **tem página** sendo citada em texto plano, sem wikilink.

**Como executar:**
1. Monte o vocabulário: nome-base de toda página + todos os `aliases`.
2. Para cada página, busque cada termo do vocabulário em texto corrido.
3. Ignore ocorrências que já estão dentro de `[[...]]`, de bloco de código (``` e `inline`),
   de URL, de frontmatter, ou dentro do título da própria página.
4. Ignore termos com menos de 4 caracteres (ruído).

**Saída por achado:**
```
[4] CROSS-REF FALTANDO  ·  12-Reunioes/2026-06-10 - Kickoff.md  linha 34
    "...alinhado com a equipe de suporte..."  →  existe [[Equipe de Suporte]]
    proposta: inserir wikilink
```
**Correção automática:** ✅ **permitida em lote, após aprovação** — é a única correção realmente
segura, porque `[[X]]` renderiza igual a `X` e o Obsidian rastreia renomeações. Ainda assim,
mostre a lista completa antes de aplicar, e **não** aplique dentro de citações literais
(`> [!quote]`, blocos de transcrição) — ali o texto é registro, não prosa.

---

### 5. Frontmatter fora do contrato

**O que procurar:** páginas que não obedecem ao `types.yaml`.

**Como executar** — para cada página da wiki, cinco sub-checagens:

| # | Checagem | Severidade |
|---|---|---|
| 5a | tem bloco de frontmatter | 🔴 crítica — sem frontmatter a página é invisível em todo `.base` |
| 5b | tem `type`, e o `type` existe no `types.yaml` | 🔴 crítica |
| 5c | tem todos os campos `obrigatorios` do seu tipo | 🟡 média |
| 5d | `status` pertence ao vocabulário do tipo | 🟡 média |
| 5e | `created`/`updated` no formato `YYYY-MM-DD` e não contêm macro Templater (`<%`) | 🔴 crítica |

> A sub-checagem **5e** existe por um defeito real e recorrente: templates que usam
> `created: <% tp.date.now("YYYY-MM-DD") %>` como valor de frontmatter só funcionam quando a nota
> é criada **dentro** do Obsidian. Quando um agente cria a página, a macro é gravada
> literalmente, o frontmatter fica inválido e os `.base` não conseguem ordenar por data.
> Por isso o kit mantém variantes `.agent.md`. Se o lint achar `<%` em página de conteúdo,
> é sinal de que alguém usou o template errado.

**Saída por achado:**
```
[5] FRONTMATTER  ·  04-Entregas/Projetos/Migracao.md
    5d: status "andamento" não pertence a projeto (esperado: rascunho|ativo|pausado|concluido|arquivado)
    5e: created = "<% tp.date.now(\"YYYY-MM-DD\") %>" — macro não resolvida
    proposta: status → "ativo"; created → 2026-04-18 (data de criação do arquivo no disco)
```
**Correção automática:** ⚠️ permitida para **5e** (resolver a macro usando a data de criação do
arquivo) e para campos obrigatórios ausentes com valor derivável (`created`, `updated`).
❌ nunca para `type` e `status` — esses exigem julgamento.

---

### 6. Lacunas de dados

**O que procurar:** afirmação relevante sem fonte, que mereceria pesquisa ou confirmação.

**Como executar:** varra por marcadores de incerteza e por campos vazios contratuais:

1. Padrões de linguagem: "acho que", "provavelmente", "a confirmar", "TBD", "???", "estimado",
   "aproximadamente" — quando aplicados a número, data ou decisão.
2. Campos obrigatórios do tipo preenchidos com placeholder (`—`, `TBD`, `{...}`, vazio).
3. Páginas de tipo `decisao` sem a seção "Alternativas consideradas" preenchida.
4. Páginas de `reuniao` com `status: realizada` e `transcricao_link` vazio há mais de 24h.
5. Números apresentados sem nenhum wikilink de fonte na mesma seção.

**Saída por achado:**
```
[6] LACUNA  ·  04-Entregas/Produtos/Curso Base.md  §Precificação
    "o ticket deve ficar por volta de {valor}, a confirmar" — sem fonte, desde 2026-03-04
    proposta: confirmar com o responsável e registrar via vault-captura
```
**Correção automática:** ❌ — lacuna se resolve com informação, não com edição.

---

### 7. Stale claims (afirmações desatualizadas)

**O que procurar:** afirmação superada por informação mais recente em outro lugar do vault.

**Como executar:**
1. Ordene por `updated`/`file.mtime` toda página que fala da mesma entidade.
2. Para cada par (antiga, recente) que compartilha entidade, compare os campos tipados
   (status, datas, números, papéis).
3. Sinalize quando a **antiga** afirma algo que a **recente** contradiz — a diferença para a
   verificação #1 é a direção temporal: aqui há uma versão claramente mais nova.
4. Some duas heurísticas independentes de obsolescência:
   - página com `status` de trabalho em aberto e `updated` há mais de 90 dias;
   - prazo (`prazo`, `data-fim`, `📅`) já vencido com `status` ainda em aberto.

**Saída por achado:**
```
[7] STALE  ·  01-Organizacoes/Fornecedor Alfa.md  (updated 2026-01-22)
    afirma status "em negociação"; [[2026-05-30 - Fechamento]] registra contrato assinado
    proposta: atualizar status → "ativo", updated → hoje, e linkar a reunião
```
**Correção automática:** ❌ para o conteúdo; ⚠️ permitida apenas para atualizar `updated` depois
que o humano confirmar a correção do conteúdo.

---

## Formato do relatório

```
🩺 LINT — {vault}  ·  {YYYY-MM-DD}  ·  {N} páginas analisadas

  1. Contradições .............. {N}  🔴
  2. Páginas órfãs ............. {N}  🟡
  3. Conceitos sem página ...... {N}  🟢
  4. Cross-refs faltando ....... {N}  🟢  (corrigível em lote)
  5. Frontmatter fora do contrato {N}  🔴  ({M} corrigíveis em lote)
  6. Lacunas de dados .......... {N}  🟡
  7. Stale claims .............. {N}  🔴

  Saúde geral: {✅ saudável | ⚠️ atenção | 🔴 precisa de manutenção}

[achados detalhados, agrupados por verificação, no formato mostrado acima]

Correções em lote disponíveis: {N} cross-refs, {M} macros não resolvidas, {K} stubs de conceito.
Aplico? (sim / só as cross-refs / não)
```

Critério de saúde geral: 🔴 se houver qualquer achado crítico (#1, #5a/5b/5e, #7);
⚠️ se houver mais de 5 achados médios; ✅ caso contrário.

---

## O que registrar no log

Sempre, mesmo quando o vault está limpo — o histórico de lints mostra se a entropia está
crescendo ou caindo.

```markdown
## [YYYY-MM-DD] lint | {N} achados em {M} páginas — saúde {✅|⚠️|🔴}

Contradições {n} · órfãs {n} · conceitos sem página {n} · cross-refs {n} ·
frontmatter {n} · lacunas {n} · stale {n}.

Corrigido nesta rodada: {o que foi aplicado em lote}.
Próximos passos propostos:
1. …
2. …
```

A entrada de log **deve** conter os próximos passos propostos. Um lint que só reporta números
não gera manutenção.
