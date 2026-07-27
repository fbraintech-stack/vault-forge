---
title: Convenções — nomenclatura, marcação e registro
tipo: doc-convencoes
publico-alvo: agente de IA que escreve dentro de um vault Memex
---

# 04 — Convenções

> **O que é este arquivo.** As regras de forma: como nomear arquivos, escrever datas, montar wikilinks, aplicar tags, usar callouts, registrar no log e redigir o índice.
> **Quando ler.** Antes de escrever a primeira página, e sempre que houver dúvida de formato.
> **Por que importa.** Convenção quebrada aqui não dá erro — quebra o parse do resumo semanal, some das visões filtradas e desaparece do grafo. As falhas deste documento são todas **silenciosas**.

---

## 1. Nomenclatura de arquivos

### 1.1 Regras gerais

| Regra | Correto | Errado |
|---|---|---|
| PascalCase com espaços | `Clinica Zona Norte.md` | `clinica_zona_norte.md` |
| **Sem acentos no nome do arquivo** | `Automacoes/`, `Integracoes/` | `Automações/` |
| Sem sufixos redundantes | `Processo de Agendamento.md` | `Processo de Agendamento - nota.md` |
| Datas sempre `YYYY-MM-DD` | `2026-03-04` | `04/03/2026`, `04-03-2026` |
| Subpastas em PascalCase com hífens | `Paginas-de-Vendas/` | `paginas de vendas/` |

> **Por que sem acento no nome:** compatibilidade com URLs, git e ferramentas de linha de comando em sistemas mistos. **O conteúdo é totalmente acentuado**; só o nome do arquivo não é. Essa assimetria é deliberada.

### 1.2 Padrões por tipo

| Tipo | Padrão | Exemplo (fictício) |
|---|---|---|
| Daily | `YYYY-MM-DD.md` — **plano, sem subpasta por ano** (ver seção 2) | `2026-03-04.md` |
| Resumo semanal | `YYYY-W##.md` (semana ISO, 2 dígitos) | `2026-W10.md` |
| Fonte datada | `YYYY-MM-DD - {Origem} - {Assunto} ({formato}).md` | `2026-03-04 - Reuniao de Alinhamento - Fluxo de Agendamento (transcricao).md` |
| Reunião | `YYYY-MM-DD - {Tipo} {Participantes} ({assunto}).md` | `2026-03-04 - Alinhamento Coordenacao + Consultoria (fluxo de agendamento).md` |
| Demanda | `YYYY-MM-DD - {Assunto} - {Solicitante}.md` | `2026-03-04 - Automatizar Confirmacao de Consulta - Coordenacao Zona Sul.md` |
| Entidade / pessoa / conceito | Nome próprio da coisa | `Rede de Clinicas Aurora.md` |
| Retomada | `RETOMAR-{projeto}.md` | `RETOMAR-integracao-agenda.md` |

**Regra de nome único:** antes de criar, verificar se já existe página com o mesmo nome ou sinônimo próximo. Duplicata de entidade é o defeito mais caro de consertar — ela fragmenta o grafo em dois pedaços que nunca mais se juntam sozinhos.

---

## 2. Datas

- Formato único em todo o vault: **`YYYY-MM-DD`**. Em frontmatter, em nome de arquivo, em texto corrido, no log.

> 🔒 **Para as dailies, esse formato é requisito funcional — não preferência estética.**
>
> O formato de data configurado em `daily-notes.json` deve ser **`YYYY-MM-DD`, plano, sem prefixo de pasta**. Com formato que embute pastas (`YYYY/YYYY-MM-DD`, `YYYY/MMMM/YYYY-MMM-DD`), há relato de que os comandos **`Daily notes: Open previous/next daily note` somem do Command Palette** — e como o diário é obrigatório neste kit, perder a navegação nativa entre dias não é detalhe cosmético.
>
> Quem quiser dailies separadas por ano em subpastas está trocando a navegação nativa por organização de pastas. **Não precisa dessa troca:** o agrupamento por ano e mês vem do `.base` de navegação temporal, sem tocar no formato. Ver `05-stack-e-plugins.md`, seção 4b.
>
> ❓ **Não verificado:** se o bug ainda ocorre no Obsidian 1.12.7. Relato no *Bug graveyard* do fórum oficial, sem status de resolução. A regra é conservadora.
- Hora, quando necessária: **`HH:MM`** em 24h.
- Semana: **ISO**, `YYYY-W##` (`##` sempre com dois dígitos: `2026-W07`, não `2026-W7`).
- Datas relativas ("semana passada", "ontem") **nunca** entram em página-wiki — resolva para a data absoluta antes de escrever. Página é lida meses depois; "ontem" não sobrevive.

