---
title: Armadilhas — matriz de riscos da replicação
tipo: doc-riscos
publico-alvo: agente de IA que replica o kit em um projeto novo
---

# 08 — Armadilhas: matriz de riscos e contra-mecanismos

> Este documento cataloga os modos de falha de **replicar** um vault mantido por LLM em um
> projeto novo. Cada risco traz um **contra-mecanismo executável** — comando, hook ou check.
> Risco sem contra-mecanismo executável não entra nesta lista; vira texto de blog.

Notação: `P` = probabilidade, `I` = impacto, ambos de 1 a 5.

---

## 1. Os três que matam o kit

Se houver tempo para blindar apenas três, são estes. Os três produzem **a mesma ilusão**: um
vault que parece pronto, parece governado e parece verdadeiro — e não é nenhuma das três
coisas. É contra essa ilusão que existe o `vault-doctor`.

---

### R01 · Cópia por imitação — copiar a árvore em vez de derivá-la · P5 I5

**O que acontece.** O operador olha um vault-exemplo bonito, copia a árvore de pastas, os
templates e o `AGENTS.md`, troca dois nomes, e declara instalado. Pula a entrevista inteira —
ou faz uma entrevista decorativa cujas respostas não alteram nada, porque a estrutura já foi
decidida antes de perguntar.

**Por que é fatal.** A árvore de pastas é a única parte do sistema que **codifica o modelo
mental do dono**. Copiada, ela codifica o modelo mental de outra pessoa. O vault fica
tecnicamente correto e humanamente inútil: o dono não sabe onde as coisas vão, então não põe
nada; o agente segue um schema que não corresponde ao trabalho real; e em três semanas é uma
pasta morta com boa aparência.

Pior: a cópia importa também as **decisões contingentes** do original. Aquele vault tinha 11
pastas porque aquele dono tinha três organizações e duas frentes. O novo dono tem um projeto
só, e herda 11 pastas das quais 8 nunca receberão um arquivo — o que aciona os `WARN` de pasta
vazia até alguém desligar o doctor por ruído.

**Contra-mecanismo (executável):**

| # | Mecanismo | Verificação |
|---|---|---|
| 1 | **O kit não distribui vault de exemplo copiável.** Distribui gerador + roteiro de entrevista. Não existe pasta `exemplo/` para arrastar | ausência é verificável: `test ! -d exemplo/` |
| 2 | A árvore é **gerada** de `02-contrato.yaml`, que é derivado de `01-entrevista.yaml` | F3 falha se o contrato não existir |
| 3 | Todo componente da estrutura carrega `origem` com **citação literal** da fala do dono — não com ID de pergunta | `vault-doctor --check=origem-citacao`: componente com `origem` sem `citacao` não vazia reprova |
| 4 | Teto de densidade de default: `count(origem == default) / count(componentes) > 0,30 ⇒ modo mínimo obrigatório` | check em F2. Um vault majoritariamente inferido é um vault genérico com aparência de personalizado — o pior produto possível deste kit |
| 5 | `C07` reprova pasta de topo fora do contrato (nos dois sentidos) | `vault-doctor --check=drift` |

**Vetos/gates:** VETO-1, VETO-11, G1.

> **Regra de ouro:** se você consegue instalar o kit sem falar com o dono, o kit está quebrado.

---

### R05 · O LLM preenche o vault de plausibilidade · P4 I5

**O que acontece.** Na ausência de fonte, o modelo gera a página mesmo assim. Datas
verossímeis, números redondos, nomes de processos que "fazem sentido", relações entre
entidades que soam corretas. Nada disso veio de lugar nenhum.

**Por que é o modo de falha mais destrutivo.** Porque o resultado *parece bom*. Uma página
mal formatada é detectada em segundos; uma página bem escrita e falsa entra no índice, é lida
por consultas futuras, vira insumo de outras páginas, e o erro se propaga com juros. Seis
meses depois ninguém consegue distinguir o que veio de fonte do que veio de inferência — e o
vault, cuja função inteira é ser memória confiável, passa a ser um gerador de confiança
injustificada.

**Contra-mecanismo (executável):**

