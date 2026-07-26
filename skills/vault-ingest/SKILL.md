---
name: vault-ingest
description: Processa uma fonte bruta de 06-Fontes-Raw/ e a integra no wiki — lê a fonte inteira, valida a interpretação com o usuário, cria a página da fonte e toca de 5 a 15 páginas relacionadas, atualiza o índice e o log, e sinaliza contradições com callout de divergência. Use quando o usuário depositar um documento, transcrição, PDF ou artigo no vault, ou disser "ingest", "processa essa fonte", "integra esse documento", "li isso, guarda no vault".
---

# vault-ingest — fonte bruta vira conhecimento navegável

Esta é a operação central do modelo. O humano deposita material bruto; o agente transforma em
wiki interligada. **O material bruto nunca é alterado.**

> **Sinal de qualidade:** um ingest bom toca em muitas páginas e cria wikilinks nos dois sentidos.
> Um ingest que só cria a página da fonte **falhou** — a fonte foi arquivada, não integrada.

---

## Quando disparar

- O usuário depositou um arquivo em `06-Fontes-Raw/{categoria}/` e pediu a ingestão.
- O usuário colou um texto longo (transcrição, documento, artigo) e pediu para guardar.
- O agente detectou arquivo novo na camada raw ainda sem página de fonte correspondente.
- O usuário diz: *"ingest"*, *"processa essa fonte"*, *"integra esse documento"*,
  *"li esse artigo, aproveita no vault"*.

---

## Condições que BLOQUEIAM a execução

| ID | Condição | Ação |
|----|----------|------|
| V-ING-01 | A fonte não está em `06-Fontes-Raw/` | **VETO** — deposite primeiro. Ingerir a partir do chat perde o ground truth e quebra a auditabilidade. |
| V-ING-02 | A fonte não foi lida por completo | **VETO** — proibido amostrar ou resumir por cima. Se for PDF/áudio, transcreva antes e deposite a transcrição na camada raw. |
| V-ING-03 | Já existe página de fonte para este arquivo | **VETO de sobrescrita** — a página de fonte nasce completa e é criada uma vez só. Se algo mudou, crie `{nome}-v2.md` ao lado. |
| V-ING-04 | O passo 2 (validação com o humano) foi pulado | **VETO** — interpretação errada vira wiki errada e se propaga por 15 páginas. |
| V-ING-05 | A ingestão tocaria em apenas 1 página (a própria fonte) | **Alerta, não veto** — avise que o ingest está raso e pergunte se a fonte é mesmo isolada. |
| V-ING-06 | O agente detectou necessidade de **editar** um arquivo já existente em `06-Fontes-Raw/` | **VETO absoluto** — camada imutável. Ver "Regra de ouro" abaixo. |

---

## Regra de ouro

> **Se a fonte e a wiki divergem, atualiza-se a WIKI, com nota explícita da divergência.
> A fonte é intocável.**

Quando o agente descobre que uma fonte está errada ou superada, ele **não corrige a fonte**. Ele:

1. cria/atualiza a página-wiki correspondente;
2. insere um callout na página afetada:

   ```markdown
   > [!warning] Divergência
   > [[Fonte A]] (2026-01-10) afirma X. [[Fonte B]] (2026-03-02) afirma Y.
   > Adotado aqui: Y — por ser mais recente e ter {motivo}.
   ```
3. se necessário, deposita uma **fonte nova** (`arquivo-v2.md`) ao lado da antiga.

Isso preserva a capacidade de responder, seis meses depois, *"o que foi realmente dito na
reunião de 16 de julho?"* — sem contaminação por releituras posteriores.

---

## Procedimento

### Passo 1 — Ler a fonte por completo

Sem amostragem. Se for PDF, áudio ou vídeo: transcreva primeiro e deposite a transcrição em
`06-Fontes-Raw/Transcricoes/` (também imutável), com o arquivo original ao lado.

### Passo 2 — Conversar antes de escrever

Apresente no chat, em callouts ou bullets, os pontos-chave que você extraiu, e **pergunte se a
leitura está correta**. Este passo é obrigatório e não é negociável — é ele que impede que uma
interpretação errada se propague por dez páginas.

### Passo 3 — Criar a página da fonte

Em `06-Fontes-Raw/{categoria}/`, a partir de `00-Sistema/Templates/Fonte.agent.md`.
Frontmatter: `categoria`, `formato`, `autor`, `url`, `data-publicacao`, `data-ingest`.
Corpo: resumo em uma frase (callout `> [!quote]`), pontos-chave numerados, citações marcantes,
páginas-wiki tocadas, contradições detectadas, perguntas em aberto.

> ⚠️ Esta página **nasce completa**. Depois de criada, o veto de imutabilidade impede alterá-la.

### Passo 4 — Tocar nas páginas relacionadas (5 a 15)

Este é o passo que dá valor à operação. Para cada entidade e conceito citado na fonte:

| Encontrou na fonte | Vá até | Ação |
|---|---|---|
| organização | `01-{Entidades}/` | criar ou atualizar; linkar a fonte |
| pessoa | `02-Pessoas/` | criar página se a pessoa é nova |
| processo, gargalo, automação | camada `03-` | atualizar o estado; registrar o que a fonte revelou |
| projeto, produto, entrega | camada `04-` | idem |
| conceito atemporal | `05-Conhecimento/` | criar stub se o conceito é recorrente e não tem página |
| reunião correspondente | `12-Reunioes/` | preencher `transcricao_link:` apontando para a fonte |

Regra dos links: toda página tocada ganha `[[link para a fonte]]`, e a página da fonte lista as
páginas tocadas. O grafo precisa fechar nos dois sentidos.

### Passo 5 — Atualizar o `index.md`

Só se nasceram páginas. Cada linha é um resumo denso e datado, não um nome solto:

```markdown
- [[Nome da Página]] — **NOVO (YYYY-MM-DD)** — {o que é em 1-3 frases, com wikilinks
  internos e números concretos} · ⚠️ {ressalva, se houver}
```

### Passo 6 — Sinalizar contradições

Toda contradição detectada vira callout `> [!warning] Divergência` **nas duas páginas
envolvidas**, com link cruzado. Contradição silenciosa é dívida técnica de conhecimento.

### Passo 7 — Fechar

Liste ao usuário: a página de fonte criada, as N páginas tocadas, as contradições encontradas e
as perguntas que a fonte deixou em aberto.

---

## O que registrar no log

```markdown
## [YYYY-MM-DD] ingest | {título da fonte}

{1-2 frases sobre o que a fonte trouxe}. Páginas tocadas ({N}): [[A]], [[B]], [[C]]…
Contradições: {N} — {resumo}. Perguntas em aberto: {lista curta}.
```