---

## 3. Wikilinks

### 3.1 Regras

1. **Sempre** que mencionar uma entidade que tem página, usar `[[Nome]]`. Entidade citada em texto plano é invisível no grafo — é o achado nº 5 do `*lint`.
2. Exibição customizada: `[[Nome|texto exibido]]`. Uso sistemático para papéis: `[[Ana Ribeiro|Ana (coordenação)]]`.
3. Apontar para seção: `[[Nome#Título da Seção]]`.
4. Âncora de bloco para trechos citáveis: `^id-do-bloco` no fim da linha; referência com `[[Nome#^id-do-bloco]]`.
5. **Em frontmatter, wikilinks vão entre aspas:**
   ```yaml
   transcricao_link: "[[2026-03-04 - Reuniao de Alinhamento (transcricao)]]"
   participantes: ["[[Ana Ribeiro]]", "[[Marcos Lima]]"]
   ```
   Sem aspas, o parser de YAML quebra.

### 3.2 Política de linkagem

- **Primeira menção** de uma entidade em cada página → wikilink. Menções seguintes na mesma página → opcional (texto plano é aceitável para não poluir a leitura).
- **Bidirecionalidade:** ao criar página nova, garantir ao menos um link **de entrada** a partir de uma página existente. Página sem backlink já nasce órfã.
- **Não linkar** conceitos genéricos que nunca terão página ("processo", "reunião", "cliente" no sentido comum).

---

## 4. Taxonomia de tags

### 4.1 O padrão

Duas classes de tag:

**(a) Tags de tipo — planas, espelham o `type:` do frontmatter.**
```
#empresa  #pessoa  #projeto  #processo  #conceito  #fonte  #reuniao  #demanda
```

**(b) Tags dimensionais — hierárquicas, no formato `#{dimensão}/{valor}`.**
```
#frente/operacoes        #frente/marketing
#unidade/zona-norte      #unidade/zona-sul
#produto/plano-basico
```

A convenção é **extensível por dimensão nova**, nunca por tag solta. Se precisar marcar uma nova faceta, crie uma dimensão (`#canal/…`, `#fase/…`) e **declare-a no schema** — não invente uma tag plana avulsa.

### 4.2 Regras

| Regra | Detalhe |
|---|---|
| Sem acento | `#operacoes`, não `#operações` |
| Minúsculas, hífen como separador | `#pagina-de-vendas` |
| Valor de dimensão em slug | `#unidade/zona-norte` |
| Tag de tipo espelha o frontmatter | Se `type: processo`, a tag é `#processo` |
| Toda dimensão nova é declarada no schema | Dimensão não declarada é achado de `*lint` |

### 4.3 O que é genérico e o que é do projeto

| Elemento | Classe |
|---|---|
| O padrão `#{dimensão}/{valor}` | Genérico — replicar sempre |
| A dimensão `#frente/*` | Genérica em conceito; **valores** derivados das frentes do projeto |
| Dimensões de entidade (`#unidade/*`, `#cliente/*`) | Totalmente derivadas do projeto |
| Tags de tipo | Derivadas dos templates criados |

---

## 5. Callouts — semântica fixa

Callouts não são decoração. Cada um tem significado contratual, e o `*lint` procura por eles.

| Callout | Uso obrigatório |
|---|---|
| `> [!info]` | Resumo/identificação no topo da página. Praticamente todo template abre com um. |
| `> [!warning]` | **Divergência entre fonte e wiki** · ponto de dor · pendência de definição |
| `> [!success]` | Decisão tomada · evento realizado · conclusão positiva |
| `> [!todo]` | Status atual em andamento · item agendado |
| `> [!question]` | Pergunta em aberto · pauta |
| `> [!quote]` | Resumo em 1 frase de uma fonte · citação literal |

