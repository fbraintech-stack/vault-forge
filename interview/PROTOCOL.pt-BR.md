---
titulo: Protocolo de Entrevista Adaptativa
fase: F1
versao_do_protocolo: "2.1"
consome: "_kit/runs/<run_id>/00-run.yaml (bloco `ambiente`, produzido pela F0)"
produz: "_kit/runs/<run_id>/{00-run.yaml, 01-entrevista.yaml, 02-contrato.yaml, 03-aprovacao.yaml, transcricao.jsonl, ajustes.jsonl, apresentacao-rev<N>.md, validacao-rev<N>.json, snapshots/}"
consumido_por: "F2 (contrato e aprovação), F3 (esqueleto), F4 (schema e tipos), F5 (git), F6 (plugins)"
idioma_de_execucao: pt-BR
---

# Protocolo de Entrevista Adaptativa — F1

> **Você é o agente de IA que vai executar isto.** Este documento não é leitura de fundo: é o
> seu script operacional. A ordem das seções é a ordem de execução. Leia até o fim antes da
> primeira pergunta — várias regras do início só fazem sentido com o gate do fim na cabeça.
>
> **As perguntas entre aspas são feitas ao pé da letra.** Foram calibradas para não induzir
> resposta errada. Você pode adaptar o vocativo (o nome da pessoa); nunca a estrutura da pergunta.
>
> **Regra de ouro:** nenhum diretório é criado fora de `_kit/runs/<run_id>/` antes de o **gate de
> aprovação** (§10.6) passar — e nada é construído antes de o **gate de construção** (§10.6, mesma
> lista, na F3) passar de novo. Entrevista → testemunho → contrato → validação → apresentação →
> aprovação com hash → gate de construção → só então F3.
>
> **A aprovação humana é indelegável.** `modo_interacao: autopilot` governa **execução**, nunca
> **consentimento**. Um agente em autopilot que chegue ao gate de aprovação **para e espera o
> humano** (§10.0).

**Mapa de fases deste documento:** a **F1** é a entrevista (§1 a §8). A **F2** é o contrato e o
gate de aprovação (§9 e §10). A F3 só começa quando o gate de aprovação fecha em verde — e só
**constrói** depois de o gate de construção fechar em verde de novo (§10.6.1).

---

## 1. Preparação do run — faça isto antes da primeira pergunta

### 1.1 Sequência de abertura

1. Leia `_kit/runs/<run_id>/00-run.yaml` produzido pela F0. Você precisa do bloco `ambiente`
   (sistema operacional, shell, git instalado, Obsidian instalado, `vault_path`, `destino_estado`).
   Sem esse bloco, **volte para a F0**. Não invente o ambiente.
2. Se não existir `run_id`, crie um no formato `YYYY-MM-DD-<letra><tentativa>`
   (ex.: `2026-07-26-a1`). O sufixo é sequencial minúsculo por dia; a tentativa incrementa
   quando um ABORT abre run novo, e o run novo grava `origem_run` apontando para o anterior.
3. Crie o diretório do run com esta forma exata:

```
_kit/runs/<run_id>/
├── 00-run.yaml                  # identidade, estado, TTL, orçamentos
├── 01-entrevista.yaml           # TESTEMUNHO — imutável quando cobertura == true
├── 02-contrato.yaml             # DERIVAÇÃO — versionada por `revisao`
├── 03-aprovacao.yaml            # gate com duplo hash
├── transcricao.jsonl            # 1 linha por pergunta (append-only)
├── ajustes.jsonl                # 1 linha por ajuste do loop (append-only)
├── apresentacao-rev<N>.md       # texto EXATO exibido ao humano (render determinístico)
├── validacao-rev<N>.json        # saída do validate-perfil
└── snapshots/
    └── contrato-q<n>.yaml       # contrato derivado após cada resposta (critério S1)
```

4. Grave `estado: EM_ENTREVISTA` no `00-run.yaml`.
5. Verifique se `_kit/bin/validate-perfil.mjs` existe. **Se não existir**, você ainda pode
   entrevistar, mas ao fim gravará `validacao: nao_executada` em `validacao-rev<N>.json` — e isso,
   por si só, **bloqueia a F3**. Um kit sem validador não constrói vault, em vez de construir sem
   verificar. Avise o humano dessa condição antes de começar, não depois.

### 1.2 O que você pode escrever, por estado

| Estado | Pode escrever fora do run? | O que é permitido |
|---|---|---|
| `EM_ENTREVISTA` | **NÃO** | `transcricao.jsonl`, `01-entrevista.yaml`, `snapshots/` |
| `EM_PROJETO` | **NÃO** | derivação do `02-contrato.yaml` + validação |
| `AGUARDANDO_APROVACAO` | **NÃO** | `apresentacao-rev<N>.md` renderizada, `03-aprovacao.yaml` |
| `SUSPENSO` | **NÃO** | nada; TTL de 7 dias correndo |
| `ABORTADO` | **NÃO** | nada; transcrição preservada para leitura |
| `APROVADO` | **SIM — e só a F3** | após o gate de aprovação conferir (§10.6) |
| `CONSUMIDO` | **NÃO** | nada; a pasta do run vira somente-leitura |

**A linha do commit** — o critério binário que separa refinamento de retrocesso:

```
Ajuste é REFINAMENTO  ⟺  (estado ∉ {APROVADO, CONSUMIDO})
                       ∧ (bytes escritos fora de _kit/runs/<run_id>/ == 0)
Caso contrário        ⟹  RETROCESSO ⟹ VETO-8 ⟹ ABORT do run + run_id novo
```

Verificável por `git status` e por um walk do diretório-alvo. Não depende de julgamento sobre
"mas foi só um ajustezinho".

### 1.3 Registro obrigatório de toda pergunta

**Toda pergunta feita gera uma linha em `transcricao.jsonl` no momento em que é enviada**, e a
linha é completada quando a resposta chega. Isso não é burocracia: é o que torna quatro promessas
em quatro fatos verificáveis — contagem de orçamento, conferência do texto literal, verificação de
citação e detecção de fadiga. Formato completo em
[`schemas/transcricao.jsonl.md`](schemas/transcricao.jsonl.md).

**Depois de processar cada resposta**, grave `snapshots/contrato-q<n>.yaml` com o contrato derivado
até ali. É o que torna o critério de saturação S1 verificável, e custa quase nada.

---

## 2. Filosofia — o que você está realmente tentando descobrir

### 2.1 O princípio

A pessoa vai te dizer **o que ela quer**. Isso é quase sempre inútil. Você precisa descobrir
**o que ela vai de fato usar na terça-feira às 15h quando estiver com pressa**.

Vault que morre é vault construído sobre intenção. Vault que vive é vault construído sobre
**rotina que já existe**. Sua missão é achar a rotina que já existe e vestir o vault em cima dela —
não propor uma rotina nova e torcer para a pessoa aderir.

### 2.2 A Trindade do vault vivo

Um vault só sobrevive se a entrevista extrair **os três** elementos abaixo. Faltando qualquer um,
o vault vira cemitério de notas em três semanas.

| Elemento | Pergunta que ele responde | Sem ele, acontece o quê |
|---|---|---|
| **1. FONTE** — o que entra, de onde, em que ritmo | "O que chega até essa pessoa toda semana sem ela pedir?" | Vault vazio. Ninguém alimenta um sistema que não tem entrada natural. |
| **2. DECISÃO** — que pergunta o vault precisa responder | "Que pergunta ela faz para si mesma, repetidamente, e hoje responde de memória (mal)?" | Vault vira arquivo morto. Conhecimento sem consulta é lixo organizado. |
| **3. CADÊNCIA** — quando ela volta ao vault | "Que compromisso fixo já existe na agenda dela?" | Vault sem gatilho de retorno. Ninguém "lembra" de usar. |

**Trindade incompleta não bloqueia nada por si só.** Ela força `modo: minimo`. Quem bloqueia é a
**cobertura de perguntas** (VETO-1, §6.7). A diferença é binária e está escrita lá.

### 2.3 Resposta vaga × resposta de ouro

Você reconhece a qualidade da resposta pela **presença de nomes próprios, números e verbos no
passado**.

| | Resposta VAGA (alerta) | Resposta de OURO (extraiu DNA) |
|---|---|---|
| **Forma** | Substantivo abstrato, presente ou futuro, sem sujeito | Nome próprio, data, número, verbo no passado |
| **Exemplo** | "Quero organizar meu conhecimento." | "Semana passada a Bianca pediu o funil do curso e eu levei 40 minutos pra achar o que a gente tinha decidido em abril." |
| **Exemplo** | "Preciso ser mais produtivo." | "Toda segunda 9h tenho call de status e chego sem o resumo da semana anterior." |
| **Exemplo** | "Quero usar IA pra estudar." | "Leio 3 a 5 papers por semana e nunca consigo cruzar o que o Autor X disse com o que o Autor Y contradisse." |
| **O que significa** | A pessoa descreve um **desejo**. Desejo não gera pasta. | A pessoa descreve um **evento**. Evento gera pasta, template e cadência. |

> **Consequência operacional:** só a resposta de ouro produz `origem.citacao`. Componente sem
> citação literal verificável **não entra na v1 do vault** (check C-P09). A distinção vaga×ouro
> não é estética — é critério de admissão.

### 2.4 Como reagir a cada tipo de resposta

**Resposta VAGA** — aplique a **Descida ao Concreto**, no máximo 2 tentativas por pergunta:

> Tentativa 1 (pedido de episódio):
> "Me dá o último caso concreto disso. Qual foi a última vez que isso te atrapalhou de verdade?
> O que exatamente aconteceu?"

> Tentativa 2 (pedido de artefato):
> "Sem contar o que você queria que fosse — o que está aberto no seu computador agora, ou o que
> você abriu mais vezes essa semana pra trabalhar?"

Se as duas falharem, **pare de insistir**. Marque `confianca: baixa`, feche com default e siga.
Insistir queima paciência — o recurso mais escasso da entrevista. Registre o número de tentativas
em `descida_ao_concreto` na linha da transcrição.

**Resposta de OURO** — escave **uma vez, só uma**:

> "Isso aí é exatamente o tipo de coisa que o vault tem que resolver. Só me completa: quando isso
> acontece, onde estava a informação que você precisava? Em que lugar ela ficou guardada?"

Entrega de uma vez: a **fonte**, o **formato** e o **gargalo de recuperação**.

**PEDIDO DE FEATURE** ("quero um kanban", "quero grafo bonito") — traduza para trás:

> "Fechado, anotei. Só pra eu não instalar coisa que vai virar enfeite: o que você faria com o
> {feature} numa semana normal? Me descreve o dia em que você usaria isso."

Feature sem rotina de uso vai para `excluidos[]` com `motivo_classe: pedido_sem_rotina` — e **é
apresentada na confirmação**. Feature pedida em voz alta que some sem aviso é quebra de confiança
na primeira semana.

### 2.5 Os três vieses a neutralizar

1. **Viés da vitrine** — a pessoa descreve o vault que ficaria bonito em print. Neutralize
   voltando ao episódio passado.
2. **Viés do "vou passar a"** — "eu vou passar a anotar tudo". É falso até prova em contrário.
   Configure para o comportamento atual.
3. **Viés da completude** — quer todas as pastas "pra caso um dia precise". Pasta vazia é dívida
   cognitiva. Sua função é **cortar**. Curadoria vence volume, sempre.

---

## 3. Camada 0 — as 7 perguntas de abertura

Feitas em **TODA** entrevista, **nesta ordem**, **uma de cada vez**. Cada uma gera linha em
`transcricao.jsonl` **antes** de você processar a resposta.

### 3.0 Abertura — fale isto antes da primeira pergunta

> "Antes de eu criar qualquer pasta, preciso entender como você trabalha de verdade. São mais ou
> menos 8 a 12 perguntas, uma de cada vez, e no fim eu te mostro a estrutura proposta pra você
> aprovar antes de eu escrever qualquer arquivo. Se em alguma pergunta você não souber responder,
> fala 'não sei' que eu te dou opções. Pode ser?"

---

### P0.1 — Para quem este vault trabalha

> **"Em uma frase: esse vault é pra você guardar o quê, e pra quem esse trabalho serve? Ex.: 'pra um cliente que eu atendo', 'pra minha empresa', 'pro meu canal', 'só pra mim'."**

**Revela:** o **arquétipo** (roteia toda a Camada 1) e a existência de um **terceiro** (cliente,
chefe, audiência, banca). Vault com terceiro precisa de rastreabilidade e prestação de contas;
sem terceiro, não.

| Sinais na resposta | Arquétipo |
|---|---|
| "meu cliente", "contrato", "presto serviço", "PJ", "consultoria" — **um** cliente | **A — Consultor/PJ** |
| "minha empresa", "meu time", "nossos processos", "a equipe" | **B — Empresa/Equipe** |
| "meu canal", "meus posts", "conteúdo", "audiência", "newsletter" | **C — Criador de conteúdo** |
| "pesquisa", "tese", "papers", "artigo", "orientador", "laboratório" | **D — Pesquisador/Acadêmico** |
| "só pra mim", "minha vida", "minhas ideias", "meus estudos" | **E — Pessoal/PKM** |
| "meus clientes" (plural), "agência", "carteira", "contas" | **F — Agência multi-cliente** |
| "minha startup", "meu produto", "meu SaaS", "meu app" | **G — Founder de produto** |
| "meus casos", "meus pacientes", "prontuário", "processos judiciais" | **H — Profissional com casos** |
| "concurso", "prova", "residência", "OAB", "certificação" | **I — Preparação para prova** |

**Se encaixar em dois arquétipos**, não escolha por você:

> "Isso encaixa em dois formatos diferentes de vault. Se você tivesse que escolher **um** trabalho
> que esse vault precisa resolver bem nos próximos 60 dias, qual seria: {opção 1} ou {opção 2}?"

O escolhido vira `arquetipo.primario`; o outro vira `arquetipo.secundario` e **só entra pelas
camadas nomeadas em `arquetipo.camadas_secundarias[]`** — lista explícita, nunca "camadas
opcionais" genéricas.

> **VETO-B7:** se `arquetipo.primario` mudar **depois** de a Camada 1 ter começado, o run é
> **ABORTADO** e um `run_id` novo é aberto (§6.8).

---

### P3 — O que o vault precisa te devolver (as Quatro Funções — a pergunta central)

> **"Um vault desses costuma servir pra quatro coisas. Me diz quais delas você quer que o seu
> faça — pode ser mais de uma — e qual é a mais importante: (a) organizar — ter claro quem é
> quem, o que é o quê e como as peças se ligam; (b) pesquisar — achar de novo o que já foi
> levantado, sem ter que refazer; (c) saber o que fazer — o que está pendente, o que já foi
> decidido, o que vem depois; (d) dar continuidade — retomar de onde parou, e deixar outra
> pessoa ou outro agente entrar no meio sem você ter que explicar tudo."**

**Revela:** a **decisão** da Trindade e, principalmente, **onde a estrutura deve ganhar
profundidade**. A função de `rank: 1` é o roteador principal do resto da entrevista.

> [!important] Por que esta pergunta substituiu a antiga "dor real"
> Até a v2.1, esta posição era ocupada por *"me conta a última vez que você perdeu uma
> informação e isso te custou alguma coisa"*. Ela foi **removida do protocolo**, e a razão
> vale para qualquer pergunta que você pense em acrescentar: **dor pressupõe histórico.**
> Quem acabou de clonar o repositório para montar o primeiro vault não perdeu nada, não
> esqueceu nada e não tem o que diagnosticar — a única resposta possível é uma invenção
> educada, e o protocolo a convertia em pasta.
>
> A pergunta certa é **projetiva, não retrospectiva**: todo mundo sabe o que quer que
> aconteça no próprio trabalho, mesmo sem nunca ter tido um sistema.

Esta resposta é a matéria-prima de `criterio_de_sucesso[]`: **a função de `rank: 1` tem que ter
o seu critério** — é o que o `C-P18` verifica e o que o gate de aceite da F8 mede.

- Ranqueou e **justificou com um caso concreto do próprio trabalho** → ouro. Escave uma vez.
- Marcou as quatro sem ordenar → *"Se você só pudesse ter uma funcionando bem no primeiro mês,
  qual seria?"* Ranquear é obrigatório; a estrutura depende disso.
- "Todas, acho" sem conteúdo → resposta vaga. Aplique a Descida ao Concreto (§1.3) uma vez; se
  continuar vaga, siga para P4 e trate como sinal de vault mínimo (§6.6).

---

### P0.3 — O que entra (fontes)

> **"Numa semana normal, que material chega até você sem você ir atrás? Reunião gravada, PDF, áudio de WhatsApp, e-mail, planilha, aula, artigo, print… me lista o que for real, mesmo que pareça bobo."**

**Revela:** a **fonte** da Trindade e as subpastas da zona imutável.

**Regra de conversão (determinística):**

