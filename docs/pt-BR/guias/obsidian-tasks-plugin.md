# Tasks — guia de instalação, configuração e primeiro uso

> **Plugin:** Tasks · `id` exato para busca: **`obsidian-tasks-plugin`**
> **Mantido por:** Obsidian Tasks Group (equipe, não pessoa só) · **Documentação oficial:** <https://publish.obsidian.md/tasks/>
> **Onde ele entra no kit:** ✅ ESSENCIAL — ver [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 3.5.

---

## 1. Para que serve neste vault

O vault registra o que aconteceu. Metade do valor dele, porém, está na pergunta oposta: **o que ficou pendente**. Sem uma sintaxe de pendência que possa ser consultada, a frase *"falta confirmar o orçamento com a Ana"* fica enterrada numa ata de três semanas atrás — registrada e, na prática, perdida.

O checkbox comum do Markdown (`- [ ]`) resolve metade: dá o marcador visual, mas não diz **quando**, **quão importante**, nem **de novo quando**. O Tasks acrescenta essas três coisas — e uma quarta que é a decisiva: o **bloco de consulta**, que lê todas as tarefas espalhadas pelo vault e as mostra juntas num painel, **sem mover nenhuma do lugar onde ela nasceu**.

E há um ganho específico de vault mantido por IA: as datas de criação, conclusão e cancelamento são **carimbadas pelo plugin**, não digitadas pelo agente. Data que o LLM não escreve é data que o LLM não erra.

**A fronteira, dita com todas as letras:** o Tasks cobre o **futuro** (o que vem pela frente). Ele **não** cobre o passado — ele indexa linhas de tarefa, não notas. "O que eu escrevi semana passada" é pergunta para um painel `.base`, não para o Tasks.

---

## 2. Instalar

### 2.0 Antes de tudo: os atalhos que este guia usa

| Atalho | O que abre | Nome oficial |
|---|---|---|
| **Ctrl+P** | A **paleta de comandos** — é por onde se abre o formulário de tarefa | *Command palette* / *Paleta de comandos* |
| **Ctrl+,** (vírgula) | As **configurações** | *Settings* / *Configurações* |
| **Ctrl+E** | Alterna **edição ↔ leitura** — é o que faz o bloco de consulta renderizar | — |

A ajuda oficial descreve a paleta assim: *"Press `Ctrl+P` (or `Cmd+P` on macOS) to open the Command palette"*, com **busca aproximada**: digitar `creta` já encontra *Create or edit task*.

> **O Tasks não vem com nenhum atalho de teclado padrão.** Vale criar dois: um para **Tasks: Create or edit task** e outro para **Tasks: Toggle task done**. Em **Configurações → Atalhos** (*Settings → Hotkeys*), busque `Tasks`, clique no `+`, pressione a combinação e confirme em **Save**.

### 2.1 O passo a passo

| Passo | Em inglês | Em português |
|---|---|---|
| 1. Abrir as configurações | engrenagem no canto inferior esquerdo → **Settings** | engrenagem → **Configurações** |
| 2. Seção de plugins | **Community plugins** | **Plugins não oficiais** |
| 3. Modo restrito | desligar **Restricted mode** | desligar o **Modo restrito** |
| 4. Galeria | **Browse** | **Procurar** |
| 5. Buscar | digite `Tasks` | idem |
| 6. Instalar | **Install** | **Instalar** |
| 7. Ligar | **Enable** | **Ativar** |

**Confira antes:** há vários plugins com "task" no nome. O certo tem o nome exibido **Tasks**, o `id` **`obsidian-tasks-plugin`** e o repositório `obsidian-tasks-group/obsidian-tasks`.

> **Ordem no kit:** Tasks é o **6º** plugin da comunidade a instalar. Ele registra sozinho os tipos de status (`TQ_*`) no `types.json` do vault — **não crie esses tipos à mão.** Ver `obsidian/README.md`, Etapa 2.

---

## 3. Configurar

### 3.1 O que o kit já entrega pronto

O arquivo `obsidian/plugins/obsidian-tasks-plugin/data.json` traz cinco decisões que valem entender uma a uma.

**a) Quatro status, não dois.**

