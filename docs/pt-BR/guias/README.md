# Guias de uso dos plugins

> **O que esta pasta é.** Um guia por plugin, escrito para **quem vai usar o vault**, não para quem o instala.
> **O que ela não é.** A justificativa das escolhas — isso está em [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md). E o procedimento de instalação canônico, com a ordem exata e os arquivos de configuração, está em `obsidian/README.md`.

Cada guia segue a mesma estrutura: **para que serve neste vault · instalar · configurar · primeiros usos · como se conecta ao vault · armadilhas · onde aprender mais**. Todos abrem com os atalhos de teclado que o guia usa e fecham com um **troubleshooting por sintoma** — organizado pelo que você viu, não pela causa.

---

## Os guias

### Criação e trabalho diário — o que você usa toda semana

| Guia | `id` do plugin | Em uma linha | Veredito no kit |
|---|---|---|---|
| [**Templater**](templater-obsidian.md) | `templater-obsidian` | Faz cada nota **nascer com o frontmatter certo** conforme a pasta em que foi criada | ✅ Essencial |
| [**Tasks**](obsidian-tasks-plugin.md) | `obsidian-tasks-plugin` | Dá **prazo, prioridade e recorrência** às pendências — e as lê todas juntas num painel | ✅ Essencial |
| [**QuickAdd**](quickadd.md) | `quickadd` | A **porta de entrada rápida**: um atalho cria a nota na pasta certa, com o template certo | 🔵 Recomendado |
| [**Excalidraw**](obsidian-excalidraw-plugin.md) | `obsidian-excalidraw-plugin` | Guarda **diagramas dentro do vault**, versionados e linkáveis, em vez de imagem morta | ✅ Essencial |

### Infraestrutura — o que roda por baixo

| Guia | `id` do plugin | Em uma linha | Veredito no kit |
|---|---|---|---|
| [**Obsidian Git**](obsidian-git.md) | `obsidian-git` | O **desfazer** do vault: auto-commit local do trabalho do agente | ✅ Essencial |
| [**Linter**](obsidian-linter.md) | `obsidian-linter` | Normaliza Markdown e frontmatter — ⚠️ **edita arquivos em massa** | ✅ Essencial |
| [**Local REST API with MCP**](obsidian-local-rest-api.md) | `obsidian-local-rest-api` | Deixa o agente operar **dentro** do Obsidian — 🔒 gera credencial | ✅ Essencial |
| [**Advanced URI**](obsidian-advanced-uri.md) | `obsidian-advanced-uri` | Ponte `obsidian://` para automação externa | 🔵 Recomendado |

---

## Ordem recomendada para quem nunca usou Obsidian

Leia **um por vez, e use por alguns dias antes de passar ao próximo.** Instalar os quatro numa tarde é a forma mais rápida de não aprender nenhum — e de não saber qual deles quebrou quando algo quebrar.

### Passo 0 — Antes de qualquer guia

Aprenda os quatro atalhos que fazem o Obsidian funcionar. Eles se repetem em todos os guias:

| Atalho | O que faz |
|---|---|
| **Ctrl+P** | Abre a **paleta de comandos** — daqui se roda tudo, digitando o nome do comando |
| **Ctrl+O** | Abre uma nota **pelo nome** |
| **Ctrl+,** (vírgula) | Abre as **configurações** |
| **Ctrl+E** | Alterna entre **editar** e **ler** a nota |

> Se você aprender só um, aprenda o **Ctrl+P**. Todo comando deste conjunto de guias começa por ele.

### Passo 1 — [Templater](templater-obsidian.md)

**Leia primeiro, sem exceção.** É o plugin de que todos os outros dependem conceitualmente: ele define o que acontece quando uma nota nasce. Sem entender isso, os problemas dos outros três parecem mágica.

Guarde duas coisas deste guia: **onde a nota nasce decide se o template aplica** (seção 3.2), e **a caixa que ensina a abrir a daily de ontem** (seção 5) — porque o kit não instala plugin de calendário e essa instrução não existe em nenhum outro lugar.

### Passo 2 — [Tasks](obsidian-tasks-plugin.md)

O segundo porque é o que mais muda o **uso diário** do vault, e porque a sintaxe (`📅 2026-08-14 ⏫`) aparece já no template do diário — ou seja, você vai esbarrar nela no primeiro dia, queira ou não.

Comece pelo Uso 3 do guia: o **formulário visual** (`Ctrl+P` → *Tasks: Create or edit task*) evita decorar emoji nenhum.

### Passo 3 — [QuickAdd](quickadd.md)

O terceiro porque **depende do Templater** (as *choices* apontam para os mesmos templates) e porque só faz sentido quando a criação de nota já está incomodando. Antes disso, é ferramenta procurando problema.

Atenção ao Uso 1 do guia: as *choices* do kit **não aparecem na paleta** até você ligar o raio (⚡). É o degrau que trava quase todo mundo.

### Passo 4 — [Excalidraw](obsidian-excalidraw-plugin.md)

O último porque é o mais independente: nada mais no vault depende dele. Instale **na primeira vez que você for explicar uma ligação entre coisas e a lista não der conta**.

Uma advertência que vale ler **antes** de instalar: **crie a pasta de destino primeiro** (seção 3.2 do guia). É a armadilha que já quebrou um vault de verdade, e ela falha em silêncio.

### E os guias de infraestrutura?

Eles seguem uma lógica diferente: **você configura uma vez e esquece.** Duas orientações de leitura:

- **[Obsidian Git](obsidian-git.md) — leia junto com o Passo 1**, não depois. Ele é a rede de segurança de tudo que os outros fazem: sem histórico, um erro do agente ou do Linter é irreversível.
- **[Linter](obsidian-linter.md), [Local REST API](obsidian-local-rest-api.md) e [Advanced URI](obsidian-advanced-uri.md)** — leia quando for ligar cada um. Os dois primeiros têm avisos sérios logo no topo (edição em massa e credencial); o terceiro só faz sentido se você já tiver uma automação externa esperando por ele.

---

## O que estes guias assumem

- **Obsidian ≥ 1.12.2, desktop.** É o piso do stack — o Templater exige `minAppVersion 1.12.2` e os painéis `.base` só existem a partir do 1.9.
- **Os plugins já instalados na ordem do kit.** Ver `obsidian/README.md`, Etapa 2. A ordem é: Templater → Linter → Local REST API → QuickAdd → Find orphaned files → Tasks → Excalidraw → (independentes) → Obsidian Git por último.
- **Os arquivos `data.json` do kit já aplicados**, com os placeholders `{{...}}` substituídos.
- **Uma regra que vale para os quatro:** *nunca edite um `data.json` com o Obsidian aberto.* O plugin regrava o arquivo do que tem em memória ao fechar, e sua edição some **sem erro nenhum**. Fechar → editar → reabrir.

---

## Onde continuar

| Preciso de | Documento |
|---|---|
| Entender **por que** cada plugin foi escolhido (e quais foram descartados) | [`../05-stack-e-plugins.md`](../05-stack-e-plugins.md) |
| **Instalar** o vault do zero, na ordem certa | `obsidian/README.md` |
| As **convenções de escrita** que o conteúdo precisa respeitar | [`../04-convencoes.md`](../04-convencoes.md) |
| As **armadilhas gerais** do vault (não só de plugin) | [`../08-armadilhas.md`](../08-armadilhas.md) |
| Como os **templates** funcionam, e por que existem em duas variantes | `templates/README.md` |
| O que se **pede ao agente** (`*ingest`, `*query`, `*lint`…) | [`../03-operacoes.md`](../03-operacoes.md) |