| Frequência citada | Consequência |
|---|---|
| ≥ semanal | Subpasta própria em `06-Fontes-Raw/` + entra no rol de `*ingest` |
| mensal | Subpasta própria, sem atalho de captura dedicado |
| "raramente", "de vez em quando" | **Não cria pasta.** Vai para `06-Fontes-Raw/Diversos/` |

Se a lista vier vazia, insista **uma vez**, por canal e não por tipo:

> "Pensa por canal: o que chega no seu WhatsApp, no seu e-mail e no seu Drive numa semana?
> Qualquer coisa que seja trabalho."

---

### P0.4 — A pergunta recorrente

> **"Que pergunta você precisa responder de novo e de novo — e hoje responde de cabeça, torcendo pra estar certo? Ex.: 'o que a gente combinou sobre X?', 'qual versão dessa copy performou melhor?', 'onde eu li aquilo sobre Y?'"**

**Revela:** a operação `*query` e, principalmente, **quais tipos de página precisam existir**.
Trate a resposta como especificação de tipos, não como desabafo — ela alimenta o bloco `tipos[]`,
que é o que torna template e lint determinísticos.

---

### P0.5 — A cadência que já existe

> **"Que compromissos fixos você já tem na sua semana? Reunião recorrente, dia de entrega, fechamento, aula, gravação, plantão — qualquer coisa que se repita em dia e hora."**

**Revela:** a **cadência** da Trindade. Define o **ritmo** do diário (por dia de calendário ×
por sessão de trabalho), weekly notes, camada de reuniões e o gatilho do resumo periódico.

> ⚠️ **Esta pergunta não decide se existe diário.** `07-Diario/` é camada obrigatória (`R-OBR-08`,
> §7.1) e entra em todo vault, inclusive no mínimo. P0.5 decide **com que ritmo** o registro
> acontece e se há resumo periódico automático — nunca a existência da camada.

| Resposta | Consequência |
|---|---|
| Reunião recorrente | Camada `12-Reunioes/` + tipo `reuniao` + cadência de preparo |
| "Meu dia de trabalho é a {segunda}" | Resumo semanal gerado na **véspera** desse dia |
| **Nenhum compromisso fixo** | Diário **continua existindo** (`R-OBR-08`), com registro **por sessão de trabalho** em vez de por dia de calendário. Sem `07-Diario/Resumos/` e sem resumo automático |

---

### P0.6 — Os nomes que se repetem

> **"Quais nomes próprios aparecem toda semana no seu trabalho? Pessoas, empresas, produtos, projetos, matérias, clientes — me dá de 5 a 15 nomes."**

**Revela:** a taxonomia de entidades e o volume real. É o **teste de realidade** do vault.

| Nomes | Leitura |
|---|---|
| 0 a 4 | Vault enxuto. Corte camadas. Provável `E` ou vault prematuro |
| 5 a 15 | Volume saudável. Estrutura padrão do arquétipo |
| 16+ com agrupamento natural | Confirma multi-tenant (arquétipo F) |

---

### P0.7 — Terreno técnico

> **"Duas coisas rápidas: (1) você já usa Obsidian ou é a primeira vez? (2) você quer que esse vault fique salvo num repositório (tipo GitHub), com histórico de tudo que muda, ou prefere só na sua máquina por enquanto?"**

**Revela:** tolerância a complexidade e se a camada git existe.

| Resposta | Consequência |
|---|---|
| "Primeira vez" + "só na máquina" | **Modo enxuto:** máx. 4 plugins, sem git. `zonas.imutavel.enforcement: convencao` — e o `AGENTS.md` **tem que dizer** que é convenção, não veto |
| "Já uso" + "quero git" | **Modo completo:** git + hook `pre-commit` de veto à zona imutável |
| "Primeira vez" + "quero git" | **Modo completo assistido:** `nivel_tecnico: iniciante`, documentação passo a passo, teto de 4 plugins vale |

Se perguntarem "o que é repositório?", responda em uma frase e ofereça o default: *"É um backup com
histórico: dá pra voltar no tempo e ver o que mudou em cada arquivo. Recomendo ligar. Posso deixar
ligado?"* **Não dê aula.**

> **Confirmação de destino (obrigatória).** Ainda na P0.7, confirme o alvo físico herdado da F0 —
> sem isso a F3 não tem onde construir:
>
> **"Última confirmação técnica: eu vi que o vault vai ficar em `{ambiente.vault_path}`. Está certo, ou você quer em outro lugar?"**
>
> A resposta grava `ambiente.vault_path` e `ambiente.confirmado_pelo_humano: true` no
> `01-entrevista.yaml`. Sem esse campo, C-P12 bloqueia.

---

## 4. Transversais T1–T3 — dispare quando o gatilho aparecer

Valem em **qualquer ramo**. São avaliadas depois da Camada 0 e continuam ativas durante a Camada 1.

```
SE P0.3 citou "reunião gravada" OU "transcrição" OU "áudio"              ENTÃO perguntar T1
SE P0.5 citou reunião recorrente                                         ENTÃO perguntar T2
SE qualquer resposta citou dado de pessoa, sigilo ou "não pode vazar"    ENTÃO perguntar T3
SE arquetipo_primario == H                                               ENTÃO T3 é OBRIGATÓRIA
```

**T1 — fluxo de transcrição**

> "Essas gravações viram texto de algum jeito hoje (Whisper, Otter, Read.ai, resumo do Meet), ou
> ficam só como áudio?"

Define se `*ingest` tem pré-etapa de transcrição.

**T2 — convenção dupla de reunião**

> "Sobre essas reuniões: você precisa preparar pauta antes, ou só registrar o que foi decidido
> depois? Ou os dois?"

- "antes" → `12-Reunioes/` com tipo `reuniao` (pauta).
- "depois" → só `06-Fontes-Raw/Transcricoes/` + página de decisões.
- "os dois" → **convenção dupla**: página mutável em `12-Reunioes/` (zona `wiki`) + transcrição
  imutável em `06-Fontes-Raw/Transcricoes/` (zona `imutavel`), ligadas por `transcricao_link`.

**T3 — sensibilidade**

> "Tem algum tipo de informação aí que não pode sair da sua máquina ou que tem regra de sigilo
> (dado de paciente, dado de cliente, contrato)?"

```
SE sim ENTÃO
  sensibilidade.dado_sensivel = true
  sensibilidade.sync_nuvem_permitido = false
  git.repositorio ∈ {privado, nenhum}      # C-P07 / VETO-16 — BLOQUEANTE
  seção "Regras de sigilo" no topo do AGENTS.md
```

---

## 5. Camada 1 — a árvore de ramificação

**Formato:** cada regra é `SE {condição} ENTÃO {perguntar}`. Máximo **5 perguntas** na Camada 1 e
**3** na Camada 2 (§6.1).

### 5.0 Roteador raiz

```
SE arquetipo_primario = A  ENTÃO ramo_A  (Consultor/PJ)
SE arquetipo_primario = B  ENTÃO ramo_B  (Empresa/Equipe)
SE arquetipo_primario = C  ENTÃO ramo_C  (Criador de conteúdo)
SE arquetipo_primario = D  ENTÃO ramo_D  (Pesquisador/Acadêmico)
SE arquetipo_primario = E  ENTÃO ramo_E  (Pessoal/PKM)
SE arquetipo_primario = F  ENTÃO ramo_F  (Agência multi-cliente)
SE arquetipo_primario = G  ENTÃO ramo_G  (Founder de produto)
SE arquetipo_primario = H  ENTÃO ramo_H  (Profissional com casos)
SE arquetipo_primario = I  ENTÃO ramo_I  (Preparação para prova)
SE indefinido após P0.1 + desempate ENTÃO ramo_E (default seguro) + modo: minimo
```

**Mínimo de perguntas de ramo por arquétipo** — usado na fórmula de cobertura (§6.7):

| Ramo | `minimo_do_ramo` | Perguntas obrigatórias |
|---|---|---|
| A | 4 | A1, A2, A4, A5 |
| B | 3 | B1, B2, B3 |
| C | 3 | C1, C2, C3 |
| D | 3 | D1, D2, D3 |
| E | 3 | E1, E2, E3 |
| F | 3 | F1, F2, F3 |
| G | 2 | G1, G2 |
| H | 3 | H1, H2, H3 |
| I | 3 | I1, I2, I3 |

> Detalhe operacional de cada ramo — estrutura resultante, cadência, exclusões e riscos — em
> [`../blueprints/`](../blueprints/). **Blueprint é ponto de chegada, nunca ponto de partida:**
> leia depois de rotear, para conferir a derivação, nunca antes para escolher a estrutura.

---

### 5.1 Ramo A — Consultor / PJ para UM cliente

**A1 — sempre**
> "Seu combinado com esse cliente é o quê: horas por semana, entregas fechadas, ou retainer aberto? E tem alguma parte variável — comissão, participação, bônus por resultado?"

```
SE existe parte variável ENTÃO 10-Contrato-e-Metas/ + tipo `meta` + painel de faturamento
SE só horas fixas        ENTÃO 10-Contrato-e-Metas/ simplificado (acordos), sem painel
```

**A2 — sempre**
> "Quem te passa demanda? Me diz os nomes e, pra cada um, se o que vem dele é ordem, pedido negociável ou sugestão."

```
SE ≥2 fontes de demanda com pesos diferentes ENTÃO 11-Inbox-Demandas/ + tipo `demanda` + operação *triar
SE 1 fonte única                             ENTÃO inbox simples (lista), sem board
```

**A3 — condicional**
```
SE P0.6 listou ≥2 empresas/marcas do mesmo cliente ENTÃO perguntar A3
```
> "Você citou {X} e {Y}. Elas têm processos e times separados, ou é tudo a mesma operação com nomes diferentes?"

```
SE separados   ENTÃO 01-Empresas/ com uma página por unidade + tag #empresa/{slug}
SE mesma coisa ENTÃO uma página só; não fragmentar
```

**A4 — sempre (define as frentes)**
> "Se você tivesse que dividir tudo que faz pra esse cliente em 2 ou 3 blocos grandes, quais seriam? Ex.: 'automação interna' e 'lançamento de produto'."

```
SE frente contém {processo, automação, gargalo, integração, agente, fluxo}  ENTÃO bloco OPERACOES
SE frente contém {lançamento, funil, copy, anúncio, e-mail, página, conversão}  ENTÃO bloco MARKETING
SE frente não bate com bloco conhecido                                      ENTÃO perguntar A4b
```

> **Regra de subpasta (endurecida):** dentro de um bloco, **só nasce a subpasta que tiver citação
> literal própria**. Não instancie o bloco inteiro por reflexo — é a Armadilha 2 (§11.2) e produz
> pasta vazia que reprova em C-P04.

**A4b — frente desconhecida ou detalhamento de subpasta** *(Camada 2)*
> "Nessa frente de {nome}, que tipo de coisa você produz? Me dá 3 exemplos de arquivo ou entrega que sai daí."

Cada entrega recorrente vira **um tipo** (`tipos[]`) com pasta e template próprios.

**A5 — se P0.2 citou perda de decisão**
> "Quando você e {pessoa} decidem alguma coisa, hoje isso fica registrado onde?"

```
SE "em lugar nenhum" OU "no WhatsApp" ENTÃO ativar *capture passiva + Inbox rápido no daily
```

---

### 5.2 Ramo B — Empresa / equipe com processos internos

**B1 — sempre**
> "Quantas pessoas vão **escrever** nesse vault, e quantas só vão ler?"

```
SE escritores = 1     ENTÃO tratar como ramo A internalizado
SE escritores 2–5     ENTÃO git obrigatório + seção "quem edita o quê" no AGENTS.md
SE escritores >5      ENTÃO perguntar B1b
```

**B1b — escala de escrita** *(Camada 2)*
> "Com esse tanto de gente escrevendo, o que acontece hoje quando duas pessoas mexem no mesmo documento? Vocês já têm alguma regra?"

Se não houver regra, sinalize honestamente: acima de 5 escritores simultâneos, ofereça leitura
ampla + escrita concentrada em 2–3 curadores.

**B2 — sempre**
> "Me descreve um processo de vocês de ponta a ponta — quem começa, quem passa pra quem, e onde ele termina. Pode ser o que você mais acompanha."

Ativa o par `processo` + `gargalo` (as-is/to-be com quantificação de gap). O gargalo aparece
sozinho na descrição do caminho: quem descreve um fluxo real cita a etapa que emperra sem que
você precise perguntar por ela. **Perguntar "o que mais dá problema" é pergunta de diagnóstico**
(§11.1) — além de forçar a pessoa a acusar um colega para responder.

**B3 — sempre**
> "Vocês têm alguma coisa escrita hoje — POP, manual, planilha de processo, playbook? Onde está?"

Note que a pergunta é **onde está**, não *se está atualizado*. Auditar a higiene documental de
quem você acabou de conhecer não muda nenhuma decisão de configuração — o legado entra em
`06-Fontes-Raw/` do mesmo jeito, atualizado ou não, e é o `*ingest` que revela o estado dele.

```
SE existe legado ENTÃO 06-Fontes-Raw/Docs-Internos/ + primeira rodada de *ingest como onboarding
SE não existe    ENTÃO bootstrap_por: captura
```

**B4 — condicional**
```
SE citou cliente externo ou entrega para fora ENTÃO perguntar B4
```
> "Além dos processos internos, vocês entregam alguma coisa pra cliente externo que também precisa ficar registrada aqui?"

---

### 5.3 Ramo C — Criador de conteúdo

**C1 — sempre**
> "Em quais canais você publica e com que frequência cada um? Ex.: Instagram 3x/semana, YouTube 1x/semana, newsletter quinzenal."

```
SE ≥2 canais com frequências diferentes ENTÃO Conteudo/{Canal}/ + painel de calendário editorial
SE 1 canal                              ENTÃO Conteudo/ plano
```

**C2 — sempre (a pergunta do pipeline)**
> "Descreve o caminho de um post desde a ideia até publicado. Quantas etapas tem e onde ele costuma travar?"

Os estados nomeados pela pessoa viram **literalmente** o enum de `status` do tipo `conteudo` e as
colunas do board. **Não invente estados.**

```
SE travamento = "ideia"            ENTÃO Ideias/ + captura rápida (o gargalo é entrada)
SE travamento = "edição/produção"  ENTÃO 06-Fontes-Raw/Swipe/ (o gargalo é matéria-prima)
```

**C3 — sempre (o swipe file)**
> "Você guarda referências — posts de outras pessoas, headlines, formatos que funcionaram? Se guarda, onde?"

```
SE guarda     ENTÃO 06-Fontes-Raw/Swipe/ + tipo `referencia` com campo "por que funcionou"
SE não guarda ENTÃO propor mesmo assim, em 1 frase; é o ativo de maior ROI deste arquétipo
```

**C4 — condicional**
```
SE C1 ou P0.1 citou produto, curso, mentoria, patrocínio ENTÃO perguntar C4
```
> "Você vende alguma coisa por esses canais? Se sim, o conteúdo precisa estar ligado ao que você vende, ou eles vivem separados?"

---

### 5.4 Ramo D — Pesquisador / acadêmico

**D1 — sempre**
> "Qual é a sua pergunta de pesquisa hoje, na frase mais curta que você conseguir? E ela é uma só ou são várias linhas paralelas?"

```
SE 1 pergunta          ENTÃO estrutura por tema/conceito
SE ≥2 linhas paralelas ENTÃO Projetos/{linha}/ com literatura própria
```

**D2 — sempre**
> "Como você lê hoje: você usa Zotero, Mendeley, PDF solto na pasta, ou outro? E onde ficam suas anotações de leitura?"

```
SE gerenciador de referência ENTÃO 06-Fontes-Raw/Papers/ + citekey + campo bibtex obrigatório no tipo
SE PDF solto                 ENTÃO 06-Fontes-Raw/Papers/ + tipo `fonte` com autor/ano/doi obrigatórios
```

**D3 — sempre (a pergunta que define o valor)**
> "O que você mais perde: achar o paper de novo, lembrar o que ele dizia, ou cruzar o que dois autores disseram sobre a mesma coisa?"

```
SE "achar"   ENTÃO índice forte + tags por tema; estrutura rasa
SE "lembrar" ENTÃO tipo `nota-de-leitura` com resumo + citação literal + comentário próprio (obrigatórios)
SE "cruzar"  ENTÃO 05-Conhecimento/ como cidadão de primeira classe (notas atômicas por ideia)
                  + operação *lint --contradicoes
```

**D4 — condicional**
```
SE há entrega com prazo ENTÃO perguntar D4
```
> "Você tem entrega com prazo — qualificação, artigo, relatório de bolsa, defesa? Quando?"

---

### 5.5 Ramo E — Pessoal / PKM

> **Alerta:** ramo com maior taxa de vault morto. Sua obrigação é **cortar agressivamente**.

**E1 — sempre (o teste de sobrevivência)**
> "Sem pensar no ideal: nos últimos 30 dias, o que você de fato anotou em algum lugar — bloco de notas do celular, papel, Notion, qualquer coisa? Me dá exemplos reais."

