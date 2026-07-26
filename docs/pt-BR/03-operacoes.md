---
title: Operações — procedimentos executáveis do vault
tipo: doc-operacional
publico-alvo: agente de IA que opera um vault Memex no dia a dia
---

# 03 — Operações

> **O que é este arquivo.** O manual de execução. Cada operação canônica está escrita como procedimento: **entrada → passos numerados → saída → o que registrar no log**.
> **Quando ler.** Toda vez que for executar uma operação. Não improvise os passos — eles existem porque cada um cobre um modo de falha conhecido.
> **Convenção.** Operações são invocadas com prefixo `*` (ex.: `*ingest`). A **captura passiva** (§10) roda sem comando algum e é a operação mais frequente do sistema.

---

## 0. Tabela-resumo

| Comando | O que faz | Cadência típica |
|---|---|---|
| `*ingest <fonte>` | Processa uma fonte raw e a integra na wiki | Por fonte recebida |
| `*query <pergunta>` | Responde a partir da wiki, com citações, e arquiva a resposta | Sob demanda |
| `*lint` | Health-check do grafo | **Agendado**, semanal ou mensal |
| `*new <tipo> <nome>` | Cria página a partir de template | Sob demanda |
| `*salva [<tipo>:] <conteúdo>` | Captura cirúrgica direta em página | Sob demanda |
| `*processa-inbox [YYYY-MM-DD]` | Drena o inbox rápido do daily | Diário ou semanal |
| `*triar <demanda>` | Tria pedido externo: aceitar / negociar / rejeitar / enfileirar | Por demanda recebida |
| `*panorama` | Revisa e atualiza os painéis declarativos | Após introduzir tipo ou camada nova |
| `*resumo-semana` | Gera o resumo semanal a partir do log | Semanal |
| `*synthesize` | Varre a wiki procurando tema recorrente sem página | Mensal |
| `*audit` | Audita a arquitetura contra o escopo contratado | Trimestral ou sob demanda |
| *(sem comando)* | **Captura passiva** no daily | Contínua |

**Regra universal:** toda operação que altera o vault termina com uma entrada em `log.md`. Sem exceção. O formato está em `04-convencoes.md`.

---

## 1. `*ingest` — fonte raw vira conhecimento integrado

**Entrada.** Um arquivo depositado em `06-Fontes-Raw/{categoria}/`, mais o pedido de ingestão. (Ou detecção autônoma de arquivo novo não ingerido.)

**Pré-condições (verificar antes de começar):**
- O arquivo está **dentro** de `06-Fontes-Raw/`. Se estiver fora, mover para lá **antes** — é a única movimentação permitida, e só antes do primeiro commit.
- Se for PDF, áudio ou vídeo: transcrever/extrair **primeiro** e depositar a transcrição como `.md` ao lado do original, também em `06-Fontes-Raw/`. O arquivo bruto original permanece.

**Passos:**

1. **Ler a fonte por completo.** Não amostrar. Não resumir sem ter lido o texto integral.
2. **Apresentar os pontos-chave ao humano no chat e aguardar confirmação.** Este passo é obrigatório e não pode ser pulado em fontes com dado contratual, financeiro ou de decisão. Valida a interpretação **antes** de ela contaminar N páginas.
3. **Criar a página da fonte** em `06-Fontes-Raw/{categoria}/`, a partir do template `Fonte.md`:
   - frontmatter: `categoria`, `formato`, `autor`, `url`, `data-publicacao`, `data-ingest`, `status: ingerida`
   - corpo: resumo em 1 frase (callout `> [!quote]`) · pontos-chave numerados · citações marcantes · lista de páginas-wiki tocadas · contradições detectadas · perguntas em aberto
   > ⚠️ **A página da fonte nasce completa.** Depois do primeiro commit o veto físico impede alterá-la.
4. **Tocar nas páginas-wiki relevantes — normalmente 5 a 15.** Percorrer, nesta ordem:
   - entidades-âncora mencionadas → `01-…`
   - pessoas mencionadas → `02-Pessoas/` (criar página se a pessoa é nova)
   - artefatos das frentes de trabalho afetados → `03-…`, `04-…`
   - conceitos teóricos → `05-Conhecimento/`
   - se houver reunião correspondente → atualizar a página em `12-Reunioes/` e preencher o campo `transcricao_link:`
