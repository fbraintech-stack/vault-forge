# `obsidian/` — configuração canônica do vault

Os arquivos desta pasta são o conteúdo do `.obsidian/` de um vault novo montado com o stack recomendado do kit. Copie, troque os placeholders, aplique na ordem descrita abaixo.

**A justificativa de cada escolha está em [`docs/pt-BR/05-stack-e-plugins.md`](../docs/pt-BR/05-stack-e-plugins.md).** Este README é só o procedimento.

> ⚠️ **Pré-requisito:** Obsidian **≥ 1.12.2** desktop. O Templater exige `minAppVersion 1.12.2` e o core `bases` só existe a partir do 1.9. Abaixo disso o Templater não carrega e os arquivos `.base` abrem como texto cru.

---

## 1. Placeholders

Todo caminho que depende do seu projeto está no formato `{{NOME}}`. **Substitua os doze antes de aplicar qualquer arquivo.** Os exemplos da terceira coluna são as convenções de pasta usadas no resto do kit — adapte à árvore que você definiu.

| Placeholder | O que é | Exemplo |
|---|---|---|
| `{{SISTEMA}}` | Pasta do schema e do manual do agente | `00-Sistema` |
| `{{TEMPLATES}}` | Pasta única de templates | `00-Sistema/Templates` |
| `{{ENTIDADES}}` | Pessoas, organizações e afins | `01-Entidades` |
| `{{DOMINIO_1}}` | Primeira área temática do vault | `03-Operacoes` |
| `{{DOMINIO_2}}` | Segunda área temática | `04-Projetos` |
| `{{CONHECIMENTO}}` | Conceitos atemporais | `05-Conhecimento` |
| `{{FONTES_RAW}}` | Fontes brutas — **imutáveis** | `06-Fontes-Raw` |
| `{{DIARIO}}` | Daily notes | `07-Diario` |
| `{{CANVAS}}` | Canvases e desenhos | `08-Canvas` |
| `{{PAINEIS}}` | Arquivos `.base` | `09-Paineis` |
| `{{INBOX}}` | Captura rápida | `11-Inbox` |
| `{{REUNIOES}}` | Atas | `12-Reunioes` |

**Substituição em massa (PowerShell), a partir da raiz do kit:**

