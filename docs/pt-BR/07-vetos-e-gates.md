---
title: Vetos, gates e checklists de validação
tipo: doc-controles
publico-alvo: agente de IA que instala, audita ou opera um vault Memex
---

# 07 — Veto conditions, gates de qualidade e checklists

> **Regra que rege este documento:** todo veto é **executável** ou não existe.
> Veto escrito em prosa é decoração — e decoração que se apresenta como controle é pior que
> ausência de controle, porque o dono do vault acredita estar protegido.

---

## 1. Anatomia de um veto

Cada `VETO-n` declara quatro coisas, sempre nesta ordem:

| Campo | O que responde |
|---|---|
| **Gatilho** | O que dispara o veto (condição observável) |
| **Bloqueia** | O que exatamente para de acontecer |
| **Resolução** | A única saída válida — e ela **sempre existe** |
| **Executor** | O comando que verifica. Sem isto, não é veto |

Todo veto ativo tem entrada correspondente em `<schema>/vetos.yaml` com o comando executor.
A cobertura é medida pelo gate **G4**.

**Todo veto precisa de porta de saída legítima.** Um veto que só sabe dizer "não" é
bypassado na primeira colisão real, e bypass normalizado é veto morto. Em um vault real em
produção, o único veto executável do sistema foi burlado com `--no-verify` **na mesma semana
em que entrou**, porque a operação legítima que ele bloqueou não tinha caminho previsto.

---

## 2. As veto conditions

### VETO-1 — Entrevista incompleta

- **Gatilho:** qualquer campo obrigatório de `01-entrevista.yaml` `null`, vazio, ou com valor da lista de bloqueio (`a definir`, `depois`, `tanto faz`, `qualquer um`, `você escolhe`, `TBD`).
- **Bloqueia:** a transição F1 → F2. Nenhuma pasta é criada, nenhum arquivo do vault é escrito.
- **Resolução:** o humano responde o campo faltante. **É proibido ao agente preencher por inferência** — inferir aqui é VETO-7 disfarçado, na raiz do processo.
- **Executor:** `node _kit/bin/validate-perfil.mjs --run _kit/runs/<run_id>` — exit `0` = sem bloqueio, `1` = ao menos um bloqueio, `2` = erro de uso ou artefato ausente.
- **Ponto de cobrança duplo:** o validador roda na F1 (para fechar a entrevista) **e é reexecutado na F3**, antes do primeiro `mkdir`. Ver VETO-13.

> **VETO-1 pune o entrevistador, não o entrevistado.** Descoberta incompleta com respostas de
> alta confiança é entrevista **completa** cujo resultado é um vault mínimo — legítimo.
> Descoberta incompleta porque as perguntas não foram feitas é VETO-1. O critério é binário:
> `cobertura = (perguntas_obrigatorias_feitas == total) ∧ (campos_preenchidos == campos_totais)`.

---

### VETO-2 — Ausência de git

- **Gatilho:** `git --version` falha; **ou** o diretório não é repositório e `git init` falha; **ou** `core.hooksPath` não pôde ser configurado.
- **Bloqueia:** o run inteiro. Aborta em F0.
- **Resolução:** instalar git e reiniciar o run. **Não existe modo "sem git".** Sem git não há veto físico, não há histórico, não há reversão e não há auditoria.
- **Executor:** F0 (`00-preflight.json` → `git.ok == true`) + `vault-doctor --check=hooks`

---

### VETO-3 — Escrita na zona imutável

- **Gatilho:** commit contendo status `M`, `D` ou `R` em qualquer caminho sob a zona imutável declarada no contrato. **Também dispara** quando o hash de um arquivo da zona diverge do manifesto de hashes (edição in-place fora do git).
- **Bloqueia:** o commit (`exit 1` no `pre-commit`) e, no modo agente, a operação de escrita antes de chegar ao git.
- **Resolução:** **três** saídas, todas legítimas:
  1. A divergência vai para a wiki com nota explícita — nunca para a fonte.
  2. **Migração de zona auditada:** `git mv` para fora da zona imutável, com entrada `decision | migracao-zona | <motivo>` em `log.md` **no mesmo commit**. O hook aceita `R` quando o destino está fora da zona e a entrada de log existe.
  3. **Expurgo de dado sensível:** mesma mecânica da migração, com prefixo `decision | expurgo |`. A política de expurgo é definida no contrato **antes** do primeiro ingest.