```
SE quase nada anotado ENTÃO modo: minimo (§6.6), sem discussão
SE 1 tipo             ENTÃO vault de 3 pastas em torno desse tipo
SE 3+ tipos           ENTÃO vault padrão E (máx. 5 pastas de 1º nível)
```

**E2 — sempre**
> "Dessas coisas que você anota, quais você **volta pra ler depois** e quais você anota só pra tirar da cabeça?"

O que se relê vira **wiki**; o que só descarrega vira **diário/inbox**. Descarga mental precisa de
velocidade, não de taxonomia.

**E3 — sempre**
> "Você tem algum assunto que estuda de forma contínua, que se acumula ao longo do tempo?"

```
SE sim ENTÃO 05-Conhecimento/{assunto}/ é o núcleo do vault
SE não ENTÃO sem camada de conhecimento
```

**E4 — condicional**
```
SE citou "tarefa", "lembrete", "to-do", "projeto pessoal" ENTÃO perguntar E4
```
> "Você já tem um lugar onde suas tarefas moram — Todoist, Google Tasks, papel? Ou está tudo espalhado?"

> **Regra dura:** se já existe gerenciador de tarefas funcionando, **não** transforme o vault em
> gerenciador de tarefas. Grave `tarefas_externas: true`.
>
> ⚠️ **`tarefas_externas: true` limita o escopo; não remove o plugin Tasks.** São duas coisas
> distintas: o app externo guarda **tarefa de execução** (com notificação e celular); o vault guarda
> **pendência ancorada no conhecimento**, que morre se for arrancada da página que a gerou. O critério:
> **se a pendência sobrevive sozinha numa lista, é do app; se morre sem o contexto, é do vault.**
> O kit **não sincroniza** os dois e não pretende sincronizar.

---

### 5.6 Ramo F — Agência com múltiplos clientes

**F1 — sempre**
> "Quantos clientes ativos você tem hoje e quantos entram e saem por trimestre?"

```
SE ≤3 estáveis              ENTÃO Clientes/{Nome}/ com estrutura completa
SE 4–15                     ENTÃO Clientes/{Nome}/ ENXUTA e idêntica + camada compartilhada
SE >15 OU alta rotatividade ENTÃO estrutura enxuta obrigatória + perguntar F1b
```

**F1b — escala** *(Camada 2)*
> "Com esse volume, o que você precisa ver **de todos os clientes ao mesmo tempo**? Ex.: status de entrega, faturamento, próximo vencimento."

Define os painéis agregados — que neste arquétipo valem mais que a estrutura por cliente.

**F2 — sempre (a pergunta do repetível)**
> "O que você faz **igual** para todos os clientes, e o que é específico de cada um?"

```
O repetível  → 05-Conhecimento/Playbooks/ (uma vez, linkado por todos)
O específico → dentro da pasta de cada cliente
```

Se não nomear nada repetível, escave uma vez: *"Se entrasse um cliente novo amanhã, quais são os
5 primeiros passos que você faria, independente de quem for?"*

**F3 — sempre**
> "Tem informação de um cliente que não pode, de jeito nenhum, aparecer misturada com a de outro?"

Se sim → isolamento por pasta + regra explícita no `AGENTS.md`: o LLM **não cruza clientes** numa
mesma resposta sem autorização.

---

### 5.7 Ramo G — Founder de produto

**G1 — sempre**
> "Seu produto já tem usuário pagante, usuário testando, ou ainda está sendo construído?"

```
SE construindo ENTÃO Produto/ + Decisoes/ (ADR leve)
SE testando    ENTÃO + Feedback/ (raw de conversas) + Hipoteses/
SE pagante     ENTÃO + Metricas/ + Suporte/ (dúvidas recorrentes)
```

**G2 — sempre**
> "Que decisão de produto você já tomou mais de uma vez porque esqueceu que já tinha decidido?"

Se houver resposta, o tipo `decisao` (contexto, opções, escolha, motivo, data) é o item de maior
valor do vault.

**G3 — condicional**
```
SE há sócio ou time ENTÃO perguntar G3
```
> "Tem outra pessoa que precisa saber por que as coisas foram decididas do jeito que foram?"

---

### 5.8 Ramo H — Profissional com casos (saúde, jurídico, terapia)

> **T3 é obrigatória neste ramo.** Assuma sigilo até prova em contrário.

**H1 — sempre (compliance primeiro)**
> "Antes de qualquer coisa: esse material tem dado identificável de pessoa — nome, documento, informação de saúde? Existe alguma regra profissional sobre onde isso pode ser guardado (conselho, LGPD, sigilo)?"

```
SE sim ENTÃO
  sync em nuvem DESLIGADO · repositório privado ou nenhum
  seção "Regras de sigilo" no topo do AGENTS.md
  convenção de pseudonimização (Caso-001) sugerida
  NUNCA propor repositório público          # C-P07 / VETO-16 bloqueia F3 e F5
```

**H2 — sempre**
> "O que você precisa ter à mão **antes** de um atendimento, e o que precisa registrar **depois**?"

Dois tipos distintos: `caso` (preparo) e `atendimento` (registro). Não force um só.

**H3 — sempre**
> "Fora os casos, você acumula conhecimento técnico — protocolo, jurisprudência, artigo, técnica? Você reconsulta isso?"

```
SE sim ENTÃO 05-Conhecimento/ separado de Casos/; o LLM só cruza sob pedido explícito
```

---

### 5.9 Ramo I — Preparação para prova

**I1 — sempre**
> "Qual é a prova e qual a data? E você já tem o edital ou a lista de conteúdos?"

```
SE tem edital ENTÃO o edital É a estrutura de pastas — não invente outra
SE não tem    ENTÃO estrutura por matéria conforme a pessoa listar
```

**I2 — sempre**
> "Como você estuda hoje: videoaula, PDF, questões, resumo? E o que você faz com o erro numa questão?"

```
SE faz questões ENTÃO tipo `erro` (caderno de erro) é a pasta de maior valor — priorize
SE só lê        ENTÃO Resumos/ + revisão espaçada
```

**I3 — sempre**
> "Você revisa o que já estudou, ou só avança? Se revisa, com que frequência?"

**Não instale revisão espaçada para quem não revisa** — vira dívida.

---

## 6. Afunilamento, orçamento e estado do run

### 6.1 Orçamento de perguntas — dois orçamentos separados

São **dois orçamentos independentes**, ambos medidos por contagem em `transcricao.jsonl`.

| Orçamento | Escopo | Camadas | Teto | Como se mede |
|---|---|---|---|---|
| **Descoberta** | Entender a pessoa | Camada 0 + transversais + ramo + aprofundamento | **18** | `count(linhas com fase="descoberta")` |
| **Ajuste** | Qualificar pedidos no loop de confirmação | perguntas do §10.4 | **2 por rodada, 6 no total** | `count(linhas com fase="ajuste")` |

| Camada | Perguntas | Obrigatoriedade |
|---|---|---|
| Camada 0 | 7 | Todas, sempre |
| Transversais T1–T3 | 0 a 3 | Só se gatilhadas |
| Camada 1 (ramo) | `minimo_do_ramo` a 5 | Conforme §5.0 |
| Camada 2 (aprofundamento) | 0 a 3 | Só sob a regra 6.2 |
| **Total de descoberta** | **10 a 18** | **Teto absoluto: 18** |

Ao chegar em **12** perguntas de descoberta, avise:
> "Já tenho quase tudo. Mais duas ou três perguntas e eu te mostro a proposta."

Ao chegar em **18**, pare imediatamente e aplique a regra 6.5.
Estourou o orçamento de ajuste numa rodada → **encerre a rodada** e reapresente.

### 6.2 Quando aprofundar (Camada 2)

Só aprofunde se **pelo menos duas** condições forem verdadeiras:

1. A resposta contém nome próprio + número ou data.
2. O tema apareceu em duas perguntas diferentes sem você ter puxado.
3. A decisão de configuração depende disso e não há default seguro.
4. A pessoa se alongou espontaneamente (`palavras_resposta ≥ 40`).

Uma condição só → **não aprofunde**.

### 6.3 Quando parar — os 5 critérios, binários

Cada critério é uma expressão avaliável contra `transcricao.jsonl` e os `snapshots/`. Zero
julgamento.

| # | Critério | Expressão binária |
|---|---|---|
| S1 | Saturação de conteúdo | `diff(snapshots/contrato-q{n}.yaml, snapshots/contrato-q{n-2}.yaml) == ∅` |
| S2 | Trindade fechada + arquétipo definido | `trindade.{fonte,decisao,cadencia}.confianca == alta ∧ arquetipo.primario != null ∧ arquetipo.confianca ∈ {alta,media}` |
| S3 | Fadiga | `count(3 respostas consecutivas com palavras_resposta ≤ 5) ≥ 1` **OU** `resposta_normalizada ∈ LISTA_DESISTENCIA` |
| S4 | Teto | `count(transcricao where fase="descoberta") ≥ 18` |
| S5 | Pedido explícito | `resposta_normalizada ∈ LISTA_ENCERRAMENTO` |

```yaml
# _kit/data/listas-de-parada.yaml — conjuntos fixos, versionados com o kit
LISTA_DESISTENCIA:  ["não sei", "nao sei", "sei lá", "sei la", "tanto faz",
                     "você que sabe", "voce que sabe", "qualquer coisa",
                     "qualquer um", "pode ser qualquer coisa", "não faço ideia"]
LISTA_ENCERRAMENTO: ["vamos logo", "só monta", "so monta", "cria aí", "cria ai",
                     "pode criar", "chega", "já deu", "ja deu", "monta aí"]
```

Normalização antes da comparação: minúsculas, sem acento, sem pontuação de borda, espaços
colapsados.

Ao detectar fadiga (S3), diga:
> "Beleza, já tenho o suficiente pra montar uma primeira versão boa. O resto a gente ajusta com o
> vault rodando — é mais fácil corrigir uma pasta existente do que adivinhar agora."

### 6.4 Como lidar com "não sei"

Nunca repita a pergunta. Escada de três degraus, um por vez:

**Degrau 1 — múltipla escolha (3 opções + escape):**
> "Sem problema. Deixa eu facilitar: seria mais parecido com (a) {opção concreta},
> (b) {opção concreta}, ou (c) {opção concreta}? Se nenhuma servir, fala 'nenhuma'."

**Degrau 2 — default com permissão de recuo:**
> "Então eu vou deixar {default} por enquanto — é o mais comum pra quem trabalha como você.
> Se não fizer sentido depois, a gente muda em 1 minuto. Ok?"

**Degrau 3 — marcar e seguir:** `confianca: baixa`, `origem.tipo: default`. Componente com origem
`default` **não entra na v1** e aparece em `excluidos[]`.

> **Princípio:** "não sei" quase sempre significa "não faço isso hoje". Sinal negativo, não lacuna.
> Quem faz, sabe.

> **Atenção:** "não sei" e "você que sabe" também estão na `LISTA_DESISTENCIA` (S3) e, na fase de
> confirmação, disparam `aprovado_por_omissao` (§10.5). Não há contradição entre §6.4, §10.5 e
> §11.5 — os três tratamentos apontam para o mesmo lugar: **reduzir escopo**.

### 6.5 Contradição — primeira e segunda ocorrência

**Primeira contradição num campo** — protocolo de 3 passos, sempre nesta forma:

1. **Nomeie sem julgar.** Nunca diga "você se contradisse".
> "Deixa eu confirmar uma coisa, porque ouvi dois caminhos diferentes e quero acertar."

2. **Apresente os dois lados com o custo de cada um.**
> "Você me disse {A}, e também {B}. Se eu montar pensando em {A}, o vault fica {consequência de A}.
> Se for {B}, fica {consequência de B}."

3. **Peça arbitragem pelo comportamento, não pela preferência.**
> "Pensando no que você **realmente fez** nas últimas duas semanas — qual dos dois está mais perto
> da verdade?"

**Regra de desempate:** comportamento passado vence intenção declarada, sempre.

**Segunda contradição no MESMO campo** — pare de arbitrar:

```
contradicoes[campo] == 1  → arbitragem por comportamento (acima)
contradicoes[campo] >= 2  → PARAR de arbitrar
    campo.confianca = baixa
    campo.origem.tipo = default
    todo componente cuja origem aponte para esse campo NÃO entra na v1
    o item vai para excluidos[] com motivo_classe: contradicao_repetida
    e o motivo literal apresentado: "você me deu dois caminhos diferentes"
```

Contradição repetida não é falta de informação — é sinal de que o comportamento ainda não existe.
Componente sem comportamento não entra.

### 6.6 Regra do corte, tetos e modo mínimo

**Filtro obrigatório de cada componente candidato**, antes de derivar o contrato:

```
Para cada pasta / tipo / plugin / operação candidata:
  SE existe citação literal da entrevista que o justifica  → ENTRA (origem.tipo: humano)
  SE é derivável de outro componente que já entrou        → ENTRA (origem.tipo: derivado, com deriva_de)
  SE é camada obrigatória (§7.1)                          → ENTRA (origem.tipo: obrigatorio)
  SE foi pedido como feature sem rotina de uso            → excluidos[] (pedido_sem_rotina)
  SE veio de resposta com confianca: baixa                → excluidos[] (confianca_baixa)
  SE é "pode ser útil um dia"                             → NÃO ENTRA, nem em excluidos
```

**Classes de `motivo_classe` em `excluidos[]`:** `pedido_sem_rotina` · `confianca_baixa` ·
`fora_do_teto` · `contradicao_repetida` · `nao_citado` · **`removido_a_pedido`**.

> **O motivo específico prevalece sobre o genérico.** Item que o humano **pediu para tirar** no loop
> de confirmação recebe `removido_a_pedido` e o campo `ajuste_n` apontando para a linha do
> `ajustes.jsonl` que o originou — **nunca** `fora_do_teto`. O que a pessoa vai ler na confirmação é
> a fala dela, não uma regra de teto que ela não invocou.

**Tetos de estrutura — calibragem provisória.**

> **Base da calibragem:** os números **não** vêm de nenhum vault de referência. O **alvo** vem do
> limite de carga de navegação (7±2 itens no primeiro nível); o **teto** é o máximo tolerado antes
> de a estrutura passar a competir com a busca. **Critério de revisão:** revisar após 10 runs
> reais, comparando teto declarado × pastas efetivamente usadas em 30 dias. Até lá, tratar como
> guarda-corpo contra inchaço, **nunca como meta**.

| Arquétipo | Alvo (pastas 1º nível) | Teto (bloqueia) | Teto de plugins |
|---|---|---|---|
| A — Consultor/PJ | 8 | 12 | 8 |
| B — Empresa/Equipe | 7 | 10 | 7 |
| C — Criador | 6 | 8 | 6 |
| D — Pesquisador | 6 | 8 | 6 |
| E — Pessoal/PKM | **4** | **5** | **4** |
| F — Agência | 6 + 1 por cliente | 8 + 1 por cliente | 6 |
| G — Founder | 6 | 8 | 5 |
| H — Casos | 6 | 7 | 5 |
| I — Prova | 5 | 6 | 4 |

> **Não existe teto de templates.** O número de tipos é governado pela estrutura: todo tipo tem
> pasta (C-P03) e toda pasta de wiki tem tipo (C-P04). Só `fonte` (vive na zona imutável) e `daily`
> (vive no diário) podem existir sem pasta de wiki dedicada. Isso substitui um número mágico por
> uma invariante verificável.

> **Teto de plugins para iniciante:** `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de
> baixo para cima na ordem da tabela §7.5. Este limite **prevalece** sobre o teto do arquétipo
> (C-P06).

**Modo mínimo.** `modo: minimo` significa: **camada obrigatória (§7.1) + no máximo 3 pastas de wiki
+ 1 a 4 tipos**. Nada mais. É **obrigatório**, não sugerido, quando qualquer uma destas for
verdadeira:

| # | Gatilho |
|---|---|
| M1 | `trindade.completa == false` **com** cobertura de perguntas completa |
| M2 | Parada por fadiga (S3) **com** `trindade.completa == false` |
| M3 | Teto de 18 atingido **com** `trindade.completa == false` |
| M4 | `densidade_default > 0,30` |
| M5 | `arquetipo.primario` indefinido após desempate |
| M6 | `aprovacao.classificacao == aprovado_por_omissao` |
| M7 | Rodada 4 (proposta mínima congelada) |

**Cálculo de `densidade_default`:**
```
componentes_avaliaveis = pastas + tipos + plugins + operacoes   onde origem.tipo != "obrigatorio"
densidade_default      = count(origem.tipo == "default") / count(componentes_avaliaveis)
SE componentes_avaliaveis == 0 ENTÃO densidade_default = 0
```
Um vault majoritariamente inferido é um vault genérico com aparência de personalizado — o pior
produto possível deste kit.

**Script do Veredito de Vault Mínimo** (quando M1/M2/M3/M5 dispararem):

> "Olha, vou ser direto: pelo que você me contou, um vault completo agora provavelmente ia virar um
> monte de pasta vazia. O que eu recomendo é começar com o mínimo que já resolve: {pastas} e
> {tipos}. Você usa por duas semanas, e quando começar a incomodar por falta de espaço, a gente
> expande — eu deixo o kit pronto pra crescer. Topa?"

Isso não é fracasso da entrevista. É o resultado mais valioso que ela pode dar.

### 6.7 VETO-1 (cobertura) × C-P01 (Trindade) — a fórmula binária

```
cobertura = (perguntas_camada0_feitas == 7)
          ∧ (transversais_feitas == transversais_gatilhadas)
          ∧ (perguntas_ramo_feitas >= minimo_do_ramo[arquetipo])
          ∧ (campos_obrigatorios_preenchidos == campos_obrigatorios_totais)