| Símbolo | Nome | Tipo | Para quê |
|---|---|---|---|
| `[ ]` | Todo | `TODO` | Pendente |
| `[/]` | In Progress | `IN_PROGRESS` | **Começado e não terminado** |
| `[x]` | Done | `DONE` | Feito |
| `[-]` | Cancelled | `CANCELLED` | Decidido não fazer |

"Em andamento" existe porque, sem ele, o que foi começado fica visualmente **igual** ao que nunca foi tocado — e é exatamente essa a informação que importa quando você retoma o vault depois de uma semana. "Cancelada" existe para **não apagar** a decisão: apagar destrói o registro; `[-]` o preserva, com data.

**b) O ciclo do clique é `[ ]` → `[/]` → `[x]` → `[ ]`.** Quem define isso é o campo `nextStatusSymbol` de cada status. Se você preferir que **um clique** marque direto como feito, troque o `nextStatusSymbol` do `Todo` de `"/"` para `"x"`.

**c) Datas automáticas ligadas.**

| Chave | O que faz | Emoji carimbado |
|---|---|---|
| `setCreatedDate: true` | Carimba a data ao criar a tarefa | ➕ |
| `setDoneDate: true` | Carimba ao marcar como feita | ✅ |
| `setCancelledDate: true` | Carimba ao cancelar | ❌ |

Como o kit usa `taskFormat: "tasksPluginEmoji"`, essas datas saem **sempre** em `YYYY-MM-DD` — o mesmo formato ISO do vault inteiro.

**d) `globalFilter: ""` — sem filtro global.** Todo checkbox do vault é uma tarefa. O contrário (exigir uma tag como `#task` em toda tarefa) parece disciplina e vira invisibilidade: a tarefa que alguém esqueceu de marcar simplesmente some das consultas.

**e) `autoSuggestInEditor: true`.** Ao digitar numa linha de tarefa, o plugin sugere datas e prioridades. É o que evita você decorar emoji.

### 3.2 O que você precisa ajustar à mão

**Nada é obrigatório.** Este é o único `data.json` do kit sem placeholder `{{...}}` — pode ser copiado como está.

Se quiser mexer em algo, os dois candidatos razoáveis são:
- **O ciclo do clique** (item b acima), se você achar que dois cliques para concluir é atrito demais.
- **`searchResults.taskCountLocation`**, que hoje põe a contagem de resultados no rodapé do painel.

### 3.3 O que NÃO mexer — e o motivo

| Não mexa em | Motivo |
|---|---|
| `taskFormat: "tasksPluginEmoji"` | É o formato de emoji que o kit inteiro assume: os templates, as convenções (`../04-convencoes.md`, seção 11) e o `vault-lint`. Existe um formato alternativo (estilo Dataview), mas mudar significa reescrever todas as tarefas do vault. ❓ Esse formato alternativo **não foi avaliado** neste kit |
| `globalFilter: ""` | Ver o item (d) acima. Uma tarefa que "some" é pior que uma lista longa |
| `setCreatedDate` / `setDoneDate` / `setCancelledDate` | Desligar isso devolve ao agente a responsabilidade de escrever as datas — que é exatamente o que queríamos tirar dele |
| Os tipos `TQ_*` que o plugin cria no `types.json` do vault | São gerados automaticamente. Criar ou editar à mão gera conflito silencioso |

> ⚠️ **Nunca edite o `data.json` com o Obsidian aberto.** O plugin regrava o arquivo do que tem em memória ao fechar, e sua edição some sem erro nenhum. Fechar → editar → reabrir.

---

## 4. Primeiros usos

### Uso 1 — Escrever a primeira tarefa e ver o ciclo de status

1. Abra qualquer nota.
2. Digite, numa linha nova: `- [ ] teste do plugin Tasks`
3. Saia do modo de edição da linha (clique em outro lugar) e **clique no quadradinho**.

**Resultado esperado:** o quadradinho vira `[/]` (em andamento). Clique de novo: vira `[x]` e o plugin acrescenta **`✅ 2026-07-26`** no fim da linha, sozinho.

Se em vez do ciclo você vir só `[ ]` ↔ `[x]`, o `data.json` não foi aplicado — provavelmente foi copiado com o Obsidian aberto.

### Uso 2 — A sintaxe completa: prazo, prioridade, recorrência

Todos os marcadores abaixo estão verificados na página *Tasks Emoji Format* da documentação oficial.

**Datas** — o formato é **sempre** `YYYY-MM-DD`. A documentação é literal: *"The only format recognised is `YYYY-MM-DD`."*