5. **Reescrever, não empilhar.** Se a fonte nova contradiz ou supera o que está escrito, **reescreva o trecho da página**. Empilhar um parágrafo de errata no fim é falha de execução.
6. **Reconciliar contradições** pela regra de desempate: recência → autoridade → registrar as duas versões com callout `> [!warning] Divergência` linkando ambas as fontes.
7. **Inserir wikilinks bidirecionais.** Toda entidade citada que tem página vira `[[Link]]`; e a página da entidade ganha menção da fonte nova.
8. **Atualizar `index.md`** se nasceram páginas — com linha descritiva rica, não só o nome.
9. **Apender em `log.md`.**

**Saída:** 1 página de fonte + 5 a 15 páginas-wiki atualizadas + `index.md` + `log.md`.

**Log:** `## [YYYY-MM-DD] ingest | {título da fonte} — {o que mudou na wiki}` + parágrafo listando as páginas tocadas.

**Critério de aceite:**
> Um ingest que tocou **apenas** a página da fonte falhou — a fonte foi arquivada, não integrada. Se tocou menos de 5 páginas, justifique explicitamente no corpo da entrada de log.

**Modos de falha a evitar:**
| Falha | Sintoma |
|---|---|
| Ingest silencioso | Escreveu 12 páginas sem mostrar nada ao humano antes |
| Ingest raso | Só criou a página da fonte |
| Ingest empilhador | Adicionou parágrafo no fim em vez de reescrever o trecho errado |
| Ingest órfão | Criou páginas sem wikilink de entrada — invisíveis no grafo |

---

## 2. `*query` — perguntar à wiki e arquivar a resposta

**Entrada.** Uma pergunta sobre o domínio.

**Passos:**

1. **Ler `index.md` primeiro.** Sempre. Serve para mapear quais páginas atacar. **Nunca partir da memória do modelo.**
2. **Ler integralmente as páginas identificadas.** Não parcialmente, não por busca de trecho — a síntese depende do contexto completo.
3. **Se o índice não cobre a pergunta:** buscar por conteúdo no vault, e registrar a lacuna do índice como achado para o próximo `*lint`.
4. **Sintetizar com citações.** Toda afirmação carrega o `[[wikilink]]` da página ou fonte que a sustenta. Afirmação sem lastro no vault deve ser marcada explicitamente como *"não consta no vault"*.
5. **Escolher o formato de saída** conforme a natureza da resposta: texto corrido, tabela comparativa, diagrama, ou um painel novo se a resposta for estrutural.
6. **Arquivar respostas com valor duradouro como página nova.** Comparações, análises, descobertas e decisões fundamentadas **não morrem no chat**. Perguntas triviais ("qual o status de X?") não geram página.
7. **Atualizar `index.md`** se arquivou.
8. **Apender em `log.md`.**

**Saída:** resposta no chat + (condicional) página nova arquivada.

**Log:** `## [YYYY-MM-DD] query | {pergunta resumida} — {conclusão em meia linha}`

**Critério de aceite:** nenhuma afirmação da resposta sem citação ou sem marcação explícita de que não consta.

---

## 3. `*lint` — health-check do grafo

**Entrada.** Comando, ou disparo agendado.

> **Agende esta operação.** Manutenção sob demanda é manutenção que nunca acontece. Vaults apodrecem em silêncio. Cadência mínima: mensal; recomendada: semanal.

**Passos:** varrer o vault checando, nesta ordem:

| # | Verificação | O que procurar | Ação |
|---|---|---|---|
| 1 | **Contradições** | Duas páginas afirmando coisas incompatíveis | Reconciliar por recência/autoridade; se não resolver, callout `> [!warning] Divergência` + link cruzado **nas duas** |
| 2 | **Claims obsoletos** | Afirmação superada por fonte mais recente | Reescrever a afirmação; anotar a data da superação |
| 3 | **Páginas órfãs** | Sem nenhum backlink | Sugerir conexões, ou propor arquivar |
| 4 | **Conceito sem página** | Termo recorrente que nunca virou nota | Criar stub em `05-Conhecimento/` e listar no relatório |
| 5 | **Cross-references faltando** | Entidade citada em texto plano tendo página | Inserir o wikilink |
| 6 | **Frontmatter inconsistente** | `type:` que não bate com o template; campo obrigatório ausente; `status:` fora do vocabulário | Normalizar |
| 7 | **Lacunas de dados** | Afirmação sem lastro que mereceria pesquisa | Listar como pendência (não inventar o dado) |
| 8 | **Páginas invisíveis nos painéis** | Página sem frontmatter algum | Adicionar frontmatter mínimo |
| 9 | **Emendas ao schema** | Padrão recorrente que não está escrito no `AGENTS.md` | **Propor a emenda** ao humano |