| # | Mecanismo | Verificação |
|---|---|---|
| 1 | **Heurística automática:** página de wiki com zero links para a zona imutável **e** contendo padrões de fato duro (valores monetários, percentuais, datas, nomes próprios não linkados) | `C20` / `vault-lint --check=unsourced` |
| 2 | **Regra declarada:** o `AGENTS.md` obriga o agente a registrar, na entrada de ingest do `log.md`, a fonte de cada afirmação gravada | auditável por leitura do log; cruzamento em `C17` |
| 3 | **Três saídas, nenhuma delas "deixa assim":** citar a fonte, rebaixar a hipótese com marcação explícita, ou apagar | `VETO-7` bloqueia o commit |
| 4 | **Seed obrigatório com fonte real do dono.** Fonte fictícia de demonstração não satisfaz | `VETO-14` / `C-seed` |
| 5 | **Página de seed declara `conteudo_origem ∈ {citacao, fonte_raw, vazio}`.** Nenhuma primeira página do vault nasce de memória de conversa | check em F2 |

**Vetos/gates:** VETO-7, VETO-14, G5.

> A heurística pega o desleixo. A regra declarada pega o resto. Nenhuma das duas sozinha basta —
> por isso este veto é o único **duplo** do kit.

---

### R03 · Clone em máquina nova sem `core.hooksPath` · P5 I5

**O que acontece.** O vault é clonado numa segunda máquina — ou por outra pessoa, ou pelo
mesmo dono no notebook. `git clone` **não traz configuração local**. `core.hooksPath` é config
de repositório local, não versionada. A cópia nova roda com **zero vetos**.

**Por que é fatal — e por que é o pior dos três.** Porque não há sintoma. Todos os arquivos
estão lá: `.githooks/pre-commit` existe, `AGENTS.md` anuncia os vetos, `vetos.yaml` lista os
executores. Tudo *parece* instalado. Só que nenhum hook é invocado, e o dono commita
tranquilamente escrita na zona imutável, template quebrado e página sem fonte — durante
semanas — convicto de estar protegido.

Quando alguém finalmente roda o doctor, o estrago já está distribuído pelo histórico.

**Contra-mecanismo (executável):**

| # | Mecanismo | Verificação |
|---|---|---|
| 1 | **Script de bootstrap obrigatório** (`githooks/install.ps1` / `install.sh`) que configura `core.hooksPath` **e relê a configuração** para confirmar (read-back) | o próprio script sai com exit ≠ 0 se o read-back não bater |
| 2 | `C08` no doctor: `git config core.hooksPath` aponta para o caminho do kit **e** o hook existe **e** é executável | `vault-doctor --check=hooks` — severidade `FAIL` |
| 3 | O doctor é executado no `post-checkout` e **falha ruidosamente** na primeira operação após um clone sem hooks | hook `post-checkout` instalado pelo bootstrap |
| 4 | `C13` audita commits que não passaram pelo hook e reporta `FAIL` até haver justificativa | `vault-doctor --check=bypass-audit` |
| 5 | O `README` do vault abre com a linha de instalação dos hooks — não enterrada na seção 7 | verificável por regex no README gerado |

**Vetos/gates:** VETO-2, G4.

> Depender de o operador lembrar de rodar `git config core.hooksPath` é garantir que metade
> das cópias fica sem veto. **A instalação do enforcement precisa ser um comando, e esse
> comando precisa se auto-verificar.**

---

## 2. Matriz completa de riscos

