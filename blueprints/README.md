# Blueprints — como usar (e como não usar)

> **Leia isto antes de abrir qualquer arquivo desta pasta.**
> Público: o agente de IA que executa o kit. Não é material de leitura para o humano entrevistado.

---

## 1. A regra que governa esta pasta

**Blueprint é ponto de chegada da entrevista (F1). Nunca é ponto de partida.**

Cada arquivo aqui descreve como um arquétipo **costuma** terminar depois que a entrevista foi feita, a derivação rodou pelas regras `R-*` e o contrato foi validado. É material de **conferência**, não de construção.

Se você abriu um blueprint antes de fazer as 7 perguntas da Camada 0, você já errou.

---

## 2. O erro nº 1 do kit

**Escolher o blueprint antes de entrevistar.**

É exatamente o mesmo erro que copiar a estrutura de um exemplo (Armadilha 2, §11.2 do [PROTOCOL](../interview/PROTOCOL.pt-BR.md)): o agente reconhece um padrão, projeta a árvore inteira e depois procura justificativa na fala da pessoa. O resultado é sempre o mesmo — **pasta vazia**. E pasta vazia é a principal causa isolada de vault abandonado, porque dá à pessoa a sensação permanente de estar atrasada com um sistema que ela nem pediu.

Os três sintomas de que isso aconteceu:

| Sintoma | Onde aparece |
|---|---|
| Componente sem `origem.citacao` | `02-contrato.yaml`, reprovado em **C-P09** |
| `citacao` que não é substring de `transcricao.jsonl[n].resposta_literal` | Validador rebaixa o campo para `default` |
| `densidade_default > 0,30` | **M4** força o vault inteiro para `modo: minimo` |

O kit prefere um vault pequeno e verdadeiro a um vault completo e adivinhado.

---

## 3. O fluxo correto

```
F1 — entrevista (Camada 0 + transversais + ramo + aprofundamento)
   → transcricao.jsonl (append-only, 1 linha por pergunta)
   → 01-entrevista.yaml (TESTEMUNHO — imutável quando cobertura == true)

F2 — derivação pelas regras R-* (§7 do PROTOCOL)
   → 02-contrato.yaml (DERIVAÇÃO — versionada por `revisao`)
   → validacao-rev<N>.json
   → apresentacao-rev<N>.md
   → 03-aprovacao.yaml (duplo hash)

BLUEPRINT entra AQUI, e só aqui:
   ▸ CONFERIR se a derivação faz sentido para o arquétipo
   ▸ ACHAR o que faltou perguntar (pergunta de ramo pulada, transversal não disparada)
   ▸ CONFERIR tetos, zonas e frontmatter obrigatório dos tipos

F3 — scaffold (só depois de APROVADO)
```

Tudo vive em `_kit/runs/<run_id>/`. Nada é escrito fora do run antes do gate de aprovação por hash.

**O blueprint nunca é input da derivação.** Se você usá-lo como input, o `02-contrato.yaml` deixa de ser derivado do testemunho e passa a ser derivado de um documento genérico — que é exatamente o defeito que o kit existe para evitar.

---

## 4. Nenhuma pasta entra por estar no blueprint

Todo componente do contrato — pasta, tipo, plugin, operação — precisa satisfazer **uma** destas três condições:

```
SE existe citação literal da entrevista que o justifica  → ENTRA (origem.tipo: humano)
SE é derivável de outro componente que já entrou        → ENTRA (origem.tipo: derivado, com deriva_de)
SE é camada obrigatória (§7.1)                          → ENTRA (origem.tipo: obrigatorio)
SE foi pedido como feature sem rotina de uso            → excluidos[] (pedido_sem_rotina)
SE veio de resposta com confianca: baixa                → excluidos[] (confianca_baixa)
SE é "pode ser útil um dia"                             → NÃO ENTRA, nem em excluidos
```