| Emoji | Significado | Exemplo |
|---|---|---|
| 📅 | **Prazo** (due) — a data em que precisa estar pronto | `📅 2026-08-14` |
| ⏳ | **Agendada** (scheduled) — quando você planeja trabalhar nisso | `⏳ 2026-08-10` |
| 🛫 | **Início** (start) — antes disso a tarefa nem aparece | `🛫 2026-08-01` |
| ➕ | Criação — carimbado pelo plugin | `➕ 2026-07-26` |
| ✅ | Conclusão — carimbado pelo plugin | `✅ 2026-07-30` |
| ❌ | Cancelamento — carimbado pelo plugin | `❌ 2026-07-30` |

**Prioridade** — vai no fim da linha, sem data junto:

| Emoji | Nível |
|---|---|
| 🔺 | A mais alta |
| ⏫ | Alta |
| 🔼 | Média |
| *(nenhum)* | Normal |
| 🔽 | Baixa |
| ⏬ | A mais baixa |

> O kit usa só três — `⏫` alta, `🔼` média, `🔽` baixa (ver `../04-convencoes.md`, seção 11). Os outros dois existem e funcionam; simplesmente não fazem parte do vocabulário do vault.

**Recorrência** — o emoji é `🔁`, e **toda regra começa com a palavra `every`** (em inglês; não há versão em português). Exemplos verbatim da documentação:

```
🔁 every day
🔁 every weekday
🔁 every week on Sunday
🔁 every 2 weeks
🔁 every month on the 1st
🔁 every month on the last Friday
🔁 every 10 days when done
🔁 every year
```

Duas regras que a documentação declara:
- *"A recurring task must have at least one of Due, Scheduled or Start dates"* — sem uma data, a recorrência não tem de onde contar.
- Acrescentar **`when done`** faz a próxima ocorrência ser calculada a partir da data em que você concluiu, não da data original.

**Uma linha completa, no padrão do kit** (`../04-convencoes.md`, seção 11):

```markdown
- [ ] **[[Ana Ribeiro]]** — enviar o mapeamento do fluxo de agendamento 📅 2026-08-14 ⏫
```

### Uso 3 — Usar o formulário em vez de decorar emoji

Você não precisa memorizar nada disso.

1. Escreva a linha só com o texto: `- [ ] revisar o contrato`
2. Com o cursor nessa linha, **Ctrl+P** → **Tasks: Create or edit task**.
3. Abre um formulário com campos de descrição, datas, prioridade e recorrência. Preencha e confirme.

**Resultado esperado:** a linha é reescrita com os emojis certos, na ordem certa.

Os comandos que o Tasks registra (nomes verificados no código-fonte):

| Comando na paleta | O que faz |
|---|---|
| **Tasks: Create or edit task** | Abre o formulário, já preenchido com o que houver na linha |
| **Tasks: Toggle task done** | Alterna o status da linha atual (dá para pôr atalho de teclado) |
| **Tasks: Add all Query File Defaults properties** | Acrescenta as propriedades de configuração de consulta ao arquivo |

O plugin também registra **um comando por status**, gerados a partir do `data.json` (é o efeito do `availableAsCommand: true` nos quatro status).

### Uso 4 — Criar o primeiro painel de pendências

Um **bloco de consulta** é um bloco de código com a palavra `tasks` na abertura. Ele lê o vault inteiro e mostra o resultado ali.

Numa nota nova — chame de `Pendencias.md` — escreva:

````markdown
## O que está em aberto

```tasks
not done
sort by due
limit 30
```
````

**Resultado esperado:** ao sair do modo de edição, o bloco vira uma **lista renderizada** com todas as tarefas não concluídas do vault, ordenadas por prazo. Cada uma tem um ícone de lápis ao lado, que abre o formulário do Uso 3 — e editar ali **altera o arquivo original**.

Um painel mais útil, por prazo:

````markdown
```tasks
not done
due before in 8 days
sort by priority
sort by due
```
````

E um painel restrito a uma pasta:

````markdown
```tasks
not done
path includes 03-Operacoes
group by path
```
````

As famílias de instrução disponíveis, conforme a referência rápida oficial: **filtros** (status, datas, prioridade, caminho, tags, links, dependências), **`sort by`**, **`group by`**, **`limit`**, e opções de exibição (`short mode`, `hide`, `show tree`).

