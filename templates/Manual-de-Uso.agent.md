---
title: Manual de Uso do Vault
type: manual
status: ativo
tags: [sistema, manual]
created: YYYY-MM-DD
updated: YYYY-MM-DD
---

<!--
AGENTE — LEIA ANTES DE GRAVAR

O QUE ESTE ARQUIVO É
  O manual do HUMANO. O par dele é o `AGENTS.md`, que é o manual do agente.
  Um explica o que a pessoa digita; o outro, as regras que a máquina obedece.
  Este arquivo NÃO é um tipo de página: ele não entra no `types.yaml` e não conta
  para a pós-condição `count(types) == count(templates)` da fase F4. Ele é um
  documento da zona de schema, como `index.md` e `log.md`.

ONDE GRAVAR
  <zonas.schema.path>/Manual de Uso.md   (tipicamente `00-Sistema/Manual de Uso.md`)

DE ONDE VEM CADA PLACEHOLDER — tudo sai do `02-contrato.yaml` aprovado.
  NUNCA preencha de memória; se o contrato não declara, apague a linha ou a seção.

  {{vault.nome}}              vault.nome
  {{dono}}                    perfil do dono declarado na entrevista
  {{zona.schema}}             zonas.schema.path
  {{zona.diario}}             zonas.diario.path
  {{zona.imutavel}}           zonas.imutavel.path
  {{rotulo.imutavel}}         zonas.imutavel.rotulo (o nome que o dono usa para essa pasta)
  {{enforcement.imutavel}}    zonas.imutavel.enforcement — `hook_git` ou `convencao`
  {{zona.inbox}}              zonas.inbox.path (pode não existir — ver blocos CONDICIONAIS)
  {{pastas}}                  pastas[] — uma linha por pasta com container:false
  {{tipos}}                   tipos[] — uma linha por tipo (id, pasta, status_valores)
  {{plugins}}                 plugins[] — nomes dos plugins declarados, separados por vírgula,
                              cada um apontando para o guia correspondente em docs/pt-BR/guias/
  {{operacoes}}               operacoes[] — uma linha por comando
  {{cadencia.*}}              cadencia.resumo_periodico, dia_do_resumo, gatilho
  {{git.*}}                   git.ativo, git.push, git.auto_commit_min
  YYYY-MM-DD                  a data real de geração — SÓ nas duas linhas do frontmatter

REGRAS DE PREENCHIMENTO
  1. NENHUM `{{...}}` pode sobrar no arquivo gravado. Placeholder não substituído
     reprova o gate da fase F8.
  2. NÃO escreva contagens ("os 17 templates", "os 4 plugins"). Liste os itens.
     Número escrito à mão desatualiza em silêncio na primeira mudança do contrato.
  3. Bloco marcado `<!-- CONDICIONAL: ... -->` só entra se a condição for verdadeira
     no contrato. Se for falsa, apague o bloco INTEIRO, incluindo o título.
  4. Não invente atalho, comando nem plugin que o contrato não declara.
  5. Remova este comentário antes de gravar.
-->

# 📖 Manual de Uso — {{vault.nome}}

> **Para quem é:** {{dono}} — e qualquer pessoa que precise operar este vault sem ter
> ajudado a construí-lo.
> **Quando ler:** sempre que esquecer como se faz alguma coisa. É a referência principal.
> **Guarde para acesso rápido:** `Ctrl+P` → *Bookmarks: Bookmark this file* (no Mac, `Cmd+P`).

> **Vault** é o nome que o Obsidian dá à pasta onde suas notas moram. Não existe "nuvem
> do Obsidian" por baixo: são arquivos de texto no seu computador, e você pode abri-los
> com qualquer editor.

---

## ⚡ TL;DR — o que dá para memorizar hoje