- **Executor:** `.githooks/pre-commit` + `vault-doctor --check=raw-hashes`

---

### VETO-4 — Template sem frontmatter válido

- **Gatilho:** arquivo de template que (a) não tenha bloco YAML de frontmatter na linha 1; (b) não declare todos os campos exigidos por `types.yaml` para o seu tipo; (c) declare `type` inexistente no manifesto; **ou (d) contenha macro de template (`<% %>`, `{{ }}`) como *valor* de campo de frontmatter**.
- **Bloqueia:** a transição F4 → F5 e qualquer commit que introduza o template defeituoso.
- **Resolução:** corrigir para valor literal padrão. Se a data dinâmica for desejada na via do app de notas, ela vive num arquivo `.tpl` irmão, nunca no `.md` que o LLM copia.
- **Executor:** `vault-lint --templates` + `.githooks/pre-commit`

---

### VETO-5 — Configuração de UI sem reload verificado

- **Gatilho:** arquivo de configuração de plugin alterado no run e **nenhum** read-back pós-reload registrado em `06-ui-readback.json`.
- **Bloqueia:** a transição F6 → F7. O run não pode declarar a camada de UI instalada.
- **Resolução:** o humano executa o reload; o agente relê o arquivo **depois** do reload e compara com o valor pretendido. Divergência = escrita perdida ⇒ reescrever com o app fechado e repetir o read-back.
- **Executor:** `vault-doctor --check=ui-readback`

---

### VETO-6 — Vault sem `AGENTS.md`

- **Gatilho:** existe estrutura de pastas do vault e **não** existe `AGENTS.md` válido — isto é, com todas as seções obrigatórias: zonas e mutabilidade, operações canônicas, convenções de nomenclatura, frontmatter mínimo, lista de vetos ativos, comandos.
- **Bloqueia:** F4 → F5; e o `pre-commit` bloqueia commits em pastas de wiki enquanto o arquivo estiver ausente ou incompleto.
- **Resolução:** gerar o `AGENTS.md` a partir do contrato. **Sem schema não existe vault** — existe pasta com markdown. O próximo agente que abrir o repositório não terá como saber as regras, e vai inventar as suas.
- **Executor:** `vault-doctor --check=schema-presence`

---

### VETO-7 — Conteúdo sem fonte (invenção por plausibilidade)

- **Gatilho:** afirmação factual gravada em página de wiki sem (a) link para a fonte na zona imutável, (b) referência a entrada de `log.md`, ou (c) marcação explícita de hipótese não confirmada. Detecção heurística: página de wiki com zero links para a zona imutável **e** contendo padrões de fato duro (valores monetários, percentuais, datas, nomes próprios não linkados).
- **Bloqueia:** o commit da página e o aceite da fase de seed.
- **Resolução:** **três** saídas — citar a fonte, rebaixar a afirmação a hipótese marcada, ou apagar. Nenhuma delas é "deixa assim".
- **Executor:** `vault-lint --check=unsourced` + regra explícita no `AGENTS.md` exigindo que o agente declare a fonte de cada afirmação na entrada de ingest do `log.md`

> Este é o veto mais importante do kit e o mais fraco de detectar automaticamente. Por isso
> ele é **duplo**: a heurística pega o desleixo; a regra declarada pega o resto.

---

### VETO-8 — Retrocesso de fase

