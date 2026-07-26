# `transcricao.jsonl` — formato da linha

> **Arquivo alvo:** `_kit/runs/<run_id>/transcricao.jsonl`
> **Fase:** F1 · **Natureza:** registro literal · **Mutabilidade:** append-only

---

## 1. Para que este arquivo existe

Uma linha por pergunta, apendada **no momento em que a pergunta é enviada** e completada quando a
resposta chega. Não é log decorativo: é o que transforma quatro promessas do protocolo em quatro
fatos verificáveis.

| Promessa do protocolo | Vira fato porque |
|---|---|
| "o orçamento de perguntas é respeitado" | `count(linhas where fase="descoberta") ≤ 18`, `count(fase="ajuste") ≤ 6` — check C-P21 |
| "as perguntas foram feitas ao pé da letra" | `texto_enviado` comparado ao `texto_canonico_hash` do PROTOCOL |
| "todo componente tem lastro na fala da pessoa" | `origem.citacao` tem que ser substring de `resposta_literal` — check C-P09 |
| "a entrevista para na fadiga" | `palavras_resposta ≤ 5` em 3 respostas consecutivas — critério S3 |

Sem este arquivo, os quatro viram opinião do agente sobre o próprio trabalho.

---

## 2. Regras de escrita

1. **Uma linha por pergunta.** JSON válido em linha única, sem quebras internas, codificado em
   UTF-8. Nada de array externo — é JSONL, não JSON.
2. **Append-only.** Linha gravada não é editada nem removida. Se a pergunta foi reformulada, isso é
   uma **nova linha** com `n` seguinte.
3. **Grave `texto_enviado` e `ts_pergunta` ANTES de esperar a resposta.** Se a sessão morrer no
   meio, a linha incompleta é a prova de onde parou — e é o que a retomada (§6.9 do PROTOCOL) lê.
4. **`resposta_literal` é literal.** Sem paráfrase, sem correção de gramática, sem cortar o "né".
   A citação do contrato precisa ser substring **exata** disto; qualquer higienização quebra C-P09.
5. **Numeração contínua.** `n` começa em 1 e nunca reinicia dentro do run — perguntas de descoberta,
   ajuste, retomada e confirmação compartilham a mesma sequência. O que separa os orçamentos é o
   campo `fase`, não a numeração.
6. **`n` é a chave.** `lastro[].transcricao_n` e `origem.transcricao_n` apontam para este número.

---

## 3. Schema da linha

| Campo | Tipo | Obrigatório | Para quê |
|---|---|---|---|
| `n` | int | sim | Ordem sequencial, começando em 1. Chave referenciada pelo lastro e pelas origens |
| `fase` | enum | sim | `descoberta` · `ajuste` · `retomada` · `confirmacao`. Determina contra qual orçamento a linha conta |
| `camada` | int / null | sim | `0`, `1`, `2` ou `null` (transversal, ajuste, retomada, confirmação) |
| `id` | string | sim | ID canônico da pergunta: `P0.1`…`P0.7`, `T1`…`T3`, `A1`…`A5`, `A4b`, `B1b`, `F1b`, `AJ1`…, `EV1`… |
| `texto_enviado` | string | sim | **Exatamente** o que foi exibido ao humano, incluindo o vocativo adaptado |
| `texto_canonico_hash` | string | sim | `sha256:` do texto de referência da pergunta no PROTOCOL. Divergência entre o enviado e o canônico é detectável |
| `resposta_literal` | string | sim¹ | Palavras exatas da resposta. Sem paráfrase |
| `palavras_resposta` | int | sim¹ | Contagem de palavras da resposta. Alimenta o critério de fadiga S3 |
| `ts_pergunta` | ISO-8601 | sim | Quando a pergunta foi enviada, com offset de fuso |
| `ts_resposta` | ISO-8601 | sim¹ | Quando a resposta chegou. A duração da entrevista é `último ts_resposta − primeiro ts_pergunta` |
| `descida_ao_concreto` | int | sim¹ | Quantas tentativas da §2.4 foram usadas nesta pergunta: `0`, `1` ou `2` |

¹ Preenchido quando a resposta chega. Uma linha sem estes campos é uma pergunta feita e não
respondida — estado legítimo, e o que a retomada procura.

**Campos opcionais, usados só em linhas de `fase: "ajuste"`:**

| Campo | Tipo | Para quê |
|---|---|---|
| `rodada` | int | Rodada do loop de confirmação (1 a 4) à qual a pergunta de ajuste pertence. Alimenta o teto de 2 por rodada |

---

## 4. Exemplo — seis linhas de um run fictício

> Caso fictício: consultor PJ atendendo um cliente único chamado "Grupo Farol".
> Hashes truncados com `…` só para leitura; no arquivo real eles são completos.

