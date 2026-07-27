# Templates do vault-forge

Onze tipos de página, cada um em **duas variantes**, mais o `types.yaml` que serve de contrato
entre eles e a skill `vault-lint`.

---

## Por que duas variantes de cada template

Este é o defeito mais caro do modelo original, e a razão desta pasta existir do jeito que existe.

Os templates de um vault Obsidian normalmente usam macros do plugin **Templater** como **valor**
de frontmatter:

```yaml
created: <% tp.date.now("YYYY-MM-DD") %>
```

Isso funciona perfeitamente **quando a nota é criada dentro do Obsidian**: o Templater intercepta
a criação do arquivo e resolve a macro antes de gravar.

Só que o modo de operação primário deste kit é outro: **quem cria a página é um agente de IA**,
escrevendo o arquivo direto no disco, por fora do aplicativo. Nesse caminho o Templater nunca
roda. A macro é gravada **literalmente**, e o estrago é em cascata:

1. o frontmatter fica inválido — `created` deixa de ser uma data e vira uma string com aspas,
   parênteses e `%`;
2. os painéis `.base` **não conseguem ordenar nem filtrar por data**;
3. o `vault-lint` acusa a página na verificação 5e, e ela precisa ser corrigida à mão;
4. em vaults grandes, isso acontece em dezenas de páginas antes de alguém perceber.

### A solução

Cada tipo existe em dois arquivos, com papéis explícitos:

| Arquivo | Quem usa | O que tem no lugar da data |
|---|---|---|
| `Nome.md` | **humano**, criando a nota dentro do Obsidian | macro Templater: `<% tp.date.now("YYYY-MM-DD") %>` |
| `Nome.agent.md` | **agente de IA**, escrevendo o arquivo direto | placeholder literal: `YYYY-MM-DD` |

O agente lê a variante `.agent.md`, **substitui `YYYY-MM-DD` pela data real** e `{{titulo}}` pelo
nome da página, remove o comentário de instruções do rodapé e grava. Nada de macro, nada de
frontmatter quebrado.

> **Regra para o agente:** nunca copie um `.md` (variante humana) para criar uma página.
> Se você encontrar `<%` no arquivo que está prestes a gravar, você pegou o template errado.
> A verificação 7 do `vault-schema` e a 5e do `vault-lint` existem justamente para pegar isso.

---

## Os arquivos

| Tipo | Variante humana | Variante agente | Pasta de destino padrão |
|---|---|---|---|
| `daily` **(núcleo)** | `Daily.md` | `Daily.agent.md` | `07-Diario/` |
| `fonte` | `Fonte.md` | `Fonte.agent.md` | `06-Fontes-Raw/` |
| `reuniao` | `Reuniao.md` | `Reuniao.agent.md` | `12-Reunioes/` |
| `pessoa` | `Pessoa.md` | `Pessoa.agent.md` | `02-Pessoas/` |
| `organizacao` | `Organizacao.md` | `Organizacao.agent.md` | `01-Organizacoes/` |
| `projeto` | `Projeto.md` | `Projeto.agent.md` | `04-Entregas/Projetos/` |
| `processo` | `Processo.md` | `Processo.agent.md` | `03-Operacoes/Processos/` |
| `conceito` | `Conceito.md` | `Conceito.agent.md` | `05-Conhecimento/` |
| `demanda` | `Demanda.md` | `Demanda.agent.md` | `11-Inbox-Demandas/` |
| `decisao` | `Decisao.md` | `Decisao.agent.md` | `05-Conhecimento/Decisoes/` |
| `resumo-semana` | `Resumo-Semana.md` | `Resumo-Semana.agent.md` | `07-Diario/Resumos/` |

> **`daily` é núcleo irredutível** (`nucleo: true` no `types.yaml`). Existe em todo vault gerado
> por este kit, inclusive no mínimo, e **não é derivado da entrevista** — a entrevista define o
> conteúdo e o ritmo do registro, nunca a existência do diário. Ver `docs/pt-BR/02-arquitetura.md` §3.1.