**Saída:** relatório com os achados **e os próximos passos propostos**, agrupados por severidade. Correções mecânicas (5, 6, 8) podem ser aplicadas direto; as demais são propostas.

**Log:** `## [YYYY-MM-DD] lint | {N} achados — {resumo}` + corpo com a lista.

---

## 4. `*new <tipo> <nome>` — criar página a partir de template

**Entrada.** Um tipo (deve existir em `00-Sistema/Templates/`) e um nome.

**Passos:**

1. Resolver `<tipo>` → `00-Sistema/Templates/{Tipo}.md`. Se não existir, **parar** e perguntar se deve criar o template (decisão de schema, não de conteúdo).
2. Determinar a pasta de destino pelo **mapa tipo→pasta** do `AGENTS.md`.
3. Verificar se já existe página com esse nome ou sinônimo próximo. Se existir → **atualizar a existente**, não duplicar.
4. Criar o arquivo com a nomenclatura correta (ver `04-convencoes.md`), resolvendo os placeholders do template:
   - placeholder de data → data de hoje no formato `YYYY-MM-DD`
   - placeholder de título → o nome do arquivo
   > ⚠️ Se o agente escreve o arquivo **por fora do Obsidian** (via ferramenta de escrita), os placeholders do plugin de template **não são resolvidos automaticamente** — o agente precisa substituí-los à mão, senão a página nasce com sintaxe crua no frontmatter e fica ilegível para os painéis.
5. Preencher o que já se sabe. Não deixar a página como formulário vazio.
6. Inserir ao menos um wikilink de entrada a partir de uma página existente — página nova sem backlink já nasce órfã.
7. Atualizar `index.md`.
8. Apender em `log.md`.

**Log:** `## [YYYY-MM-DD] nota | nova página {tipo}: {nome}`

---

## 5. `*salva` — captura cirúrgica

**Entrada.** `*salva: <conteúdo>` ou `*salva <tipo>: <conteúdo>`.

Diferença para a captura passiva: aqui o humano **quer a página agora**, não quer que o conteúdo espere no inbox do daily.

**Passos:**

1. **Classificar o tipo.** Se o humano informou, usar. Se não, inferir e declarar a inferência na confirmação final.
2. **Identificar a página-alvo:** existe? → atualizar. Não existe? → criar.
3. **Aplicar o template** do tipo, se for página nova.
4. **Integrar, não apendar.** O conteúdo entra na seção correta da página, não como bloco solto no fim.
5. **Inserir wikilinks** para entidades mencionadas que tenham página.
6. **Atualizar `index.md`** se nasceu página.
7. **Apender em `log.md`.**
8. **Confirmar em 1 frase:** o que foi salvo e onde.

**Log:** `## [YYYY-MM-DD] capture | {título} — salvo em [[Página]]`

---

## 6. `*processa-inbox` — drenar o inbox do daily

**Entrada.** `*processa-inbox` (default: hoje) ou com uma data explícita.

**Passos:**

1. **Ler todas as entradas** da seção `## 📥 Inbox rápido` do daily indicado.
2. **Classificar item a item** em quatro destinos:
   - **vira página nova** (é uma entidade, conceito ou artefato)
   - **atualiza página existente** (é fato novo sobre algo já mapeado)
   - **vira demanda** (é pedido externo → vai para o inbox de demandas, não vira tarefa direto)
   - **fica onde está** (é nota do dia, sem valor estrutural)
