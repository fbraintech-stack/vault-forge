---
name: vault-schema
description: Gera, valida e evolui o schema do vault — o par AGENTS.md (manual do agente) e types.yaml (contrato de tipos, campos obrigatórios e vocabulário de status). Use ao criar o vault, ao adicionar um tipo ou camada nova, quando o vault-lint acusar frontmatter fora do contrato, ou quando o usuário disser "adicionar tipo", "novo tipo de página", "atualizar o schema", "validar o AGENTS.md".
---

# vault-schema — o contrato do vault

O schema é o que separa **vault** de **pasta com markdown**. Ele vive em dois arquivos que devem
estar sempre em acordo:

| Arquivo | Público | Papel |
|---|---|---|
| `00-Sistema/AGENTS.md` | o agente de IA | prosa normativa: camadas, mutabilidade, operações, convenções |
| `00-Sistema/types.yaml` | máquinas (`vault-lint`) | contrato tipado: campos obrigatórios/opcionais e `status` válidos |

> **Regra:** nenhum outro arquivo do vault redefine essas regras. Se uma skill e o `AGENTS.md`
> discordarem, o `AGENTS.md` vence — e a skill deve ser corrigida.

---

## Quando disparar

- Durante o `vault-setup` (passo 3.1) — é aqui que os dois arquivos nascem.
- O usuário pede: *"quero um tipo novo de página"*, *"adicionar a camada X"*,
  *"mudar os status de {tipo}"*, *"validar meu schema"*, *"o AGENTS.md está desatualizado"*.
- O `vault-lint` reportou verificação **#5 (frontmatter inconsistente)** com causa no schema —
  ou seja, as páginas estão certas e o `types.yaml` é que está incompleto.
- Um template novo foi adicionado em `00-Sistema/Templates/` sem entrada correspondente no
  `types.yaml`.

---

## Condições que BLOQUEIAM a execução

| ID | Condição | Ação |
|----|----------|------|
| V-SCHEMA-01 | Não existe `00-Sistema/` no diretório | **VETO** — não há vault. Rodar `vault-setup` antes. |
| V-SCHEMA-02 | Pedido para **remover** um `type` que ainda tem páginas usando-o | **VETO** — migre as páginas primeiro. Remover o tipo torna as páginas inválidas e invisíveis nos `.base`. |
| V-SCHEMA-03 | Pedido para remover um valor de `status` que ainda está em uso | **VETO** — mesma razão. Liste as páginas afetadas. |
| V-SCHEMA-04 | `types.yaml` existente é YAML inválido | **VETO de escrita** — não sobrescrever cegamente. Mostrar o erro de parse e a linha, e pedir decisão. |
| V-SCHEMA-05 | Tipo novo sem pasta de destino definida | **VETO** — todo `type` precisa de `pasta:` no `types.yaml`, senão `vault-captura` não sabe onde criar a página. |

---

## Procedimento — modo GERAR (vault novo)

1. **Levantar os parâmetros** a partir da persona inferida pelo `vault-setup`:
   dono do vault, escopo, nome da camada `01-`, nomes das frentes `03-` e `04-`,
   idioma, sistema operacional.
2. **Escrever `00-Sistema/types.yaml`** — comece pelo arquivo `templates/types.yaml` do kit e
   ajuste: remova tipos que a persona não usa, acrescente os do domínio, corrija `pasta:`.
3. **Escrever `00-Sistema/AGENTS.md`** com estas 8 seções, nesta ordem:

   ```markdown
   # AGENTS.md — manual do agente deste vault

   ## 1. Quem é o dono e qual o escopo
   ## 2. As camadas e sua mutabilidade      (tabela: camada | pasta | mutabilidade | quem escreve)
   ## 3. As regras não-negociáveis          (ver bloco abaixo — copiar literal)
   ## 4. Frontmatter e tipos                (aponta para types.yaml; não duplica o conteúdo)
   ## 5. Convenções                         (nomes, datas, wikilinks, tags, callouts, tasks)
   ## 6. Operações canônicas                (tabela comando → o que faz → skill responsável)
   ## 7. Perfil do usuário                  (idioma, SO, nível técnico, modo de autonomia)
   ## 8. Onde o vault vive                  (caminho, repositório git, política de commit)
   ```