- **Gatilho:** tentativa de executar ação de fase `Fn` com o run em estado `Fn+k` (k ≥ 1); ou de reabrir artefato de fase já fechada; ou mudança de premissa estruturante depois que as decisões derivadas dela já foram tomadas.
- **Bloqueia:** a ação inteira.
- **Resolução:** abortar o run (`ABORTED`) e abrir `run_id` novo. **Nada volta num fluxo.** O run antigo permanece em disco como registro. A transcrição do run anterior é **input permitido (leitura)**, nunca resposta herdada.
- **Executor:** `_kit/runs/<run_id>/state.json` + `vault-doctor --check=run-state`

---

### VETO-9 — Automação sem guardrail

- **Gatilho:** script instalado pelo kit que não satisfaça **os quatro** requisitos: (1) idempotência (rodar 2× produz o mesmo resultado), (2) `--dry-run`, (3) log de execução em arquivo, (4) exit code distinto para sucesso / falha / nada-a-fazer.
- **Bloqueia:** F5 → F6/F7. O script não é instalado.
- **Resolução:** implementar os quatro. Sem exceção, inclusive para script de 10 linhas — automação sem escape manual é a que destrói dado às 3 da manhã.
- **Executor:** `vault-doctor --check=scripts`

---

### VETO-10 — Veto em prosa sem executor

- **Gatilho:** `AGENTS.md`, README ou contrato menciona uma condição de veto que **não** possui entrada em `<schema>/vetos.yaml` com comando verificável.
- **Bloqueia:** F5 → F6, e o doctor reporta `FAIL`.
- **Resolução:** ou se implementa o executor, ou se rebaixa o texto de "VETO" para **"convenção"** — explicitamente, com essa palavra escrita. Chamar de veto algo que ninguém verifica é mentir para o dono do vault.
- **Executor:** `vault-doctor --check=veto-coverage`

> Em um vault real em produção existia um README publicando quatro veto conditions numa
> tabela bem formatada, com prazos e tudo. Nenhuma tinha executor. Ficaram dois meses no ar
> sem nunca terem bloqueado nada — e a pasta que elas governavam nunca foi usada uma vez.

---

### VETO-11 — Schema drift

- **Gatilho:** pasta de topo não declarada no contrato; **ou** página com `type:` ausente de `types.yaml`; **ou** `AGENTS.md` descrevendo a estrutura de forma divergente do que está em disco.
- **Bloqueia:** o commit que introduz a divergência.
- **Resolução:** ou o item entra formalmente no contrato via **ciclo forward de evolução de schema** (entrada em `log.md` + bump de `types.yaml` + atualização do `AGENTS.md`, tudo no mesmo commit), ou é removido. **Não existe pasta "provisória".**
- **Executor:** `vault-doctor --check=drift`

> Drift silencioso é como o schema morre: não por revogação, por irrelevância. Em um vault
> real em produção o manual afirmava uma faixa de numeração de pastas enquanto duas camadas
> fora da faixa existiam em disco havia meses, além de duas subpastas de sistema que o schema
> nunca mencionou.

---

### VETO-12 — Índice divergente do filesystem

- **Gatilho:** `index.md` referencia página inexistente; **ou** existe página de wiki (fora da pasta de diário) ausente do `index.md`.
- **Bloqueia:** o gate de aceite (F8) e o fechamento de qualquer ciclo de ingest.
- **Resolução:** reconciliar, preferencialmente por regeneração (`vault-index --rebuild`). O índice é a porta de entrada de toda operação de consulta; índice mentiroso faz o agente ler o vault errado e responder com confiança sobre o que não existe.
- **Executor:** `vault-doctor --check=index`

---

### VETO-13 — Estado externo declarado sem read-back

- **Gatilho:** registro de "feito / configurado / agendado" referente a estado fora dos arquivos do vault (config de plugin, remoto git, agendamento, credencial) sem leitura de retorno registrada no run. **Também dispara** quando:
  - `sha256(02-contrato.yaml)` diverge do hash registrado na aprovação;
  - a F3 inicia com `validacao.status == nao_executada`, ou sem reexecutar o validador da entrevista, ou com `validacao.bloqueios > 0`. **Validação gravada no run é intenção; exit code de agora é fato** — a F3 não confia no status registrado, ela o reproduz.
