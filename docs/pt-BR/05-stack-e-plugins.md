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
| **Claudian** | `realclaudian` ⚠️ | Traz o **Claude Code/Codex para dentro do Obsidian**: chat lateral, inline edit com diff, plan mode. É a UI do agente — **não** um chat embutido. | 🔵 **RECOMENDADO com condições** — ver 5b | 🟢 Vivo — release 2.0.41 em 24/07/2026, push 26/07/2026; 1,54M downloads | <https://github.com/YishenTu/claudian> |
| **Web Clipper** | *(extensão de navegador, não plugin)* | Captura páginas web como Markdown com frontmatter pronto | ✅ **ESSENCIAL** | 🟢 Oficial da Obsidian — push 24/07/2026 | <https://obsidian.md/clipper> |
| **Tasks** | `obsidian-tasks-plugin` | **Sintaxe consultável de pendência:** prazo, prioridade, recorrência e consulta agregada dentro das notas | ✅ **ESSENCIAL** | 🟢 Vivo — release 8.3.0 em 23/07/2026, push 24/07/2026 | <https://github.com/obsidian-tasks-group/obsidian-tasks> |
| **Excalidraw** | `obsidian-excalidraw-plugin` | **Conhecimento espacial:** diagrama de área, funil ou processo salvo como `.excalidraw.md` — dentro do vault, versionado e linkável | ✅ **ESSENCIAL** | 🟢 Vivo — release 2.25.3 em 09/07/2026, push 26/07/2026 | <https://github.com/zsviczian/obsidian-excalidraw-plugin> |
| **QuickAdd** | `quickadd` | *Capture* e *Template*: porta de entrada humana rápida | 🔵 **RECOMENDADO** | 🟢 Vivo — release 2.19.1 em 11/07/2026, push 26/07/2026 | <https://github.com/chhoumann/quickadd> |
| **Find orphaned files and broken links** | `find-unlinked-files` | Relatório de páginas órfãs e links quebrados — insumo do lint | 🔵 **RECOMENDADO** | 🟢 Vivo — push 26/07/2026 | <https://github.com/Vinzent03/find-unlinked-files> |
| **Advanced URI** | `obsidian-advanced-uri` | URIs `obsidian://` para automação externa | 🔵 **RECOMENDADO** | 🟢 Vivo — push 26/07/2026 | <https://github.com/Vinzent03/obsidian-advanced-uri> |
| **Omnisearch** | `omnisearch` | Busca com ranking BM25, tolerante a erro de digitação | 🟡 **OPCIONAL** | 🟢 Vivo — release 1.29.3 em 24/05/2026, push 23/07/2026 | <https://github.com/scambier/obsidian-omnisearch> |
| **Tag Wrangler** | `tag-wrangler` | Renomear/mesclar tags atualizando o vault inteiro | 🟡 **OPCIONAL** | 🟠 Parado — último push 14/05/2025 | <https://github.com/pjeby/tag-wrangler> |
| **Dataview** | `dataview` | Inline fields e DQL — **escape hatch**, com JS desligado | 🟡 **OPCIONAL** | 🟠 **Estagnado** — último release 0.5.70 em **07/04/2025** | <https://github.com/blacksmithgu/obsidian-dataview> |

> **Mudança de veredito registrada (26/07/2026).** Tasks saiu de 🔵 RECOMENDADO e Excalidraw saiu de 🟡 OPCIONAL — **ambos são ESSENCIAIS.** A justificativa não é de preferência nem de popularidade: é de **função do vault**, e está desenvolvida na seção 3.5. Os dois passam nas três perguntas da régua da seção 1 (formato sobrevive ao plugin, plugin vivo, dependência substituível), então a promoção não aumenta o risco estrutural do stack.

### Comunidade — fora do stack

| Plugin | `id` | Para que serve | Veredito | Manutenção (26/07/2026) | Link |
|---|---|---|---|---|---|
| **Calendar** | `calendar` | Widget lateral de calendário para navegar as dailies | 🔴 **EVITAR** | 🔴 **Abandonado** — último push **22/06/2024**; último release taggeado é `2.0.0-beta.2`, de **20/04/2021** | <https://github.com/liamcain/obsidian-calendar-plugin> |
| **Kanban** | `obsidian-kanban` | Quadros kanban em Markdown | 🔴 **EVITAR** | 🟠 Último release **2.0.51 em 31/05/2024**; **548 issues abertas**; README diz que **procura mantenedor** | <https://github.com/obsidian-community/obsidian-kanban> |
| **Periodic Notes** | `periodic-notes` | Notas diárias/semanais/mensais | 🔴 **EVITAR** | 🔴 **Abandonado** — release `1.0.0-beta.3` de **14/04/2022**, push 23/08/2024 | <https://github.com/liamcain/obsidian-periodic-notes> |
| **Notebook Navigator** | `notebook-navigator` | Calendário de dailies + agrupamento temporal — **dentro de um substituto do explorador de arquivos** | 🟡 **ESCAPE HATCH nomeado** — só se a seção 4b não bastar | 🟢 **Excelente** — 3.2.4 em 20/07/2026, push 26/07/2026, **124 issues fechadas em 60 dias** | <https://github.com/johansan/notebook-navigator> |
| **Calendar Bases** | `calendar-bases` | View de calendário **para o próprio Bases** (usa a Bases API) | 🟡 **Reavaliar em 1.0** | 🟡 `0.2.8` em 06/04/2026 · **0 commits em 90 dias** | <https://github.com/edrickleong/obsidian-calendar-bases> |
| **Journals** | `journals` | Sucessor declarado de Daily Notes + Periodic Notes | 🔴 **EVITAR** | 🟠 Release de **ago/2025**; `main` congelada desde **01/01/2026**; 63 issues abertas. Exige **desativar o core Daily Notes** | <https://github.com/srg-kostyrko/obsidian-journal> |
| **Datacore** | — | Sucessor do Dataview, 10× a 100× mais rápido | 🔴 **EVITAR por ora** | Versão **0.1.29**, autodeclarado *work-in-progress* | <https://github.com/blacksmithgu/datacore> |
| **Metadata Menu** | `metadata-menu` | Impõe schema e tipos ao frontmatter, com validação | 🔴 **EVITAR neste caso** | Vivo, mas cria **segunda fonte de verdade** sobre schema | <https://github.com/mdelobelle/metadatamenu> |
| **Janitor** | `janitor` | Varredura de manutenção com **deleção em lote** | 🔴 **EVITAR** | Vivo (release 1.1.3 em 03/05/2026), mas é **destrutivo** | <https://github.com/Canna71/obsidian-janitor> |
| **Style Settings** | `obsidian-style-settings` | UI para as variáveis CSS de temas | 🟡 Só se o tema exigir | 🟠 Último release **1.0.9 em 24/08/2024** | <https://github.com/obsidian-community/obsidian-style-settings> |
| **Copilot** | `copilot` | Chat com LLM dentro do Obsidian | 🟡 Redundante | Vivo | <https://github.com/logancyang/obsidian-copilot> |
| **Smart Connections** | `smart-connections` | Notas relacionadas por similaridade semântica | 🟡 Redundante | Vivo | <https://github.com/brianpetro/obsidian-smart-connections> |

Copilot e Smart Connections são redundantes por um motivo específico deste kit: **o vault já é operado por um agente externo mais capaz que qualquer chat embutido.** O único ganho real seria o Smart Connections descobrindo conexões que o agente não pensaria em procurar — ao custo de gerar embeddings do vault inteiro e manter um índice paralelo que ninguém audita.

> ⚠️ **Esse argumento não vale para o Claudian, e a diferença é categórica.** Copilot e Smart Connections são chats embutidos: modelos menores, com contexto do vault, competindo com o agente externo. O Claudian **não compete com o agente externo — ele é o agente externo**, aberto como subprocesso, com uma janela dentro do Obsidian. Não é a mesma categoria de coisa, e por isso recebe veredito diferente. Ver seção 5b.

