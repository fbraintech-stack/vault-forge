# Obsidian Git — guia de instalação, configuração e primeiro uso

> **ID do plugin:** `obsidian-git` · autor **Vinzent03**
> **Veredito do kit:** ✅ **ESSENCIAL** — é o único plugin da comunidade que entra até no stack mínimo. Ver [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 9.
> **Só desktop.** O próprio autor desaconselha o uso no celular.

---

## 1. Para que serve neste vault

Este vault é escrito em volume por um agente de IA. Isso muda a pergunta central: não é *"como eu guardo meu texto?"*, é **"como eu volto atrás quando o agente errar?"**.

O Obsidian Git responde a essa pergunta e a mais duas:

| Função | O que isso significa na prática |
|---|---|
| **Desfazer** | Cada versão do vault fica guardada. Uma edição em massa feita às 14h pode ser revertida às 16h, arquivo por arquivo ou inteira. |
| **Auditoria** | Dá para abrir uma versão salva e ver **exatamente** quais arquivos o agente tocou e o que mudou em cada linha. |
| **Execução dos vetos** | O kit tem regras que **bloqueiam** certas escritas (VETO-3, VETO-15). Essas regras rodam **dentro do git**, num programa que é chamado toda vez que uma versão vai ser salva. Sem git, os vetos do kit viram texto de documentação — e texto não bloqueia nada. Ver [`../07-vetos-e-gates.md`](../07-vetos-e-gates.md), **VETO-2 (ausência de git)**. |

A terceira linha é a que costuma surpreender. **Neste kit, o git não é backup — é o guarda.** É por isso que "rodar sem git" não é uma opção suportada.

---

## 2. Antes de tudo: commit e push, sem jargão

Estas duas palavras aparecem o tempo todo na interface do plugin. Se elas ficarem confusas, tudo o mais fica.

**Pense num caderno de rascunho com uma fotocopiadora ao lado.**

| Palavra | O que é | Analogia | Depende de internet? |
|---|---|---|---|
| **commit** | Salvar uma **versão** do vault no histórico, **na sua própria máquina** | Tirar uma foto da página inteira do caderno e guardar a foto numa gaveta sua | ❌ Não |
| **push** | **Enviar** as versões já salvas para um servidor (GitHub, GitLab, um servidor seu) | Levar as fotos da gaveta e mandar uma cópia para um cofre em outro lugar | ✅ Sim |

Três consequências que valem memorizar:

1. **Commit funciona offline e sozinho.** Você não precisa de conta em lugar nenhum, nem de internet, para ter histórico e desfazer.
2. **Push não substitui commit; ele vem depois.** Só se envia o que já virou versão.
3. **Sem push, o histórico existe só na sua máquina.** Se o disco morrer, o histórico morre junto. Push é o que protege contra perda do computador — commit protege contra erro do agente.

Há uma terceira palavra na interface: **pull** — é o contrário do push, "trazer do servidor para cá". E o plugin chama de **commit-and-sync** a ação combinada *salvar versão → trazer do servidor → enviar para o servidor*.

> ⚠️ **O que o git NÃO é.** A documentação oficial do plugin é explícita: *"Git/GitHub is not a syncing service"*. Ele não é Dropbox nem Obsidian Sync. Não use este arranjo para duas pessoas editarem a mesma nota ao mesmo tempo.

---

## 3. Instalar

### 3.1 Pré-requisito: instalar o Git no Windows (antes do plugin)

O plugin **não traz o git dentro dele** no desktop — ele chama o git que está instalado no sistema.

1. Baixe e instale o Git em <https://git-scm.com/download/win>.
2. A documentação oficial do plugin manda: *"Install Git from the official website with all default settings. Make sure you have 3rd-party software access enabled."* — ou seja, **aceite as opções padrão** do instalador.
3. Versão mínima documentada: **Git 2.29 ou superior**.
4. Deixe o **Git Credential Manager** ativado (vem marcado por padrão).

> 🚨 **Instalar o GitHub Desktop não basta.** A documentação diz com todas as letras: *"Installing GitHub Desktop is **not** enough! You need to install regular Git as well."*

Confira no PowerShell:

```powershell
git --version
```

Tem que responder algo como `git version 2.4x.x`. Se responder "não é reconhecido como um comando", o git não está instalado ou não está no PATH — resolva isso antes de continuar.

> 🐧 **Linux:** use a versão **AppImage** do Obsidian. A documentação avisa que **Snap** coloca o Obsidian numa caixa isolada e *"Obsidian can't access Git"*, e desaconselha Flatpak.
> 🍎 **macOS:** instale o git pela documentação oficial do Git e faça **uma operação autenticada** (clone, pull ou push) no terminal depois de configurar o gerenciador de credenciais.

### 3.2 Preparar a pasta do vault

O plugin **não cria o repositório sozinho** na configuração do kit — ele espera encontrar um já pronto. Pelo procedimento do kit (`obsidian/README.md`, Etapa 0), com o **Obsidian fechado**:

```powershell
cd C:\caminho\do\seu\vault
git init
```

E copie o arquivo `obsidian/gitignore-recomendado.txt` do kit para a raiz do vault com o nome `.gitignore` — **antes do primeiro commit**. O motivo está na seção 6 deste guia.

### 3.3 Instalar o plugin no Obsidian

Menus em **português** e, entre parênteses, em **inglês** (a interface do Obsidian é traduzida; a do plugin, não):

1. **Configurações** *(Settings)* → **Plugins não oficiais** *(Community plugins)*.
2. Se estiver no **Modo restrito** *(Restricted mode)*, clique em **Ligar** *(Turn on and reload)*.
   - Ao abrir um vault que já vem com plugins, o Obsidian pergunta *"Você confia no autor deste cofre?"* — escolha **Confiar no autor e habilitar plugins** *(Trust author and enable plugins)*.
3. Em **Plugins da comunidade** *(Community plugins)*, clique em **Procurar** *(Browse)*.
4. Busque por `Obsidian Git`. Confirme o autor: **Vinzent03**.
5. **Instalar** *(Install)* → **Ativar** *(Enable)*.

> 📌 **Ordem importa.** No procedimento do kit, o Obsidian Git é o **último** plugin a ser instalado (Etapa 2, posição 9). Ligado cedo demais, o primeiro salvamento automático captura um vault pela metade. E ele só funciona depois do `git init`.

---

## 4. Configurar

### 4.1 O que já vem pronto no kit

O arquivo `obsidian/plugins/obsidian-git/data.json` do kit é a configuração completa. Aplique-o com o **Obsidian fechado** (`obsidian/README.md`, Etapa 3) e reabra.

As escolhas que mais importam, com o nome que aparece na tela de configuração do plugin:

| Chave no `data.json` | Valor do kit | Nome na interface | O que faz |
|---|---|---|---|
| `autoSaveInterval` | `15` | **Auto commit interval (minutes)** | Salva uma versão a cada 15 minutos, se houver mudança |
| `differentIntervalCommitAndPush` | `true` | **Split timers for automatic commit and sync** | Separa o cronômetro do commit do cronômetro do envio |
| `disablePush` | `true` | **Push on commit-and-sync** (fica **desligado**) | **Nada é enviado automaticamente** para servidor nenhum |
| `autoPushInterval` | `0` | **Auto push interval (minutes)** | `0` = desligado |
| `autoPullInterval` | `0` | **Auto pull interval (minutes)** | `0` = desligado |
| `autoPullOnBoot` | `true` | **Pull on startup** | Ao abrir o Obsidian, busca o que houver no servidor |
| `syncMethod` | `"merge"` | **Merge strategy** → *Merge* | Como juntar mudanças vindas do servidor |
| `mergeStrategy` | `"none"` | **Merge strategy on conflicts** → *None (git default)* | Em caso de choque, **não escolhe sozinho** |
| `autoCommitMessage` | `vault: auto-commit {{date}}` | **Commit message on auto commit** | Texto que descreve a versão salva sozinha |
| `commitMessage` | `vault: manual-commit {{date}}` | **Commit message on manual commit** | Texto da versão salva por você |
| `commitDateFormat` | `YYYY-MM-DD HH:mm` | **{{date}} placeholder format** | Formato da data dentro da mensagem |
| `listChangedFilesInMessageBody` | `true` | **List filenames affected by commit in the commit body** | A versão salva guarda a lista de arquivos tocados |
| `showErrorNotices` | `true` | **Disable error notifications** (fica **desligado**) | **Erros aparecem na tela.** Ver a seção 7 |
| `showStatusBar` | `true` | **Show status bar** | Mostra o estado no rodapé do Obsidian |
| `basePath` | `""` | — | Vazio significa "o repositório é a raiz do vault" |

> ⚠️ **O nome do primeiro item muda conforme a configuração.** Como `differentIntervalCommitAndPush` está `true`, a interface escreve **"Auto commit interval (minutes)"**. Se você desligar essa opção, o mesmo campo passa a se chamar **"Auto commit-and-sync interval (minutes)"**. Não é bug — é o rótulo se adaptando.

### 4.2 Por que auto-commit automático e push manual

Essa é a decisão central da configuração, e ela é deliberada.

**Auto-commit a cada 15 minutos, porque o commit é barato e local.** Ele não pede internet, não pede conta em serviço nenhum, não sai da sua máquina. O custo de errar para mais é ter versões demais no histórico — o que não machuca ninguém. O custo de errar para menos é perder o trabalho de uma tarde do agente sem ter para onde voltar. A assimetria é gritante, então o kit erra para mais.

**Push desligado, porque o push é uma decisão, não uma rotina.** Enviar automaticamente significa que **todo conteúdo do vault sai da sua máquina sem ninguém decidir**, a cada intervalo, para onde o repositório apontar. Num vault com dado de cliente, de paciente ou de contrato, isso não é conveniência — é um incidente esperando o cronômetro. Ver **VETO-17 (destino sensível)** em [`../07-vetos-e-gates.md`](../07-vetos-e-gates.md).

Com `disablePush: true` você continua tendo tudo o que importa (histórico, desfazer, auditoria, vetos) e **envia quando decidir enviar**, com o comando `Push`.

### 4.3 Como mudar, se você quiser push automático

**Só faça isso depois de responder a três perguntas:** o repositório remoto é **privado**? Você **confirmou** que é privado, abrindo a página dele? O conteúdo do vault pode legitimamente sair da sua máquina?

Se as três respostas forem sim:

1. **Configurações** → **Plugins não oficiais** → engrenagem do **Obsidian Git**.
2. Seção **Commit-and-sync** → ligue **Push on commit-and-sync**.
3. Se quiser um cronômetro separado para o envio, ajuste **Auto push interval (minutes)** para o número de minutos desejado (`0` = desligado).

Antes disso é preciso ter um repositório remoto configurado e autenticação funcionando — a documentação oficial disso está em <https://publish.obsidian.md/git-doc/Authentication>.

> 📌 Repare no efeito colateral do rótulo: com o push desligado, a ação **Commit-and-sync** vira, na prática, *"salvar versão e trazer do servidor"*. A própria descrição do plugin avisa: *"Turning this off turns a commit-and-sync action into commit and pull only. It will still be called commit-and-sync."* O nome do botão continua o mesmo; o comportamento, não.

### 4.4 O que não mexer

| Não mexa em | Por quê |
|---|---|
| **Disable error notifications** (deixe desligado) | Ligar isso silencia os erros do plugin. Num vault com hook de bloqueio, silenciar erro é a pior configuração possível — ver seção 7. |
| **Merge strategy on conflicts** = *None (git default)* | As outras opções (*Our changes* / *Their changes*) fazem o plugin **escolher sozinho** qual versão sobrevive num choque. Escolha automática destrói trabalho sem avisar. |
| `basePath` | Vazio = raiz do vault, que é onde o `git init` foi feito. |
| Versionar o `data.json` deste plugin | Ele contém escolhas de máquina. O `.gitignore` do kit já o exclui de propósito. |

---

## 5. Primeiros usos

Todos pela **Paleta de comandos** *(Command palette)*: `Ctrl+P`. Os nomes dos comandos são em inglês.

### 5.1 Salvar a primeira versão à mão

`Ctrl+P` → **`Git: Commit all changes`**

**Resultado esperado:** uma mensagem rápida no rodapé e nenhum erro. Se aparecer *"No changes"*, é porque não havia nada novo — não é falha.

### 5.2 Ver o que mudou antes de salvar

`Ctrl+P` → **`Git: Open source control view`**

**Resultado esperado:** abre um painel lateral listando os arquivos alterados desde a última versão. É o equivalente visual do `git status`. Clique num arquivo para abrir a comparação lado a lado (o **diff**): linhas verdes entraram, vermelhas saíram.

Este é o painel mais útil do plugin no dia a dia com um agente: **é onde você confere o que a IA fez antes de aquilo virar versão.**

### 5.3 Ver o histórico

`Ctrl+P` → **`Git: Open history view`**

**Resultado esperado:** a lista de versões salvas, da mais nova para a mais antiga, com as mensagens `vault: auto-commit 2026-07-26 14:15`. Clique numa entrada para expandir e ver os arquivos daquela versão.

### 5.4 Conferir que o salvamento automático está vivo

Edite qualquer nota, espere **15 minutos** e volte ao histórico.

**Resultado esperado:** uma entrada nova, `vault: auto-commit AAAA-MM-DD HH:mm`, com a lista de arquivos no corpo da mensagem.

Não quer esperar? Faça o teste da 5.1 — o efeito é o mesmo, só a origem muda.

### 5.5 Pausar o automático antes de uma operação em massa

`Ctrl+P` → **`Git: Pause/Resume automatic routines`**

**Quando usar:** antes de rodar o Linter no vault inteiro pela primeira vez, ou antes de uma reorganização grande de pastas. Assim o cronômetro não dispara no meio da operação e salva um estado pela metade. **Lembre de rodar o mesmo comando de novo para retomar.**

---

## 6. Como isso se conecta ao vault

### 6.1 O hook: por que o commit é também um guarda

O kit instala um programa em `.githooks/pre-commit` (via `scripts/githooks/install.ps1`). O git chama esse programa **toda vez que uma versão vai ser salva** — inclusive quando quem pediu foi o Obsidian Git no automático. Se o programa recusar, **a versão não é salva.**

Ele checa duas coisas:

| Veto | O que bloqueia |
|---|---|
| **VETO-3** | Modificar, apagar ou mover um arquivo que já existe dentro da **zona imutável** (a pasta de fontes brutas). Criar arquivo novo lá é sempre permitido. |
| **VETO-15** | Remover linhas que já existiam do `log.md`. O log é **só-acrescenta**: histórico não se edita, se retifica com uma linha nova. |

Isso é o que torna o Obsidian Git parte da **arquitetura**, não um acessório. A regra "a fonte é intocável" deixa de depender de o agente lembrar dela.

Instale e **confira** a instalação (o script relê a configuração para provar que pegou):

```powershell
cd C:\caminho\do\seu\vault
powershell -ExecutionPolicy Bypass -File .\scripts\githooks\install.ps1 -ImmutableZone "06-Fontes-Raw" -LogFile "log.md"
```

> 🚨 **O hook falha fechado.** Se a zona imutável não estiver configurada, ele **bloqueia todos os commits** e explica na mensagem como configurar. Isso é intencional: um guarda sem posto que libera tudo é pior que nenhum guarda. Se de repente nada mais commita, esta é a primeira hipótese.

> ❗ **`git clone` não traz essa configuração.** Ela é local. Ao clonar o vault noutra máquina, os vetos **não vêm juntos** — e não há sintoma. Rode o `install.ps1` de novo em cada máquina.

### 6.2 Quando o hook bloqueia um commit do plugin — o que você vai ver

Este é **o cenário operacional mais importante deste guia**, e ele confunde todo mundo na primeira vez.

**O que acontece por dentro:** o plugin manda o git salvar a versão → o hook recusa → o git devolve erro → o plugin mostra o erro.

**O que você vê:**

- Uma **notificação** no canto da tela (porque `showErrorNotices` está `true` — é para isso que ele serve);
- Uma mensagem no **rodapé**, que o plugin **corta em 100 caracteres** e **apaga sozinha depois de alguns segundos**;
- O texto completo do erro no console do desenvolvedor (`Ctrl+Shift+I`).

**O problema prático:** o hook escreve uma explicação boa — qual veto, qual arquivo, e qual é a porta legítima de saída. **Nada disso cabe em 100 caracteres.** E se o bloqueio acontecer num auto-commit enquanto você estava em outra janela, a notificação vai e volta sem ninguém ler.

> 🚨 **Resultado: o plugin pode dar a impressão de estar funcionando enquanto nenhuma versão é salva.** O rodapé volta ao normal, e o auto-commit tenta de novo daqui 15 minutos — e falha de novo, e de novo. Você só descobre quando abre o histórico e vê que a última versão é de três horas atrás.

**Receita de quando isso acontecer** (ou de tempos em tempos, por higiene):

1. **Confirme.** `Ctrl+P` → `Git: Open history view`. A versão mais recente é de quando?
2. **Leia o motivo de verdade.** Abra o PowerShell na pasta do vault e force um commit à mão — é a única forma de ver a mensagem inteira:

   ```powershell
   cd C:\caminho\do\seu\vault
   git add -A
   git commit -m "teste de bloqueio"
   ```

   A saída vai dizer `VETO-3` ou `VETO-15`, nomear o arquivo e imprimir **a porta legítima** (a linha exata a acrescentar no `log.md`).
3. **Use a porta legítima**, não a força bruta. Migração de zona e expurgo são permitidos — desde que registrados no `log.md` **no mesmo commit**, com o marcador que o hook imprimiu.
4. **Se precisar mesmo passar por cima** (`git commit --no-verify`), registre no `log.md`, no mesmo dia, a linha `decision | bypass-VETO-n | <motivo>`. O `vault-doctor` cruza a lista de commits com o rastro de execução do hook e **reporta FAIL** enquanto essa entrada não existir. Ver **VETO-15**.

> ⚠️ **Nunca ligue "Disable error notifications" para "parar de ver esse aviso chato".** Isso troca um aviso incômodo por uma falha silenciosa — exatamente o que este kit existe para evitar.

### 6.3 Por que o `workspace.json` fica de fora do versionamento

O arquivo `.obsidian/workspace.json` guarda **estado de sessão**: quais abas estão abertas, qual painel está de que lado, qual nota você viu por último. Não é configuração do vault; é a posição das janelas neste minuto.

Ele está no `.gitignore` do kit por três motivos, em ordem de peso:

1. **Ruído.** Ele muda toda vez que você arrasta um painel ou abre uma nota. Com auto-commit a cada 15 minutos, ele aparece em quase toda versão salva — e o histórico, que deveria mostrar *o que o agente escreveu*, vira uma lista de "o Filipe abriu uma aba".
2. **Conflito.** É a fonte número 1 de choque entre duas máquinas: as duas mexem no mesmo arquivo o tempo todo, e nenhuma das duas versões interessa a ninguém.
3. **Não é o produto.** O que vale versionar é o que custa remontar: `core-plugins.json`, `community-plugins.json`, os `data.json` dos plugins, o `types.json`. Layout de janela se refaz arrastando o mouse.

> 🚨 **Copie o `.gitignore` ANTES do primeiro commit.** Depois que o `workspace.json` entra no histórico, tirá-lo exige `git rm --cached` — e ele **continua no histórico antigo**.

O `vault-doctor` tem um check para isso (C14): arquivos de estado de UI têm que estar ignorados pelo git.

### 6.4 Conflitos, em linguagem de iniciante

**O que é um conflito.** Você editou a nota `Projeto X` no computador de casa. Antes de enviar, a mesma nota já tinha sido mudada — pelo servidor, por outra máquina sua. O git tenta juntar as duas versões automaticamente. Quando as duas mexeram **na mesma linha**, ele não tem como adivinhar qual vale e **para**, pedindo que um humano decida.

**Boa notícia:** com a configuração do kit — push desligado, sem outra máquina — **você provavelmente nunca vai ver um conflito.** Conflito nasce de duas fontes escrevendo no mesmo lugar. Aqui só existe uma.

**Se você usa duas máquinas e aparecer um:**

1. O rodapé do Obsidian passa a mostrar um **indicador de conflito**, e o plugin avisa: *"You have conflicts in N files"*.
2. O plugin cria um arquivo chamado **`conflict-files-obsidian-git.md`** listando os arquivos em choque. Ele é relatório temporário — o `.gitignore` do kit já o ignora, para não virar conteúdo do vault.
3. Abra cada arquivo listado. O git marca o trecho em disputa assim:

   ```
   <<<<<<< HEAD
   o texto que está na SUA máquina
   =======
   o texto que veio de fora
   >>>>>>> origin/main
   ```

4. **Você decide na mão:** apague o que não vale, apague as três linhas de marcação (`<<<<<<<`, `=======`, `>>>>>>>`) e deixe o texto final como deve ficar. Nada de mágica — é edição de texto comum.
5. Salve, e faça um commit: `Ctrl+P` → `Git: Commit all changes`.

**Regra de ouro para não chegar aí:** *um vault, uma autoridade de sincronização.* Obsidian Sync **e** Obsidian Git no mesmo vault são dois programas escrevendo os mesmos arquivos. E vault dentro de OneDrive/Dropbox/iCloud **com** Obsidian Git é pior ainda: o serviço de nuvem sincroniza a pasta `.git` no meio de uma operação e corrompe o repositório. Ver [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md), seção 8.

> ❓ **Não verificado.** A página *"Common Issues"* da documentação oficial do Obsidian Git está listada no índice, mas **retorna 404** — conferido em 26/07/2026. Não existe, portanto, uma estratégia oficial de resolução de conflito publicada. O procedimento acima é git padrão, não recomendação do autor do plugin.

---

## 7. Armadilhas

| Armadilha | Sintoma | O que fazer |
|---|---|---|
| **Falha silenciosa após bloqueio do hook** | Nada é salvo há horas; o rodapé parece normal | Abrir o histórico e conferir a data da última versão. Rodar o commit à mão no PowerShell para ler o erro inteiro. Ver 6.2 |
| **Zona imutável não configurada** | **Todos** os commits bloqueados, inclusive os inofensivos | Rodar `scripts/githooks/install.ps1 -ImmutableZone "<pasta>"` |
| **Vault clonado noutra máquina** | Os vetos não bloqueiam nada, e não há sintoma | Rodar o `install.ps1` de novo na máquina nova. `core.hooksPath` é configuração **local** |
| **GitHub Desktop no lugar do Git** | O plugin não inicializa; erros de "git não encontrado" | Instalar o Git normal de <https://git-scm.com> |
| **Editar `data.json` com o Obsidian aberto** | A configuração "não pega", sem erro nenhum | Fechar o Obsidian → editar → reabrir. Ou `Ctrl+P` → **Recarregar o app sem salvar** *(Reload app without saving)* |
| **`.gitignore` copiado tarde demais** | `workspace.json` aparece em todo commit | `git rm --cached .obsidian/workspace.json` e commitar. O histórico antigo continua sujo |
| **Obsidian Sync ligado junto** | Arquivos que "voltam sozinhos", conflitos frequentes | Escolher **uma** autoridade. O `core-plugins.json` do kit já sai com `sync: false` |
| **Vault dentro do OneDrive** | Repositório corrompido, erros estranhos do git | Mover o vault para fora de qualquer pasta sincronizada por nuvem |
| **Usar no celular** | Travamentos, repositório corrompido | Não usar. *"The Git implementation on mobile is **very unstable**!"* — o próprio autor |
| **Achar que commit é backup** | Disco morre, histórico morre junto | Commit protege contra **erro**; push protege contra **perda do computador**. São coisas diferentes |
| **`Git: CAUTION: Delete repository` / `Git: CAUTION: Discard all changes`** | Perda de trabalho | Esses dois comandos existem e são destrutivos. O aviso `CAUTION:` no nome não é decorativo |

---

## 8. Onde aprender mais

| Assunto | Link |
|---|---|
| Documentação oficial (índice) | <https://publish.obsidian.md/git-doc> |
| Início — conceitos de backup, sync e commit-and-sync | <https://publish.obsidian.md/git-doc/Start+here> |
| Instalação por sistema operacional | <https://publish.obsidian.md/git-doc/Installation> |
| Primeiros passos (repositório novo e repositório existente) | <https://publish.obsidian.md/git-doc/Getting+Started> |
| Autenticação (necessária só se você for usar push) | <https://publish.obsidian.md/git-doc/Authentication> |
| Funcionalidades e visões (source control, history, line authoring) | <https://publish.obsidian.md/git-doc/Features> |
| Repositório do plugin | <https://github.com/Vinzent03/obsidian-git> |
| Download do Git para Windows | <https://git-scm.com/download/win> |

**Documentos deste kit:**

- [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md) — por que o Obsidian Git é o único plugin do stack mínimo (seções 8 e 9)
- [`../07-vetos-e-gates.md`](../07-vetos-e-gates.md) — VETO-2, VETO-3, VETO-15, VETO-17
- [`../../obsidian/README.md`](../../obsidian/README.md) — ordem de instalação e aplicação dos `data.json`
- [`../../obsidian/gitignore-recomendado.txt`](../../obsidian/gitignore-recomendado.txt) — o que versionar e o que ignorar, linha a linha
- [`../../scripts/README.md`](../../scripts/README.md) — configuração do hook e do `vault-doctor`

---

## ❓ O que não foi verificado neste guia

1. **A página "Common Issues" da documentação oficial retorna 404.** Não há estratégia oficial publicada de resolução de conflito. O procedimento da seção 6.4 é git padrão.
2. **Não existe página "Settings" nem "Commands" na documentação publicada** — as duas URLs retornam "não existe". Os nomes de configuração e de comando deste guia foram lidos **do código-fonte do plugin** (`src/setting/settings.ts` e `src/commands.ts`, branch `master`, em 26/07/2026), não de documentação. Podem mudar numa atualização.
3. **Se o hook `pre-commit` é executado no celular.** No celular o plugin usa outra implementação de git (`isomorphic-git`); **não confirmei** se ela executa hooks. Como o kit é desktop-only, o ponto é teórico — mas não trate como resolvido.
4. **Comportamento do hook com `core.hooksPath` em caminho com espaços ou acentos.** Não testado.
5. **Se a notificação de erro do plugin mostra a mensagem completa do hook ou só a primeira linha.** O código mostra `error.message` numa notificação e corta em 100 caracteres no rodapé; **quanto do texto do hook chega ao `error.message` não foi medido em execução real.**
