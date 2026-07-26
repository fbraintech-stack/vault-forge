---
name: vault-canvas
description: Monta um arquivo .canvas do Obsidian organizando visualmente os arquivos de um trabalho — nós posicionados em grade, arestas rotuladas e caminhos sempre relativos ao vault. Use quando o usuário disser "faz um canvas", "mapa visual", "quero ver isso num quadro", "organiza esses arquivos visualmente", "mapa do projeto", ou quando uma resposta for estrutural demais para caber em texto corrido.
---

# vault-canvas — o grafo que dá para ver

Um `.canvas` é JSON puro (formato JSON Canvas). Ele é a única visão do vault em que o humano
*vê* a estrutura em vez de navegá-la. Serve para mapas de projeto, pipelines, panoramas de
pesquisa e para amarrar os artefatos de um trabalho num quadro só.

---

## Quando disparar

- *"faz um canvas"*, *"mapa visual"*, *"quadro do projeto"*,
  *"organiza esses arquivos visualmente"*, *"quero ver como isso se conecta"*.
- Ao final de um trabalho que produziu vários artefatos espalhados (pesquisa, pipeline
  multi-etapas, entrega com muitas peças).
- Quando uma resposta é estrutural — relação entre coisas — e ficaria melhor como diagrama.

---

## Condições que BLOQUEIAM a execução

| ID | Condição | Ação |
|----|----------|------|
| V-CNV-01 | Algum arquivo referenciado não existe no vault | **VETO** — nó apontando para arquivo inexistente aparece quebrado no Obsidian. Confirme cada caminho antes de escrever. |
| V-CNV-02 | Algum `file` no JSON é caminho **absoluto** (`C:\...`, `/Users/...`) | **VETO** — todo caminho é relativo à raiz do vault. Caminho absoluto quebra em qualquer outra máquina. |
| V-CNV-03 | O canvas teria mais de ~30 nós | **PARAR e propor divisão** — um canvas com 50 caixas não é um mapa, é uma parede. Sugira dividir por tema ou por fase. |
| V-CNV-04 | O canvas seria escrito dentro de `06-Fontes-Raw/` | **VETO** — canvas é wiki. Destino: `08-Canvas/`. |
| V-CNV-05 | Já existe canvas com o mesmo nome | **PARAR e perguntar** — sobrescrever apaga o posicionamento que o usuário ajustou à mão, e isso não é recuperável fora do git. |

---

## Procedimento

### Passo 1 — Levantar os nós

Pergunte, ou infira do contexto: **quais arquivos** e **qual a relação** entre eles.

Três tipos de nó são suficientes para quase tudo:

| Tipo | JSON | Uso |
|---|---|---|
| arquivo | `"type": "file", "file": "caminho/relativo.md"` | páginas, imagens, PDFs |
| texto | `"type": "text", "text": "## Fase 1"` | títulos de seção, anotações, legendas |
| grupo | `"type": "group", "label": "Fase 1"` | caixa que agrupa outros nós |

### Passo 2 — Posicionar em grade

Não invente coordenadas aleatórias. Use uma grade previsível:

- largura padrão de nó de arquivo: `400`, altura `400` (nota) ou `225` (imagem 16:9);
- passo horizontal: `450` · passo vertical: `450`;
- coluna = etapa do fluxo (esquerda → direita); linha = alternativa dentro da etapa;
- nós de texto (títulos): altura `60`, posicionados `y - 100` acima da coluna;
- grupos: `x/y` 40px antes do primeiro filho, largura/altura cobrindo todos os filhos + 80.

### Passo 3 — Ligar com arestas rotuladas

Aresta sem `label` não carrega informação — sempre rotule.

```json
{"id":"e1","fromNode":"1","toNode":"2","fromSide":"right","toSide":"left","label":"gera"}
```

`fromSide`/`toSide`: `top` · `right` · `bottom` · `left`. Para fluxo horizontal, use sempre
`right → left`; para vertical, `bottom → top`.

### Passo 4 — Escrever o arquivo

Destino: `08-Canvas/{Nome do Canvas}.canvas`. Nome sem acentos.

Esqueleto mínimo:

```json
{
  "nodes": [
    {"id":"t1","type":"text","text":"## Fase 1 — Entrada","x":0,"y":-100,"width":400,"height":60},
    {"id":"1","type":"file","file":"06-Fontes-Raw/Transcricoes/2026-03-16 - Alinhamento (transcricao).md","x":0,"y":0,"width":400,"height":400},
    {"id":"2","type":"file","file":"12-Reunioes/2026-03-16 - Alinhamento Ana Ribeiro (revisao de escopo).md","x":450,"y":0,"width":400,"height":400},
    {"id":"3","type":"file","file":"02-Pessoas/Ana Ribeiro.md","x":900,"y":-225,"width":400,"height":400},
    {"id":"4","type":"file","file":"04-Entregas/Projetos/Migracao.md","x":900,"y":225,"width":400,"height":400}
  ],
  "edges": [
    {"id":"e1","fromNode":"1","toNode":"2","fromSide":"right","toSide":"left","label":"curada em"},
    {"id":"e2","fromNode":"2","toNode":"3","fromSide":"right","toSide":"left","label":"fan-out"},
    {"id":"e3","fromNode":"2","toNode":"4","fromSide":"right","toSide":"left","label":"atualiza escopo"}
  ]
}
```

Regras do JSON:
- `id` único por nó e por aresta, como string;
- `x`, `y`, `width`, `height` são inteiros;
- **caminhos sempre relativos à raiz do vault**, com a extensão, sem `./` no início;
- caminho com espaço não precisa de escape — é JSON, não shell;
- opcional: `"color"` (`"1"` vermelho, `"2"` laranja, `"3"` amarelo, `"4"` verde, `"5"` ciano,
  `"6"` roxo) para codificar camada ou estado.

### Passo 5 — Validar antes de entregar

1. o JSON parseia;
2. todo `file` existe em disco;
3. todo `fromNode`/`toNode` corresponde a um `id` declarado;
4. nenhum caminho absoluto (busque por `:\` e por `/Users/`);
5. nenhum nó sobreposto (mesma coordenada `x`,`y`).

### Passo 6 — Entregar

Informe o caminho e diga que o Obsidian abre o arquivo com duplo clique. Avise que o usuário
pode arrastar os nós à vontade — e que, se ele reposicionar, **não** rode a skill de novo sobre o
mesmo arquivo sem avisar (V-CNV-05).

---

## O que registrar no log

```markdown
## [YYYY-MM-DD] build | canvas — {nome}

`08-Canvas/{nome}.canvas` criado com {N} nós e {M} arestas.
Mapeia: {o que o canvas mostra, em uma frase}.
Arquivos referenciados: [[A]], [[B]]…
```

Se o canvas nasceu de uma consulta estrutural (uma resposta que virou mapa), use o tipo `query`
em vez de `build` e cite a pergunta que o originou.
