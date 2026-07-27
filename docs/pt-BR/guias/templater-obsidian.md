# Templater — guia de instalação, configuração e primeiro uso

> **Plugin:** Templater · `id` exato para busca: **`templater-obsidian`**
> **Autor:** SilentVoid13 · **Documentação oficial:** <https://silentvoid13.github.io/Templater/>
> **Onde ele entra no kit:** ✅ ESSENCIAL — ver [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 2.
> **Pré-requisito:** Obsidian **≥ 1.12.2** desktop. Abaixo disso o plugin nem carrega.

---

## 1. Para que serve neste vault

O Templater faz uma coisa que decide a saúde do vault inteiro: **quando você cria uma nota dentro de uma pasta tipada, ela já nasce com o frontmatter certo** (o bloco de dados no topo do arquivo, entre `---`). Criou uma nota em `03-Operacoes/Processos`? Ela nasce com `type: processo`, `status:`, `created:` preenchido com a data de hoje.

Isso não é conforto. É o que impede que o vault acumule notas sem tipo — e nota sem tipo não aparece em nenhum painel `.base`, não é encontrada pelo agente e não é contada em lugar nenhum. O kit chama esse mecanismo de **Folder Templates**, e a documentação do stack o descreve como *"o maior ganho isolado do stack"*.

O segundo papel é menor mas constante: resolver **datas** dentro do template. `<% tp.date.now("YYYY-MM-DD") %>` vira `2026-07-26` no momento em que o arquivo é gravado. Sem isso, toda data teria que ser digitada à mão — e data digitada à mão é data errada.

---

## 2. Instalar

### 2.0 Antes de tudo: os atalhos que este guia usa

Quase tudo no Obsidian começa por um destes. Os dois primeiros estão documentados na ajuda oficial; os demais são os padrões do app.

| Atalho | O que abre | Nome oficial |
|---|---|---|
| **Ctrl+P** | A **paleta de comandos** — onde se roda qualquer comando digitando o nome dele | *Command palette* / *Paleta de comandos* |
| **Ctrl+,** (vírgula) | As **configurações** | *Settings* / *Configurações* |
| **Ctrl+O** | O **seletor rápido** — abre uma nota pelo nome | *Quick switcher* |
| **Ctrl+E** | Alterna **edição ↔ leitura** | — |
| **Ctrl+N** | Cria uma nota nova | — |

A ajuda oficial descreve a paleta assim: *"Press `Ctrl+P` (or `Cmd+P` on macOS) to open the Command palette"*. Ela aceita **busca aproximada**: digitar `insmod` já encontra *Open insert template modal*.

> **O Templater não vem com nenhum atalho de teclado padrão.** Se você usar muito um comando dele, crie o seu em **Configurações → Atalhos** (*Settings → Hotkeys*): busque pelo nome, clique no `+`, pressione a combinação, confirme em **Save**.

### 2.1 O passo a passo

A interface do Obsidian muda de nome conforme o idioma. Abaixo, os dois rótulos oficiais (o inglês vem da ajuda da Obsidian; o português, do arquivo de tradução oficial `pt-BR`).

| Passo | Em inglês | Em português |
|---|---|---|
| 1. Abrir as configurações | ícone de engrenagem no canto inferior esquerdo → **Settings** | mesma engrenagem → **Configurações** |
| 2. Ir para a seção de plugins | menu lateral → **Community plugins** | menu lateral → **Plugins não oficiais** |
| 3. Sair do modo restrito | desligue **Restricted mode** (botão **Turn off Restricted mode**) | desligue o **Modo restrito** |
| 4. Abrir a galeria | botão **Browse** | botão **Procurar** |
| 5. Buscar | digite `Templater` na caixa de busca | idem — a caixa se chama *Procurar plugins da comunidade…* |
| 6. Instalar | **Install** | **Instalar** |
| 7. Ligar | **Enable** | **Ativar** |

**Confirme que é o certo antes de instalar:** o nome exibido é **Templater**, o autor é **SilentVoid13**, e o `id` é **`templater-obsidian`**. (O `id` não aparece na galeria; ele aparece no caminho da pasta, `.obsidian/plugins/templater-obsidian/`.)

> **Reinicie o Obsidian depois de instalar.** É recomendação da documentação oficial, com estas palavras: *"It's a good practice to restart the Obsidian app after the installation of Templater, to make sure everything is working properly."*

**Ordem importa.** O Templater é o **primeiro** plugin da comunidade a instalar neste kit — QuickAdd e o resto pressupõem que os folder templates já existam. Ver `obsidian/README.md`, Etapa 2.

---

## 3. Configurar

### 3.1 O que o kit já entrega pronto

O arquivo `obsidian/plugins/templater-obsidian/data.json` chega configurado. Cada chave corresponde a um campo da tela **Configurações → Templater**:

| Chave no `data.json` | Campo na interface (inglês) | O que o kit define | Por quê |
|---|---|---|---|
| `templates_folder` | *Template folder location* | `{{TEMPLATES}}` | A pasta única de templates do vault |
| `trigger_on_file_creation` | *Trigger Templater on new file creation* | `true` | É o que faz o template disparar sozinho ao criar a nota |
| `enable_folder_templates` | *Template matching mode* → **Folder templates** | `true` | Liga o modo "cada pasta tem seu template" |
| `folder_templates` | *Folder Templates* (a lista) | **17 pares pasta → template** | O schema por pasta do kit inteiro |
| `auto_jump_to_cursor` | *Automatic jump to cursor* | `false` | Evita o cursor pular sozinho para o meio do arquivo |
| `command_timeout` | tempo limite de comando | `5` | Segundos |
| `syntax_highlighting` | *Syntax Highlighting on Desktop* | `true` | Colore o `<% %>` no editor |

### 3.2 O que você precisa ajustar à mão

**Os placeholders.** Todo `{{NOME}}` no `data.json` é um marcador do kit, não sintaxe do Templater. Troque os doze pelos nomes reais das suas pastas **antes** de aplicar o arquivo — a tabela completa está em `obsidian/README.md`, seção 1.

**As pastas têm que existir antes.** O Templater **não cria pasta** — ele só compara o caminho da nota nova com a lista de `folder_templates`. Pasta faltando = template que nunca dispara, **sem mensagem de erro**. Crie a árvore inteira antes de ligar o plugin.

**Os nomes dos arquivos de template têm que bater exatamente.** Se o `data.json` diz `{{TEMPLATES}}/Processo.md`, o arquivo tem que se chamar `Processo.md`, com P maiúsculo.

**O "local padrão para novas notas" — a configuração que decide se o template aplica.**

> 🚨 **Esta é a causa mecânica da metade dos casos de "o template não aplicou".** O folder template funciona comparando **a pasta onde a nota nasceu** com a lista de `folder_templates`. Se a nota nasce na **raiz do vault**, nenhuma regra casa e o Templater não dispara — e não há mensagem de erro.

Quem decide onde a nota nasce **não é o Templater**: é uma configuração do próprio Obsidian, em **Configurações → Arquivos & Links** (*Settings → Files and links*), no campo **Local padrão para novas notas** (*Default location for new notes*). As três opções são:

| Opção (português / inglês) | O que faz | Efeito sobre os folder templates |
|---|---|---|
| **Pasta raiz do cofre** / *Vault folder* | Toda nota nova nasce na raiz | 🔴 **Nenhum folder template dispara** ao usar Ctrl+N |
| **Na mesma pasta que o arquivo atual** / *Same folder as current file* | Nasce ao lado da nota aberta | 🟢 Funciona se você já estiver numa nota da pasta certa |
| **Na pasta especificada abaixo** / *In the folder specified below* | Sempre a mesma pasta fixa (campo **Pasta onde novas notas serão criadas**) | 🟡 Só o template daquela pasta dispara |

O `app.json` do kit sai **vazio** (`{}`), o que significa: **vale o padrão do Obsidian**, e o kit não impõe escolha aqui.

**A recomendação prática deste guia:** não confie no Ctrl+N para nota tipada. **Crie a nota clicando com o botão direito na pasta certa** (Uso 1 da seção 4) ou pelo QuickAdd, que grava a pasta de destino na própria *choice*. Aí a configuração acima deixa de importar.

### 3.3 O que NÃO mexer — e o motivo

| Não mexa em | Motivo |
|---|---|
| `enable_system_commands: false` | Ligar isso permite que um template **execute comandos do sistema operacional**. A própria documentação do Templater avisa: *"It can be dangerous to execute arbitrary system commands from untrusted sources."* Num vault onde um agente de IA escreve templates, isso é um LLM escrevendo código que roda na sua máquina. |
| `user_scripts_folder: ""` | Mesma família de risco: pasta de scripts vazia significa nenhum JavaScript arbitrário carregado. |
| `"templates_pairs": [["", ""]]`, `"enabled_templates_hotkeys": [""]`, `"startup_templates": [""]`, `"ignore_folders_on_creation": [{"folder": ""}]` | **Não são bug.** São placeholders que o plugin espera encontrar. Removê-los pode fazer a tela de configurações do Templater falhar ao abrir. Copie como estão. |
| `enable_file_templates: false` | O kit usa **folder** templates, não **regex de arquivo**. Ligar os dois cria duas regras concorrendo pela mesma nota. |

> ⚠️ **A regra que quebra tudo se ignorada: nunca edite um `data.json` com o Obsidian aberto.** Cada plugin guarda as configurações **em memória** e regrava o arquivo ao ser desligado. Você edita, fecha o Obsidian normalmente, e o plugin sobrescreve sua edição — sem erro nenhum. A ordem certa é: **fechar → editar → reabrir**. Ver `obsidian/README.md`, seção 2.

---

## 4. Primeiros usos

### Uso 1 — Ver o folder template disparando (o teste que prova que funcionou)

1. No explorador de arquivos (a coluna da esquerda), clique com o botão direito na pasta `03-Operacoes/Processos` (ou o nome que você deu ao `{{DOMINIO_1}}/Processos`).
2. Escolha **New note** / **Nova nota**.
3. Digite um nome qualquer, por exemplo `teste-templater`, e pressione Enter.

**Resultado esperado:** a nota **já abre com o frontmatter do `Processo.md`** — `type: processo`, `status:`, `created:` com a data de hoje. Você não fez nada além de criar o arquivo.

**Se abrir vazia:** a pasta do `data.json` não bate com a pasta real, ou o arquivo `Processo.md` não está em `{{TEMPLATES}}`, ou o Obsidian foi fechado normalmente depois de você editar o `data.json` (ver o aviso da seção 3.3).

Apague a nota de teste quando terminar.

### Uso 2 — Inserir um template numa nota que já existe

Folder template só dispara na **criação**. Para aplicar um template numa nota já aberta:

1. Abra a nota.
2. Pressione **Ctrl+P** (a *Command palette* / *Paleta de comandos*).
3. Digite `Templater` e escolha **Templater: Open insert template modal**.
4. Escolha o template na lista.

Os quatro comandos que o Templater registra (nomes verificados no código-fonte do plugin) são:

| Comando na paleta | O que faz |
|---|---|
| **Templater: Open insert template modal** | Abre a lista de templates e insere o escolhido na nota atual |
| **Templater: Replace templates in the active file** | Reprocessa os `<% %>` que já estão no arquivo aberto |
| **Templater: Jump to next cursor location** | Pula para o próximo `tp.file.cursor` do template |
| **Templater: Create new note from template** | Cria uma nota **nova** a partir de um template |

Além desses, cada template pode virar um comando próprio (**Insert *nome do template*** e **Create *nome do template***) — isso se ativa em *Template Hotkeys*, nas configurações.

### Uso 2b — A confusão da paleta: qual `Templater:` usar

Digitar `template` no Ctrl+P devolve várias entradas parecidas. Duas perguntas resolvem a escolha:

**Pergunta 1: a nota já existe, ou vai ser criada agora?**

| Situação | Comando |
|---|---|
| A nota **já existe** e está aberta | **Templater: Open insert template modal** — insere o template na posição do cursor |
| A nota **vai ser criada agora** | **Templater: Create new note from template** — cria o arquivo já processado |
| A nota vai nascer **numa pasta tipada** | **Nenhum comando.** Crie pela pasta (Uso 1) e o folder template dispara sozinho — é o caminho preferido do kit |

**Pergunta 2: o `<% %>` já está no arquivo e não foi resolvido?**

Use **Templater: Replace templates in the active file**. É o comando de conserto — ele reprocessa as macros que ficaram gravadas literalmente (o cenário da armadilha 6.2).

> 📌 **Um aviso comum na internet que NÃO vale neste kit.** Tutoriais e manuais de vaults antigos avisam: *"não use `Templater:` manualmente — use `Templates:` (sem R)"*. Isso fazia sentido quando os **dois** plugins estavam ligados e apareciam juntos na paleta, com comportamentos diferentes.
>
> **Neste kit o comando `Templates:` não existe.** O `core-plugins.json` sai com `"templates": false` — o plugin nativo de templates está **desligado de propósito**, porque mantê-lo ligado junto com o Templater é a colisão nº 1 da seção 8 de `../05-stack-e-plugins.md`.
>
> Ou seja: **todo comando de template na sua paleta começa com `Templater:`, e está certo.** Se você procurar `Templates: Insert template` e não achar, não é bug.

### Uso 3 — Entender as duas variáveis que o kit realmente usa

Abra `{{TEMPLATES}}/Daily.md` **em Source mode** (ver a armadilha na seção 6) e olhe estas linhas:

```markdown
created: <% tp.date.now("YYYY-MM-DD") %>
- [ ]  📅 <% tp.date.now("YYYY-MM-DD", 1) %>
```

| O que está escrito | O que vira | Explicação |
|---|---|---|
| `<% tp.date.now("YYYY-MM-DD") %>` | `2026-07-26` | Data de hoje no formato ISO |
| `<% tp.date.now("YYYY-MM-DD", 1) %>` | `2026-07-27` | O segundo argumento é um **deslocamento em dias**: `1` = amanhã, `-7` = sete dias atrás |
| `<% tp.file.title %>` | o nome do arquivo sem `.md` | Usado nos templates que repetem o título dentro da nota |

Outras funções confirmadas na documentação oficial e úteis no dia a dia:

- `<% tp.date.tomorrow("YYYY-MM-DD") %>` e `<% tp.date.yesterday("YYYY-MM-DD") %>`
- `<% tp.date.weekday("YYYY-MM-DD", 0) %>` — a segunda-feira da semana corrente
- `<% tp.file.folder(true) %>` — o caminho completo da pasta da nota
- `<% tp.file.cursor(1) %>` — marca onde o cursor deve parar depois que o template é aplicado

### Uso 4 — Criar uma nota nova a partir de um template escolhido por você

Serve para quando a nota **não** vai nascer numa pasta tipada:

1. **Ctrl+P** → **Templater: Create new note from template**.
2. Escolha o template.
3. O Templater cria o arquivo já processado.

### Uso 5 — Adicionar um folder template novo

Digamos que você criou a pasta `13-Fornecedores` e quer que toda nota lá nasça com o template `Organizacao.md`.

1. **Crie a pasta primeiro** — se ela não existir, o passo seguinte não terá efeito.
2. **Configurações → Templater** → seção **Folder Templates** → botão de adicionar.
3. Preencha: pasta = `13-Fornecedores`, template = `00-Sistema/Templates/Organizacao.md`.
4. Teste criando uma nota lá dentro.

Fazer pela interface é mais seguro que editar o `data.json`, justamente porque não exige fechar o app.

---

## 5. Como isso se conecta ao vault

| Onde | O papel do Templater |
|---|---|
| **Diário** (`{{DIARIO}}`) | É o Templater — e **não** o core Daily notes — que aplica o `Daily.md`. Por isso o `daily-notes.json` do kit **não tem** a chave `template`. Ver a armadilha na seção 6. |
| **Ingest de fontes** (`{{FONTES_RAW}}/Artigos`, `/Transcricoes`) | Toda fonte depositada nasce com o frontmatter de `Fonte.md`, o que a torna rastreável desde o primeiro segundo |
| **QuickAdd** | As *choices* do QuickAdd apontam para os **mesmos arquivos de template**. Por isso o QuickAdd é instalado **depois** do Templater |
| **Painéis `.base`** | Um painel filtra por `type == "daily"` ou `type == "processo"`. Quem garante que a propriedade `type` existe é o folder template |
| **`vault-lint`** | A verificação 5e do lint procura macros `<%` gravadas literalmente — o sintoma de que alguém usou o template errado (ver seção 6) |

> ### 📅 Abrir a daily de hoje, de ontem e de outro dia
>
> O kit **não instala plugin de calendário** (o Calendar está abandonado desde 06/2024 — ver `../05-stack-e-plugins.md`, seção 3). Como a instrução antiga era *"clique no dia no calendário"*, ela precisa de substituto explícito. É este:
>
> | O que você quer | O que apertar |
> |---|---|
> | **Hoje** | **Ctrl+P** → **Open today's daily note** (*Abrir a nota de hoje*). Também há um ícone de calendário na barra lateral esquerda |
> | **Ontem** | **Ctrl+P** → **Open today's daily note**, e **depois** **Ctrl+P** → **Open previous daily note** (*Abrir a nota diária anterior*) |
> | **Amanhã / o dia seguinte** | **Open next daily note** (*Abrir a próxima nota diária*) |
> | **Ver o mês, o ano, ou "o que fiz semana passada"** | Abra o painel `{{PAINEIS}}/Diario.base` — ele tem cinco views prontas, incluindo *Mês atual*, *Por mês* e *Últimos 14 dias*. Ver `../05-stack-e-plugins.md`, seção 4b |
> | **Uma daily específica, pelo nome** | **Ctrl+O** e digite a data: `2026-07-14` |
>
> ⚠️ **A aspereza conhecida:** `Open previous` e `Open next` **só aparecem na paleta quando uma daily está aberta no editor**. Não são navegação global — por isso "ontem" custa dois comandos.
>
> ❓ **Procedência:** os três nomes de comando estão no arquivo oficial de tradução da Obsidian (`plugins.daily-notes.action-open`, `action-open-previous`, `action-open-next`), mas **a página de ajuda do Daily notes só documenta o primeiro**. Confira na sua paleta.

---

## 6. Armadilhas

### 6.0 Troubleshooting por sintoma

Quem tem problema não sabe a causa — sabe o que viu. Comece por aqui.

| O que você viu | Causas prováveis, da mais comum para a menos |
|---|---|
| **"Criei a nota e ela veio vazia — o template não aplicou"** | 1) A nota nasceu **na pasta errada** (raiz do vault) → ver *local padrão para novas notas*, seção 3.2. 2) A pasta não está na lista de `folder_templates`. 3) A pasta existe no `data.json` mas **não existe no vault**. 4) O `data.json` foi copiado com o Obsidian aberto e a configuração não pegou. 5) O arquivo de template não está em `{{TEMPLATES}}` ou tem outro nome |
| **"A nota nasceu no lugar errado"** | Configuração **Local padrão para novas notas**, em *Arquivos & Links*. Ver 3.2 — e prefira criar pela pasta ou pelo QuickAdd |
| **"A data saiu errada"** — o arquivo mostra `created: <% tp.date.now("YYYY-MM-DD") %>` em vez de uma data | A nota foi criada **por fora do Obsidian** (agente de IA gravando no disco), ou copiada de um template manualmente. O Templater não rodou. Conserto: **Ctrl+P** → *Templater: Replace templates in the active file*. Prevenção: usar a variante `.agent.md` — ver 6.2 |
| **"A data saiu certa mas com o dia errado"** | Confira o **segundo argumento** de `tp.date.now("YYYY-MM-DD", 1)`: ele é um deslocamento **em dias** |
| **"O template ficou corrompido depois que eu editei"** | Você editou fora do **Source mode** e o painel de Properties reescreveu a macro. Ver 6.3 |
| **"Não acho o comando `Templates:` na paleta"** | Não é bug: o core Templates sai **desligado** no kit. Ver Uso 2b |
| **"Editei o `data.json` e nada mudou"** | O Obsidian estava aberto e sobrescreveu sua edição ao fechar. Fechar → editar → reabrir. Ver 6.5 |
| **"A tela de configurações do Templater não abre"** | Você removeu um dos arrays com string vazia do `data.json`. Ver 3.3 |