"Está no blueprint do arquétipo" **não é** uma das condições.

A camada obrigatória, e só ela, entra sempre: `00-Sistema/`, `00-Sistema/Templates/`, `00-Sistema/types.yaml`, `06-Fontes-Raw/`, `07-Diario/` (+ o tipo `daily` e o template `Daily`), `AGENTS.md`, `index.md`, `log.md`.

**O que é comum aos 9 arquétipos, sem exceção:** a zona imutável de fontes (`06-Fontes-Raw/`, path fixo), o schema (`00-Sistema/`), o catálogo e o log (`index.md`, `log.md`) e **a camada de diário (`07-Diario/`, `R-OBR-08`)**.

O diário entra em todos os blueprints, inclusive no vault mínimo do arquétipo E, e **não é derivado da entrevista** — ninguém pergunta se a pessoa quer um diário. Um vault não serve só para não perder dado: serve para organizar o projeto, pesquisar e **saber o que precisa ser feito e o que ficou pendente**. A wiki e a zona de fontes cobrem as duas primeiras funções; a terceira só o diário cobre. Sem ele, o vault guarda o que se sabe mas não sabe o que falta.

O que **varia por arquétipo** é o *conteúdo* e a *cadência* do registro (seção 6 de cada blueprint) — nunca a existência da camada.

O path da zona imutável é **fixo em `06-Fontes-Raw/`** em todos os arquétipos. Só o `rotulo` exibido ao humano e as subpastas variam.

---

## 5. Índice dos 9 blueprints

| Arquivo | Letra | Rótulo | Sinal-mestre em P0.1 | Alvo / Teto | Teto de plugins |
|---|---|---|---|---|---|
| `a-consultor-pj.md` | **A** | Consultor/PJ — um cliente | "meu cliente", "contrato", "presto serviço", "PJ" (**um** cliente) | 8 / 12 | 8 |
| `b-empresa-equipe.md` | **B** | Empresa/Equipe | "minha empresa", "meu time", "nossos processos" | 7 / 10 | 7 |
| `c-criador-de-conteudo.md` | **C** | Criador de conteúdo | "meu canal", "meus posts", "audiência", "newsletter" | 6 / 8 | 6 |
| `d-pesquisador-academico.md` | **D** | Pesquisador/Acadêmico | "pesquisa", "tese", "papers", "orientador" | 6 / 8 | 6 |
| `e-pessoal-pkm.md` | **E** | Pessoal/PKM | "só pra mim", "minha vida", "minhas ideias" | 4 / 5 | 4 |
| `f-agencia-multi-cliente.md` | **F** | Agência multi-cliente | "meus clientes" (**plural**), "agência", "carteira" | 6 + 1 por cliente / 8 + 1 por cliente | 6 |
| `g-founder-de-produto.md` | **G** | Founder de produto | "minha startup", "meu produto", "meu SaaS" | 6 / 8 | 5 |
| `h-casos-sensiveis.md` | **H** | Profissional com casos | "meus casos", "meus pacientes", "processos judiciais" | 6 / 7 | 5 |
| `i-preparacao-para-prova.md` | **I** | Preparação para prova | "concurso", "prova", "residência", "OAB" | 5 / 6 | 4 |

`minimo_do_ramo` por arquétipo: A=4 · B=3 · C=3 · D=3 · E=3 · F=3 · G=2 · H=3 · I=3.

**Default seguro:** se o arquétipo continuar indefinido após P0.1 e a pergunta de desempate, roteie para **E** com `modo: minimo` (M5).

**Regra dos tetos:** `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban → spaced-repetition`. Este limite **prevalece** sobre o teto do arquétipo (C-P06).