**Formato canônico da divergência** (o mais importante do conjunto):

```markdown
> [!warning] Divergência
> A fonte [[2026-01-10 - Documento de Escopo]] afirma X.
> A fonte [[2026-03-04 - Reuniao de Alinhamento (transcricao)]], mais recente, afirma Y.
> **Resolvido por recência: a wiki sustenta Y.** A afirmação X permanece registrada
> na fonte original e não foi alterada.
```

Note que o callout registra a **resolução**, não apenas o conflito. Callout de divergência sem resolução declarada é um achado de `*lint`.

---

## 6. O formato do `log.md`

### 6.1 O contrato

O cabeçalho do arquivo declara suas próprias regras:

```markdown
> Append-only. Toda operação ganha entrada com prefixo `## [YYYY-MM-DD] {tipo} | <título>`.
> Parseável por linha de comando: grep -E '^## \[' log.md
```

**Formato da entrada:**

```markdown
## [YYYY-MM-DD] {tipo} | {contexto} — {o que mudou}

Um ou mais parágrafos de corpo: o que foi feito, por quê, páginas tocadas.
```

O padrão de título é **`{contexto} — {o que mudou}`**. Título que só diz o contexto ("reunião de alinhamento") é inútil no resumo semanal; ele precisa dizer o que mudou.

Exemplos (fictícios):
```
## [2026-03-04] ingest | Transcricao do alinhamento de marco — fluxo de agendamento remapeado, 8 paginas tocadas
## [2026-03-05] decision | Confirmacao de consulta — decidido usar mensagem automatica em vez de ligacao
## [2026-03-09] resumo-semana | 2026-W10 gerado retroativamente (23 entradas)
```

### 6.2 Regras duras

1. **Append-only.** Nunca editar nem reordenar entradas anteriores. Correção vira entrada nova.
2. **Uma linha `##` por operação.** O corpo pode ter vários parágrafos, mas nunca outro `##`.
3. **Data entre colchetes**, no formato exato. O parser depende disso.
4. **Pipe (`|`) com espaço de cada lado**, separando tipo de título.
5. **Captura passiva não gera entrada.** Só o `*processa-inbox` que a drena.

### 6.3 Por que o formato é rígido

O log é a única estrutura do vault que é lida por **script**, não por LLM. Quebrar o formato quebra o resumo semanal, e o feedback é rápido — a semana simplesmente aparece vazia. A regex de referência é:

```
##\s+\[(\d{4}-\d{2}-\d{2})\]\s+([\w-]+)\s+\|\s+(.+)
```

> ⚠️ Note o `([\w-]+)`. `\w` sozinho **não casa hífen** — tipos como `resumo-semana` seriam truncados silenciosamente. Qualquer implementação nova deve usar a classe com hífen.

---

## 7. O vocabulário de tipos do log — decisão de design

Esta seção documenta uma decisão que vale entender antes de copiar, porque o modelo de referência **errou aqui** e o erro é instrutivo.

### 7.1 O que aconteceu no modelo de referência

O schema declarava **7 tipos canônicos**: `ingest`, `query`, `lint`, `capture`, `processa-inbox`, `decision`, `nota`.

Medição real ao fim de 245 entradas:

| Tipo | Ocorrências | Estava no schema? |
|---|---|---|
| `decision` | 49 | ✅ |
| `build` | 39 | ❌ |
| `capture` | 27 | ✅ |
| `ingest` | 19 | ✅ |
| `nota` | 16 | ✅ |
| `fix` | 14 | ❌ |
| `query` | 7 | ✅ |
| `resumo-semana` | 5 | ❌ |
| `design`, `contrato` | 4 cada | ❌ |
| **~40 tipos ad-hoc** | 1 a 3 cada | ❌ (`deploy`, `plano`, `status`, `milestone`, `pesquisa`…) |

Ou seja: o vocabulário **derivou de 7 para ~50** sem ninguém decidir isso. Dois tipos não previstos (`build`, `fix`) viraram o 2º e o 6º mais frequentes — sinal de que o schema original simplesmente não descrevia o trabalho real.

