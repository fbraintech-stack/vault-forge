# 05 — Stack e plugins

> **O que este documento decide:** quais plugins entram num vault Obsidian mantido por LLM, quais ficam de fora, e **por qual dado** — não por gosto.
> **Data de corte da pesquisa:** 26/07/2026. Todos os números de manutenção foram lidos nessa data, na API do GitHub e nos arquivos oficiais `community-plugins.json` / `community-plugin-stats.json` do repositório `obsidianmd/obsidian-releases`.
> **Releia antes de confiar.** Saúde de plugin é um dado perecível. Um plugin "vivo" hoje pode estar procurando mantenedor em seis meses — que é exatamente o que aconteceu com dois dos plugins descartados aqui.

---

## 1. O critério: manutenção, não preferência

Um vault mantido por LLM tem uma característica que muda a matemática da escolha de plugins: **ninguém está olhando**. O agente escreve centenas de arquivos, e um plugin que quebra silenciosamente numa atualização do Obsidian só é descoberto quando alguém abre um painel e vê texto cru.

Por isso a régua deste kit tem três perguntas, nessa ordem:

1. **O formato sobrevive ao plugin?** Se o plugin morrer amanhã, o arquivo continua legível? Markdown e YAML sobrevivem. Formato binário/proprietário, não.
2. **O plugin está vivo?** Data do último release e do último push, não contagem de downloads. Download é peso histórico, não sinal de vida.
3. **É core?** Core plugin é mantido pela Obsidian junto com o app. É a única dependência que não apodrece sozinha.

O resultado prático: **o núcleo do vault é core; os plugins da comunidade são periferia substituível.**

### O que mudou em 2026

Até 2024 essa régua era impossível de aplicar, porque o Obsidian nativo não tinha camada de consulta — era Dataview ou nada. O **Bases**, core desde o Obsidian 1.9 e maduro no 1.10, fechou esse buraco. É a razão de este documento poder recomendar um stack quase todo nativo.

**Baseline de versão:** estável 1.12.7, beta 1.13.3.
❓ *Não verificado:* se houve release estável entre abril e julho/2026 — o arquivo oficial aponta 1.12.7 (23/03/2026) e não houve entrada nova no GitHub. **Trate 1.12.7 como piso, não como teto.**

> ⚠️ **Piso real de versão do stack recomendado:** o Templater exige `minAppVersion 1.12.2`, e o Bases só existe a partir do 1.9. **Obsidian ≥ 1.12.2, desktop.** Abaixo disso o Templater não carrega e os arquivos `.base` abrem como texto cru.

---

## 2. A tabela de decisão

Veredito, ID exato e estado de manutenção. Os IDs são os que vão em `community-plugins.json` — errar o ID é a falha de instalação mais comum.

### Núcleo (core plugins — nada a instalar)

| Plugin | `id` | Para que serve | Veredito | Manutenção | Link |
|---|---|---|---|---|---|
| **Bases** | `bases` | Views de banco de dados sobre as notas (tabela, cards, lista, mapa) | ✅ **ESSENCIAL** | Core — mantido pela Obsidian, evoluiu no 1.9 e 1.10 | <https://obsidian.md/help/bases> |
| **Canvas** | `canvas` | Quadro visual em formato aberto (JSON Canvas 1.0) | ✅ **ESSENCIAL** | Core + spec pública | <https://obsidian.md/help/plugins/canvas> · <https://jsoncanvas.org/spec/1.0/> |
| **Daily notes** | `daily-notes` | Diário em `{{DIARIO}}/YYYY-MM-DD.md` | ✅ **ESSENCIAL** | Core | <https://obsidian.md/help/plugins/daily-notes> |
| **Properties** | `properties` | Editor tipado do frontmatter — o schema do vault mora aqui | ✅ **ESSENCIAL** | Core | <https://obsidian.md/help/editing-and-formatting/properties> |
| **Backlinks / Outgoing links** | `backlink` · `outgoing-link` | A malha de links, que é o que faz o wiki ser um wiki | ✅ **ESSENCIAL** | Core | <https://obsidian.md/help/linking-notes-and-files/internal-links> |
| **Busca global / Switcher / Tag pane / Outline / Graph** | `global-search` · `switcher` · `tag-pane` · `outline` · `graph` | Navegação e recuperação | ✅ **ESSENCIAL** | Core | — |
| **File recovery** | `file-recovery` | Snapshots locais — segunda rede de segurança além do git | ✅ **ESSENCIAL** | Core | — |
| **Templates** | `templates` | Templates nativos, 3 variáveis (`{{title}}`, `{{date}}`, `{{time}}`) | 🟡 **OPCIONAL** | Core | <https://obsidian.md/help/plugins/templates> |

O core `templates` só entra no stack mínimo. Quem instala Templater não precisa dele — e mantê-lo ligado junto com o Templater cria a colisão descrita na seção 8.

### Comunidade — dentro do stack

| Plugin | `id` | Para que serve | Veredito | Manutenção (26/07/2026) | Link |
|---|---|---|---|---|---|
| **Obsidian Git** | `obsidian-git` | Auto-commit local do vault. Undo do trabalho do LLM. | ✅ **ESSENCIAL** | 🟢 Vivo — release 2.38.6 em 05/07/2026, push 26/07/2026 | <https://github.com/Vinzent03/obsidian-git> |
| **Templater** | `templater-obsidian` | **Folder Templates:** criar nota numa pasta tipada já aplica o schema certo | ✅ **ESSENCIAL** | 🟢 Vivo — release 2.24.3 em 24/07/2026, push 26/07/2026 | <https://github.com/SilentVoid13/Templater> |
| **Linter** | `obsidian-linter` | Normaliza Markdown e frontmatter — o `prettier` do vault | ✅ **ESSENCIAL** | 🟢 Vivo — release 1.33.0-rc-1 em 20/07/2026 | <https://github.com/platers/obsidian-linter> |
| **Local REST API with MCP** | `obsidian-local-rest-api` | Expõe o vault como servidor MCP: o agente opera **dentro** do Obsidian | ✅ **ESSENCIAL** | 🟢 Vivo — push 25/07/2026 | <https://github.com/coddingtonbear/obsidian-local-rest-api> |
| **Web Clipper** | *(extensão de navegador, não plugin)* | Captura páginas web como Markdown com frontmatter pronto | ✅ **ESSENCIAL** | 🟢 Oficial da Obsidian — push 24/07/2026 | <https://obsidian.md/clipper> |
| **QuickAdd** | `quickadd` | *Capture* e *Template*: porta de entrada humana rápida | 🔵 **RECOMENDADO** | 🟢 Vivo — release 2.19.1 em 11/07/2026, push 26/07/2026 | <https://github.com/chhoumann/quickadd> |
| **Find orphaned files and broken links** | `find-unlinked-files` | Relatório de páginas órfãs e links quebrados — insumo do lint | 🔵 **RECOMENDADO** | 🟢 Vivo — push 26/07/2026 | <https://github.com/Vinzent03/find-unlinked-files> |
| **Tasks** | `obsidian-tasks-plugin` | Tarefas com datas automáticas e status customizados | 🔵 **RECOMENDADO** | 🟢 Vivo — release 8.3.0 em 23/07/2026, push 24/07/2026 | <https://github.com/obsidian-tasks-group/obsidian-tasks> |
| **Advanced URI** | `obsidian-advanced-uri` | URIs `obsidian://` para automação externa | 🔵 **RECOMENDADO** | 🟢 Vivo — push 26/07/2026 | <https://github.com/Vinzent03/obsidian-advanced-uri> |
| **Omnisearch** | `omnisearch` | Busca com ranking BM25, tolerante a erro de digitação | 🟡 **OPCIONAL** | 🟢 Vivo — release 1.29.3 em 24/05/2026, push 23/07/2026 | <https://github.com/scambier/obsidian-omnisearch> |
| **Tag Wrangler** | `tag-wrangler` | Renomear/mesclar tags atualizando o vault inteiro | 🟡 **OPCIONAL** | 🟠 Parado — último push 14/05/2025 | <https://github.com/pjeby/tag-wrangler> |
| **Excalidraw** | `obsidian-excalidraw-plugin` | Desenho à mão, salvo como `.excalidraw.md` | 🟡 **OPCIONAL** | 🟢 Vivo — release 2.25.3 em 09/07/2026, push 26/07/2026 | <https://github.com/zsviczian/obsidian-excalidraw-plugin> |
| **Dataview** | `dataview` | Inline fields e DQL — **escape hatch**, com JS desligado | 🟡 **OPCIONAL** | 🟠 **Estagnado** — último release 0.5.70 em **07/04/2025** | <https://github.com/blacksmithgu/obsidian-dataview> |