1. **`Ctrl+P` abre a paleta de comandos.** É de onde tudo é feito, digitando o nome do comando. Se lembrar de um único atalho, que seja este.
2. **Diário de hoje:** `Ctrl+P` → *Open today's daily note*.
3. **Diário de ontem:** abra o de hoje e então `Ctrl+P` → *Open previous daily note*. (Ver a seção "Quero abrir o diário de ontem" — tem detalhe importante.)
4. **Criar nota nova do jeito certo:** botão direito na pasta de destino → *New note*. Nascer na pasta certa é o que faz o modelo (template) da nota ser aplicado sozinho.
5. **Anotar uma pendência:** escreva no diário `- [ ] o que falta 📅 AAAA-MM-DD`. Sem data, ela não aparece em painel nenhum.
6. **Fonte nova** (documento que veio de fora) vai para `{{zona.imutavel}}` e **nunca mais é editada**.
7. **Achar qualquer coisa:** `Ctrl+O` abre por nome; `Ctrl+Shift+F` procura dentro do texto de todas as notas.
8. **Salvar o trabalho:** `Ctrl+P` → *Git: Commit all changes*. <!-- CONDICIONAL: só se git.ativo == true -->

---

## 🗺️ Mapa da tela

Se você nunca abriu o Obsidian, a tela tem três áreas e um canto:

```
┌──────────────────────────────────────────────────────────────────┐
│  [barra lateral esquerda] │  [editor central]  │ [lateral direita]│
│  as pastas e os arquivos  │  a nota aberta     │  painéis e       │
│                           │                    │  informações da  │
│                           │                    │  nota            │
│                                                                  │
│  ⚙️ Configurações — canto inferior esquerdo                       │
└──────────────────────────────────────────────────────────────────┘
```

| Área | Para que serve |
|---|---|
| **Lateral esquerda** | Navegar pelas pastas. É o "explorador de arquivos" do vault. |
| **Editor central** | Onde você escreve. `Ctrl+E` alterna entre **editar** e **ler**. |
| **Lateral direita** | Painéis auxiliares: links da nota atual, resultado de busca, painéis do vault. |
| **Configurações (⚙️)** | Onde se liga e ajusta cada plugin. Também abre com `Ctrl+,` (vírgula). |

> As duas laterais podem ser escondidas e reabertas. Se alguma sumiu, procure os ícones de
> painel nos cantos superiores da janela.

---

## ⌨️ Atalhos essenciais

| Atalho | O que faz |
|---|---|
| **`Ctrl+P`** | **Paleta de comandos** — o menu de tudo. No Mac, `Cmd+P`. |
| `Ctrl+O` | Abrir uma nota **pelo nome** |
| `Ctrl+Shift+F` | Procurar **dentro do texto** de todas as notas |
| `Ctrl+F` | Procurar dentro da nota aberta |
| `Ctrl+E` | Alternar entre **escrever** e **ler** |
| `Ctrl+N` | Nota nova — ⚠️ nasce na pasta padrão, que pode não ser a que você quer |
| `Ctrl+,` | Configurações |
| `Ctrl+Z` | Desfazer |

> No macOS troque `Ctrl` por `Cmd` em todos eles.
>
> A paleta aceita busca aproximada: digitar `insmod` já encontra *Open insert template modal*.
> Não precisa saber o nome exato do comando, só um pedaço dele.

---

## 🎯 "Quero fazer X"

Esta seção é indexada por **intenção**, não por ferramenta. Procure o que você quer fazer.

### Quero abrir o diário de hoje

`Ctrl+P` → **Open today's daily note**.

O arquivo nasce em `{{zona.diario}}` já com as seções do dia preenchidas. Se hoje já existe,
o comando apenas abre.

### Quero abrir o diário de ontem

Este vault **não usa plugin de calendário** — não existe um quadradinho de mês para clicar.
Há três caminhos, todos nativos:

| Situação | Como fazer |
|---|---|
| **Ontem** (ou o dia anterior ao que está aberto) | Abra primeiro **o diário de hoje**, e só então `Ctrl+P` → **Open previous daily note** |
| **Um dia específico** | `Ctrl+O` e digite a data no formato do arquivo: `2026-03-16` |
| **Ver todos os dias numa lista** | Abra o painel do diário em `09-Panoramas/` e ordene pela data, decrescente |

> ⚠️ **A pegadinha:** *Open previous daily note* é **relativo à nota aberta**, não ao dia de
> hoje. Se você estiver com uma nota qualquer aberta, ele não faz o que você espera — pode
> abrir nada, ou o dia anterior ao de outro diário. **Abra o de hoje primeiro, sempre.**
> Repetir o comando continua andando para trás no tempo, um dia de cada vez.
>
> Existe também **Open next daily note**, para voltar no sentido do presente.

### Quero criar uma nota nova

**O jeito certo é criar a nota já dentro da pasta de destino.** A pasta é o que decide qual
modelo será aplicado automaticamente — nascer no lugar errado significa nota sem estrutura.