```powershell
Get-ChildItem -Path .\obsidian -Recurse -Filter *.json | ForEach-Object {
  (Get-Content $_.FullName -Raw) `
    -replace '\{\{TEMPLATES\}\}', '00-Sistema/Templates' `
    -replace '\{\{DIARIO\}\}',    '07-Diario' `
    -replace '\{\{DOMINIO_1\}\}', '03-Operacoes' |
  Set-Content $_.FullName -Encoding UTF8
}
```

> ⚠️ **Não substitua `{{DATE:...}}` nem `{{VALUE:...}}` no `quickadd/data.json`.** Não são placeholders deste kit — são **sintaxe do próprio QuickAdd** e precisam sobreviver intactos. Os regex acima só tocam os nomes da tabela; mantenha essa disciplina se escrever o seu.
>
> ⚠️ Idem para `{{date}}` no `obsidian-git/data.json` — é o token de data do Obsidian Git.

---

## 2. A regra que quebra tudo se ignorada

> **Nunca edite um `data.json` com o Obsidian aberto.**

Cada plugin mantém suas configurações **em memória** enquanto está ativo, e **regrava o arquivo ao ser desligado ou ao fechar o app**. Se você editar o JSON com o Obsidian aberto e depois fechar normalmente, o plugin sobrescreve sua edição com o que tinha em memória. Você não vê erro nenhum — a config simplesmente não pegou, e você vai passar meia hora procurando um erro de sintaxe que não existe.

**A ordem correta é sempre:** fechar (ou `Reload app without saving`) → editar → recarregar.

---

## 3. Ordem de aplicação, em etapas

A ordem importa por um motivo mecânico: um `data.json` colado **antes de o plugin existir** é ignorado; colado **com o plugin ligado** é sobrescrito.

> **Relação com as fases F0–F8 do kit.** As etapas abaixo são o detalhe mecânico da instalação do Obsidian, não um processo paralelo. Elas se encaixam dentro das fases definidas em [`docs/pt-BR/06-processo-de-setup.md`](../docs/pt-BR/06-processo-de-setup.md), que continua sendo a autoridade sobre o fluxo de criação de um vault. Numeração separada (Etapa 0–5 × F0–F8) justamente para não confundir as duas.

### Etapa 0 — Estrutura (Obsidian FECHADO)

1. Criar a pasta do vault e **toda a árvore de pastas** que os `folder_templates` referenciam.
   > **As pastas precisam existir ANTES dos folder templates.** O Templater não cria pasta — ele só casa caminho. Uma pasta faltando significa um template que nunca dispara, silenciosamente.
2. Colocar os templates em `{{TEMPLATES}}/`. Os nomes precisam bater exatamente com os do `templater-obsidian/data.json`.
3. `git init` na raiz do vault. O Obsidian Git exige um repositório já inicializado (`basePath: ""` significa "raiz do vault").
4. Copiar o `gitignore-recomendado.txt` desta pasta para `.gitignore` na raiz do vault. **Antes do primeiro commit** — senão o `workspace.json` já entra no histórico.

### Etapa 1 — Core (Obsidian ABERTO)

5. Abrir o vault → **Confiar no autor** (necessário para plugins da comunidade).
6. Configurações → *Community plugins* → **Turn on community plugins**.
7. Fechar o Obsidian e copiar: `core-plugins.json`, `daily-notes.json`, `templates.json`, `graph.json`, `app.json`, `appearance.json`, `hotkeys.json`. Reabrir.

### Etapa 2 — Instalar os plugins

8. Instalar **nesta ordem** — ela reflete dependência conceitual, não técnica:

   | # | Plugin | Por que nesta posição |
   |---|---|---|
   | 1 | **Templater** | Todo o resto pressupõe os folder templates |
   | 2 | **Linter** | Instale cedo, **mas não ative regras ainda** — ver Etapa 5 |
   | 3 | **Local REST API with MCP** | Independente |
   | 4 | **QuickAdd** | **Depois do Templater** — as choices apontam para templates que o Templater processa |
   | 5 | **Find orphaned files** | Independente |
   | 6 | **Tasks** | Registra os tipos `TQ_*` em `types.json` sozinho — não crie à mão |
   | 7 | **Advanced URI**, **Omnisearch**, **Tag Wrangler** | Independentes, a qualquer momento |
   | 8 | **Obsidian Git** | **Por último**, e só depois do `git init`. Ligado cedo demais, o primeiro auto-commit captura um vault meio-pronto. |

9. **Ative cada plugin logo após instalar** — é o toggle que grava o id em `community-plugins.json`.

### Etapa 3 — Aplicar as configurações

10. **Feche o Obsidian por completo.**
11. Copie cada `plugins/<id>/data.json` desta pasta para o `.obsidian/plugins/<id>/` do vault.
12. Reabra o Obsidian.

### Etapa 4 — Validação

| Teste | Esperado |
|---|---|
| Criar nota em `{{DOMINIO_1}}/Processos` | Nasce com o frontmatter do `Processo.md` |
| Ctrl+P → *QuickAdd: Nova Demanda* | Pede o título e cria `{{INBOX}}/YYYY-MM-DD - Titulo.md` |
| Abrir um arquivo `.base` em `{{PAINEIS}}` | Renderiza a tabela. Se abrir como texto: core `bases` desligado ou Obsidian < 1.9 |
| Digitar `- [ ] teste` e clicar no checkbox duas vezes | Vira `[/]` e depois `[x]` com data ✅ |
| Esperar 15 min, ou Ctrl+P → *Git: Commit all changes* | Aparece um commit `vault: auto-commit YYYY-MM-DD HH:mm` |

### Etapa 5 — Linter, por último e devagar

O Linter é o único plugin do stack que **edita seus arquivos em massa**. A própria documentação avisa que certas regras combinadas produzem resultados indesejados.

1. **Commite o vault inteiro.** Sem exceção.
2. Ative **só as regras de YAML**. São elas que resolvem o problema real (frontmatter divergente).
3. Rode sobre **uma pasta**, não sobre o vault. Confira o diff no git.
4. Só então rode no vault todo, e adicione outras categorias **uma de cada vez**.

---

## 4. Como recarregar um plugin depois de editar o `data.json`

Três caminhos. Escolha por conveniência — todos funcionam.

**Via CLI** (exige o Obsidian **aberto** e o CLI `obsidian` instalado):

```powershell
obsidian plugin:reload id=templater-obsidian
obsidian dev:errors
```

Com mais de um vault aberto, aponte qual:

```powershell
obsidian vault="meu-vault" plugin:reload id=quickadd
```

**Via interface** (sempre funciona, sem CLI):

- **Método A — toggle.** Configurações → *Community plugins* → desligue o toggle do plugin → ligue de novo. Ele relê o `data.json` do disco.
- **Método B — `Reload app without saving`.** Ctrl+P → *Reload app without saving*. Recarrega o Obsidian inteiro **sem gravar o estado em memória**. É o comando certo quando você acabou de editar JSON na mão — um "fechar normalmente" sobrescreveria a edição.
- **Método C — o mais seguro.** Fechar o Obsidian → editar → reabrir.

---

## 5. Inventário desta pasta

### Configurações do app

| Arquivo | Conteúdo | Placeholders |
|---|---|---|
| `core-plugins.json` | 30 core plugins. `bases: true` (obrigatório), `sync: false`, `templates: false` (o Templater assume) | — |
| `community-plugins.json` | Os 10 ids do stack, na ordem de carregamento | — |
| `daily-notes.json` | Só `folder`. **Sem a chave `template`** — decisão deliberada, ver abaixo | `{{DIARIO}}` |
| `templates.json` | Pasta e formatos do core Templates, mantido como fallback | `{{TEMPLATES}}` |
| `graph.json` | 6 grupos de cor por tag, `search` vazio | tags de exemplo |
| `app.json` · `appearance.json` · `hotkeys.json` | `{}` — literalmente vazios | — |

**Sobre `daily-notes.json` sem `template`:** se o core define um template para o diário **e** o Templater tem um folder template para a mesma pasta com `trigger_on_file_creation: true`, os dois disparam e o conteúdo sai duplicado. Este kit resolve dando a autoridade ao Templater, que tem acesso a `tp.date` e `tp.file`. **Se preferir o inverso**, remova o folder template do diário do `templater-obsidian/data.json` e adicione `"template": "{{TEMPLATES}}/Daily"` aqui. Escolha uma, nunca as duas.

**Sobre `sync: false`:** um vault, uma autoridade de sincronização. Obsidian Sync e Obsidian Git no mesmo vault são duas autoridades escrevendo os mesmos arquivos. Se você usa Sync **em vez de** git, inverta: `sync: true` e não instale o Obsidian Git.

**Sobre `graph.json`:** cosmético e opcional. As tags (`#fonte`, `#diario`, `#projeto`, `#pessoa`, `#conceito`, `#pendencia`) são **exemplos genéricos** — troque pela sua taxonomia. Note que o Obsidian avalia os grupos em ordem e **o primeiro match vence**: tag duplicada em dois grupos significa que o segundo é código morto.

