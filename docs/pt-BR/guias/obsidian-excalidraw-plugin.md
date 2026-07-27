# Excalidraw — guia de instalação, configuração e primeiro uso

> **Plugin:** Excalidraw · `id` exato para busca: **`obsidian-excalidraw-plugin`**
> **Autor:** Zsolt Viczián (zsviczian) · **Repositório:** <https://github.com/zsviczian/obsidian-excalidraw-plugin> · **Site de documentação:** <https://excalidraw-obsidian.online/>
> **Onde ele entra no kit:** ✅ ESSENCIAL — ver [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 3.5.
> 🚨 **Antes de ativar, crie a pasta de destino.** É a armadilha que já quebrou um vault de verdade — seção 3.2.

---

## 1. Para que serve neste vault

Parte do que um vault precisa guardar **é espacial**, não sequencial: como as áreas se ligam, como o funil flui, onde o processo trava. Descrever isso em lista custa três parágrafos e ainda sai ambíguo. Desenhado, custa trinta segundos.

O ponto, porém, não é "ter uma ferramenta de desenho" — é **onde o desenho fica**. Sem o Excalidraw, o diagrama nasce no Miro ou no Figma e volta para o vault como **imagem morta**: um PNG que ninguém edita sem reabrir a outra ferramenta, que não linka para nada, que não aparece na busca, e que envelhece calado — no dia em que o processo muda, o PNG continua mostrando o processo antigo com toda a autoridade de um diagrama oficial.

Um arquivo `.excalidraw.md` inverte cada um desses pontos: é Markdown (tem frontmatter, aceita tags, entra na busca), fica **dentro do vault** (versionado no git), **aceita links internos** (uma caixa do diagrama aponta para `[[Processo de Onboarding]]`, e o backlink existe dos dois lados), **embute na nota** e **é editável no lugar**.

**E não colide com o Canvas.** Os dois servem a autores diferentes: o **Canvas** (core, formato JSON Canvas) é o que o **agente de IA gera** — estruturado e previsível. O **Excalidraw** é o que **você desenha à mão** quando está pensando, e mão livre é justamente o que uma máquina não produz bem.

---

## 2. Instalar

### 2.0 Antes de tudo: dois atalhos que você vai usar o tempo todo

| Atalho | O que abre | Nome oficial |
|---|---|---|
| **Ctrl+P** | A **paleta de comandos** — onde se roda qualquer comando pelo nome | *Command palette* / *Paleta de comandos* |
| **Ctrl+,** (vírgula) | As **configurações** | *Settings* / *Configurações* |

A documentação oficial da Obsidian descreve a paleta assim: *"Press `Ctrl+P` (or `Cmd+P` on macOS) to open the Command palette"*, e observa que ela aceita **busca aproximada** — digitar `nedra` encontra *New drawing*.

### 2.1 O passo a passo

| Passo | Em inglês | Em português |
|---|---|---|
| 1. Abrir as configurações | **Ctrl+,** ou engrenagem no canto inferior esquerdo → **Settings** | **Configurações** |
| 2. Seção de plugins | menu lateral → **Community plugins** | **Plugins não oficiais** |
| 3. Modo restrito | desligar **Restricted mode** | desligar o **Modo restrito** |
| 4. Galeria | **Browse** | **Procurar** |
| 5. Buscar | digite `Excalidraw` | idem |
| 6. Instalar | **Install** | **Instalar** |
| 7. Ligar | **Enable** | **Ativar** |

**Confira antes:** o nome exibido é **Excalidraw**, o autor é **Zsolt Viczián**, e o `id` é **`obsidian-excalidraw-plugin`**. Existem forks antigos com o mesmo nome exibido (por exemplo, sob o usuário `hadynz`) que **não** são este plugin.

> 🚨 **Não ative ainda.** Faça primeiro o passo da seção 3.2. Ativar o plugin com a pasta de destino inexistente é exatamente o cenário que quebra em silêncio.

> **Ordem no kit:** Excalidraw é o **7º** plugin da comunidade a instalar. Ver `obsidian/README.md`, Etapa 2, passo 8.1.

---

## 3. Configurar

### 3.1 O que o kit já entrega pronto

O `data.json` real deste plugin tem **173 chaves de topo** — a maioria é cache, paleta de cores e estado de sessão. O kit entrega **12**, as únicas que são decisão de projeto:

| Chave | Nome do campo na interface (verbatim, em inglês) | Valor do kit | Por quê |
|---|---|---|---|
| `folder` | *Excalidraw folder (CAsE sEnsITive!)* | `{{CANVAS}}` | Onde os desenhos nascem. **Sensível a maiúsculas** |
| `templateFilePath` | *Excalidraw template file or folder (caSe SenSiTive!)* | `""` (vazio) | **Vazio de propósito** — ver 3.3 |
| `cropFolder` | *Crop file folder (CaSE senSItive!)* | `""` | Idem |
| `annotateFolder` | *Image annotation file folder (CaSe SeNSitIVe!)* | `""` | Idem |
| `embedUseExcalidrawFolder` | *Use Excalidraw folder when embedding a drawing into the active document* | `true` | Desenho criado a partir de uma nota também vai para `{{CANVAS}}` |
| `drawingFilenamePrefix` | *Filename prefix* | `"Drawing "` | Início do nome do arquivo |
| `drawingFilenameDateTime` | *Filename Date* | `YYYY-MM-DD HH.mm.ss` | O resto do nome. Note o **ponto** entre hora e minuto: `:` é caractere inválido em nome de arquivo no Windows |
| `compress` | *Compress Excalidraw JSON in Markdown* | `true` | Reduz o tamanho do arquivo |
| `autosave` | — | `true` | Salvamento automático ligado |
| `autosaveIntervalDesktop` | *Interval for autosave on Desktop* | `60000` | 60 segundos (em milissegundos) |
| `autosaveIntervalMobile` | *Interval for autosave on Mobile* | `30000` | 30 segundos |
| `taskboneEnabled` | seção *Taskbone Optical Character Recognition* | `false` | **Postura de segurança** — ver 3.3 |

### 3.2 O que você precisa ajustar à mão — e a ordem importa

**1. Crie a pasta `{{CANVAS}}` ANTES de ativar o plugin.**

> 🚨 **A armadilha que já quebrou um vault de verdade.** Num vault auditado para montar este kit, a configuração do Excalidraw apontava o template para `Excalidraw/Template.excalidraw` — **uma pasta que não existia naquele vault** (os desenhos iam para `08-Canvas`). Era resto do padrão de fábrica. Resultado: a criação de desenho quebrava, e **a mensagem de erro não dizia isso**.

No PowerShell, a partir da raiz do vault:

```powershell
Test-Path ".\08-Canvas"    # troque pelo nome real; tem que retornar True
```

Se retornar `False`:

```powershell
New-Item -ItemType Directory ".\08-Canvas"
```

**2. Troque o placeholder `{{CANVAS}}`** pelo nome real da pasta, no `data.json`.

**3. Confira maiúsculas e minúsculas.** Os três campos de pasta gritam `CaSE senSItive` no próprio rótulo, e não é decoração: `08-canvas` e `08-Canvas` são pastas diferentes para o plugin.

### 3.3 O que NÃO mexer — e o motivo

| Não mexa em | Motivo |
|---|---|
| `templateFilePath: ""` | **Campo vazio nunca aponta para o lugar errado** — o plugin usa o padrão dele. Um caminho apontando para arquivo inexistente **é pior que vazio**, porque quebra em silêncio. Se você quiser um template de desenho, **crie o arquivo primeiro** e só então preencha |
| `taskboneEnabled: false` | O Taskbone é um serviço **externo** de reconhecimento de texto em imagem (OCR). O próprio texto da configuração avisa que é *"an independent external service not provided by Excalidraw, nor the Excalidraw-Obsidian plugin project"*. Ligar significa mandar o conteúdo do seu desenho para fora da máquina |
| As outras 161 chaves | **Não copie o `data.json` completo de outro vault.** A maioria é cache e estado de sessão daquela máquina. Use as 12, ou ajuste o resto pela interface |

> ⚠️ **Nunca edite o `data.json` com o Obsidian aberto.** O plugin regrava o arquivo do que tem em memória ao fechar, e sua edição some sem erro nenhum. Fechar → editar → reabrir.

---

## 4. Primeiros usos

### Uso 1 — Criar o primeiro desenho (e provar que a configuração pegou)

1. Pressione **Ctrl+P**.
2. Digite `Excalidraw` — vão aparecer várias entradas, todas com o prefixo `Excalidraw:`.
3. Escolha **Excalidraw: New drawing**.

**Resultado esperado:** abre uma tela de desenho em branco, e **nasce um arquivo chamado `Drawing 2026-07-26 14.32.10.excalidraw.md` dentro da pasta `{{CANVAS}}`**. Confira no explorador de arquivos, à esquerda.

**Se der erro, ou se o arquivo aparecer em outra pasta:** a pasta `{{CANVAS}}` não existe, ou o nome está com outra grafia de maiúsculas, ou o `data.json` foi copiado com o Obsidian aberto.

Desenhe qualquer coisa — um retângulo, uma seta. O salvamento é automático a cada 60 segundos.

> **Não há atalho de teclado padrão** para nenhum comando do Excalidraw. Se você usar muito, vale criar um: **Configurações → Atalhos** (*Settings → Hotkeys*), buscar `Excalidraw`, clicar no `+`.

### Uso 2 — Escolher onde o desenho abre

O plugin registra **um comando por destino**. Os nomes abaixo foram lidos do arquivo de idioma inglês do próprio plugin:

| Comando na paleta (prefixo `Excalidraw:`) | Abre |
|---|---|
| **New drawing** | O padrão |
| **Create new drawing - IN A NEW TAB** | Numa aba nova |
| **Create new drawing - IN AN ADJACENT WINDOW** | Na janela ao lado (painel dividido) |
| **Create new drawing - IN THE CURRENT ACTIVE WINDOW** | Na janela atual |
| **Create new drawing - IN A POPOUT WINDOW** | Numa janela flutuante separada |

### Uso 3 — Embutir o desenho numa nota (o uso que justifica o plugin)

**Caminho A — automático, a partir da nota.** É o mais rápido e o que menos erra:

1. Abra a nota que vai explicar o desenho — por exemplo, `03-Operacoes/Processos/Processo - Onboarding.md`.
2. Ponha o cursor onde o desenho deve aparecer.
3. **Ctrl+P** → **Excalidraw: Create new drawing - IN A NEW TAB - and embed into active document**.

**Resultado esperado:** o desenho nasce na pasta `{{CANVAS}}` (por causa de `embedUseExcalidrawFolder: true`) **e** a linha de embutimento já é escrita na nota.

**Caminho B — desenho que já existe:**

- **Ctrl+P** → **Excalidraw: Embed a drawing** (escolhe qual), ou
- **Ctrl+P** → **Excalidraw: Embed the most recently edited drawing**.

**Caminho C — escrevendo à mão.** A sintaxe é a mesma de embutir imagem no Obsidian:

```markdown
![[Fluxo de Vendas.excalidraw]]
![[Fluxo de Vendas.excalidraw|400]]
![[Fluxo de Vendas.excalidraw|400x300]]
```

| Sintaxe | O que faz |
|---|---|
| `![[nome.excalidraw]]` | Embute o desenho inteiro |
| `![[nome.excalidraw\|400]]` | Define a **largura** em pixels |
| `![[nome.excalidraw\|400x300]]` | Define **largura × altura** |
| `![[nome.excalidraw#^idDoElemento]]` | Embute **um elemento específico** do desenho |
| `![[nome.excalidraw#area=Nome da área]]` | Embute **um recorte** de uma área nomeada |

Saia do modo de edição (**Ctrl+E** alterna edição/leitura) e o desenho aparece renderizado dentro da nota.

### Uso 4 — Ligar o desenho à malha do vault

É isto que separa "desenho no vault" de "imagem no vault": uma caixa do diagrama pode **linkar para uma nota**.

1. Abra o desenho.
2. Crie um elemento de texto e escreva um wikilink: `[[Processo - Onboarding]]`.
3. Volte para a nota `Processo - Onboarding` e olhe o painel de **Backlinks** (menções que apontam para ela).

**Resultado esperado:** o desenho aparece como backlink. A partir daí ele participa do grafo, da busca e dos painéis — e não é mais um anexo.

### Uso 5 — Ver o arquivo por dentro (para entender por que ele é seguro)

**Ctrl+P** → **Excalidraw: Toggle between Excalidraw and Markdown mode**.

**Resultado esperado:** o mesmo arquivo abre como texto Markdown, com frontmatter no topo e o desenho guardado abaixo. É a prova concreta do argumento da seção 1: **se o plugin morrer, o arquivo continua abrindo.** Você perde o editor, não a nota.

Volte para o modo de desenho com o mesmo comando.

---

## 5. Como isso se conecta ao vault

| Onde | O papel do Excalidraw |
|---|---|
| **Pasta de canvas** (`{{CANVAS}}`) | Destino único de todo desenho. Convive com os arquivos `.canvas` do core |
| **Processos** (`{{DOMINIO_1}}/Processos`) | O lugar mais natural: um processo com dois caminhos que se reencontram é ilegível em lista |
| **Projetos e funis** | Diagrama de etapas embutido na página que explica a etapa |
| **Canvas (core)** | Divisão de trabalho declarada: **Canvas para o agente montar o mapa; Excalidraw para você rabiscar a ideia** antes de ela ter forma |
| **Obsidian Git** | Cada desenho salvo entra no auto-commit. É o "desfazer" do desenho — com o custo descrito em 6.4 |
| **Busca e grafo** | Como é Markdown com frontmatter, o desenho é encontrável e linkável como qualquer nota |

---

## 6. Armadilhas

### 6.0 Troubleshooting por sintoma

Você não sabe a causa — sabe o que viu. Comece por aqui.

| O que você viu | Causas prováveis, da mais comum para a menos |
|---|---|
| **"Criei um desenho e não achei o arquivo"** | 1) A pasta `{{CANVAS}}` não existe → o plugin usou outro lugar. 2) O nome da pasta está com maiúsculas diferentes. 3) O `data.json` foi copiado com o Obsidian aberto e a configuração não pegou |
| **"O comando de criar desenho dá erro"** | 1) `templateFilePath` aponta para um arquivo que não existe (deixe **vazio**). 2) A pasta de destino não existe |
| **"O desenho não aparece na nota — vejo só o texto do link"** | 1) Você está em **modo de edição**: aperte **Ctrl+E**. 2) O nome do arquivo no `![[...]]` não bate exatamente. 3) Faltou o `!` na frente do `[[` |
| **"O arquivo abre como texto esquisito, cheio de código"** | Ele está em **modo Markdown**. **Ctrl+P** → *Excalidraw: Toggle between Excalidraw and Markdown mode* |
| **"Perdi as últimas alterações do desenho"** | O salvamento é a cada 60 s. Forçar: **Ctrl+P** → *Excalidraw: Save (will also update transclusions)*. Recuperar: histórico do git, ou o core *File recovery* |
| **"Todo commit do git vira um monstro"** | É o comportamento esperado de `.excalidraw.md` — ver 6.4 |
| **"Não acho o comando na paleta"** | 1) O plugin não foi **ativado** (instalar e ativar são dois passos). 2) Você está digitando em português: os comandos do plugin são **em inglês** |