### Comunidade — fora do stack

| Plugin | `id` | Para que serve | Veredito | Manutenção (26/07/2026) | Link |
|---|---|---|---|---|---|
| **Calendar** | `calendar` | Widget lateral de calendário para navegar as dailies | 🔴 **EVITAR** | 🔴 **Abandonado** — último push **22/06/2024**; último release taggeado é `2.0.0-beta.2`, de **20/04/2021** | <https://github.com/liamcain/obsidian-calendar-plugin> |
| **Kanban** | `obsidian-kanban` | Quadros kanban em Markdown | 🔴 **EVITAR** | 🟠 Último release **2.0.51 em 31/05/2024**; **548 issues abertas**; README diz que **procura mantenedor** | <https://github.com/obsidian-community/obsidian-kanban> |
| **Periodic Notes** | `periodic-notes` | Notas diárias/semanais/mensais | 🔴 **EVITAR** | 🔴 **Abandonado** — release `1.0.0-beta.3` de **14/04/2022**, push 23/08/2024 | <https://github.com/liamcain/obsidian-periodic-notes> |
| **Datacore** | — | Sucessor do Dataview, 10× a 100× mais rápido | 🔴 **EVITAR por ora** | Versão **0.1.29**, autodeclarado *work-in-progress* | <https://github.com/blacksmithgu/datacore> |
| **Metadata Menu** | `metadata-menu` | Impõe schema e tipos ao frontmatter, com validação | 🔴 **EVITAR neste caso** | Vivo, mas cria **segunda fonte de verdade** sobre schema | <https://github.com/mdelobelle/metadatamenu> |
| **Janitor** | `janitor` | Varredura de manutenção com **deleção em lote** | 🔴 **EVITAR** | Vivo (release 1.1.3 em 03/05/2026), mas é **destrutivo** | <https://github.com/Canna71/obsidian-janitor> |
| **Style Settings** | `obsidian-style-settings` | UI para as variáveis CSS de temas | 🟡 Só se o tema exigir | 🟠 Último release **1.0.9 em 24/08/2024** | <https://github.com/obsidian-community/obsidian-style-settings> |
| **Copilot** | `copilot` | Chat com LLM dentro do Obsidian | 🟡 Redundante | Vivo | <https://github.com/logancyang/obsidian-copilot> |
| **Smart Connections** | `smart-connections` | Notas relacionadas por similaridade semântica | 🟡 Redundante | Vivo | <https://github.com/brianpetro/obsidian-smart-connections> |

Copilot e Smart Connections são redundantes por um motivo específico deste kit: **o vault já é operado por um agente externo mais capaz que qualquer chat embutido.** O único ganho real seria o Smart Connections descobrindo conexões que o agente não pensaria em procurar — ao custo de gerar embeddings do vault inteiro e manter um índice paralelo que ninguém audita.

❓ **Não verificado:** a política de privacidade de ambos, se enviam conteúdo do vault para APIs externas por padrão, e o custo. **Verifique antes de apontar qualquer um deles para um vault com dados sensíveis** — obrigação de LGPD é sua, não do plugin.

---

## 3. Os três descartes que doem

Descartar um plugin popular exige justificar. Os três abaixo estão em praticamente todo tutorial de Obsidian que você vai encontrar.

### Calendar — abandonado, e o sucessor também morreu

Último push no repositório: **22/06/2024**. Mais de dois anos. O último release taggeado no GitHub é de **abril de 2021**. Os 2.9 milhões de downloads são peso histórico acumulado, não sinal de vida.

Pior que a data: o README do próprio Calendar declara que a funcionalidade de weekly notes foi **deprecada e movida para o Periodic Notes** — *"In the future, the functionality will be removed from the Calendar plugin."* E o **Periodic Notes está igualmente abandonado**: último release em abril de 2022, último push em agosto de 2024.

**Ou seja: o Calendar aponta para um sucessor que também morreu.** É um plugin sem manutenção que participa da **criação de arquivos** — a pior categoria possível de dívida técnica num vault automatizado.

**O que usar no lugar:** o core **Daily notes** já cria e nomeia as dailies. Os comandos `Daily notes: Open previous/next` cobrem a navegação. E uma **Base com view de lista sobre a pasta do diário, ordenada por `file.name`**, dá um índice cronológico melhor que o widget — porque é filtrável, ordenável e o LLM consegue mantê-lo.

❓ **Não verificado:** se o Calendar ainda funciona no Obsidian 1.12/1.13. Provavelmente sim. Mas "provavelmente ainda funciona" não é critério de stack.

### Kanban — procurando mantenedor, com 548 issues abertas

Último release: **2.0.51, em 31/05/2024**. O README diz textualmente: *"The Kanban plugin is looking for new maintainers."* São **548 issues abertas** contra 4.427 stars, e o repositório migrou de `mgmeyers/` para a organização `obsidian-community/` — o que é uma tentativa de resgate, não um sinal de saúde.