3. **Apresentar o plano numerado antes de executar.** Obrigatório quando houver itens com dado financeiro, contratual ou decisão estratégica.
4. **Executar:** criar/atualizar páginas, aplicar templates, inserir wikilinks.
5. **Marcar cada entrada processada** no inbox do daily com `✅` + o wikilink da página criada ou atualizada. Entradas não processadas ficam sem marca — é o que permite reprocessar depois sem duplicar.
6. **Atualizar `index.md`** se nasceram páginas.
7. **Apender em `log.md`.**

**Saída:** N páginas criadas/atualizadas + daily com entradas marcadas.

**Log:** `## [YYYY-MM-DD] processa-inbox | {N} itens processados de {data do daily}`

**Critério de aceite:** nenhum item pode sair do inbox sem destino registrado. Item sem destino = informação que caiu no vazio.

---

## 7. `*triar` — triagem de demanda externa

**Entrada.** Um card em `11-Inbox-Demandas/` com `status: nova`.

**Vetos de entrada (checar ANTES de triar):**

| ID | Condição | Ação |
|---|---|---|
| V-INBOX-01 | Card sem `solicitante:` no frontmatter | **VETO.** Não triar. Pedir quem pediu. |
| V-INBOX-02 | Card sem o pedido textual literal transcrito | **VETO.** Sem fonte literal, a triagem vira interpretação. |

**Passos:**

1. **Ler o pedido textual literal** — a seção que contém a transcrição sem interpretação. Nunca triar a partir do resumo.
2. **Verificar os vetos V-INBOX-01 e 02.** Falhou → parar e pedir o que falta.
3. **Classificar a frente** de trabalho a que pertence (ou marcar como híbrida).
4. **Sugerir o(s) tipo(s) de card derivado** entre os tipos disponíveis no domínio.
5. **Propor a decisão:**
   | Decisão | O que fazer |
   |---|---|
   | **ACEITAR** | Criar o(s) card(s) no destino **e linkar de volta** no campo "card resultante" do card de demanda |
   | **NEGOCIAR ESCOPO** | Registrar o motivo e a contraproposta |
   | **REJEITAR** | Registrar o motivo (fora de escopo / sem retorno / sem clareza). **O card FICA no inbox** — não se apaga |
   | **ENFILEIRAR** | Registrar o prazo de retomada |
6. **Atribuir prioridade:** crítica (bloqueia operação) · alta (impacto direto no resultado) · média · baixa.
7. **Atualizar `status:`** de `nova` para `triada` e mover o card no board.
8. **Apender em `log.md`.**

**Princípios inegociáveis do inbox:**
- **Fluxo unidirecional** — demanda nunca volta para `nova` depois de triada.
- **Append-only** — demanda rejeitada permanece registrada com motivo (audit trail).
- **Single source of truth** — qualquer pedido externo entra aqui **antes** de qualquer outro lugar.

**Vetos de saída (checar depois de triar):**

| ID | Condição | Racional |
|---|---|---|
| V-INBOX-03 | Demanda "aceita" sem card derivado linkado | O fluxo quebra — o pedido cai no vazio |
| V-INBOX-04 | Demanda há mais de 7 dias com status `nova` | Triagem é obrigatória em 1 ciclo semanal |

O V-INBOX-04 deve ser **visível num painel** (coluna calculada que marca "⚠️ triagem atrasada"), mesmo sem automação.

**Log:** `## [YYYY-MM-DD] triagem | {assunto} — {DECISÃO}, prioridade {nível}`

---

## 8. `*panorama` — manter os painéis vivos

**Entrada.** Comando, ou gatilho automático: **toda vez que um `type:` novo ou uma camada nova é introduzida no vault.**

**Passos:**

1. Levantar os valores de `type:` realmente em uso no vault.
2. Comparar com os tipos cobertos pelas fórmulas de ícone dos painéis. Tipo não coberto aparece sem ícone → adicionar.
3. Verificar se toda camada de conteúdo aparece em pelo menos uma visão.
4. **Conferir se algum filtro aponta para pasta renomeada** — filtro apontando para pasta inexistente não dá erro, só devolve vazio.
5. Verificar se há páginas sem frontmatter (invisíveis em qualquer painel) e corrigir.
6. Apender em `log.md`.

**Log:** `## [YYYY-MM-DD] nota | panorama revisado — {o que mudou}`

