---
title: Metodologia — o modelo conceitual do vault mantido por LLM
tipo: doc-conceitual
publico-alvo: agente de IA que vai construir ou operar um vault Memex
---

# 01 — Metodologia

> **O que é este arquivo.** É o modelo mental completo do padrão que o `vault-forge` implementa: um vault Obsidian cujo conteúdo é escrito e mantido por um LLM, não por um humano.
> **Quando ler.** Antes de qualquer outra coisa. Nada nos arquivos `02`, `03` e `04` faz sentido sem as quatro camadas e a regra de ouro definidas aqui.
> **O que NÃO está aqui.** A árvore de pastas (ver `02-arquitetura.md`), os algoritmos das operações (`03-operacoes.md`) e as convenções de escrita (`04-convencoes.md`).

---

## 1. A tese em uma frase

> **O humano deposita material bruto e faz as perguntas. O LLM transforma esse material em conhecimento navegável. O material bruto nunca é alterado.**

Isso não é "usar Obsidian com IA". A diferença é estrutural: o vault é dividido em **camadas com mutabilidade diferente**, e essa diferença é imposta por máquina (hook de git, deny rules), não por disciplina do usuário.

O conhecimento não vive no chat, não vive na memória do modelo, não vive numa pasta de PDFs. Vive numa wiki de markdown interligada por wikilinks, com um **catálogo** (`index.md`) e uma **linha do tempo** (`log.md`).

---

## 2. As quatro camadas

| # | Camada | Quem escreve | Mutabilidade | Papel |
|---|---|---|---|---|
| 1 | **Fontes raw** (`06-Fontes-Raw/`) | Humano deposita; LLM só lê | **NUNCA modificar** — imposto por hook de pre-commit | Ground truth. É o que permite refazer todo o resto se a wiki apodrecer. |
| 2 | **Wiki** (camadas numeradas de conteúdo) | **O LLM, inteiramente** | Livre — o LLM reescreve à vontade | O conhecimento compilado: páginas de entidade, de conceito, de síntese |
| 3 | **Schema** (`00-Sistema/AGENTS.md` + templates) | Co-escrito humano + LLM | Co-evolução deliberada | As regras de operação. É o que transforma um chatbot genérico num mantenedor disciplinado de wiki. |
| 4 | **Diário** (`07-Diario/`) | Humano + LLM | Append durante o dia | O registro do trabalho: o que foi feito, o que foi decidido, **o que ficou pendente** e que páginas foram tocadas. É o alvo da captura passiva. |

As quatro são núcleo irredutível — nenhuma é derivada da entrevista com o usuário.
As camadas de apoio, essas sim opcionais, complementam com mutabilidade própria:

| Camada | Mutabilidade | Por quê |
|---|---|---|
| **Inbox de demandas** | Append-only após triagem | Pedido rejeitado fica registrado com motivo — audit trail |
| **Reuniões** (agenda + memória curada) | Mutável | Zona dupla com a transcrição imutável: dá pra editar a nota sem tocar no registro literal |

### 2.0 Por que o diário é camada de núcleo

Um vault não serve só para **não perder dado**. Serve para três coisas: **organizar o projeto**, **pesquisar o que já se sabe** e **saber o que precisa ser feito e o que ficou pendente**.

As camadas 1–3 cobrem as duas primeiras. A terceira não tem outro dono: é o diário. Ele entrega continuidade (retomar de onde parou), rastreabilidade (o que foi feito e decidido, com data) e — o essencial — **pendência visível**: o que ficou por fazer vira tarefa consultável com data, em vez de parágrafo solto ou lembrança do humano.

Sem essa camada, o vault guarda **o que se sabe** mas não sabe **o que falta**. Por isso o diário existe em todo vault gerado por este kit, inclusive no mínimo, e por isso ninguém pergunta ao usuário se ele quer um diário. A entrevista descobre **o que precisa estar nele** e **com que ritmo** — nunca se ele existe.