❓ **Não verificado:** a política de privacidade de ambos, se enviam conteúdo do vault para APIs externas por padrão, e o custo. **Verifique antes de apontar qualquer um deles para um vault com dados sensíveis** — obrigação de LGPD é sua, não do plugin.

---

## 3. Os três descartes que doem

Descartar um plugin popular exige justificar. Os três abaixo estão em praticamente todo tutorial de Obsidian que você vai encontrar.

### Calendar — abandonado, e não há sucessor vivo

Último push no repositório: **22/06/2024**. Mais de dois anos. O último release taggeado no GitHub é de **abril de 2021**. Os 2,9 milhões de downloads são peso histórico acumulado, não sinal de vida.

Pior que a data: o README do próprio Calendar declara que a funcionalidade de weekly notes foi **deprecada e movida para o Periodic Notes** — *"In the future, the functionality will be removed from the Calendar plugin."* E o **Periodic Notes está igualmente abandonado**: último release em abril de 2022, último push em agosto de 2024.

**Ou seja: o Calendar aponta para um sucessor que também morreu.** É um plugin sem manutenção que participa da **criação de arquivos** — a pior categoria possível de dívida técnica num vault automatizado.

Este descarte pesa mais desde que o **diário virou obrigatório** no kit. Navegação temporal deixou de ser conforto e virou função de núcleo — por isso a resposta completa ("o que usar no lugar") ganhou seção própria: **4b**.

#### "Mas tem um fork mantido" — não tem

É a resposta padrão em fórum, e ela não sobrevive à verificação. Em 26/07/2026 varri, pela API do GitHub, **todos os forks do `obsidian-calendar-plugin` com push posterior a junho/2025**. São dezenas, e o mais estrelado tem **4 stars** — todo o resto tem zero. São cópias pessoais, não manutenção comunitária.

E o teste que encerra o assunto: **nenhum deles está no registro oficial da comunidade.** Busquei nominalmente por `calendar-remastered`, `obsidian-calendar-plugin-remastered` e `timely` no `community-plugins.json` — **nenhum dos três existe**. Mesma verificação nos forks do Periodic Notes: 13 com push desde jun/2025, stars máximo = 1, **nenhum publicado**.

Resgates comunitários **acontecem** neste ecossistema — `full-calendar-remastered`, `timelines-revamped` e `seafile-continued` estão todos no registro e todos vivos. **O Calendar simplesmente não teve o seu.** Instalar um fork de 0 star por sideload num vault operado por LLM troca um plugin abandonado por um plugin abandonado *e* não auditado.

> 📌 **Registrado para a discussão não se repetir.** Quando alguém perguntar "não existe um fork mantido?", a resposta é: **não, e foi verificado no registro, não no boato.** Se algum dia existir, ele vai aparecer no `community-plugins.json` — é lá que se confere, não no fórum.

#### E os plugins de calendário que estão vivos?

Existem, e foram todos verificados em 26/07/2026. **Nenhum entra no stack** — cada um por um motivo diferente:

| Plugin | `id` | Manutenção verificada | Por que fica fora |
|---|---|---|---|
| **Notebook Navigator** | `notebook-navigator` | 🟢 **Excelente** — 3.2.4 em 20/07/2026, push 26/07/2026, **124 issues fechadas em 60 dias** contra 11 abertas | Cobre a função inteira. Mas o manifesto declara o escopo real: *"**replace the default file explorer**"*. É a barra lateral inteira, não um widget. **É o escape hatch nomeado da seção 4b** — não a recomendação padrão. |
| **Calendar Bases** | `calendar-bases` | 🟡 0.2.8 em 06/04/2026 · **0 commits em 90 dias** | **Arquitetura ideal:** usa a Bases API, então não cria formato paralelo — só acrescenta um `type:` de view ao `.base`. Mas está em `0.2.x`, parado há ~3,5 meses, e duplica uma feature core já planejada. **Reavaliar se chegar a 1.0.** |
| **Journals** | `journals` | 🟠 Release de **ago/2025**; `main` congelada desde **01/01/2026**; **63 issues abertas, 1 fechada em 60 dias** | ⚠️ **O push recente engana:** toda a atividade de 2026 está numa branch `v3-ai`, não na `main`. Está em reescrita, não em manutenção. **E o README manda desativar o core Daily Notes** — trocar core por comunidade em reescrita é o pior negócio possível aqui. |
| **Prisma Calendar** | `prisma-calendar` | 🟢 2.20.1 em 09/06/2026 | **Freemium** — e a integração com Bases é justamente a parte **paga**, com verificação de licença online. Além disso resolve *planejamento*, não navegação do diário. |
| **Chronology** | `chronology` | 🟡 1.1.16 em 03/05/2026 | Calendário lateral por data de criação/modificação, com heatmap. **Sem licença detectável** (`NOASSERTION` na API) e **um ano parado** entre 1.1.14 e 1.1.15. |
| **Daily notes calendar** | `daily-note-calendar` | 🟡 2.8.0 em 12/04/2026 · 0 commits em 90 dias | Substituto direto e honesto do Calendar — que parou logo depois de um ciclo intenso em abril. |
| **Full Calendar Remastered** | `full-calendar-remastered` | 🟢 0.13.5 em 21/07/2026 | Resgate bem-sucedido do Full Calendar. Mas é calendário de **eventos/ICS/Google**, não navegação de diário. **Fora de escopo** — listado aqui só para não voltar como sugestão. |

#### O dado que fecha a decisão: o core já assumiu isso