### 7.2 Os problemas que a deriva causa

| Problema | Efeito prático |
|---|---|
| **Agrupamento inútil** | O resumo semanal agrupa por tipo. Com ~50 tipos, gera 20 seções de 1 item cada. |
| **Impossível filtrar** | "Me mostra todas as decisões" perde tudo que foi registrado como `plano`, `status`, `milestone` |
| **Sem sinal de erro** | Tipo inventado não dá erro em lugar nenhum. A deriva é invisível até alguém medir. |
| **Truncagem silenciosa** | Tipos com hífen quebravam o parser da versão original (§6.3) e sumiam do resumo |

### 7.3 A regra deste kit

> **Núcleo pequeno e travado + extensão declarada explicitamente no schema do projeto.**

**Núcleo travado — 8 tipos, válidos em qualquer vault gerado por este kit:**

| Tipo | Quando usar |
|---|---|
| `ingest` | Fonte raw integrada na wiki |
| `query` | Pergunta respondida a partir da wiki |
| `lint` | Health-check executado |
| `capture` | Captura cirúrgica (`*salva`) ou `*processa-inbox` |
| `decision` | Decisão tomada e registrada |
| `build` | Algo foi construído/entregue |
| `fix` | Correção de algo quebrado |
| `nota` | Registro que não cabe nos anteriores — **e é o único curinga** |

**Extensão:** um projeto pode acrescentar tipos, mas **só declarando-os no `AGENTS.md`**, com uma frase de definição cada. Tipo não declarado é achado de `*lint` — o lint compara os tipos usados no log com a lista declarada e reporta os intrusos.

### 7.4 Por que travar (e por que não travar mais)

**Por que travar:** o valor do log está na **agregação**. Um vocabulário que ninguém consegue enumerar de cabeça não agrega nada; vira texto corrido com pontuação enfeitada. Oito tipos cabem na memória de quem escreve e produzem seções de resumo com massa crítica.

**Por que não reduzir a menos:** os 7 originais falharam justamente por serem centrados em **operações do vault** (`ingest`, `lint`) e ignorarem o **trabalho real** que o vault acompanha. `build` e `fix` viraram os tipos mais usados depois de `decision` porque descrevem o que de fato acontece num vault operacional. Um núcleo que não tem onde encaixar "entreguei X" e "consertei Y" força a invenção — e a invenção não para em dois.

**Por que permitir extensão declarada:** engessar totalmente produziria o mesmo resultado por outro caminho — tudo vira `nota` e o log perde granularidade. A declaração explícita é o pedágio: acrescentar tipo é possível, mas exige uma decisão consciente e uma linha de definição no schema. Isso separa "precisamos de um tipo novo" de "não lembrei qual usar".

**Regra prática para o agente:** na dúvida entre um tipo do núcleo e um tipo novo, **use o do núcleo**. Só proponha extensão quando um mesmo conceito não-coberto tiver aparecido pelo menos 3 vezes — e proponha ao humano, com a contagem.

---

## 8. Estilo do `index.md`

### 8.1 O princípio

O índice **não é uma lista de nomes**. É um catálogo onde cada linha é um resumo denso e datado. O motivo é operacional: o LLM lê o índice **antes** de decidir quais páginas abrir; um índice de nomes obriga a abrir tudo, um índice descritivo permite escolher.

### 8.2 O formato da entrada

```markdown
- [[Nome da Página]] — **NOVO (YYYY-MM-DD)** — {o que é, em 1 a 3 frases, com
  wikilinks internos e números concretos} · ⚠️ {ressalva} · 🔴 {bloqueio}
```

**Marcadores de estado em uso:**

| Marcador | Significado |
|---|---|
| `**NOVO (data)**` | Página criada recentemente |
| `**ATUALIZADO (data)**` | Revisão relevante |
| `⚠️` | Ressalva, pendência ou divergência aberta |
| `🔴` | Bloqueio ativo |
| `✅` | Concluído |
| `⏳` | Em andamento |

### 8.3 Organização

O índice **espelha a árvore de pastas**: um heading `##` por camada, subheadings por subpasta.

