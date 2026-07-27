# EXAMPLE — uma entrevista inteira, do "oi" ao `mkdir`

> **Caso 100% fictício.** Pessoa, cliente, empresas, produto e datas foram inventados para este
> documento. Nenhum dado aqui pertence a ninguém.
>
> **Como usar:** leia junto com [`PROTOCOL.pt-BR.md`](PROTOCOL.pt-BR.md). A cada passo há um bloco
> **▸ Raciocínio** explicando o que o agente decidiu, por qual regra, e o que ele conscientemente
> **não** fez. É o raciocínio que ensina — a transcrição sozinha vira formulário.
>
> **Este exemplo é caso de teste.** O contrato do §5 passa na bateria completa de checks com
> **0 bloqueios, 0 forças de mínimo e 1 aviso intencional**. A saída do validador está no §6.

---

## O caso

| Campo | Valor |
|---|---|
| Pessoa | Rafael, consultor de operações |
| Cliente | Grupo Farol (holding fictícia com três unidades) |
| Vínculo | PJ, um dia por semana, remoto |
| Ambiente herdado da F0 | Windows 11, PowerShell, git instalado, Obsidian instalado, destino vazio |
| `run_id` | `2026-07-26-a1` |

---

## 1. Preparação (antes da primeira pergunta)

O agente lê `_kit/runs/2026-07-26-a1/00-run.yaml` produzido pela F0, confirma que o bloco
`ambiente` existe, confere que `_kit/bin/validate-perfil.mjs` está presente, cria o diretório do run
e grava `estado: EM_ENTREVISTA`.

> **▸ Raciocínio.** Se o validador não existisse, o agente ainda entrevistaria — mas avisaria
> Rafael **antes** de começar que a F3 ficaria bloqueada. Descobrir isso no fim, depois de 40
> minutos de conversa, é desrespeito com o tempo dele.

**Abertura (fala literal):**

> "Antes de eu criar qualquer pasta, preciso entender como você trabalha de verdade. São mais ou
> menos 8 a 12 perguntas, uma de cada vez, e no fim eu te mostro a estrutura proposta pra você
> aprovar antes de eu escrever qualquer arquivo. Se em alguma pergunta você não souber responder,
> fala 'não sei' que eu te dou opções. Pode ser?"

**Rafael:** "Pode."

---

## 2. Camada 0 — as sete perguntas

### n=1 · P0.1

**Agente:** "Em uma frase: esse vault é pra você guardar o quê, e pra quem esse trabalho serve? Ex.:
'pra um cliente que eu atendo', 'pra minha empresa', 'pro meu canal', 'só pra mim'."

**Rafael:** "É pra um cliente que eu atendo como PJ, o Grupo Farol. Eu faço um dia por semana pra
eles, remoto."

> **▸ Raciocínio — roteamento.** "um cliente que eu atendo", "PJ", singular ⇒ **arquétipo A
> (Consultor/PJ)**, `confianca: alta`. Não há ambiguidade com F (agência), porque o cliente é **um**
> e nomeado. Sem desempate.
>
> Existe um **terceiro** (o cliente) ⇒ o vault vai precisar de rastreabilidade e prestação de
> contas. Isso ainda não cria pasta nenhuma — só liga o alerta para A1 e A2.
>
> `minimo_do_ramo[A] = 4` (A1, A2, A4, A5). Orçamento de descoberta: 1/18.

---

### n=2 · P2 — a semana normal

**Agente:** "Descreve uma semana normal sua nesse projeto: o que você produz, o que chega até você
de outras pessoas, e o que você precisa acompanhar."

**Rafael:** "Meu trabalho lá se divide em duas coisas: automação interna e os lançamentos de
produto digital. Na automação eu faço mapeamento de processo, aponto onde trava e construo as
automações. Nos lançamentos eu ajudo com a definição do produto, o plano do lançamento e o desenho
do funil. O que chega até mim toda semana é a call gravada com a Bianca, e ela manda documento e
planilha no Drive. E de vez em quando um artigo que eu mesmo garimpo."

> **▸ Raciocínio — a pergunta que carrega a entrevista.** Uma resposta e três coisas fechadas de
> uma vez: as **frentes** de trabalho (automação × lançamentos), as **fontes** que chegam (call
> semanal, documento, planilha) e o **que ele produz** (mapeamento, gargalo, funil). Sozinha ela
> sustenta 11 das 17 pastas de origem humana deste contrato.
>
> É por isso que o teto pôde cair de 18 para 12 sem perder estrutura: esta pergunta absorveu três
> que existiam separadas na v2.1.
>
> **Regra de frequência, não de menção:** "call gravada" e "documento/planilha" são **semanais** →
> viram subpasta de fontes. "Artigo, de vez em quando" é esporádico → vai para `Diversos/` e entra
> em `excluidos[]` com a frase *"artigo aparece de vez em quando; vai para Diversos até virar
> rotina"*. Será **apresentado**, não cortado em silêncio.
>
> É tentador criar `Artigos/` porque a palavra foi dita em voz alta. **A regra é a frequência.**
>
> `trindade.fonte` fechada: `frequencia: semanal`, `confianca: alta`. O agente **não criou nenhuma
> pasta ainda** — descrever o trabalho não é decidir a estrutura.

> [!note] Onde estava a pergunta de dor
> Nesta posição, até a v2.1, o agente perguntava *"me conta a última vez que você perdeu uma
> informação e isso te custou alguma coisa"*. A pergunta foi **removida do protocolo**: dor
> pressupõe histórico, e quem monta o primeiro vault não tem passado no sistema para diagnosticar.
> O que ela buscava — a decisão que o vault precisa sustentar — agora vem da **P3**, as Quatro
> Funções, que é projetiva em vez de retrospectiva. Ver §11.1 do `PROTOCOL.pt-BR.md`.

---

### n=3 · P0.3

**Agente:** "Numa semana normal, que material chega até você sem você ir atrás? Reunião gravada,
PDF, áudio de WhatsApp, e-mail, planilha, aula, artigo, print… me lista o que for real, mesmo que
pareça bobo."

**Rafael:** "Toda semana tem call gravada com a Bianca, e ela manda documento e planilha no Drive.
E de vez em quando um artigo que eu mesmo garimpo."

> **▸ Raciocínio — regra de conversão determinística (§3, P0.3).**
>
> | Material | Frequência | Consequência |
> |---|---|---|
> | call gravada | semanal | subpasta `06-Fontes-Raw/Transcricoes/` + entra no rol de `*ingest` |
> | documento e planilha | semanal | subpasta `06-Fontes-Raw/Docs-Cliente/` |
> | artigo garimpado | "de vez em quando" | **não cria pasta própria** → `06-Fontes-Raw/Diversos/` |
>
> O terceiro item é a armadilha. É tentador criar `06-Fontes-Raw/Artigos/` porque "artigo" foi dito
> em voz alta. Mas a regra é de **frequência**, não de menção: esporádico vai para `Diversos/`. O
> item entra em `excluidos[]` com `motivo_classe: nao_citado` — não silenciosamente, com a frase
> "artigo aparece de vez em quando; vai para Diversos até virar rotina" — e será **apresentado**.
>
> "call gravada" gatilha a transversal **T1**.
>
> `trindade.fonte` fechada: `frequencia: semanal`, `confianca: alta`.

---

### n=4 · P0.4