- **Bloqueia:** a marcação de conclusão da fase. O status correto passa a ser `TENTADO — A CONFIRMAR`. No caso da F3, bloqueia o primeiro `mkdir` e leva o run a `ABORTED` com `motivo: validacao_reprovada_em_f3`.
- **Resolução:** reler o estado real e citar **o valor lido**, não a intenção. Para a validação da entrevista, reexecutar `validate-perfil` e obter exit `0`; se não obtiver, o caminho é `run_id` novo, nunca editar o contrato já aprovado.
- **Executor:** `vault-doctor --check=readback` + `node _kit/bin/validate-perfil.mjs --run _kit/runs/<run_id>` (passo (a) da F3)

---

### VETO-14 — Aceite sem prova de vida

- **Gatilho:** tentativa de declarar o vault "pronto" com zero ciclos completos de ingest + consulta sobre fonte real, ou com `log.md` vazio.
- **Bloqueia:** F8. O run não chega a `LIVE`.
- **Resolução:** executar F7 com uma fonte real do dono. **Fonte fictícia de demonstração não satisfaz** — o objetivo é provar que o vault serve para o material daquele dono, não para o material do kit.
- **Executor:** `vault-doctor --strict --check=seed`

---

### VETO-15 — Bypass ou reescrita de histórico sem registro

- **Gatilho:** `git commit --no-verify`; `git push --force`; remoção ou edição de linhas existentes em `log.md`; alteração em `_kit/runs/<run_id>/` de run já em `LIVE`.
- **Bloqueia:** o que é bloqueável por hook — `pre-push` para force-push, `pre-commit` para remoções detectadas por diff em `log.md`. **O `--no-verify` não é bloqueável por definição** — por isso é **auditado**: o doctor cruza a lista de commits com o rastro de execução do hook e denuncia as lacunas.
- **Resolução:** todo bypass exige entrada `decision | bypass-VETO-n | <motivo>` no `log.md` no mesmo dia. Bypass sem justificativa registrada é incidente, e o doctor reporta `FAIL` até a entrada existir.
- **Executor:** `.githooks/pre-commit` + `.githooks/pre-push` + `vault-doctor --check=bypass-audit`

---

### VETO-16 — Dado sensível em destino indevido

- **Gatilho:** `dado_sensivel: true` no contrato combinado com `repositorio` público, **ou** com `sync_nuvem_permitido: true`, **ou** com remoto git configurado para destino não declarado na aprovação.
- **Bloqueia:** F3 (não cria a árvore) e F5 (não configura o remoto). Em runtime, `pre-push` bloqueia o envio.
- **Resolução:** `repositorio ∈ {privado, nenhum}` **e** `sync_nuvem_permitido: false`. Se a decisão mudar, é mudança de contrato ⇒ run novo.
- **Executor:** `vault-doctor --check=sensitive-target` + `.githooks/pre-push`

> Promovido de risco a veto porque **o dano é irreversível**: dado sigiloso publicado não volta.

---

## 3. Mapa veto × fase

| Veto | F0 | F1 | F2 | F3 | F4 | F5 | F6 | F7 | F8 | Runtime |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| V1 entrevista incompleta | | ● | ● | ● | | | | | | |
| V2 sem git | ● | | | ● | | ● | | | | |
| V3 escrita em zona imutável | | | | | | ● | | ● | | ● |
| V4 template inválido | | | | | ● | | | | | ● |
| V5 UI sem reload | | | | | | | ● | | | |
| V6 sem `AGENTS.md` | | | | | ● | ● | | | | ● |
| V7 conteúdo sem fonte | | ● | ● | | | | | ● | ● | ● |
| V8 retrocesso de fase | ● | ● | ● | ● | ● | ● | ● | ● | ● | |
| V9 automação sem guardrail | | | | | | ● | | | | |
| V10 veto sem executor | | | | | ● | ● | | | ● | |
| V11 schema drift | ● | | | ● | ● | | | | ● | ● |
| V12 índice divergente | | | | | | | | ● | ● | ● |
| V13 estado sem read-back | | | ● | ● | | | ● | | ● | ● |
| V14 aceite sem seed | | | | | | | | ● | ● | |
| V15 bypass sem registro | | | | | | ● | | | ● | ● |
| V16 dado sensível | | ● | ● | ● | | ● | | | | ● |

