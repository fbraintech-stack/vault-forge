# 🔨 vault-forge

**Um kit para construir vaults Obsidian mantidos por IA — derivados de uma entrevista, não copiados de um molde.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Obsidian](https://img.shields.io/badge/Obsidian-%E2%89%A5%201.12-7c3aed)](https://obsidian.md)
[![pt-BR](https://img.shields.io/badge/docs-pt--BR-009c3b)](docs/pt-BR/)
[![English](https://img.shields.io/badge/docs-English-1e40af)](docs/en/)

> 🇬🇧 **English version:** [README.en.md](README.en.md)

---

## O problema

Você acumula transcrições de reunião, PDFs, documentos, áudios. Toda vez que precisa de uma
resposta, joga tudo num chat e espera que a IA encontre. Funciona uma vez. Na décima, você
está pagando para reler o mesmo material e recebendo respostas que contradizem as anteriores.

Wikis resolveriam isso — mas wikis humanas morrem. Ninguém tem disciplina para atualizar
quinze referências cruzadas depois de cada reunião.

## A ideia

Compile as fontes **uma vez** numa wiki interligada. Consulte a wiki, não as fontes.
E deixe a manutenção com quem não se entedia:

> *"LLMs don't get bored, don't forget to update a cross-reference, and can touch 15 files in one pass."*
> — Andrej Karpathy, [`llm-wiki.md`](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)

O padrão é dele. Este repositório acrescenta o que o blueprint não tem: **garantias que funcionam**.

---

## O que este kit faz de diferente

A internet está cheia de "templates de vault Obsidian". Eles falham pelo mesmo motivo:
entregam a árvore de pastas de outra pessoa. Você instala doze pastas, usa três, e abandona
no dia 12.

Aqui, **nada é copiado**. O agente conduz uma entrevista adaptativa — cada resposta decide
a próxima pergunta — e a estrutura é *derivada* do que você faz. As perguntas são sobre
**propósito e uso**, nunca sobre o que você já perdeu: quem monta o primeiro vault não tem
histórico de perda, e forçar esse diagnóstico só produz resposta inventada — que vira pasta errada.

| | Template comum | vault-forge |
|---|---|---|
| **Estrutura** | Fixa, copiada | Derivada de entrevista |
| **Imutabilidade das fontes** | Convenção ("não edite") | Git hook que bloqueia o commit |
| **Validação** | Nenhuma | 16 veto conditions + health-check com exit code |
| **Para quem foi escrito** | Humano lendo README | Agente de IA executando |
| **Prova de que funciona** | "Confie" | Teste do agente cego |

---

## Como usar

```bash
git clone https://github.com/fbraintech-stack/vault-forge.git
cd vault-forge
```

Abra o Claude Code (ou qualquer agente que leia `AGENTS.md`) na pasta e diga:

```
Leia o AGENTS.md e monte meu vault.
```

O agente vai te entrevistar sobre **para que o projeto existe e o que você precisa que o vault te
devolva** — não sobre o que já deu errado. Responda com honestidade, inclusive quando a resposta for
"eu não faço isso". São no máximo 12 perguntas, e cada uma existe porque muda alguma coisa na
estrutura final.

No fim, ele mostra a configuração proposta **amarrada ao que você disse** e espera aprovação
explícita. Só depois disso um único arquivo é criado.

---

## As quatro camadas

| Camada | Papel | Quem escreve | Mutabilidade |
|---|---|---|---|
| **Fontes brutas** | A verdade de origem | Você deposita | **Imutável** — protegida por git hook |
| **Wiki** | Conhecimento curado e interligado | O agente de IA | Reescrita livremente |
| **Schema** | As regras de operação | Vocês dois | Coevolução |
| **Diário** | O registro do trabalho: o que foi feito, o que foi decidido e **o que ficou pendente** | Vocês dois | Append durante o dia |

As quatro entram em **todo** vault gerado, inclusive no mínimo. O diário em especial não é opcional
nem é perguntado na entrevista: um vault não serve só para não perder dado — serve para organizar o
projeto, pesquisar e saber o que falta. Sem diário, o vault guarda o que se sabe mas não sabe o que
falta fazer.

**Regra de ouro:** quando fonte e wiki divergem, atualiza-se a **wiki**, registrando a divergência.
A fonte é o que foi dito — não o que deveria ter sido dito.

---

## ⚠️ Estado da tradução

A documentação (`docs/`) está em **português e inglês**. O **protocolo de entrevista**
(`interview/`) e os **blueprints** (`blueprints/`) — cerca de 4.900 linhas — existem **apenas em
português** nesta versão.

Isso não impede o uso: um agente de IA lê português sem dificuldade, e o `AGENTS.md` conduz o fluxo
nos dois idiomas. Mas um leitor humano que não fala português vai encontrar a peça central do kit
na língua errada. A tradução está planejada; contribuições são bem-vindas.

## O que tem aqui dentro

```
vault-forge/
├── AGENTS.md              ← porta de entrada do agente de IA
├── interview/             ← o protocolo de entrevista adaptativa
├── docs/pt-BR/            ← metodologia, arquitetura, operações, convenções,
│   └── en/                  stack, processo, vetos e armadilhas
├── templates/             ← templates de página + types.yaml (schema)
├── obsidian/              ← configuração canônica dos plugins
├── scripts/               ← git hooks, vault-doctor, utilitários
├── skills/                ← skills de operação do vault
└── blueprints/            ← perfis por arquétipo de uso
```

---

## Decisões de projeto que valem explicar

**Fluxo unidirecional.** Não existe volta de fase. Falha aborta o run e recomeça limpo.
Corrigir no meio produz vault híbrido — metade obedece um schema, metade obedece outro,
e a validação passa a mentir.

**Imutabilidade com porta de saída.** O git hook bloqueia alteração de fonte, mas prevê
migração legítima entre zonas, com registro. Veto sem porta de saída ensina o usuário a
desligar o veto — foi o que aconteceu no vault que serviu de referência, no dia em que o veto nasceu.

**Templates em duas variantes.** Macros de Templater só funcionam dentro do Obsidian.
Quando um agente cria a página, a macro é gravada literalmente e o frontmatter quebra.
Por isso cada template tem versão `.md` (humano) e `.agent.md` (agente).

**Bases em vez de Dataview.** Bases é core, declarativo e parseável. DataviewJS executa
JavaScript com acesso ao objeto `app` do Obsidian — num vault que ingere fontes externas,
isso é superfície de ataque, não conveniência.

**Stack enxuto por dado, não por gosto.** Plugins sem manutenção há mais de um ano ficaram
de fora, com o dado de última atualização documentado.

---

## Créditos

- **Arquitetura original:** [`llm-wiki.md`](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f), Andrej Karpathy (abr/2026)
- **Ancestral conceitual:** Vannevar Bush, *"As We May Think"* (1945)
- **Obsidian:** [obsidian.md](https://obsidian.md)

Construído a partir de um vault real em produção — dois meses de operação, algumas centenas
de páginas e uma auditoria adversarial que encontrou treze defeitos. Os defeitos viraram testes.

## Licença

MIT — veja [LICENSE](LICENSE).