**Agente:** "Que pergunta você precisa responder de novo e de novo — e hoje responde de cabeça,
torcendo pra estar certo?"

**Rafael:** "Basicamente 'o que a gente combinou sobre isso?' e 'em que pé está o lançamento?'. Hoje
eu respondo de cabeça. E às vezes eu preciso reler coisa de automação que eu estudei, porque volta e
meia cai de novo."

> **▸ Raciocínio.** Duas perguntas recorrentes literais ⇒ `trindade.decisao` fechada com
> `confianca: alta`. Elas viram, textualmente, o que a apresentação vai ler de volta para Rafael.
>
> A terceira frase — "reler coisa de automação que eu estudei" — é **reconsulta de conhecimento
> atemporal**. Pela tabela §7.3 (`R-PASTA-05`), isso justifica `05-Conhecimento/`. Mas a fala é mais
> morna que as outras ("às vezes", "volta e meia"): entra com `confianca: media`, não `alta`.
>
> `confianca: media` ainda é lastro humano válido — o componente entra. O que reprova é `default`.

---

### n=5 · P0.5

**Agente:** "Que compromissos fixos você já tem na sua semana? Reunião recorrente, dia de entrega,
fechamento, aula, gravação, plantão — qualquer coisa que se repita em dia e hora."

**Rafael:** "Meu dia de trabalho pra eles é segunda, o dia todo. E tem a call de status toda segunda
de manhã."

> **▸ Raciocínio.** Âncora explícita ⇒ `trindade.cadencia` fechada: `tipo: semanal`,
> `ancora: "segunda-feira"`, `confianca: alta`.
>
> Consequências determinísticas (§7.7): a pasta `07-Diario/` já entrou como camada obrigatória
> (`R-OBR-08`) — o que P0.5 define aqui é o **ritmo** (registro ancorado no dia de trabalho) e o
> **resumo semanal** na véspera desse dia, ou seja, domingo; daí a subpasta `Resumos/` (`R-PASTA-07`).
>
> "call de status toda segunda" é reunião recorrente ⇒ gatilha a transversal **T2**.
>
> **Trindade completa neste ponto** — fonte, decisão e cadência, todas com confiança alta e nenhuma
> de origem `default`. Isso satisfaz o critério de parada S2, mas o agente **não pode parar**: a
> cobertura (§6.7) exige as 7 perguntas da Camada 0, as transversais gatilhadas e `minimo_do_ramo`.
> Parar aqui seria VETO-1 — omissão vestida de diagnóstico.

---

### n=6 · P0.6

**Agente:** "Quais nomes próprios aparecem toda semana no seu trabalho? Pessoas, empresas, produtos,
projetos, matérias, clientes — me dá de 5 a 15 nomes."

**Rafael:** "Instituto Farol, Farol Clínica e Farol Digital são as empresas. De gente: Bianca, que é
a head, o Caio e a Marta. E o produto é o PlanejaPro."

> **▸ Raciocínio — teste de realidade.** 7 nomes ⇒ faixa "5 a 15": volume saudável, estrutura padrão
> do arquétipo. Não é caso de corte por escassez nem de multi-tenant.
>
> ≥2 organizações ⇒ `01-Empresas/` (`R-PASTA-01`). ≥3 pessoas com papel ⇒ `02-Pessoas/`
> (`R-PASTA-02`).
>
> Três organizações do mesmo cliente ⇒ gatilha **A3** ("elas têm times separados ou é tudo a mesma
> operação?").
>
> "PlanejaPro" é produto, mas **ainda não justifica** `04-Marketing-e-Lancamentos/Produtos/`. Ele
> foi citado como nome, não como trabalho. A pasta espera A4.

---

### n=7 · P0.7

**Agente:** "Duas coisas rápidas: (1) você já usa Obsidian ou é a primeira vez? (2) você quer que
esse vault fique salvo num repositório (tipo GitHub), com histórico de tudo que muda, ou prefere só
na sua máquina por enquanto?"

**Rafael:** "É a primeira vez com Obsidian. E quero sim que fique num repositório com histórico."

**Agente (confirmação de destino, ainda na P0.7):** "Última confirmação técnica: eu vi que o vault
vai ficar em `C:/Users/rafael/vaults/consultoria-farol`. Está certo, ou você quer em outro lugar?"

**Rafael:** "Está certo."

> **▸ Raciocínio.** "Primeira vez" + "quero git" ⇒ **modo completo assistido**:
> `nivel_tecnico: iniciante`, git ativo, push manual, documentação em PowerShell (o shell herdado da
> F0), e o **teto de 4 plugins** valendo — que prevalece sobre o teto de 8 do arquétipo A (C-P06).
>
> Rafael não perguntou o que é repositório, então o agente **não deu aula**. Se tivesse perguntado,
> a resposta seria uma frase e um default, não uma explicação de git.
>
> A confirmação de destino grava `ambiente.confirmado_pelo_humano: true`. Sem isso, C-P12 bloquearia
> tudo mais adiante — e a única forma de consertar seria perguntar depois, que é o retrocesso
> disfarçado proibido na §11.1.
>
> **Cobertura da Camada 0: 7/7.** Descoberta: 7/18.

---

## 3. Transversais gatilhadas

### n=8 · T1 (gatilhada por "call gravada" na P0.3)

**Agente:** "Essas gravações viram texto de algum jeito hoje (Whisper, Otter, Read.ai, resumo do
Meet), ou ficam só como áudio?"

**Rafael:** "eu rodo o Whisper e vira texto."

> **▸ Raciocínio.** `transcricao_vira_texto: true` ⇒ o `*ingest` **não** precisa de pré-etapa de
> transcrição. O agente registra a preferência e segue. Não pergunta qual modelo do Whisper, não
> oferece automatizar a transcrição: isso seria Armadilha 3 (hipotética) e queimaria orçamento.

### n=9 · T2 (gatilhada por "call de status toda segunda" na P0.5)

**Agente:** "Sobre essas reuniões: você precisa preparar pauta antes, ou só registrar o que foi
decidido depois? Ou os dois?"

**Rafael:** "Eu preparo pauta antes e depois preciso do que ficou decidido. Os dois."

> **▸ Raciocínio — convenção dupla.** "Os dois" é a resposta que cria **duas** peças ligadas:
> `12-Reunioes/` na zona `wiki` (a página mutável, com pauta e decisões) e
> `06-Fontes-Raw/Transcricoes/` na zona `imutavel` (o arquivo original), amarradas pelo campo
> `transcricao_link` do tipo `reuniao`.
>
> Se ele tivesse dito só "depois", `12-Reunioes/` **não existiria** — bastaria a transcrição no raw
> mais uma página de decisões. A pasta nasce da palavra "antes".

### T3 — não gatilhada

> **▸ Raciocínio.** Nenhuma resposta citou dado de pessoa, sigilo ou "não pode vazar", e o arquétipo
> não é H. **T3 não é feita.** Mas a cobertura exige registrar que o tema foi coberto: o agente grava
> `sensibilidade.perguntado_em: "P0.7"` e `dado_sensivel: false`.
>
> Fazer T3 sem gatilho não é grave, mas é desperdício de orçamento. **Não** fazer T3 **com** gatilho
> é VETO-1 — a fórmula de cobertura compara transversais feitas × transversais gatilhadas.

Descoberta: 9/18.

---

## 4. Camada 1 — ramo A

### n=10 · A1 (sempre)

