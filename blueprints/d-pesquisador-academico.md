# Blueprint D — Pesquisador / acadêmico

**Letra:** `D` · **Rótulo:** Pesquisador/Acadêmico · **`minimo_do_ramo`: 3**

> **Ponto de chegada da entrevista (F1) — não é ponto de partida.**
> Confira aqui se a derivação faz sentido e o que faltou perguntar. Componente sem `origem.citacao` verificável não entra no contrato (C-P09).

---

## 1. Para quem é

Quem lê literatura de forma contínua e precisa **voltar** a ela: mestrando, doutorando, pós-doc, pesquisador de laboratório, professor com linha de pesquisa ativa. O terceiro é a **banca**, o orientador ou o revisor — alguém que vai cobrar rastreabilidade de afirmação até a fonte.

O que define a estrutura não é "organizar papers": é a resposta da D3 — o que a pessoa **mais perde**. Achar, lembrar ou cruzar são três vaults diferentes.

Exemplo fictício: **Otávio**, doutorando, orientadora **profa. Marlene**, linha "adesão a tratamento em doença crônica", lê 3 a 5 artigos por semana, usa Zotero.

---

## 2. Sinais na entrevista que levam aqui

| Pergunta | Sinal literal esperado na fala | O que confirma |
|---|---|---|
| P0.1 | "pesquisa", "tese", "papers", "artigo", "orientador", "laboratório" | `arquetipo.primario: D` |
| P0.2 | "sabia que tinha lido isso em algum lugar e perdi duas horas procurando" | Dor de **recuperação** ou **cruzamento** |
| P0.3 | "PDF de artigo", "gravação de reunião de orientação", "dado bruto do experimento" | `06-Fontes-Raw/Papers/`, `Transcricoes/`, `Diversos/` |
| P0.4 | "onde eu li aquilo sobre Y?", "quem contradiz o autor X?" | Especifica `nota-de-leitura` e/ou `conceito` |
| P0.5 | "reunião de orientação quinzenal", "seminário do grupo toda quinta" | Cadência + gatilho de T2 |
| P0.6 | Nomes de autores, teorias, instrumentos, linhas | Volume; 16+ com agrupamento sugere reavaliar (F é improvável aqui) |
| P0.7 | "já uso Obsidian" + "quero git" | Modo completo com hook na zona imutável |
| D1 | "é uma pergunta só" vs. "tenho duas linhas paralelas" | Estrutura por tema **ou** `Projetos/{linha}/` |
| D2 | "uso Zotero", "PDF solto na pasta Downloads" | Define citekey/bibtex obrigatório ou autor/ano/doi |
| D3 | "achar" / "lembrar" / "cruzar" | **A pergunta que define o valor.** Determina a forma do vault |
| D4 | "qualificação em março", "relatório de bolsa em dezembro" | Contagem regressiva + marcos |

---

## 3. As perguntas do ramo

`minimo_do_ramo[D] = 3` · **Obrigatórias: D1, D2, D3** · Condicional: D4.

### D1 — sempre
> "Qual é a sua pergunta de pesquisa hoje, na frase mais curta que você conseguir? E ela é uma só ou são várias linhas paralelas?"

```
SE 1 pergunta          ENTÃO estrutura por tema/conceito
SE ≥2 linhas paralelas ENTÃO Projetos/{linha}/ com literatura própria
```

### D2 — sempre
> "Como você lê hoje: você usa Zotero, Mendeley, PDF solto na pasta, ou outro? E onde ficam suas anotações de leitura?"

```
SE gerenciador de referência ENTÃO 06-Fontes-Raw/Papers/ + citekey + campo bibtex obrigatório no tipo
SE PDF solto                 ENTÃO 06-Fontes-Raw/Papers/ + tipo `fonte` com autor/ano/doi obrigatórios
```

### D3 — sempre (a pergunta que define o valor)
> "O que você mais perde: achar o paper de novo, lembrar o que ele dizia, ou cruzar o que dois autores disseram sobre a mesma coisa?"

```
SE "achar"   ENTÃO índice forte + tags por tema; estrutura rasa
SE "lembrar" ENTÃO tipo `nota-de-leitura` com resumo + citação literal + comentário próprio (obrigatórios)
SE "cruzar"  ENTÃO 05-Conhecimento/ como cidadão de primeira classe (notas atômicas por ideia)
                  + operação *lint --contradicoes
```

### D4 — condicional
```
SE há entrega com prazo ENTÃO perguntar D4
```
> "Você tem entrega com prazo — qualificação, artigo, relatório de bolsa, defesa? Quando?"

Se sim: cadência ganha **contagem regressiva + marcos** a partir da data (§7.7 do PROTOCOL).

---

## 4. Transversais que costumam disparar