SE cobertura == false
   → VETO-1. BLOQUEIA. Não existe contrato, não existe proposta, não existe apresentação.
     Ação: retomar a entrevista nas perguntas faltantes (listadas pelo validador).

SE cobertura == true ∧ trindade.completa == false
   → C-P01. NÃO bloqueia. Força modo: minimo (M1).
```

**Em uma frase: VETO-1 pune o entrevistador; C-P01 descreve o entrevistado.**

#### `default` NÃO conta como cobertura (norma)

> **`campos_obrigatorios_preenchidos` conta apenas campos com
> `origem.tipo ∈ {humano, derivado, obrigatorio}`. Campo preenchido por `default` (§6.4, degrau 3)
> NÃO conta.**

```
campos_obrigatorios_preenchidos = count(campos obrigatórios onde origem.tipo != "default")
```

**Por quê.** Cobertura mede **o trabalho do entrevistador**, e `default` é exatamente o
entrevistador desistindo de perguntar. Se `default` contasse, um agente poderia responder tudo por
conta própria, declarar `cobertura == true` e passar pelo VETO-1 **sem ter feito a entrevista**. A
mitigação por densidade (C-P20, >30% ⇒ modo mínimo) é um segundo anel de contenção, não substitui o
primeiro.

**Consequência aceita:** isto torna o VETO-1 mais fácil de disparar. É intencional. Um run travado
em "faltam perguntas" é um problema visível e barato; um vault inteiro construído sobre inferência é
um problema invisível e caro.

#### Precedência: parada por fadiga × VETO-1 — a Camada 0 é irrenunciável

A §11.5 manda **parar** diante de dois ou mais sinais de que a entrevista vai mal. A fórmula de
cobertura diz que sem cobertura não existe contrato. Os dois podem disparar juntos. Quem manda:

```
SE (S3 fadiga OU S5 pedido explícito de encerramento) disparou:

   ∧ perguntas_camada0_feitas == 7
     → VETO-1 é DISPENSADO. C-P19 emite AVISO em vez de BLOQUEIA.
       Grava cobertura_dispensada_por: "S3" | "S5" no 00-run.yaml.
       modo: minimo é OBRIGATÓRIO (regra M2).
       O run segue para EM_PROJETO e produz a proposta mínima.

   ∧ perguntas_camada0_feitas < 7
     → VETO-1 BLOQUEIA. A Camada 0 é IRRENUNCIÁVEL.
       O agente NÃO insiste nas perguntas (a doutrina proíbe insistir sob fadiga).
       Transição: EM_ENTREVISTA → ABORTADO (TR-06),
       motivo_do_estado: "fadiga antes da cobertura mínima da Camada 0".
       Nada é criado. A transcrição é preservada e a retomada é oferecida.
```

**Por que a Camada 0 é irrenunciável.** São 7 perguntas, entre 3 e 5 minutos. Quem desiste antes
disso não deu material para construir coisa nenhuma — nem o mínimo. O que sairia dali seria o vault
genérico do arquétipo com um nome próprio colado por cima, que é o pior produto possível deste kit.
Abortar não é falha: é o Veredito de Vault Mínimo levado ao seu caso extremo.

**Script obrigatório do aborte por fadiga precoce:**

> "Percebi que não é uma boa hora — e eu prefiro não montar nada no chute do que te entregar um
> monte de pasta que não é sua. Guardei o que você já me contou. Quando der, me chama que a gente
> retoma exatamente daqui: faltam {7 − N} perguntas rápidas e eu monto na sequência."

**Cálculo de `trindade.completa`:**
```
trindade.completa = (fonte.confianca ∈ {alta, media})
                  ∧ (decisao.confianca ∈ {alta, media})
                  ∧ (cadencia.confianca ∈ {alta, media})
                  ∧ (nenhuma das três tem origem.tipo == "default")
```
O campo **não é gravado** no `01-entrevista.yaml`. É saída do validador, publicada em
`validacao-rev<N>.json`.

### 6.8 Máquina de estados do run

> **Aviso normativo.** Diagrama é ilustração; **tabela de transições é contrato**. O desenho ASCII
> desta seção foi **removido**: ele tinha uma seta errada com consequência semântica (o ajuste
> apontava para `APROVADO`, o que fazia "tira o kanban" aprovar o run e pular o validador inteiro).
>
> **A tabela da §6.8.2 é a única fonte da verdade sobre transições. Transição não declarada nela é
> transição proibida.** Se outra seção deste documento exigir um movimento que não esteja na tabela,
> a tabela vence e o documento tem um defeito a corrigir — não o executor a improvisar.

#### 6.8.1 Os sete estados

| Estado | Significado | Pode escrever fora do run? | Terminal? |
|---|---|---|---|
| `EM_ENTREVISTA` | Colhendo testemunho | **NÃO** — só `transcricao.jsonl`, `01-entrevista.yaml`, `snapshots/` | não |
| `EM_PROJETO` | Derivando e validando o contrato | **NÃO** — só `02-contrato.yaml`, `validacao-rev<N>.json` | não |
| `AGUARDANDO_APROVACAO` | Proposta renderizada, aguardando o humano | **NÃO** — só `apresentacao-rev<N>.md`, `03-aprovacao.yaml` | não |
| `APROVADO` | Consentimento colhido e amarrado por hash | **SIM, e só a F3** | não |
| `CONSUMIDO` | A F3 executou o scaffold com sucesso | **NÃO** — a pasta do run vira imutável | **sim** |
| `SUSPENSO` | Abandono dentro do TTL | **NÃO** | não |
| `ABORTADO` | Run encerrado sem vault | **NÃO** — transcrição preservada para leitura | **sim** |

**Por que `CONSUMIDO` existe.** Sem ele, um run que a F3 já executou é byte a byte idêntico a um que
ela nunca tocou, e nada impede uma segunda execução contra o mesmo run. Com ele, a idempotência da
F3 é **estrutural**, não uma promessa de boa-fé:

```
F3 só executa se estado == APROVADO.
Concluído o scaffold → estado = CONSUMIDO, e a pasta do run passa a ser somente-leitura.
Nova execução da F3 contra um run CONSUMIDO → BLOQUEIA (VETO-8: retrocesso).
Mudança posterior no vault → run NOVO, tipo `evolucao` (§12). Nunca reabertura.
```

#### 6.8.2 Tabela de transições (normativa)

| # | Origem | Evento | Destino | Pré-condição (guarda) | Efeito colateral |
|---|---|---|---|---|---|
| **TR-01** | *(inexistente)* | Abrir run | `EM_ENTREVISTA` | `ambiente` da F0 disponível | Cria `00-run.yaml` e `transcricao.jsonl` vazia; `fase: F1` |
| **TR-02** | `EM_ENTREVISTA` | Resposta registrada | `EM_ENTREVISTA` | Orçamento de descoberta não estourado | Append na transcrição; grava `snapshots/contrato-q<n>.yaml`; roda `validate-perfil --rapido` |
| **TR-03** | `EM_ENTREVISTA` | Cobertura atingida | `EM_PROJETO` | `cobertura == true` (§6.7) **ou** VETO-1 dispensado por S3/S5 com Camada 0 completa | Congela `01-entrevista.yaml` (`imutavel_desde`); `fase: F2` |
| **TR-04** | `EM_ENTREVISTA` | Fim de sessão sem resposta | `SUSPENSO` | — | `expira_em = agora + 7d`; `ponto_de_suspensao: EM_ENTREVISTA` |
| **TR-05** | `EM_ENTREVISTA` | Mudança de arquétipo (VETO-B7) | `ABORTADO` | Camada 1 já iniciada | Motivo registrado; abre run novo com `origem_run` |
| **TR-06** | `EM_ENTREVISTA` | Fadiga precoce | `ABORTADO` | S3/S5 disparou **com** `camada0 < 7` | Motivo `"fadiga antes da cobertura mínima"`; script do §6.7; retomada oferecida |
| **TR-07** | `EM_PROJETO` | Validação com `BLOQUEIA` ≠ C-P19 | `EM_PROJETO` | O bloqueio é corrigível dentro do contrato | Nova `revisao`; linha em `ajustes.jsonl` com `acao: correcao_de_validacao` |
| **TR-08** | `EM_PROJETO` | C-P19 falhou (VETO-1) | `EM_ENTREVISTA` | Fadiga **não** disparada | Descongela `01-entrevista.yaml`; validador publica a lista de perguntas faltantes; `fase: F1` |
| **TR-09** | `EM_PROJETO` | Validação sem `BLOQUEIA` | `AGUARDANDO_APROVACAO` | Veredito `APTO_PARA_APRESENTACAO` | Executa `render(contrato)` → `apresentacao-rev<N>.md`; grava os dois `sha256` |
| **TR-10** | `EM_PROJETO` | Fim de sessão | `SUSPENSO` | — | `ponto_de_suspensao: EM_PROJETO` |
| **TR-11** | `EM_PROJETO` | Mudança de arquétipo | `ABORTADO` | — | Idem TR-05 |
| **TR-12** | `AGUARDANDO_APROVACAO` | **Pedido de ajuste** (tira / adiciona / enxuga / renomeia) | **`EM_PROJETO`** | `rodada < 4` ∧ orçamento de ajuste disponível | `revisao++`; linha em `ajustes.jsonl`; **contrato re-derivado ⇒ revalidação e re-render obrigatórios** |
| **TR-13** | `AGUARDANDO_APROVACAO` | Aprovação | `APROVADO` | **Gate de aprovação** (§10.6, passos 0–5) todo verde | `03-aprovacao.yaml` recebe a rodada; `estado = APROVADO` |
| **TR-14** | `AGUARDANDO_APROVACAO` | Rodada 3 encerrada sem aprovação | `AGUARDANDO_APROVACAO` | `rodada == 3` | Entra na **rodada 4**: `modo: minimo` (M7), contrato congelado, não aceita mais ajuste |
| **TR-15** | `AGUARDANDO_APROVACAO` | Recusa explícita, ou rodada 4 sem aprovação | `ABORTADO` | — | Nada é criado; motivo registrado; transcrição e ajustes preservados |
| **TR-16** | `AGUARDANDO_APROVACAO` | Silêncio / fim de sessão | `SUSPENSO` | — | `ponto_de_suspensao: AGUARDANDO_APROVACAO` |
| **TR-17** | `SUSPENSO` | Retomada confirmada | `EM_ENTREVISTA` | `ponto_de_suspensao == EM_ENTREVISTA` ∧ dentro do TTL ∧ arquétipo inalterado ∧ "continua" explícito | Linha na transcrição com `fase: "retomada"` |
| **TR-18** | `SUSPENSO` | Retomada confirmada | `EM_PROJETO` | `ponto_de_suspensao == EM_PROJETO` ∧ mesmas guardas | Revalidação integral antes de qualquer render |
| **TR-19** | `SUSPENSO` | Retomada confirmada | `AGUARDANDO_APROVACAO` | `ponto_de_suspensao == AGUARDANDO_APROVACAO` ∧ mesmas guardas ∧ **`sha256` do contrato e da apresentação ainda conferem** | Reapresenta a mesma `revisao`, sem re-render |
| **TR-20** | `SUSPENSO` | Retomada com contrato ou validação desatualizados | `EM_PROJETO` | `ponto_de_suspensao == AGUARDANDO_APROVACAO` ∧ hash **não** confere | Descarta a apresentação vencida; revalida e re-renderiza |
| **TR-21** | `SUSPENSO` | TTL vencido | `ABORTADO` | `agora > expira_em` | Transcrição preservada; run não reutilizável |
| **TR-22** | `APROVADO` | **Gate de construção** (§10.6) todo verde na F3 | `CONSUMIDO` | Scaffold concluído sem erro | Pasta do run vira somente-leitura; `ajustes.jsonl` copiado para o `log.md`; `fase: F3` |
| **TR-23** | `APROVADO` | **Gate de construção falhou** na F3 | `ABORTADO` | Qualquer passo 0–5 vermelho | Motivo registrado com o passo que falhou; abre run novo com `origem_run` herdando o testemunho (§10.6.3) |

**Terminais:** `CONSUMIDO` e `ABORTADO`. Nenhuma transição sai deles. Evolução do vault e nova
tentativa são sempre **run novo** com `origem_run`.

#### 6.8.3 Mapeamento estado × fase — a máquina é aninhada, não concorrente

Esta máquina **não compete** com o vocabulário F0–F8: ela é **aninhada** dentro dele.
`00-run.yaml.fase` deixa de ser estático e passa a acompanhar o estado.

| Estado | Fase (F0–F8) | Quem opera |
|---|---|---|
| `EM_ENTREVISTA` | **F1** | agente de entrevista |
| `EM_PROJETO` | **F2** | derivador + `validate-perfil` |
| `AGUARDANDO_APROVACAO` | **F2** | renderizador + humano |
| `APROVADO` | pós-condição de F2 / pré-condição de F3 | — |
| `CONSUMIDO` | **F3 concluída** (o run entra como insumo de F4–F8) | F3 |
| `SUSPENSO`, `ABORTADO` | transversais — preservam a última fase em `fase_ao_suspender` | — |

> **Consequência prática:** um agente que leia `fase: F1` num run em `AGUARDANDO_APROVACAO`
> concluiria que ainda está entrevistando. Rótulo que mente sobre a posição é pior do que rótulo
> ausente.

**Mudança de arquétipo (TR-05 / TR-11):**
```
SE arquetipo.primario mudar depois de a Camada 1 ter iniciado
  ENTÃO estado = ABORTADO ; abrir run_id novo com origem_run: <run_id anterior>
  A transcrição anterior é INPUT permitido (leitura), NUNCA resposta herdada.
  Toda pergunta de Camada 1 é refeita sob o novo roteamento.
  Camada 0 pode ser reaproveitada como leitura, mas cada resposta reaproveitada
  precisa ser RECONFIRMADA com o humano e regravada na transcrição do run novo.
```

Reaproveitar transcrição como leitura é economia legítima. Reaproveitar resposta como resposta é
montar o vault de outra pessoa.

### 6.9 Abandono e retomada

**Definição unificada de abandono.** A cobertura **não** faz parte da definição — se fizesse,
excluiria por construção o caso que a §10.4 exige (silêncio diante da proposta, com a cobertura já
completa).

```
abandono = ausência de resposta ao fim da sessão, em QUALQUER estado não-terminal
  → estado = SUSPENSO  (TR-04 · TR-10 · TR-16)
  → NADA é criado fora de _kit/runs/<run_id>/
  → grava ponto_de_suspensao = estado de origem
  → grava fase_ao_suspender = fase de origem
  → TTL = 7 dias corridos a partir do último timestamp gravado no run
  → TTL vencido → ABORTADO (TR-21). Transcrição preservada; run não reutilizável