**Agente:** "Seu combinado com esse cliente é o quê: horas por semana, entregas fechadas, ou
retainer aberto? E tem alguma parte variável — comissão, participação, bônus por resultado?"

**Rafael:** "É um fixo mensal pelo dia por semana, mais um percentual do que faturar dos produtos
digitais que eu ajudar a montar."

> **▸ Raciocínio.** Existe **parte variável** ⇒ `10-Contrato-e-Metas/` + tipo `meta` + painel de
> acompanhamento (`R-PASTA-10`, `R-TIPO-16`).
>
> Se fosse só horas fixas, a pasta ainda existiria, mas simplificada e sem painel. É a mesma pasta
> com peso diferente — e a diferença veio de uma palavra ("percentual").
>
> O agente **não** anota o valor do fixo nem o percentual. Ele precisa saber que a variável
> **existe**, não quanto ela vale. Gravar número de contrato num artefato de configuração é
> superfície de vazamento sem contrapartida.

### n=11 · A2 (sempre)

**Agente:** "Quem te passa demanda? Me diz os nomes e, pra cada um, se o que vem dele é ordem,
pedido negociável ou sugestão."

**Rafael:** "A Bianca manda demanda que é praticamente ordem. O Caio manda pedido que dá pra
negociar prazo."

> **▸ Raciocínio.** Duas fontes de demanda com **pesos diferentes** ⇒ `11-Inbox-Demandas/` (zona
> `inbox`) + tipo `demanda` com `peso ∈ {ordem, negociavel, sugestao}` + operação `*triar`
> (`R-PASTA-11`, `R-TIPO-14`, `R-OP-08`).
>
> Fonte única teria produzido uma lista simples, sem board e sem operação. A diferença entre "inbox"
> e "sistema de triagem" saiu de "praticamente ordem" versus "dá pra negociar".

### n=12 · A3 (condicional — gatilhada por 3 organizações na P0.6)

**Agente:** "Você citou o Instituto Farol, a Farol Clínica e a Farol Digital. Elas têm processos e
times separados, ou é tudo a mesma operação com nomes diferentes?"

**Rafael:** "São operações separadas, times diferentes. Só a direção que é comum."

> **▸ Raciocínio.** Separadas ⇒ uma página por unidade dentro de `01-Empresas/`, com tag
> `#empresa/{slug}`. Se fossem a mesma coisa com nomes diferentes, seria **uma página só** — não
> fragmentar é a regra.

### n=13 · A4 (sempre — define as frentes)

**Agente:** "Se você tivesse que dividir tudo que faz pra esse cliente em 2 ou 3 blocos grandes,
quais seriam?"

**Rafael:** "Dá pra dividir em dois: automação interna e os lançamentos de produto digital."

> **▸ Raciocínio — o momento mais perigoso da entrevista.**
>
> "automação interna" contém *automação* ⇒ bloco **OPERACOES** ⇒ `03-Operacoes/`.
> "lançamentos de produto digital" contém *lançamento* ⇒ bloco **MARKETING** ⇒
> `04-Marketing-e-Lancamentos/`.
>
> Os dois blocos entram como `container: true` — pastas que existem só para agrupar. Containers são
> isentos do check C-P04 (não precisam de tipo próprio).
>
> **O que o agente NÃO faz aqui:** instanciar o bloco inteiro. O catálogo conhece
> `Processos/`, `Gargalos/`, `Automacoes/`, `Integracoes/`, `Agentes-IA/`, `Fluxos/` — e a tentação é
> criar as seis. Isso é a Armadilha 2, e produziria quatro pastas sem citação, que reprovam em
> C-P04 e C-P09.
>
> A regra endurecida: **só nasce a subpasta que tiver citação literal própria**. Por isso a próxima
> pergunta é obrigatória.

### n=14 e n=15 · A4b ×2 (Camada 2 — detalhamento de subpasta)

**Agente:** "Nessa frente de Automação interna, que tipo de coisa você produz? Me dá 3 exemplos de
arquivo ou entrega que sai daí."

**Rafael:** "Sai mapeamento de processo, lista de onde trava, e as automações que eu construo."

**Agente:** "E na frente de lançamentos, mesma pergunta: que tipo de coisa sai de lá?"

**Rafael:** "A definição do produto, o plano do lançamento e o desenho do funil."

> **▸ Raciocínio — a citação como critério de admissão.**
>
> | Citação literal | Subpasta | Tipo |
> |---|---|---|
> | "mapeamento de processo" | `03-Operacoes/Processos/` | `processo` |
> | "lista de onde trava" | `03-Operacoes/Gargalos/` | `gargalo` |
> | "as automações que eu construo" | `03-Operacoes/Automacoes/` | `automacao` |
> | "a definição do produto" | `04-…/Produtos/` | `produto` |
> | "o plano do lançamento" | `04-…/Lancamentos/` | `lancamento` |
> | "o desenho do funil" | `04-…/Funis/` | `funil` |
>
> Seis subpastas, seis citações, seis tipos. `03-Operacoes/Integracoes/`, `/Agentes-IA/` e
> `/Fluxos/` **não** foram citados ⇒ vão para `excluidos[]` com `motivo_classe: nao_citado` e o
> motivo humano "você citou processo, gargalo e automação; essas três não apareceram".
>
> **Duas condições da §6.2 justificaram aprofundar:** a decisão de configuração dependia disso e não
> havia default seguro (condição 3), e o tema apareceu em duas perguntas sem o agente puxar
> (condição 2). Uma condição só não bastaria.

### n=16 · A5 (gatilhada — P0.2 citou perda de decisão)

**Agente:** "Quando você e a Bianca decidem alguma coisa, hoje isso fica registrado onde?"

**Rafael:** "Fica no WhatsApp, quando fica."

> **▸ Raciocínio.** "no WhatsApp" ⇒ ativa a **captura passiva** + Inbox rápido no daily, e por
> derivação as operações `*salva` e `*processa-inbox` (`R-OP-05`, `R-OP-06`, `R-OP-07`).
>
> Isso fecha o ciclo aberto na P0.2: a dor era perder decisão combinada; a captura passiva é o
> componente que a ataca; o critério de sucesso é o que vai medir se funcionou.
>
> **Cobertura de ramo: 5 perguntas (A1, A2, A3, A4, A5), `minimo_do_ramo[A] = 4`. Satisfeita.**
> Descoberta: 16/18. Trindade completa. Critério S2 satisfeito e cobertura verdadeira ⇒ **encerrar
> a descoberta**.

---

## 5. Derivação — os quatro artefatos

`estado: EM_PROJETO`. O agente aplica as regras `R-*` da §7 do PROTOCOL sobre o testemunho.

### 5.1 `01-entrevista.yaml` (trecho — o testemunho)