| Transversal | Gatilho típico em D | Por quê |
|---|---|---|
| **T2** — convenção dupla de reunião | Orientação recorrente citada em P0.5 | "Os dois" ⇒ `12-Reunioes/` (pauta antes) + `06-Fontes-Raw/Transcricoes/` (registro depois) |
| **T1** — fluxo de transcrição | Se grava orientação, entrevista de campo ou seminário | Entrevista de pesquisa gravada é fonte primária: **sempre** vai para a zona imutável |
| **T3** — sensibilidade | Pesquisa com seres humanos, dado de participante, aprovação de comitê de ética | Se sim: `sync_nuvem_permitido: false`, `git.repositorio ∈ {privado, nenhum}` (C-P07 / VETO-16) + pseudonimização |

---

## 5. A estrutura resultante

### 5.1 Árvore típica (perfil "cruzar", uma linha de pesquisa)

```
vault/
├── 00-Sistema/                          [schema]    R-OBR-01
│   ├── Templates/                       [schema]    R-OBR-02
│   ├── types.yaml                       [schema]    R-OBR-03
│   └── AGENTS.md                        [schema]    R-OBR-05
├── Leituras/                            [wiki]      D2/D3 — tipo nota-de-leitura
├── 05-Conhecimento/                     [wiki]      R-PASTA-05 — núcleo quando D3 = "cruzar"
├── Projetos/                            [wiki]      só se D1 = ≥2 linhas paralelas
├── 06-Fontes-Raw/                       [imutavel]  R-OBR-04 — path FIXO
│   ├── Papers/                          [imutavel]  R-RAW-01 (rótulo: "Artigos originais")
│   ├── Transcricoes/                    [imutavel]  T1 (orientação, entrevista de campo)
│   └── Diversos/                        [imutavel]
├── 07-Diario/                           [diario]    R-OBR-08 — NÚCLEO, sempre
│   └── Resumos/                         [diario]    R-PASTA-07 — derivado da cadência
├── 12-Reunioes/                         [wiki]      R-PASTA-12 (T2 = "os dois" — orientação)
├── index.md                             [wiki]      R-OBR-06
└── log.md                               [wiki]      R-OBR-07
```

Contagem de 1º nível: 7 pastas. Alvo 6, teto 8. Se D1 = uma pergunta só, `Projetos/` **não** entra e sobra folga.

### 5.2 Tipos ativados

| `id` | Pasta | Frontmatter obrigatório além da base |
|---|---|---|
| `nota-de-leitura` | `Leituras/` | `autor`, `ano`, `doi`, `citacao_literal`, `comentario_proprio` |
| `conceito` | `05-Conhecimento/` | `definicao_curta`, `fontes` |
| `fonte` | `06-Fontes-Raw/**` | `origem`, `data_da_fonte`, `formato`, `ingerida_em` |
| `projeto` | `Projetos/` | `objetivo`, `inicio`, `fim_previsto` |
| `daily` | `07-Diario/` | `data` |
| `resumo-semana` | `07-Diario/Resumos/` | `semana`, `periodo` |
| `reuniao` | `12-Reunioes/` | `data`, `participantes`, `transcricao_link` |
| `pessoa` | `02-Pessoas/` | `organizacao`, `papel`, `canal_de_contato` — só com ≥3 pessoas com papel |

Se D2 = gerenciador de referência, acrescentar `citekey` e `bibtex` ao `frontmatter_obrigatorio` de `nota-de-leitura` e de `fonte`.

### 5.3 Plugins típicos

| `id` | Forma da config |
|---|---|
| `templater-obsidian` | `folder_templates: [{pasta, template}]` |
| `bases` (ou `dataview`) | `paineis: [{nome, tipo_alvo, colunas[], filtro}]` — ex.: "Lidos sem comentário próprio", `filtro: "comentario_proprio == vazio"` |
| `calendar` | `pasta_diario`, `formato_data` |
| `obsidian-git` | `auto_commit_min`, `push_automatico: false`, `mensagem_padrao` |
| `obsidian-excalidraw-plugin` | `pasta` — **stack padrão (ESSENCIAL)**; em D o uso típico é desenhar o modelo teórico |

### 5.4 Operações ativas

| Comando | Escreve em | Proibido em | Origem |
|---|---|---|---|
| `*ingest <fonte>` | wiki, diario, schema | imutavel | obrigatória |
| `*query <pergunta>` | wiki | imutavel | obrigatória |
| `*lint` | wiki | imutavel | obrigatória |
| `*new <tipo> <nome>` | wiki, diario | imutavel | derivada de `tipos` |
| `*lint --contradicoes` | wiki | imutavel | **D3 = "cruzar"** — cruza afirmações entre fontes e marca divergência |
| `*resumo-semana` | diario | imutavel | derivada da cadência |

---

## 6. Cadência típica

| Item | Valor típico em D |
|---|---|
| `daily_notes` | **`true` — sempre.** Camada de núcleo (`R-OBR-08`). Sem compromisso fixo, o registro é **por sessão de leitura/escrita** em vez de diário |
| `weekly_notes` | `true` quando a âncora é a orientação quinzenal |
| `resumo_periodico` | `semanal` ou `quinzenal`, na **véspera** da orientação |
| Prazo com data (D4) | **Contagem regressiva + marcos** a partir da data da qualificação/defesa/relatório |