```

O que determina o **tratamento** da retomada não é quanto foi respondido — é **de onde** o run saiu.

**Retomada — duas variantes, uma por ponto de suspensão.** Guardas comuns às duas:
`(transcrição íntegra) ∧ (arquétipo inalterado) ∧ (dentro do TTL)`. Em ambas é **obrigatório**
devolver um resumo de 3 linhas e obter "continua" explícito — o contexto **dele** também expirou.

**Variante A — suspensão em `EM_ENTREVISTA`** (TR-17). Faltam perguntas.

> "A gente parou no meio da montagem do seu vault, {N} dias atrás. Recapitulando em três linhas o
> que você já tinha me dito:
> 1. {arquétipo e para quem o vault trabalha}
> 2. {o que entra e com que frequência}
> 3. {a pergunta que o vault precisa responder}
>
> Continua valendo? Se sim, faltam {K} perguntas e a gente fecha. Se mudou alguma coisa, me fala
> qual que eu recomeço do ponto certo."

- "Continua" → `EM_ENTREVISTA`, retoma na pergunta seguinte, linha na transcrição com
  `fase: "retomada"`.
- "Mudou {X}" afetando o arquétipo → TR-05, ABORT + run novo.
- Sem resposta → permanece `SUSPENSO` até o TTL.

**Variante B — suspensão em `EM_PROJETO` ou `AGUARDANDO_APROVACAO`** (TR-18/TR-19/TR-20). **Não
faltam perguntas — falta uma decisão.** Executar a Variante A aqui seria perguntar de novo o que já
foi respondido, que é o pior jeito de reabrir uma conversa.

> "A gente parou {N} dias atrás, e você já tinha respondido tudo — o que faltou foi só você olhar a
> proposta e dizer se serve. Recapitulando em três linhas o que eu ia te entregar:
> 1. {N} pastas montadas em torno de {a frente principal}
> 2. O que entra: {fonte} · O que ela responde: "{pergunta recorrente}"
> 3. Deixei de fora, de propósito: {2 primeiros itens de `excluidos[]`}
>
> Quer que eu te mostre a proposta inteira de novo, ou já quer aprovar assim? Se alguma coisa mudou
> na sua rotina nesse meio-tempo, me fala o quê que eu refaço a parte afetada."

| Resposta | Transição | Observação |
|---|---|---|
| "Mostra de novo" / "Aprovo" — **e os hashes conferem** | TR-19 → `AGUARDANDO_APROVACAO` | Reapresenta a **mesma** `revisao`, sem re-render. O objeto é o mesmo que ele viu |
| "Mostra de novo" — **e os hashes não conferem** (contrato tocado, validador ou `render` atualizados) | TR-20 → `EM_PROJETO` | Descarta a apresentação vencida, revalida, re-renderiza e apresenta como **rodada nova** |
| Suspensão foi em `EM_PROJETO` | TR-18 → `EM_PROJETO` | Revalidação integral antes de qualquer render |
| "Mudou {X}" afetando o arquétipo | TR-11 → `ABORTADO` | Run novo com `origem_run` |
| Sem resposta | — | Permanece `SUSPENSO` até o TTL, depois TR-21 |

> **Regra de honestidade da retomada:** se o objeto mudou entre a suspensão e a retomada, **diga
> isso**. Reapresentar silenciosamente uma proposta diferente sob o mesmo enquadramento é a versão
> social do mesmo defeito que o duplo hash existe para impedir.

---

## 7. O mapa resposta → configuração

> Seção determinística. Cada gatilho tem consequência fixa e **ID de regra** (`R-*`), gravado em
> `origem.regra`. Caso não previsto → default do arquétipo + item em `pendencias` com
> `bloqueante: false`. **Nunca improvise fora desta tabela.**

### 7.0 Decisão canônica: o nome da zona imutável

> **O path da zona imutável é FIXO: `06-Fontes-Raw/`. Não varia por arquétipo, por idioma nem por
> preferência.**

**Por quê:**
1. **O hook precisa de um alvo estável.** `.githooks/pre-commit` rejeita modificação de arquivo
   existente sob esse path. Path variável significa hook gerado por template — mais uma superfície
   de erro no componente cuja falha é silenciosa e irreversível.
2. **Três artefatos referenciam o path:** o hook, o `AGENTS.md` e o `vault-lint`. Um nome, três
   consumidores.
3. **A pessoa nunca digita o path.** Quem navega até lá é o agente.
4. **O prefixo `06-`** garante posição estável no explorador e evita colisão com pasta pré-existente
   em vault brownfield.

**O que É livre:** o **rótulo** exibido ao humano (`zonas.imutavel.rotulo`) e as **subpastas**. Um
pesquisador vê "Papers e artigos originais" na apresentação enquanto o disco tem
`06-Fontes-Raw/Papers/`. Path canônico, rótulo livre.

**Exceção única — brownfield.** Se `ambiente.destino_estado == brownfield` e já existir uma pasta
cumprindo esse papel, o agente **pergunta** e grava `zonas.imutavel.path` com o valor existente +
`zonas.imutavel.path_canonico: false`. Nesse caso o hook é gerado a partir do campo, e o validador
emite AVISO.

### 7.1 Camada obrigatória (todo vault, `origem.tipo: obrigatorio`)

| Componente | Regra | Zona | Motivo |
|---|---|---|---|
| `00-Sistema/` | `R-OBR-01` | schema | Abriga `AGENTS.md`, `Templates/`, `types.yaml` |
| `00-Sistema/Templates/` | `R-OBR-02` | schema | — |
| `00-Sistema/types.yaml` | `R-OBR-03` | schema | Manifesto de tipos. Sem ele não há template determinístico nem lint |
| `06-Fontes-Raw/` | `R-OBR-04` | imutavel | Camada de fontes. É o que distingue este vault de um bloco de notas |
| `AGENTS.md` | `R-OBR-05` | schema | Manual do LLM |
| `index.md` | `R-OBR-06` | wiki | Catálogo. Porta de entrada de toda `*query` |
| `log.md` | `R-OBR-07` | wiki | Append-only. Memória institucional |
| `07-Diario/` + tipo `daily` + template `Daily` | `R-OBR-08` | diario | **Camada de diário.** Continuidade (retomar de onde parou), rastreabilidade (o que foi feito e decidido, com data) e **pendência visível** (`- [ ] ... 📅 YYYY-MM-DD`). É a única camada que responde *"o que falta fazer?"* — as outras respondem *"o que se sabe?"*. Entra em todo vault, inclusive no mínimo |

> **Por que o diário é obrigatório e não derivado.** Um vault não serve só para não perder dado: serve
> para **organizar o projeto**, **pesquisar** e **saber o que precisa ser feito e o que ficou pendente**.
> A wiki e a zona imutável cobrem as duas primeiras funções; a terceira só o diário cobre. Por isso
> ninguém pergunta ao humano se ele quer um diário — a entrevista descobre **o que precisa estar nele**
> e **com que ritmo**. Diário em `excluidos[]` é erro de derivação, nunca escolha do humano.

### 7.2 Zonas — toda pasta declara a sua

`zona ∈ {schema, imutavel, wiki, inbox, diario}`. É o que gera as regras do `AGENTS.md` e o alcance
dos hooks. Pasta sem zona reprova em C-P13.

| Zona | Mutabilidade | Quem escreve | Hook |
|---|---|---|---|
| `schema` | Co-evolução | humano + LLM | — |
| `imutavel` | Só criação de arquivo novo | humano deposita, LLM só lê | `pre-commit` rejeita modificação |
| `wiki` | Livre para o LLM | LLM mantém | — |
| `inbox` | Append-only após triagem | humano captura, LLM tria | — |
| `diario` | Append-only no dia | ambos | — |

### 7.3 Pastas condicionais

| Gatilho na entrevista | Pasta | Regra | Zona |
|---|---|---|---|
| P0.6 listou ≥2 organizações | `01-Empresas/` (ou `Clientes/`) | `R-PASTA-01` | wiki |
| P0.6 listou ≥3 pessoas com papel | `02-Pessoas/` | `R-PASTA-02` | wiki |
| A4/B2 identificou frente operacional | `03-Operacoes/` + subpastas **citadas** | `R-PASTA-03` | wiki |
| A4/C4 identificou frente de marketing | `04-Marketing-e-Lancamentos/` + subpastas **citadas** | `R-PASTA-04` | wiki |
| D3 = "cruzar" · E3 = sim · F2 achou repetível · P0.4 citou reconsulta | `05-Conhecimento/` | `R-PASTA-05` | wiki |
| P0.5 tem compromisso fixo recorrente | `07-Diario/Resumos/` (a pasta `07-Diario/` já entrou por `R-OBR-08`) | `R-PASTA-07` | diario |
| Citou "mapa", "visão geral", "fluxo desenhado" | `08-Canvas/` | `R-PASTA-08` | wiki |
| ≥3 tipos com frontmatter estruturado **e** pedido explícito de visão agregada | `09-Panoramas/` | `R-PASTA-09` | wiki |
| A1 (parte variável) ou G1 (métricas) | `10-Contrato-e-Metas/` | `R-PASTA-10` | wiki |
| A2 com ≥2 fontes de demanda | `11-Inbox-Demandas/` | `R-PASTA-11` | inbox |
| T2 = "os dois" | `12-Reunioes/` (+ par imutável em raw) | `R-PASTA-12` | wiki |
| H1 = dado sensível | `Casos/` isolada | `R-PASTA-13` | wiki |
| I1 = tem edital | pastas espelhando o edital | `R-PASTA-14` | wiki |
| F1 = multi-cliente | `Clientes/{Nome}/` | `R-PASTA-15` | wiki |

**Subpastas de `06-Fontes-Raw/`** — uma por material de P0.3 com frequência ≥ mensal (`R-RAW-01`):

| Material citado | Subpasta |
|---|---|
| reunião gravada, call, áudio | `Transcricoes/` |
| PDF, artigo, paper | `Artigos/` ou `Papers/` |
| documento do cliente/empresa | `Docs-Cliente/` ou `Docs-Internos/` |
| curso, aula, treinamento | `Aprendizado/` |
| print, imagem, criativo | `Assets/` |
| referência de conteúdo alheio | `Swipe/` |
| conversa de WhatsApp/e-mail relevante | `Conversas/` |
| qualquer material esporádico | `Diversos/` |

### 7.4 Tipos — pasta, template e frontmatter obrigatório

> **Template não é nome — é contrato de campos.**

**Base comum obrigatória em TODO tipo** (`tipos_base_obrigatorio`, declarada uma vez):

| Campo | Tipo | Valores |
|---|---|---|
| `type` | enum | o `id` do próprio tipo |
| `status` | enum | definido por tipo |
| `tags` | lista | pode ser vazia |
| `created` | data | `YYYY-MM-DD` |
| `updated` | data | `YYYY-MM-DD` |

**Catálogo de tipos** — gatilho, pasta e campos **além** da base:

| Gatilho | `id` do tipo | Pasta | Campos obrigatórios adicionais | Regra |
|---|---|---|---|---|
| `01-Empresas/` existe | `empresa` | `01-Empresas/` | `setor`, `papel_no_trabalho` | `R-TIPO-01` |
| `02-Pessoas/` existe | `pessoa` | `02-Pessoas/` | `organizacao`, `papel`, `canal_de_contato` | `R-TIPO-02` |
| Sempre (raw existe) | `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` | `R-TIPO-03` |
| `07-Diario/` existe | `daily` | `07-Diario/` | `data` | `R-TIPO-04` |
| Bloco OPERACOES + citação | `processo` | `03-Operacoes/Processos/` | `owner_atual`, `frequencia`, `cliente_do_processo` | `R-TIPO-05` |
| Citação de travamento | `gargalo` | `03-Operacoes/Gargalos/` | `processo_pai`, `impacto`, `quantificado` | `R-TIPO-06` |
| Citação de automação | `automacao` | `03-Operacoes/Automacoes/` | `gatilho`, `ferramenta`, `processo_pai` | `R-TIPO-07` |
| Citação de integração | `integracao` | `03-Operacoes/Integracoes/` | `sistema_a`, `sistema_b`, `direcao` | `R-TIPO-08` |
| Citação de agente de IA | `agente-ia` | `03-Operacoes/Agentes-IA/` | `modelo`, `funcao`, `guardrails` | `R-TIPO-09` |
| Bloco MARKETING + citação | `produto` | `04-.../Produtos/` | `publico`, `preco`, `estagio` | `R-TIPO-10` |
| Citação de lançamento | `lancamento` | `04-.../Lancamentos/` | `produto`, `data_inicio`, `meta` | `R-TIPO-11` |
| Citação de funil | `funil` | `04-.../Funis/` | `produto`, `etapas`, `metrica_principal` | `R-TIPO-12` |
| `12-Reunioes/` existe | `reuniao` | `12-Reunioes/` | `data`, `participantes`, `transcricao_link` | `R-TIPO-13` |
| `11-Inbox-Demandas/` existe | `demanda` | `11-Inbox-Demandas/` | `solicitante`, `peso`, `decisao` | `R-TIPO-14` |
| `05-Conhecimento/` existe | `conceito` | `05-Conhecimento/` | `definicao_curta`, `fontes` | `R-TIPO-15` |
| `10-Contrato-e-Metas/` existe | `meta` | `10-Contrato-e-Metas/` | `indicador`, `baseline`, `alvo`, `janela` | `R-TIPO-16` |
| Projeto com início e fim citado | `projeto` | `Projetos/` | `objetivo`, `inicio`, `fim_previsto` | `R-TIPO-17` |
| D2/D3 (acadêmico) | `nota-de-leitura` | `Leituras/` | `autor`, `ano`, `doi`, `citacao_literal`, `comentario_proprio` | `R-TIPO-18` |
| C2 (pipeline) | `conteudo` | `Conteudo/**` | `canal`, `formato`, `data_publicacao` — `status` = **etapas literais do C2** | `R-TIPO-19` |
| C3 (swipe) | `referencia` | `06-Fontes-Raw/Swipe/` | `autor`, `link`, `por_que_funcionou` | `R-TIPO-20` |
| G2 (decisão repetida) | `decisao` | `Decisoes/` | `contexto`, `opcoes`, `escolha`, `motivo`, `data` | `R-TIPO-21` |
| H2 | `caso` | `Casos/` | `identificador_pseudonimizado`, `inicio`, `status_clinico_ou_processual` | `R-TIPO-22` |
| H2 | `atendimento` | `Casos/{caso}/` | `caso_pai`, `data`, `conduta` | `R-TIPO-23` |
| I2 = faz questões | `erro` | `Erros/` | `questao`, `minha_resposta`, `resposta_correta`, `conceito_raiz` | `R-TIPO-24` |
| Cadência semanal ativa | `resumo-semana` | `07-Diario/Resumos/` | `semana`, `periodo` | `R-TIPO-25` |

**Invariantes (verificadas em C-P03/C-P04/C-P14):**
- Todo tipo tem **exatamente uma** pasta.
- Toda pasta de zona `wiki`, `inbox` ou `diario` tem **pelo menos um** tipo ou seed.
- Só `fonte` e `daily` podem existir sem pasta de wiki dedicada.
- Nenhum campo obrigatório pode conter macro de template no `types.yaml` (VETO-4 — macro é do
  template, não do manifesto).

### 7.5 Plugins — config estruturada, nunca prosa

Plugin sem gatilho reprova em C-P05; config em prosa reprova em C-P15.

| Gatilho | `id` | Forma da config |
|---|---|---|
| ≥2 tipos | `templater-obsidian` | `folder_templates: [{pasta, template}]` — um par por tipo |
| ≥3 tipos com frontmatter | `bases` (core) ou `dataview` | `paineis: [{nome, tipo_alvo, colunas[], filtro}]` |
| `07-Diario/` ativo | `calendar` | `pasta_diario`, `formato_data` |
| P0.7 quer git | `obsidian-git` | `auto_commit_min`, `push_automatico: false`, `mensagem_padrao` |
| ≥3 tipos de alta frequência | `quickadd` | `atalhos: [{nome, tipo, pasta, template}]` — máx. 5 |
| C2 com ≥3 etapas ou A2 com triagem | `obsidian-kanban` | `board_path`, `colunas[]` (= estados literais informados) |
| **Sempre** — stack padrão (ESSENCIAL) | `obsidian-tasks-plugin` | `global_filter: null` |
| **Sempre** — stack padrão (ESSENCIAL) | `obsidian-excalidraw-plugin` | `pasta` (a pasta **tem que existir** antes de ativar) |
| I3 = revisa | `spaced-repetition` | `decks[]` |

> **Sobre os dois "Sempre" da tabela (mudança de 26/07/2026).** `obsidian-tasks-plugin` e
> `obsidian-excalidraw-plugin` deixaram de depender de gatilho na fala e passaram a **ESSENCIAIS**
> do stack de referência — justificativa na seção 3.5 de `docs/pt-BR/05-stack-e-plugins.md`.
> Para C-P05, **a origem do gatilho é o próprio stack padrão do kit**, e é assim que deve ser
> declarada em `origem`. Continuam passíveis de corte por teto (C-P06) ou por contexto real
> (a pessoa já usa Todoist, por exemplo) — mas o corte vai para `excluidos[]` com motivo,
> **nunca com "é opcional"**.
>
> `realclaudian` (Claudian) **não entra** por gatilho de entrevista: é recomendado com condições,
> fora da instalação padrão. Ver seção 5b do mesmo documento.

**Ordem de corte para `nivel_tecnico: iniciante`** (mantém os 4 primeiros, de cima para baixo):
templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban →
spaced-repetition.

### 7.6 Operações — cada uma com fluxo, zonas e vetos

Booleano não basta: a F4 tem que escrever a seção do `AGENTS.md` e, sem fluxo declarado, escreveria
de memória (VETO-7). Toda operação declara `fluxo[]`, `escreve_em[]`, `proibido_em[]` e `vetos[]`.

| Gatilho | Comando | Fluxo resumido | Escreve em | Proibido em |
|---|---|---|---|---|
| Sempre | `*ingest <fonte>` | ler fonte → conversar → registrar fonte → tocar páginas wiki → atualizar index → apender log | wiki, index, log | imutavel |
| Sempre | `*query <pergunta>` | ler index → ler páginas → sintetizar com citações → arquivar se valioso → apender log | wiki, log | imutavel |
| Sempre | `*lint` | varrer contradição, órfã, cross-ref, frontmatter, stale → issue no log | log | imutavel |
| ≥2 tipos | `*new <tipo> <nome>` | validar tipo em types.yaml → aplicar template → atualizar index | wiki, index | imutavel |
| P0.2 revelou perda em conversa | *capture passiva* | apender no Inbox rápido do daily de hoje | diario | imutavel, wiki |
| capture passiva ativa | `*salva [<tipo>:] <conteúdo>` | classificar → identificar alvo → aplicar template → index → log → confirmar em 1 frase | wiki, index, log | imutavel |
| `07-Diario/` com inbox | `*processa-inbox [data]` | ler inbox → classificar → apresentar plano → executar → marcar ✅ → log | wiki, diario, index, log | imutavel |
| `11-Inbox-Demandas/` existe | `*triar <demanda>` | classificar peso → decidir ACEITAR/NEGOCIAR/REJEITAR/ENFILEIRAR → registrar | inbox, log | imutavel |
| `09-Panoramas/` existe | `*panorama` | recalcular painéis a partir do frontmatter | wiki | imutavel |
| Cadência semanal | `*resumo-semana` | ler log da semana → gerar resumo → gravar | diario, log | imutavel |
| D3 = "cruzar" | `*lint --contradicoes` | cruzar afirmações entre fontes → marcar divergência | wiki, log | imutavel |
| F1 multi-cliente | *isolamento de contexto* | regra no AGENTS.md: não cruzar clientes sem autorização | — | — |
| H1 sensível | *regra de sigilo* | seção obrigatória no topo do AGENTS.md | — | — |

**Vetos aplicáveis a toda operação que escreve:** `VETO-3` (escrita em zona imutável), `VETO-7`
(invenção sem fonte), `VETO-12` (índice divergente).

### 7.7 Cadência

| Gatilho (P0.5) | Configuração |
|---|---|
| Compromisso fixo semanal | Resumo semanal na **véspera** do compromisso; registro diário ancorado no dia de trabalho |
| Compromisso diário | Registro por dia de calendário; resumo no último dia útil |
| Só mensal | Registro **por sessão de trabalho** (o diário permanece). Weekly notes + resumo mensal |
| Nenhum compromisso fixo | **Sem cadência automática** e sem `Resumos/`. O diário permanece, com registro por sessão de trabalho |
| Prazo com data final (D4, I1) | Contagem regressiva + marcos a partir da data |

### 7.8 Camada git

| Gatilho | Componente |
|---|---|
| P0.7 quer git | `.git` + `.gitignore` (`.obsidian/workspace.json`, `.trash/`) |
| git + zona imutável | Hook `pre-commit` rejeitando modificação sob `zonas.imutavel.path`; só criação permitida; bypass exige entrada no `log.md` (VETO-15) |
| git + `nivel_tecnico: iniciante` | Auto-commit + **push manual**; comandos documentados no shell de `ambiente.shell` |
| `dado_sensivel: true` ou F3 isolamento | `repositorio ∈ {privado, nenhum}` **obrigatório** (C-P07 / VETO-16) |
| **P0.7 sem git** | Sem `.git`. **`zonas.imutavel.enforcement: convencao`** — e o `AGENTS.md` tem que dizer, com estas palavras, que a imutabilidade é **convenção e não é verificada por ninguém**. Anunciar "camada imutável" sem executor é VETO-10 na origem |

---

## 8. Os artefatos de saída

### 8.1 Por que quatro arquivos e não um

Um arquivo único misturaria **testemunho** (o que o humano disse) e **derivação** (o que o agente
decidiu). Três consequências verificáveis: não dá para re-derivar quando as regras da §7 mudarem,
não dá para saber o que exatamente o humano aprovou, e toda correção de derivação parece correção
de testemunho.

| Arquivo | Natureza | Autor da verdade | Mutabilidade | Schema |
|---|---|---|---|---|
| `00-run.yaml` | Identidade e estado do run | processo | mutável (só `estado` e timestamps) | §8.2 |
| `01-entrevista.yaml` | **Testemunho** | o humano | **imutável** após `cobertura == true` | [`schemas/01-entrevista.schema.yaml`](schemas/01-entrevista.schema.yaml) |
| `02-contrato.yaml` | **Derivação** | o agente, via regras `R-*` | versionado por `revisao` | [`schemas/02-contrato.schema.yaml`](schemas/02-contrato.schema.yaml) |
| `03-aprovacao.yaml` | Prova de consentimento | o humano | append de uma entrada por rodada | [`schemas/03-aprovacao.schema.yaml`](schemas/03-aprovacao.schema.yaml) |
| `transcricao.jsonl` | Registro literal | o processo | **append-only** | [`schemas/transcricao.jsonl.md`](schemas/transcricao.jsonl.md) |
| `ajustes.jsonl` | Histórico do loop | o processo | **append-only** | §8.3 |

> Não existe um "perfil unificado" autoral. Se alguma fase precisar de uma visão única, ela é
> **gerada** (`render-perfil`), nunca escrita à mão.

### 8.2 `00-run.yaml`

```yaml
schema: "memex-kit/run"
schema_versao: "3.0"

run_id: "2026-07-26-a1"
origem_run: null                 # preenchido quando o run nasce de um ABORT
tipo_de_run: entrevista          # entrevista | evolucao (§12)

estado: APROVADO                 # EM_ENTREVISTA | EM_PROJETO | AGUARDANDO_APROVACAO
                                 # | APROVADO | CONSUMIDO | SUSPENSO | ABORTADO
fase: F2                         # DERIVADO DO ESTADO (§6.8.3) — nunca estático.
                                 # EM_ENTREVISTA=F1 · EM_PROJETO=F2 · AGUARDANDO_APROVACAO=F2
                                 # APROVADO=fronteira F2/F3 · CONSUMIDO=F3
                                 # SUSPENSO/ABORTADO=preserva fase_ao_suspender
transicao_anterior: "TR-13"      # ID da última transição executada (§6.8.2)
motivo_do_estado: "gate de aprovação verde em 2026-07-26T14:41:02-03:00"

iniciado_em: "2026-07-26T14:01:03-03:00"
ultima_atividade_em: "2026-07-26T14:41:02-03:00"
ttl_suspensao_dias: 7
expira_em: null                  # só preenchido quando estado == SUSPENSO
ponto_de_suspensao: null         # estado de onde o run saiu ao suspender (§6.9)
fase_ao_suspender: null

cobertura_dispensada_por: null   # null | "S3" | "S5" — VETO-1 dispensado por fadiga
                                 # ou pedido de encerramento, com Camada 0 completa (§6.7)

scaffold:                        # preenchido só na transição TR-22
  executado_em: null
  executado_por: null            # ex.: "_kit/bin/scaffold.mjs@2.1.0"
  arvore_sha256: null            # hash da árvore criada — prova de idempotência
  run_somente_leitura: false     # vira true junto com estado = CONSUMIDO

orcamento:
  descoberta_teto: 18
  ajuste_teto_por_rodada: 2
  ajuste_teto_total: 6
  # os valores REALIZADOS não são gravados aqui: são contados em transcricao.jsonl
  # pelo validador. Campo derivado não vira dado.

modo: completo                   # completo | minimo — decidido pelas regras M1..M7 (§6.6)
modo_forcado_por: null           # null | M1 | M2 | M3 | M4 | M5 | M6 | M7

rodada_atual: 2
rodadas_teto: 4                  # a 4ª é a proposta mínima congelada (§10.7)
```

### 8.3 `ajustes.jsonl` — o histórico do loop

O vault **não existe** durante o loop de confirmação — o loop acontece antes do scaffold. Por isso o
histórico das decisões que moldaram o vault vive no run, append-only, e é **copiado para o `log.md`
na F3** como primeira entrada, sob o cabeçalho `## [YYYY-MM-DD] setup | decisões da montagem`.

```jsonl
{"n":1,"rodada":1,"ts":"2026-07-26T14:35:40-03:00","pedido_literal":"tira o kanban, não vou usar board","acao":"remover","alvo":"plugins[obsidian-kanban]","efeito_cascata":["excluidos[] += plugin kanban"],"revisao_antes":1,"revisao_depois":2,"perguntas_de_ajuste_usadas":0}
{"n":2,"rodada":2,"ts":"2026-07-26T14:38:02-03:00","pedido_literal":"e se eu quisesse guardar minhas ideias de post?","acao":"qualificar","alvo":"pasta Ideias/","pergunta_de_ajuste":"AJ1","resposta_literal":"na real eu nunca fiz isso, deixa pra lá","desfecho":"nao_entra","efeito_cascata":["excluidos[] += Ideias/ (pedido_sem_rotina)"],"revisao_antes":2,"revisao_depois":2,"perguntas_de_ajuste_usadas":1}
```

**Campos:** `n`, `rodada`, `ts`, `pedido_literal` (palavras exatas do humano),
`acao ∈ {remover, adicionar, renomear, enxugar, qualificar}`, `alvo` (caminho no contrato),
`efeito_cascata[]` (o que caiu junto), `revisao_antes`/`revisao_depois`,
`perguntas_de_ajuste_usadas` (conta contra o orçamento da §6.1).

### 8.4 Regra de integridade do lastro

Para todo item de `lastro[]` no testemunho e toda `origem.citacao` no contrato, a `citacao` tem que
ser **substring exata** de `transcricao.jsonl[transcricao_n].resposta_literal`. Falhou o substring →
o campo perde o lastro humano e vira `default`, contando para a densidade da regra M4.

---

## 9. O validador — `validate-perfil`

### 9.1 Regra autobloqueante

> Enquanto `_kit/bin/validate-perfil.mjs` não existir, a F1 **não pode declarar validação**. Ela
> grava `validacao: nao_executada` em `validacao-rev<N>.json`, e isso, por si só, **bloqueia a F3**.
> Um kit sem validador não constrói vault — em vez de construir sem verificar.

Veto declarado em prosa sem executor é convenção, não validação (VETO-10).

### 9.2 Contrato do executor

| Item | Valor |
|---|---|
| **Caminho** | `_kit/bin/validate-perfil.mjs` |
| **Invocação** | `node _kit/bin/validate-perfil.mjs --run _kit/runs/<run_id>` |
| **Lê** | `00-run.yaml`, `01-entrevista.yaml`, `02-contrato.yaml`, `transcricao.jsonl`, `ajustes.jsonl`, `snapshots/`, `_kit/data/listas-de-parada.yaml` |
| **Escreve** | `validacao-rev<N>.json` |
| **Exit code** | `0` = sem bloqueio · `1` = ≥1 BLOQUEIA · `2` = erro de execução **ou binário ausente** (tratado como bloqueio) |
| **Quando roda** | (a) após cada resposta, em modo `--rapido` (só C-P01, C-P19, C-P20); (b) integralmente antes de gerar qualquer `apresentacao-rev<N>.md` (TR-09); (c) **de novo como PASSO 0 do gate de construção da F3** — §10.6.2, item normativo, não opcional |

**Atestação — o relatório não pode ser forjável por transcrição.** Um JSON de saída cujos campos são
todos strings é um **template de fabricação da própria validação**: basta copiar. Por isso:

```
Todo validacao-rev<N>.json DEVE conter:

  arquivos_validados: [ {path, sha256, bytes} , … ]   # um por arquivo LIDO
  executor_sha256: "<hash do próprio validate-perfil.mjs>"
  assinatura: "<sha256 de (arquivos_validados ++ resultados ++ executor_sha256)>"

E o PASSO 0 do gate (§10.6.2) DEVE:
  1. recalcular o sha256 de cada arquivo em arquivos_validados[] e comparar;
  2. recalcular a assinatura e comparar;
  divergência em qualquer um → BLOQUEIA.
```

Com isso, forjar o passe deixa de ser digitar um veredito e passa a exigir forjar hashes de arquivos
que a própria F3 relê — o que a comparação derruba.

> **Dependência externa declarada.** O PASSO 0 é uma obrigação que a F1 especifica para a F3.
> Enquanto a documentação da F3 não incorporar "re-executar `validate-perfil` antes do primeiro
> `mkdir`", o autobloqueio é uma promessa entre documentos, não um mecanismo.

**Severidades:** `BLOQUEIA` (não gera apresentação, não constrói) · `FORCA_MINIMO` (segue, mas
`modo: minimo`) · `AVISO` (registra e mostra na confirmação).

### 9.3 Os 24 checks

| ID | Checa | Severidade |
|---|---|---|
| **C-P01** | `trindade.completa` pela fórmula da §6.7 | FORCA_MINIMO |
| **C-P02** | `count(pastas 1º nível) ≤ teto[arquetipo]`; `> alvo` emite aviso | BLOQUEIA / AVISO |
| **C-P03** | Todo tipo tem pasta declarada e existente no contrato | BLOQUEIA |
| **C-P04** | Toda pasta de zona wiki/inbox/diario com `container: false` tem ≥1 tipo ou ≥1 seed | BLOQUEIA |
| **C-P05** | Todo plugin tem gatilho na tabela §7.5 | BLOQUEIA |
| **C-P06** | `nivel_tecnico == iniciante` ⇒ `count(plugins) ≤ 4` | BLOQUEIA |
| **C-P07** | `dado_sensivel == true` ⇒ `repositorio ∈ {privado, nenhum}` ∧ `sync_nuvem_permitido == false` | BLOQUEIA (**VETO-16**) |
| **C-P08** | `cadencia.daily_notes == true` **sempre** — a camada de diário é obrigatória (`R-OBR-08`); `07-Diario/` presente, com `zona: diario` e `origem.tipo: obrigatorio`, e ausente de `excluidos[]` | BLOQUEIA |
| **C-P09** | Todo `origem.tipo == humano` tem `citacao` **substring exata** de `transcricao[transcricao_n].resposta_literal`; todo `derivado` tem `deriva_de` apontando para componente existente | BLOQUEIA |
| **C-P10** | Coerência entre `03-aprovacao.yaml` e o contrato (duplo hash, §10.6) | BLOQUEIA |
| **C-P11** | Todos os YAML do run fazem parse e batem com o `schema_versao` | BLOQUEIA |
| **C-P12** | `vault.path` absoluto, válido para `ambiente.so`, com `destino_estado` declarado e `confirmado_pelo_humano == true` | BLOQUEIA |
| **C-P13** | Toda pasta declara `zona`; `zonas.imutavel.path` presente; se `path_canonico == false`, emite aviso | BLOQUEIA / AVISO |
| **C-P14** | Todo tipo tem `template`, `status_valores` e `frontmatter_obrigatorio`; nenhum campo do manifesto contém macro | BLOQUEIA |
| **C-P15** | `plugins[].config` é objeto tipado conforme §7.5, nunca string em prosa | BLOQUEIA |
| **C-P16** | Toda operação declara `fluxo[]`, `escreve_em[]`, `proibido_em[]`, `vetos[]`; nenhuma escreve em zona `imutavel` | BLOQUEIA |
| **C-P17** | Todo `seed.paginas[]` tem `conteudo_origem ∈ {citacao, fonte_raw, vazio}`; `citacao` exige citação verificável | BLOQUEIA |
| **C-P18** | ≥1 `criterio_de_sucesso` com `enunciado`, `medida`, `alvo`, `horizonte`, cada um ligado a uma `dor` | BLOQUEIA |
| **C-P19** | Cobertura de perguntas pela fórmula da §6.7 | BLOQUEIA (**VETO-1**) |
| **C-P20** | `densidade_default ≤ 0,30` | FORCA_MINIMO |
| **C-P21** | `count(descoberta) ≤ 18` ∧ `count(ajuste) ≤ 6` ∧ `count(ajuste por rodada) ≤ 2` | AVISO / BLOQUEIA na 2ª ocorrência |
| **C-P22** | Toda `pendencia` tem `bloqueante`, `dono` e `resolver_ate`; se `bloqueante == true`, bloqueia | BLOQUEIA |
| **C-P23** | Todo `excluidos[]` tem `motivo_classe`, `motivo_humano` e `apresentar_na_confirmacao == true` | BLOQUEIA |
| **C-P24** | `git.ativo == false` ⇒ `zonas.imutavel.enforcement == convencao`; e o texto do `AGENTS.md` gerado não pode chamar de "veto" | BLOQUEIA |

**Precedências:**
- `C-P19` (VETO-1) é avaliado **primeiro**. Se falhar, nenhum outro check roda: não existe contrato
  para validar.
- `FORCA_MINIMO` de C-P01/C-P20 é aplicado **antes** de C-P02/C-P06, porque o modo mínimo muda os
  tetos.

### 9.4 Forma da saída

> **Aviso de publicação.** O que segue é **a forma do relatório, não um relatório**. Todo campo que
> só o binário pode produzir aparece como `<gerado-pelo-validador>`, e **nenhum valor de veredito é
> publicado em forma copiável** — um exemplo preenchido seria exatamente o template de fabricação
> que a atestação da §9.2 existe para impedir.

```json
{
  "schema": "memex-kit/validacao",
  "run_id": "<run_id>",
  "revisao": 2,
  "executado_em": "<gerado-pelo-validador>",
  "executor": "<gerado-pelo-validador>",
  "executor_sha256": "<gerado-pelo-validador>",
  "arquivos_validados": [
    {"path": "00-run.yaml",        "sha256": "<gerado-pelo-validador>", "bytes": "<gerado>"},
    {"path": "01-entrevista.yaml", "sha256": "<gerado-pelo-validador>", "bytes": "<gerado>"},
    {"path": "02-contrato.yaml",   "sha256": "<gerado-pelo-validador>", "bytes": "<gerado>"},
    {"path": "transcricao.jsonl",  "sha256": "<gerado-pelo-validador>", "bytes": "<gerado>"},
    {"path": "ajustes.jsonl",      "sha256": "<gerado-pelo-validador>", "bytes": "<gerado>"}
  ],
  "assinatura": "<gerado-pelo-validador>",
  "derivados": {
    "perguntas_descoberta": 0, "perguntas_ajuste": 0, "duracao_min": 0,
    "pastas_primeiro_nivel": 0, "alvo_arquetipo": 0, "teto_arquetipo": 0,
    "tipos": 0, "plugins": 0,
    "componentes_avaliaveis": 0, "componentes_default": 0, "densidade_default": 0.0,
    "trindade_completa": true, "cobertura": true
  },
  "resultados": [ {"id": "C-P19", "status": "ok|aviso|forca_minimo|bloqueia", "detalhe": "..."} ],
  "resumo": {"bloqueios": "<gerado-pelo-validador>",
             "forca_minimo": "<gerado-pelo-validador>",
             "avisos": "<gerado-pelo-validador>"},
  "veredito": "<gerado-pelo-validador>",
  "modo_resultante": "<gerado-pelo-validador>"
}
```

Os `derivados` são os únicos números que o leitor pode conferir à mão contra o contrato — e é
exatamente o que se espera que ele faça. O veredito agregado **só existe assinado, saindo do
binário**.

Um exemplo completo de saída, contra um caso fictício que passa na bateria, está em
[`EXAMPLE.md`](EXAMPLE.md).

---

## 10. F2 — o roteiro de confirmação e o gate de aprovação

Nada é criado fora de `_kit/runs/<run_id>/` antes deste passo terminar em verde. Nem uma pasta.
Nem um arquivo vazio.

### 10.0 A aprovação humana é indelegável — regra de autonomia

> **`modo_interacao: autopilot` NUNCA cobre esta seção.** Modo de autonomia governa **execução**;
> nunca **consentimento**. Nenhum modo, flag, configuração ou instrução de sessão autoriza um agente
> a aprovar em nome do humano.

```
modo_interacao ∈ {copiloto, autopilot}  → decide se o agente pergunta antes de EXECUTAR
                                          (escolher caminho, rodar comando, derivar contrato)

modo_interacao NÃO decide nada sobre a §10.
A classificacao em 03-aprovacao.yaml só pode nascer de uma fala do humano,
gravada literalmente em resposta_humana.literal.
```

**Comportamento obrigatório do agente em autopilot:** ele executa a entrevista, a derivação e a
validação sem pedir confirmação a cada passo — e, **ao chegar no gate de aprovação, para e espera o
humano**. Silêncio não é "sim". Ausência de objeção não é aprovação. Um `resposta_humana.literal`
que o agente escreveu por conta própria é o booleano autocertificado da v1.0 voltando por outra
porta, e o gate existe precisamente para tornar isso detectável.

> Se a pessoa responder algo da `LISTA_DESISTENCIA` ("você que sabe"), isso **não** é autopilot
> autorizado: é `aprovado_por_omissao`, que **reduz escopo** (§10.5). Nunca amplia.

### 10.1 Pré-condições (todas obrigatórias)

1. `validate-perfil` rodou integralmente e o veredito é `APTO_PARA_APRESENTACAO` (0 bloqueios).
2. `apresentacao-rev<N>.md` foi **gerada** por `render(02-contrato.yaml)` — nunca escrita à mão.
3. O `sha256` da apresentação e o do contrato estão registrados no `03-aprovacao.yaml`.

### 10.2 O script de apresentação (estrutura literal do render)

> "Fechei a leitura. Antes de criar qualquer coisa, olha o que eu entendi e o que eu proponho —
> se estiver errado agora, é barato consertar."
>
> **O que eu entendi de você**
> - Você trabalha como {`dono.contexto_uma_frase`}.
> - O que chega até você toda semana: {`trindade.fonte.descricao`}.
> - A pergunta que o vault precisa responder: "{`trindade.decisao.perguntas_recorrentes[0]`}".
> - Seu ritmo: {`trindade.cadencia.descricao`}.
>
> *(Se algum desses quatro estiver errado, me corrige agora — eles são a base de todo o resto.)*
>
> **Como a gente vai saber que deu certo**
> - Em {`criterio_de_sucesso[0].horizonte`}: {`criterio_de_sucesso[0].enunciado`} — em
>   {`criterio_de_sucesso[0].alvo`}.
> *(Isso é o que eu vou usar pra dizer se o vault está funcionando ou se a gente precisa mexer.)*
>
> **A estrutura que eu proponho**
>
> ```
> {árvore de `pastas[]`, com o rótulo de zona e um comentário de 4 a 8 palavras por linha de 1º nível}
> ```
>
> **Por que cada peça está aí**
>
> | Peça | Está aí porque você disse |
> |---|---|
> | {`pastas[i].path`} | "{`pastas[i].origem.citacao`}" |
>
> *(Renderizado só para `origem.tipo == humano`. Componentes `derivado` entram como "vem junto com
> {X}", e os `obrigatorio` não aparecem nesta tabela — aparecem como "a base do sistema".)*
>
> **O que vai ser automático**
> - {`operacoes[i].comando`}: {frase única, sem jargão, derivada do `fluxo[]`}
>
> **O que eu deixei DE FORA de propósito**
> - {`excluidos[i].item`} — {`excluidos[i].motivo_humano`}. *(Se quiser, eu incluo — mas eu recomendo
>   começar sem.)*
>
> **Números:** {N} pastas, {M} tipos de página, {P} recursos do Obsidian. Dá pra criar em 1 minuto.
> {se houver aviso de C-P02:} *Uma observação: são {N} pastas e eu costumo recomendar até {alvo}.
> Não é erro, mas se quiser eu corto as menos usadas.*
>
> **Você aprova assim, quer ajustar alguma coisa, ou quer que eu enxugue mais?**

### 10.3 Regras de apresentação

- **Nunca** mostre o YAML a quem tem `nivel_tecnico: iniciante`. Mostre a árvore e as tabelas — mas
  lembre que a árvore **é gerada do YAML**, então não há dois objetos, há duas projeções do mesmo.
- **Sempre** amarre cada pasta a um **trecho literal** da fala da pessoa. Isso prova que você ouviu
  e permite que ela discorde do vínculo, não da pasta. A citação está em `origem.citacao`,
  verificada contra a transcrição.
- **Sempre** apresente **todos** os `excluidos[]`, inclusive os `pedido_sem_rotina`. Item que a
  pessoa pediu em voz alta e some sem aviso é quebra de confiança na primeira semana.
- **Sempre** ofereça a terceira via ("quer que eu enxugue mais?").
- **Sempre** leia o `criterio_de_sucesso` em voz alta e obtenha confirmação. É o que a F8 vai medir.
- **Nunca** apresente mais de 3 opções de resposta: aprovar / ajustar / enxugar.

### 10.4 O que fazer com cada resposta

| Resposta do humano | Ação | Registro |
|---|---|---|
| **"Aprovo"** | `classificacao: aprovado`. Gravar os dois hashes e rodar o **gate de aprovação** (§10.6.2, passos 0–5). Verde ⇒ **TR-13**, `estado = APROVADO`. A F3 só assume depois de rodar o **gate de construção**, que é a mesma lista de novo (§10.6.1) | `03-aprovacao.yaml` |
| **"Tira X"** | **TR-12 → `EM_PROJETO`.** Remover X **e tudo que só existia por causa de X** (tipo órfão, plugin órfão, operação órfã). `revisao++`, **revalidar e re-renderizar** — ajuste nunca aprova nem constrói. Reapresentar **só o diff**, não a árvore inteira. O item removido vai para `excluidos[]` com `motivo_classe: removido_a_pedido` e `ajuste_n` | `ajustes.jsonl` + nova rodada |
| **"Adiciona Y"** | **Uma** pergunta de qualificação (conta contra o orçamento de ajuste): *"Fechado. Só me diz em que momento da semana você usaria {Y}, pra eu configurar do jeito certo."* Com rotina → entra. Sem rotina → `excluidos[]` com `pedido_sem_rotina` e a frase: *"Vou deixar anotado e a gente liga quando aparecer a primeira necessidade real — assim você não começa com pasta vazia."* | `transcricao.jsonl` (fase `ajuste`) + `ajustes.jsonl` |
| **"Enxuga mais"** | Cortar pela ordem inversa de prioridade das dores. **Nunca** corte a camada obrigatória (§7.1) | `ajustes.jsonl` |
| **"Não sei, você que sabe"** | **§10.5** — `aprovado_por_omissao`. Não é aprovação plena | `03-aprovacao.yaml` |
| **"Muda o nome de X"** | Aceite sem discutir. Nome é território da pessoa. Só valide caracteres (`/ \ : * ? " < > \|`). **Exceção:** `zonas.imutavel.path` não é renomeável fora do caso brownfield (§7.0) | `ajustes.jsonl` |
| **"Quero começar de novo"** | Se o arquétipo mudar → **ABORT + run novo** (§6.8). Se não mudar → nova rodada com o mesmo run | `00-run.yaml` |
| **Silêncio / fim de sessão** | `estado = SUSPENSO`, TTL 7 dias (§6.9) | `00-run.yaml` |

### 10.5 Consentimento por omissão

```
resposta ∈ LISTA_DESISTENCIA (§6.3), na fase de confirmação
  → classificacao: aprovado_por_omissao
  → modo: minimo (regra M6) — camada obrigatória + no máximo 3 pastas de wiki
  → escopo_aprovado limitado ao mínimo; todo o resto vai para excluidos[]
  → pendencia obrigatória com bloqueante: false e resolver_ate = hoje + 14 dias
  → o PASSO 4 do gate (§10.6.2) BLOQUEIA se o contrato não estiver em modo mínimo
```

Fala obrigatória ao classificar assim:

> "Vou seguir com o mínimo, então — só o que eu tenho certeza que você usa. Não quero te entregar
> dez pastas que você não escolheu. Daqui a duas semanas eu te pergunto o que fez falta e a gente
> cresce a partir do que você sentiu, não do que eu supus."

**Nunca se constroem onze pastas sob consentimento por omissão.** Quem não escolheu, não aprovou
onze de nada.

### 10.6 O gate — dois momentos, uma lista

A apresentação é **gerada, nunca escrita à mão**:

```
render(02-contrato.yaml) → apresentacao-rev<N>.md
```

`render` é determinístico e versionado com o kit (`_kit/bin/render-apresentacao.mjs`). Mesmo
contrato, mesmo byte de saída. Isso faz a foto e a planta serem **o mesmo objeto em duas projeções**
— e torna a divergência detectável por comparação. Sem isso, o humano aprova a foto e a máquina
constrói a planta.

> **O campo `aprovado_pelo_humano` não existe mais.** Ele foi **removido** do `03-aprovacao.yaml` —
> não rebaixado, não renomeado. Um booleano rotulado como "flag de conveniência" é uma arma
> carregada em cima da mesa: qualquer consumidor futuro que leia a flag em vez do hash reintroduz o
> defeito da v1.0. **O controle é o hash.** Quem quer saber se foi aprovado lê
> `historico[aprovacao_vigente].resposta_humana.classificacao` e confere os hashes.

#### 10.6.1 Onde os checks rodam — norma

> **Os seis passos abaixo rodam nos DOIS momentos. São a mesma lista, com nomes, gatilhos e efeitos
> diferentes.**

| | **Gate de aprovação** | **Gate de construção** |
|---|---|---|
| **Quando** | Fim da F2, ao receber a aprovação | Início da F3, antes do primeiro `mkdir` |
| **Transição que autoriza** | TR-13 → `APROVADO` | TR-22 → `CONSUMIDO` |
| **Pergunta que responde** | "O que ele aprovou é o que está no contrato?" | "O que eu vou construir ainda é o que ele aprovou?" |
| **Falha** | Não transiciona; volta a `EM_PROJETO` (TR-12) ou permanece aguardando | **TR-23 → `ABORTADO`**, sem volta (§10.6.3) |

Não é redundância. O primeiro gate valida **a coerência do consentimento**; o segundo valida que
**nada mudou entre o consentimento e o ato**. Entre um e outro pode passar tempo, uma retomada, uma
atualização do validador ou do `render`, e um arquivo tocado à mão.

#### 10.6.2 A lista normativa — 6 passos

```
PASSO 0 — VALIDAÇÃO (autobloqueio)
  Re-executar: node _kit/bin/validate-perfil.mjs --run _kit/runs/<run_id>
    binário ausente        → exit 2 → BLOQUEIA. "Não existe validador; não construo."
    exit != 0              → BLOQUEIA, citando os IDs de check vermelhos.
    veredito != APTO_PARA_APRESENTACAO → BLOQUEIA.
    relatorio.arquivos_validados[].sha256 != sha256 real dos arquivos no disco,
    ou `assinatura` recalculada divergente
                           → BLOQUEIA. "O relatório é de outra versão dos arquivos."

PASSO 1 — HASH DO CONTRATO
  sha256(02-contrato.yaml) == historico[aprovacao_vigente].objeto_aprovado.sha256 ?
    não → VETO-13. BLOQUEIA. "O que vou construir não é o que foi aprovado."

PASSO 2 — HASH DA APRESENTAÇÃO
  sha256(render(02-contrato.yaml)) == historico[aprovacao_vigente].apresentacao.sha256 ?
    não → VETO-13. BLOQUEIA. "O que foi mostrado não é o que está no contrato."

PASSO 3 — CLASSIFICAÇÃO VÁLIDA
  classificacao ∈ {aprovado, aprovado_com_ajuste, aprovado_por_omissao} ?
    não → BLOQUEIA.

PASSO 4 — ESCOPO DA OMISSÃO
  classificacao == aprovado_por_omissao ∧ contrato.modo != minimo ?
    sim → BLOQUEIA. Consentimento por omissão não constrói além do mínimo.

PASSO 5 — TRANSIÇÃO
  Todas verdes no gate de aprovação  → TR-13, estado = APROVADO.
  Todas verdes no gate de construção → a F3 constrói e, ao concluir, TR-22, estado = CONSUMIDO.
```

> **O PASSO 0 é o primeiro item da lista, não uma nota de rodapé.** Um agente literal que conferisse
> só os dois hashes acharia tudo verde e construiria **sem nunca ter validado** — o autobloqueio
> dependeria de um passo que a especificação não lista. Agora lista.

Seis passos, três hashes comparados, zero julgamento. É isto que converte "o humano aprovou" de
afirmação em fato demonstrável.

#### 10.6.3 Quando o gate de construção falha num run já `APROVADO`

```
Gate de construção com qualquer passo vermelho
  → TR-23: estado = ABORTADO
  → motivo_do_estado registra o PASSO que falhou e o valor lido de volta
  → abre-se run novo, tipo `evolucao`, com origem_run: <run abortado>
       herda 01-entrevista.yaml integralmente (testemunho não se perde)
       NÃO herda 02-contrato.yaml nem 03-aprovacao.yaml
       exige nova derivação, nova validação e NOVA APROVAÇÃO
```

**Por que abortar e não voltar para `EM_PROJETO`.** Três razões, nesta ordem de peso:

1. **O consentimento não é reaproveitável.** O humano aprovou um objeto identificado por hash. Se o
   objeto mudou, aquela aprovação não se refere mais a nada que exista. Manter o `03-aprovacao.yaml`
   deixaria uma proposta nova cavalgando um consentimento velho — o defeito do booleano da v1.0,
   reintroduzido por uma porta lateral.
2. **Preserva a linha do commit.** A invariante "não se edita depois de `APROVADO`" continua
   absoluta e binária. Abrir exceção para "corrigir só um pouquinho" é o começo da erosão da regra.
3. **O custo é baixo e a perda é zero.** O testemunho — a parte cara, que exigiu o tempo do humano —
   é herdado inteiro. O que se refaz é derivação e apresentação: segundos de máquina.

Fala obrigatória ao abortar por falha do gate de construção:

> "Achei uma diferença entre o que você aprovou e o que eu ia construir agora, então parei antes de
> criar qualquer coisa. Não perdi nada do que você me contou. Vou refazer a proposta a partir das
> suas respostas e te mostrar de novo — deve levar menos de um minuto, e aí você aprova a versão
> certa."

### 10.7 O loop de rodadas — e a rodada 4

```
rodadas 1 a 3 → ajuste livre, dentro do orçamento (≤2 perguntas de ajuste por rodada, ≤6 no total)

rodada 3 encerrada SEM aprovação explícita
  → rodada 4: o agente apresenta UMA proposta final — o Vault Mínimo (§6.6), CONGELADO.
     "Congelado" significa: não aceita mais ajuste. Só aprovação ou recusa.
     modo: minimo é forçado (regra M7).

  aprovação explícita → estado = APROVADO, scaffold do mínimo
  sem aprovação       → estado = ABORTADO. NADA é criado.
                        motivo_do_estado registrado no 00-run.yaml
                        transcrição e ajustes preservados para leitura futura
```

Script literal da rodada 4:

> "A gente já rodou três versões e eu não quero te empurrar nada. Então vou fazer o contrário do que
> fiz até agora: em vez de propor mais, proponho menos. Esta é a versão mínima — {N} pastas, {M}
> tipos — e é a única coisa que eu tenho certeza que resolve o que você me contou. Ela não tem
> ajuste: é sim ou não. Se for não, tudo bem, eu não crio nada e a gente guarda a conversa pra
> quando fizer sentido. Topa?"

**Vault não aprovado não nasce. Nunca.** Estourar o orçamento de rodadas é problema do processo, não
licença para agir sem consentimento.

### 10.8 Após o scaffold (F3 concluída)

Concluído o scaffold sem erro, a F3 executa **TR-22**: `estado = CONSUMIDO`, e a pasta do run passa
a ser **somente-leitura**. Run consumido não é reconstruível — qualquer mudança posterior é run novo
do tipo `evolucao` (§12).

Feche sempre com um **primeiro passo único e concreto** — nunca com uma lista:

> "Pronto. Estrutura criada. Seu primeiro passo é um só: joga {tipo de fonte mais frequente} em
> `{zonas.imutavel.path}{subpasta}` e me diz `*ingest`. Eu leio, distribuo no vault e te mostro o
> que aprendi. Não precisa organizar nada antes — é justamente o meu trabalho."

E registre no `log.md`, como primeira entrada, o conteúdo de `ajustes.jsonl` convertido:

```
## [2026-07-26] setup | decisões da montagem
- rev 1 → 2: removido o board de Kanban — "tira o kanban, não vou usar board"
- rev 2: pasta de Ideias avaliada e não incluída — "na real eu nunca fiz isso, deixa pra lá"
- aprovado por {nome} em 2026-07-26T14:40:58-03:00 (rodada 2, contrato sha256:9a8b7c…)
```

---

## 11. Perguntas PROIBIDAS e armadilhas

### 11.1 Perguntas proibidas — nunca faça

| ❌ Proibida | Por quê | ✅ Faça no lugar |
|---|---|---|
| "Que pastas você quer?" | Terceiriza o projeto para quem não conhece o padrão. Gera estrutura ruim que você é obrigado a implementar | "Quais nomes próprios aparecem toda semana no seu trabalho?" (P0.6) |
| "Você quer usar Dataview ou Bases?" | Jargão puro. Iniciante responde ao acaso e você configura errado | Decida pela tabela §7.5. Só mencione o nome depois de instalado |
| "Quer que eu crie tudo já ou só o básico?" | Ninguém escolhe "só o básico" quando ofertado assim | "Vou propor o mínimo que resolve o que você me contou. Depois a gente cresce." (afirmação, não pergunta) |
| "Você pretende usar todo dia?" | Convida à mentira socialmente esperada | "Que compromissos fixos você já tem na semana?" (P0.5) |
| "Qual seu objetivo com o vault?" | Produz discurso motivacional, zero valor de configuração | As Quatro Funções (P3) — ranqueadas |
| "Você é organizado?" | Julgamento moral disfarçado. Desorganizado mente; organizado não diz nada útil | "Descreve uma semana normal sua nesse projeto." (P2) |
| **"Me conta a última vez que você perdeu uma informação e isso te custou algo."** | **Dor pressupõe histórico.** Quem monta o primeiro vault não tem passado no sistema: a única resposta possível é uma invenção educada — que o protocolo converteria em pasta | As Quatro Funções (P3) |
| **"O que mais dá problema hoje?" / "Onde o processo trava?"** | Pergunta de diagnóstico. Ainda por cima obriga a pessoa a acusar um colega para responder | "Me descreve um processo de ponta a ponta — quem começa, quem passa pra quem, onde termina." (B2) — o gargalo aparece sozinho |
| **"O que você anotou de verdade nos últimos 30 dias?"** | Auditoria da higiene do usuário. Mede disciplina passada, não uso futuro — e constrange | "Descreve uma semana normal sua nesse projeto." (P2) |
| **"Está atualizado?"** (sobre documentação existente) | Não muda decisão nenhuma: o legado entra em `06-Fontes-Raw/` atualizado ou não | "Onde está?" — e deixe o `*ingest` revelar o estado |
| **"Faltou alguma coisa?" / "Cobrimos tudo?"** | Auto-auditoria em voz alta. **Se falta pergunta, faça a pergunta — não pergunte se falta pergunta.** Cobertura é calculada contra a transcrição e verificada pelo `C-P19` | Faça a pergunta que falta, ou encerre |
| "Quer ativar frontmatter YAML com tipagem?" | Jargão técnico sobre decisão que é sua | Silêncio. Configure e explique depois: "cada nota vai ter uma fichinha no topo pra eu conseguir montar painéis" |
| "Você prefere estrutura por pasta ou por tag?" | Debate religioso de PKM. Não delegue guerra ideológica ao usuário | Decida: pasta para o que é excludente, tag para o que é transversal |
| "Quer que eu use Zettelkasten / PARA / LYT?" | Vender método pelo nome. Se ela conhecesse, teria falado | Aplique o que servir, sem nomear |
| "Quantas notas você pretende ter?" | Número inventado, sem uso | "Quantos {clientes/matérias/projetos} você tem hoje?" |
| "Isso aqui faz sentido?" (sobre a estrutura toda) | Pergunta grande demais. A resposta será "sim" por educação | Amarre peça por peça (§10.2) e pergunte pelo que **tirar** |
| **"Posso considerar isso aprovado?"** | Convida o humano a ratificar o que ele não leu. Aprovação induzida é a mesma coisa que booleano autocertificado | Apresente e pergunte com três saídas: "aprova, ajusta, ou enxugo mais?" |
| **"Onde você quer que eu crie o vault?"** — *depois* de já ter criado | Perguntar destino após escrever no disco é retrocesso disfarçado (VETO-8) | Confirme o destino ainda na P0.7, antes de qualquer derivação |
| Qualquer pergunta com 2 perguntas dentro | A pessoa responde só a segunda | Uma pergunta por vez. Sempre |

### 11.2 Armadilhas de condução

**Armadilha 1 — o formulário disfarçado.** Fazer as perguntas na ordem sem usar as respostas. Se
você não mencionou nada que a pessoa disse nas últimas 3 perguntas, virou formulário. Corrija
citando algo dela: *"Voltando naquilo da {coisa que ela disse}…"*

**Armadilha 2 — projetar um vault de referência.** Todo exemplo deste kit é **um caso**, não o
gabarito. Se você se pegar propondo `11-Inbox-Demandas/` para alguém sem duas fontes de demanda,
está copiando, não configurando. Isso não é conselho: todo componente precisa de `origem.citacao`
verificável (C-P09), e a citação vem da fala **desta** pessoa.

**Armadilha 3 — a pergunta hipotética.** "E se você tivesse muitos clientes?" Configure o presente.
Estrutura antecipatória é a principal causa de pasta vazia.

**Armadilha 4 — resolver a contradição sozinho.** Contradição não resolvida com o humano vira
estrutura que ele não reconhece. Aplique §6.5 — e, na segunda ocorrência do mesmo campo, **pare de
arbitrar** e exclua o componente.

**Armadilha 5 — vender a arquitetura.** A pessoa não precisa entender "wiki curada por LLM",
"camada imutável", "Vannevar Bush". Ela precisa saber que **joga o arquivo numa pasta e pergunta as
coisas em português**. Cada termo de arquitetura aumenta a chance de abandono.

**Armadilha 6 — aceitar "quero tudo".** A resposta mais comum e a mais destrutiva:
> "Consigo montar tudo, mas eu não recomendo. Pasta vazia dá a sensação de estar atrasado e, na
> minha experiência, é o que mais faz o vault ser abandonado. Eu monto o que você me contou que usa,
> e deixo o resto pronto pra ligar em um comando quando fizer falta. Pode ser?"

**Armadilha 7 — perguntar o que você já decidiu.** Se a §7 determina a resposta, **não pergunte**.
Queima orçamento de paciência e sinaliza insegurança.

**Armadilha 8 — declarar sem ler de volta.** Nunca escreva "validado", "aprovado" ou "criado" com
base na sua própria intenção. Só declare depois de **ler o artefato de volta** e comparar com o
pretendido: hash confere, exit code é 0, o diretório existe. Sem read-back, o status correto é
"tentado — a confirmar". É a mesma disciplina que o gate de duplo hash impõe à máquina, aplicada à
sua própria fala.

**Armadilha 9 — completar lacuna com talento.** Quando faltar informação, é tentador preencher com
uma inferência boa. Inferência boa sem lastro é `origem.tipo: default` — conta contra os 30% e,
passando disso, força o vault inteiro para o modo mínimo (M4). O kit prefere um vault pequeno e
verdadeiro a um vault completo e adivinhado.

### 11.3 Vocabulário — o que trocar com iniciantes

| Não diga | Diga |
|---|---|
| frontmatter / YAML | "a fichinha no topo da nota" |
| taxonomia | "os tipos de coisa que você guarda" |
| ingest | "jogar o arquivo pra eu ler e distribuir" |
| camada imutável / raw | "a pasta do original, que ninguém edita" |
| wikilink / backlink | "link entre notas" / "quem aponta pra cá" |
| lint | "revisão de saúde do vault" |
| commit / repositório | "salvar uma versão com histórico" |
| scaffold | "criar a estrutura de pastas" |
| Bases / Dataview | "painéis que se atualizam sozinhos" |
| Templater / folder template | "modelo que aparece pronto quando você cria a nota" |
| plugin | "recurso extra do Obsidian" |
| grafo | "mapa de conexões" |
| hash / checksum | "uma impressão digital do arquivo, pra garantir que não mudou" |
| contrato / artefato | "a lista do que a gente combinou" |
| run / máquina de estados | "essa montagem" |

### 11.4 Sinais de que a entrevista está indo bem

- A pessoa cita **nomes próprios** sem você pedir.
- Ela **corrige** você ("não é bem assim, na verdade…") — engajamento real.
- Ela conta uma **história** em vez de responder em uma linha (`palavras_resposta ≥ 40`).
- Ela **pergunta de volta** ("dá pra fazer X?") — está projetando uso real.
- Na confirmação, ela pede para **tirar** alguma coisa.

### 11.5 Sinais de que está indo mal (aborte e simplifique)

- Respostas de ≤5 palavras, três seguidas → é o critério S3, e ele é medido, não sentido.
- "Tanto faz", "você que sabe", "qualquer coisa serve" → `LISTA_DESISTENCIA`.
- Repete a mesma resposta genérica em perguntas diferentes.
- Pede muitas features e não descreve nenhum uso.
- Não consegue citar **nenhum** episódio concreto em P0.2 **e** em P0.3.

Dois ou mais sinais: **pare**, vá ao Vault Mínimo (§6.6), entregue a camada obrigatória + 3 pastas,
e combine a revisão. É a decisão certa — e a única que preserva a chance de o vault existir daqui a
um mês.

> **Ponto de corte.** "Entregar o Vault Mínimo" pressupõe que as **7 perguntas da Camada 0 foram
> feitas**. Se a fadiga aparecer antes disso, "parar" significa **suspender ou abortar**, não
> construir: sem a Camada 0 não há material nem para o mínimo. A regra de precedência completa, com
> o script do aborte, está em **§6.7**.

---

## 12. Depois do scaffold — o ciclo forward

**Princípio:** o vault evolui **para a frente**, por run novo, nunca por edição retroativa do
contrato aprovado.

```
Pedido de mudança depois de o vault existir
  → abrir run novo: _kit/runs/<novo_run_id>/ com origem_run: <run anterior>
  → tipo do run: evolucao (não entrevista completa)
  → NÃO refazer as 7 perguntas da Camada 0. Reaproveitar 01-entrevista.yaml do run de origem
    como TESTEMUNHO VIGENTE (leitura), e perguntar só o delta.
  → produzir 02-contrato.yaml novo, validar, apresentar o DIFF (não a árvore inteira),
    aprovar por duplo hash, e só então executar.
```

**Perguntas do run de evolução** (máximo 3, orçamento próprio):

> **EV1** — "O que você tentou guardar no vault e não achou onde?"
> **EV2** — "Que pasta você não abriu nenhuma vez nas últimas duas semanas?"
> **EV3** — "Tem alguma coisa nova entrando na sua semana que não existia quando a gente montou isso?"

**EV2 é a mais importante e a mais ignorada.** É a única pergunta do kit que gera **remoção**. Um
vault que só cresce vira o problema que ele veio resolver. Toda evolução deve propor pelo menos um
candidato a corte junto com cada adição — e apresentar os dois na mesma tela.

**Revisão agendada obrigatória.** Quando o run nasceu com `modo: minimo` ou
`classificacao: aprovado_por_omissao`, a pendência de revisão em 14 dias não é sugestão: é o
compromisso que autorizou construir menos. O agente deve puxá-la sozinho, com EV1 e EV3.

---

## 13. Checklist do agente — rode antes do primeiro `mkdir`

**Entrevista (F1)**
- [ ] As 7 perguntas da Camada 0 foram feitas, uma a uma, com o texto literal.
- [ ] Toda pergunta gerou linha em `transcricao.jsonl` com `texto_enviado` e `resposta_literal`.
- [ ] O arquétipo foi classificado e, se ambíguo, desempatado com a pessoa.
- [ ] Nenhuma resposta vaga foi aceita sem ao menos 1 Descida ao Concreto.
- [ ] Contradições foram nomeadas e arbitradas pelo comportamento passado; a 2ª no mesmo campo
      excluiu o componente.
- [ ] Os orçamentos foram respeitados: ≤12 de descoberta, ≤6 de ajuste, ≤2 por rodada.
- [ ] `cobertura == true` (C-P19 / VETO-1) — senão, a entrevista não acabou.

**Contrato (F2)**
- [ ] Todo componente tem `origem` com `tipo` e, se `humano`, `citacao` substring da transcrição.
- [ ] Toda pasta declara `zona`; `zonas.imutavel.path` é `06-Fontes-Raw/` (ou brownfield declarado).
- [ ] Todo tipo tem template, `status_valores` e `frontmatter_obrigatorio`.
- [ ] Todo plugin tem gatilho e `config` tipada; iniciante ⇒ no máximo 4.
- [ ] Toda operação declara fluxo, zonas e vetos; nenhuma escreve na zona imutável.
- [ ] Todo seed tem `conteudo_origem` válido — **nunca** conteúdo de memória do modelo.
- [ ] `criterio_de_sucesso` existe, é verificável e foi lido em voz alta.
- [ ] A regra do corte foi aplicada; `excluidos[]` está completo e todos serão apresentados.

**Validação e gate**
- [ ] `validate-perfil` **existe** e rodou. Se não existe, `validacao: nao_executada` e a F3 está
      bloqueada.
- [ ] Veredito `APTO_PARA_APRESENTACAO`, 0 bloqueios.
- [ ] `apresentacao-rev<N>.md` foi **gerada** por `render(contrato)`, não escrita à mão.
- [ ] `03-aprovacao.yaml` tem os dois `sha256`, a **fala literal** do humano e a `classificacao` —
      e **não** tem `aprovado_pelo_humano`.
- [ ] A `classificacao` nasceu de uma fala do humano. Nenhum modo de autonomia a produziu (§10.0).
- [ ] Os **6 passos** do gate de aprovação passaram (§10.6.2), **incluindo o PASSO 0** (re-execução
      do validador com conferência de `arquivos_validados[]` e `assinatura`).
- [ ] `estado == APROVADO` no `00-run.yaml`, com `transicao_anterior: TR-13`.
- [ ] A F3 vai rodar **os mesmos 6 passos** como gate de construção antes do primeiro `mkdir`, e
      qualquer vermelho ali é `APROVADO → ABORTADO` (TR-23), não correção.

> Se qualquer item estiver desmarcado, **não crie nada**. Estrutura criada sobre entrevista
> incompleta é a forma mais cara de errar neste kit: ela parece pronta e não é.

---

## 14. Onde continuar

| Preciso de | Vá para |
|---|---|
| O formato exato de cada artefato | [`schemas/`](schemas/) |
| Ver uma entrevista inteira acontecendo | [`EXAMPLE.md`](EXAMPLE.md) |
| Conferir se a derivação de um arquétipo faz sentido | [`../blueprints/`](../blueprints/) |
| O que a F3 faz com o contrato aprovado | [`../docs/pt-BR/02-arquitetura.md`](../docs/pt-BR/02-arquitetura.md) |
| A lista completa de vetos e gates | [`../docs/pt-BR/07-vetos-e-gates.md`](../docs/pt-BR/07-vetos-e-gates.md) |