O ponto a favor é real e vale registrar: **o formato do quadro é Markdown.** Se o plugin morrer, você continua com um arquivo legível — nada é perdido. Isso rebaixa o risco de "perda de dados" para "perda de renderização".

Mesmo assim: **não é onde colocar um pipeline operacional.** Uma **Base com view `cards` agrupada por uma propriedade `status`** entrega o essencial com zero dependência externa, e é editável inline.

### Dataview — estagnado, e o Bases assumiu

Último release: **0.5.70, em 07/04/2025.** Mais de quinze meses. Último commit no repo: 17/11/2025. Nesse intervalo o Obsidian avançou três versões maiores e introduziu um sistema de consulta nativo inteiro.

O autor está trabalhando no **Datacore**, que ele descreve como *"work-in-progress successor to Dataview with a focus on UX and speed"*. Está na versão **0.1.29**. Promissor, e explicitamente não pronto.

Dataview **ainda funciona** e ainda é mais expressivo que Bases em coisas específicas — inline fields (`campo:: valor` no meio do texto) e texto computado dentro de um parágrafo (`= this.campo`) não têm equivalente nativo. Mas está em manutenção mínima há mais de um ano.

**A regra do kit: não construa o núcleo do vault em cima dele.** Dataview entra como escape hatch pontual, marcado como dívida técnica, com JavaScript desligado (seção 7).

#### Bases ou Dataview — a tabela de escolha

| Situação | Use |
|---|---|
| Painel, tabela ou galeria de notas filtradas por frontmatter | 🟢 **Bases** |
| Precisa funcionar bem no mobile | 🟢 **Bases** (nativo, rápido) |
| Precisa que o **LLM gere e mantenha** a consulta | 🟢 **Bases** (YAML declarativo, parseável) |
| Precisa sobreviver três anos sem manutenção | 🟢 **Bases** (core) |
| Quer editar valores inline na tabela | 🟢 **Bases** |
| Precisa de inline fields (`campo:: valor` no corpo do texto) | 🟠 **Dataview** |
| Precisa de texto computado dentro de um parágrafo | 🟠 **Dataview** (`= this.campo`) |
| Consulta em nível de bloco, seção ou tarefa | 🟠 **Dataview** (`TASK`) ou o plugin Tasks |
| Cálculo que a linguagem de fórmulas do Bases não cobre | 🟠 **Dataview** |
| Qualquer coisa | 🔴 **DataviewJS — último recurso, e veja a seção 7** |

Os dois coexistem sem conflito: leem o mesmo frontmatter.

### Se você já tem esses plugins instalados

Nada aqui exige desinstalação imediata. Um plugin abandonado não estraga o vault de um dia para o outro — ele para de acompanhar as mudanças do app. A migração é por etapas:

| Situação | O que fazer |
|---|---|
| **Calendar instalado e você usa o widget** | Pode manter, **sabendo que é dívida técnica assumida**. Nunca mova nada crítico para dentro dele — em especial, não use a criação de weekly notes, que já está deprecada pelo próprio autor. |
| **Calendar instalado e você mal usa** | Desative. O core Daily notes já cobre. Nada quebra: as dailies são arquivos Markdown comuns. |
| **Kanban com quadros em uso** | Mantenha os quadros existentes — o arquivo é Markdown e continua legível. **Não crie quadros novos.** Migre os fluxos ativos para uma Base `cards` agrupada por `status`, um por vez. |
| **Dataview com muitas queries DQL** | Migração gradual. Comece pelos painéis mais consultados: cada `TABLE ... FROM ... WHERE` vira uma view `table` de Base. Mantenha o Dataview instalado enquanto houver DQL viva. |
| **Dataview com blocos `dataviewjs`** | **Prioridade.** Cada bloco DataviewJS é um vetor de execução ativo (seção 7). Migre esses primeiro, depois desligue o flag globalmente. |
| **Periodic Notes instalado** | Desative. Abandonado desde 2022 e toca criação de arquivos. |
| **Metadata Menu instalado** | Decida quem manda no schema. Se o LLM mantém o schema pelos templates e pelo manual do vault, o Metadata Menu é uma segunda fonte de verdade que ele não lê. **Duas fontes de verdade sobre schema é pior que uma imperfeita.** |

**Antes de qualquer remoção:** commite o vault. Desinstalar um plugin não apaga arquivos, mas apaga a renderização — e é bom poder voltar.

---

## 4. Bases — por que é o formato certo para um vault de LLM

**Bases é core plugin.** Não há nada a instalar. Introduzido no Obsidian 1.9.0 e maduro no 1.10.0, que trouxe a List view, a Map view e uma API para plugins de terceiros criarem novos tipos de view.

A definição oficial: *"Bases is a core plugin that lets you create database-like views of your notes."*

### O schema YAML

Um arquivo `.base` tem cinco seções de topo:

| Seção | Função |
|---|---|
| `filters` | Condições globais aplicadas a todas as views |
| `formulas` | Propriedades calculadas reutilizáveis |
| `properties` | Metadados de exibição (ex.: `displayName`) |
| `summaries` | Fórmulas de agregação customizadas |
| `views` | Lista de layouts do mesmo dataset |