### Uso 5 — Ligar isso ao diário

O template `Daily.md` do kit já reserva uma seção obrigatória para isso, com a linha:

```markdown
- [ ]  📅 <% tp.date.now("YYYY-MM-DD", 1) %>
```

Ou seja: **toda daily nasce com uma pendência em branco com prazo de amanhã.** A regra do kit, escrita no próprio template, é que a data é *"quando isso volta à mesa, não quando surgiu"* — e que **sem data o item não aparece em nenhum painel**.

Junte as duas peças: escreva as pendências onde elas nascem (na daily, na ata, na página do processo) e leia todas juntas num painel `Pendencias.md`. Esse é o mecanismo inteiro.

---

## 5. Como isso se conecta ao vault

| Onde | O papel do Tasks |
|---|---|
| **Diário** (`{{DIARIO}}`) | A seção *Pendências / próximo passo* é obrigatória no `Daily.md`. É o que faz o vault saber o que falta, e não só o que já se sabe |
| **Reuniões** (`{{REUNIOES}}`) | Item de ação de ata segue o formato com responsável explícito: `- [ ] **[[Ana Ribeiro]]** — ação 📅 data ⏫` |
| **Processos e projetos** | Pendência ancorada na página que a gerou, lida de longe pelo painel |
| **Painéis** (`{{PAINEIS}}`) | Um bloco ```tasks``` numa nota é o "painel do futuro"; um arquivo `.base` é o "painel do passado". **São coisas diferentes e não se substituem** |
| **Agente de IA** | Quem escreve a maioria das tarefas é o agente — daí a armadilha 6.1 ser especialmente relevante aqui |

**O que fica de fora, deliberadamente:** o kit **não sincroniza com gerenciador externo** (Todoist, Things, TickTick) e não pretende sincronizar. O critério de fronteira, em uma linha: *se a pendência morre sem o contexto da página, ela pertence ao vault; se sobrevive sozinha numa lista, pertence ao app externo.*

---

## 6. Armadilhas

### 6.0 Troubleshooting por sintoma

| O que você viu | Causas prováveis, da mais comum para a menos |
|---|---|
| **"A tarefa não aparece na consulta"** | 1) **Espaço invisível (NBSP) antes do emoji** — a causa nº 1 quando quem escreveu foi o agente de IA. Ver 6.1. 2) A tarefa **não tem prazo** e a consulta filtra por data. 3) A data está em outro formato (`📅 today`, `14/08/2026`) — só `YYYY-MM-DD` é entendido. Ver 6.2. 4) O `limit` da consulta cortou. 5) O filtro `path includes` não bate com a pasta |
| **"O bloco ```tasks``` aparece como código, não como lista"** | 1) Você está em **modo de edição**: aperte **Ctrl+E**. 2) A palavra na abertura do bloco está errada (`task`, `Tasks`) — é `tasks`, minúsculo. 3) O plugin foi instalado mas **não ativado** |
| **"Clico no quadradinho e ele vai direto de `[ ]` para `[x]`"** | O `data.json` do kit não foi aplicado — o ciclo de 4 status não está ativo. Provavelmente foi copiado com o Obsidian aberto |
| **"Marquei como feita e não apareceu a data ✅"** | `setDoneDate` está desligado, ou o `data.json` não foi aplicado |
| **"A data saiu errada"** | Datas na **tarefa** são absolutas (`📅 2026-08-14`); expressões relativas só valem **dentro da consulta** (`due today`). Ver 6.2 |
| **"A tarefa recorrente não gerou a próxima"** | Falta uma data: *"A recurring task must have at least one of Due, Scheduled or Start dates"*. Ou a regra não começa com `every` |
| **"O painel está lento"** | Consulta sem `limit` e sem filtro de caminho num vault grande. Ver 6.5 |
| **"Não acho o comando na paleta"** | O plugin não foi **ativado** (instalar e ativar são dois passos), ou você está digitando em português — os comandos são em inglês |

### 6.1 Espaço não-separável (NBSP) quebra o parsing — em silêncio

Se um espaço "invisível" diferente do normal aparecer antes de um emoji (`📅`, `⏫`, `🔁`), **o Tasks ignora a tarefa sem avisar**. Ela continua parecendo uma tarefa na tela e simplesmente não aparece em nenhuma consulta.

