---
name: vault-reuniao
description: Processa uma transcrição ou notas de reunião — extrai participantes, contexto, decisões e próximas ações, salva a página curada em 12-Reunioes/ com nome canônico, deposita a transcrição literal na camada imutável, e faz fan-out automático criando ou atualizando as páginas de pessoas, organizações e projetos mencionados. Use quando o usuário colar uma transcrição, disser "processa essa reunião", "tive uma call com fulano", "resume a reunião" ou depositar um arquivo de transcrição no vault.
---

# vault-reuniao — a reunião vira grafo sozinha

Reunião é a fonte mais densa de um vault: numa hora de conversa aparecem pessoas, decisões,
prazos e mudanças de escopo. Esta skill é o `vault-ingest` especializado nesse tipo de fonte —
com uma diferença: o **fan-out é automático, sem perguntar**.

---

## A convenção dupla: mutável × imutável

```
12-Reunioes/{reuniao}.md                        ← MUTÁVEL (a wiki)
   pauta · perguntas · decisões · action items
   frontmatter: transcricao_link: "[[...]]"
                       │
                       └── aponta para ──┐
                                         ▼
06-Fontes-Raw/Transcricoes/{...} (transcricao).md   ← IMUTÁVEL (o registro)
   output literal do gravador, sem uma vírgula editada
```

O arquivo bruto original (`.vtt`, `.srt`, `.txt`, `.pdf`) é depositado **ao lado** do `.md`
transcrito. Isso resolve a tensão entre *"quero editar minhas notas"* e *"o registro precisa ser
inviolável"*.

---

## Quando disparar

- O usuário colou uma transcrição no chat.
- Um arquivo de transcrição apareceu em `06-Fontes-Raw/Transcricoes/`.
- O usuário diz: *"processa essa reunião"*, *"tive uma call com {alguém}"*,
  *"resume o que ficou dessa reunião"*, *"acabei de sair de uma reunião"*.
- Existe página em `12-Reunioes/` com `status: agendada` e data já passada.

---

## Condições que BLOQUEIAM a execução

| ID | Condição | Ação |
|----|----------|------|
| V-REU-01 | A transcrição não foi depositada em `06-Fontes-Raw/Transcricoes/` | **VETO** — deposite primeiro. Sem o literal imutável, a página curada perde valor probatório. |
| V-REU-02 | Já existe transcrição para esta reunião e o pedido é modificá-la | **VETO** — camada imutável. Se houve correção, deposite `{nome}-v2` ao lado. |
| V-REU-03 | Não dá para identificar a data da reunião | **VETO** — o nome canônico começa pela data. Pergunte. |
| V-REU-04 | Não dá para identificar nenhum participante | **VETO** — o fan-out fica sem âncora. Pergunte quem participou. |
| V-REU-05 | A "reunião" é na verdade uma conversa do usuário com o agente | **VETO** — isso é sessão, não reunião. Use `vault-tldr`. |
| V-REU-06 | O usuário pediu para omitir uma decisão ou fala da página curada | ⚠️ **Permitido na wiki, proibido na fonte.** A wiki é curada; a transcrição não se edita. Registre a omissão como escolha editorial. |

---

## Procedimento

### Passo 1 — Depositar o literal

Se a transcrição veio pelo chat, grave-a em
`06-Fontes-Raw/Transcricoes/YYYY-MM-DD - {Origem} - {Assunto} (transcricao).md`
sem editar nada. Se veio como arquivo, confirme que ele está lá.

### Passo 2 — Extrair 7 blocos

Leia a transcrição **inteira** e extraia:

1. **Participantes** — nome e, quando dito, papel/organização.
2. **Contexto** — por que a reunião aconteceu.
3. **Pontos principais** — o que foi discutido, em ordem de importância, não cronológica.
4. **Decisões** — o que ficou decidido e **por quê**.
5. **Próximas ações** — cada uma com dono e prazo.
6. **Entidades mencionadas** — organizações, projetos, produtos, processos.
7. **Informações novas sobre pessoas** — papel, preferência, contato, restrição.

