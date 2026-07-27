# Local REST API with MCP — guia de instalação, configuração e primeiro uso

> **ID do plugin:** `obsidian-local-rest-api` · autor **coddingtonbear**
> **Nome exibido:** *Local REST API with MCP*
> **Veredito do kit:** ✅ **ESSENCIAL** no stack completo. Ver [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 5.
> 🔒 **Este plugin gera uma credencial.** A seção 3.2 é a parte mais importante do guia — leia antes de instalar.

---

## 1. Para que serve neste vault

### 1.1 O problema

Sem este plugin, um agente de IA edita o vault **pelo sistema de arquivos**: abre o `.md`, escreve bytes, fecha. Funciona, e é assim que quase toda integração começa. Mas o agente está operando *por baixo* do Obsidian, e isso cobra três preços que crescem com o tamanho do vault:

**1. O índice desanda.** O Obsidian mantém, na memória, um índice de links, tags, propriedades e backlinks. Quando um arquivo muda por fora, o app pode não reindexar na hora. O resultado é um vault em que o painel mostra uma coisa e o arquivo diz outra — e ninguém sabe qual está certo até reiniciar.

**2. O agente perde a inteligência do Obsidian.** Resolver um link relativo, renomear uma nota atualizando **todas** as referências, respeitar o tipo global de uma propriedade — isso é lógica que vive dentro do app. Escrevendo pelo sistema de arquivos, o agente teria que reimplementar cada uma. Reimplementar "renomear atualizando todos os backlinks" é o tipo de coisa que funciona em 95% dos casos e corrompe o vault nos outros 5%.

**3. Não há como perguntar o estado real.** Qual arquivo está aberto agora? Quais links estão quebrados neste momento? O que o índice resolveu?

### 1.2 O que o plugin faz

Ele liga um pequeno servidor **dentro do Obsidian**, na sua própria máquina, e deixa um programa externo — um script, uma extensão de navegador, um agente de IA — pedir operações a esse servidor.

Com isso, o agente opera **por dentro**: o app está aberto, o índice está quente, e cada operação passa pela mesma lógica que passaria se um humano tivesse clicado.

O plugin oferece **duas portas para a mesma coisa**:

| Porta | Para quem | Como se conversa |
|---|---|---|
| **REST API** | Scripts, `curl`, automações, extensões de navegador | Requisições HTTP comuns |
| **MCP** *(Model Context Protocol)* | Agentes de IA (Claude Code, Claude Desktop, Cursor…) | O agente recebe uma lista de **ferramentas** prontas e escolhe qual usar |

Ambas expõem as mesmas capacidades: ler, criar, atualizar e apagar notas; **editar cirurgicamente** um trecho (um cabeçalho, um bloco, um campo do frontmatter) sem reescrever o arquivo inteiro; buscar; listar e **executar comandos do Obsidian**; listar tags com contagem de uso; abrir um arquivo na interface.

---

## 2. Instalar

Menus em **português** e, entre parênteses, em **inglês**.

1. **Configurações** *(Settings)* → **Plugins não oficiais** *(Community plugins)*.
2. Se estiver no **Modo restrito** *(Restricted mode)*, clique em **Ligar** *(Turn on and reload)*.
3. Em **Plugins da comunidade** *(Community plugins)* → **Procurar** *(Browse)*.
4. Busque por `Local REST API`. Confirme o autor: **coddingtonbear** e o nome **Local REST API with MCP**.
5. **Instalar** *(Install)* → **Ativar** *(Enable)*.

Na ativação o plugin **gera sozinho**: uma chave de API, um certificado e um par de chaves criptográficas. Você não precisa criar nada — mas precisa saber onde isso foi parar, o que é o assunto da próxima seção.

---

## 3. Configurar

### 3.1 O que vem pronto no kit: nada, e por dois motivos

O arquivo `obsidian/plugins/obsidian-local-rest-api/data.json` do kit é `{}`.

O primeiro motivo é o mesmo dos outros esqueletos vazios: o levantamento que originou o kit não cobriu este plugin, e inventar chaves seria pior que deixar o plugin usar os próprios padrões.

**O segundo motivo é de segurança, e é o que importa aqui: este `data.json` guarda credenciais.** Um kit público não distribui credencial de ninguém.

### 3.2 🔒 A chave de API — a parte que não pode dar errado

**Onde encontrar:** **Configurações** → **Plugins não oficiais** → engrenagem do **Local REST API** → campo **API key**.

**O que ela é:** uma senha. Quem tem essa chave e alcança a porta do seu computador **lê, escreve e apaga qualquer arquivo do vault**, e ainda executa comandos do Obsidian. Não é "um token de configuração"; é acesso total ao vault.

#### As quatro regras

**1. Nunca vai para o repositório.**

Este é o ponto mais delicado deste guia, porque há uma armadilha real na interação entre duas decisões do kit:

- o kit **versiona** os arquivos `.obsidian/plugins/<id>/data.json` de propósito — é o que torna o vault replicável;
- este plugin **guarda a chave de API e a chave privada do certificado dentro do próprio `data.json`**.

> 🚨 **Consequência: se você não fizer nada, a sua chave de API e a sua chave privada entram no histórico do git no primeiro commit.** E histórico do git não se apaga apagando o arquivo depois.

**Acrescente estas duas linhas ao `.gitignore` do vault, antes de ativar o plugin:**

```gitignore
# Credenciais: chave de API e chave privada do certificado vivem aqui.
.obsidian/plugins/obsidian-local-rest-api/data.json
```

Confira depois que o plugin estiver ligado:

```powershell
cd C:\caminho\do\seu\vault
git check-ignore -v .obsidian/plugins/obsidian-local-rest-api/data.json
```

Se ele responder citando a linha do `.gitignore`, está protegido. Se não responder nada, **não está** — corrija antes de commitar.

**Se a chave já foi commitada:** trate-a como vazada. Vá em **Reset all cryptography** nas configurações do plugin para gerar uma chave nova, e reconfigure os clientes. Apagar o arquivo do commit seguinte **não** tira a chave antiga do histórico.

**2. Nunca é colada em chat.** Nem em conversa com um agente, nem em issue, nem em documentação, nem em captura de tela. Um agente de IA precisa da chave **configurada no cliente MCP** — não precisa que você a digite na conversa.

**3. Nunca aparece em exemplo.** Todos os exemplos deste guia usam o marcador `<sua-chave-de-api>`. Mantenha essa disciplina no que você escrever.

**4. Fica fora da rede.** Ver a seção seguinte.

### 3.3 As configurações que importam

Todos os nomes abaixo são os que aparecem na tela do plugin, em inglês.

#### Configurações visíveis

| Configuração | Recomendação do kit |
|---|---|
| **Enable non-encrypted (HTTP) server** | 🔴 **Deixe desligada** (é o padrão). Só ligue se um cliente específico não conseguir lidar com o certificado autoassinado — e sabendo que aí o tráfego vai sem criptografia |
| **Reset all cryptography** | Botão de emergência: gera chave de API e certificado novos. Use se a chave vazar |
| **Re-generate certificates** | Recria só o certificado |
| **Restore default settings** | Volta tudo ao padrão de fábrica |
| **Show advanced settings** | Liga a seção abaixo |

#### Configurações avançadas

| Configuração | Padrão | Recomendação do kit |
|---|---|---|
| **Enable encrypted (HTTPS) server** | ligado | Deixe ligado — é a porta que os clientes MCP usam |
| **Encrypted (HTTPS) server port** | `27124` | Não mexa sem motivo |
| **Non-encrypted (HTTP) server port** | `27123` | Só relevante se você ligou o servidor HTTP |
| **API key** | gerada sozinha | Ver 3.2 |
| **Certificate hostnames** · **Certificate** · **Public key** · **Private key** | geradas sozinhas | Não copie para lugar nenhum |
| **Authorization header** | `Authorization` | Não mexa |
| **Binding host** | `127.0.0.1` | 🚨 **NÃO MEXA.** Ver abaixo |
| **Enable verbose logging** | desligado | Ligue só para depurar. Registra uma linha por requisição no console |

> 🚨 **`Binding host` — a configuração que não se toca.**
>
> O padrão é `127.0.0.1`, que significa **"só aceita conexão da própria máquina"**. É a razão de este plugin ser seguro por padrão.
>
> Trocar por `0.0.0.0` significa **"aceita conexão de qualquer computador que alcance esta máquina"**. Aí a única coisa entre o seu vault e a rede passa a ser a chave de API — e a rede pode ser o Wi-Fi de um coworking.
>
> A regra do kit é explícita: **não exponha a porta para fora da máquina.** Nada de `0.0.0.0`, nada de encaminhamento de porta no roteador, nada de "só pra testar". Se você precisa alcançar o vault de outra máquina, a resposta certa é um túnel autenticado, não abrir a porta.

### 3.4 O certificado autoassinado — por que seu cliente vai reclamar

O plugin serve tudo por HTTPS com um **certificado autoassinado** — um certificado que ele mesmo emitiu, em vez de comprado de uma autoridade reconhecida. Programas desconfiam disso por padrão, e é por isso que você vai ver erros do tipo "certificado não confiável".

Três saídas, da melhor para a pior:

1. **Confiar no certificado.** Baixe em `https://127.0.0.1:27124/obsidian-local-rest-api.crt` e instale-o como confiável no Windows.
2. **Mandar o cliente ignorar a verificação para `127.0.0.1`.** É o que o `-k` do `curl` faz nos exemplos deste guia.
3. **Usar a porta HTTP** (`http://127.0.0.1:27123/`), ligando **Enable non-encrypted (HTTP) server**. Funciona, mas o tráfego — incluindo a chave no cabeçalho — passa sem criptografia. Como é tráfego que não sai da máquina, o risco é menor do que parece; ainda assim, é a última opção.

---

## 4. Primeiros usos

### 4.1 Ver se o servidor está de pé

Com o Obsidian **aberto**, no PowerShell:

```powershell
curl.exe -k https://127.0.0.1:27124/
```

> ⚠️ **Escreva `curl.exe`, com o `.exe`.** No PowerShell, `curl` sem extensão é um apelido para outro comando (`Invoke-WebRequest`), que não entende `-k`.

**Resultado esperado:** um JSON com o status do servidor. Esta chamada **não exige autenticação** — serve exatamente para responder "o servidor está no ar?".

**Se der erro de conexão:** o Obsidian está fechado, o plugin está desativado, ou a porta foi trocada.

### 4.2 Testar a chave de API

```powershell
curl.exe -k -H "Authorization: Bearer <sua-chave-de-api>" https://127.0.0.1:27124/vault/
```

**Resultado esperado:** a lista de arquivos e pastas da raiz do vault, em JSON.

**Se vier erro de autorização:** a chave está errada. Copie de novo do campo **API key** — inteira, sem espaço sobrando.

### 4.3 Ler uma nota

```powershell
curl.exe -k -H "Authorization: Bearer <sua-chave-de-api>" https://127.0.0.1:27124/vault/07-Diario/2026-07-26.md
```

**Resultado esperado:** o conteúdo do arquivo. Note que os espaços em nomes de arquivo precisam ir codificados (`%20`).

### 4.4 Fazer uma edição cirúrgica (o recurso mais útil)

Este é o motivo de o plugin existir. Em vez de reescrever a nota inteira — o que apaga tudo o que o agente não sabia que estava lá —, o `PATCH` acrescenta conteúdo **debaixo de um cabeçalho específico**:

```powershell
curl.exe -k -X PATCH `
  -H "Authorization: Bearer <sua-chave-de-api>" `
  -H "Content-Type: application/json" `
  --data '{\"targetType\":\"heading\",\"target\":[\"Inbox\"],\"operation\":\"append\",\"content\":\"- item novo\"}' `
  https://127.0.0.1:27124/vault/07-Diario/2026-07-26.md
```

**Resultado esperado:** a linha entra ao final da seção `## Inbox`, e o resto do arquivo fica intacto.

Dá para mirar também um **bloco** referenciado e um **campo do frontmatter** (`"targetType":"frontmatter"`), com as operações `replace`, `prepend`, `append` e `delete`.

> 📌 **É isto que separa "o agente escreveu no arquivo" de "o agente editou a nota".** No primeiro caso, uma reescrita distraída apaga trabalho. No segundo, a operação é cirúrgica e o resto está protegido.

### 4.5 Conectar um agente de IA pelo MCP

O servidor MCP fica em **`https://127.0.0.1:27124/mcp/`**, com a mesma chave no cabeçalho `Authorization`.

**Claude Code** tem suporte nativo. Pela linha de comando:

```powershell
claude mcp add --transport http obsidian https://127.0.0.1:27124/mcp/ --header "Authorization: Bearer <sua-chave-de-api>"
```

**Resultado esperado:** o agente passa a enxergar as ferramentas do vault — `vault_list`, `vault_read`, `vault_write`, `vault_append`, `vault_patch`, `vault_delete`, `vault_move`, `vault_copy`, `vault_get_document_map`, `active_file_get_path`, `search_query`, `search_simple`, `tag_list`, `command_list`, `command_execute` e `open_file`.

Repare no nome de duas delas: `vault_patch` e `vault_get_document_map`. São a versão MCP da edição cirúrgica da seção 4.4 — o agente primeiro pergunta **quais cabeçalhos existem** na nota, depois edita só o pedaço certo.

> ⚠️ **A chave vai para um arquivo de configuração do cliente.** Se você usar a variante `.mcp.json` na raiz de um projeto, esse arquivo passa a conter a credencial — e não pode ser commitado. Prefira a configuração **de usuário** (`claude mcp add --scope user`), que fica fora do repositório.

**Claude Desktop** não fala HTTP remoto nativamente; a documentação do plugin indica usar a ponte [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) (exige Node.js). **Cursor** suporta o transporte diretamente. Qualquer cliente que fale *Streamable HTTP* funciona — consulte a documentação do cliente para a sintaxe exata.

### 4.6 O que muda quando o agente passa a usar o MCP

| | Agente pelo sistema de arquivos | Agente pelo MCP |
|---|---|---|
| Obsidian precisa estar aberto | ❌ Não | ✅ **Sim** |
| Índice de links atualizado na hora | ❌ Nem sempre | ✅ Sim |
| Renomear atualizando os backlinks | ❌ Teria que reimplementar | ✅ Passa pela lógica do app |
| Saber qual arquivo está aberto | ❌ Não | ✅ `active_file_get_path` |
| Executar comando do Obsidian | ❌ Não | ✅ `command_execute` |
| Editar só um cabeçalho | 🟡 Só reescrevendo o arquivo | ✅ `vault_patch` |
| Funciona com o Obsidian fechado | ✅ Sim | ❌ **Não** |

A última linha é o custo real: **o MCP só funciona com o Obsidian aberto.** Não é defeito — é a consequência direta do ganho.

---

## 5. Como isso se conecta ao vault

| Peça do kit | Relação |
|---|---|
| **Git (histórico)** | Continua sendo o desfazer. Uma edição feita via MCP entra no auto-commit igual a qualquer outra — e o hook `pre-commit` a avalia igual a qualquer outra |
| **VETO-3 (zona imutável)** | **O MCP não conhece a zona imutável.** Ele deixa o agente escrever em qualquer caminho do vault. Quem bloqueia é o hook, no commit — ou seja, **depois** que o arquivo já mudou no disco. A regra continua valendo; só o momento em que ela é aplicada muda |
| **VETO-17 (destino sensível)** | Este plugin é uma porta de entrada. `Binding host` em `127.0.0.1` é o que a mantém dentro de casa |
| **`.gitignore`** | Precisa da linha da seção 3.2 — o kit versiona `data.json` de plugin, e este contém credencial |
| **Claudian** (opcional) | Fluxo invertido: o Claudian é a **interface** do agente dentro do Obsidian; este plugin é o **servidor** que o agente chama. Se você usar os dois, eles se encadeiam em vez de competir. Ver [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 5b |
| **Templater** | O MCP cria arquivos. **❓ Não verificado** se `vault_write` dispara os folder templates do Templater — trate como "provavelmente não" até testar |

---

## 6. Armadilhas

| Armadilha | Sintoma | O que fazer |
|---|---|---|
| **`data.json` versionado com a chave dentro** | A credencial e a chave privada entram no histórico do git, sem aviso | Linha no `.gitignore` **antes** de ativar. Ver 3.2 |
| **Chave colada num chat ou numa issue** | Credencial vazada | Tratar como vazamento: **Reset all cryptography** e reconfigurar os clientes |
| **`Binding host` em `0.0.0.0`** | O vault fica alcançável pela rede | Nunca fazer. Manter `127.0.0.1` |
| **`curl` sem `.exe` no PowerShell** | Erro sobre um parâmetro `-k` desconhecido | Escrever `curl.exe` |
| **Erro de certificado no cliente** | Falha de conexão TLS | Confiar no `.crt`, ou ignorar a verificação para `127.0.0.1` |
| **Obsidian fechado** | Nada responde, sem explicação | O servidor vive dentro do app. App fechado, servidor desligado |
| **Porta ocupada** | O servidor não sobe | Trocar a porta em **Encrypted (HTTPS) server port** e atualizar os clientes |
| **`.mcp.json` no repositório do projeto** | A chave viaja junto com o código | Usar `claude mcp add --scope user` |
| **Achar que o MCP respeita os vetos** | Fonte bruta alterada; commits bloqueados depois | O veto age no commit, não na escrita. Ver 5 |
| **Editar o `data.json` com o Obsidian aberto** | A configuração "não pega", sem erro nenhum | Fechar → editar → reabrir. Ou `Ctrl+P` → **Recarregar o app sem salvar** *(Reload app without saving)* |

---

## 7. Onde aprender mais

| Assunto | Link |
|---|---|
| Repositório e README (a documentação principal) | <https://github.com/coddingtonbear/obsidian-local-rest-api> |
| Documentação interativa da API (todos os endpoints) | <https://coddingtonbear.github.io/obsidian-local-rest-api/> |
| Como criar rotas próprias por extensão | <https://github.com/coddingtonbear/obsidian-local-rest-api/wiki/Adding-your-own-API-Routes-via-an-Extension> |
| O que é MCP | <https://modelcontextprotocol.io/> |
| JsonLogic (usado na busca estruturada) | <https://jsonlogic.com/> |
| Ponte para clientes sem HTTP nativo | <https://www.npmjs.com/package/mcp-remote> |
| Servidor MCP externo alternativo | <https://github.com/MarkusPfundstein/mcp-obsidian> |

**Documentos deste kit:**

- [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 5 — por que o agente deve operar por dentro do Obsidian
- [`../07-vetos-e-gates.md`](../07-vetos-e-gates.md) — VETO-3 e VETO-17
- [`../../obsidian/README.md`](../../obsidian/README.md) — o `data.json` vazio e o motivo
- [`obsidian-git.md`](obsidian-git.md) — o histórico e o hook que avaliam o que o agente escreveu

---

## ❓ O que não foi verificado neste guia

1. **Nada aqui foi executado.** Toda a configuração vem do README oficial e da leitura do código-fonte do plugin (`src/main.ts`, `src/types.ts`, `src/constants.ts`, branch `main`, em 26/07/2026). **Não instalei o plugin nem chamei a API.**
2. **Qual rota MCP é mais estável:** o servidor embutido neste plugin ou o `mcp-obsidian` externo. Ambos estão vivos; **nenhum foi testado**. (É o item 9 do apêndice de [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md).)
3. **Se `vault_write` / `vault_create` dispara os folder templates do Templater.** Impacta diretamente se uma nota criada pelo agente nasce com o schema certo. **Teste antes de confiar.**
4. **Se o Obsidian pede permissão de firewall no Windows** na primeira execução, e o que responder. Com `Binding host` em `127.0.0.1` não deveria ser necessário liberar nada — não confirmado.
5. **Os comandos `curl` em PowerShell não foram executados.** O escape de aspas dentro de `--data` no PowerShell é notoriamente chato; se o exemplo da seção 4.4 falhar por sintaxe, o problema é do shell, não da API. A forma canônica está no README oficial, em `sh`.
6. **A recomendação de `.gitignore` da seção 3.2 é conclusão deste guia, não do kit.** O `obsidian/gitignore-recomendado.txt` atual **não** exclui o `data.json` deste plugin — exclui apenas o do Obsidian Git. A lacuna foi identificada lendo o código (o campo `apiKey` é salvo via `saveData`, ou seja, no `data.json`) e **deveria ser corrigida no arquivo do kit**.