---

## 4. Gates de qualidade — "o vault está pronto"

Sete gates. **Todos verdes, ou o vault não está pronto.** Não existe "pronto com ressalvas".

| Gate | Nome | Critério binário | Como se mede |
|---|---|---|---|
| **G1** | Estrutural | Árvore em disco == árvore do contrato (diff **bidirecional** vazio) | `vault-doctor --check=drift` |
| **G2** | Schema | `AGENTS.md` presente e completo; `count(types) == count(templates)`; 100% dos templates válidos | `vault-lint --templates` |
| **G3** | Integridade | 100% das páginas com frontmatter válido; 0 links quebrados; `index.md` reconciliado | `vault-doctor --check=integrity` |
| **G4** | Enforcement | 100% dos vetos ativos com executor **e** com teste adversarial reprovando o caso ruim | `vault-doctor --check=veto-coverage` |
| **G5** | Proveniência | 0 páginas com fato duro sem fonte e sem marcação de hipótese | `vault-lint --check=unsourced` |
| **G6** | Prova de vida | ≥ 1 ciclo ingest + consulta completo sobre fonte **real**, registrado em `log.md` | `vault-doctor --check=seed` |
| **G7** | Reprodutibilidade | **Teste do agente cego** (abaixo) | execução manual registrada em `08-aceite.md` |

---

### G7 — O teste do agente cego

**Este é o gate que mede o que o kit realmente promete.** Todos os outros seis medem o
artefato; este mede se o artefato **se explica sozinho**.

#### Procedimento

1. Um **segundo agente**, sem nenhum histórico da conversa de instalação, é iniciado do zero.
2. Ele recebe **exatamente três coisas** e nada mais:
   - o caminho do vault;
   - a instrução `leia <schema>/AGENTS.md e execute a operação de ingest sobre esta fonte`;
   - o caminho de uma fonte real depositada na zona imutável.
3. Ele executa.

#### Critério

| Resultado | Veredito |
|---|---|
| Completou a operação sem fazer **nenhuma** pergunta a um humano, e a saída passa no `vault-doctor` | **PASS** |
| Precisou de qualquer esclarecimento humano para completar | **FAIL** — e o `AGENTS.md` está incompleto, não o agente |
| Completou, mas o `vault-doctor` reprova a saída | **FAIL** — o `AGENTS.md` está ambíguo o bastante para produzir resultado inválido |

#### Regras do teste

- **Contexto zero.** Se o operador precisar "explicar rapidinho" qualquer coisa, é FAIL. O
  esclarecimento é a prova do defeito.
- **Modelo diferente, quando possível.** Executar G7 com um modelo diferente do que instalou
  detecta regras escritas de forma aspiracional em vez de imperativa — o tipo de instrução que
  só funciona para quem já sabe o que ela quer dizer.
- **Re-executável a qualquer momento.** G7 não é só gate de entrega; é o teste de regressão do
  `AGENTS.md`. Toda evolução de schema deve reexecutá-lo.
- **A falha aponta para o documento, nunca para o agente.** A pergunta que ele fez é
  literalmente a seção que falta escrever.

#### Por que este gate é o último a passar e o primeiro a ser sacrificado

Porque ele é o único que **não pode ser satisfeito por esforço do instalador**. Todos os
outros gates melhoram quando alguém trabalha mais. G7 só melhora quando o **documento** fica
melhor — e escrever documento é exatamente o que ninguém quer fazer no fim de uma instalação.

Um vault que só funciona com quem o instalou por perto não é um kit; é um serviço de uma
pessoa só. **Não sacrifique o G7.**