| # | Risco | P | I | Contra-mecanismo executável | Veto/Gate |
|---|---|:-:|:-:|---|---|
| **R01** | **Cópia por imitação** — copiar a árvore em vez de derivá-la da entrevista | 5 | 5 | Kit não distribui vault copiável; árvore gerada do contrato; `origem` com citação literal; teto de 30% de default; `C07` | VETO-1, VETO-11, G1 |
| **R02** | Templates quebrados na via LLM (macro de template como valor de frontmatter) | 4 | 5 | `VETO-4(d)` bloqueia macro em valor; `vault-new <tipo> <nome>` cria página sem depender da UI | VETO-4, G2 |
| **R03** | **Clone sem `core.hooksPath`** — cópia roda sem veto e ninguém percebe | 5 | 5 | `install.sh`/`install.ps1` com read-back; `C08`; doctor no `post-checkout`; `C13` | VETO-2, G4 |
| **R04** | Zona imutável poluída no dia 1 (tudo vai para raw, inclusive rascunho) | 4 | 4 | Entrevista força a distinção "chega pronto × amadurece"; `VETO-3` com porta de migração auditada evita o bypass reflexo | VETO-3 |
| **R05** | **LLM preenche de plausibilidade** — páginas convincentes e sem lastro | 4 | 5 | `VETO-7` duplo (heurística `C20` + regra de declaração de fonte); seed com fonte real | VETO-7, VETO-14, G5 |
| **R06** | Entrevista abreviada por pressa ("depois a gente ajusta") | 5 | 4 | `VETO-1` com lista de strings de bloqueio; F2 não abre com campo vazio; nenhuma pasta criada antes | VETO-1 |
| **R07** | Retrabalho de taxonomia no meio da instalação, deixando metade do vault no schema velho | 3 | 5 | F2 é ponto de não-retorno; mudança ⇒ `ABORTED` + run novo. Vault híbrido nunca chega a existir | VETO-8 |
| **R08** | Configs de UI perdidas: escritas com o app aberto, sobrescritas ao fechar | 4 | 3 | `app_closed_at` antes da escrita; reload confirmado; read-back comparando lido × pretendido | VETO-5, VETO-13 |
| **R09** | Abandono na semana 3 — vault instalado, ninguém ingere nada | 4 | 4 | `C17` (fonte depositada e não ingerida); `C16` (rascunho velho); `--stats` medindo razão consulta/ingest; `criterio_de_sucesso` reavaliado formalmente | G6 |
| **R10** | Vetos decorativos — kit replicado com vetos em prosa por preguiça de implementar executor | 4 | 5 | `VETO-10` + `G4` (cobertura) + teste adversarial obrigatório em F5. Veto não testado = veto inexistente | VETO-10, G4 |
| **R11** | Deriva do `AGENTS.md` — vault evolui, manual não; o próximo agente opera errado | 5 | 4 | `C07`/`C02` (drift) no `pre-commit`; evolução de schema como ciclo forward obrigatório; **G7 re-executável a qualquer momento** | VETO-11, G7 |
| **R12** | Automação silenciosa quebrada — auto-commit falha dentro do plugin, ninguém vê | 3 | 4 | Doctor checa "último commit há mais de X" e divergência com o remoto; nenhuma automação sem log em arquivo | VETO-9 |
| **R13** | Bypass normalizado — `--no-verify` vira hábito ao primeiro atrito | 4 | 5 | Todo veto tem caminho legítimo documentado; `C13` audita commits sem hook e reporta `FAIL` até haver justificativa em `log.md` | VETO-15 |
| **R14** | Ferramenta acoplada — o kit assume um app específico e morre em quem usa outro editor ou só CLI | 3 | 3 | `superficie_ui` é campo da entrevista; F6 é condicional; nenhum veto ou script do núcleo depende da UI | — |
| **R15** | Sobrecarga de tipos — entrevista gera 25 tipos, 25 templates, e nada é preenchido | 3 | 3 | Limite duro de 3–15 tipos em F1; tipo novo depois entra por ciclo de evolução, com custo visível | VETO-1 |
| **R16** | Colisão em brownfield — o kit sobrescreve arquivo existente do projeto | 2 | 5 | F0 classifica `BROWNFIELD` ⇒ modo `ADITIVO`; colisão de caminho aborta o run **antes** de escrever | VETO-3 |
| **R17** | Dado sensível na zona imutável sem possibilidade de expurgo | 2 | 5 | Contrato define política de expurgo **antes** do primeiro ingest: expurgo é migração de zona auditada, nunca `--no-verify` | VETO-3, VETO-16 |
| **R18** | Multi-agente inconsistente — modelos diferentes interpretam o `AGENTS.md` de formas diferentes | 4 | 3 | Regras em forma imperativa e verificável, nunca aspiracional; a verificação final é sempre o `vault-doctor`, não a leitura do modelo; **G7 executado com modelo diferente do que instalou** | G7 |

---

## 3. Armadilhas de configuração observadas em um vault real em produção

As anteriores são riscos de processo. Estas são defeitos concretos, encontrados em auditoria
de um vault que já operava havia meses. Nenhum deles impedia o sistema de funcionar — todos
degradavam a confiança nele.

---

### A1 · Template de diário aplicado em duplicata

**O defeito.** O mesmo template de nota diária estava configurado em **dois** mecanismos ao
mesmo tempo: no plugin de notas diárias (campo de template) **e** numa regra de template por
pasta apontando para a mesma pasta de diário. Ao criar a nota do dia, os dois disparavam. O
resultado era um arquivo com o cabeçalho duplicado, às vezes com dois blocos de frontmatter —
o que torna o arquivo inválido para qualquer parser de YAML e o remove silenciosamente de toda
consulta que filtra por metadado.

**Por que ninguém percebe.** A nota "funciona": abre, escreve, salva. Só o parser reclama, e o
parser não fala com ninguém enquanto não existir lint.