1. Botão direito na pasta de destino, na lateral esquerda → **New note**.
2. Dê o nome do arquivo **sem acento** (o conteúdo é acentuado; o nome não).
3. Pronto: o modelo daquela pasta já veio aplicado.

Qual pasta para cada coisa:

| Quero registrar... | Crie em | Estados possíveis |
|---|---|---|
{{tipos}}
<!-- Uma linha por tipo do contrato: | descrição em linguagem de gente do tipo `id` | `pasta` | os `status_valores` separados por · | -->

> ⚠️ **`Ctrl+N` não é o caminho.** Ele cria a nota na pasta padrão do aplicativo, que
> normalmente é a raiz do vault — e ali nenhum modelo é aplicado. Prefira o botão direito
> na pasta.

### Quero aplicar um modelo numa nota que já existe

Aqui mora a confusão mais comum, e ela tem uma explicação.

O Obsidian tem **dois** mecanismos de modelo: um embutido (chamado *Templates*) e um plugin
mais poderoso (chamado **Templater**). Neste vault **o embutido está desligado de propósito**,
para não haver dois comandos parecidos fazendo coisas diferentes.

**Consequência prática: todo comando de modelo na sua paleta começa com `Templater:` — e está
certo.** Se você procurar `Templates: Insert template` e não encontrar, não é defeito. Manuais
antigos na internet mandam "usar `Templates:`, sem o R" — aquele conselho não vale aqui.

Dos comandos `Templater:`, dois resolvem o dia a dia:

| Sua situação | Comando |
|---|---|
| A nota **ainda não existe** e você quer criá-la já formatada | `Ctrl+P` → **Templater: Create new note from template** |
| A nota **já existe e está aberta**, e você quer inserir o modelo nela | `Ctrl+P` → **Templater: Open insert template modal** |

> ⚠️ **`Create new note from template` não garante a pasta.** Ele cria a nota onde o plugin
> estiver configurado para criar, e isso pode não ser a pasta do tipo. Se o destino importa —
> e quase sempre importa — **crie pela pasta** (botão direito → *New note*) e deixe o modelo
> ser aplicado sozinho.
>
> Existe ainda **Templater: Replace templates in the active file**. É o comando de conserto:
> use quando o código interno do modelo apareceu **literal** na nota, entre sinais de
> porcentagem, em vez de virar data.

### Quero registrar uma pendência

Escreva a pendência como tarefa, em qualquer nota — o lugar natural é a seção de pendências
do diário de hoje:

```markdown
- [ ] combinar a revisão com [[Fulano]] 📅 2026-03-20 ⏫
```

| Símbolo | Significa |
|---|---|
| `📅` | a data em que isso **volta à sua mesa** — não a data em que surgiu |
| `⏫` `🔼` `🔽` | prioridade alta · média · baixa |

Para não decorar emoji nenhum, use o formulário: `Ctrl+P` → **Tasks: Create or edit task**.

> ⚠️ **Tarefa sem data não aparece em painel nenhum.** Ela fica só na nota onde foi escrita,
> e some da sua vida. Se você não sabe a data, chute o próximo dia útil — dá para mudar depois.

### Quero depositar uma fonte

**Fonte** é qualquer coisa que veio de fora: um artigo, um PDF, uma transcrição, um e-mail
colado, a exportação de um relatório.

1. Salve o arquivo em `{{zona.imutavel}}` — a pasta de {{rotulo.imutavel}}.
2. **Não edite mais aquele arquivo.** Nem para corrigir um erro de digitação.
3. Peça o processamento ao agente: *"ingere essa fonte"*, dizendo o nome do arquivo.