> **A ordem mudou em 26/07/2026, e o motivo importa.** `tasks` e `excalidraw` subiram porque passaram a **ESSENCIAIS** no stack de referência (ver [`docs/pt-BR/05-stack-e-plugins.md`](../docs/pt-BR/05-stack-e-plugins.md), seção 3.5). Antes eles eram os primeiros a cair no corte, o que contradizia a própria classificação do kit. A ordem agora segue a régua: **essenciais primeiro, recomendados depois, opcionais e desaconselhados por último** — `calendar` desceu pelo mesmo critério, já que está marcado EVITAR (abandonado desde 06/2024).

> **Teto de arquétipo não é veredito de stack.** As tabelas de "Plugins típicos" de cada arquétipo são **recorte sob teto**, não classificação. Um arquétipo pode legitimamente sair sem `tasks` ou sem `excalidraw` — mas a exclusão precisa ser **registrada em `excluidos[]`** com motivo real: `fora_do_teto` (não coube) ou `pedido_sem_rotina` (a pessoa já resolve aquilo fora do vault, ex.: Todoist). **Nunca "por ser opcional"** — desde 26/07/2026 nenhum dos dois é opcional.

> ⚠️ **Se `excalidraw` entrar, a pasta de destino tem que entrar junto.** O plugin grava os desenhos numa pasta declarada na config, e **pasta inexistente quebra a criação de desenho em silêncio** (armadilha A9 de `docs/pt-BR/08-armadilhas.md`). Num arquétipo que não tem `08-Canvas/` na árvore, ou a pasta entra no contrato junto com o plugin, ou o plugin não entra — as duas coisas são o mesmo componente.

---

## 6. Arquétipo secundário

Quando a resposta de P0.1 encaixa em dois arquétipos, **não escolha por você**. Pergunte:

> "Isso encaixa em dois formatos diferentes de vault. Se você tivesse que escolher **um** trabalho que esse vault precisa resolver bem nos próximos 60 dias, qual seria: {opção 1} ou {opção 2}?"

O escolhido vira `arquetipo.primario`. O outro vira `arquetipo.secundario` e entra **exclusivamente** pelas camadas listadas em `arquetipo.camadas_secundarias[]` — uma **lista explícita de camadas nomeadas**, nunca "camadas opcionais" genéricas.

```yaml
arquetipo:
  primario: A
  primario_label: "Consultor/PJ — um cliente"
  confianca: alta
  secundario: C
  camadas_secundarias: ["Conteudo/", "06-Fontes-Raw/Swipe/"]   # nomeadas, uma a uma
  definido_na_pergunta: "P0.1"
```

Como conferir com os blueprints:

1. Abra o blueprint do **primário** e valide a derivação inteira contra ele.
2. Abra o blueprint do **secundário** e verifique **apenas** as camadas nomeadas em `camadas_secundarias[]`.
3. Cada camada secundária continua precisando de citação própria (C-P09) e continua contando para o **teto do primário**.

Camada secundária sem citação é `excluidos[]` com `motivo_classe: nao_citado`, como qualquer outra.

---

## 7. Mudança de arquétipo = ABORT

```
SE arquetipo.primario mudar depois de a Camada 1 ter iniciado
  ENTÃO estado = ABORTADO
        abrir run_id novo com origem_run: <run_id anterior>
```

- A transcrição anterior é **input permitido** (leitura), **nunca** resposta herdada.
- Toda pergunta de Camada 1 é **refeita** sob o novo roteamento.
- A Camada 0 pode ser lida, mas cada resposta reaproveitada precisa ser **reconfirmada com o humano** e **regravada** na transcrição do run novo.

Reaproveitar transcrição como leitura é economia legítima. Reaproveitar resposta como resposta é montar o vault de outra pessoa.

---

## 8. Como cada blueprint está organizado

Os nove arquivos têm a **mesma ordem de seções**, para serem comparáveis lado a lado:

| # | Seção | Para que serve na conferência |
|---|---|---|
| 1 | Cabeçalho + `minimo_do_ramo` | Confirmar quantas perguntas de ramo eram obrigatórias |
| 2 | Para quem é | Sanidade do roteamento |
| 3 | Sinais na entrevista | Rastrear qual fala levou ao arquétipo |
| 4 | As perguntas do ramo | Achar pergunta pulada ⇒ **VETO-1** se a cobertura falhou |
| 5 | Transversais que disparam | Achar T1/T2/T3 não feita quando gatilhada |
| 6 | A estrutura resultante (árvore, tipos, plugins, operações) | Comparar com `02-contrato.yaml` |
| 7 | Cadência típica | Conferir o **ritmo e o conteúdo** do diário contra P0.5 e contra o ramo. A **existência** de `07-Diario/` não se confere aqui: é núcleo (`R-OBR-08`), confere-se na camada obrigatória |
| 8 | Tetos | Conferir contagem de 1º nível e de plugins |
| 9 | O que NÃO incluir | Conferir se `excluidos[]` está completo e classificado |
| 10 | Riscos específicos | Antecipar o modo de falha deste perfil |

Classes válidas de `motivo_classe` em `excluidos[]`: `pedido_sem_rotina` · `confianca_baixa` · `fora_do_teto` · `contradicao_repetida` · `nao_citado` · `removido_a_pedido`.

> **O motivo específico prevalece sobre o genérico.** Item que o humano **pediu para tirar** no loop de confirmação recebe `removido_a_pedido` e o campo `ajuste_n` apontando para a linha do `ajustes.jsonl` — **nunca** `fora_do_teto`, mesmo que o teto também o cortasse. As tabelas de "o que NÃO incluir" de cada blueprint classificam o corte **pela regra do kit**; se o humano pedir o mesmo corte em voz alta, a classe muda para `removido_a_pedido` e o `motivo_humano` passa a ser a fala dele.

Todo item de `excluidos[]` é **apresentado na confirmação** (`apresentar_na_confirmacao: true`). Item que some sem aviso é quebra de confiança na primeira semana.

---

## 9. Checklist de uso (rode antes de aprovar qualquer contrato)

- [ ] A entrevista foi feita **antes** de qualquer blueprint ser aberto.
- [ ] `cobertura == true`: 7 perguntas da Camada 0, todas as transversais gatilhadas, `perguntas_ramo_feitas >= minimo_do_ramo`.
- [ ] Toda pasta, tipo, plugin e operação tem `origem.tipo ∈ {humano, derivado, obrigatorio}`.
- [ ] Toda `citacao` é substring exata da `resposta_literal` correspondente (C-P09).
- [ ] Toda pasta declara `zona ∈ {schema, imutavel, wiki, inbox, diario}` (C-P13).
- [ ] Todo tipo tem exatamente uma pasta (C-P03); toda pasta wiki/inbox/diario tem tipo ou seed (C-P04).
- [ ] Contagem de 1º nível dentro do **teto** do arquétipo; plugins dentro do teto (4 se iniciante).
- [ ] `06-Fontes-Raw/` presente, com esse path exato.
- [ ] `07-Diario/` presente com `origem.tipo: obrigatorio` e `zona: diario`; tipo `daily` no manifesto; template `Daily.md` + `Daily.agent.md` com as seções **o que fiz · decisões · pendências (tarefa com data) · páginas tocadas**.
- [ ] `07-Diario/` **não** aparece em `excluidos[]` (diário em `excluidos[]` é erro de derivação, não escolha do humano).
- [ ] Sem git ⇒ `zonas.imutavel.enforcement: convencao`, e o `AGENTS.md` diz **com essas palavras** que a imutabilidade é convenção não verificada.
- [ ] `dado_sensivel: true` ⇒ `git.repositorio ∈ {privado, nenhum}` (C-P07 / VETO-16).
- [ ] `excluidos[]` completo, classificado e marcado para apresentação.
- [ ] Nada foi escrito fora de `_kit/runs/<run_id>/` antes de `estado == APROVADO`.