O **roadmap oficial da Obsidian** (<https://obsidian.md/roadmap/>) lista **"Display files as an interactive calendar"** — a view de calendário para Bases — no estágio **Planned**. A view de Kanban para Bases já está em **Active**, à frente na fila. Para contexto de ritmo: Map view, List view, agrupamento, summaries e a **Bases API** saíram todos em nov/2025, e a busca em Bases em fev/2026.

*Planned* não tem data, e não é motivo para esperar sentado. Mas é motivo para **não adotar dependência externa agora**: qualquer plugin de calendário instalado hoje é uma aposta contra uma função que o core **declarou publicamente que vai absorver**. No dia em que a view nativa sair, o plugin vira dívida a remover e a configuração feita nele vira migração.

> 📌 **Este é o argumento mais forte da decisão, e está escrito aqui de propósito.** Daqui a seis meses alguém vai reabrir "por que o kit não tem calendário?". A resposta não é "não gostamos de plugin" — é **manutenção verificada + roadmap core**. Se a view nativa sair, esta seção inteira caduca e deve ser reescrita.

**O que usar no lugar:** seção **4b**, com o `.base` pronto.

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

## 3.5. As duas promoções — Tasks e Excalidraw

Um plugin vira essencial neste kit quando o vault **perde uma função inteira** sem ele. Não é sobre gosto, nem sobre quantas pessoas usam: é sobre o que deixa de existir. Os dois casos abaixo caíram nessa régua.

### Tasks — o que transforma diário em instrumento de continuidade

O vault não serve só para guardar o que aconteceu. Metade do valor dele está na pergunta oposta: **o que está pendente e o que vem depois.** Um vault que só olha para trás é um arquivo morto bem organizado.

Sem uma sintaxe de tarefa consultável, "pendência" vira **texto solto**. A frase *"falta confirmar o orçamento com a Ana"* fica dentro de uma ata de reunião de três semanas atrás. Ela está registrada — e está perdida. Ninguém encontra o que não sabe procurar, e o LLM não tem como distinguir aquela frase de qualquer outra frase da mesma página. O único jeito de reencontrá-la é reler a reunião inteira, que é exatamente o trabalho que o vault existia para eliminar.

O checkbox nativo do Markdown resolve metade do problema: dá o marcador visual, mas não dá **quando**, **quão importante** nem **de novo quando**. O que o Tasks acrescenta são as quatro coisas que faltam:

| O que dá | Sintaxe | Por que muda o vault |
|---|---|---|
| **Prazo** | `📅 2026-08-14` | Uma pendência sem data não é pendência, é intenção. Com data, ela entra numa linha do tempo consultável. |
| **Prioridade** | `⏫` `🔼` `🔽` | Trinta pendências abertas sem ordem valem o mesmo que nenhuma. |
| **Recorrência** | `🔁 every week` | O que se repete deixa de depender de alguém lembrar de recriar a linha. |
| **Consulta agregada** | bloco ` ```tasks ` | **É a peça decisiva.** As tarefas vivem espalhadas nas páginas em que fazem sentido — a reunião, o projeto, o processo — e são **lidas juntas**, num único painel, sem serem movidas para lugar nenhum. |

Esse último ponto é o argumento estrutural, e vale separá-lo do resto. Sem consulta agregada, você é obrigado a escolher entre **contexto** (a pendência mora onde ela nasceu, e ninguém a vê) e **visibilidade** (a pendência mora numa lista central, e perde o motivo de existir). O Tasks dissolve a escolha: escreva onde nasceu, leia onde precisa.

E há um ganho específico de vault mantido por LLM. As datas automáticas (`➕` criação, `✅` conclusão, `❌` cancelamento) são carimbadas pelo plugin, não pelo agente. **Data que o LLM não escreve é data que o LLM não erra** — e é a única data do vault com essa garantia.

**Por que passa na régua da seção 1:** o formato é uma linha de Markdown com emojis. Se o plugin morrer amanhã, `- [ ] revisar contrato 📅 2026-08-14 ⏫` continua sendo uma linha legível numa nota — perde-se a renderização e a consulta, nunca o dado. O plugin está vivo (release 8.3.0 em 23/07/2026) e é mantido por equipe, não por uma pessoa só.


#### "Eu já uso Todoist — preciso disso?"

Sim, e a pergunta parte de uma confusão que vale desfazer com cuidado, porque ela reaparece toda vez: **gerenciador externo e Tasks não competem. São escopos diferentes.**

| | Gerenciador externo (Todoist, Things, TickTick) | Tasks no vault |
|---|---|---|
| **O que guarda** | Tarefa de **execução e vida** | Pendência **ancorada no conhecimento** |
| **Exemplos** | "Ligar para o contador", "comprar passagem", "academia 7h" | "Falta confirmar esse dado com a Ana", "esta decisão depende da reunião de quinta", "esta página fica incompleta até chegar a fonte" |
| **Onde precisa estar** | No bolso — notificação, celular, recorrência, compartilhamento | **Ao lado da página que a gerou** |
| **Sobrevive sozinha numa lista?** | Sim — é para isso que a lista existe | **Não.** Sem o contexto, vira uma frase sem sentido |

**O critério prático, em uma linha:** *se a pendência morre sem o contexto da página, ela pertence ao vault; se sobrevive sozinha numa lista, pertence ao app externo.*

Repare no que acontece quando essa distinção é ignorada nas duas direções. Jogar a pendência de conhecimento no Todoist produz um item ilegível três dias depois — *"confirmar dado"*, e ninguém lembra qual dado, de qual página, para quê. Na prática ninguém faz isso; a pendência simplesmente **não é registrada em lugar nenhum**, e some. E puxar a lista de execução para dentro do vault produz o oposto: um gerenciador de tarefas pior que o que a pessoa já tem, sem notificação e sem celular, que ela abandona na segunda semana — levando junto a confiança nas tarefas que **eram** do vault.

> ⚠️ **O kit não sincroniza com gerenciador externo, e não pretende sincronizar.** Não é lacuna de roadmap, é decisão: sincronizar exigiria decidir qual das duas pontas manda em caso de divergência, e a resposta certa muda item a item. **Duas ferramentas com escopos distintos e nenhuma sincronia** é mais estável que uma sincronia que erra silenciosamente. Quem quer as duas coisas mantém as duas, cada uma no seu escopo.

**Na entrevista isso vira uma regra concreta:** `tarefas_externas: true` (a pessoa já tem gerenciador) **limita o escopo do Tasks, não o remove.** O vault não vira gerenciador de tarefas; e continua registrando pendência ancorada na página.

> ⚠️ **A armadilha que reaparece:** espaço não-separável (NBSP) e Variation Selectors **impedem o parsing dos emojis**, e o Tasks ignora a tarefa em silêncio. É especialmente relevante aqui, porque quem gera a maioria das tarefas é o LLM. Espaço normal (U+0020) e emoji base. Ver seção 8.

#### A fronteira do Tasks: ele cobre o futuro, não o passado

Este documento afirma acima que o Tasks é "o que transforma diário em instrumento de continuidade". Isso é verdade **de um lado só**, e a fronteira precisa estar escrita — senão o Tasks é adotado achando que resolve a necessidade temporal inteira, e ela não é.

A limitação é estrutural, não de features: **o Tasks indexa linhas de tarefa, não notas.** Tudo que não é uma linha `- [ ]` é invisível para ele.

| Necessidade | Tasks cobre? |
|---|---|
| "O que está pendente esta semana" | ✅ **Totalmente.** É a especialidade dele (`due`, `scheduled`, `start`, `happens`, filtros relativos) |
| "O que concluí no mês passado" | ✅ Via `done after/before` |
| "Abrir a daily de 14/07" | ❌ Ele não navega para notas |
| **"O que eu escrevi na semana passada"** | ❌ **Não.** Registro, decisão, ata, resumo, ideia solta — **nada disso é tarefa** |
| "Ver o mês" / quais dias têm daily | ❌ Não |
| "Quais dias deixei de escrever" (lacunas) | ❌ Não |
| "Neste dia, ano passado" | ❌ Não |

**Em uma linha: o Tasks cobre integralmente o eixo prospectivo — *o que vem pela frente*. Cobre quase nada do eixo retrospectivo — *o que aconteceu*.** E o diário deste kit existe majoritariamente para o retrospectivo: ele é o registro do que foi feito, decidido e observado.

Os dois eixos são complementares e **não se substituem**:

```
Tasks   →  pendências datadas  →  o futuro   →  bloco ```tasks
Bases   →  notas datadas       →  o passado  →  arquivo .base  (seção 4b)
```

> 🔴 **E uma nota de segurança que precisa estar aqui: `group by function` do Tasks é JavaScript.**
>
> O Tasks tem instruções prontas de agrupamento por data — `group by due`, `scheduled`, `start`, `done`, `created`, `cancelled` e `happens`. **Mas não tem agrupamento por mês, semana ou trimestre.** Para isso a documentação oficial manda usar `group by function`, que recebe uma **expressão JavaScript** (ex.: formatar como `"YYYY-MM MMM"`).
>
> A superfície não é a mesma do DataviewJS — roda no contexto do Tasks, não com acesso ao objeto `app` do Obsidian. Mas **é código executando a partir do conteúdo de uma nota**, e este kit desliga DataviewJS por princípio (seção 7). Coerência exige tratar os dois pelo mesmo critério.
>
> **Regra do kit:** `group by function` é **exceção justificada, nunca padrão**. E para o caso mais comum — **agrupar o diário por mês** — não é preciso exceção nenhuma: o `.base` da **seção 4b** faz isso **sem uma linha de JavaScript**. Antes de escrever um `group by function`, verifique se a pergunta não é sobre *notas* em vez de *tarefas*. Quase sempre é.

### Excalidraw — o conhecimento que não cabe em lista

Parte do que um vault precisa guardar é **espacial e relacional**, não sequencial: como as áreas se ligam, como o funil flui, como o processo se encadeia, onde ele trava. Isso não é uma lista com sub-itens — é uma forma. Descrever em bullets um fluxo com dois caminhos que se reencontram custa três parágrafos e ainda sai ambíguo; desenhado, custa trinta segundos e não admite duas leituras.

O ponto não é "ter uma ferramenta de desenho". É **onde o desenho fica.** Sem Excalidraw no vault, o diagrama nasce no Miro, no Figma, no Draw.io ou num guardanapo, e volta para o vault como **imagem morta**: um PNG que ninguém consegue editar sem reabrir a outra ferramenta, que não tem link para nada, que não aparece em busca, e que envelhece calado — porque o dia em que o processo muda, o PNG continua mostrando o processo antigo com toda a autoridade de um diagrama oficial.

Um arquivo `.excalidraw.md` inverte cada um desses pontos:

| Propriedade | Consequência prática |
|---|---|
| É Markdown (desde a v1.2.0) | Tem frontmatter, aceita tags e é indexado como qualquer nota |
| Fica dentro do vault | Versionado no git junto com o resto — dá para ver quando o desenho mudou |
| Aceita links internos | Uma caixa do diagrama aponta para `[[Processo de Onboarding]]`, e o backlink existe dos dois lados |
| Embute na nota | `![[Fluxo de Vendas.excalidraw]]` renderiza dentro da página que explica o fluxo |
| É editável no lugar | Mudou o processo? Abre e edita. Sem exportar, sem reimportar, sem "qual era a versão certa?" |

Isso é o que torna o desenho **parte da malha de links** em vez de um anexo. Um diagrama que linka e é linkado participa do vault; um PNG só ocupa espaço.

**E não colide com o Canvas.** Os dois convivem porque servem a autores diferentes: o **Canvas** (JSON Canvas, core) é o formato que o **LLM gera** — estruturado, previsível, escrevível por máquina. O **Excalidraw** é o formato que **você desenha à mão** quando está pensando, e a mão livre é justamente o que uma máquina não produz bem. Canvas para o agente montar o mapa; Excalidraw para você rabiscar a ideia antes de ela ter forma.

**Por que passa na régua da seção 1:** o formato é Markdown com o desenho embutido. Se o plugin morrer, o arquivo continua abrindo — você perde o editor, não a nota. O plugin está vivo (release 2.25.3 em 09/07/2026, push em 26/07/2026) e tem manutenção notoriamente ativa.

> ⚠️ **Duas ressalvas que vêm junto.** (1) **A pasta de destino tem que existir antes** — ver a armadilha detalhada em `obsidian/README.md`, seção do Excalidraw. (2) `.excalidraw.md` gera **arquivos grandes com diffs ilegíveis** no git. Aceite o ruído, ou marque o padrão como binário no `.gitattributes`. Ver seção 8.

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

## 4b. Navegação temporal do diário — resolvida por Bases

O diário é obrigatório neste kit. Isso torna a navegação temporal — *ver o mês, pular entre dias, achar o que fiz na semana passada* — uma função de núcleo, não um conforto. Era o que o widget do Calendar fazia. Esta seção é o substituto, e ele é **core**.

### Primeiro: o core Daily notes, com as ressalvas que faltavam

O core cria e nomeia as dailies, e oferece três comandos:

| Comando | Cobre |
|---|---|
| `Daily notes: Open today's daily note` | Ir para hoje |
| `Daily notes: Open previous daily note` | Dia anterior |
| `Daily notes: Open next daily note` | Dia seguinte |

> ⚠️ **Correção de uma imprecisão que este documento carregava.** Até 26/07/2026 esta página afirmava que *"os comandos `Daily notes: Open previous/next` cobrem a navegação"*, sem ressalva. **Não cobrem inteiramente, e a diferença aparece no uso:**
>
> 1. **`Open previous/next` só aparecem quando uma daily está em foco no editor.** Não são navegação global. Para abrir a de ontem a partir de qualquer outra nota, são **dois comandos**: `Open today's` → `Open previous`.
> 2. **Há relato de que os comandos somem do Command Palette** quando o formato de data das dailies inclui **prefixo de pasta** (`YYYY/YYYY-MM-DD`, `YYYY/MMMM/YYYY-MMM-DD`). O relato está no *Bug graveyard* do fórum oficial, **sem status de resolução registrado**.

> 🔒 **Regra do kit, derivada disso: o formato de data das dailies é `YYYY-MM-DD`, plano, sem prefixo de pasta.**
>
> **Isso é requisito funcional, não preferência estética.** Formato plano é o que mantém os comandos de navegação existindo no palette. Quem quiser as dailies separadas por ano em subpastas precisa saber que está trocando a navegação nativa por organização de pastas — e que o agrupamento visual por ano e mês o `.base` abaixo já entrega de graça, sem tocar no formato.
>
> O kit aplica isso em `obsidian/daily-notes.json`, com a chave `format` **declarada explicitamente** em vez de deixada no default. Ver `obsidian/README.md`. A convenção correspondente está em `docs/pt-BR/04-convencoes.md`, seção 2.

### O `.base` de navegação temporal

Cinco views sobre o mesmo dataset. Salve como `{{PAINEIS}}/Diario.base`, ou embuta numa nota com bloco ` ```base `. **Troque `{{DIARIO}}` pelo nome real da pasta do diário.**

```yaml
filters:
  and:
    - file.inFolder("{{DIARIO}}")
    - file.ext == "md"
    - type == "daily"

formulas:
  dia_semana: 'date(note.date).format("dddd")'
  mes: 'date(note.date).format("YYYY-MM · MMMM")'
  quando: 'date(note.date).relative()'
  dias_atras: '(today() - date(note.date)).days'
  neste_dia: 'if(date(note.date).format("MM-DD") == now().format("MM-DD") && date(note.date).year != now().year, "sim", "nao")'

properties:
  file.name:
    displayName: Dia
  formula.dia_semana:
    displayName: Dia da semana
  formula.mes:
    displayName: Mês
  formula.quando:
    displayName: Quando
  formula.dias_atras:
    displayName: Dias atrás
  status:
    displayName: Status
  focos:
    displayName: Focos

views:
  # 1. A visão padrão: as últimas 60 dailies, mais recente primeiro.
  - type: table
    name: Linha do tempo
    sort:
      - property: file.name
        direction: DESC
    limit: 60
    order:
      - file.name
      - formula.dia_semana
      - formula.quando
      - status
      - focos

  # 2. O substituto direto do widget: o mês corrente, dia a dia.
  - type: list
    name: Mês atual
    filters:
      and:
        - 'date(note.date).format("YYYY-MM") == now().format("YYYY-MM")'
    sort:
      - property: file.name
        direction: DESC
    order:
      - file.name
      - formula.dia_semana

  # 3. O que o widget NUNCA deu: o ano inteiro navegável, dobrado por mês.
  - type: table
    name: Por mês
    groupBy:
      property: formula.mes
      direction: DESC
    sort:
      - property: file.name
        direction: DESC
    order:
      - file.name
      - formula.dia_semana
      - status

  # 4. "O que eu fiz na semana passada" — a pergunta que originou a pesquisa.
  - type: list
    name: Últimos 14 dias
    filters:
      and:
        - 'formula.dias_atras <= 14'
    sort:
      - property: file.name
        direction: DESC
    order:
      - file.name
      - formula.dia_semana
      - formula.quando

  # 5. Retrospectiva: mesma data, anos anteriores.
  - type: cards
    name: Neste dia
    filters:
      and:
        - 'formula.neste_dia == "sim"'
    sort:
      - property: file.name
        direction: DESC
    cardSize: 280
    order:
      - file.name
      - formula.quando
      - focos
```

### As decisões dentro desse YAML

**`note.date`, não `date(file.name)`.** O template `Daily.md` do kit já grava `date:` no frontmatter. Usar a propriedade é mais robusto que parsear o nome do arquivo: sobrevive a renomeação e a sufixo no nome (`2026-07-26 quinta`).

> ⚠️ **Armadilha do `date`.** `date` é ao mesmo tempo **nome de propriedade** e **função** do Bases. `date(date)` funciona — há bases públicas fazendo isso — mas é ambíguo de ler e de manter, e quem mantém isto é um LLM. **Use sempre `note.date`.** Se o seu template não gravar a propriedade `date`, troque `note.date` por `file.name` em todas as fórmulas: funciona igual, com as ressalvas acima.

**`"YYYY-MM · MMMM"` no agrupamento por mês.** O prefixo numérico não é decorativo: o `groupBy` ordena o **texto** do grupo. Sem `YYYY-MM` na frente, os meses sairiam em ordem alfabética (*abril, agosto, dezembro…*). Com ele, saem cronologicamente **e** legíveis (`2026-07 · julho`).

**Filtro por `type == "daily"`, não por regex de nome.** O template do kit já carimba `type: daily`. Filtrar pela propriedade é mais barato, mais legível, e não depende de convenção de nome de arquivo.

> ### ⚠️ Duas sintaxes verificadas em uso real, **não documentadas oficialmente**
>
> Você **não vai achar isto no manual do Bases**, e precisa saber disso antes de depender delas:
>
> | Sintaxe | Situação | Como foi confirmada |
> |---|---|---|
> | **`sort:`** — ordenação das linhas, com `property` + `direction` | ❌ **Ausente** da doc oficial de sintaxe, que documenta só `order` e `groupBy` | ✅ Confirmada em `.base` de **dois repositórios públicos independentes** (`lostghos1/book-of-knowledge-vault-structure`, `nicksp/dotfiles`) |
> | **`groupBy` sobre fórmula** (`property: formula.x`) | ❌ Não explícito na doc — os exemplos oficiais só mostram propriedade comum | ✅ Confirmada em base pública (`breferrari/obsidian-mind`, agrupando por `formula.quarter`) **e** em resposta aceita do fórum oficial |
>
> **Risco assumido:** não sei desde qual versão existem, nem se são API estável ou detalhe de implementação que a interface grava. Se um `.base` do kit parar de ordenar depois de uma atualização do Obsidian, **este é o primeiro lugar para olhar.**
>
> `cardSize`, `columnSize`, `image` e `imageAspectRatio` estão na mesma categoria: vistos em `.base` reais, ausentes da doc.

**Não confunda `order` com `sort`.** É o erro mais comum: **`order` é a ordem das colunas** exibidas; **`sort` é a ordenação das linhas**. Os dois coexistem na mesma view, como no YAML acima.

### O que se ganha e o que se perde — sem enfeitar

| | Widget Calendar | `.base` temporal |
|---|---|---|
| Ver o mês corrente | ✅ grade | ✅ lista (view 2) |
| Ver **o ano inteiro** navegável | ❌ um mês por vez | ✅ dobrado por mês (view 3) |
| "O que fiz na semana passada" | ❌ só abrir dia a dia | ✅ view 4, direto |
| Ver **conteúdo** sem abrir a nota | ❌ só o número do dia | ✅ colunas: focos, status, dia da semana |
| Filtrar (só as com pendência, só um status) | ❌ | ✅ é o que Bases faz |
| Retrospectiva "neste dia" | ❌ | ✅ view 5 |
| **Um LLM consegue manter?** | ❌ config binária em `data.json` | ✅ **YAML declarativo e versionado** |
| Sobrevive ao plugin morrer | ❌ | ✅ é core |

**E o que se perde — dito sem rodeio, porque é perda real:**

| Perda | Peso honesto |
|---|---|
| **A grade 7×5 do mês.** Escanear "quais dias da primeira semana estão vazios" é genuinamente mais rápido numa grade do que numa lista. | 🟡 **Real. É o único ponto em que o widget ganha de verdade.** É perda perceptiva, não funcional — mas é perda. |
| **A visualização das lacunas.** O `.base` lista o que existe; **dia sem daily simplesmente não aparece**. O calendário mostrava a casinha vazia, e "vazia" era a informação. | 🟡 **Real.** Contornável comparando a view "últimos 14 dias" com a contagem esperada, mas é conferência manual — não é a mesma coisa. |
| Criar nota clicando num dia futuro | 🟢 Baixo — e num kit onde o LLM controla a criação de arquivos, é mais recurso do que defeito. |
| Heatmap de densidade | 🟢 Baixo. |

### O escape hatch nomeado: Notebook Navigator

**Se a grade do mês e as lacunas fizerem falta no uso diário, existe uma resposta — e é uma só.**

**`notebook-navigator`** · Johan Sanneblad · GPL-3.0 · minAppVersion **1.11.0** · 783.909 downloads
<https://github.com/johansan/notebook-navigator>

**Quando adotar:** quando a navegação temporal virar reclamação recorrente na prática — não preventivamente. É o único candidato que combina função completa, manutenção séria e licença clara.

**Manutenção** (a melhor de todos os candidatos avaliados, por larga margem): release 3.2.4 em 20/07/2026, push em 26/07/2026, **100+ commits em 90 dias**, e o número que mais diz — **124 issues fechadas nos últimos 60 dias contra 11 abertas**. Não é "vivo": é um projeto com processo.

**O que resolve** (verificado no README):

| Necessidade | O que ele dá |
|---|---|
| Ver o mês / a grade | *"Calendar — Daily notes calendar with day selection, feature image previews, and vertical split support"* |
| Pular entre dias | `Notebook Navigator: Open daily note` — *"Opens today's daily note... Creates the note if it doesn't exist"* |
| Notas periódicas | Comandos equivalentes para **weekly, monthly, quarterly e yearly** |
| "O que fiz semana passada" | *"Group notes by Today, Yesterday, Previous 7 days, Previous 30 days, months, and years when sorted by date"* |
| Busca temporal | `@today`, `@yesterday`, `@last7d`, `@last30d`, `@thisweek`, `@thismonth`, `@2026`, `@2026-02`, `@2026-Q2` |
| Ligar/desligar o calendário | `Notebook Navigator: Toggle calendar` |

> ⚠️ **O aviso que precisa vir junto: ele substitui o explorador de arquivos.** O `manifest.json` declara o escopo em palavras próprias — *"**Replace the default file explorer** with a clean two-pane interface..."*. Não é um widget de calendário que você encaixa; o calendário é uma funcionalidade **dentro** de um substituto da barra lateral. Para ganhar navegação temporal você troca a navegação principal do Obsidian por um plugin da comunidade, com **bus factor 1**.

> ❓ **Ponto não resolvido, e ele é decisivo.** **O manifesto diz "replace"; o README sugere coexistência** com o explorador nativo (*"provides folders, tags, properties and shortcuts in one view"*, sem afirmar substituição). **Não consegui fechar essa contradição** — não instalei o plugin. Em aberto: (1) o calendário funciona **sem** adotar o explorador dele? (2) ele **convive** com o explorador nativo ou o substitui de fato?
>
> **Resolva isso antes de adotar.** Se ele de fato substituir o explorador, o custo é muito maior do que "instalar um plugin de calendário" — e a decisão muda.

**Por que não entra no stack agora:** falha a régua da seção 1 no eixo de **proporcionalidade**, não no de manutenção. É uma dependência estruturalmente grande para uma função que o core cobre de forma aceitável e que o roadmap declarou que vai absorver.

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

## 5b. Claudian — o mesmo agente, com janela

**ID:** `realclaudian` · autor **Yishen Tu** · MIT · **desktop only** (`isDesktopOnly: true`) · <https://github.com/YishenTu/claudian>
**Veredito:** 🔵 **RECOMENDADO com condições. Fora do stack mínimo.**

### 🚨 Antes de instalar: confira o `id`

> **O `id` correto é `realclaudian`. Buscar "Claudian" na galeria traz o plugin errado.**

Há **quatro** entradas parecidas no registro oficial da comunidade. Só uma é esta:

| `id` | Nome exibido | Autor | É o certo? |
|---|---|---|---|
| **`realclaudian`** | **Claudian** | **Yishen Tu** | ✅ **este** |
| `claudian` | ClaudianIA | — | ❌ outro plugin |
| `claudian-api` | AI Study Buddy | virbird | ❌ outro projeto |
| `claudian-plus` | Claudian Plus | wuyifan-code | ❌ fork de terceiro |

O `id` "óbvio" (`claudian`) **não** é o do plugin certo — foi por isso que o autor precisou usar `realclaudian`. Confira `id` **e** autor antes de habilitar. Instalar um fork por engano num vault com dado sensível é o pior desfecho possível desta página.

### O mecanismo, em uma frase

O Claudian abre o **CLI que você já tem instalado** (`claude`, `codex`, e outros) como **subprocesso**, com a **pasta do vault como diretório de trabalho**, e desenha uma interface para ele dentro do Obsidian: chat na sidebar, *inline edit* com diff palavra a palavra antes de aplicar, *plan mode*, `@mention` de notas, slash commands e abas de conversa.

**Não é um chat embutido.** Não há backend do autor, não há chave de API para terceiro, não há serviço intermediário. É o mesmo Claude Code que você rodaria no terminal aberto na pasta do vault — com janela. Sem o CLI instalado e autenticado na máquina, o plugin não faz absolutamente nada.

### Com o Local REST API: opostos que se encaixam

Não são concorrentes. **A direção do fluxo é invertida**, e é isso que os torna complementares:

| | `obsidian-local-rest-api` (+ MCP) | `realclaudian` |
|---|---|---|
| **Onde vive o agente** | **Fora** — no terminal | **Dentro** — painel no Obsidian |
| **Direção** | Agente externo → **chama** o Obsidian | Obsidian → **abre** o agente como subprocesso |
| **Papel** | **Servidor** (expõe o vault) | **Cliente/UI** (dá superfície ao agente) |
| **Ganho principal** | Operações passam pela **lógica do próprio Obsidian** — índice quente, rename que atualiza links | **Ergonomia** — chat, diff, plan mode, sem alt-tab |
| **Interface humana** | Nenhuma | Sidebar, `@mention`, `/` commands, abas |
| **Mobile** | Uso via desktop | ❌ desktop only |

Como o Claudian **consome servidores MCP** (stdio, SSE, HTTP), a configuração completa encadeia os dois em vez de escolher:

```
Claudian (a UI dentro do Obsidian)
   └─ abre o Claude Code CLI
        └─ conecta no MCP do Local REST API
             └─ opera o vault por dentro do Obsidian
```

Você ganha a ergonomia do Claudian **sem perder** a razão de existir do Local REST API. É por isso que o Local REST API continua ESSENCIAL e o Claudian entra **por cima**, nunca no lugar.

### Por que RECOMENDADO, e não ESSENCIAL

**Ele não entrega capacidade nova.** Tudo que faz, o Claude Code no terminal já fazia. O ganho é atrito: inline edit com diff, plan mode e histórico por aba, sem sair do app. Ergonomia é real, e ergonomia não é essencial.

**E não é EVITAR**, porque falharia a régua da seção 1 se fosse — e não falha em nada: manutenção exemplar (57 releases entre 03/02/2026 e 24/07/2026, push no dia da pesquisa), 1.538.564 downloads (**2,5× o Local REST API**, com 8 meses de vida), MIT com código público e auditável, sem backend do autor, e permissão que sai de fábrica no modo que pergunta.

⚠️ **Bus factor 1.** São **707 dos ~720 commits de uma única pessoa.** Se o autor parar, o projeto para. O patrocínio declarado (Ke Holdings / time MOMA) mitiga em parte, e a licença MIT permite fork — o `claudian-plus` já prova que forks acontecem. Não é motivo para descartar; é motivo para não construir processo em cima dele.

⚠️ E o registro oficial carimba: *"This plugin has not been manually reviewed by Obsidian staff."* É o carimbo padrão da galeria, não uma acusação — mas num vault com dado sensível vale dizer com todas as letras: **ninguém da Obsidian auditou este código.**

### O que sai da máquina

Para o **provider do agente que você escolheu**, e para mais nenhum lugar. Do README, seção *Privacy & Data Use*:

> *"**Sent to API**: Your input, attached files, images, and tool call outputs."*

Traduzindo sem enfeite: como as ferramentas do agente são "ler arquivo", "buscar no vault" e "rodar bash", **qualquer nota que o agente decidir abrir vai para a API do provider.** Não existe modo offline: os providers de primeira classe (Claude, Codex, Grok) são todos serviços em nuvem.

E há um detalhe que escapa de quase todo mundo: **as transcrições ficam FORA do vault**, em `~/.claude/projects/` (e equivalentes para os outros CLIs). O Obsidian Git **não alcança esse diretório** — ele versiona o vault, e isso não é o vault. Um backup do vault **não inclui** essas transcrições, que contêm trechos das suas notas.

> **O ponto que corta nos dois sentidos:** o Claudian **não cria nenhuma exposição nova**. A superfície é idêntica à de rodar Claude Code no terminal dentro do vault. Se você **já** faz isso, o plugin não aumenta o risco de vazamento — é ergonomia sobre risco já assumido. Se você **não** faz, instalá-lo é a decisão de passar o vault inteiro para uma API externa. Essa decisão se toma de olhos abertos, não por conveniência de interface.

### As condições — requisitos, não sugestões

> Nenhuma das quatro é opcional. Um vault que não cumpre as quatro não deveria ter o Claudian ligado.

1. **Obsidian Git instalado, funcionando e com auto-commit ANTES do Claudian.** Um agente que edita arquivos precisa de desfazer. Sem histórico, uma edição em massa é irreversível — e "em massa" é justamente o que ele faz bem.
2. **Nunca ativar modo de bypass de permissão.** Os modos `bypassPermissions`, `dontAsk` e `auto` existem e são configuráveis pela interface. Com eles ligados, o agente escreve, sobrescreve e roda bash no seu vault **sem perguntar nada**. Manter `default` (pergunta) ou `plan`. O padrão de fábrica já é o seguro — a regra é **não afrouxar**.
3. **Conferir `id = realclaudian` e autor `Yishen Tu`** no momento da instalação.
4. **`~/.claude/projects/` entra na política de backup e retenção.** As transcrições vivem fora do vault, contêm trechos das notas, e nenhuma ferramenta deste kit as protege. Se o vault é sensível, esse diretório também é.

E uma quinta, de escopo: **não entra no stack mínimo.** O stack mínimo é o que se instala sem pensar; este exige pensar.

### Herança de ambiente — o vetor que ninguém lembra

Do README: *"Provider subprocesses inherit the Obsidian process environment plus any variables you configure in Claudian."*

Toda variável de ambiente do processo do Obsidian chega ao CLI. Se você tem chaves de API, tokens de automação ou credenciais no ambiente do usuário, elas ficam **ao alcance do subprocesso**. É necessário para o plugin funcionar (PATH, proxy, certificado), e é um vetor real. Vale saber o que existe no seu ambiente antes de ligar.

### Não entra no `community-plugins.json` do kit

Por ser recomendado e não essencial, **`realclaudian` fica fora da instalação padrão** — o arquivo `obsidian/community-plugins.json` não o lista. Para adotá-lo:

1. Instale pela galeria conferindo `id`/autor, e **ative o toggle** — é o toggle que grava o id no `community-plugins.json` do seu vault.
2. Ou, com o **Obsidian fechado**, acrescente `"realclaudian"` à lista do `.obsidian/community-plugins.json` do seu vault e reabra.

Não há `data.json` canônico para ele neste kit: as configurações são de máquina (caminho do CLI, provider, permissões) e **não devem ser versionadas nem copiadas entre vaults**.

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

### Antes da regra: o critério que a sustenta

Há uma contradição aparente neste documento, e ela precisa ser enfrentada de frente em vez de escondida: **a seção 5b recomenda um plugin que expõe uma ferramenta bash a um LLM, e esta seção proíbe um bloco de JavaScript.** Em magnitude bruta, o Claudian tem alcance maior — bash com o vault como diretório de trabalho e o ambiente do processo do Obsidian herdado é mais poderoso que JS num contexto de renderização.

Recomendar um e proibir o outro sem explicar deixaria o kit incoerente. Então: **o critério deste kit não é "executa código ou não". É "quem decidiu executar".**

| | DataviewJS | Claudian |
|---|---|---|
| **Quem dispara** | O **conteúdo**. Basta abrir a nota. | O **usuário**. Abre o painel, escreve o pedido. |
| **Natureza** | Execução **implícita e não solicitada** | Execução **explícita e sob comando** |
| **O usuário sabe?** | Não. Não pediu, não viu, não confirmou. | Sim. É o pedido dele. |
| **Confirmação** | Nenhuma | O padrão de fábrica **pergunta** antes de agir |
| **Origem do código** | Veio **junto com o conteúdo** — possivelmente de fora | Veio da intenção declarada do operador |
| **Magnitude** | Menor | **Maior** |
| **Postura do kit** | 🔴 **Desligado, sempre** | 🔵 Recomendado **com condições** (seção 5b) |

O problema do DataviewJS não é ser poderoso — é ser **invisível e involuntário**. Uma fonte externa envenenada, um template copiado de um fórum, uma página que o próprio LLM gerou reproduzindo um bloco que leu numa fonte: qualquer um deles vira execução no instante em que alguém abre o arquivo. Ninguém consentiu com nada. É por isso que fica desligado — e não por aversão genérica a código.

O Claudian é o oposto exato nesse eixo: alcance maior, **consentimento explícito e visível**. O risco é grande, e é do operador, que sabe que existe e sabe reverter (por isso a condição do Obsidian Git vem primeiro, na seção 5b). **Risco escolhido e risco herdado não são a mesma categoria** — e é essa distinção, não o tamanho do risco, que decide o veredito.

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
| **Claudian em modo bypass** (`bypassPermissions` · `dontAsk` · `auto`) | 🔴🔴 **O maior da escala.** Bash exposto a um LLM, vault como diretório de trabalho, ambiente do Obsidian herdado — **e sem a confirmação que justificava o risco** | **Proibido pelo kit** (seção 5b, condição 2) |
| **Claudian em modo `default` ou `plan`** | 🔴 Bash exposto a um LLM, mesmo alcance — mas **disparado pelo operador e confirmado a cada ação** | **Permitido com as 4 condições** da seção 5b |
| ` ```dataviewjs ` | 🔴 JS arbitrário executado **ao abrir a nota**, sem pedido e sem confirmação | **Desligado** |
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

**Se aparecer duplicação:** remova o folder template daquela pasta específica e deixe a criação só pelo QuickAdd — um mecanismo por pasta, sempre.

> ⚠️ **Correção (verificada no código-fonte do QuickAdd 2.19.x):** uma versão anterior deste
> documento mandava ligar um *"Templater compatibility mode"* nas configurações do QuickAdd.
> **Essa opção não existe.** O que existe, e apenas em choices do tipo *Capture*, é
> *"Run Templater on the whole file afterwards"*, que a própria documentação marca como opção
> avançada e legada — e que resolve outro problema. A instrução foi removida em vez de
> reescrita, porque a solução correta é estrutural: **decidir quem é o dono de cada pasta.**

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
| 13 | **Tasks** | Community | — | ✅ | **Sem sintaxe consultável, pendência vira texto solto.** É o que dá ao vault o "o que vem depois". Seção 3.5. |
| 14 | **Advanced URI** | Community | — | ✅ | Ponte para automação externa. |
| 15 | **Excalidraw** | Community | — | ✅ | **Conhecimento espacial dentro do vault**, versionado e linkável, em vez de imagem morta exportada de outra ferramenta. Seção 3.5. |
| 16 | **Claudian** (`realclaudian`) | Community | — | 🔵 | A ergonomia do agente. **Só depois do Obsidian Git, e nunca em modo bypass.** Confira o `id`. Seção 5b. |
| 17 | **Omnisearch** | Community | — | 🟡 | Busca tolerante a erro. Conforto, não necessidade. |
| 18 | **Tag Wrangler** | Community | — | 🟡 | Higiene de taxonomia. ⚠️ parado desde 05/2025. |
| 19 | **Dataview** | Community | — | 🟡 | Escape hatch pontual. **JS desligado.** Estagnado desde 04/2025. |
| 20 | **Style Settings** | Community | — | 🟡 | Só se o tema exigir. |
| 21 | **Kanban** | Community | — | 🔴 | Formato MD é seguro, mas procura mantenedor. Bases `cards` cobre. |
| 22 | **Calendar** | Community | — | 🔴 | **Abandonado desde 06/2024.** Não incluir. |
| 23 | **Periodic Notes · Datacore · Metadata Menu · Janitor** | Community | — | 🔴 | Abandonado · WIP · schema duplicado · destrutivo. |
| 24 | **Copilot · Smart Connections · Homepage · Various Complements** | Community | — | 🟡 | Conforto. Nenhum é estrutural. **Não confundir com o Claudian** — ver item 16. |

### 🪶 Stack mínimo — core + 1 community

> **Bases · Daily notes · Canvas · Templates · Properties · Backlinks · Graph · Tags · Search · File recovery — e Obsidian Git.**

Tudo é core, exceto o Git. Sobrevive a qualquer atualização do Obsidian. Zero risco de plugin abandonado.

**E é surpreendentemente completo em 2026**, precisamente porque o Bases fechou o buraco que o Dataview preenchia. Um vault Memex funcional em cima só disso é viável — não é um stack "de brinquedo".

**O que falta:** aplicação automática de template por pasta, normalização de frontmatter, captura rápida, detecção de órfãos, e operação por agente via MCP.

### 🎛️ Stack completo — mínimo + 9 community + 1 extensão

> **+ Templater · Linter · Local REST API (MCP) · QuickAdd · Find orphaned files · Tasks · Excalidraw · Advanced URI · Omnisearch · Tag Wrangler — e o Web Clipper (extensão de navegador).**

O vault vira um sistema mantido: cada nota nasce com schema (Templater), é normalizada (Linter), tem porta de entrada (QuickAdd + Web Clipper), é auditável (Find orphaned files) e é operável por agente (MCP). E cobre as duas dimensões que o texto corrido não cobre: **o que está pendente** (Tasks) e **como as coisas se ligam** (Excalidraw).

**Fora dessa conta, como adição opcional:** o **Claudian** (🔵 recomendado com condições, seção 5b). Ele não entra no stack mínimo nem no número acima porque não é uma peça do vault — é a interface do agente que já opera o vault.

**Custo assumido:** 10 dependências externas. Todas verificadas como vivas em julho/2026, **exceto o Tag Wrangler** — parado há 14 meses, mas de escopo pequeno e sem formato próprio, então o risco é baixo: se quebrar, você não perde dados.

### Ordem de adoção

**Comece pelo mínimo.** Instale, use por algumas semanas, e só então adicione — **um por vez**, nesta ordem:

| Ordem | Adicione | Quando |
|---|---|---|
| 1 | **Templater** (folder templates) | Assim que houver mais de duas pastas tipadas. Maior ganho isolado do stack. |
| 2 | **Linter** (só as regras de YAML) | Assim que o LLM começar a escrever em volume. Antes disso não há divergência para corrigir. |
| 3 | **Local REST API + MCP** | Quando quiser o agente operando dentro do Obsidian em vez de pelo filesystem. |
| 4 | **Claudian** *(opcional)* | Quando o alt-tab para o terminal já estiver incomodando. **Depois** do Local REST API, e só com as 4 condições da seção 5b cumpridas. |
| 5 | **QuickAdd + Web Clipper** | Quando o gargalo virar a **entrada** de conteúdo, não a organização dele. |
| 6 | **Tasks** | Assim que a primeira pendência aparecer numa nota — o que costuma ser na primeira semana. **Não espere "demanda comprovada":** a dor dele é justamente invisível, porque uma pendência perdida não reclama. |
| 7 | **Excalidraw** | Na primeira vez que você for explicar uma ligação entre coisas e a lista não der conta. **Crie a pasta de destino antes de ativar** — ver `obsidian/README.md`. |
| 8 | **Find orphaned files** | Quando o vault passar de ~150 notas — abaixo disso você acha os órfãos no olho. |
| 9 | **Advanced URI · Omnisearch · Tag Wrangler** | Só sob demanda comprovada. Cada um resolve uma dor específica; sem a dor, é dependência gratuita. |

**Não instale:** Calendar, Periodic Notes, Datacore, Metadata Menu, Janitor.
**Instale com ressalva declarada:** Dataview (com JS desligado, como escape hatch), Kanban (sabendo que procura mantenedor) e **Claudian** (conferindo o `id`, com Git antes e sem modo bypass — seção 5b).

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
| 16 | Se o **Claudian** escreve no vault via **filesystem cru** ou pela **API do Obsidian** | Impacta rename e atualização de backlinks. O README diz que *"your vault becomes the agent's working directory"*, o que **sugere** filesystem cru — **não confirmei no código.** Se for filesystem cru, é exatamente o argumento para manter o Local REST API como ESSENCIAL e o Claudian só por cima. |
| 17 | A declaração do Claudian de que **não roda telemetria** | Foram lidos o README e trechos do `src/`. **O `main.js` empacotado do release não foi auditado.** A afirmação é do autor, verificável (MIT, código público), mas não medida aqui. |
| 18 | Se **Opencode/Pi** permitem apontar para um **modelo local** (fluxo 100% offline) | O README sugere que o provider é configurável. **Não testado, não confirmado.** Não trate como fato. |

### Acrescentado em 26/07/2026 — pesquisa de navegação temporal (seção 4b)

| # | Item | Situação |
|---|---|---|
| 19 | **Nenhum plugin de calendário foi instalado.** Notebook Navigator, Calendar Bases, Chronology, Prisma Calendar, Journals, Daily notes calendar | Toda a avaliação é de **metadados** — API do GitHub, registro oficial, README e `manifest.json`. **Não vi nenhum deles funcionando.** |
| 20 | **O `.base` da seção 4b não foi executado num Obsidian real** | A sintaxe veio da doc oficial, da skill `obsidian-bases` e de `.base` públicos em produção. **O arquivo não foi aberto no app.** Trate como *revisado*, não *testado*. **Teste antes de confiar.** |
| 21 | **`sort:` e `groupBy` sobre fórmula** | ❌ **Não documentados oficialmente.** Confirmados em `.base` públicos e em resposta aceita do fórum. Não sei desde qual versão existem nem se são API estável. Idem `cardSize`, `columnSize`, `image`, `imageAspectRatio`. |
| 22 | **Notebook Navigator: `manifest.json` diz "replace the default file explorer", o README sugere coexistência** | ⚠️ **Contradição não resolvida — e é decisiva.** Em aberto: o calendário funciona sem adotar o explorador dele? Ele convive com o nativo ou o substitui? **Resolver antes de adotar.** |
| 23 | Se os comandos `Open previous/next daily note` **existem na documentação oficial** | ❌ A página de ajuda do Daily notes **só documenta `Open today's daily note`**. A existência dos outros dois e a restrição de "só com daily em foco" vêm de **discussões de fórum**, não da doc. **Confira no seu Command Palette.** |
| 24 | Se o **bug do prefixo de pasta** (comandos sumindo do palette) ainda ocorre na 1.12.7 | Relato no *Bug graveyard* do fórum, **sem status de resolução**. A regra de formato plano é **conservadora**, não confirmada como necessária hoje. |
| 25 | Locale de `.format("MMMM")` e de `.relative()` no Bases | Não testei se `MMMM` sai em português ou inglês. O prefixo `YYYY-MM` garante a ordenação de qualquer forma. |
| 26 | **Performance** de 5 views com fórmulas de data sobre centenas/milhares de dailies | Não medida. |
| 27 | Se o **Calendar Bases** usa a **Bases API oficial** (`registerBasesView`) | O `minAppVersion: 1.10.0` — a versão que lançou a Bases API — é forte indício. **Indício, não confirmação.** |
| 28 | Licença do **Chronology** | A API do GitHub retorna `NOASSERTION`. **Pode haver um LICENSE que o detector não parseou** — não abri o repositório. |
| 29 | Se o **Journals** realmente **exige** desativar o core Daily Notes | O README recomenda. Não sei se é exigência técnica ou conservadorismo do autor. Também não sei o que a branch `v3-ai` contém. |
| 30 | Quando (ou se) a **view de calendário nativa do Bases** sai | Está em *Planned* no roadmap oficial. A Obsidian **não se compromete com data**. Não há como estimar. |

Some a estas o item 31, específico deste kit: ❓ **os arquivos `data.json` do Linter, Local REST API, Omnisearch, Find orphaned files, Tag Wrangler e Advanced URI não foram extraídos de um vault real** — o dossiê forense cobriu apenas Templater, Dataview, Tasks, QuickAdd, Obsidian Git, Calendar, Kanban e Excalidraw. Por isso os arquivos correspondentes em `obsidian/plugins/` saem **vazios**, para configuração pela interface. Ver `obsidian/README.md`.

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
| **Roadmap** (fonte do veredito da seção 4b) | <https://obsidian.md/roadmap/> |
| **Registro oficial de plugins** (onde se confere se um fork existe) | <https://raw.githubusercontent.com/obsidianmd/obsidian-releases/master/community-plugins.json> |
| Estatísticas de download | <https://raw.githubusercontent.com/obsidianmd/obsidian-releases/master/community-plugin-stats.json> |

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
| Claudian (`realclaudian`) | <https://github.com/YishenTu/claudian> | (README + `manifest.json` + `src/providers/claude/types/settings.ts`) |
| ↳ página na galeria | <https://community.obsidian.md/plugins/realclaudian> | — |
| QuickAdd | <https://github.com/chhoumann/quickadd> | <https://quickadd.obsidian.guide/> |
| Find orphaned files | <https://github.com/Vinzent03/find-unlinked-files> | (README) |
| Tasks | <https://github.com/obsidian-tasks-group/obsidian-tasks> | <https://publish.obsidian.md/tasks/Introduction> |
| ↳ formato emoji | — | <https://publish.obsidian.md/tasks/Reference/Task+Formats/Tasks+Emoji+Format> |
| ↳ **grouping** (inclui `group by function` = JS) | — | <https://publish.obsidian.md/tasks/Queries/Grouping> |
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
| Notebook Navigator 🟡 *(escape hatch — seção 4b)* | <https://github.com/johansan/notebook-navigator> |
| Calendar Bases 🟡 *(reavaliar em 1.0)* | <https://github.com/edrickleong/obsidian-calendar-bases> |
| Journals 🔴 | <https://github.com/srg-kostyrko/obsidian-journal> |
| Chronology 🟡 | <https://github.com/Canna71/obsidian-chronology> |
| Prisma Calendar 🟡 *(freemium)* | <https://github.com/Real1tyy/Prisma-Calendar> |
| Daily notes calendar 🟡 | <https://github.com/bartkessels/daily-note-calendar> |
| Full Calendar Remastered 🟢 *(eventos, fora de escopo)* | <https://github.com/obsidian-full-calendar-remastered/plugin-full-calendar> |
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
