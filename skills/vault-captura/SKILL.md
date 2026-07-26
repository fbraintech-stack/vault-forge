---
name: vault-captura
description: Salva no vault o que foi dito na conversa — em três modos: passivo (default, apenda no inbox rápido do daily sem perguntar), cirúrgico (cria ou atualiza a página certa com template) e ativo (pergunta antes quando o assunto é sensível). Use continuamente durante qualquer conversa sobre o domínio do vault, e quando o usuário disser "salva isso", "anota", "registra", "guarda no vault", "processar inbox".
---

# vault-captura — a informação não pode evaporar

O maior risco de um sistema de conhecimento é a **fricção de entrada**. Esta skill inverte o
default: o agente salva por padrão, e o humano decide depois o que vira página formal.

Três modos. O A roda **sempre**, sem comando.

---

## Quando disparar

| Modo | Gatilho |
|---|---|
| **A — passivo** | O usuário disse algo factualmente relevante em qualquer conversa: decisão, número, prazo, nome, contato, observação operacional. **Sem comando. Sem perguntar.** |
| **B — cirúrgico** | `*salva <conteúdo>` · `*salva <tipo>: <conteúdo>` · "salva isso como página" · "cria a página de X" |
| **C — ativo** | Apareceu um dos disparadores sensíveis (tabela abaixo). O agente **pergunta antes** de salvar. |
| **Drenagem** | `*processa-inbox` · "processa o inbox" · "organiza o que caiu hoje" |

---

## Condições que BLOQUEIAM a execução

| ID | Condição | Ação |
|----|----------|------|
| V-CAP-01 | Daily de hoje não existe e o template `Daily.agent.md` também não | **VETO** — criar daily sem a seção `## 📥 Inbox rápido` quebra o modo A. Rodar `vault-schema`. |
| V-CAP-02 | Modo B pediu um `type` que não existe no `types.yaml` | **VETO** — não invente tipo. Ofereça criar o tipo via `vault-schema` ou usar um existente. |
| V-CAP-03 | O conteúdo a salvar seria escrito em `06-Fontes-Raw/` sobre um arquivo já existente | **VETO** — camada imutável. Criar arquivo novo (`-v2`) ou registrar a divergência na wiki. |
| V-CAP-04 | Informação é opinião/especulação do próprio agente, não algo dito pelo usuário ou lido numa fonte | **VETO** — o vault registra fatos e decisões, não palpites do modelo. |
| V-CAP-05 | Modo A com conteúdo sensível não solicitado (senha, token, dado de saúde, documento pessoal) | **VETO** — não apender. Avisar o usuário e perguntar se quer registrar mesmo assim. |

---

## Modo A — captura passiva (DEFAULT)

Sempre que o usuário contar algo factualmente relevante, **apenda automaticamente** no
`## 📥 Inbox rápido` do daily de hoje.

- Caminho: `07-Diario/YYYY-MM-DD.md`
- Formato da entrada: `- **HH:MM** — {conteúdo literal ou resumido} {wikilinks quando cabível}`
- **Não pergunta. Não classifica. Não cria página.** É memória bruta do dia.
- Se o daily de hoje não existe → criar a partir de `Daily.agent.md` primeiro, depois apender.

Escrita:
- Obsidian aberto → `obsidian daily:append content="- **14:20** — ..."`
- Obsidian fechado → leitura do arquivo, inserção da linha no fim da seção, gravação.
  Nunca reescrever o arquivo inteiro a partir do template.

O que **conta** como factualmente relevante: decisão tomada, número, valor, data, prazo, nome de
pessoa nova, ferramenta escolhida, resultado observado, problema encontrado.
O que **não conta**: perguntas do usuário, raciocínio do agente, texto que ainda está sendo
elaborado, conversa social.

---

## Modo B — `*salva` (captura cirúrgica)

1. **Classificar o tipo** contra o `types.yaml`. Se o usuário informou (`*salva pessoa: ...`),
   respeite. Senão, infira e diga qual inferiu.
2. **Identificar a página-alvo** — atualizar existente ou criar nova. Busque antes de criar:
   `obsidian search query="{nome}"` ou `Grep` pelo nome nas pastas do tipo. Página duplicada é
   o defeito mais caro deste modo.
3. **Se for nova**, aplicar `00-Sistema/Templates/{Tipo}.agent.md`, substituindo os placeholders
   `YYYY-MM-DD` por datas reais. Destino = campo `pasta:` do tipo no `types.yaml`.
4. **Se for atualização**, escrever na seção certa e atualizar `updated:` no frontmatter.
5. **Inserir wikilinks** para toda entidade mencionada que já tenha página.
6. **Atualizar `index.md`** se nasceu página — com uma linha densa, não só o nome:
   `- [[Página]] — **NOVO (YYYY-MM-DD)** — {o que é em 1-3 frases, com números concretos}`
7. **Apender em `log.md`.**
8. **Confirmar em uma frase:** o quê foi salvo e onde.

---

## Modo C — detecção ativa

Quando um destes disparadores aparecer, **pergunte antes** — é informação boa demais para ficar
só no inbox bruto:

- valores monetários ligados a contrato, produto ou meta;
- decisão estratégica com data ou compromisso ("vamos fazer X até Y");
- pessoa nova com papel e forma de contato;
- reunião agendada (vira página em `12-Reunioes/`);
- projeto ou produto sendo definido, ou com escopo alterado;
- pedido externo explícito de um stakeholder (vai para `11-Inbox-Demandas/`).

Formato fixo da pergunta:

> *"Isso parece {tipo}. Quero {ação} em {página/local}. Confirma? (s / n / ajustar)"*

Se `n` → o conteúdo **ainda assim** cai no inbox rápido pelo modo A. Nada se perde.

---

## Drenagem — `*processa-inbox [YYYY-MM-DD]`

1. Ler todas as entradas do `## 📥 Inbox rápido` do daily indicado (default: hoje).
2. Classificar item por item: vira página nova · atualiza página existente · é nota do dia e fica.
3. **Apresentar o plano numerado antes de executar.** Sempre.
4. Executar: criar/atualizar páginas, aplicar templates, inserir wikilinks.
5. Marcar cada entrada processada no daily com `✅` + link para a página de destino.
   As não processadas ficam como estão — o inbox é append-only, nada se apaga.
6. Atualizar `index.md` se nasceram páginas.
7. Apender em `log.md`.

---

## O que registrar no log

| Modo | Entrada em `log.md` |
|---|---|
| A (passivo) | **nenhuma** — o daily já é o registro; logar cada frase seria ruído |
| B (`*salva`) | `## [YYYY-MM-DD] capture \| {título da página} — {criada\|atualizada}` |
| C (ativo, confirmado) | igual ao B |
| `*processa-inbox` | `## [YYYY-MM-DD] processa-inbox \| {N} itens — {M} viraram página, {K} ficaram no daily` |

Corpo da entrada: uma linha por página tocada, com o wikilink.