Exemplo completo, verbatim da documentação oficial (<https://obsidian.md/help/bases/syntax>):

```yaml
filters:
  or:
    - file.hasTag("tag")
    - and:
        - file.hasTag("book")
        - file.hasLink("Textbook")
    - not:
        - file.hasTag("book")
formulas:
  formatted_price: 'if(price, price.toFixed(2) + " dollars")'
  ppu: "(price / age).toFixed(2)"
properties:
  status:
    displayName: Status
  formula.formatted_price:
    displayName: "Price"
  file.ext:
    displayName: Extension
summaries:
  customAverage: 'values.mean().round(3)'
views:
  - type: table
    name: "My table"
    limit: 10
    groupBy:
      property: note.age
      direction: DESC
    filters:
      and:
        - 'status != "done"'
    order:
      - file.name
      - formula.ppu
    summaries:
      formula.ppu: Average
```

### As quatro views

| Tipo | `type:` | Descrição |
|---|---|---|
| **Table** | `table` | Linhas = arquivos, colunas = propriedades |
| **Cards** | `cards` | Grade tipo galeria, com imagens |
| **List** | `list` | Lista com marcadores ou numerada; aceita multi-linha e propriedades aninhadas *(novo no 1.10)* |
| **Map** | `map` | Pins em mapa interativo — **exige o plugin Maps** *(novo no 1.10)* |

❓ **Não verificado:** detalhes do plugin Maps exigido pela Map view. Confirmei que é exigido; não pesquisei o plugin em si. E ❓ a maturidade da Bases API para plugins de terceiros — introduzida no 1.10, não avaliada.

### O bloco ` ```base ` inline — a parte que importa

Uma Base pode ser embutida a partir de um arquivo:

```markdown
![[Arquivo.base]]
![[Arquivo.base#NomeDaView]]
```

Ou escrita **direto dentro da nota**, sem arquivo separado, num bloco de código ` ```base `:

````markdown
```base
filters:
  and:
    - file.hasTag("example")
views:
  - type: table
    name: Table
```
````

Esse detalhe é a razão de o Bases ser o formato canônico deste kit. Três motivos, em ordem de peso:

**1. É declarativo — não executa código.** Um `.base` descreve *o que mostrar*, nunca *como computar*. Comparado com um bloco `dataviewjs`, que roda JavaScript arbitrário quando a nota é aberta, a diferença de superfície de ataque é categórica (seção 7).

**2. É parseável.** YAML tem estrutura. Um agente consegue ler um `.base`, entender o filtro, adicionar uma coluna e reescrever o arquivo com confiança — porque a gramática é fechada e validável. Um bloco de JavaScript ele consegue no máximo *adivinhar*, porque a intenção está no código, não na estrutura.

**3. O agente escreve o painel onde ele importa.** Com o bloco inline, o LLM não precisa gerenciar um arquivo `.base` separado, achar um nome, decidir uma pasta e lembrar de linkar. Ele escreve o painel dentro da página que já está editando. Menos arquivos, menos órfãos, menos índice a manter.

### O que dá para usar nos filtros e fórmulas

**Propriedades de arquivo (`file.*`)**, disponíveis para qualquer arquivo:

| Propriedade | Tipo | Nota |
|---|---|---|
| `file.name` · `file.basename` | String | |
| `file.path` · `file.folder` · `file.ext` | String | |
| `file.size` | Number | bytes |
| `file.ctime` · `file.mtime` | Date | criação / modificação |
| `file.tags` | List | tags do corpo **e** do frontmatter |
| `file.links` | List | links internos, incluindo os do frontmatter |
| `file.embeds` | List | |
| `file.properties` | Object | todas as propriedades |
| `file.backlinks` | List | ⚠️ a doc oficial marca como **pesado em performance** |

**Propriedades de nota:** `note.minha_prop`, ou o atalho `minha_prop`.
**Fórmulas:** `formula.nome_da_formula`.
**O objeto `this`:** depende do contexto — na área principal aponta para o próprio arquivo `.base`; embutido numa nota, aponta para a nota que embute; na sidebar, aponta para o arquivo ativo.

**Operadores:** aritméticos (`+ - * / %` e parênteses), aritmética de datas com durações (`"1M"`, `"2d"`, `"4h"`), comparação (`== != > < >= <=`), booleanos (`! && ||`).

**Funções** (referência resumida — completa em <https://obsidian.md/help/bases/functions>):

- **Globais:** `date()`, `duration()`, `now()`, `today()`, `if()`, `link()`, `file()`, `list()`, `number()`, `min()`, `max()`, `random()`, `image()`, `icon()`, `html()`, `escapeHTML()`
- **Any:** `.isTruthy()`, `.isType()`, `.isEmpty()`, `.toString()`
- **String:** `.contains()`, `.containsAll()`, `.containsAny()`, `.startsWith()`, `.endsWith()`, `.lower()`, `.title()`, `.trim()`, `.replace()`, `.split()`, `.slice()`, `.repeat()`, `.reverse()` · campo `length`
- **Number:** `.abs()`, `.ceil()`, `.floor()`, `.round()`, `.toFixed()`
- **Date:** `.date()`, `.format()`, `.time()`, `.relative()` · campos `year`, `month`, `day`, `hour`, `minute`, `second`, `millisecond`
- **List:** `.contains()`, `.filter()`, `.map()`, `.reduce()`, `.flat()`, `.join()`, `.sort()`, `.unique()`, `.reverse()`, `.slice()` · campo `length`
- **Object:** `.keys()`, `.values()`
- **File:** `.asLink()`, `.hasLink()`, `.hasProperty()`, `.hasTag()`, `.inFolder()`
- **Link:** `.asFile()`, `.linksTo()` · **Regexp:** `.matches()`

**Sumários padrão:** Average, Min, Max, Sum, Range, Median, Stddev (números); Earliest, Latest (datas); Checked, Unchecked (boolean); Empty, Filled, Unique (qualquer tipo). Customizados usam a palavra-chave `values` — ex.: `values.mean().round(3)`.

### A limitação que molda o schema

Properties do Obsidian tem **7 tipos**: Text, List, Number, Checkbox, Date, Date & time, Tags. E três limitações declaradas como **intencionais e permanentes**:

- ❌ **Não há propriedades aninhadas.** Citação oficial: *"This is an intentional limitation as properties are meant for small, atomic bits of information that are both human and machine readable."*
- ❌ Não há edição em massa pela interface.
- ❌ Markdown não é renderizado dentro de propriedades.

Duas consequências diretas para quem desenha o schema de um vault de LLM:

1. **Achate tudo.** Nada de objeto dentro de objeto. `empresa_nome` e `empresa_id`, não `empresa: { nome, id }`.
2. **O tipo da propriedade é global no vault, por nome.** Se `status` for definido como Text uma vez, é Text em todas as notas para sempre. **Padronizar nomes de propriedade não é boa prática — é requisito de funcionamento.**

E a armadilha que mais aparece: **wikilink dentro de propriedade precisa de aspas.** `campo: [[Nota]]` quebra o YAML. Escreva `campo: "[[Nota]]"`.

---

## 5. Local REST API with MCP — o agente por dentro, não por baixo

**ID:** `obsidian-local-rest-api` · <https://github.com/coddingtonbear/obsidian-local-rest-api>
Descrição oficial: *"A secure REST API and **Model Context Protocol (MCP) server** for your vault."*

### O problema que ele resolve

Sem ele, um agente edita o vault **pelo sistema de arquivos** — abre o `.md`, escreve bytes, fecha. Funciona, e é assim que a maioria das integrações começa. Mas o agente está operando *por baixo* do Obsidian, e isso tem três custos que crescem com o tamanho do vault:

**1. O índice dessincroniza.** O Obsidian mantém em memória um índice de links, tags, propriedades e backlinks. Quando um arquivo muda por fora, o app pode não reindexar imediatamente. O resultado é um vault onde o painel mostra uma coisa e o arquivo diz outra — e ninguém sabe qual está certo até reiniciar o app.

**2. O agente perde os comandos do Obsidian.** Resolver um link relativo, aplicar um template, atualizar uma propriedade respeitando o tipo global, renomear uma nota atualizando todas as referências — isso tudo é lógica que vive dentro do Obsidian. Escrevendo pelo filesystem, o agente teria que reimplementar cada uma. Reimplementar "renomear atualizando todos os backlinks" é exatamente o tipo de coisa que funciona em 95% dos casos e corrompe o vault nos outros 5%.

**3. Não há como consultar o estado real.** O agente não sabe qual arquivo está aberto, quais links estão quebrados agora, o que o índice resolveu.

Com MCP, o agente opera **dentro** do Obsidian: o app está aberto, o índice está quente, e as operações passam pela mesma lógica que passaria se um humano tivesse clicado.

### Custo, benefício e a ressalva de segurança

Benefício alto, custo baixo de instalação. Mas: **é uma API local com token.**

- **Não exponha a porta para fora da máquina.** Nada de port forwarding, nada de bind em `0.0.0.0` "pra testar".
- **O token é credencial.** Não vai para o git, não vai para o `data.json` versionado, não vai para um prompt. Por isso o `data.json` deste plugin sai do kit **vazio** — ver `obsidian/README.md`.

### A alternativa que existe

Há um servidor MCP externo, [`MarkusPfundstein/mcp-obsidian`](https://github.com/MarkusPfundstein/mcp-obsidian) (4.136 stars), que **conversa com este mesmo plugin**. Não são concorrentes — se complementam.

❓ **Não verificado:** qual das duas rotas (MCP embutido no plugin vs. servidor externo) é a mais estável hoje. Ambos estão vivos. **Não testei nenhum dos dois.** Teste antes de padronizar.

---

## 6. Linter — o prettier do frontmatter

**ID:** `obsidian-linter` · <https://github.com/platers/obsidian-linter> · doc: <https://platers.github.io/obsidian-linter/>

Normaliza automaticamente o Markdown e — o que importa aqui — **o frontmatter**. São seis categorias de regras: **14 regras de YAML** (incluindo `yaml-key-sort`, `yaml-timestamp`, `dedupe-yaml-array-values`), além de headings (5), footnotes (3), content (16), spacing (17) e paste (8). Roda sob demanda, no salvamento, ou sobre o vault inteiro.

### Por que isso deixa de ser cosmético num vault de LLM

Um humano escrevendo trinta notas por mês produz frontmatter razoavelmente consistente, porque copia da nota anterior. **Um LLM escrevendo trezentas notas produz trinta variações do mesmo schema** — a ordem das chaves muda entre sessões, às vezes a tag vem como lista de um item, às vezes como string, a data às vezes tem aspas e às vezes não. Cada variação é individualmente válida em YAML. É justamente por isso que o problema passa despercebido.

O estrago aparece em três lugares:

**Diffs do git.** Se a ordem das chaves varia, cada re-escrita de uma nota vira um diff gigante em que tudo mudou e nada mudou. O histórico do vault — que é a rede de segurança contra o LLM (seção 9) — perde a legibilidade. Você deixa de conseguir olhar um commit e ver o que o agente fez.

**Parsing das Bases.** Uma propriedade que às vezes é string e às vezes é lista de um item filtra diferente. O painel fica "quase certo", que é pior que errado, porque não dispara suspeita.

**O próprio LLM.** Ele lê o vault para se orientar. Frontmatter divergente ensina o formato errado, e a divergência se propaga.

O Linter **impõe um formato canônico determinístico**. Depois dele, uma propriedade sempre aparece no mesmo lugar, com o mesmo formato, em todos os arquivos.

### ⚠️ Ressalva séria — ele edita seus arquivos em massa

A própria documentação avisa: *"enabling certain rules together could cause undesired results"* — o exemplo oficial é combinar *Paragraph blank lines* com *Two Spaces Between Lines with Content*.

**Protocolo obrigatório na primeira execução:**

1. **Commite o vault inteiro antes.** Sem exceção.
2. Ative **só as regras de YAML** primeiro. São elas que resolvem o problema real.
3. Rode sobre **uma pasta**, não sobre o vault. Confira o diff.
4. Só então rode no vault todo e ative outras categorias, **uma de cada vez**.

Não ligue "todas as regras" e mande ver. É a forma mais rápida de gerar um commit de dois mil arquivos alterados que ninguém vai conseguir revisar.

---

## 7. Segurança — DataviewJS fica desligado, sempre

Esta é uma regra do kit, não uma sugestão.

### O mecanismo

A documentação oficial do Dataview descreve o DataviewJS como *"executing **arbitrary JavaScript** with access to the dataview indices and query engine."* Na prática, um bloco ` ```dataviewjs ` numa nota **roda JavaScript com acesso ao objeto `app` do Obsidian** — ou seja, acesso ao vault inteiro e ao sistema de arquivos.

**E ele executa sozinho quando a nota é aberta.** Sem sandbox, sem confirmação, sem prompt.

> *A avaliação de risco abaixo é análise deste kit, não citação oficial. O que é oficial é a descrição do mecanismo acima.*

| Risco | Por quê |
|---|---|
| **Execução de código arbitrário** | Um bloco `dataviewjs` executa ao renderizar. Uma nota clipada da web, um template baixado de um fórum ou um arquivo gerado por LLM contendo esse bloco roda código na sua máquina só por você abrir a nota. |
| **Superfície de ataque via conteúdo** | É o único mecanismo do Obsidian em que **ler um arquivo Markdown executa código**. Num vault Memex, onde entram fontes externas por design, isso é uma porta aberta. |
| **Fragilidade** | JS quebra silenciosamente em mudanças de API do Obsidian ou do Dataview — e o Dataview está estagnado desde abril/2025. |
| **Ilegível por máquina** | O agente que mantém o vault não consegue entender a intenção de um bloco JS tão bem quanto um YAML declarativo. |

### Por que isso é pior num vault Memex

O padrão Memex tem uma pasta de fontes brutas (`{{FONTES_RAW}}`) que existe **precisamente para receber conteúdo de terceiros**: artigos clipados da web, transcrições, PDFs, documentos que alguém mandou. Esse é o propósito da pasta.

Some a isso um agente que lê essas fontes e **escreve páginas novas** a partir delas. O caminho de ataque não é teórico: uma fonte envenenada contém um bloco `dataviewjs`; o agente, ao sintetizar, reproduz o bloco na página curada; a página é aberta; o código roda. Ninguém precisou clicar em nada.

Não é preciso postular um atacante sofisticado. Basta um template copiado de um fórum, ou um LLM que alucinou um bloco de JS achando que estava sendo prestativo.

### A regra do kit

**`enableDataviewJs: false` e `enableInlineDataviewJs: false`. Sempre. Sem exceção.**

Os arquivos de config em `obsidian/plugins/dataview/data.json` já vêm assim.

**E se um painel precisar de DataviewJS?** A troca certa é **migrar aquela view para uma Base** — ou, se não der, para DQL declarativo. **Nunca religar o flag globalmente para resolver um caso.** Um caso vira precedente, precedente vira padrão, e o vault inteiro volta a ser executável.

### Escala completa de risco de execução

| Mecanismo | Risco | Postura do kit |
|---|---|---|
| ` ```dataviewjs ` | 🔴 JS arbitrário executado **ao abrir a nota** | **Desligado** |
| Templater `tp.system` (comandos de shell) | 🔴 Comandos de sistema — a doc do próprio Templater avisa: *"It can be dangerous to execute arbitrary system commands from untrusted sources."* | **Desligado** (`enable_system_commands: false`) |
| Templater user scripts (`tp.user.*`) | 🟠 JS arbitrário, mas disparado por você | **Desligado** (`user_scripts_folder: ""`) |
| QuickAdd Macro com script | 🟠 Idem | Não usar em automação desassistida |
| Templater *trigger on new file creation* | 🟠 A doc avisa: *"This can be dangerous if you create new files with unknown / unsafe content on creation."* | **Ligado** — é o coração dos folder templates. Mitigado por `tp.system` e user scripts desligados. |
| Bases (`.base` YAML) | 🟢 **Declarativo — não executa código** | **Formato padrão do vault** |

> **O princípio por trás disso:** um template é código executável. **Um LLM escrevendo templates é um LLM escrevendo código que roda na sua máquina.** Templater fica ligado porque o ganho dos folder templates é grande demais para abrir mão — mas com as duas portas de execução arbitrária fechadas.

### O comportamento silencioso que vai te confundir

Com o flag desligado, um bloco ` ```dataviewjs ` **não gera erro**. Ele simplesmente não renderiza — aparece como um bloco de código comum. Se um painel "não funciona", **cheque isso antes de sair depurando a query.**

❓ **Não verificado:** o nome exato da opção na interface (algo como *"Enable JavaScript Queries"*) e se ela vem ativada por padrão. Não achei na documentação oficial. **Confira em Settings → Dataview antes de assumir qualquer coisa** — inclusive antes de assumir que está desligada.

---

## 8. Colisões conhecidas entre plugins do stack

Três armadilhas que aparecem em toda montagem deste stack. As duas primeiras produzem **conteúdo duplicado**, que é o sintoma mais fácil de diagnosticar errado.

### Templater × core Templates no diário — decida quem manda

Se `daily-notes.json` define um `template` **e** o Templater tem um folder template apontando para a pasta do diário com `trigger_on_file_creation: true`, os dois disparam. O resultado é template duplicado ou frontmatter duplo.

**Escolha uma. Nunca as duas:**

- **(a) Templater manda** — remova a chave `"template"` do `daily-notes.json`, deixando só `{"folder": "{{DIARIO}}"}`. O Templater aplica na criação, com acesso a `tp.date`, `tp.file` e o resto. **É o padrão deste kit** — os arquivos em `obsidian/` já vêm assim.
- **(b) Core manda** — remova o folder template do diário no Templater. Você perde o `tp.*` no diário, que é justamente onde ele é mais útil.

### QuickAdd × Templater na mesma pasta

Se uma choice do QuickAdd escreve numa pasta que **também** tem folder template do Templater, e ambos apontam para o mesmo arquivo de template, o Templater pode reprocessar o arquivo que o QuickAdd acabou de criar. Template duplicado de novo.

**Se aparecer duplicação:** ligue o *Templater compatibility mode* nas configurações do QuickAdd, ou remova o folder template daquela pasta específica e deixe a criação só pelo QuickAdd.

### Obsidian Sync × Obsidian Git — um vault, uma autoridade

**Regra de ouro: um vault, uma autoridade de sincronização.**

| Combinação | Risco |
|---|---|
| Obsidian Sync **+** Obsidian Git no mesmo vault | 🔴 Alto — duas autoridades escrevendo os mesmos arquivos |
| Obsidian Git **+** vault dentro de OneDrive/Dropbox/iCloud | 🔴 Alto — o serviço de nuvem sincroniza o `.git/` no meio de uma operação e corrompe o repositório |
| Obsidian Git sozinho, desktop | 🟢 OK |
| Obsidian Git no mobile | 🟠 **Desaconselhado pelo próprio autor** |

A documentação do Obsidian Git é explícita: *"Git/GitHub is not a syncing service"*. E o README, sobre mobile: *"The Git implementation on mobile is very unstable! I would not recommend using this plugin on mobile."* No mobile ele usa `isomorphic-git` — sem autenticação SSH, sem merge por rebase, sem submodules, e com risco de crash por memória em repositórios grandes. No Linux, evite instalações via Flatpak ou Snap.

❓ **Não verificado:** a estratégia oficial de resolução de conflito do Obsidian Git. A página *"Common Issues"* está listada no índice da documentação, mas a URL direta retornou 404 — **não li o conteúdo.**

### Outras armadilhas nativas que valem a linha

| Armadilha | Detalhe | Mitigação |
|---|---|---|
| Wikilink em propriedade sem aspas | `campo: [[Nota]]` quebra o YAML | Sempre `campo: "[[Nota]]"` |
| Tipo de propriedade é global | `status` é Text no vault inteiro, para sempre | Padronizar nomes no schema |
| Sem propriedades aninhadas | Limitação intencional e permanente | Achatar: `empresa_nome`, `empresa_id` |
| Templates core no frontmatter | O painel de Properties reescreve `{{date}}` não-aspeado | **Editar templates em Source mode** (dica oficial) |
| Tag só numérica | `#2026` é inválida — precisa de ao menos um caractere não-numérico | `#ano2026` |
| NBSP quebra o Tasks | Espaço não-separável e Variation Selectors impedem o parsing dos emojis | Espaço normal (U+0020) e emoji base — **relevante quando o LLM gera as tarefas** |
| `file.backlinks` no Bases | Marcado como pesado na doc oficial | Evitar em bases sobre vault grande |
| `.excalidraw.md` no git | Arquivos grandes, diffs ilegíveis | Aceitar, ou `.gitattributes` marcando como binário |

---

## 9. Stack mínimo × stack completo

### Tabela de decisão

| # | Componente | Tipo | Mínimo | Completo | Justificativa |
|---|---|---|:---:|:---:|---|
| 1 | **Bases** | Core | ✅ | ✅ | Toda a camada de painéis e consultas. Substitui o Dataview. |
| 2 | **Daily notes** | Core | ✅ | ✅ | Diário. Zero dependência. |
| 3 | **Canvas** | Core | ✅ | ✅ | Formato aberto (JSON Canvas) — o LLM **gera** canvases. |
| 4 | **Templates** | Core | ✅ | — | Só se não usar Templater. Substituído no completo. |
| 5 | **Backlinks · Outgoing links · Graph · Tag pane · Outline · Search · Properties · File recovery** | Core | ✅ | ✅ | Já vêm ligados. Essenciais ao Memex. |
| 6 | **Obsidian Git** | Community | ✅ | ✅ | Versionamento e histórico. **Desktop only.** |
| 7 | **Templater** | Community | — | ✅ | Folder Templates = schema automático por pasta. **O maior ganho isolado do stack.** |
| 8 | **Linter** | Community | — | ✅ | Frontmatter canônico. Diffs legíveis. |
| 9 | **Local REST API with MCP** | Community | — | ✅ | O agente opera dentro do Obsidian, não por baixo. |
| 10 | **Web Clipper** | Extensão | — | ✅ | Alimenta as fontes brutas com metadados prontos. |
| 11 | **QuickAdd** | Community | — | ✅ | *Capture* = porta de entrada humana rápida. |
| 12 | **Find orphaned files** | Community | — | ✅ | Insumo do lint: acha páginas órfãs e links quebrados. |
| 13 | **Tasks** | Community | — | ✅ | Só se houver gestão real de tarefas. Senão, checkbox + Bases basta. |
| 14 | **Advanced URI** | Community | — | ✅ | Ponte para automação externa. |
| 15 | **Omnisearch** | Community | — | 🟡 | Busca tolerante a erro. Conforto, não necessidade. |
| 16 | **Tag Wrangler** | Community | — | 🟡 | Higiene de taxonomia. ⚠️ parado desde 05/2025. |
| 17 | **Excalidraw** | Community | — | 🟡 | Só se **você** for desenhar à mão. O LLM prefere Canvas. |
| 18 | **Dataview** | Community | — | 🟡 | Escape hatch pontual. **JS desligado.** Estagnado desde 04/2025. |
| 19 | **Style Settings** | Community | — | 🟡 | Só se o tema exigir. |
| 20 | **Kanban** | Community | — | 🔴 | Formato MD é seguro, mas procura mantenedor. Bases `cards` cobre. |
| 21 | **Calendar** | Community | — | 🔴 | **Abandonado desde 06/2024.** Não incluir. |
| 22 | **Periodic Notes · Datacore · Metadata Menu · Janitor** | Community | — | 🔴 | Abandonado · WIP · schema duplicado · destrutivo. |
| 23 | **Copilot · Smart Connections · Homepage · Various Complements** | Community | — | 🟡 | Conforto. Nenhum é estrutural. |

### 🪶 Stack mínimo — core + 1 community

> **Bases · Daily notes · Canvas · Templates · Properties · Backlinks · Graph · Tags · Search · File recovery — e Obsidian Git.**

Tudo é core, exceto o Git. Sobrevive a qualquer atualização do Obsidian. Zero risco de plugin abandonado.

**E é surpreendentemente completo em 2026**, precisamente porque o Bases fechou o buraco que o Dataview preenchia. Um vault Memex funcional em cima só disso é viável — não é um stack "de brinquedo".

**O que falta:** aplicação automática de template por pasta, normalização de frontmatter, captura rápida, detecção de órfãos, e operação por agente via MCP.

### 🎛️ Stack completo — mínimo + 8 community + 1 extensão

> **+ Templater · Linter · Local REST API (MCP) · QuickAdd · Find orphaned files · Tasks · Advanced URI · Omnisearch · Tag Wrangler — e o Web Clipper (extensão de navegador).**

O vault vira um sistema mantido: cada nota nasce com schema (Templater), é normalizada (Linter), tem porta de entrada (QuickAdd + Web Clipper), é auditável (Find orphaned files) e é operável por agente (MCP).

**Custo assumido:** 9 dependências externas. Todas verificadas como vivas em julho/2026, **exceto o Tag Wrangler** — parado há 14 meses, mas de escopo pequeno e sem formato próprio, então o risco é baixo: se quebrar, você não perde dados.

### Ordem de adoção

**Comece pelo mínimo.** Instale, use por algumas semanas, e só então adicione — **um por vez**, nesta ordem:

| Ordem | Adicione | Quando |
|---|---|---|
| 1 | **Templater** (folder templates) | Assim que houver mais de duas pastas tipadas. Maior ganho isolado do stack. |
| 2 | **Linter** (só as regras de YAML) | Assim que o LLM começar a escrever em volume. Antes disso não há divergência para corrigir. |
| 3 | **Local REST API + MCP** | Quando quiser o agente operando dentro do Obsidian em vez de pelo filesystem. |
| 4 | **QuickAdd + Web Clipper** | Quando o gargalo virar a **entrada** de conteúdo, não a organização dele. |
| 5 | **Find orphaned files** | Quando o vault passar de ~150 notas — abaixo disso você acha os órfãos no olho. |
| 6 | **Tasks · Advanced URI · Omnisearch · Tag Wrangler** | Só sob demanda comprovada. Cada um resolve uma dor específica; sem a dor, é dependência gratuita. |

**Não instale:** Calendar, Periodic Notes, Datacore, Metadata Menu, Janitor.
**Instale com ressalva declarada:** Dataview (com JS desligado, como escape hatch) e Kanban (sabendo que procura mantenedor).

### Duas regras de higiene que valem mais que a escolha de plugins

1. **Não atualize plugins em massa.** Um por vez, com o vault commitado. A pergunta "o que quebrou?" é respondível com um plugin atualizado e impossível com oito.
2. **Prefira formatos que sobrevivem ao plugin.** Kanban (Markdown) e Excalidraw (`.excalidraw.md`) são seguros nesse sentido: se o plugin morrer, o arquivo continua legível. Formato binário ou proprietário, não.

---

## 10. Apêndice — o que NÃO foi verificado

Lista honesta e explícita, reproduzida do dossiê de pesquisa. **Não trate nada abaixo como confirmado.**

| # | Item | Situação |
|---|---|---|
| 1 | Se houve release estável do Obsidian entre **abril e julho/2026** | O arquivo oficial diz `1.12.7` (23/03/2026). Pode haver release fora do GitHub. |
| 2 | Nome exato e default da opção **"Enable JavaScript Queries"** do Dataview | Não achei na documentação oficial. Confira em Settings → Dataview. |
| 3 | Página **"Common Issues"** do Obsidian Git | Está listada no índice, mas a URL direta retornou 404. Não li o conteúdo. |
| 4 | Estratégia oficial de **resolução de conflito** do Obsidian Git | Não documentada nas páginas acessíveis. |
| 5 | Lista de `.gitignore` recomendada para vaults | **Consenso de comunidade, não documentação oficial.** |
| 6 | Assinaturas exatas de `tp.frontmatter`, `tp.system`, `tp.web`, `tp.hooks`, `tp.config`, `tp.app`, `tp.obsidian` | Confirmei que os módulos existem; li em detalhe apenas `tp.date` e `tp.file`. |
| 7 | **Task Format alternativo (estilo Dataview)** do plugin Tasks | A seção existe na doc; não li a página. |
| 8 | Suporte e desempenho do **Omnisearch no mobile** | Não mencionado no README. |
| 9 | Qual rota MCP é mais estável: **plugin Local REST API** vs. **`mcp-obsidian` externo** | Ambos existem e estão vivos. **Não testei nenhum.** |
| 10 | Política de privacidade e envio de dados de **Copilot** e **Smart Connections** | Não verificado. Relevante para LGPD em vaults com dado sensível. |
| 11 | Custo real de indexação (RAM e tempo) do **Omnisearch** e do **Smart Connections** | Sem benchmarks na documentação. |
| 12 | Se o **Calendar** ainda funciona no Obsidian 1.12/1.13 | Não testado. Provavelmente sim, mas sem garantia. |
| 13 | Detalhes do **plugin Maps** exigido pela Map view do Bases | Confirmei que é exigido; não pesquisei o plugin em si. |
| 14 | Estabilidade da **Bases API** para plugins de terceiros | Introduzida no 1.10; maturidade não avaliada. |
| 15 | Versões "latest" no `community-plugin-stats.json` | O arquivo lista versões **sem ordenação garantida** — as datas usadas aqui vieram da API do GitHub, não desse campo. |

Some a estas o item 16, específico deste kit: ❓ **os arquivos `data.json` do Linter, Local REST API, Omnisearch, Find orphaned files, Tag Wrangler e Advanced URI não foram extraídos de um vault real** — o dossiê forense cobriu apenas Templater, Dataview, Tasks, QuickAdd, Obsidian Git, Calendar, Kanban e Excalidraw. Por isso os arquivos correspondentes em `obsidian/plugins/` saem **vazios**, para configuração pela interface. Ver `obsidian/README.md`.

---

## Links

**Obsidian oficial** — ⚠️ `help.obsidian.md` agora redireciona (301) para `obsidian.md/help`. Use o domínio novo em documentos novos.

| Assunto | URL |
|---|---|
| Bases (índice) | <https://obsidian.md/help/bases> |
| Bases — criar | <https://obsidian.md/help/bases/create-a-base> |
| Bases — sintaxe | <https://obsidian.md/help/bases/syntax> |
| Bases — views | <https://obsidian.md/help/bases/views> |
| Bases — fórmulas | <https://obsidian.md/help/bases/formulas> |
| Bases — funções | <https://obsidian.md/help/bases/functions> |
| Bases — API de views (devs) | <https://docs.obsidian.md/Plugins/Releasing/Bases+views> |
| Properties | <https://obsidian.md/help/editing-and-formatting/properties> |
| Callouts | <https://obsidian.md/help/editing-and-formatting/callouts> |
| Tags | <https://obsidian.md/help/editing-and-formatting/tags> |
| Links internos | <https://obsidian.md/help/linking-notes-and-files/internal-links> |
| Canvas | <https://obsidian.md/help/plugins/canvas> |
| **JSON Canvas 1.0 (spec)** | <https://jsoncanvas.org/spec/1.0/> |
| Daily notes | <https://obsidian.md/help/plugins/daily-notes> |
| Templates | <https://obsidian.md/help/plugins/templates> |
| Sync | <https://obsidian.md/help/plugins/sync> |
| Web Clipper (ajuda) | <https://obsidian.md/help/obsidian-web-clipper> |
| Web Clipper (produto) | <https://obsidian.md/clipper> |
| Changelog | <https://obsidian.md/changelog/> |
| Fonte da ajuda em Markdown | <https://github.com/obsidianmd/obsidian-help> |
| Releases | <https://github.com/obsidianmd/obsidian-releases/releases> |

**Plugins do stack**

| Plugin | Repositório | Documentação |
|---|---|---|
| Templater | <https://github.com/SilentVoid13/Templater> | <https://silentvoid13.github.io/Templater/> |
| ↳ settings | — | <https://silentvoid13.github.io/Templater/settings.html> |
| ↳ funções internas | — | <https://silentvoid13.github.io/Templater/internal-functions/overview.html> |
| ↳ user functions | — | <https://silentvoid13.github.io/Templater/user-functions/overview.html> |
| Obsidian Git | <https://github.com/Vinzent03/obsidian-git> | <https://publish.obsidian.md/git-doc> |
| Linter | <https://github.com/platers/obsidian-linter> | <https://platers.github.io/obsidian-linter/> |
| Local REST API + MCP | <https://github.com/coddingtonbear/obsidian-local-rest-api> | (README) |
| ↳ MCP externo (alternativa) | <https://github.com/MarkusPfundstein/mcp-obsidian> | (README) |
| QuickAdd | <https://github.com/chhoumann/quickadd> | <https://quickadd.obsidian.guide/> |
| Find orphaned files | <https://github.com/Vinzent03/find-unlinked-files> | (README) |
| Tasks | <https://github.com/obsidian-tasks-group/obsidian-tasks> | <https://publish.obsidian.md/tasks/Introduction> |
| ↳ formato emoji | — | <https://publish.obsidian.md/tasks/Reference/Task+Formats/Tasks+Emoji+Format> |
| Advanced URI | <https://github.com/Vinzent03/obsidian-advanced-uri> | (README) |
| Omnisearch | <https://github.com/scambier/obsidian-omnisearch> | (README) |
| Tag Wrangler | <https://github.com/pjeby/tag-wrangler> | (README) |
| Excalidraw | <https://github.com/zsviczian/obsidian-excalidraw-plugin> | <https://excalidraw-obsidian.online/> |
| Dataview | <https://github.com/blacksmithgu/obsidian-dataview> | <https://blacksmithgu.github.io/obsidian-dataview/> |
| ↳ estrutura DQL | — | <https://blacksmithgu.github.io/obsidian-dataview/queries/structure/> |
| ↳ API JS | — | <https://blacksmithgu.github.io/obsidian-dataview/api/intro/> |
| Web Clipper | <https://github.com/obsidianmd/obsidian-clipper> | <https://obsidian.md/help/obsidian-web-clipper> |

**Fora do stack (para conferência)**

| Plugin | Repositório |
|---|---|
| Calendar 🔴 | <https://github.com/liamcain/obsidian-calendar-plugin> |
| Periodic Notes 🔴 | <https://github.com/liamcain/obsidian-periodic-notes> |
| Kanban 🟠 | <https://github.com/obsidian-community/obsidian-kanban> |
| Datacore 🔴 WIP | <https://github.com/blacksmithgu/datacore> |
| Metadata Menu 🔴 | <https://github.com/mdelobelle/metadatamenu> |
| Janitor ⚠️ | <https://github.com/Canna71/obsidian-janitor> |
| Style Settings | <https://github.com/obsidian-community/obsidian-style-settings> |
| Various Complements | <https://github.com/tadashi-aikawa/obsidian-various-complements-plugin> |
| Copilot | <https://github.com/logancyang/obsidian-copilot> |
| Smart Connections | <https://github.com/brianpetro/obsidian-smart-connections> |

---

**Arquivos de configuração prontos:** `obsidian/` — um `.json` por arquivo de config, com placeholders `{{NOME_DA_PASTA}}`. Comece pelo `obsidian/README.md`.