```jsonl
{"n":1,"fase":"descoberta","camada":0,"id":"P0.1","texto_enviado":"Em uma frase: esse vault é pra você guardar o quê, e pra quem esse trabalho serve? Ex.: 'pra um cliente que eu atendo', 'pra minha empresa', 'pro meu canal', 'só pra mim'.","texto_canonico_hash":"sha256:9f2c…","resposta_literal":"É pra um cliente que eu atendo como PJ, o Grupo Farol. Eu faço um dia por semana pra eles, remoto.","palavras_resposta":21,"ts_pergunta":"2026-07-26T14:01:10-03:00","ts_resposta":"2026-07-26T14:01:52-03:00","descida_ao_concreto":0}
{"n":2,"fase":"descoberta","camada":0,"id":"P0.2","texto_enviado":"Me conta a última vez que você perdeu uma informação e isso te custou alguma coisa — tempo, dinheiro, credibilidade, retrabalho. O que era a informação e onde ela deveria estar?","texto_canonico_hash":"sha256:41ab…","resposta_literal":"Semana passada a Bianca pediu o funil do curso e eu levei uns 40 minutos procurando o que a gente tinha decidido em abril. Achei num áudio de WhatsApp no fim.","palavras_resposta":32,"ts_pergunta":"2026-07-26T14:02:03-03:00","ts_resposta":"2026-07-26T14:03:11-03:00","descida_ao_concreto":0}
{"n":6,"fase":"descoberta","camada":0,"id":"P0.6","texto_enviado":"Quais nomes próprios aparecem toda semana no seu trabalho? Pessoas, empresas, produtos, projetos, matérias, clientes — me dá de 5 a 15 nomes.","texto_canonico_hash":"sha256:c30d…","resposta_literal":"Instituto Farol, Farol Clínica e Farol Digital são as empresas. De gente: Bianca, que é a head, o Caio e a Marta. E o produto é o PlanejaPro.","palavras_resposta":30,"ts_pergunta":"2026-07-26T14:06:20-03:00","ts_resposta":"2026-07-26T14:07:05-03:00","descida_ao_concreto":0}
{"n":9,"fase":"descoberta","camada":null,"id":"T2","texto_enviado":"Sobre essas reuniões: você precisa preparar pauta antes, ou só registrar o que foi decidido depois? Ou os dois?","texto_canonico_hash":"sha256:5e71…","resposta_literal":"Eu preparo pauta antes e depois preciso do que ficou decidido. Os dois.","palavras_resposta":13,"ts_pergunta":"2026-07-26T14:12:40-03:00","ts_resposta":"2026-07-26T14:13:02-03:00","descida_ao_concreto":0}
{"n":14,"fase":"descoberta","camada":2,"id":"A4b","texto_enviado":"Nessa frente de Automação interna, que tipo de coisa você produz? Me dá 3 exemplos de arquivo ou entrega que sai daí.","texto_canonico_hash":"sha256:6a97…","resposta_literal":"Sai mapeamento de processo, lista de onde trava, e as automações que eu construo.","palavras_resposta":15,"ts_pergunta":"2026-07-26T14:19:02-03:00","ts_resposta":"2026-07-26T14:19:44-03:00","descida_ao_concreto":0}
{"n":17,"fase":"ajuste","camada":null,"id":"AJ1","rodada":2,"texto_enviado":"Fechado. Só me diz em que momento da semana você usaria uma pasta de Ideias, pra eu configurar do jeito certo.","texto_canonico_hash":"sha256:0b44…","resposta_literal":"na real eu nunca fiz isso, deixa pra lá","palavras_resposta":9,"ts_pergunta":"2026-07-26T14:38:02-03:00","ts_resposta":"2026-07-26T14:38:30-03:00","descida_ao_concreto":0}
```

---

## 5. Como o validador lê este arquivo

| Check | O que faz com a transcrição |
|---|---|
| **C-P19** (VETO-1, cobertura) | Conta `id` distintos de Camada 0 (tem que dar 7), transversais gatilhadas × feitas, e perguntas de ramo × `minimo_do_ramo[arquetipo]` |
| **C-P21** (orçamento) | `count(fase="descoberta") ≤ 18`; `count(fase="ajuste") ≤ 6`; por `rodada`, `≤ 2` |
| **C-P09** (lastro) | Para cada `origem.citacao`, resolve `transcricao_n` → `resposta_literal` e testa substring exata |
| **S3** (fadiga) | Varre janelas de 3 linhas consecutivas com `palavras_resposta ≤ 5`; normaliza `resposta_literal` e testa contra `LISTA_DESISTENCIA` |
| **S5** (encerramento) | Normaliza `resposta_literal` e testa contra `LISTA_ENCERRAMENTO` |
| **duração** | `último ts_resposta − primeiro ts_pergunta`. Substitui o campo "duração estimada", que era chute gravado como dado |

**Normalização usada em S3 e S5**, nesta ordem: minúsculas → remoção de acentos → remoção de
pontuação de borda → colapso de espaços.

---

## 6. Erros comuns — e por que cada um custa caro

| Erro | Consequência |
|---|---|
| Gravar a linha só depois da resposta | Sessão interrompida perde a pergunta pendente; a retomada não sabe onde parou |
| "Limpar" a `resposta_literal` | C-P09 falha em cascata: toda citação derivada daquela resposta perde o lastro e vira `default`, empurrando `densidade_default` acima de 0,30 e forçando o vault inteiro para o modo mínimo (M4) |
| Reiniciar `n` a cada fase | `lastro[].transcricao_n` passa a apontar para duas linhas diferentes; o lastro fica ambíguo e inauditável |
| Contar ajuste como descoberta | O teto de 18 vira ficção: o loop de confirmação consome silenciosamente o orçamento da entrevista |
| Omitir `texto_canonico_hash` | Não há como provar que a pergunta calibrada foi a pergunta feita — e perguntas reescritas induzem respostas erradas |
| Registrar paráfrase em `texto_enviado` | Mesmo efeito: a promessa de "texto literal" volta a depender da palavra do agente |