3.1. **A tabela da seção 6 (Operações canônicas)** deve conter, **no mínimo**, estas linhas —
   acrescente as específicas do domínio depois delas. Um agente futuro só sabe que uma operação
   existe se ela estiver nesta tabela:

   | Comando | O que faz | Skill |
   |---|---|---|
   | `*ingest <fonte>` | Processa uma fonte de `06-Fontes-Raw/` e a integra na wiki | `vault-ingest` |
   | `*query <pergunta>` | Responde a partir da wiki, com citações, e arquiva a resposta | — |
   | `*lint` | Health-check do grafo | `vault-lint` |
   | `*new <tipo> <nome>` | Cria página a partir do template | `vault-schema` |
   | `*salva [<tipo>:] <conteúdo>` | Captura cirúrgica de **um item** direto na página | `vault-captura` |
   | `*processa-inbox [data]` | Drena o inbox rápido do daily | `vault-captura` |
   | **`*save`** | **Destila a sessão inteira de trabalho** (decisões e o porquê · o que foi feito · pendências · aprendizados · **o que foi descartado e por quê**) e distribui entre daily, `log.md`, páginas afetadas e `RETOMAR-*.md` | `vault-save` |
   | **`*save --parcial`** | Checkpoint no meio de uma sessão longa, sem encerrá-la e **sem escrever no log** | `vault-save` |
   | *(sem comando)* | Captura passiva no `## 📥 Inbox rápido` do daily | `vault-captura` |

   > A distinção entre `*salva` e `*save` precisa estar explícita no `AGENTS.md` gerado, senão o
   > agente confunde os dois: `*salva` é **um item agora**; `*save` é **a sessão inteira**.

4. **Colar literalmente na seção 3** — este bloco é invariante entre vaults:

   ```
   Regra de ouro: se a fonte e a wiki divergem, atualiza-se a WIKI (com nota explícita da
   divergência). A fonte é intocável.

   Veto de imutabilidade: o hook .githooks/pre-commit rejeita qualquer commit que tente
   modificar arquivos já existentes em 06-Fontes-Raw/. Apenas criação é permitida. Bypass
   de emergência via --no-verify exige entrada justificada em log.md.

   log.md é append-only, cronológico e parseável.
   Prefixo: ## [YYYY-MM-DD] {tipo} | <título>

   Captura passiva (sem comando): informação factual dita em conversa vai automaticamente
   para o "## 📥 Inbox rápido" do daily de hoje.

   Fluxo unidirecional: demanda nunca volta para `nova` depois de triada.
   Append-only: demanda rejeitada FICA registrada com o motivo (audit trail).
   Single source of truth: pedido externo entra no Inbox antes de qualquer outro lugar.
   ```

5. **Escrever o manual do humano** — ver a seção a seguir. É o único artefato da F4 que não
   tem a máquina como leitor.
6. **Validar** (rodar o modo VALIDAR abaixo sobre o que acabou de escrever).
7. **Registrar no log.**

---

## Passo 5 do modo GERAR — o manual do humano

O `AGENTS.md` diz ao agente o que ele **pode** fazer. Ele não diz ao dono do vault o que
**digitar**. São dois documentos, dois públicos, e o segundo é o que o gate da F8 cobra
("documento de operação diária entregue"). Sem ele, o dono tem um vault que só o agente
sabe operar.

**Origem:** `templates/Manual-de-Uso.agent.md` do kit.
**Destino:** `<zonas.schema.path>/Manual de Uso.md`.
**Fonte dos dados:** o `02-contrato.yaml` aprovado — nunca a memória da conversa.

Procedimento:

1. Ler `templates/Manual-de-Uso.agent.md` e o `02-contrato.yaml` aprovado.
2. Substituir **todos** os `{{...}}`. O mapa placeholder → campo do contrato está no
   comentário de instruções no topo do próprio template.
3. Expandir as três tabelas geradas a partir de listas do contrato — `{{tipos}}`,
   `{{pastas}}` (só as de `container: false`) e `{{operacoes}}`. Uma linha por item, na ordem
   do contrato. **Não escreva contagens em prosa**: a lista é a fonte, o número deriva dela e
   desatualiza sozinho.