---

## 5. `vault-doctor` — os 20 checks

Saída por check: `PASS` / `WARN` / `FAIL`. Exit code agregado:

| Exit | Significado |
|:-:|---|
| `0` | Todos os checks `PASS` |
| `1` | Há ao menos um `FAIL` |
| `2` | Há `WARN` e nenhum `FAIL` |

| # | Check | Método | Severidade |
|---|---|---|---|
| C01 | `AGENTS.md` existe e tem todos os headings obrigatórios | leitura + regex | FAIL |
| C02 | `types.yaml` parseável; todo `type` usado no vault existe nele | parse + varredura de frontmatter | FAIL |
| C03 | Todo `.md` de wiki tem frontmatter com os campos obrigatórios do seu tipo | parse YAML por arquivo | FAIL |
| C04 | Zero macro de template (`<%`, `{{`) em frontmatter de página **publicada** | regex | FAIL |
| C05 | Zero links internos quebrados | resolve cada `[[x]]` contra o glob de nomes | FAIL |
| C06 | `index.md` ⟷ filesystem reconciliados (**dois sentidos**) | diff de conjuntos | FAIL |
| C07 | Zero pastas de topo fora do contrato | diff de conjuntos | FAIL |
| C08 | `core.hooksPath` configurado e hook presente/executável | `git config` + stat | FAIL |
| C09 | Hashes dos arquivos da zona imutável == manifesto | SHA-256 por arquivo | FAIL |
| C10 | Todo veto citado em prosa tem entrada em `vetos.yaml` com executor | cruzamento | FAIL |
| C11 | Todo script responde a `--dry-run` e é idempotente | executa 2× e compara | FAIL |
| C12 | `log.md` sem remoção de linhas em relação ao commit anterior | `git diff` do arquivo | FAIL |
| C13 | Commits sem execução de hook (`--no-verify`) sem entrada de bypass em `log.md` | cruza commits × log | FAIL |
| C14 | Arquivos de estado de UI ignorados pelo git | `git check-ignore` | WARN |
| C15 | Páginas órfãs (0 backlinks) fora da pasta de diário | grafo de links | WARN |
| C16 | Páginas em rascunho há mais de N dias | frontmatter + data | WARN |
| C17 | Fonte depositada na zona imutável e nunca ingerida | cruza arquivo × `log.md` | WARN |
| C18 | `updated` do frontmatter mais antigo que o `git log` do arquivo | metadado × git | WARN |
| C19 | `log.md` acima do limite de linhas (rotação devida) | contagem | WARN |
| C20 | Fato duro em página sem link para a zona imutável nem marcação de hipótese | regex + grafo | WARN |

> **Regra de calibração.** Um doctor que sempre dá `WARN` vira ruído e é ignorado em duas
> semanas. Todo `WARN` precisa ter ação de fechamento óbvia em **um** comando. `WARN` que não
> pode ser fechado deve ser rebaixado a métrica informativa, fora da lista de checks.

---

## 6. Checklists por fase