### 2.1 Por que o schema é uma camada, não um detalhe

Sem o schema, o LLM improvisa: inventa pasta, inventa nome de campo, esquece de atualizar o índice. O schema é um arquivo lido no início de toda sessão que responde três perguntas:

1. **Onde vive cada tipo de página?** (mapa tipo → pasta)
2. **Que campos toda página precisa ter?** (frontmatter mínimo)
3. **Que passos toda operação obriga?** (o algoritmo do `*ingest`, do `*query`, etc.)

E o schema **evolui**: sempre que uma passada de `*lint` detecta um padrão recorrente que não está escrito, a operação deve propor emenda ao schema. Schema congelado no dia da instalação apodrece junto com o vault.

---

## 3. A regra de ouro

> **Se a fonte e a wiki divergem, atualiza-se a WIKI (com nota explícita da divergência). A fonte é intocável.**

O que o agente faz na prática ao detectar conflito, em ordem:

1. **Reescreve** a página-wiki afetada à luz da evidência atual — não empilha um parágrafo de errata no fim.
2. **Insere um callout de divergência** (`> [!warning] Divergência`) explicando o conflito e linkando as duas versões.
3. **Deposita uma fonte nova** (`{arquivo}-v2.md`) ao lado da antiga, se a correção veio de material novo. Nunca sobrescreve.

### 3.1 Regra de desempate (obrigatória)

Quando duas fontes se contradizem e é preciso escolher qual afirmação a wiki vai sustentar:

```
1º  recência        — a fonte mais recente vence por padrão
2º  autoridade      — empata em data? vence a fonte de maior autoridade
                      (documento assinado > transcrição > anotação de terceiro)
3º  não resolveu?   — registrar AS DUAS versões com callout de divergência
                      e uma pergunta aberta explícita para o humano
```

Sinalizar sem resolver é o modo de falha mais comum: um vault cheio de contradições marcadas produz respostas hesitantes e inúteis. **Resolver é o default; sinalizar é o fallback.**

### 3.2 Por que a imutabilidade da fonte importa

Preserva auditabilidade. Seis meses depois é possível responder *"o que foi literalmente dito na reunião do dia X?"* sem que a resposta tenha sido contaminada por releituras posteriores. Sem essa camada, o vault vira um jogo de telefone sem fio consigo mesmo.

---

## 4. As duas portas de entrada

Este é o ponto onde o modelo aqui descrito vai além do padrão original (ver §6).

```
PORTA 1 — conhecimento que nasce de LEITURA
  humano deposita arquivo em 06-Fontes-Raw/
    → *ingest
      → 5 a 15 páginas-wiki tocadas
        → index.md + log.md

PORTA 2 — conhecimento que nasce de EXECUÇÃO
  humano conta algo no chat / toma uma decisão / recebe um pedido
    → captura passiva no ## 📥 Inbox rápido do daily de hoje  (sem comando)
      → *processa-inbox
        → páginas-wiki estruturadas
          → index.md + log.md
```

A porta 2 existe porque **não há "fonte raw" de uma decisão tomada numa conversa**. Um vault operacional — que acompanha projetos vivos, contratos, campanhas, métricas — recebe a maior parte do seu conhecimento por essa via, não por leitura de documentos. Um sistema que só tem a porta 1 perde exatamente o conhecimento mais caro de reconstruir.

---

## 5. Os três loops

O vault opera em três velocidades sobrepostas. **Todos os três escrevem em `log.md`** — é isso que torna o sistema auditável e o que alimenta o resumo semanal.

| Loop | Cadência | Operações | Custo cognitivo do humano |
|---|---|---|---|
| **Rápido** | Contínuo, sem comando | Captura passiva no daily | Zero — o agente salva sozinho |
| **Médio** | Diário / semanal, sob comando | `*processa-inbox`, `*ingest`, `*triar`, `*salva` | Revisar e aprovar |
| **Lento** | Semanal / mensal | `*resumo-semana`, `*lint`, `*synthesize`, `*audit` | Ler o relatório e decidir |