**Contra-mecanismo:**
- Regra de contrato: **uma pasta é destino de no máximo um mecanismo automático de template.**
- Check de F6: para cada pasta, contar quantas fontes de automação a referenciam; `> 1` reprova.
- Check de runtime: página com mais de um bloco `---` de abertura de frontmatter ⇒ `FAIL` em `C03`.

---

### A2 · Dois plugins de template colidindo na mesma pasta

**O defeito.** Um plugin de captura rápida e o plugin de template por pasta estavam ambos
configurados para agir na mesma pasta, com templates diferentes. Qual dos dois vencia dependia
da ordem de carregamento e do caminho pelo qual o usuário criou o arquivo — atalho, comando ou
clique. O mesmo tipo de nota nascia com dois formatos distintos, aleatoriamente.

**Por que é caro.** Quebra a premissa de que "todo arquivo do tipo X tem os campos Y". Um lint
escrito contra essa premissa passa a acusar falso positivo em metade dos arquivos, e a resposta
natural do operador é afrouxar o lint — que é como o enforcement morre.

**Contra-mecanismo:**
- Mesma regra de A1: uma pasta, um mecanismo.
- O contrato registra, por pasta, **qual** mecanismo é o dono e qual template ele usa.
- `vault-lint --templates` roda contra `types.yaml`, não contra o que o plugin acha — a fonte
  da verdade é o manifesto, e divergência aparece como `FAIL`, não como exceção tolerada.

---

### A3 · Arquivo de estado da interface versionado

**O defeito.** O arquivo de layout/estado da UI (posição de painéis, abas abertas) estava
sendo commitado. Ele muda a cada abertura do app. Efeitos:

- Todo `git status` aparece sujo, mesmo sem trabalho feito — e "sujo é normal" é o começo do
  fim de qualquer disciplina de commit.
- Auto-commit periódico produz dezenas de commits que não contêm conhecimento nenhum,
  poluindo o histórico que deveria ser a memória institucional do vault.
- Sincronizar entre duas máquinas gera conflito de merge em um arquivo que ninguém quer
  resolver.

**Contra-mecanismo:**
- `.gitignore` gerado em F3 já ignora os arquivos de estado de UI declarados no contrato.
- `C14` (`WARN`): `git check-ignore` confirma que cada um está ignorado.
- Se o arquivo já foi commitado: `git rm --cached <arquivo>` + entrada em `log.md`. Remover do
  índice sem apagar do disco é a operação certa, e ela precisa estar escrita no `AGENTS.md`.

---

### A4 · Templates órfãos

**O defeito.** Existiam templates na pasta de templates que nenhum tipo do vault usava —
sobras de reorganizações anteriores. E o inverso: tipos declarados no manual sem template
correspondente.

**Por que importa.** Um agente que precisa criar uma página do tipo X e encontra três
templates plausíveis escolhe um por semelhança de nome. Escolha por semelhança é adivinhação,
e adivinhação em F4 vira frontmatter inválido em F7.

**Contra-mecanismo:**
- `count(types) == count(templates)` é pós-condição binária de F4.
- Todo template declara `type` presente em `types.yaml` — `VETO-4(c)`.
- Todo tipo de `types.yaml` mapeia para exatamente um template — check de F2/F4.
- Template não referenciado por nenhum tipo ⇒ `FAIL` em `C02`, não `WARN`. Órfão é dívida, e
  dívida que só gera aviso nunca é paga.

---

### A5 · Busca salva no arquivo de configuração do grafo

**O defeito.** O arquivo de configuração da visualização de grafo continha uma consulta salva
com termos de um trabalho pontual — um filtro que fazia sentido numa tarde específica e ficou
ali. Efeitos: o grafo abre filtrado por default e mostra uma fração do vault, dando ao dono
(e a qualquer agente que peça uma captura de tela) a impressão de que o vault é menor e mais
esparso do que é.

**Por que entra nesta lista.** É o exemplo mais puro de **estado efêmero congelado como
configuração**. A mesma classe de defeito de A3, com sintoma diferente: em vez de sujar o
diff, mente sobre o conteúdo.

**Contra-mecanismo:**
- O contrato distingue **configuração** (versionada, declarada, com valor pretendido conhecido)
  de **estado** (ignorado pelo git). Arquivo de visualização de grafo é estado.
- Se for versionado por escolha, o valor pretendido vai para o contrato e o read-back de F6
  compara o arquivo com esse valor — filtro sobrando aparece como divergência.