### 6.1 Templater × core Templates no diário — conteúdo duplicado

Se o `daily-notes.json` define um `template` **e** o Templater tem um folder template para a mesma pasta com `trigger_on_file_creation: true`, **os dois disparam**. Resultado: template duplicado, ou dois blocos de frontmatter no mesmo arquivo.

**Escolha uma, nunca as duas.** O kit escolheu o Templater (é ele que tem acesso a `tp.date` e `tp.file`), e por isso o `daily-notes.json` sai só com `folder` e `format`.

### 6.2 Agente de IA escrevendo direto no disco não resolve a macro

Esta é a armadilha mais cara do kit, e ela tem solução pronta. O Templater só roda **quando a nota é criada dentro do Obsidian**. Quando um agente de IA grava o arquivo direto no disco, a macro é escrita **literalmente**: `created: <% tp.date.now("YYYY-MM-DD") %>` fica exatamente assim no arquivo. O frontmatter deixa de ser data, os painéis param de ordenar, e o lint acusa.

**Por isso cada template existe em duas variantes:** `Nome.md` (para humano, com macro) e `Nome.agent.md` (para agente, com o texto literal `YYYY-MM-DD` para substituir). Ver `templates/README.md`.

> **Regra:** se você encontrar `<%` num arquivo que está prestes a gravar por fora do Obsidian, pegou o template errado.