### 5.1 Por que a captura passiva é o mecanismo mais importante

O maior risco de qualquer sistema de conhecimento é a **fricção de entrada**. O loop rápido resolve isso invertendo o default: **o agente salva por padrão e o humano decide depois** o que vira página formal.

- Custo de **perder** informação → vai a zero.
- Custo de **organizar** → vira diferido e em lote.

Sem isso, o vault depende da disciplina de alguém lembrar de anotar — e essa disciplina sempre falha primeiro justamente nas semanas mais movimentadas, que são as que mais geram conhecimento.

---

## 6. Por que isso funciona agora (e não funcionava antes)

O argumento é de Andrej Karpathy, no gist `llm-wiki.md`, e é o núcleo da justificativa do método:

> "LLMs don't get bored, don't forget to update a cross-reference, and can touch 15 files in one pass."
> — *Andrej Karpathy, `llm-wiki.md` (citação de alta confiança; ver nota de fidelidade abaixo)*

**Wikis humanas não morrem por falta de ideias. Morrem por custo de manutenção.** O trabalho que mata é o chato: atualizar referência cruzada, manter consistência de nomenclatura, anotar a mesma contradição em doze páginas diferentes, lembrar que a página X ficou desatualizada quando a página Y mudou. Nenhum humano sustenta isso por seis meses. Um LLM sustenta indefinidamente, porque o custo marginal de tocar mais dez arquivos numa passada é irrelevante para ele.

### 6.1 O contraste com RAG

| | RAG clássico | Wiki mantida por LLM |
|---|---|---|
| Quando a síntese acontece | A cada pergunta, do zero | **Uma vez**, na ingestão |
| O que se acumula | Nada — cada query recomeça | Um artefato que compõe |
| Contradições | Redescobertas (ou não) a cada consulta | Já reconciliadas, com nota |
| Referências cruzadas | Inferidas na hora | Já escritas no texto |
| Custo da 100ª pergunta | Igual ao da 1ª | Muito menor que o da 1ª |

A metáfora útil: **conhecimento tratado como um compilador trata código-fonte** — paga-se o custo de pré-processamento uma vez, e todas as execuções seguintes são rápidas.

---

## 7. Atribuição intelectual (honesta)

Este método não foi inventado aqui. A cadeia é esta, do mais distante ao mais direto:

| Origem | Quando | O que contribuiu |
|---|---|---|
| **Vannevar Bush**, *"As We May Think"* | 1945 | O **ancestral conceitual**: o "Memex", uma máquina de trilhas associativas entre documentos. É a ideia de que conhecimento se organiza por ligações, não por hierarquia. Contribuição filosófica, não operacional. |
| **Andrej Karpathy**, gist `llm-wiki.md` | ~abril de 2026 | A **origem direta da arquitetura**. As três camadas (raw imutável / wiki do LLM / schema), as três operações (`ingest`, `query`, `lint`), a dupla `index.md` + `log.md`, o formato de entrada de log `## [YYYY-MM-DD] operação \| Título`, a métrica "um ingest toca 10–15 páginas", e o argumento do "por que funciona" da §6. |
| **Crítica pública ao gist** | 2026 | O que faltava para virar sistema: ingest que **reescreve** em vez de empilhar; contradição **reconciliada** em vez de só sinalizada; manutenção **agendada** em vez de sob demanda; síntese **não solicitada**. |
| **Este kit** | — | As duas contribuições originais descritas na §7.1. |

**Nota de fidelidade das citações.** As frases atribuídas ao gist neste documento vieram de leitura assistida por ferramenta, que parafraseia parte do material. São citações de alta confiança e consistentes entre leituras independentes — mas se for preciso citar Karpathy textualmente em material público, **abra o gist e copie à mão**. A URL é `https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f`.