4. Resolver os blocos `<!-- CONDICIONAL: ... -->` contra o contrato: a condição verdadeira
   mantém o bloco (e o comentário some); a falsa **apaga o bloco inteiro**, título incluído.
   Os condicionais são `git.ativo`, `zonas.inbox.path`, `zonas.imutavel.enforcement` e
   `cadencia.resumo_periodico`.
5. Remover o comentário de instruções e gravar.
6. **Read-back:** reler o arquivo gravado e confirmar as três condições do gate —
   nenhum `{{` sobrou · toda pasta do contrato com `container: false` aparece · todo `id` de
   `tipos[]` aparece. Divergência = a escrita falhou; corrija antes de seguir para a F5.

> O manual **não é um tipo de página**: ele não entra no `types.yaml` e não conta para a
> pós-condição `count(types) == count(templates)`. Vive na zona de schema, ao lado de
> `AGENTS.md`, `index.md` e `log.md`.

---

## Procedimento — modo EVOLUIR (adicionar tipo, campo ou camada)

1. **Ler `types.yaml` e `AGENTS.md` inteiros.** Nunca editar em cima de memória.
2. **Classificar o pedido:** tipo novo · campo novo em tipo existente · valor de status novo ·
   camada/pasta nova · renomeação.
3. **Checar os vetos** V-SCHEMA-02, 03 e 05.
4. **Apresentar o diff proposto** antes de escrever — em texto, campo a campo:

   ```
   types.yaml
     + tipo: experimento
       pasta: 04-Entregas/Experimentos
       obrigatorios: type, status, tags, created, updated, hipotese, metrica-primaria
       opcionais: data-inicio, data-fim, resultado
       status: hipotese | rodando | concluido | inconclusivo | arquivado

   AGENTS.md
     ~ seção 4 — acrescenta `experimento` à lista de tipos
     ~ seção 6 — nenhuma mudança

   Templates/
     + Experimento.md e Experimento.agent.md (a criar)

   09-Panoramas/Painel Geral.base
     ~ fórmula tipo_icon precisa de um ícone para `experimento`
   ```
5. **Aplicar** após confirmação, na ordem: `types.yaml` → `AGENTS.md` → template →
   painéis `.base`.
6. **Renomeação de pasta é caso especial:** todo `.base` que usa `file.inFolder("...")` com o
   nome antigo quebra silenciosamente. Liste os arquivos `.base` afetados e corrija todos na
   mesma operação — ou não faça a renomeação.

---

## Procedimento — modo VALIDAR

Oito checagens. Reporte cada uma como ✅ ou ❌ com os arquivos envolvidos.

| # | Checagem | Como fazer |
|---|---|---|
| 1 | `types.yaml` é YAML válido | parsear; se falhar, apontar linha e coluna |
| 2 | Todo `type` tem `pasta`, `obrigatorios` e `status` | campo a campo |
| 3 | Todo `type` do `types.yaml` tem template em `00-Sistema/Templates/` | conferir `<Tipo>.md` **e** `<Tipo>.agent.md` |
| 4 | Todo template tem entrada no `types.yaml` | o inverso de #3 — pega template órfão |
| 5 | Os campos do frontmatter de cada template ⊇ `obrigatorios` do tipo | comparar chave a chave |
| 6 | `AGENTS.md` cita todas as camadas que existem em disco (e nenhuma que não existe) | listar diretórios e cruzar |
| 7 | Nenhum template `.agent.md` contém `<%` (macro Templater vazando para a variante de agente) | busca literal por `<%` |
| 8 | `Manual de Uso.md` existe na zona de schema, sem `{{` sobrando, e cita todas as pastas e todos os tipos do contrato | busca literal por `{{`; cruzar com `types.yaml` e as pastas em disco |

Ferramentas: `Grep` para #7, leitura direta para o resto. Com o Obsidian aberto,
`obsidian search query="type:"` acelera o cruzamento; sem ele, leitura de arquivo funciona igual.

---

## O que registrar no log

```markdown
## [YYYY-MM-DD] schema | {gerado|evoluído|validado} — {resumo em uma linha}

Tipos afetados: {lista}. Arquivos tocados: 00-Sistema/types.yaml, 00-Sistema/AGENTS.md,
{templates}, {painéis}. Achados da validação: {N ✅ / N ❌}.
```

Se a validação encontrou ❌, a entrada de log **deve** listar cada falha e o próximo passo
proposto — igual ao formato do `vault-lint`.