### 6.1 A pasta de destino tem que existir antes

Dito três vezes neste guia porque falha **em silêncio**. Ver 3.2.

### 6.2 `templateFilePath` apontando para arquivo inexistente

Pior que vazio. Ver 3.3.

### 6.3 Copiar o `data.json` completo de outro vault

São 173 chaves, a maioria cache e estado daquela máquina. Use as 12 do kit.

### 6.4 `.excalidraw.md` no git: arquivos grandes, diffs ilegíveis

O desenho vive dentro do arquivo. Cada salvamento muda um bloco grande de texto, e o `git diff` fica impossível de ler.

**Duas saídas, ambas legítimas:** aceitar o ruído (o histórico continua servindo para voltar atrás, que é o que importa), ou marcar o padrão como binário no `.gitattributes` do vault — o git para de tentar mostrar o diff.

### 6.5 Taskbone manda conteúdo para fora da máquina

Fica desligado no kit. Se você ligar, saiba o que está ligando.

### 6.6 Não confundir Canvas com Excalidraw

Não é rivalidade, é divisão de trabalho — ver a seção 5. Se você está montando um **mapa estruturado** que o agente vai manter, é Canvas. Se está **pensando com a mão**, é Excalidraw.

---

## 7. Onde aprender mais

| Assunto | Link |
|---|---|
| Repositório e README (fonte da sintaxe de embutir) | <https://github.com/zsviczian/obsidian-excalidraw-plugin> |
| Site de documentação | <https://excalidraw-obsidian.online/> |
| Página na galeria da comunidade | <https://community.obsidian.md/plugins/obsidian-excalidraw-plugin> |
| Paleta de comandos (ajuda oficial da Obsidian) | <https://obsidian.md/help/plugins/command-palette> |
| Canvas (core) e a especificação aberta | <https://obsidian.md/help/plugins/canvas> · <https://jsoncanvas.org/spec/1.0/> |

**Dentro do kit:** [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md) seção 3.5 (Canvas × Excalidraw, e por que virou essencial) · `obsidian/README.md` Etapa 2, passo 8.1 (a armadilha da pasta, no procedimento de instalação).

> ❓ **Não verificado neste guia:** os nomes dos comandos foram lidos do arquivo de idioma **inglês** do plugin (`src/lang/locale/en.ts`), não de uma instalação em execução. Se o Obsidian estiver em português, os comandos do plugin **continuam em inglês** (o plugin não é traduzido), mas a grafia exata pode variar entre versões. Use a busca aproximada da paleta: digite `drawing` e veja o que aparece.