Se algo foi discutido mas **não** decidido, registre como pergunta em aberto. É a informação que
mais se perde e a que mais dói perder.

### Passo 3 — Nomear o arquivo

Padrão:
```
YYYY-MM-DD - {Tipo} {Participantes principais} ({assunto curto}).md
```

Regras:
- máximo 4-5 "palavras" depois da data;
- use o nome da pessoa principal (não o do dono do vault);
- assunto curto = 1-2 palavras: a organização ou o tema central;
- **sem acentos no nome do arquivo** (o conteúdo é acentuado; o nome não).

Exemplos corretos:
- `2026-03-16 - Alinhamento Ana Ribeiro (revisao de escopo).md`
- `2026-03-12 - Kickoff Fornecedor Alfa (integracao).md`

Exemplos incorretos (evitar):
- `2026-03-16 - Alinhamento Ana Ribeiro e Bruno Salles sobre revisao de escopo e cronograma.md`
  ← longo demais
- `2026-03-16 - Reuniao rapida.md` ← genérico, não diz nada em seis meses
- `2026-03-16 - Impromptu Meeting.md` ← nome automático do gravador, sem informação

### Passo 4 — Escrever a página curada

Em `12-Reunioes/`, a partir de `00-Sistema/Templates/Reuniao.agent.md`. Preencha
`transcricao_link:` apontando para a fonte (em frontmatter, wikilink vai **entre aspas**).
Decisões em callout `> [!success]`. Action items no formato:

```markdown
- [ ] **[[Responsável]]** — {ação} 📅 YYYY-MM-DD ⏫
```

### Passo 5 — Fan-out automático, **sem perguntar**

Depois de salvar a página, execute — sem pedir permissão, avisando só no final:

| Alvo | Ação |
|---|---|
| `02-Pessoas/` | criar ou atualizar página de **cada participante**; acrescentar a reunião ao histórico e qualquer informação nova de papel/contato |
| `01-{Entidades}/` | atualizar as organizações mencionadas com o que a reunião revelou |
| camadas `03-`/`04-` | atualizar projetos, processos e produtos citados — inclusive mudanças de status e escopo |
| `05-Conhecimento/` | criar stub para conceito recorrente que ainda não tem página |
| páginas de trabalho existentes | atualizar o campo de próximo passo com o que a reunião definiu |
| `index.md` | acrescentar as páginas que nasceram |

Toda página tocada ganha `[[link para a reunião]]`, e a reunião lista as páginas tocadas.

O fan-out ser automático é deliberado: é o que faz o grafo se formar sozinho. Perguntar item a
item transforma uma operação de 30 segundos em cinco minutos de fricção, e o usuário para de usar.

### Passo 6 — Avisar o que mudou

```
✅ Reunião salva: [[2026-03-16 - Alinhamento Ana Ribeiro (revisao de escopo)]]
   transcrição: 06-Fontes-Raw/Transcricoes/... (imutável)

Fan-out automático:
   + [[Ana Ribeiro]]        criada — papel e contato registrados
   ~ [[Fornecedor Alfa]]    atualizada — novo prazo de integração
   ~ [[Projeto Migracao]]   atualizada — escopo reduzido, decisão linkada
   + [[Janela de Medicao]]  stub criado em 05-Conhecimento/

3 decisões · 5 ações com dono e prazo · 2 perguntas em aberto
```

---

## O que registrar no log

```markdown
## [YYYY-MM-DD] ingest | reunião — {assunto} ({participantes principais})

{1-2 frases sobre o que ficou}. Decisões: {N}. Ações: {N} com dono e prazo.
Páginas tocadas no fan-out ({N}): [[A]], [[B]], [[C]]…
Transcrição literal: `06-Fontes-Raw/Transcricoes/{arquivo}`.
Perguntas em aberto: {lista curta}.
```
