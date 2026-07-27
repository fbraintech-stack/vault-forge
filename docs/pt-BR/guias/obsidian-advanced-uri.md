# Advanced URI — guia de instalação, configuração e primeiro uso

> **ID do plugin:** `obsidian-advanced-uri` · autor **Vinzent03**
> **Veredito do kit:** 🔵 **RECOMENDADO** — e, na ordem de adoção, está no último degrau: *"só sob demanda comprovada"*. Ver [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 9.
> 📌 **Este é o guia mais curto dos quatro, de propósito.** Se você não tem uma automação externa esperando por ele, **não instale ainda** — leia a seção 1.3 e volte quando a dor aparecer.

---

## 1. Para que serve neste vault

### 1.1 O que é um "URI", sem jargão

Você já usa URIs o dia todo sem chamá-los assim. `https://…` abre uma página no navegador; `mailto:…` abre o programa de e-mail com o destinatário preenchido.

O Obsidian tem o seu: **`obsidian://`**. Um endereço que começa assim não abre página nenhuma — ele **fala com o Obsidian**.

O plugin Advanced URI acrescenta um endereço muito mais capaz, o `obsidian://adv-uri?...`, e o que vem depois do `?` são instruções. Em uma frase: **é um link que, em vez de abrir um site, manda o Obsidian fazer alguma coisa.**

### 1.2 O que dá para mandar ele fazer

Segundo a documentação oficial, um `adv-uri` pode:

- **Navegar** — abrir um arquivo, um cabeçalho, um bloco, uma linha específica, um workspace ou uma tela de configuração;
- **Escrever** — criar, sobrescrever, acrescentar ao fim (`append`) ou ao começo (`prepend`) de um arquivo, com texto do próprio link ou **da área de transferência**;
- **Executar um comando do Obsidian** — qualquer um da paleta de comandos;
- **Buscar e substituir** dentro de um arquivo, inclusive com expressão regular;
- Operar em **canvas** e em **frontmatter**.

E, decisivo para o uso prático: ele sabe mirar **a nota do dia** sem que você saiba a data — basta `daily=true`.

### 1.3 Quando isso vale a pena aqui — e quando não

Este vault já tem porta de entrada humana (**QuickAdd**) e porta de entrada de agente (**Local REST API + MCP**). O Advanced URI cobre um terceiro caso, e só ele:

> **Quando algo FORA do Obsidian precisa escrever no vault ou abrir uma nota específica — sem passar por um agente de IA e sem você abrir o Obsidian antes.**

| Situação | Ferramenta certa |
|---|---|
| Você quer capturar uma ideia **estando dentro do Obsidian** | **QuickAdd** |
| Um agente de IA precisa ler e escrever no vault | **Local REST API + MCP** |
| Um atalho do Windows, um botão do celular, um fluxo do n8n ou um script precisa jogar uma linha no diário | ✅ **Advanced URI** |
| Você quer linkar, de um sistema externo (CRM, planilha, tarefa), **direto para a nota** daquele cliente | ✅ **Advanced URI** |
| Você quer um atalho de teclado global que abre a nota de hoje já no lugar certo | ✅ **Advanced URI** |

**Se nenhuma linha verde descreve o seu dia, o plugin é dependência gratuita.** Essa é a razão de ele ser 🔵 recomendado e não ✅ essencial: ele não acrescenta capacidade nova ao vault — acrescenta **uma ponte** para fora dele. Sem nada do outro lado da ponte, é peso.

---

## 2. Instalar

Menus em **português** e, entre parênteses, em **inglês**.

1. **Configurações** *(Settings)* → **Plugins não oficiais** *(Community plugins)*.
2. Se estiver no **Modo restrito** *(Restricted mode)*, clique em **Ligar** *(Turn on and reload)*.
3. Em **Plugins da comunidade** *(Community plugins)* → **Procurar** *(Browse)*.
4. Busque por `Advanced URI`. Confirme o autor: **Vinzent03** — o mesmo do Obsidian Git.
5. **Instalar** *(Install)* → **Ativar** *(Enable)*.

Não há pré-requisito. O plugin é independente dos demais e pode ser instalado a qualquer momento (é o que diz a Etapa 2 de `obsidian/README.md`, posição 8).

---

## 3. Configurar

### 3.1 O que vem pronto no kit: nada

`obsidian/plugins/obsidian-advanced-uri/data.json` é `{}` — pelo mesmo motivo dos outros esqueletos vazios: o levantamento que originou o kit não cobriu este plugin, e um `{}` faz o plugin usar os próprios padrões, que é o comportamento seguro.

**Boa notícia: os padrões servem.** Diferente do Linter e do Local REST API, aqui não há nada que precise ser ajustado antes do primeiro uso.

### 3.2 As configurações que existem

**Configurações** → **Plugins não oficiais** → engrenagem do **Advanced URI**. Nomes em inglês.

| Configuração | O que faz | Recomendação do kit |
|---|---|---|
| **Open file on write** | Depois de escrever, abre o arquivo | 🟡 Gosto pessoal. Desligado é mais discreto para automação de fundo |
| **Open file on write in a new pane** | O mesmo, em painel novo | 🟡 Gosto pessoal |
| **Open daily note in a new pane** | Idem, para a nota do dia | 🟡 Gosto pessoal |
| **Open file without write in new pane** | Links de navegação abrem em painel novo | 🟡 Gosto pessoal |
| **Include vault name/ID parameter** | Os links copiados pelos comandos já vêm com a identificação do cofre | ✅ Deixe **ligado**. Sem isso, um link vira ambíguo se você tiver mais de um vault |
| **Vault identifying parameter** | Escolhe se a identificação é pelo **nome** ou pelo **ID** do cofre | 🟡 Nome é legível; ID sobrevive à renomeação do cofre |
| **Add filepath parameter** | Acrescenta o caminho do arquivo aos links, mesmo quando eles usam outra forma de identificação | 🟡 Sob demanda |
| **Use UID instead of file paths** | Passa a identificar as notas por um **identificador gravado no frontmatter**, em vez do caminho | 🔴 **Não ligue neste vault.** Ver o alerta abaixo |
| **UID field in frontmatter** | O nome do campo usado pela opção acima | — |
| **Link formats** | Formatos de link personalizados | 🟡 Avançado, sob demanda |

> 🚨 **Por que `Use UID instead of file paths` fica desligado aqui.**
>
> A ideia é boa: um identificador fixo faz o link sobreviver quando a nota é renomeada ou movida. O problema é o preço no contexto deste kit:
>
> 1. **Ele acrescenta um campo novo no frontmatter de toda nota** que ganhar um link. Esse campo **não está no `templates/types.yaml`** — ou seja, nasce fora do schema, e o `vault-lint` não o reconhece.
> 2. **O tipo de uma propriedade no Obsidian é global por nome.** Um campo criado por fora do schema, em centenas de notas, é exatamente a divergência que o Linter e o `types.yaml` existem para impedir.
> 3. E ele cria uma **segunda identidade** para cada nota, além do caminho — que é a identidade que o resto do kit usa (o hook, os `.base`, o `index.md`).
>
> **Se você realmente precisar de UID**, a decisão é de schema, não de plugin: acrescente o campo ao `types.yaml` **primeiro**, com a skill de schema, e só então ligue a opção. Ligar antes é criar uma segunda fonte de verdade sem querer.

---

## 4. Primeiros usos

### 4.1 Copiar um link para a nota aberta

Com uma nota aberta: `Ctrl+P` → **`Advanced URI: Copy URI for current file`**

**Resultado esperado:** um endereço vai para a área de transferência, mais ou menos assim:

```
obsidian://adv-uri?vault=meu-vault&filepath=05-Conhecimento%2FCurva%20de%20aprendizado.md
```

Cole esse endereço num e-mail, num card de tarefa, numa planilha, num atalho da área de trabalho. **Clicar nele abre o Obsidian direto naquela nota.**

Este é o uso mais simples e provavelmente o mais valioso: **linkar de fora para dentro do vault.**

Outros comandos de cópia disponíveis: `Copy URI for file with options`, `Copy URI for daily note`, `Copy URI for command`, `Copy URI for current block`, `Copy URI for workspace`, `Copy URI for search and replace`, `Copy URI for selected canvas nodes`, `Copy URI for current canvas viewport` e as variantes "formatted".

### 4.2 O exemplo real do kit: jogar uma linha no Inbox do dia, de fora do Obsidian

Este é o caso que justifica o plugin dentro deste vault.

O template `Daily.md` deste kit tem uma seção obrigatória de captura rápida — o **Inbox** do dia. A ideia é ter um atalho, fora do Obsidian, que despeje uma linha exatamente ali, sem você abrir o app, procurar a nota de hoje e rolar até a seção.

O endereço, no formato da documentação oficial:

```
obsidian://adv-uri?vault=meu-vault&daily=true&heading=Inbox&data=-%20ligar%20para%20a%20Ana&mode=append
```

Peça por peça:

| Pedaço | O que significa |
|---|---|
| `vault=meu-vault` | Em qual cofre |
| `daily=true` | **A nota de hoje** — sem precisar saber a data |
| `heading=Inbox` | Debaixo deste cabeçalho |
| `data=-%20ligar%20para%20a%20Ana` | O texto. `%20` é como se escreve "espaço" num endereço |
| `mode=append` | **Acrescenta ao fim** da seção. Não apaga nada |

**Resultado esperado:** a linha `- ligar para a Ana` entra ao final da seção de Inbox da nota de hoje. Se a nota do dia ainda não existir, ela é criada.

**Variante que vale mais no dia a dia — usar a área de transferência:**

```
obsidian://adv-uri?vault=meu-vault&daily=true&clipboard=true&heading=Inbox&mode=append
```

Aqui o texto não vai escrito no link: o plugin pega **o que estiver copiado**. Amarre isso a um atalho de teclado global do Windows e você tem *"copiei → apertei a tecla → está no diário de hoje"*, sem trocar de janela.

> ⚠️ **Cuidado com o nome do cabeçalho.** O `heading=` precisa bater com o cabeçalho real da nota, e todo caractere fora do alfabeto básico — acento, emoji, espaço — tem que ir **codificado** no endereço. Se a sua seção se chama `📥 Inbox rápido`, o endereço fica ilegível. Duas saídas: usar um cabeçalho sem acento e sem emoji para essa seção, ou gerar o link pelo comando `Copy URI for file with options`, que codifica sozinho. **A segunda é melhor: não codifique na mão.**

### 4.3 Disparar um comando do Obsidian de fora

```
obsidian://adv-uri?vault=meu-vault&commandid=workspace%3Aclose
```

Dois nomes possíveis para o parâmetro, e a documentação é clara sobre qual usar:

- **`commandname`** — *"the one you see when searching in Obsidian's command palette"*;
- **`commandid`** — *"invisible to the user, but can be read from the plugin's source code"*.

> 📌 A recomendação oficial: *"Using the command's ID is strongly recommended, because it's not likely to change."* O nome visível muda quando o plugin é traduzido ou renomeado; o ID, não.
>
> **Não descubra o ID no olho.** Use `Ctrl+P` → **`Advanced URI: Copy URI for command`**, escolha o comando, e o plugin monta o endereço com o ID certo.

### 4.4 Criar um atalho no Windows

1. Botão direito na área de trabalho → **Novo** → **Atalho**.
2. No campo de local, cole o `obsidian://adv-uri?...`.
3. Dê um nome ao atalho.
4. Botão direito no atalho → **Propriedades** → campo **Tecla de atalho** → pressione a combinação desejada.

**Resultado esperado:** a combinação de teclas funciona de qualquer lugar do Windows, mesmo com o Obsidian minimizado.

### 4.5 Os modos de escrita — a tabela que evita acidente

| `mode=` | O que faz |
|---|---|
| *(nenhum)* — `write` | *"Only writes `data` to the file if the file is not already present"* — não toca em arquivo existente |
| `append` | Acrescenta ao fim |
| `prepend` | Acrescenta ao começo |
| `new` | *"Definitely creates a new file. If `filepath` already exists, an incrementing number is appended"* |
| **`overwrite`** | 🚨 *"Writes `data` to `filepath` even if the file already exists"* — **apaga o conteúdo anterior** |

> 🚨 **`mode=overwrite` destrói o conteúdo da nota sem perguntar.** Num vault escrito por um agente, esse é o único modo capaz de apagar trabalho em silêncio. Use `append` sempre que a intenção for "acrescentar" — que é quase sempre.
>
> Consolo: com o Obsidian Git rodando, existe desfazer. Sem ele, não existe.

---

## 5. Como isso se conecta ao vault

| Peça do kit | Relação |
|---|---|
| **Diário (`07-Diario`)** | `daily=true` é o alvo natural de toda captura externa. É o que faz a ponte valer a pena |
| **Template `Daily.md`** | O `heading=` mira a seção de Inbox do dia. Se você renomear a seção no template, **todos os links quebram em silêncio** |
| **QuickAdd** | Resolve o mesmo problema **de dentro** do Obsidian. São complementares: QuickAdd para quem já está no app, Advanced URI para quem está fora |
| **Git (histórico)** | É o desfazer de um `mode=overwrite` disparado por engano |
| **VETO-3 (zona imutável)** | ⚠️ **O Advanced URI não conhece a zona imutável.** Um link com `filepath` apontando para dentro dela sobrescreve a fonte, e o bloqueio só acontece depois, no commit. **Não crie links que escrevam na zona imutável** |
| **`templates/types.yaml`** | A razão de `Use UID instead of file paths` ficar desligado. Ver 3.2 |
| **Automação externa (n8n, atalhos, celular)** | É o outro lado da ponte. Sem isso, o plugin não tem função aqui |

### 🔒 Uma nota de segurança que precisa estar aqui

Este kit tem uma regra dura: **DataviewJS fica desligado, sempre** ([`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 7). E o critério declarado não é *"executa código ou não"* — é **"quem decidiu executar"**.

O Advanced URI merece ser medido pela mesma régua, com honestidade:

- **A favor:** quem dispara é sempre **um clique humano** num link, ou um atalho que a própria pessoa configurou. Não há execução implícita ao abrir uma nota.
- **Contra:** um `obsidian://adv-uri` pode **sobrescrever um arquivo** ou **executar um comando do Obsidian**. E um link, visualmente, não revela o que faz — `[[clique aqui]]` parece inofensivo em qualquer lugar.

**A regra prática que sai disso:** trate um `obsidian://adv-uri` de origem desconhecida como trataria um executável baixado da internet. **Não clique em `adv-uri` que você não escreveu**, especialmente vindo de e-mail, mensagem ou de uma nota importada de fora. Antes de clicar, leia o endereço e procure por `mode=overwrite` e por `commandid=`.

Isso não desqualifica o plugin — qualifica o uso. A ponte é útil e é sua; só não deixe qualquer um atravessar.

---

## 6. Armadilhas

| Armadilha | Sintoma | O que fazer |
|---|---|---|
| **`mode=overwrite` por engano** | Nota esvaziada, sem aviso | Usar `append`. E manter o Obsidian Git ligado |
| **Codificar o endereço na mão** | O link "não faz nada", ou escreve no lugar errado | Gerar pelos comandos `Copy URI for…` |
| **Cabeçalho com acento ou emoji no `heading=`** | O texto vai parar no fim do arquivo, fora da seção | Cabeçalho simples, ou link gerado pelo comando |
| **Renomear a seção do template `Daily.md`** | Todos os atalhos param de acertar o alvo, sem erro visível | Tratar o nome da seção como contrato. Se mudar, refazer os links |
| **`Use UID instead of file paths` ligado** | Campo fora do schema em dezenas de notas; `vault-lint` reclamando | Deixar desligado. Ver 3.2 |
| **Mais de um cofre aberto** | O link abre no cofre errado | Manter **Include vault name/ID parameter** ligado |
| **Link que escreve na zona imutável** | Commits bloqueados pelo hook (VETO-3) depois | Não apontar `filepath` para a pasta de fontes |
| **Clicar em `adv-uri` de origem desconhecida** | Arquivo sobrescrito ou comando executado sem você entender | Ler o endereço antes. Ver 5 |
| **Instalar sem ter automação do outro lado** | Dependência gratuita | Adiar até a dor aparecer. Ver 1.3 |
| **Editar o `data.json` com o Obsidian aberto** | A configuração "não pega", sem erro nenhum | Fechar → editar → reabrir. Ou `Ctrl+P` → **Recarregar o app sem salvar** *(Reload app without saving)* |

---

## 7. Onde aprender mais

| Assunto | Link |
|---|---|
| Documentação oficial (índice) | <https://publish.obsidian.md/advanced-uri-doc> |
| Navegação — abrir arquivo, cabeçalho, bloco, linha, workspace | <https://publish.obsidian.md/advanced-uri-doc/Actions/Navigation> |
| Escrita — `data`, `clipboard`, `mode`, `separator` | <https://publish.obsidian.md/advanced-uri-doc/Actions/Writing> |
| Executar comandos — `commandid` e `commandname` | <https://publish.obsidian.md/advanced-uri-doc/Actions/Commands> |
| Busca e substituição | <https://publish.obsidian.md/advanced-uri-doc/Actions/Search> |
| Canvas | <https://publish.obsidian.md/advanced-uri-doc/Actions/Canvas> |
| Repositório do plugin | <https://github.com/Vinzent03/obsidian-advanced-uri> |

**Documentos deste kit:**

- [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md) — veredito (seção 2) e ordem de adoção (seção 9)
- [`../07-vetos-e-gates.md`](../07-vetos-e-gates.md) — VETO-3
- [`obsidian-git.md`](obsidian-git.md) — o desfazer de um `overwrite` acidental
- [`obsidian-local-rest-api.md`](obsidian-local-rest-api.md) — a outra ponte para fora, com outro público

---

## ❓ O que não foi verificado neste guia

1. **Nada aqui foi executado.** Todos os endereços vêm da documentação oficial (`publish.obsidian.md/advanced-uri-doc`) e os nomes de comando e de configuração foram lidos do código-fonte do plugin (`src/main.ts`, `src/settings.ts`, branch principal, em 26/07/2026). **Não instalei o plugin nem cliquei em nenhum link.**
2. **Se `daily=true` respeita a pasta e o formato configurados no core Daily notes** deste kit (`07-Diario`, `YYYY-MM-DD`) ou usa outra lógica. É a hipótese razoável, e é o que o exemplo da seção 4.2 pressupõe — **confirme antes de montar automação em cima**.
3. **Se `daily=true` dispara o folder template do Templater** ao criar a nota do dia que ainda não existe. Se **não** disparar, a nota nasce sem o frontmatter do schema — o que seria um problema sério para o `vault-lint`. **Este é o teste mais importante a fazer antes de adotar o fluxo da 4.2.**
4. **Como o plugin se comporta quando o `heading=` não existe na nota.** A documentação não deixa claro se ele cria a seção, escreve no fim do arquivo ou falha.
5. **O separador padrão em `append`/`prepend`** é uma quebra de linha (isso está na documentação), mas **não testei** como isso interage com uma lista já existente na seção.
6. **Os atalhos de teclado globais do Windows** amarrados a atalhos da área de trabalho: o procedimento da seção 4.4 é comportamento padrão do Windows, **não testado com URIs `obsidian://`**.
7. **Se a documentação oficial cobre `openmode`** (`silent`, `tab`, `split`, `window`) — o parâmetro aparece citado no README do repositório, mas **não abri a página que o detalha**.