---

## 9. `*resumo-semana` — agregação semanal a partir do log

**Entrada.** Comando. Executa o script de resumo semanal.

**Algoritmo do script:**

1. Resolver a raiz do vault e localizar `log.md`.
2. **Veto:** `log.md` não existe → mensagem de erro com prefixo `VETO:` e código de saída ≠ 0.
3. Definir a janela: últimos 7 dias. Calcular a semana ISO → `YYYY-W##`.
4. **Parsear `log.md`** com a expressão regular:
   ```
   ##\s+\[(\d{4}-\d{2}-\d{2})\]\s+([\w-]+)\s+\|\s+(.+)
   ```
   → captura (data, tipo, título).
   > ⚠️ **Use `([\w-]+)`, não `(\w+)`.** `\w` não casa hífen: tipos como `resumo-semana` ou `processa-inbox` seriam truncados **silenciosamente** e sumiriam do resumo.
5. Filtrar as entradas dentro da janela, agrupar por tipo, ordenar.
6. Renderizar markdown com frontmatter (`type: resumo-semana`, `semana-iso`, `data-inicio`, `data-fim`, `total-entradas-log`) e seções: Estatísticas · Entradas por tipo (uma subseção por tipo) · Pendências da semana · Próximas prioridades · Log.
7. Se a flag de *dry run* foi passada → imprimir a prévia e sair **sem escrever**.
8. Criar a pasta de resumos se não existir.
9. **Backup antes de sobrescrever:** mover o arquivo anterior para `{arquivo}.backup-{timestamp}`.
10. Escrever em **UTF-8 sem BOM**.
11. **Apender em `log.md`.**

**Log:** `## [YYYY-MM-DD] nota | resumo-semana {YYYY-W##} gerado ({N} entradas)`

### 9.1 Os cinco guardrails obrigatórios de qualquer script do kit

Todo script novo deve declarar e implementar:

| # | Guardrail | Implementação |
|---|---|---|
| 1 | **Idempotência** | Rodar duas vezes não corrompe — backup antes de sobrescrever |
| 2 | **Logging** | Apenda em `log.md` ao final |
| 3 | **Manual escape** | Flag de *dry run* que mostra sem escrever |
| 4 | **Audit trail** | Backup do arquivo anterior com timestamp no nome |
| 5 | **Failure mode** | Código de saída ≠ 0 com mensagem prefixada `VETO:` quando a pré-condição falha |

---

## 10. Captura passiva — os 3 modos

Este é o mecanismo mais distintivo do sistema e o de maior volume. Cobre a informação que chega **por conversa**, fora de qualquer fonte raw.

### Modo A — Passivo (DEFAULT, sem comando)

> Sempre que o humano contar algo **factualmente relevante** — decisão, dado, pessoa, prazo, número, contato, observação operacional — o agente **apenda automaticamente** na seção `## 📥 Inbox rápido` do daily de hoje.

**Procedimento:**

1. O daily de hoje existe? Não → **criar primeiro**, aplicando o template `Daily.md`.
2. Apender na seção `## 📥 Inbox rápido`, no formato:
   ```markdown
   - **{HH:MM}** — {conteúdo literal ou levemente resumido} {[[wikilinks]] quando aplicável}
   ```
3. **Não perguntar. Não classificar. Não criar página.** É memória bruta do dia.
4. **Não logar em `log.md`.** Captura passiva não gera entrada de log — o volume tornaria o log inútil. O log recebe o `*processa-inbox` que a drena depois.

**O que capturar:** fatos, números, decisões, nomes, prazos, preferências, observações sobre como algo funciona.
**O que não capturar:** conversa social, pedidos de execução imediata que não deixam fato ("roda o lint aí"), e conteúdo já registrado em outro lugar na mesma sessão.

### Modo B — `*salva` (cirúrgico)

Ver §5. O humano decide que aquilo merece página agora.

### Modo C — Detecção ativa (o agente pergunta antes)

Quando o conteúdo é importante demais para ficar só como linha de inbox, o agente **pergunta antes de salvar**. Disparadores (a lista é parametrizável por projeto, mas estes são o núcleo):

