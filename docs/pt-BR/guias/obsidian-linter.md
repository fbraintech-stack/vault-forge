# Linter — guia de instalação, configuração e primeiro uso

> **ID do plugin:** `obsidian-linter` · autor **platers**
> **Veredito do kit:** ✅ **ESSENCIAL** no stack completo. Ver [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 6.
> ⚠️ **É o único plugin do stack que edita seus arquivos em massa.** Leia a seção 5 antes de clicar em qualquer coisa.

---

## 1. Para que serve neste vault

O Linter normaliza o Markdown e — o que importa aqui — **o frontmatter** (o bloco de campos entre `---` no topo de cada nota).

A dor que ele resolve é específica de um vault mantido por IA. Uma pessoa escrevendo trinta notas por mês produz frontmatter razoavelmente uniforme, porque copia da nota anterior. **Um agente escrevendo trezentas notas produz trinta variações do mesmo schema**: a ordem dos campos muda entre sessões, às vezes `tags` sai como lista de um item e às vezes como texto, às vezes a data vem entre aspas e às vezes não.

Cada variação é, isoladamente, YAML válido. É exatamente por isso que o problema passa despercebido — até estragar três coisas:

| Onde estraga | Como |
|---|---|
| **O histórico do git** | Se a ordem dos campos varia, reescrever uma nota vira um diff gigante onde "tudo mudou e nada mudou". Você perde a capacidade de olhar uma versão salva e ver **o que o agente realmente fez** — que é a rede de segurança inteira deste kit. |
| **Os painéis `.base`** | Uma propriedade que às vezes é texto e às vezes é lista filtra diferente. O painel fica *quase* certo — pior que errado, porque não desperta suspeita. |
| **O próprio agente** | Ele lê o vault para se orientar. Frontmatter divergente ensina o formato errado, e a divergência se propaga. |

O Linter impõe **um formato canônico determinístico**. Depois dele, um campo aparece sempre no mesmo lugar, com o mesmo formato, em todos os arquivos.

> 📌 **Ele não valida o schema.** Quem verifica se os campos obrigatórios existem e se o `status` está no vocabulário permitido é o `vault-lint` / `vault-doctor` do kit, com base em `templates/types.yaml`. O Linter só **arruma a forma**. São ferramentas complementares, e confundir as duas leva a configurar o Linter para fazer algo que ele não faz.

---

## 2. Instalar

Menus em **português** e, entre parênteses, em **inglês**.

1. **Configurações** *(Settings)* → **Plugins não oficiais** *(Community plugins)*.
2. Se estiver no **Modo restrito** *(Restricted mode)*, clique em **Ligar** *(Turn on and reload)*.
3. Em **Plugins da comunidade** *(Community plugins)* → **Procurar** *(Browse)*.
4. Busque por `Linter`. Confirme o autor: **platers**.
5. **Instalar** *(Install)* → **Ativar** *(Enable)*.

> 📌 **Posição na ordem do kit:** o Linter é o **segundo** a instalar (`obsidian/README.md`, Etapa 2), logo depois do Templater — **mas nenhuma regra deve ser ativada ainda.** Instalar cedo e configurar tarde é intencional: ele só tem trabalho depois que o agente começa a escrever em volume.

---

## 3. Configurar

### 3.1 O que vem pronto no kit: nada — e isso é deliberado

O arquivo `obsidian/plugins/obsidian-linter/data.json` do kit é literalmente `{}`.

O motivo está registrado em `obsidian/README.md`: o levantamento que originou o kit cobriu um vault que **não tinha o Linter instalado**. Preencher o arquivo com chaves inventadas seria pior que deixá-lo vazio — o plugin carregaria uma configuração parcialmente inválida em vez dos próprios padrões. Um `{}` é seguro: o plugin regenera os defaults na primeira execução.

**Consequência prática: toda a configuração abaixo é feita pela interface, por você, uma vez.**

Onde: **Configurações** → **Plugins não oficiais** → engrenagem ao lado de **Linter**. Os nomes das abas e das regras são em inglês.

### 3.2 Primeiro, as duas configurações que evitam desastre

Antes de ligar regra nenhuma, ajuste estas duas — elas definem **onde o Linter não pode encostar**.

#### `Folders to Ignore` — a zona imutável entra aqui, obrigatoriamente

A pasta de fontes brutas do vault (`06-Fontes-Raw`, ou o nome que você deu a ela) é **imutável**: o hook `pre-commit` do kit bloqueia qualquer modificação de arquivo existente lá dentro (**VETO-3**, ver [`../07-vetos-e-gates.md`](../07-vetos-e-gates.md)).

Se o Linter rodar sobre essa pasta, ele vai reformatar as fontes, e a partir daí **nenhum commit passa** — nem os inofensivos. O vault trava, e o motivo é não-óbvio.

> 🚨 **Acrescente a zona imutável em `Folders to Ignore` ANTES da primeira execução.** Um caminho por linha, a partir da raiz do vault. A documentação avisa que *"nested folders are ignored as well"* — subpastas também ficam de fora, então basta a pasta-mãe.

#### `Files to Ignore` — arquivos que não são texto para humano

Aceita **expressão regular**. O exemplo da própria documentação é justamente o que este kit precisa, porque o stack completo inclui o Excalidraw:

```
.*\.excalidraw\.md$
```

Um `.excalidraw.md` é Markdown por fora, mas o conteúdo é o desenho serializado. Deixar o Linter reformatá-lo é pedir para quebrar o desenho.

#### Deixe os gatilhos automáticos desligados no começo

- **`Lint on save`** — roda ao salvar (`Ctrl+S`).
- **`Lint on File Change`** — roda ao fechar ou trocar de arquivo.

Ambas ficam **desligadas** até você ter certeza de que o conjunto de regras faz só o que você quer. Ligar automação sobre uma configuração não validada é como colocar um robô para reescrever suas notas enquanto você digita.

### 3.3 Depois, as regras de YAML — as únicas que interessam de início

São **14 regras de YAML**. Nem todas servem aqui. A tabela abaixo é a leitura do kit, com o schema real do vault (`templates/types.yaml`) na mão.

Lembre do schema: campos comuns a **todos** os tipos são `type`, `status`, `tags`, `created`, `updated`; datas sempre em `YYYY-MM-DD`; sem campos aninhados.

| Regra (alias) | Veredito do kit | Por quê |
|---|---|---|
| **YAML key sort** (`yaml-key-sort`) | ✅ **Ligue — é a regra principal** | É ela que acaba com o diff de ruído. Configure `YAML key priority sort order` com a ordem do schema, uma chave por linha: `type`, `status`, `tags`, `created`, `updated`. Deixe `Priority keys at start of YAML` **ligado** e `YAML sort order for other keys` em **`None`** — assim os campos específicos de cada tipo (`owner`, `prioridade`, `participantes`…) mantêm a ordem em que o template os escreveu, em vez de virarem lista alfabética. |
| **Format YAML array** (`format-yaml-array`) | ✅ **Ligue, com atenção** | Padroniza listas. O default de `Default YAML array section style` é **`single-line`** (`key: [valor]`), que é o formato que os templates do kit já usam (`tags: [conceito]`, `aliases: []`). **Confira** as opções separadas de aliases e de tags e alinhe as três com o que os templates gravam. O objetivo é uma forma só no vault inteiro — qual delas importa menos que a consistência. |
| **Dedupe YAML array values** (`dedupe-yaml-array-values`) | ✅ Ligue | Remove valores repetidos numa lista. Barato e sem efeito colateral conhecido. |
| **Format tags in YAML** (`format-tags-in-yaml`) | ✅ Ligue | Remove o `#` de dentro das tags no frontmatter — lá, `#` torna a tag inválida. |
| **Add blank line after YAML** (`add-blank-line-after-yaml`) | 🟡 Opcional | Cosmético. Inofensivo. |
| **Escape YAML special characters** (`escape-yaml-special-characters`) | 🟡 **Ligue só depois de testar** | Escapa dois-pontos seguidos de espaço, aspas simples e duplas. Boa ideia no princípio, **mas** o vault tem a regra de wikilink entre aspas (`campo: "[[Nota]]"`) — e eu **não confirmei** como esta regra trata esse caso. Teste numa pasta pequena antes. |
| **Sort YAML array values** (`sort-yaml-array-values`) | 🟡 Opcional | Ordena listas alfabeticamente. Estabiliza diffs de `tags`, mas destrói qualquer lista onde a **ordem tem significado**. |
| **YAML timestamp** (`yaml-timestamp`) | 🔴 **Não ligue sem reconfigurar tudo** | Ver o alerta abaixo. |
| **YAML title** (`yaml-title`) | 🔴 Deixe desligado | Insere um campo `title` em toda nota. No schema deste vault, `title` só existe em páginas de sistema (`index`, `log`, `AGENTS`). Ligar isso cria um campo fora do schema em centenas de notas. |
| **YAML title alias** (`yaml-title-alias`) | 🔴 Deixe desligado | Mesmo motivo, e ainda mexe em `aliases`, que o kit usa para verificação de referências cruzadas. |
| **Insert YAML attributes** (`insert-yaml-attributes`) | 🔴 Deixe desligado | Quem decide quais campos existem em cada tipo é o Templater, a partir do `types.yaml`. Duas fontes de verdade sobre schema é pior que uma imperfeita. |
| **Remove YAML keys** (`remove-yaml-keys`) | 🔴 **Deixe desligado** | Apaga campos em massa. Uma configuração errada aqui destrói dado, e o Linter não pergunta. |
| **Force YAML escape** (`force-yaml-escape`) | 🔴 Deixe desligado | Escape forçado por chave. Só sob dor comprovada. |
| **Move tags to YAML** (`move-tags-to-yaml`) | 🔴 Deixe desligado por ora | Move tags do corpo do texto para o frontmatter. Muda **onde a informação mora** — é decisão de convenção, não de formatação. Se o vault quiser isso, decida primeiro em [`../04-convencoes.md`](../04-convencoes.md). |

> 🚨 **O alerta do `YAML timestamp`, que é a colisão mais provável deste guia.**
>
> Esta regra grava a data de criação e a de modificação no frontmatter. Nos **padrões de fábrica** ela usa:
> - chave de criação **`date created`** e chave de modificação **`date modified`** — e o schema deste vault usa **`created`** e **`updated`**;
> - formato **`dddd, MMMM Do YYYY, h:mm:ss a`** — e o vault usa **`YYYY-MM-DD`**, sempre;
> - **`file system`** como fonte da verdade — ou seja, a data do arquivo no disco.
>
> Ligada como vem, ela **acrescenta dois campos novos fora do schema em toda nota que tocar**, com data num formato que o `.base` de navegação temporal não sabe ler. E como o tipo de uma propriedade no Obsidian é **global por nome**, o estrago não fica confinado a uma nota.
>
> Pior: com a fonte da verdade no sistema de arquivos, um vault clonado noutra máquina tem `created` reescrito para **a data do clone**, porque é essa a data do arquivo no disco novo.
>
> **Se ainda assim quiser usá-la:** troque `Date created key` para `created`, `Date modified key` para `updated`, e `Format` para `YYYY-MM-DD`. E teste numa pasta com poucas notas, conferindo o diff no git antes de soltar no vault. **A opção mais segura é deixá-la desligada** — quem carimba `created` e `updated` neste kit é o template, na criação da nota.

### 3.4 As outras cinco categorias — depois, uma de cada vez

Além de YAML, o plugin tem regras de **Heading**, **Footnote**, **Content**, **Spacing**, **Paste** e **Custom**. Nenhuma delas resolve o problema que motivou a adoção do Linter neste kit.

A própria documentação avisa que *"enabling certain rules together could cause undesired results"* — o exemplo oficial é combinar *Paragraph blank lines* com *Two Spaces Between Lines with Content*.

**Regra do kit:** uma categoria por vez, com o vault commitado, conferindo o diff no git antes de seguir.

### 3.5 Como desligar o Linter em notas específicas

Duas saídas de emergência, ambas oficiais:

**Uma nota inteira** — no frontmatter:

```yaml
---
disabled rules: [all]
---
```

Ou só algumas regras, pelo alias:

```yaml
---
disabled rules: [yaml-timestamp, format-yaml-array]
---
```

**Um trecho da nota** — envolva com comentários:

```markdown
%%linter-disable%%
conteúdo que o Linter não pode tocar
%%linter-enable%%
```

(A variante HTML `<!-- linter-disable -->` … `<!-- linter-enable -->` também funciona.)

> ⚠️ A documentação ressalva que *"ranged ignores only prevent the values in the ranged ignore from being linted"* — o espaçamento e a formatação **em volta** do trecho continuam sujeitos às regras.

---

## 4. Primeiros usos

### 4.1 O protocolo obrigatório da primeira execução

Este é o único procedimento deste guia que **não é sugestão**. Ele existe porque o Linter reescreve arquivos em massa e não pergunta antes.

**Passo 0 — o vault tem que estar limpo no git.**

```powershell
cd C:\caminho\do\seu\vault
git status --porcelain
```

**Tem que devolver linha nenhuma.** Se devolver algo, salve uma versão primeiro: `Ctrl+P` → `Git: Commit all changes`.

> **Por que isso é o passo zero.** Se o vault estiver limpo, tudo o que aparecer no git depois da execução **foi o Linter**. Você consegue ler o estrago inteiro e desfazê-lo com um comando. Se houver mudanças suas misturadas, não dá para separar o que foi você do que foi o plugin — e o desfazer deixa de ser uma opção.

**Passo 1 — pause o salvamento automático.** `Ctrl+P` → `Git: Pause/Resume automatic routines`. Sem isso, o auto-commit de 15 minutos pode gravar uma versão no meio da operação. **Lembre de retomar depois.**

**Passo 2 — só regras de YAML ligadas**, conforme a seção 3.3. E a zona imutável já em `Folders to Ignore`.

**Passo 3 — rode sobre UMA pasta**, nunca sobre o vault. Clique com o botão direito numa pasta pequena no explorador de arquivos → a opção de lint da pasta (inclui as subpastas). Ou, com uma nota dessa pasta aberta: `Ctrl+P` → **`Lint all files in the current folder`**.

**Resultado esperado:** um resumo de quantos arquivos foram alterados.

**Passo 4 — leia o diff antes de aceitar.** `Ctrl+P` → `Git: Open source control view`, e abra alguns arquivos alterados. Você está procurando: campo que sumiu, data que mudou de formato, lista que virou texto, acento que se perdeu.

- **Gostou?** Salve: `Ctrl+P` → `Git: Commit all changes`.
- **Não gostou?** Descarte tudo e reconfigure. No PowerShell, na raiz do vault:

  ```powershell
  git restore .
  ```

  Isso devolve os arquivos ao estado da última versão salva. **É por isso que o passo 0 existia.**

**Passo 5 — só então o vault inteiro.** `Ctrl+P` → **`Lint all files in the vault`**. Mesmo ritual: conferir o diff, aceitar ou descartar.

**Passo 6 — retome o automático.** `Ctrl+P` → `Git: Pause/Resume automatic routines`.

### 4.2 Arrumar uma nota só

`Ctrl+P` → **`Lint the current file`** (atalho padrão: `Ctrl+Alt+L`).

**Resultado esperado:** o frontmatter da nota aberta sai na ordem canônica, com as listas no formato padronizado.

É o uso do dia a dia depois que a configuração estabilizou.

### 4.3 Arrumar uma pasta inteira

Botão direito na pasta, no explorador de arquivos → opção de lint da pasta. Vale para as subpastas também.

**Quando usar:** depois de uma sessão em que o agente criou muitas páginas na mesma área.

### 4.4 Conferir que a exclusão da zona imutável funciona

Rode `Lint all files in the vault` e confira o painel de controle de versão.

**Resultado esperado:** **nenhum** arquivo da pasta de fontes brutas aparece na lista de alterados.

Se aparecer, `Folders to Ignore` está errado — corrija, `git restore .`, e rode de novo. Melhor descobrir agora do que quando o hook começar a bloquear commits.

### 4.5 Ligar o automático, quando (e se) fizer sentido

Só depois de o vault inteiro ter passado pelo Linter sem susto: ligue **`Lint on save`**.

**Resultado esperado:** ao salvar com `Ctrl+S`, o frontmatter se arruma sozinho.

Note que isso interage com o auto-commit: uma nota arrumada é uma nota alterada, e vai entrar na próxima versão salva. É o comportamento desejado — só não deve ser surpresa.

---

## 5. Como isso se conecta ao vault

| Peça do kit | Relação |
|---|---|
| **Git (histórico)** | É a rede de segurança do Linter. Toda a seção 4.1 depende de poder desfazer. Sem git, rodar o Linter num vault grande é uma aposta sem volta. |
| **Zona imutável / VETO-3** | O Linter é o candidato número 1 a violar o VETO-3 sem querer, porque edita em massa e não distingue pasta curada de pasta de fonte. `Folders to Ignore` é o que impede isso. |
| **`templates/types.yaml`** | É a fonte da ordem dos campos que vai em `YAML key priority sort order`. Se o schema mudar, esta configuração muda junto. |
| **Templater** | Quem **cria** o frontmatter certo é o Templater, na criação da nota. O Linter só **conserta** o que divergiu depois. Se você está usando o Linter para inserir campos, o problema está no template. |
| **Painéis `.base`** | Consistência de formato é o que faz um filtro de Base funcionar sempre igual. Este é o ganho final do Linter. |
| **`vault-doctor` / `vault-lint`** | Verificam **conteúdo** (campo obrigatório presente? `status` no vocabulário?). O Linter cuida da **forma**. Não se substituem. |
| **Excalidraw** | Precisa ficar de fora via `Files to Ignore` — o conteúdo é o desenho serializado. |

---

## 6. Armadilhas

| Armadilha | Sintoma | O que fazer |
|---|---|---|
| **Rodar no vault todo de primeira** | Uma versão com dois mil arquivos alterados que ninguém consegue revisar | Uma pasta por vez. Ver 4.1 |
| **Rodar com o vault sujo no git** | Impossível separar o que foi seu do que foi o plugin; o desfazer deixa de existir | `git status --porcelain` vazio antes de começar |
| **Zona imutável fora de `Folders to Ignore`** | Todos os commits bloqueados pelo hook (VETO-3), com motivo não-óbvio | Configurar antes da primeira execução. Ver 3.2 |
| **`YAML timestamp` nos padrões de fábrica** | Campos `date created` / `date modified` fora do schema, em formato longo | Deixar desligada, ou reconfigurar chaves e formato. Ver 3.3 |
| **`created` reescrito depois de clonar o vault** | Todas as notas com data de criação igual à data do clone | Não usar `file system` como fonte da verdade para `created` |
| **Ligar todas as regras de uma vez** | Resultados imprevisíveis; a própria doc avisa | Categoria por categoria, com diff conferido |
| **`Lint on save` ligado cedo demais** | Notas sendo reescritas enquanto você ainda está decidindo as regras | Só depois que o vault inteiro passou sem susto |
| **Excalidraw não excluído** | Desenhos corrompidos | `Files to Ignore` = `.*\.excalidraw\.md$` |
| **Achar que o Linter valida o schema** | Campo obrigatório faltando e ninguém percebe | Quem valida é o `vault-lint`. Ver 1 |
| **Editar o `data.json` com o Obsidian aberto** | A configuração "não pega", sem erro nenhum | Fechar → editar → reabrir. Ou `Ctrl+P` → **Recarregar o app sem salvar** *(Reload app without saving)* |

---

## 7. Onde aprender mais

| Assunto | Link |
|---|---|
| Documentação oficial (início) | <https://platers.github.io/obsidian-linter/> |
| Como rodar o Linter (comandos e gatilhos) | <https://platers.github.io/obsidian-linter/usage/running-rules/> |
| Como desabilitar regras (por nota, trecho, pasta) | <https://platers.github.io/obsidian-linter/usage/disabling-rules/> |
| **Regras de YAML** (as 14, com todas as opções) | <https://platers.github.io/obsidian-linter/settings/yaml-rules/> |
| Regras de conteúdo | <https://platers.github.io/obsidian-linter/settings/content-rules/> |
| Regras de espaçamento | <https://platers.github.io/obsidian-linter/settings/spacing-rules/> |
| Repositório do plugin | <https://github.com/platers/obsidian-linter> |

**Documentos deste kit:**

- [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 6 — por que o Linter é essencial e a ressalva de edição em massa
- [`../07-vetos-e-gates.md`](../07-vetos-e-gates.md) — VETO-3 (zona imutável)
- [`../04-convencoes.md`](../04-convencoes.md) — convenções de nomes e datas
- [`obsidian-git.md`](obsidian-git.md) — o histórico que torna a primeira execução reversível
- `templates/types.yaml` — a ordem canônica dos campos

---

## ❓ O que não foi verificado neste guia

1. **Como `escape-yaml-special-characters` trata wikilink entre aspas** (`campo: "[[Nota]]"`). O vault exige as aspas; não confirmei se a regra as preserva, remove ou duplica. **Teste antes de ligar.**
2. **Os valores padrão de `Format YAML aliases section` e `Format YAML tags section`.** A documentação lista as opções e diz que ambas vêm ligadas, mas não vi qual estilo (`single-line` / `multi-line`) elas usam por padrão. Confira na interface.
3. **Se `Lint on File Change` dispara sobre arquivos abertos pelo agente via MCP** ou só por interação humana. Não testado.
4. **A interação exata entre `Lint on save` e o auto-commit do Obsidian Git** em vaults grandes (o Linter reescreve durante o intervalo de commit). Não medida.
5. **Se as regras de YAML preservam corretamente caracteres acentuados** em todos os casos. Não testado com um corpo grande de notas em português.
6. **Nenhuma configuração deste guia foi extraída de um vault real com o Linter em produção.** O `data.json` do kit sai vazio justamente por isso. As recomendações vêm da documentação oficial cruzada com o `templates/types.yaml` do kit — são **revisadas**, não **testadas**.