```yaml
schema: "memex-kit/entrevista"
schema_versao: "3.0"
run_id: "2026-07-26-a1"
imutavel_desde: "2026-07-26T14:29:40-03:00"

ambiente:
  origem: F0
  so: "Windows 11 Pro 10.0.22631"
  shell: "PowerShell"
  git_instalado: true
  obsidian_instalado: true
  vault_path: "C:/Users/rafael/vaults/consultoria-farol"
  nome_do_vault: "consultoria-farol"
  destino_estado: vazio
  confirmado_pelo_humano: true

dono:
  nome: "Rafael"
  papel: "Consultor de operações"
  contexto_uma_frase: "Consultor PJ, um dia por semana, para um cliente único"
  nivel_tecnico: iniciante
  idioma: "pt-BR"
  modo_interacao: copiloto

arquetipo:
  primario: A
  primario_label: "Consultor/PJ — um cliente"
  confianca: alta
  secundario: null
  camadas_secundarias: []
  definido_na_pergunta: "P0.1"

trindade:
  fonte:
    descricao: "Call semanal gravada com a head, mais documentos e planilhas no Drive"
    tipos: [transcricao, documento_cliente]
    frequencia: semanal
    confianca: alta
  decisao:
    descricao: "O que foi combinado com a head e em que pé está cada lançamento"
    perguntas_recorrentes:
      - "O que a gente combinou sobre isso?"
      - "Em que pé está o lançamento?"
    confianca: alta
  cadencia:
    descricao: "Segunda-feira o dia todo, com call de status pela manhã"
    ancora: "segunda-feira"
    tipo: semanal
    confianca: alta

entidades:
  organizacoes: ["Instituto Farol", "Farol Clínica", "Farol Digital"]
  pessoas: ["Bianca", "Caio", "Marta"]
  produtos: ["PlanejaPro"]
  projetos: []
  volume_declarado: 7

frentes:
  - nome: "Automação interna"
    bloco: OPERACOES
    entregaveis: ["mapeamento de processo", "onde trava", "automações"]
  - nome: "Lançamentos de produto digital"
    bloco: MARKETING
    entregaveis: ["definição do produto", "plano do lançamento", "desenho do funil"]

dores:
  - id: D1
    descricao: "Levou 40 minutos para achar o que tinha sido decidido sobre o funil em abril"
    tipo: recuperacao
    prioridade: 1

criterio_de_sucesso:
  - id: CS1
    deriva_de: D1
    enunciado: "Perguntar ao vault 'o que combinamos sobre o funil' devolve resposta com link para a fonte"
    medida: "tempo até a resposta com citação"
    alvo: "menos de 2 minutos"
    horizonte: "14 dias após o scaffold"
    verificavel_por: "o próprio dono, na primeira segunda-feira depois de 2 semanas"

demandantes:
  - nome: "Bianca"
    peso: ordem
  - nome: "Caio"
    peso: negociavel

sensibilidade:
  dado_sensivel: false
  regra_aplicavel: null
  sync_nuvem_permitido: true
  perguntado_em: "P0.7"

preferencias_declaradas:
  git_desejado: true
  tarefas_externas: false
  transcricao_vira_texto: true
  reuniao_precisa_pauta_e_registro: true

contradicoes: []

lastro:
  - campo: "arquetipo.primario"
    tipo: humano
    pergunta_id: "P0.1"
    transcricao_n: 1
    citacao: "É pra um cliente que eu atendo como PJ, o Grupo Farol"
  - campo: "dores[0]"
    tipo: humano
    pergunta_id: "P0.2"
    transcricao_n: 2
    citacao: "levei uns 40 minutos procurando o que a gente tinha decidido em abril"
  - campo: "trindade.fonte"
    tipo: humano
    pergunta_id: "P0.3"
    transcricao_n: 3
    citacao: "Toda semana tem call gravada com a Bianca, e ela manda documento e planilha no Drive"
  - campo: "trindade.decisao"
    tipo: humano
    pergunta_id: "P0.4"
    transcricao_n: 4
    citacao: "o que a gente combinou sobre isso?"
  - campo: "trindade.cadencia"
    tipo: humano
    pergunta_id: "P0.5"
    transcricao_n: 5
    citacao: "Meu dia de trabalho pra eles é segunda, o dia todo"
  - campo: "entidades.organizacoes"
    tipo: humano
    pergunta_id: "P0.6"
    transcricao_n: 6
    citacao: "Instituto Farol, Farol Clínica e Farol Digital são as empresas"
  - campo: "entidades.pessoas"
    tipo: humano
    pergunta_id: "P0.6"
    transcricao_n: 6
    citacao: "Bianca, que é a head, o Caio e a Marta"
  - campo: "dono.nivel_tecnico"
    tipo: humano
    pergunta_id: "P0.7"
    transcricao_n: 7
    citacao: "É a primeira vez com Obsidian"
  - campo: "preferencias_declaradas.git_desejado"
    tipo: humano
    pergunta_id: "P0.7"
    transcricao_n: 7
    citacao: "quero sim que fique num repositório com histórico"
  - campo: "preferencias_declaradas.transcricao_vira_texto"
    tipo: humano
    pergunta_id: "T1"
    transcricao_n: 8
    citacao: "eu rodo o Whisper e vira texto"
  - campo: "preferencias_declaradas.reuniao_precisa_pauta_e_registro"
    tipo: humano
    pergunta_id: "T2"
    transcricao_n: 9
    citacao: "Eu preparo pauta antes e depois preciso do que ficou decidido"
  - campo: "demandantes"
    tipo: humano
    pergunta_id: "A2"
    transcricao_n: 11
    citacao: "A Bianca manda demanda que é praticamente ordem"
  - campo: "frentes"
    tipo: humano
    pergunta_id: "A4"
    transcricao_n: 13
    citacao: "Dá pra dividir em dois: automação interna e os lançamentos de produto digital"
```

> **▸ Raciocínio.** Cada `citacao` é **substring exata** da `resposta_literal` da linha
> `transcricao_n` correspondente. Não é resumo do que Rafael quis dizer — é o pedaço da fala dele.
> É isso que o check C-P09 confere, caractere a caractere.

### 5.2 `02-contrato.yaml` (a derivação)

**Estrutura resultante — 11 pastas de primeiro nível:**

```
consultoria-farol/
├── 00-Sistema/                       [schema]    AGENTS.md, Templates/, types.yaml
│   └── Templates/                    [schema]
├── 01-Empresas/                      [wiki]      uma página por unidade do cliente
├── 02-Pessoas/                       [wiki]      quem decide e quem executa
├── 03-Operacoes/                     [wiki]      container da frente de automação
│   ├── Processos/                    [wiki]
│   ├── Gargalos/                     [wiki]
│   └── Automacoes/                   [wiki]
├── 04-Marketing-e-Lancamentos/       [wiki]      container da frente de lançamentos
│   ├── Produtos/                     [wiki]
│   ├── Lancamentos/                  [wiki]
│   └── Funis/                        [wiki]
├── 05-Conhecimento/                  [wiki]      o que se relê e se acumula
├── 06-Fontes-Raw/                    [imutavel]  container das fontes originais
│   ├── Transcricoes/                 [imutavel]
│   ├── Docs-Cliente/                 [imutavel]
│   └── Diversos/                     [imutavel]
├── 07-Diario/                        [diario]
│   └── Resumos/                      [diario]
├── 10-Contrato-e-Metas/              [wiki]
├── 11-Inbox-Demandas/                [inbox]
└── 12-Reunioes/                      [wiki]
```

