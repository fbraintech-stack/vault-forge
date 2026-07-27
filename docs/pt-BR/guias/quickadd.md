# QuickAdd — guia de instalação, configuração e primeiro uso

> **Plugin:** QuickAdd · `id` exato para busca: **`quickadd`**
> **Autor:** Christian B. B. Houmann (chhoumann) · **Documentação oficial:** <https://quickadd.obsidian.guide/>
> **Onde ele entra no kit:** 🔵 RECOMENDADO — ver [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 2.
> **Instale depois do Templater.** As *choices* do kit apontam para templates que o Templater processa.

---

## 1. Para que serve neste vault

O QuickAdd é a **porta de entrada humana**. O vault deste kit é operado majoritariamente por um agente de IA, mas há um momento em que a pessoa precisa registrar algo **agora**, em cinco segundos, sem escolher pasta, sem lembrar o nome do template e sem digitar frontmatter: uma demanda que apareceu, uma reunião que acabou de ser marcada.

É esse buraco que o QuickAdd fecha. Você aperta um atalho, digita o título, e a nota nasce **na pasta certa, com o template certo, com o nome de arquivo no padrão certo**.

A documentação oficial descreve o plugin com estas palavras: ele *"turns your repetitive Obsidian actions — creating a note from a template, logging a line to your journal, running a script — into single commands you trigger with a hotkey."*

**O que ele não é:** um segundo Templater. O Templater cuida do que acontece **quando a nota nasce**; o QuickAdd cuida de **fazer a nota nascer sem atrito**.

---

## 2. Instalar

### 2.0 Antes de tudo: os atalhos que este guia usa

| Atalho | O que abre | Nome oficial |
|---|---|---|
| **Ctrl+P** | A **paleta de comandos** — é por onde o QuickAdd é disparado | *Command palette* / *Paleta de comandos* |
| **Ctrl+,** (vírgula) | As **configurações** | *Settings* / *Configurações* |
| **Ctrl+O** | O **seletor rápido** — abre uma nota pelo nome | *Quick switcher* |

A ajuda oficial da Obsidian descreve a paleta assim: *"Press `Ctrl+P` (or `Cmd+P` on macOS) to open the Command palette"*. Ela aceita **busca aproximada**: digitar `qar` já encontra *QuickAdd: Run*.

> **O QuickAdd não vem com nenhum atalho de teclado padrão** — e é justamente o plugin em que criar um vale mais a pena. Ver o Uso 3.

### 2.1 O passo a passo

| Passo | Em inglês | Em português |
|---|---|---|
| 1. Abrir as configurações | engrenagem no canto inferior esquerdo → **Settings** | engrenagem → **Configurações** |
| 2. Seção de plugins | **Community plugins** | **Plugins não oficiais** |
| 3. Modo restrito | desligar **Restricted mode** | desligar o **Modo restrito** |
| 4. Galeria | **Browse** | **Procurar** |
| 5. Buscar | digite `QuickAdd` | idem |
| 6. Instalar | **Install** | **Instalar** |
| 7. Ligar | **Enable** | **Ativar** |

**Confira antes:** nome exibido **QuickAdd**, autor **Christian B. B. Houmann**, `id` **`quickadd`**.

> **Ordem no kit:** QuickAdd é o **4º** plugin da comunidade a instalar, depois de Templater, Linter e Local REST API. Ver `obsidian/README.md`, Etapa 2.

---

## 3. Configurar

### 3.1 Os quatro tipos de *choice* (é o vocabulário do plugin)

Uma **choice** é uma "receita" salva. A documentação oficial lista quatro tipos:

| Tipo | O que faz | O kit usa? |
|---|---|---|
| **Template** | Cria uma nota nova a partir de um arquivo de template | ✅ as 4 choices do kit são deste tipo |
| **Capture** | Acrescenta uma linha de texto a um arquivo que já existe (diário, log, lista) | Não vem pronto — mas é o tipo natural para alimentar o *Inbox rápido* da daily |
| **Macro** | Executa comandos do Obsidian, scripts ou várias choices em sequência | ❌ ver a seção 6 |
| **Multi** | Agrupa choices num menu aninhado | Não |

### 3.2 O que o kit já entrega pronto

O arquivo `obsidian/plugins/quickadd/data.json` traz **quatro choices do tipo Template**:

| Choice | Cria em | A partir de | Nome do arquivo |
|---|---|---|---|
| **Nova Demanda (Inbox)** | `{{INBOX}}` | `Demanda.md` | `{{DATE:YYYY-MM-DD}} - {{VALUE:Titulo da demanda}}` |
| **Nova Reuniao** | `{{REUNIOES}}` | `Reuniao.md` | `{{DATE:YYYY-MM-DD}} - {{VALUE:Assunto da reuniao}}` |
| **Novo Processo** | `{{DOMINIO_1}}/Processos` | `Processo.md` | `Processo - {{VALUE:Nome do processo}}` |
| **Novo Conceito** | `{{CONHECIMENTO}}` | `Conceito.md` | `{{VALUE:Nome do conceito}}` |

Mais três decisões globais que valem explicação:

| Chave | Valor | Por quê |
|---|---|---|
| `disableOnlineFeatures` | `true` | Desliga as funções que chamam serviços externos. Postura de segurança do kit |
| `enableRibbonIcon` | `false` | Não põe ícone na barra lateral — o acesso é por atalho de teclado |
| `useSelectionAsCaptureValue` | `true` | Se você tiver texto selecionado, ele já entra como valor |

### 3.3 O que você precisa ajustar à mão

**1. Os placeholders do kit — e SÓ eles.**

> 🚨 **A armadilha número um deste arquivo.** O `data.json` do QuickAdd tem **dois tipos de chave dupla** que parecem iguais e não são:
>
> | Parece | É | Substituir? |
> |---|---|---|
> | `{{TEMPLATES}}`, `{{INBOX}}`, `{{DOMINIO_1}}` | **placeholder do kit** — nome de pasta | ✅ Sim, pelo nome real |
> | `{{DATE:YYYY-MM-DD}}`, `{{VALUE:Titulo da demanda}}` | **sintaxe do próprio QuickAdd** | ❌ **NUNCA.** Se você substituir, a choice para de funcionar |
>
> O script de substituição em massa do `obsidian/README.md` só toca os nomes da tabela de placeholders. Se você escrever o seu, mantenha essa disciplina.

**2. Ligar cada choice como comando** — ver a seção 4, Uso 1. **Sem isso, nada aparece na paleta de comandos.**

### 3.4 O que NÃO mexer

| Não mexa em | Motivo |
|---|---|
| O bloco `migrations` (11 flags em `true`) | É estado interno de versão do plugin. Sem ele, o QuickAdd roda as migrações no boot e **pode reescrever suas choices**. Não remova |
| `"version": "2.19.1"` | Mesma família: o plugin usa isso para decidir se precisa migrar |
| `disableOnlineFeatures: true` | Postura de segurança do kit |

> ⚠️ **Nunca edite o `data.json` com o Obsidian aberto.** O plugin regrava o arquivo do que tem em memória quando o app fecha, e sua edição some sem erro nenhum. Fechar → editar → reabrir.

---

## 4. Primeiros usos

### Uso 1 — Fazer as choices aparecerem na paleta (faça isto primeiro)

> 🚨 **Este passo não é opcional, e é o que trava quase todo mundo.** No QuickAdd, uma choice só vira um comando próprio se você **ligar o raio (⚡) ao lado dela**. As choices que vêm no `data.json` do kit **não têm essa marcação** — então, recém-instaladas, elas existem mas **não aparecem** quando você digita "Nova Demanda" na paleta.

1. **Configurações → QuickAdd** (em português: **Configurações → QuickAdd**, na lista de plugins da comunidade no menu lateral).
2. Você verá as quatro choices listadas.
3. Ao lado de cada uma, clique no ícone de **raio (⚡)**. É ele que registra a choice como comando do Obsidian e permite dar um atalho de teclado.
4. Repita para as quatro.

**Resultado esperado:** ao apertar **Ctrl+P** e digitar `Nova Demanda`, o comando aparece.

### Uso 2 — Criar sua primeira nota pelo QuickAdd

Funciona mesmo sem o passo anterior:

1. **Ctrl+P** (a paleta de comandos / *Command palette*).
2. Digite `QuickAdd` e escolha **QuickAdd: Run**.
3. Aparece a lista das quatro choices. Escolha **Nova Demanda (Inbox)**.
4. O QuickAdd pergunta: *Titulo da demanda*. Digite, por exemplo, `revisar contrato do fornecedor`.
5. Enter.

**Resultado esperado:** nasce o arquivo `11-Inbox-Demandas/2026-07-26 - revisar contrato do fornecedor.md`, já com o frontmatter de `Demanda.md`, e ele abre automaticamente (`openFile: true`).

Os comandos que o QuickAdd registra sozinho (nomes verificados no código-fonte) são:

| Comando na paleta | O que faz |
|---|---|
| **QuickAdd: Run** | Abre a lista de todas as choices |
| **QuickAdd: New note from template** | Cria uma nota escolhendo o template numa pasta |
| **QuickAdd: Apply template to active note** | Aplica um template na nota já aberta |
| **QuickAdd: Open settings** | Abre as configurações do plugin |

### Uso 3 — Dar um atalho de teclado

O ganho real do QuickAdd é não passar pela paleta.

1. Ligue o raio (⚡) da choice, como no Uso 1.
2. **Configurações → Atalhos** (*Settings → Hotkeys*).
3. Busque pelo nome da choice, por exemplo `Nova Demanda`.
4. Clique no `+` e pressione a combinação desejada.

Escolha combinações que o Obsidian ainda não usa. Se o atalho não funcionar, é quase sempre conflito com outro comando — a própria tela de Atalhos avisa.

### Uso 4 — Entender a sintaxe de formato (para criar as suas)

Estes são os marcadores que o QuickAdd substitui, verificados na página *Format Syntax* da documentação oficial:

| Marcador | O que vira |
|---|---|
| `{{VALUE}}` | Abre uma caixa perguntando um texto |
| `{{VALUE:Nome do campo}}` | Idem, mas com rótulo — e o mesmo nome reutilizado no arquivo vira o mesmo valor |
| `{{DATE}}` | A data de hoje em `YYYY-MM-DD` |
| `{{DATE:<formato>}}` | A data de hoje no formato que você pedir |
| `{{TIME}}` / `{{TIME:<formato>}}` | A hora atual |
| `{{TITLE}}` | O nome do arquivo que está sendo criado |
| `{{FOLDER}}` | A pasta de destino |
| `{{LINKCURRENT}}` | Um link para a nota que está aberta |
| `{{SELECTED}}` | O texto que você tinha selecionado |
| `{{CLIPBOARD}}` | O conteúdo da área de transferência |
| `{{FIELD:<nome>}}` | Sugere valores já usados naquela propriedade no vault |
| `{{TEMPLATE:<caminho>}}` | Insere o conteúdo de outro template |
| `{{VDATE:<nome>,<formato>}}` | Pergunta uma data, aceitando linguagem natural |
| `{{RANDOM:<n>}}` | Gera um identificador aleatório |

### Uso 5 — Criar uma choice nova, do zero

Exemplo: uma **Capture** que joga uma linha no *Inbox rápido* da daily de hoje.

1. **Configurações → QuickAdd**.
2. Digite um nome — por exemplo, `Jogar no inbox de hoje`.
3. No seletor de tipo, escolha **Capture**. Clique em **Add Choice**.
4. Clique na **engrenagem (⚙)** ao lado da choice nova.
5. Em **Capture To**, escreva o caminho da daily de hoje: `07-Diario/{{DATE}}.md`.
6. Ligue **Capture format** e escreva: `- **{{TIME:HH:mm}}** — {{VALUE}}`
7. Feche as configurações, ligue o raio (⚡), e teste com **Ctrl+P → QuickAdd: Run**.

**Resultado esperado:** a linha entra na daily de hoje já no formato que o template `Daily.md` declara para o Inbox rápido (`- **HH:MM** — conteúdo`).

> ⚠️ Se a daily de hoje ainda não existir, confira a opção **If the target file already exists** / criação de arquivo nas configurações da choice antes de confiar no fluxo. Comportamento de arquivo inexistente **não foi testado neste kit**.

---

## 5. Como isso se conecta ao vault

| Onde | O papel do QuickAdd |
|---|---|
| **Inbox de demandas** (`{{INBOX}}`) | É a razão de a pasta existir: registrar em cinco segundos o que apareceu, sem decidir nada. O agente drena depois |
| **Reuniões** (`{{REUNIOES}}`) | Uma reunião marcada vira ata vazia antes de acontecer — e a ata vazia já tem o frontmatter e a pauta |
| **Diário** | Via choice do tipo **Capture** (Uso 5), alimentando o *Inbox rápido* que o `Daily.md` reserva |
| **Templater** | O QuickAdd **não substitui** o Templater: ele aponta para os mesmos arquivos de template. Por isso a ordem de instalação |
| **Conhecimento** (`{{CONHECIMENTO}}`) | A choice *Novo Conceito* existe para o momento em que um termo aparece numa conversa e precisa virar página antes de você esquecer |

---

## 6. Armadilhas

### 6.0 Troubleshooting por sintoma

| O que você viu | Causas prováveis, da mais comum para a menos |
|---|---|
| **"Digito o nome da choice no Ctrl+P e não aparece nada"** | Falta ligar o **raio (⚡)** ao lado da choice. Ver 6.1. Enquanto isso, use **Ctrl+P → QuickAdd: Run** |
| **"O QuickAdd não aparece na paleta de jeito nenhum"** | O plugin foi instalado mas **não ativado** — instalar e ativar são dois passos |
| **"A nota nasceu com o nome literal `{{DATE:YYYY-MM-DD}}`"** | Você substituiu a sintaxe do QuickAdd achando que era placeholder do kit. Ver 6.2 |
| **"A nota nasceu na pasta errada"** | O placeholder de pasta (`{{INBOX}}`, `{{REUNIOES}}`…) não foi substituído pelo nome real, ou foi substituído por um nome que não existe |
| **"A nota nasceu, mas veio vazia / sem frontmatter"** | O `templatePath` da choice aponta para um arquivo que não existe. Confira o caminho e o nome exato |
| **"O conteúdo veio duplicado"** | Colisão QuickAdd × Templater na mesma pasta. Ver 6.3 |
| **"O template ficou com `<% tp.date... %>` literal na nota"** | O Templater não processou o arquivo criado pelo QuickAdd. Conserto imediato: **Ctrl+P** → *Templater: Replace templates in the active file*. Ver também 6.3 |
| **"Minhas choices sumiram / voltaram ao estado antigo"** | O bloco `migrations` foi removido do `data.json` e o plugin rodou as migrações. Ver 6.4 |
| **"Editei o `data.json` e nada mudou"** | O Obsidian estava aberto e sobrescreveu sua edição ao fechar. Fechar → editar → reabrir |

### 6.1 As choices não aparecem na paleta de comandos

Já detalhado no Uso 1: falta ligar o **raio (⚡)**.

> 📌 **Divergência registrada com a documentação do kit.** O `obsidian/README.md`, Etapa 4, lista como teste de validação: *"Ctrl+P → QuickAdd: Nova Demanda"*. **Esse teste falha logo após copiar o `data.json`**, porque as choices do kit não vêm marcadas como comando (não há a chave `command` nelas). Ou você liga o raio nas quatro, ou o teste correto é **Ctrl+P → QuickAdd: Run → Nova Demanda**.

### 6.2 Substituir `{{DATE}}` e `{{VALUE}}` por engano

A pior consequência de um "localizar e substituir" apressado. Ver o quadro da seção 3.3.

### 6.3 QuickAdd × Templater na mesma pasta — conteúdo duplicado

Se uma choice do QuickAdd escreve numa pasta que **também** tem folder template do Templater, e ambos apontam para o mesmo arquivo de template, o Templater pode reprocessar o arquivo que o QuickAdd acabou de criar. Resultado: template duplicado.

**No kit, isso acontece nas quatro choices** — `{{INBOX}}`, `{{REUNIOES}}`, `{{DOMINIO_1}}/Processos` e `{{CONHECIMENTO}}` **têm folder template no Templater**. Na prática o QuickAdd costuma dar conta, mas **se aparecer duplicação, é aqui.**

**As duas saídas:**
- Remover o folder template daquela pasta específica no Templater e deixar a criação só pelo QuickAdd; ou
- Procurar, nas configurações da choice, a opção que roda o Templater sobre o arquivo depois da criação, e desligá-la.

> ❓ **Não verificado.** O `obsidian/README.md` do kit manda *"ligar o Templater compatibility mode nas configurações do QuickAdd"*. **Não encontrei uma opção com esse nome na documentação atual do QuickAdd (versão 2.19.x).** O que existe hoje, e só na choice do tipo **Capture**, é **"Run Templater on the whole file afterwards"**, descrita na doc como *"an advanced, legacy option"* que *"executes any `<% %>` anywhere in the destination file"*. É provável que a opção tenha sido renomeada ou removida. **Confira na sua versão antes de contar com ela.**

### 6.4 Remover o bloco `migrations`

Parece lixo de configuração. Não é: o plugin usa essas flags para saber que já migrou. Sem elas, ele roda as migrações no boot e **pode reescrever suas choices**.

### 6.5 Macro com script não é para automação desassistida

O tipo **Macro** consegue rodar JavaScript. Isso coloca o QuickAdd na mesma categoria de risco que o kit trata na seção 7 de `../05-stack-e-plugins.md`: código executando a partir do conteúdo do vault. A postura do kit é **não usar Macro com script em automação desassistida** — se for usar, que seja disparado por você, conscientemente.

### 6.6 Editar o `data.json` com o Obsidian aberto

Sua edição é sobrescrita quando o app fecha, sem erro nenhum. Fechar → editar → reabrir.

---

## 7. Onde aprender mais

| Assunto | Link |
|---|---|
| Documentação oficial (índice e primeiros passos) | <https://quickadd.obsidian.guide/docs/> |
| Template Choice — todas as opções | <https://quickadd.obsidian.guide/docs/Choices/TemplateChoice> |
| Capture Choice — todas as opções | <https://quickadd.obsidian.guide/docs/Choices/CaptureChoice> |
| Sintaxe de formato (`{{VALUE}}`, `{{DATE}}`…) | <https://quickadd.obsidian.guide/docs/FormatSyntax> |
| Repositório | <https://github.com/chhoumann/quickadd> |

**Dentro do kit:** [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md) (o porquê da escolha e a colisão com o Templater) · `obsidian/README.md` (o procedimento completo) · [`templater-obsidian.md`](templater-obsidian.md) (leia antes).