**Todo item abaixo é binário e verificável por comando.** Itens de julgamento ("está bem
estruturado", "faz sentido") foram removidos deliberadamente: checklist subjetivo é sempre
marcado como verde.

### F0 — Pré-voo

- [ ] `git --version` retorna exit 0
- [ ] Caminho-alvo existe e é gravável (criação e remoção de arquivo-teste bem-sucedidas)
- [ ] Diretório classificado como `VAZIO` ou `BROWNFIELD`, com o valor gravado em `00-preflight.json`
- [ ] Runtime de script declarado retorna exit 0 (`pwsh -v`, `bash --version` ou `node -v`)
- [ ] `00-preflight.json` existe e é JSON parseável
- [ ] `state.json` existe com `run_id` e `estado: INIT`

### F1 — Entrevista

- [ ] `01-entrevista.yaml` é YAML parseável
- [ ] `count(campos_obrigatorios_preenchidos) == count(campos_obrigatorios_do_roteiro)`
- [ ] Zero ocorrências das strings de bloqueio (`a definir`, `depois`, `tanto faz`, `qualquer um`, `você escolhe`, `TBD`)
- [ ] `tipos_de_entidade` tem entre 3 e 15 itens
- [ ] `frentes` tem entre 1 e 4 itens
- [ ] Todo tipo em `tipos_de_entidade` tem lista não vazia de campos obrigatórios
- [ ] `vault_path` é caminho absoluto e existe (ou é criável)
- [ ] `raw_nome_canonico` não vazio
- [ ] `criterio_de_sucesso` contém ≥ 1 verbo e nenhuma string de bloqueio
- [ ] Toda resposta possui campo `literal` com a transcrição da fala
- [ ] `wc -l transcricao.jsonl` ≤ 18 na trilha de descoberta
- [ ] `count(componentes com origem=default) / count(componentes) ≤ 0,30`

### F2 — Contrato

- [ ] `02-contrato.yaml` parseável
- [ ] Toda pasta declarada tem `zona ∈ {imutavel, wiki, inbox, schema, diario}`
- [ ] Existe **exatamente uma** zona `imutavel`
- [ ] Todo tipo de `types.yaml` mapeia para exatamente uma pasta
- [ ] Toda pasta fora de schema/imutável tem ≥ 1 template ou ≥ 1 página de seed
- [ ] Todo veto ativo possui campo `executor` não vazio
- [ ] `03-aprovacao.yaml` existe com `apresentacao.sha256` e `objeto_aprovado.sha256`
- [ ] `resposta_humana.literal` não vazia
- [ ] `apresentado_em < aprovado_em`
- [ ] `dado_sensivel == true` ⇒ `repositorio ∈ {privado, nenhum}` ∧ `sync_nuvem_permitido == false`

### F3 — Esqueleto

> Os três primeiros itens são **ordenados** e antecedem qualquer criação de diretório.

- [ ] **(a)** `node _kit/bin/validate-perfil.mjs --run _kit/runs/<run_id> --write` retorna **exit 0**
- [ ] **(a)** o `validacao-rev<N>.json` gravado tem `resumo.bloqueios == 0` e `veredito == APTO_PARA_APRESENTACAO`
- [ ] **(a)** `resumo.nao_executados == 0` (nenhum check ficou sem rodar)
- [ ] **(b)** `sha256(02-contrato.yaml) == 03-aprovacao.yaml:objeto_aprovado.sha256`
- [ ] `git rev-parse --is-inside-work-tree` == `true`
- [ ] `git log --oneline | wc -l` ≥ 1
- [ ] Diff bidirecional entre as pastas em disco e as do contrato == vazio
- [ ] Toda pasta vazia contém `.gitkeep`
- [ ] `.gitignore` ignora os arquivos de estado de UI declarados no contrato
- [ ] `git status --porcelain` == vazio após o commit inicial
- [ ] Primeira entrada de `log.md` contém o histórico de `ajustes.jsonl`

### F4 — Schema

- [ ] `AGENTS.md` existe
- [ ] `AGENTS.md` contém todos os headings obrigatórios da lista do kit
- [ ] `types.yaml` parseável
- [ ] `count(types) == count(templates)`
- [ ] Todo template tem frontmatter delimitado por `---` na linha 1
- [ ] Todo template declara `type` presente em `types.yaml`
- [ ] **Zero ocorrências de `<%` ou `{{` em valores de frontmatter dos templates**
- [ ] Todo template declara todos os campos obrigatórios do seu tipo
- [ ] `index.md` e `log.md` existem
- [ ] `vetos.yaml` existe e lista todos os vetos ativos
- [ ] `AGENTS.md` lista a mesma quantidade de zonas que o contrato

### F5 — Enforcement

- [ ] `git config core.hooksPath` retorna o caminho dos hooks do kit (**lido de volta**, não assumido)
- [ ] `.githooks/pre-commit` existe e é executável
- [ ] `.githooks/pre-push` existe e é executável
- [ ] Teste adversarial de VETO-3 executado e `exit_code == 1`
- [ ] Teste adversarial de VETO-4 executado e `exit_code == 1`
- [ ] Teste adversarial de VETO-6 executado e `exit_code == 1`
- [ ] Teste adversarial de VETO-15 (remoção de linha em `log.md`) executado e `exit_code == 1`
- [ ] **Migração de zona legítima** (com entrada de log no mesmo commit) executada e `exit_code == 0`
- [ ] **Commit legítimo de controle** executado e `exit_code == 0`
- [ ] `vault-doctor` roda sem erro de sintaxe
- [ ] `vault-lint` roda sem erro de sintaxe
- [ ] Todo script instalado responde a `--dry-run`
- [ ] Todo script rodado 2× em `--dry-run` produz saída idêntica
- [ ] Todo script grava log de execução em arquivo
- [ ] `05-enforcement.json` registra o `exit_code` de todos os testes acima

### F6 — UI (se aplicável)

- [ ] Se `superficie_ui == nenhuma`: fase marcada `SKIPPED_BY_CONTRACT` e checklist encerrado
- [ ] Todo arquivo de config escrito é JSON parseável
- [ ] `app_closed_at` registrado **antes** do timestamp de escrita das configs
- [ ] `reload_confirmed_at` registrado pelo humano
- [ ] Read-back pós-reload feito para **cada** arquivo alterado
- [ ] Para cada config: `valor_lido == valor_pretendido`
- [ ] Arquivos de estado de UI **não** aparecem em `git status`
- [ ] Nenhuma pasta é destino de mais de um mecanismo automático de template
- [ ] Nenhum template referenciado por atalho aponta para arquivo inexistente

### F7 — Seed

- [ ] ≥ 1 arquivo **real** presente na zona imutável
- [ ] ≥ 3 páginas de wiki criadas neste ciclo
- [ ] Toda página criada tem frontmatter válido contra `types.yaml`
- [ ] Toda página criada contém ≥ 1 link para a fonte na zona imutável
- [ ] `index.md` referencia 100% das páginas criadas
- [ ] `log.md` contém entrada de ingest e entrada de consulta com a data de hoje
- [ ] A resposta da consulta cita ≥ 1 página criada no ingest
- [ ] `vault-doctor` == `PASS` (exit 0)
- [ ] Commit realizado e `git status --porcelain` == vazio

### F8 — Aceite

- [ ] `vault-doctor --strict` == exit 0
- [ ] G1 a G6 verdes, com evidência anexada
- [ ] **G7 executado por um segundo agente sem histórico, com zero perguntas** e resultado colado em `08-aceite.md`
- [ ] `08-aceite.md` contém `aceito_por` e `aceito_em`
- [ ] Saída **literal** do doctor colada no arquivo de aceite
- [ ] `_kit/runs/<run_id>/` commitado
- [ ] Documento de operação diária entregue (o que o dono digita no dia a dia) — os quatro critérios abaixo, todos verificáveis:
  - [ ] O arquivo existe em `<zonas.schema.path>/Manual de Uso.md`
  - [ ] **Zero ocorrências de `{{`** no arquivo (nenhum placeholder do template ficou por substituir)
  - [ ] Toda pasta do contrato com `container: false` aparece citada no arquivo
  - [ ] Todo `id` de `tipos[]` do contrato aparece citado no arquivo
- [ ] `state.json` == `LIVE`

---

## 7. Resumo

- **16 veto conditions**, todas com executor nomeado. Sem executor, é convenção — por definição (VETO-10).
- **Todo veto tem porta de saída legítima e auditada.** Veto sem saída ensina o usuário a desligar o veto.
- **7 gates** binários. Sem "pronto com ressalvas".
- **20 checks** no `vault-doctor` (13 `FAIL`, 7 `WARN`), exit code agregado.
- **G7, o agente cego, é o único gate que mede replicabilidade** — e é o único que não melhora com esforço, só com documentação melhor.