> **▸ Estado retratado — leia isto antes do YAML.** Este contrato é a **`revisao: 2`**, ou seja,
> **posterior às duas linhas do `ajustes.jsonl`** do loop de confirmação do §7. Ele aparece antes do
> §7 na leitura, mas é o objeto **depois** do loop — é exatamente o objeto cujo `sha256` a rodada 2
> do `03-aprovacao.yaml` (§8) registra.
>
> Por isso `excluidos[]` tem **7 itens** e não 6: o board de Kanban (removido a pedido na rodada 1)
> e a pasta `Ideias/` (qualificada e descartada na rodada 2) estão entre eles, cada um com `ajuste_n`
> apontando para a linha que o originou. Publicar 6 aqui e mandar excluir um sétimo lá seria número
> publicado que não confere com o artefato publicado — o defeito que este kit condena em terceiros.
>
> **Números conferíveis à mão** contra o bloco abaixo: 22 pastas declaradas · 11 de primeiro nível ·
> 15 tipos · 4 plugins · 9 operações · 7 excluídos · **41 componentes avaliáveis** (50 componentes
> menos 7 de origem `obrigatorio`: 19 pastas + 14 tipos + 4 plugins + 6 operações) · densidade de
> `default` = 0.

**Trecho do YAML — a forma do bloco `origem` em cada uma das quatro variantes:**

```yaml
schema: "memex-kit/contrato"
schema_versao: "3.0"
run_id: "2026-07-26-a1"
revisao: 2
gerado_de: "01-entrevista.yaml"
gerado_de_sha256: "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
regras_versao: "kit-regras-v2.0"
modo: completo

zonas:
  schema:   {path: "00-Sistema/"}
  imutavel:
    path: "06-Fontes-Raw/"
    path_canonico: true
    rotulo: "Fontes originais"
    enforcement: hook_git
  inbox:    {path: "11-Inbox-Demandas/"}
  diario:   {path: "07-Diario/"}

pastas:
  # (1) obrigatório — não aparece na tabela "por que está aí"
  - path: "00-Sistema/"
    zona: schema
    container: false
    origem: {tipo: obrigatorio, regra: "R-OBR-01"}

  # (2) humano — citação verificável contra a transcrição
  - path: "03-Operacoes/Gargalos/"
    zona: wiki
    container: false
    confianca: alta
    origem:
      tipo: humano
      regra: "R-PASTA-03"
      pergunta_id: "A4b"
      transcricao_n: 14
      citacao: "lista de onde trava"

  # (3) derivado — nasce de outro componente que já entrou
  - path: "07-Diario/Resumos/"
    zona: diario
    container: false
    origem: {tipo: derivado, regra: "R-CAD-02", deriva_de: "cadencia.resumo_periodico"}

  # (4) container — isento de C-P04, existe só para agrupar
  - path: "06-Fontes-Raw/"
    zona: imutavel
    container: true
    origem: {tipo: obrigatorio, regra: "R-OBR-04"}

tipos:
  - id: gargalo
    template: "00-Sistema/Templates/Gargalo.md"
    pasta: "03-Operacoes/Gargalos/"
    status_valores: [identificado, quantificado, resolvido]
    frontmatter_obrigatorio:
      - {campo: processo_pai, tipo: wikilink}
      - {campo: impacto, tipo: texto}
      - {campo: quantificado, tipo: booleano}
    origem: {tipo: derivado, regra: "R-TIPO-06", deriva_de: "pastas[03-Operacoes/Gargalos/]"}

plugins:
  - id: "obsidian-git"
    origem:
      tipo: humano
      regra: "R-PLUG-04"
      pergunta_id: "P0.7"
      transcricao_n: 7
      citacao: "quero sim que fique num repositório com histórico"
    config:
      auto_commit_min: 15
      push_automatico: false
      mensagem_padrao: "vault: auto-commit {{date}}"

operacoes:
  - comando: "*ingest"
    fluxo: [ler_fonte, conversar, registrar_fonte, tocar_paginas_wiki, atualizar_index, apender_log]
    escreve_em: [wiki, diario, schema]
    proibido_em: [imutavel]
    vetos: ["VETO-3", "VETO-7", "VETO-12"]
    origem: {tipo: obrigatorio, regra: "R-OP-01"}

cadencia:
  daily_notes: true
  weekly_notes: false
  resumo_periodico: semanal
  dia_do_resumo: "domingo"
  gatilho: "véspera do dia de trabalho (segunda-feira)"
  origem:
    tipo: humano
    regra: "R-CAD-01"
    pergunta_id: "P0.5"
    transcricao_n: 5
    citacao: "Meu dia de trabalho pra eles é segunda, o dia todo"

git:
  ativo: true
  provedor: github
  repositorio: privado
  remoto_url: null
  hook_imutabilidade_raw: true
  hook_alvo: "06-Fontes-Raw/"
  auto_commit_min: 15
  push: manual
  gitignore: [".obsidian/workspace.json", ".trash/"]
  origem:
    tipo: humano
    regra: "R-GIT-01"
    pergunta_id: "P0.7"
    transcricao_n: 7
    citacao: "quero sim que fique num repositório com histórico"

seed:
  agents_md: true
  index_md: true
  log_md: true
  types_yaml: true
  paginas:
    - path: "01-Empresas/Instituto Farol.md"
      tipo: empresa
      conteudo_origem: citacao
      citacao: "Instituto Farol, Farol Clínica e Farol Digital são as empresas"
      transcricao_n: 6
    - path: "02-Pessoas/Bianca.md"
      tipo: pessoa
      conteudo_origem: citacao
      citacao: "A Bianca manda demanda que é praticamente ordem"
      transcricao_n: 11
    - path: "12-Reunioes/2026-07-27 Call de status.md"
      tipo: reuniao
      conteudo_origem: vazio
      citacao: null
      transcricao_n: null

excluidos:
  - item: "plugin quickadd"
    motivo_classe: fora_do_teto
    motivo_humano: "teto de 4 recursos para quem está começando no Obsidian"
    apresentar_na_confirmacao: true
  - item: "plugin kanban"
    motivo_classe: removido_a_pedido
    motivo_humano: "você pediu pra tirar: 'tira o kanban, não vou usar board'"
    ajuste_n: 1
    apresentar_na_confirmacao: true
  - item: "pasta Ideias/"
    motivo_classe: pedido_sem_rotina
    motivo_humano: "você levantou e depois disse que nunca fez isso — fica pronto pra ligar quando virar rotina"
    ajuste_n: 2
    apresentar_na_confirmacao: true
  - item: "08-Canvas/"
    motivo_classe: nao_citado
    motivo_humano: "você não mencionou desenhar mapa ou diagrama"
    apresentar_na_confirmacao: true
  - item: "09-Panoramas/"
    motivo_classe: nao_citado
    motivo_humano: "melhor criar depois que houver massa de páginas para os painéis mostrarem algo"
    apresentar_na_confirmacao: true
  - item: "03-Operacoes/Fluxos/, /Integracoes/, /Agentes-IA/"
    motivo_classe: nao_citado
    motivo_humano: "você citou processo, gargalo e automação; essas três não apareceram"
    apresentar_na_confirmacao: true
  - item: "06-Fontes-Raw/Artigos/"
    motivo_classe: nao_citado
    motivo_humano: "artigo aparece de vez em quando; vai para Diversos até virar rotina"
    apresentar_na_confirmacao: true

pendencias:
  - id: PEND-01
    descricao: "Confirmar se o resumo semanal deve rodar domingo à noite ou segunda de manhã antes da call"
    bloqueante: false
    dono: "Rafael"
    resolver_ate: "2026-08-09"
    afeta: ["cadencia.dia_do_resumo"]
```

**Contagens finais (`revisao: 2`):** 11 pastas de 1º nível · 15 tipos · 4 plugins · 9 operações ·
3 seeds · **7 excluídos** · 1 pendência não bloqueante · 41 componentes avaliáveis.