### 6.3 Editar template com frontmatter fora do Source mode

O painel de **Properties** do Obsidian reescreve valores não-aspeados do frontmatter — e uma macro `<% ... %>` é exatamente isso. Resultado: o template é corrompido sem você digitar nada.

**Sempre edite templates em Source mode** (Ctrl+P → *Toggle Live Preview/Source mode*). É dica da própria documentação da Obsidian.

### 6.4 Pasta que não existe = template que nunca dispara, em silêncio

Já dito na seção 3.2, mas repetido aqui porque é o sintoma mais confuso: **não há mensagem de erro**. A nota simplesmente nasce vazia, e você vai procurar erro de sintaxe no `data.json` que não existe.

### 6.5 Editar o `data.json` com o Obsidian aberto

Sua edição é sobrescrita quando o app fecha. Ver seção 3.3.

### 6.6 As duas portas de execução que ficam fechadas

`enable_system_commands` e `user_scripts_folder` são as duas formas de um template executar código arbitrário. O kit desliga as duas — e essa é a razão de o Templater poder ficar ligado com `trigger_on_file_creation: true`, que a própria documentação marca como potencialmente perigoso (*"This can be dangerous if you create new files with unknown / unsafe content on creation."*).

**Não afrouxe isso para resolver um caso pontual.** Um caso vira precedente.

---

## 7. Onde aprender mais

| Assunto | Link |
|---|---|
| Documentação oficial (índice) | <https://silentvoid13.github.io/Templater/> |
| Instalação | <https://silentvoid13.github.io/Templater/installation.html> |
| Terminologia e sintaxe `<% %>` | <https://silentvoid13.github.io/Templater/terminology.html> |
| Todas as configurações | <https://silentvoid13.github.io/Templater/settings.html> |
| Funções internas (visão geral) | <https://silentvoid13.github.io/Templater/internal-functions/overview.html> |
| `tp.date` — datas | <https://silentvoid13.github.io/Templater/internal-functions/internal-modules/date-module.html> |
| `tp.file` — arquivos e cursor | <https://silentvoid13.github.io/Templater/internal-functions/internal-modules/file-module.html> |
| Repositório | <https://github.com/SilentVoid13/Templater> |

**Dentro do kit:** [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md) (o porquê da escolha) · `obsidian/README.md` (o procedimento de instalação completo) · `templates/README.md` (as duas variantes de template).