- valores monetários ligados a contrato, produto ou orçamento;
- decisão estratégica com data ou compromisso ("vamos fazer X até Y");
- pessoa nova com papel ou contato específico;
- reunião agendada (cria página na camada de reuniões);
- produto/entregável sendo definido, ou com escopo alterado;
- pedido externo explícito de um stakeholder (vai para o inbox de demandas).

**Formato da pergunta (usar literalmente):**
> *"Isso parece {tipo}. Quero {ação} em {página/local}. Confirma? (s / n / ajustar)"*

**Tabela de decisão entre os modos:**

| Situação | Modo |
|---|---|
| Humano menciona um fato de passagem | A |
| Humano diz "salva isso" | B |
| Fato dispara um dos gatilhos do Modo C | C |
| Humano deposita arquivo | `*ingest` |
| Terceiro faz um pedido | `*triar` (via inbox de demandas) |

---

## 11. `*synthesize` — síntese não solicitada

**Entrada.** Comando, ou disparo agendado mensal.

Operação que não existe no padrão original. Existe porque **metade do valor de uma base de conhecimento é o sistema dizer "você mencionou essa ideia sete vezes"** — algo que o humano não consegue notar sozinho.

**Passos:**

1. Varrer o vault (páginas + entradas de log dos últimos 30 dias) procurando:
   - **temas recorrentes sem página própria** — termo que aparece em N páginas mas nunca foi definido;
   - **padrões de decisão** — decisões parecidas tomadas repetidamente, que sugerem uma regra implícita não escrita;
   - **clusters órfãos** — grupos de páginas conectadas entre si mas desconectadas do resto do grafo;
   - **aprendizados presos no caso** — conclusões situadas que deveriam migrar para `05-Conhecimento/`.
2. **Propor** (não criar automaticamente) as páginas de síntese, com justificativa: *"{termo} aparece em {N} páginas desde {data} e não tem página própria."*
3. Criar as aprovadas.
4. Atualizar `index.md` e apender em `log.md`.

**Log:** `## [YYYY-MM-DD] nota | synthesize — {N} temas propostos, {M} criados`

---

## 12. `*audit` — auditoria da arquitetura

**Entrada.** Comando. Cadência sugerida: trimestral.

Diferença para o `*lint`: o lint audita **o conteúdo**; o audit audita **o sistema**.

**Escopo:**

| Eixo | Pergunta |
|---|---|
| **Gaps** | O que o escopo contratado prevê e o vault não cobre? |
| **Caminhos para o vazio** | Por onde uma informação pode se perder? (ex.: demanda aceita sem card derivado; reunião sem transcrição; fonte depositada e nunca ingerida) |
| **Vetos faltantes** | Que regra hoje depende de disciplina e deveria ser bloqueada por máquina? |
| **Automações candidatas** | O que é feito à mão com frequência suficiente para virar script ou hook? |
| **Schema desatualizado** | O que o vault faz na prática que o `AGENTS.md` não descreve? |

**Saída:** relatório com achados priorizados + proposta de emendas ao schema + roadmap de vetos.

**Log:** `## [YYYY-MM-DD] nota | audit — {N} gaps, {M} vetos propostos`

---

## 13. Ordem de execução numa sessão típica

Para um agente iniciando trabalho num vault:

```
1. Ler 00-Sistema/AGENTS.md          (as regras deste vault específico)
2. Ler RETOMAR-*.md se existir        (onde a última sessão parou)
3. Ler as últimas ~10 entradas de log.md  (o que aconteceu recentemente)
4. Garantir que o daily de hoje existe
5. → operar (captura passiva ligada o tempo todo)
6. Ao encerrar: *processa-inbox e atualizar o RETOMAR
```

---

## 14. Checklist universal de fim de operação

Antes de declarar qualquer operação concluída:

- [ ] `index.md` reflete as páginas novas
- [ ] `log.md` recebeu a entrada, no formato correto
- [ ] Nenhuma página nova ficou órfã (sem backlink de entrada)
- [ ] Nenhuma página nova ficou sem frontmatter
- [ ] Contradições encontradas foram **resolvidas**, não apenas sinalizadas
- [ ] Nenhum arquivo em `06-Fontes-Raw/` foi modificado
- [ ] O humano foi informado, em 1 a 3 frases, do que mudou e onde