> **▸ Raciocínio — por que exatamente 4 plugins.** O arquétipo A tolera 8, mas
> `nivel_tecnico: iniciante` corta para 4 e **prevalece** (C-P06). A ordem de corte da §7.5 mantém
> os quatro primeiros: templater → bases → calendar → obsidian-git. `quickadd` e `kanban` caem — e
> caem para `excluidos[]`, não para o esquecimento.
>
> **Repare nas duas classes diferentes.** `quickadd` saiu por `fora_do_teto` — regra do kit.
> `kanban` saiu por **`removido_a_pedido`**, porque Rafael pediu ("tira o kanban, não vou usar
> board") na rodada 1 do loop. Os dois cairiam pelo teto de qualquer forma, mas **o motivo
> específico prevalece sobre o genérico**: o que Rafael lê na confirmação é a fala dele, não uma
> regra de teto que ele não invocou.
>
> **Por que 15 tipos e nenhum teto.** Não existe teto de templates. O número de tipos é governado
> pela estrutura: 13 pastas não-container de wiki/inbox/diário, cada uma com seu tipo, mais `fonte`
> (zona imutável) e `daily` (diário). A invariante tipo↔pasta substitui o número mágico.

### 5.3 `transcricao.jsonl` e `ajustes.jsonl`

16 linhas de descoberta + 1 de ajuste (§7). Formato completo e mais exemplos em
[`schemas/transcricao.jsonl.md`](schemas/transcricao.jsonl.md).

---

## 6. Validação

```
node _kit/bin/validate-perfil.mjs --run _kit/runs/2026-07-26-a1
```

> **▸ O que segue é a FORMA do relatório, não um relatório.** Todo campo que só o binário pode
> produzir aparece como `<gerado-pelo-validador>` — inclusive `veredito` e `resumo`. Um JSON
> completo publicado aqui seria um **template de fabricação da própria validação**: bastaria copiar,
> e um agente sem validador escreveria o próprio passe.
>
> Os `derivados` ficam com números reais **de propósito**: eles são conferíveis à mão contra o
> contrato do §5.2, que é exatamente o que se espera que o leitor faça.

```json
{
  "schema": "memex-kit/validacao",
  "run_id": "2026-07-26-a1",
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
    "perguntas_descoberta": 12,
    "perguntas_ajuste": 1,
    "duracao_min": 38,
    "pastas_primeiro_nivel": 11,
    "alvo_arquetipo": 8,
    "teto_arquetipo": 12,
    "tipos": 15,
    "plugins": 4,
    "componentes_avaliaveis": 41,
    "componentes_default": 0,
    "densidade_default": 0.0,
    "trindade_completa": true,
    "cobertura": true
  },
  "resultados": [
    {"id":"C-P19","status":"ok","detalhe":"7/7 camada 0; 2/2 transversais gatilhadas; 5 de ramo (mínimo A = 4); campos obrigatórios completos"},
    {"id":"C-P01","status":"ok","detalhe":"fonte/decisao/cadencia com confiança alta e nenhuma de origem default"},
    {"id":"C-P02","status":"aviso","detalhe":"11 pastas de 1º nível: dentro do teto (12), acima do alvo (8). Sugerir corte na confirmação"},
    {"id":"C-P03","status":"ok","detalhe":"15 tipos, 15 pastas correspondentes"},
    {"id":"C-P04","status":"ok","detalhe":"14 pastas não-container em wiki/inbox/diario, todas com tipo; 2 containers isentos"},
    {"id":"C-P05","status":"ok","detalhe":"4 plugins, 4 gatilhos"},
    {"id":"C-P06","status":"ok","detalhe":"nivel_tecnico=iniciante, 4 plugins (limite 4)"},
    {"id":"C-P07","status":"ok","detalhe":"dado_sensivel=false; repositorio=privado; VETO-16 não aplicável"},
    {"id":"C-P08","status":"ok","detalhe":"camada de diario presente e obrigatoria; cadencia.tipo=semanal define so o ritmo"},
    {"id":"C-P09","status":"ok","detalhe":"22 origens humano com citação substring verificada; 23 derivado com deriva_de resolvido"},
    {"id":"C-P10","status":"ok","detalhe":"hash do contrato e da apresentação conferem na rodada 2"},
    {"id":"C-P11","status":"ok","detalhe":"4 YAML fazem parse; schema_versao 3.0"},
    {"id":"C-P12","status":"ok","detalhe":"path absoluto Windows, destino vazio, confirmado na P0.7"},
    {"id":"C-P13","status":"ok","detalhe":"22 pastas com zona; imutavel=06-Fontes-Raw/ canônico"},
    {"id":"C-P14","status":"ok","detalhe":"15 tipos com template, status_valores e frontmatter_obrigatorio; nenhuma macro no manifesto"},
    {"id":"C-P15","status":"ok","detalhe":"4 configs tipadas"},
    {"id":"C-P16","status":"ok","detalhe":"9 operações com fluxo/zonas/vetos; nenhuma escreve em imutavel"},
    {"id":"C-P17","status":"ok","detalhe":"3 seeds: 2 citacao verificadas, 1 vazio"},
    {"id":"C-P18","status":"ok","detalhe":"CS1 ligado a D1, com medida, alvo e horizonte"},
    {"id":"C-P20","status":"ok","detalhe":"densidade_default 0.0 (limite 0.30)"},
    {"id":"C-P21","status":"ok","detalhe":"16/18 descoberta; 1/6 ajuste; máx 1 por rodada"},
    {"id":"C-P22","status":"ok","detalhe":"PEND-01 com bloqueante=false, dono e resolver_ate"},
    {"id":"C-P23","status":"ok","detalhe":"7 excluídos, todos com motivo_classe, motivo_humano e apresentar_na_confirmacao=true; 2 com ajuste_n resolvido"},
    {"id":"C-P24","status":"ok","detalhe":"git.ativo=true; enforcement=hook_git"}
  ],
  "resumo": {"bloqueios": "<gerado-pelo-validador>",
             "forca_minimo": "<gerado-pelo-validador>",
             "avisos": "<gerado-pelo-validador>"},
  "veredito": "<gerado-pelo-validador>",
  "modo_resultante": "<gerado-pelo-validador>"
}
```

**Resultado da execução real contra as fixtures deste exemplo:** exit `0` — 23 checks OK e 1 aviso
(C-P02). Os `status` por check acima são reproduzíveis à mão a partir do §5.2; o veredito agregado
só existe assinado, saindo do binário.

> **▸ Raciocínio — o aviso é de propósito.** C-P02 acusa 11 pastas contra um alvo de 8. Isso não é
> defeito do exemplo: é o comportamento correto do sistema, e ele demonstra a diferença entre teto e
> alvo — **o teto bloqueia, o alvo aconselha**. O aviso também dá ao agente a munição exata para
> oferecer a terceira via na confirmação ("quer que eu enxugue mais?").
>
> Um gabarito perfeito em todos os eixos ensinaria que estrutura cheia é o normal — que é
> exatamente o que este kit combate.

---

## 7. F2 — a confirmação, rodada a rodada

`estado: AGUARDANDO_APROVACAO`. A apresentação é **gerada** por
`render(02-contrato.yaml) → apresentacao-rev1.md`, nunca escrita à mão.

### Rodada 1 — o texto apresentado a Rafael

> "Fechei a leitura. Antes de criar qualquer coisa, olha o que eu entendi e o que eu proponho — se
> estiver errado agora, é barato consertar.
>
> **O que eu entendi de você**
> - Você trabalha como consultor PJ, um dia por semana, para um cliente único.
> - O que chega até você toda semana: call gravada com a head, mais documentos e planilhas no Drive.
> - A pergunta que o vault precisa responder: "O que a gente combinou sobre isso?".
> - Seu ritmo: segunda-feira o dia todo, com call de status pela manhã.
>
> *(Se algum desses quatro estiver errado, me corrige agora — eles são a base de todo o resto.)*
>
> **Como a gente vai saber que deu certo**
> - Em 14 dias após a montagem: perguntar ao vault "o que combinamos sobre o funil" devolve resposta
>   com link para a fonte — em menos de 2 minutos.
>
> **A estrutura que eu proponho**
>
> ```
> 00-Sistema/                    as regras e os modelos de nota
> 01-Empresas/                   uma página por unidade do cliente
> 02-Pessoas/                    quem decide e quem executa
> 03-Operacoes/                  a frente de automação interna
> 04-Marketing-e-Lancamentos/    a frente de lançamentos
> 05-Conhecimento/               o que você relê e acumula
> 06-Fontes-Raw/                 a pasta do original, que ninguém edita
> 07-Diario/                     o dia a dia e o resumo da semana
> 10-Contrato-e-Metas/           o combinado e a parte variável
> 11-Inbox-Demandas/             o que chega de fora e precisa ser triado
> 12-Reunioes/                   pauta antes, decisões depois
> ```
>
> **Por que cada peça está aí**
>
> | Peça | Está aí porque você disse |
> |---|---|
> | `01-Empresas/` | "Instituto Farol, Farol Clínica e Farol Digital são as empresas" |
> | `03-Operacoes/Gargalos/` | "lista de onde trava" |
> | `04-.../Funis/` | "o desenho do funil" |
> | `07-Diario/` | "Meu dia de trabalho pra eles é segunda, o dia todo" |
> | `10-Contrato-e-Metas/` | "um percentual do que faturar dos produtos digitais" |
> | `11-Inbox-Demandas/` | "A Bianca manda demanda que é praticamente ordem" |
> | `12-Reunioes/` | "Eu preparo pauta antes e depois preciso do que ficou decidido" |
>
> **O que vai ser automático**
> - `*ingest`: você joga o arquivo na pasta do original e eu leio, distribuo pelo vault e registro.
> - `*query`: você pergunta em português e eu respondo citando de onde tirei.
> - `*salva`: você me manda uma decisão solta e eu guardo no lugar certo.
> - `*triar`: quando entra demanda nova, eu classifico o peso e proponho o que fazer.
> - `*resumo-semana`: domingo eu monto o resumo da semana pra sua call de segunda.
>
> **O que eu deixei DE FORA de propósito**
> - Board de Kanban — teto de 4 recursos; o inbox começa como lista simples.
> - Atalhos rápidos de criação — mesmo teto; dá pra ligar depois em um comando.
> - Pasta de Canvas — você não mencionou desenhar mapa ou diagrama.
> - Painéis agregados — melhor criar depois que houver massa de páginas para eles mostrarem algo.
> - Subpastas de Fluxos, Integrações e Agentes — você citou processo, gargalo e automação; essas
>   três não apareceram.
> - Pasta de Artigos — artigo aparece de vez em quando; vai para Diversos até virar rotina.
>
> **Números:** 11 pastas, 15 tipos de página, 4 recursos do Obsidian. Dá pra criar em 1 minuto.
> *Uma observação: são 11 pastas e eu costumo recomendar até 8. Não é erro, mas se quiser eu corto
> as menos usadas.*
>
> **Você aprova assim, quer ajustar alguma coisa, ou quer que eu enxugue mais?"**

**Rafael:** "tira o kanban, não vou usar board"

> **▸ Raciocínio.** Rafael pediu para tirar algo que **já estava em `excluidos[]`** — ele leu a lista
> de fora e confirmou o corte. Isso é o melhor sinal possível: significa que a lista de exclusão
> está sendo lida, que é exatamente por que ela é obrigatória.
>
> **Transição: TR-12 → `EM_PROJETO`.** Pedido de ajuste **nunca** aprova nem constrói. O contrato é
> re-derivado, **revalidado e re-renderizado** antes de virar apresentação nova. Um agente que lesse
> "tira o kanban" como aprovação pularia o validador inteiro.
>
> **Reclassificação:** na `revisao: 1` o kanban estava em `excluidos[]` com `fora_do_teto` (regra do
> kit). Na `revisao: 2` ele passa a `removido_a_pedido`, com `ajuste_n: 1` e a fala literal de
> Rafael no `motivo_humano`. **O motivo específico prevalece sobre o genérico.**
>
> Registro: `ajustes.jsonl` linha 1, `acao: remover`, `alvo: plugins[obsidian-kanban]`,
> `revisao_antes: 1`, `revisao_depois: 2`. Em `03-aprovacao.yaml`, rodada 1 fecha com
> `classificacao: aprovado_com_ajuste`, `escopo_nao_aprovado: ["plugins[obsidian-kanban]"]`.
>
> **Efeito cascata:** nenhum. O kanban não tinha tipo nem operação pendurada nele. Se tivesse — por
> exemplo, se `*triar` dependesse do board — o agente teria que remover a operação junto e dizer
> isso na reapresentação.
>
> Nenhuma pergunta de ajuste foi consumida: `perguntas_de_ajuste_usadas: 0`.

### Rodada 2 — reapresentação por diff, e uma pergunta de ajuste

> **▸ Raciocínio.** Reapresentar a árvore inteira depois de um corte é ruído. A regra da §10.4 manda
> mostrar **só o diff**.

> "Ajustado. A única mudança: o board de Kanban saiu — o inbox de demandas fica como lista simples,
> e você tria com `*triar` mesmo. O resto está igual ao que você viu. Aprova assim?"

**Rafael:** "e se eu quisesse guardar minhas ideias de post?"

> **▸ Raciocínio — pedido de adição.** A regra dá direito a **uma** pergunta de qualificação, que
> conta contra o orçamento de ajuste. Não é para dificultar: é para não criar pasta de intenção.

**Agente (n=17, `fase: ajuste`, `id: AJ1`, `rodada: 2`):** "Fechado. Só me diz em que momento da
semana você usaria uma pasta de Ideias, pra eu configurar do jeito certo."

**Rafael:** "na real eu nunca fiz isso, deixa pra lá"

> **▸ Raciocínio.** Sem rotina de uso ⇒ **não entra**. Vai para `excluidos[]` com
> `motivo_classe: pedido_sem_rotina`, e o agente devolve a frase prevista:
>
> > "Vou deixar anotado e a gente liga quando aparecer a primeira necessidade real — assim você não
> > começa com pasta vazia."
>
> `revisao` **não** muda (nada entrou nem saiu do contrato), então `revisao_antes: 2`,
> `revisao_depois: 2`. Orçamento de ajuste: 1/6, 1 na rodada 2 (teto 2).
>
> Repare no que **não** aconteceu: o agente não criou `Ideias/` "porque não custa nada". Custa. É
> a pasta que dá a Rafael a sensação de estar atrasado toda vez que ele a abre vazia.

**Agente:** "Então fica como está. Aprova?"

**Rafael:** "isso, pode criar"

---

## 8. O gate — duplo hash

`03-aprovacao.yaml` final:

```yaml
schema: "memex-kit/aprovacao"
schema_versao: "3.0"
run_id: "2026-07-26-a1"

historico:
  - rodada: 1
    revisao_apresentada: 1
    apresentacao:
      arquivo: "apresentacao-rev1.md"
      sha256: "sha256:1c9a7f0b5e2d4a6c8b3f1e0d9c7a5b3f1e0d9c7a5b3f1e0d9c7a5b3f1e0d9c7a"
      apresentado_em: "2026-07-26T14:34:55-03:00"
    resposta_humana:
      literal: "tira o kanban, não vou usar board"
      em: "2026-07-26T14:35:40-03:00"
      classificacao: aprovado_com_ajuste
    escopo_aprovado: []
    escopo_nao_aprovado: ["plugins[obsidian-kanban]"]
    aprovado_por: null

  - rodada: 2
    revisao_apresentada: 2
    apresentacao:
      arquivo: "apresentacao-rev2.md"
      sha256: "sha256:4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c"
      apresentado_em: "2026-07-26T14:39:10-03:00"
    objeto_aprovado:
      arquivo: "02-contrato.yaml"
      sha256: "sha256:9a8b7c6d5e4f30211a2b3c4d5e6f70819a8b7c6d5e4f30211a2b3c4d5e6f7081"
    vinculo:
      render_confere: true
      verificado_em: "2026-07-26T14:41:01-03:00"
    resposta_humana:
      literal: "isso, pode criar"
      em: "2026-07-26T14:40:58-03:00"
      classificacao: aprovado
    escopo_aprovado: [estrutura_pastas, tipos, plugins, operacoes, cadencia, git, seed, sensibilidade]
    escopo_nao_aprovado: []
    aprovado_por: "Rafael"

aprovacao_vigente: 2
```

> **▸ Raciocínio — não existe `aprovado_pelo_humano`.** O campo foi **removido** do kit, não
> rebaixado a flag. Um booleano de aprovação convive mal com um gate por hash: basta um consumidor
> futuro ler a flag em vez do hash para o defeito original voltar inteiro. **O controle é o hash.**
> Quem quer saber se Rafael aprovou lê `historico[2].resposta_humana.classificacao` e confere os
> dois `sha256`.

**Os 6 passos do gate — rodados DUAS vezes.** Esta é a mesma lista, executada no **gate de
aprovação** (agora, fim da F2) e de novo no **gate de construção** (início da F3, antes do primeiro
`mkdir`):

| # | Passo | Resultado no gate de aprovação |
|---|---|---|
| 0 | Re-executar `validate-perfil`; conferir exit code, veredito, `arquivos_validados[].sha256` contra o disco e a `assinatura` | ✅ exit 0, hashes conferem |
| 1 | `sha256(02-contrato.yaml)` == `objeto_aprovado.sha256` | ✅ `9a8b7c…` |
| 2 | `sha256(render(02-contrato.yaml))` == `apresentacao.sha256` | ✅ `4d5e6f…` |
| 3 | `classificacao ∈ {aprovado, aprovado_com_ajuste, aprovado_por_omissao}` | ✅ `aprovado` |
| 4 | `aprovado_por_omissao` com `modo != minimo`? | ✅ não se aplica (`modo: completo`) |
| 5 | Todas verdes → transição | ✅ **TR-13**, `estado = APROVADO` |

> **▸ Raciocínio — por que o PASSO 0 é o primeiro e não uma nota de rodapé.** Um agente literal que
> conferisse só os dois hashes acharia tudo verde e construiria **sem nunca ter validado**. Pior:
> sem a conferência de `arquivos_validados[].sha256` e da `assinatura`, o relatório de validação
> seria só um JSON digitável — um agente sem validador escreveria o próprio passe. Forjar agora
> exige forjar hashes de arquivos que a própria F3 relê.
>
> **▸ E se o gate de construção falhar?** Não há correção. `APROVADO → ABORTADO` (**TR-23**), run
> novo herdando `01-entrevista.yaml` — nunca o contrato nem a aprovação. O consentimento de Rafael
> estava amarrado a um hash; se o objeto mudou, aquela aprovação não se refere mais a nada que
> exista.

> **▸ Raciocínio — por que isso não é cerimônia.** Suponha que, entre a apresentação e o `mkdir`, o
> agente tivesse "aproveitado para incluir" a pasta `Ideias/` — afinal Rafael tinha perguntado por
> ela. O hash do contrato mudaria, o PASSO 1 falharia, e VETO-13 bloquearia a construção com a
> frase exata: *"O que vou construir não é o que foi aprovado."*
>
> Sem os hashes, esse cenário é indetectável e a única defesa seria a disciplina do agente. Este kit
> não constrói garantia em cima de disciplina.

**`estado: APROVADO`. A F3 assume o run** — e roda os mesmos 6 passos de novo antes do primeiro
`mkdir`. Concluído o scaffold sem erro, **TR-22**: `estado = CONSUMIDO` e a pasta do run vira
somente-leitura. Run consumido não é reconstruível; qualquer mudança futura é run novo do tipo
`evolucao`.

---

## 9. Depois do scaffold

Fala de encerramento — **um** primeiro passo, nunca uma lista:

> "Pronto. Estrutura criada. Seu primeiro passo é um só: joga a transcrição da call de segunda em
> `06-Fontes-Raw/Transcricoes/` e me diz `*ingest`. Eu leio, distribuo no vault e te mostro o que
> aprendi. Não precisa organizar nada antes — é justamente o meu trabalho."

Primeira entrada do `log.md`, copiada de `ajustes.jsonl`:

```
## [2026-07-26] setup | decisões da montagem
- rev 1 → 2: removido o board de Kanban — "tira o kanban, não vou usar board"
- rev 2: pasta de Ideias avaliada e não incluída — "na real eu nunca fiz isso, deixa pra lá"
- aprovado por Rafael em 2026-07-26T14:40:58-03:00 (rodada 2, contrato sha256:9a8b7c…)
```

Pendência agendada: **PEND-01** em 2026-08-09 (domingo à noite × segunda de manhã para o resumo).

---

## 10. O que este exemplo ensina — em sete linhas

1. **A pasta nasce da frase, não do catálogo.** Seis subpastas, seis citações literais. As três que
   ninguém citou não nasceram.
2. **Corte é entregue, não escondido.** Os `excluidos[]` foram lidos em voz alta — e Rafael
   respondeu a um deles, o que só é possível porque ele os viu. O que ele pediu para tirar saiu como
   `removido_a_pedido`, com a fala dele, não como "fora do teto".
3. **Feature sem rotina não vira pasta.** Uma pergunta, uma resposta honesta, zero pasta vazia.
4. **O teto do iniciante vence o teto do arquétipo.** 4 plugins, não 8.
5. **Aviso não é erro.** 11 pastas dentro do teto de 12 e acima do alvo de 8 gera conselho, não
   bloqueio.
6. **Trindade completa não autoriza parar cedo.** A cobertura de perguntas é uma condição
   independente, e ela pune o entrevistador, não o entrevistado.
7. **O gate é aritmética, não confiança.** Seis passos, três hashes comparados, rodados duas vezes —
   e "o humano aprovou" deixa de ser afirmação para virar fato demonstrável. Não existe booleano de
   aprovação em lugar nenhum, e nenhum modo de autonomia substitui a fala do humano.