Isso é especialmente relevante aqui porque **quem gera a maioria das tarefas é o LLM**, e modelos produzem NBSP e *Variation Selectors* (variantes invisíveis de emoji) com alguma frequência.

**A regra:** espaço normal (U+0020) e emoji base. Se uma tarefa "não aparece no painel", cheque isto **antes** de depurar a consulta.

### 6.2 `📅 today` não funciona

A documentação é explícita: *"Text such as `📅 today` is not understood by the Tasks plugin, and will not be found in searches."* Datas na **tarefa** são sempre absolutas, `YYYY-MM-DD`. (Dentro de um bloco de **consulta**, aí sim `due today` funciona — são coisas diferentes.)

### 6.3 `group by function` é JavaScript

O Tasks tem agrupamentos prontos por data (`group by due`, `scheduled`, `start`, `done`, `created`, `cancelled`, `happens`), **mas não tem agrupamento por mês, semana ou trimestre**. Para isso, a documentação oficial manda usar `group by function`, que recebe uma **expressão JavaScript**.

**Isso é código executando a partir do conteúdo de uma nota** — a mesma categoria que o kit desliga no Dataview (seção 7 de `../05-stack-e-plugins.md`).

> **Regra do kit:** `group by function` é **exceção justificada, nunca padrão.** E para o caso mais comum — agrupar o **diário** por mês — não é preciso exceção nenhuma: o `.base` da seção 4b faz isso sem uma linha de JavaScript. Antes de escrever um `group by function`, verifique se a pergunta não é sobre *notas* em vez de *tarefas*. Quase sempre é.

### 6.4 Achar que o Tasks resolve a dimensão temporal inteira

Ele não resolve. A tabela abaixo é a fronteira:

| Necessidade | Tasks cobre? |
|---|---|
| "O que está pendente esta semana" | ✅ É a especialidade dele |
| "O que concluí no mês passado" | ✅ Via `done after/before` |
| "Abrir a daily de 14/07" | ❌ Ele não navega para notas |
| "O que eu escrevi na semana passada" | ❌ Registro, decisão, ata, ideia — nada disso é tarefa |
| "Ver o mês" / quais dias têm daily | ❌ |
| "Quais dias deixei de escrever" | ❌ |

O outro lado é o `.base` de navegação temporal — seção 4b de `../05-stack-e-plugins.md`.

### 6.5 Consulta pesada em vault grande

Um bloco ```tasks``` sem `limit` e sem filtro de caminho varre o vault inteiro toda vez que a nota é aberta. Em vault pequeno é instantâneo; em vault grande, não. Comece com `limit` e `path includes`.

❓ **Não medido neste kit:** o custo real de uma consulta ampla sobre milhares de tarefas.

### 6.6 Não criar os tipos `TQ_*` à mão

O plugin registra os tipos de status no `types.json` do vault sozinho, na primeira execução. Criar à mão gera conflito.

---

## 7. Onde aprender mais

| Assunto | Link |
|---|---|
| Introdução | <https://publish.obsidian.md/tasks/Introduction> |
| Primeiros passos | <https://publish.obsidian.md/tasks/Getting+Started/Getting+Started> |
| **Referência rápida** (filtros, sort, group) | <https://publish.obsidian.md/tasks/Quick+Reference> |
| Formato de emoji (a tabela completa) | <https://publish.obsidian.md/tasks/Reference/Task+Formats/Tasks+Emoji+Format> |
| Datas | <https://publish.obsidian.md/tasks/Getting+Started/Dates> |
| Prioridade | <https://publish.obsidian.md/tasks/Getting+Started/Priority> |
| Tarefas recorrentes | <https://publish.obsidian.md/tasks/Getting+Started/Recurring+Tasks> |
| Status personalizados | <https://publish.obsidian.md/tasks/Getting+Started/Statuses> |
| Agrupamento (inclui `group by function`) | <https://publish.obsidian.md/tasks/Queries/Grouping> |
| Repositório | <https://github.com/obsidian-tasks-group/obsidian-tasks> |

**Dentro do kit:** [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md) seção 3.5 (por que virou essencial) · [`../04-convencoes.md`](../04-convencoes.md) seção 11 (o formato do vault) · `obsidian/README.md` (as escolhas do `data.json`, uma a uma).