### 7.1 O que este kit acrescenta ao gist

Duas coisas, e vale ser preciso sobre elas porque é onde o kit não é derivativo:

**(a) A segunda porta de entrada — daily → wiki.**
O gist pressupõe um corpus temático: você lê artigos e papers sobre um assunto e o LLM compila. O modelo é `raw → wiki`, e só. Ele **não cobre conhecimento que nasce de execução**: uma decisão tomada numa conversa, um número que alguém mencionou, um pedido que chegou por mensagem. Não existe "fonte raw" disso. O kit resolve com a captura passiva no daily (§4, porta 2) drenada por `*processa-inbox`. Num vault operacional, essa porta carrega mais volume que o `*ingest`.

**(b) A regra de divergência que RESOLVE em vez de sinalizar.**
O gist manda o `lint` procurar contradições e claims obsoletos — mas não diz o que fazer quando encontra. O kit define a regra de ouro (§3) e a regra de desempate por recência/autoridade (§3.1), e exige que o `*ingest` **reescreva** a página afetada. A diferença prática: um vault que só sinaliza acumula avisos e produz respostas hesitantes; um vault que resolve mantém uma posição sustentada e rastreável.

Uma terceira diferença, menor mas real: o gist propõe `raw/` + `wiki/` chapados. Este kit usa taxonomia numerada por domínio (`02-arquitetura.md`). O ganho é navegabilidade para o humano; o custo é mais decisão de roteamento para o LLM — mitigado por um mapa explícito tipo→pasta no schema.

---

## 8. O que é invariante e o que é parametrizável

Nada no modelo depende do domínio (saúde, jurídico, engenharia, marketing). O que muda de projeto para projeto é apenas:

| Elemento | Vira |
|---|---|
| As **entidades** do domínio | Tipos de template (`Cliente`, `Unidade`, `Produto`, `Equipamento`…) |
| As **frentes de trabalho** | Camadas numeradas de conteúdo, uma por frente |
| Os **stakeholders** | Páginas de pessoa + valores válidos do campo `solicitante:` |
| O **vocabulário de tags** | Valores das famílias `#frente/*` e `#{entidade}/*` |

O motor é invariante: **raw imutável + wiki + schema + índice + log + veto físico + captura passiva**.

*Exemplo de encaixe (fictício):* uma consultoria de automação que atende uma rede de clínicas teria `01-Unidades/` (as clínicas), `02-Pessoas/` (coordenadores, contatos), uma camada por frente contratada (ex.: `03-Processos-Internos/`, `04-Captacao-de-Pacientes/`), e `05-Conhecimento/` para o que é transferível a outros clientes. O motor é o mesmo.

---

## 9. Modos de falha conhecidos

Reconheça estes sintomas — cada um tem correção definida nos outros documentos:

| Sintoma | Diagnóstico | Onde está a correção |
|---|---|---|
| Ingest que só criou a página da fonte | A fonte foi **arquivada**, não **integrada** | `03-operacoes.md` §ingest — métrica de 5–15 páginas |
| Vault cheio de callouts de divergência não resolvidos | Sinalização sem reconciliação | §3.1 desta página |
| Páginas invisíveis nos painéis | Frontmatter ausente ou `type:` errado | `04-convencoes.md` |
| Log que quebra o resumo semanal | Formato de entrada fora do padrão | `04-convencoes.md` §log |
| "Vaults rot in silence" — ninguém roda o lint | Manutenção sob demanda = manutenção nunca | `03-operacoes.md` §lint — agendar |
| Informação mencionada no chat que sumiu | Captura passiva desligada ou não implementada | §5.1 desta página |

---

## 10. Leitura seguinte

1. `02-arquitetura.md` — onde cada coisa mora e por quê.
2. `03-operacoes.md` — o que executar, passo a passo.
3. `04-convencoes.md` — como nomear, marcar e registrar.