### Configurações de plugin

**Extraídos de um vault real em produção** — pode copiar com confiança:

| Arquivo | Notas |
|---|---|
| `plugins/templater-obsidian/data.json` | 17 folder templates. `enable_system_commands: false` e `user_scripts_folder: ""` são **postura de segurança**, não descuido |
| `plugins/obsidian-git/data.json` | Auto-commit a cada 15 min, **push desabilitado** (`disablePush: true`) |
| `plugins/quickadd/data.json` | 4 choices de exemplo. O bloco `migrations` é **obrigatório** |
| `plugins/obsidian-tasks-plugin/data.json` | Ciclo `[ ]` → `[/]` → `[x]`, com `[-]` para cancelada |
| `plugins/dataview/data.json` | **JS desligado** nos dois flags. Só instale se precisar do escape hatch |
| `plugins/obsidian-excalidraw-plugin/data.json` | **Só as 9 chaves que importam.** Opcional |

> **Sobre o Templater:** os arrays com string vazia — `"templates_pairs": [["",""]]`, `"enabled_templates_hotkeys": [""]`, `"startup_templates": [""]`, `"ignore_folders_on_creation": [{"folder":""}]` — **não são bug.** São placeholders que o plugin espera. Removê-los pode fazer o Templater falhar ao abrir as configurações. **Copie como estão.**
>
> **Sobre o QuickAdd:** o bloco `migrations` com as 11 flags `true` é estado interno de versão. Sem ele, o plugin roda migrações no boot e **pode reescrever suas choices**. Não remova.
>
> **Sobre o Excalidraw:** o `data.json` real do plugin tem 173 chaves de topo, a maioria cache, paletas e estado de sessão. **Não copie o arquivo completo de outro vault.** Use estas 9 chaves, ou só ajuste a pasta pela interface.

**Esqueletos vazios (`{}`)** — ❓ **schema não verificado**, configure pela interface:

`plugins/obsidian-linter/data.json` · `plugins/obsidian-local-rest-api/data.json` · `plugins/omnisearch/data.json` · `plugins/find-unlinked-files/data.json` · `plugins/tag-wrangler/data.json` · `plugins/obsidian-advanced-uri/data.json`

O dossiê forense que originou este kit cobriu um vault que **não tinha esses seis plugins instalados**. Preencher os arquivos com chaves inventadas seria pior que deixá-los vazios: o plugin carregaria uma config parcialmente inválida em vez dos seus próprios defaults. **Um `{}` é seguro** — o plugin regenera os defaults na primeira execução.

> 🔒 **Caso especial: `obsidian-local-rest-api`.** Este `data.json` fica vazio **também por segurança**. O plugin gera um **token de API**, e token é credencial: não vai para o git, não vai para um kit público, não vai para um prompt. Gere o seu pela interface do plugin e mantenha-o fora do versionamento. E **não exponha a porta para fora da máquina** — nada de bind em `0.0.0.0` "só pra testar".

---

## 6. O que versionar

Ver `gitignore-recomendado.txt` nesta pasta, com a justificativa linha a linha e a marcação do que é documentação oficial e o que é consenso de comunidade.

**Resumo:** versione os arquivos de configuração — eles são o produto replicável. Ignore o estado de sessão, o cache e os binários de plugin, que só geram ruído de commit.