```markdown
## 🏢 01 — Unidades
## 👤 02 — Pessoas
## ⚙️ 03 — {Frente 1}
### Processos
### Automações
## 📚 05 — Conhecimento
```

### 8.4 Regras de manutenção

1. Toda página nova entra no índice **na mesma operação** que a criou. Não é passo posterior.
2. A descrição é escrita **para quem não conhece a página** — não repetir o título com outras palavras.
3. Marcadores `**NOVO**` mais antigos que ~30 dias saem na próxima passada de `*lint`.
4. Página arquivada **sai do índice** e a entrada de log registra a saída.

---

## 9. Frontmatter

### 9.1 O mínimo obrigatório em toda página da wiki

```yaml
---
type: {um valor do vocabulário de tipos do projeto}
status: {um valor do vocabulário de status daquele tipo}
tags: []
created: YYYY-MM-DD
updated: YYYY-MM-DD
---
```

> ⚠️ **Página sem frontmatter é invisível nos painéis declarativos.** Não dá erro — simplesmente não aparece. É o item nº 1 de qualquer troubleshooting.

### 9.2 Campos meta opcionais úteis

| Campo | Uso |
|---|---|
| `last_change: YYYY-MM-DD — {descrição}` | Quando a mudança em si precisa ser rastreável (ex.: decisão revertida) |
| `title:` | Em arquivos de sistema (`index`, `log`, `AGENTS`, `RETOMAR`) |

### 9.3 Vocabulário de `status:`

Cada tipo tem seu conjunto **fechado** de valores. O conjunto vive no schema do projeto e é consumido pelos painéis (que traduzem status em ícone). Valor de status fora da lista aparece sem ícone — sinal visível de erro.

Padrão genérico para tipos de artefato, se o projeto não definir outro:

```
rascunho → em-desenvolvimento → ativo → arquivado
```

---

## 10. Idioma e escrita

- **Todo conteúdo em pt-BR com acentuação correta e completa** — páginas, callouts, entradas de log, índice, e as respostas do agente no chat.
- **Sem acento** em: nomes de arquivo, nomes de pasta, chaves de frontmatter, tags e slugs.
- **Escrever para dois leitores.** As páginas são lidas por um LLM (que precisa de frontmatter rico e de um parágrafo de abertura dizendo do que a página trata) **e por um humano** (que precisa de prosa legível). Isso não é conflito: adote a estrutura parseável e **recuse** degradar a redação. Um vault escrito em telegrafês é ilegível para as pessoas que precisam confiar nele.
- **Cada página abre com um parágrafo curto** dizendo o que ela é. Isso serve tanto de resumo para recuperação quanto de orientação para quem chega.

---

## 11. Tasks

Formato de item acionável dentro de qualquer página:

```markdown
- [ ] Descrição da tarefa 📅 2026-03-10 ⏫
```

| Marcador | Significado |
|---|---|
| `📅` | Prazo |
| `⏫` `🔼` `🔽` | Prioridade alta / média / baixa |
| `➕` | Data de criação |
| `✅` | Data de conclusão |

**Itens de ação de reunião** seguem o formato com responsável explícito:
```markdown
- [ ] **[[Ana Ribeiro]]** — enviar o mapeamento do fluxo de agendamento 📅 2026-03-10 ⏫
```

---

## 12. Checklist de conformidade

Antes de dar qualquer página por escrita:

- [ ] Nome do arquivo sem acento, no padrão do tipo
- [ ] Frontmatter presente, com `type:` e `status:` de vocabulários válidos
- [ ] Conteúdo acentuado corretamente
- [ ] Parágrafo de abertura dizendo do que a página trata
- [ ] Toda entidade com página está linkada na primeira menção
- [ ] Pelo menos um backlink de entrada existe
- [ ] Datas absolutas, formato `YYYY-MM-DD`
- [ ] Callouts com a semântica correta; divergências com resolução declarada
- [ ] Tags do vocabulário declarado, sem tag plana inventada
- [ ] Entrada no `index.md` com descrição, não só o nome
- [ ] Entrada no `log.md` com tipo do núcleo (ou tipo declarado no schema)