`types.yaml` — o contrato: para cada tipo, a pasta, os campos obrigatórios, os opcionais e o
vocabulário fechado de `status`. É o arquivo que o `vault-lint` consome na verificação 5.

### Template de documento — não é um tipo de página

| Arquivo | Gera | Público |
|---|---|---|
| `Manual-de-Uso.agent.md` | `<zona de schema>/Manual de Uso.md` | o **humano** dono do vault |

O manual é o par do `AGENTS.md`: um diz ao agente o que ele pode fazer, o outro diz à pessoa o
que digitar. Ele é **parametrizado pelo contrato da entrevista** (pastas, tipos, plugins,
operações, cadência e política de git variam por vault) e é gerado na fase F4 pela skill
`vault-schema` — ver a seção *"o manual do humano"* naquela skill.

> Ele **não entra no `types.yaml`** e **não conta** para a pós-condição
> `count(types) == count(templates)` da F4. Não existe variante humana (`.md`): ninguém cria
> um manual dentro do Obsidian a partir dele.

---

## Placeholders da variante `.agent.md`

| Placeholder | Substituir por |
|---|---|
| `YYYY-MM-DD` | a data real, no formato ISO (`2026-03-16`) |
| `YYYY-W##` | a semana ISO com dois dígitos (`2026-W12`) |
| `{{titulo}}` | o nome da página, igual ao nome do arquivo sem `.md` |
| `{texto entre chaves simples}` | conteúdo real, ou apague a linha |

Chaves simples (`{assim}`) marcam **prosa a escrever**, não variáveis a interpolar. Se você não
tem a informação, apague a linha em vez de preencher com suposição — página com dado inventado é
pior que página incompleta, porque o `vault-contexto` vai tratar aquilo como fato.

---

## Instalação num vault

Copie os **dois** conjuntos para `00-Sistema/Templates/` e o `types.yaml` para `00-Sistema/`.

**Windows (PowerShell):**
```powershell
Copy-Item .\templates\*.md   -Destination .\00-Sistema\Templates\
Copy-Item .\templates\types.yaml -Destination .\00-Sistema\
```

**Unix:**
```bash
cp templates/*.md 00-Sistema/Templates/
cp templates/types.yaml 00-Sistema/
```

Depois, no Obsidian: Configurações → Templater → `Template folder location` =
`00-Sistema/Templates`. As variantes `.agent.md` ficam visíveis na lista do Templater e isso é
esperado — basta não usá-las manualmente. Se preferir escondê-las do menu, mova-as para
`00-Sistema/Templates/agent/` e ajuste o caminho nas skills.

---

## Convenções válidas para todos os templates

- **Frontmatter mínimo em toda página:** `type`, `status`, `tags`, `created`, `updated`.
- **Datas sempre `YYYY-MM-DD`.**
- **Wikilink dentro de frontmatter vai entre aspas:** `owner: "[[Ana Ribeiro]]"`,
  `participantes: ["[[Ana Ribeiro]]", "[[Bruno Salles]]"]`.
- **Nome de arquivo sem acento** (o conteúdo é acentuado; o nome não) — compatibilidade com
  URLs, git e linha de comando.
- **`updated` muda toda vez que a página muda.** É o campo que o `vault-lint` usa para detectar
  afirmações desatualizadas.
- **Callouts têm semântica fixa:** `> [!info]` identificação · `> [!warning]` divergência ou
  risco · `> [!success]` decisão tomada · `> [!todo]` status atual · `> [!question]` pauta ·
  `> [!quote]` texto literal de fonte.
- **Tasks:** `- [ ] **[[Responsável]]** — ação 📅 YYYY-MM-DD ⏫`
  (`📅` prazo · `⏫` alta · `🔼` média · `🔽` baixa).

---

## Adicionar um tipo novo

Não edite o `types.yaml` na mão. Use a skill **`vault-schema`** — ela valida os efeitos
colaterais que passam despercebidos: template faltando, ícone ausente no painel `.base`, campo
obrigatório que nenhuma página existente tem, e status removido que ainda está em uso.