> **O diário é núcleo, não opção.** `07-Diario/` + o tipo `daily` entram em **todo** vault gerado pelo kit (`R-OBR-08`), do mais completo ao mínimo. Nenhuma pergunta da entrevista decide se ele existe — P0.5 e o ramo decidem **o ritmo** e **o conteúdo** do registro. Motivo: o vault não serve só para não perder dado; serve para organizar o projeto, pesquisar e **saber o que falta**. O diário é o instrumento dessa terceira função.
>
> **O que o registro guarda em D:** **o que leu e o que a leitura mudou** — não o resumo do paper (isso é página de fonte), mas o efeito: que hipótese caiu, que argumento ficou mais forte, que buraco apareceu. A pendência é o próximo passo de leitura ou de experimento, com data.
>
> **Se P0.5 vier sem compromisso fixo:** o diário **continua existindo**. O que cai é o resumo periódico automático (`07-Diario/Resumos/`, `R-PASTA-07`, derivado de `cadencia.resumo_periodico`) e o registro passa a ser **por sessão de trabalho** em vez de por dia de calendário. A pendência com data (`- [ ] ... 📅 YYYY-MM-DD`) é obrigatória nos dois ritmos.

---

## 7. Tetos

| Métrica | Valor |
|---|---|
| Alvo de pastas de 1º nível | **6** |
| Teto que bloqueia | **8** |
| Teto de plugins | **6** |

> `nivel_tecnico: iniciante` ⇒ **máximo 4 plugins**, cortando de baixo para cima na ordem `templater → bases → obsidian-git → tasks → excalidraw → quickadd → calendar → kanban → spaced-repetition`. Prevalece sobre o teto do arquétipo (C-P06).

---

## 8. O que NÃO incluir, e por quê

| Item | Motivo | `motivo_classe` |
|---|---|---|
| `Projetos/` quando D1 = uma pergunta só | Uma linha de pesquisa não precisa de container por linha | `nao_citado` |
| Zettelkasten nomeado, com IDs numéricos | Vender método pelo nome (§11.1 do PROTOCOL). Se conhecesse, teria falado | `pedido_sem_rotina` |
| Plugin `spaced-repetition` | Revisão espaçada é do arquétipo I; aqui vira dívida | `nao_citado` |
| `05-Conhecimento/` quando D3 = "achar" | "Achar" pede índice forte e tags, não notas atômicas | `nao_citado` |
| `09-Panoramas/` no dia 1 | Painel sem massa de leituras nasce vazio | `nao_citado` |
| Migração do Zotero inteiro para dentro do vault | Duplicar o gerenciador que já funciona | `pedido_sem_rotina` |
| `08-Canvas/` pedido como "mapa mental de tudo" | Feature sem descrição de uso semanal | `pedido_sem_rotina` |
| `nota-de-leitura` com `doi` obrigatório quando a pessoa lê livro e capítulo | Campo inaplicável gerado por inferência | `confianca_baixa` |
| Estrutura por método (qualitativo/quantitativo) depois de a pessoa mudar duas vezes a resposta de D1 | Segunda contradição no mesmo campo | `contradicao_repetida` |

---

## 9. Riscos específicos deste perfil

| Risco | Sintoma observável | Mitigação |
|---|---|---|
| **Montar os três vaults ao mesmo tempo** — índice forte + nota-de-leitura completa + notas atômicas | 3 tipos concorrentes, nenhum preenchido; a leitura vira burocracia e a pessoa para | D3 escolhe **um** eixo dominante. Os outros dois viram evolução (run novo, §12 do PROTOCOL) |
| **Nota-de-leitura sem comentário próprio** — vira resumo de abstract | Campo `comentario_proprio` vazio em série | Campo é `frontmatter_obrigatorio` (R-TIPO-18). `*lint` acusa; sem comentário próprio o vault não cruza nada depois |
| **Editar o PDF/anotação dentro de `06-Fontes-Raw/`** | Hook `pre-commit` rejeita a modificação | Fonte é imutável: anotação vive em `Leituras/`, ligada por link. Sem git, isso é **convenção** e o AGENTS.md tem que dizer isso com todas as letras (P-05) |
| **Dado de participante em repositório público** | T3 = sim e `git.repositorio: publico` | C-P07 / VETO-16 bloqueia F3 e F5. Privado ou nenhum, mais pseudonimização |
| **Vault que compete com o Zotero** | A pessoa mantém metadados nos dois lugares e eles divergem | Zotero é o gerenciador; o vault guarda **leitura e ideia**, referenciando por citekey |
| **Prazo sem marco** — D4 respondida e ignorada na derivação | `cadencia` sem contagem regressiva com defesa marcada | D4 = data ⇒ marcos obrigatórios na cadência (§7.7 do PROTOCOL) |