- Regra geral, aplicável a qualquer app: **arquivo que o app reescreve sozinho ao fechar é
  estado, não configuração.** Se você não consegue declarar o valor pretendido dele no
  contrato, ele não deve estar no git.

---

### A6 · Log monolítico sem rotação

**O defeito.** Um único arquivo de log append-only, misturando todos os tipos de entrada,
passou de mil linhas em dois meses. É a memória institucional do vault, e já ultrapassou o
tamanho em que um agente o lê por inteiro — na prática ele passa a ser lido por amostragem, e a
memória vira aleatória.

**Contra-mecanismo:**
- Rotação por período definida no contrato (`log/<periodo>.md` + índice de log), automatizada.
- `C19` (`WARN`): contagem de linhas acima do limite configurado.
- A rotação é `append` + criação de arquivo novo — nunca edição do anterior, o que preservaria
  `VETO-15`.

---

### A7 · Automação de commit sem visibilidade de falha

**O defeito.** Auto-commit periódico rodando dentro do app de notas, com push desabilitado.
Quando o `pre-commit` dispara e bloqueia, a falha acontece **dentro do plugin** — o dono não vê
terminal. O resultado é um vault que *acha* que está commitando e não está, com um push manual
que ninguém lembra de fazer.

**Contra-mecanismo:**
- Se auto-commit estiver ligado no contrato, o `vault-doctor` ganha check obrigatório de
  "último commit há mais de X" e de divergência com o remoto.
- **Automação silenciosa exige alarme externo.** A automação que não pode falhar ruidosamente
  precisa de um vigia que possa.

---

### A8 · Captura passiva sem limite nem desligamento

**O defeito.** Um modo de captura automática gravava no diário tudo que o modelo considerasse
"factualmente relevante", sem perguntar. Sem filtro, sem teto, sem comando de desligar, e sem
critério verificável de "relevante" — ou seja, escrita não-supervisionada com o julgamento do
modelo definindo o gatilho. O próprio log registrava a intenção de "avaliar em uma semana se
precisa de filtro"; a avaliação nunca aconteceu.

**Contra-mecanismo:**
- Captura passiva é **opt-in** no contrato, nunca default.
- Comando explícito de desligar, documentado no `AGENTS.md`.
- Teto diário de entradas.
- **Drenagem obrigatória:** item capturado e não processado após N dias vira `WARN` (`C16`).

---

### A9 · Caminho de plugin apontando para pasta que não existe

**O defeito.** No `data.json` do Excalidraw, `templateFilePath` apontava para
`Excalidraw/Template.excalidraw` — **uma pasta que não existia naquele vault** (os desenhos iam
para `08-Canvas`, conforme a chave `folder`). Era resto do default de fábrica, nunca revisado.
Consequência: a criação de desenho quebrava, e a mensagem de erro não apontava a causa.

**Por que é a mesma família da A4 (templates órfãos).** Config de plugin guarda **caminho em
texto**, e texto não é verificado por ninguém até alguém usar a função. Um caminho errado no
JSON é indistinguível de um caminho certo — até falhar.

**Contra-mecanismo:**
- **Pasta antes do plugin.** Toda pasta de destino (`{{CANVAS}}` para o Excalidraw,
  `{{TEMPLATES}}` para o Templater) existe **antes** de o plugin ser ativado.
- **Campo vazio é melhor que campo errado.** O kit distribui `templateFilePath: ""`,
  `cropFolder: ""` e `annotateFolder: ""`: vazio cai no default do plugin; caminho errado quebra
  em silêncio. Só preencha depois de o arquivo existir.
- **Teste de fumaça na validação:** criar um desenho e conferir que ele nasceu na pasta certa
  (Etapa 4 do `obsidian/README.md`).

---

## 4. Regra final

Três padrões atravessam todas as armadilhas acima:

1. **O que não é verificado, não existe.** Vale para veto, para gate, para configuração de
   plugin e para a afirmação "está instalado".
2. **O que parece pronto é mais perigoso que o que parece quebrado.** Cópia por imitação,
   invenção plausível e clone sem hooks compartilham exatamente esta propriedade — e são os
   três que matam o kit.
3. **Veto sem porta de saída ensina o usuário a desligar o veto.** Toda regra deste kit tem
   um caminho legítimo e auditado para a operação que ela bloqueia. Quando não tiver, ela
   será bypassada — e o bypass vira hábito na primeira semana.