O agente lê a fonte, cria e atualiza as páginas da wiki, e liga cada afirmação de volta ao
arquivo original. O motivo de a fonte ser intocável está em [[#⛔ O que nunca fazer]].

### Quero encontrar alguma coisa

| Você sabe... | Use |
|---|---|
| o **nome** da nota | `Ctrl+O` e digite — funciona com pedaços do nome |
| uma **palavra que está no texto** | `Ctrl+Shift+F` |
| que é algo **de um tipo ou estado** ("os projetos ativos") | os painéis em `09-Panoramas/` |
| **nada disso** | pergunte ao agente: *"o que a gente sabe sobre isso?"*, descrevendo o assunto |

> Os painéis são tabelas que se atualizam sozinhas: eles filtram as notas pelos campos do topo
> do arquivo (`type`, `status`). Uma nota só aparece no painel se tiver esses campos — que é
> exatamente o que o modelo da pasta preenche por você.

### Quero salvar o trabalho

<!-- CONDICIONAL: bloco inteiro só se git.ativo == true -->

Este vault guarda **histórico de versões** com Git. Na prática: dá para voltar no tempo e
recuperar qualquer nota como ela estava.

| Comando (`Ctrl+P` →) | O que faz |
|---|---|
| **Git: Commit all changes** | grava um ponto de restauração local, agora |
| **Git: Push** | envia esse histórico para o servidor remoto |
| **Git: Open source control view** | mostra tudo que mudou desde o último ponto |
| **Git: View file history** | o histórico da nota aberta, versão por versão |

Neste vault o commit acontece **sozinho a cada {{git.auto_commit_min}} minutos**, e o envio
para o servidor é **{{git.push}}**.

<!-- CONDICIONAL: se git.ativo == false, substituir o bloco acima por: -->
<!-- Este vault não usa controle de versão. Isso significa que **não existe desfazer depois de
fechar o aplicativo**: `Ctrl+Z` só funciona na sessão atual. Mantenha um backup da pasta do
vault por fora (cópia em disco externo ou serviço de sincronização). -->

---

## 📁 A estrutura deste vault

As pastas são numeradas para ficarem em ordem lógica na lateral esquerda. Sem os números, o
aplicativo as ordenaria em ordem alfabética, e a estrutura perderia o sentido de leitura.

| Pasta | O que vive aqui | Você escreve aqui? |
|---|---|---|
{{pastas}}
<!-- Uma linha por pasta com container:false, na ordem do contrato. A terceira coluna sai da
zona: schema → "raramente — é a configuração do vault" · imutavel → "só deposita; nunca edita"
· wiki → "sim" · inbox → "sim, é a porta de entrada" · diario → "sim, todo dia" -->

As pastas se dividem em quatro papéis:

| Zona | Pasta | Regra |
|---|---|---|
| **Sistema** | `{{zona.schema}}` | as regras do vault. Mexer aqui muda o comportamento de tudo. |
| **Fontes** | `{{zona.imutavel}}` | ⛔ imutável — só entra material novo, nada é alterado |
| **Wiki** | as demais pastas numeradas | onde o conhecimento é curado e reescrito à vontade |
| **Diário** | `{{zona.diario}}` | um arquivo por dia, o registro cronológico |
<!-- CONDICIONAL: linha abaixo só se zonas.inbox.path existir -->
| **Entrada** | `{{zona.inbox}}` | onde todo pedido externo entra antes de virar qualquer outra coisa |

---

## 🤖 Os comandos

Estes você **pede ao agente**, escrevendo em conversa. Não são comandos da paleta do Obsidian.

| Comando | O que ele faz, em português | Quando usar |
|---|---|---|
{{operacoes}}
<!-- Uma linha por operação do contrato. A segunda coluna descreve o efeito para o usuário
("lê a fonte e distribui o conteúdo pelas páginas da wiki"), NÃO os passos internos do fluxo. -->

Dois deles se parecem e fazem coisas diferentes — vale saber a distinção:

- **`*salva`** — guarda **um item agora**. Você diz uma coisa, ela vira página ou entra numa
  página existente.
- **`*save`** — destila **a sessão inteira de trabalho**: o que foi decidido e por quê, o que
  ficou pendente, o que foi descartado. É o que você pede ao encerrar o dia.

> 💡 **Captura passiva:** informação factual que você contar ao agente durante a conversa vai
> **sozinha** para a seção de entrada rápida do diário de hoje. Você não precisa pedir. Depois
> decide o que daquilo merece virar página.

---

## 🔁 A rotina

### Início do dia (2 minutos)

1. Abra o diário de hoje: `Ctrl+P` → *Open today's daily note*.
2. Escreva **no máximo 3 focos**. Mais que três não é foco, é lista de desejos.
3. Olhe as pendências com data de hoje.
<!-- CONDICIONAL: item abaixo só se zonas.inbox.path existir -->
4. Confira `{{zona.inbox}}`: pedido novo é triado **antes** de qualquer outra coisa.

### Durante o dia

- Anotou algo solto? Vai na entrada rápida do diário. Organizar é depois.
- Chegou material de fora? Deposite em `{{zona.imutavel}}` na hora, antes que se perca.
- Algo ficou para depois? Vire tarefa com data, ali mesmo.

### Fim do dia (3 minutos)

1. No diário: preencha o que foi feito, as decisões (e o porquê de cada uma) e o que fica para amanhã.
2. Peça ao agente: **`*save`**.
3. `Ctrl+P` → *Git: Commit all changes*. <!-- CONDICIONAL: só se git.ativo == true -->

### Fim de semana / fechamento de ciclo

<!-- CONDICIONAL: bloco só se cadencia.resumo_periodico != "nenhum" -->

O fechamento é **{{cadencia.resumo_periodico}}**, em **{{cadencia.dia_do_resumo}}** —
o gatilho é: {{cadencia.gatilho}}.

| Faça | Como |
|---|---|
| Gerar o resumo do período | peça ao agente o resumo do período |
| Revisar pendências vencidas | painel de tarefas: o que passou da data, reprograma ou morre |
| Enviar o histórico para o servidor | `Ctrl+P` → *Git: Push* <!-- CONDICIONAL: git.ativo --> |
| Uma vez por mês: checar a saúde do vault | peça ao agente um `*lint` |

---

## 🆘 Problemas — procure pelo que você viu

### "Criei a nota e o modelo não foi aplicado — veio em branco"

A nota nasceu **fora da pasta certa**. O modelo é escolhido pela pasta, não pelo nome do arquivo.
Provavelmente você usou `Ctrl+N`, que cria na pasta padrão do aplicativo.

**Conserto:** arraste a nota para a pasta certa e, com ela aberta, `Ctrl+P` →
*Templater: Open insert template modal*.
**Prevenção:** crie sempre por botão direito na pasta → *New note*.

### "A nota veio com o código do modelo escrito no texto"

Você vê algo como `tp.date.now(...)` entre sinais de porcentagem, no lugar da data.

O modelo entrou **sem ser processado**. Acontece quando a nota foi criada por fora do Obsidian
(um agente gravando o arquivo direto no disco) ou copiada na mão.

**Conserto:** `Ctrl+P` → *Templater: Replace templates in the active file*.
**Se foi um agente que criou:** ele usou o modelo errado. Os modelos para agente terminam em
`.agent.md` e não contêm essas macros.

### "O painel está vazio, e eu sei que as notas existem"

Painel filtra pelos campos do topo da nota. Abra uma nota que deveria aparecer e confira:

1. Ela tem um bloco entre `---` na **primeira linha** do arquivo?
2. Tem o campo `type`, e o valor bate com o que o painel procura?
3. O `status` é um dos valores previstos para aquele tipo? (a tabela em
   [[#Quero criar uma nota nova]] lista os válidos)

Faltando qualquer um dos três, a nota é invisível para os painéis. Um valor de `status` inventado
não dá erro — só some.

### "Não acho a nota"

Em ordem, do mais barato ao mais caro:

1. `Ctrl+O` e digite pedaços do nome — a busca é aproximada e ignora a pasta.
2. `Ctrl+Shift+F` e procure uma frase que você lembra ter escrito.
3. Confira se o nome tem acento. A convenção deste vault é **nome de arquivo sem acento**, e
   procurar por "reunião" não acha "reuniao".
4. Verifique se você apagou sem querer: a lixeira do vault fica em `.trash/`.
<!-- CONDICIONAL: item abaixo só se git.ativo == true -->
5. Se nada disso funcionar: `Ctrl+P` → *Git: View file history* recupera até nota deletada.

### "O Git deu erro"

<!-- CONDICIONAL: seção inteira só se git.ativo == true -->

| A mensagem diz | O que aconteceu | O que fazer |
|---|---|---|
| algo sobre `{{zona.imutavel}}` bloqueado | alguém (você, o salvamento automático ou o agente) alterou um arquivo de fonte, e isso é proibido por regra | desfaça a alteração na fonte e leve a correção para a página da wiki |
| pede uma mensagem de commit toda hora | o salvamento automático está configurado para perguntar | Configurações → Git → desligue a mensagem personalizada no commit automático |
| `rejected` / `non-fast-forward` no envio | o servidor tem algo que você não tem localmente | traga primeiro (*Git: Pull*), depois envie |
| conflito em um arquivo | o mesmo trecho mudou em dois lugares | abra o arquivo, escolha o texto que fica, apague os marcadores `<<<<`/`====`/`>>>>`, e faça um commit novo |

Regra geral: **erro de Git nunca apaga o seu trabalho**. As notas continuam no disco. O que
falhou foi só o registro do histórico.

### "O agente escreveu no lugar errado"

Isso é defeito de schema, não seu. Peça: *"valida o schema do vault"*. Se a página já foi
criada no lugar errado, mova o arquivo e peça ao agente para corrigir os links.

---

## ⛔ O que nunca fazer

### Nunca edite nada dentro de `{{zona.imutavel}}`

Essa pasta é a **memória de origem** do vault. Toda afirmação da wiki aponta para um arquivo
dali. Se a fonte muda, a cadeia inteira perde o sentido: você não consegue mais saber se uma
conclusão veio do documento ou de alguém que "melhorou" o documento depois.

Só uma coisa é permitida ali: **acrescentar material novo**.

Quando a fonte estiver errada:

1. Se o erro é do documento original — mantenha o original e **crie uma versão nova ao lado**.
2. Se o que mudou foi a realidade — **atualize a página da wiki**, com uma observação explícita
   da divergência. A wiki é reescrita à vontade; a fonte, nunca.

<!-- CONDICIONAL: se enforcement.imutavel == "hook_git" -->
> 🛡️ Isto **não é uma recomendação**: existe uma trava técnica que rejeita qualquer tentativa
> de gravar alteração em arquivo existente dessa pasta. A trava vale para você, para o
> salvamento automático e para o agente, sem exceção.

<!-- CONDICIONAL: se enforcement.imutavel == "convencao" -->
> ⚠️ Isto é uma **convenção**, não uma trava: nada no sistema impede tecnicamente a edição.
> Ela depende de você e do agente respeitarem a regra. Por isso ela está escrita aqui.

### Nunca apague linha do registro cronológico

`log.md` é histórico: só se acrescenta ao fim. Entrada errada é corrigida com uma **entrada nova**
que a retifica, jamais com a exclusão da antiga. Histórico que pode ser reescrito não serve
como histórico.

### Nunca edite um arquivo de configuração de plugin com o Obsidian aberto

O plugin regrava esse arquivo com o que tem na memória quando o aplicativo fecha — e a sua
edição desaparece **sem mensagem de erro nenhuma**. A ordem correta é: fechar → editar → reabrir.

### Nunca invente um valor de `status`

Cada tipo tem uma lista fechada de estados válidos. Um valor fora da lista não dá erro: a nota
apenas some de todos os painéis, e você só descobre semanas depois procurando algo que "sumiu".

---

## 📚 Onde aprender mais

| Quero entender | Onde |
|---|---|
| Um plugin específico a fundo — instalar, configurar, armadilhas | os guias por plugin do kit, em `docs/pt-BR/guias/`. Os que valem para este vault: {{plugins}} |
| Por dentro: as regras que o agente obedece | `{{zona.schema}}/AGENTS.md` |
| Quais tipos existem e quais campos cada um exige | `{{zona.schema}}/types.yaml` |
| O catálogo do que já existe no vault | `index.md` |
| O que aconteceu no vault, em ordem cronológica | `log.md` |
| Sintaxe de Markdown, atalhos, conceitos do aplicativo | a ajuda oficial: <https://help.obsidian.md> |

Os guias por plugin de `docs/pt-BR/guias/` seguem sempre a mesma ordem — para que serve ·
instalar · configurar · primeiros usos · armadilhas · problemas por sintoma — e o `README.md`
daquela pasta indica **em que ordem lê-los** se você nunca usou Obsidian. Este manual responde
"como eu faço X hoje"; os guias respondem "como isso funciona por dentro".

---

> 💡 Este manual vive em `{{zona.schema}}/Manual de Uso.md`. Marque-o como favorito
> (`Ctrl+P` → *Bookmarks: Bookmark this file*) para chegar aqui em um clique.
>
> Achou algo errado ou desatualizado? Peça ao agente para corrigir o manual. Ele fica na zona
> de sistema, ao lado do `AGENTS.md`, e é feito para ser reescrito sempre que o vault mudar.
