# AGENTS.md — Leia este arquivo primeiro

> **Você é um agente de IA.** Alguém clonou este repositório e pediu para montar um vault.
> Este arquivo é o seu roteiro. Siga-o na ordem. Não improvise.
>
> *You are an AI agent. Someone cloned this repository and asked you to build a vault.
> This file is your runbook. Follow it in order. Do not improvise.*
> *(English documentation: [`docs/en/`](docs/en/) · [`README.en.md`](README.en.md))*

---

## 0. O que este repositório faz

Ele constrói um **vault Obsidian mantido por LLM** — uma wiki interligada que um agente
de IA escreve e mantém, alimentada por fontes que um humano deposita e nunca são alteradas.

O padrão vem do gist [`llm-wiki.md`](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
de Andrej Karpathy (abr/2026), com ancestral conceitual em Vannevar Bush, *"As We May Think"* (1945).
Este kit acrescenta ao blueprint original a camada que ele não tem: **garantias executáveis**.

**A ideia em uma frase:** em vez de fazer RAG a cada pergunta, compile as fontes **uma vez**
numa wiki interligada e consulte a wiki. Ela é um artefato persistente que acumula valor.

**Por que funciona agora e não funcionava antes:** wikis humanas morrem por custo de manutenção.
LLMs não se entediam, não esquecem de atualizar uma referência cruzada e tocam 15 arquivos numa passada.

---

## 1. A regra que você não pode quebrar

> **Não copie a estrutura de exemplo. Derive a estrutura da entrevista.**

Este é o erro nº 1 e o mais fácil de cometer. Todo exemplo neste repositório é **ilustração**,
nunca gabarito. Um vault com doze pastas que ninguém pediu é abandonado no dia 12.

Se você se pegar criando pasta porque "o modelo tem", **pare**. Volte à entrevista.

---

## 2. O caminho, em ordem

| Fase | O que fazer | Documento |
|---|---|---|
| **F0** | Pré-voo: checar Obsidian ≥ 1.12, git instalado, permissão de escrita | [`docs/pt-BR/06-processo-de-setup.md`](docs/pt-BR/06-processo-de-setup.md) |
| **F1** | **Entrevista adaptativa** — descobrir o uso real | [`interview/PROTOCOL.pt-BR.md`](interview/PROTOCOL.pt-BR.md) |
| **F2** | Contrato: apresentar a configuração e obter aprovação registrada | idem F1 |
| **F3** | Esqueleto: criar as pastas derivadas da entrevista | [`docs/pt-BR/02-arquitetura.md`](docs/pt-BR/02-arquitetura.md) |
| **F4** | Schema: gerar o `AGENTS.md` e o `types.yaml` do vault | [`templates/`](templates/) |
| **F5** | Enforcement: instalar o git hook de imutabilidade | [`scripts/githooks/`](scripts/githooks/) |
| **F6** | Interface: instalar e configurar os plugins | [`obsidian/`](obsidian/) |
| **F7** | Seed: criar as primeiras páginas reais e ingerir a primeira fonte | [`docs/pt-BR/03-operacoes.md`](docs/pt-BR/03-operacoes.md) |
| **F8** | Aceite: rodar o `vault-doctor` e o teste do agente cego | [`docs/pt-BR/07-vetos-e-gates.md`](docs/pt-BR/07-vetos-e-gates.md) |

**O fluxo é unidirecional.** Não existe volta de fase. Se algo falhar, o run é abortado e
recomeça com `run_id` novo — nunca "corrige e continua". A partir da F2 (contrato aprovado),
mudar a taxonomia produz um vault híbrido em que metade obedece um schema e metade obedece outro,
e o lint passa a mentir.

Cada execução vive em `_kit/runs/<run_id>/`.

---

## 3. Antes de escrever qualquer arquivo

Confira, nesta ordem:

1. A entrevista terminou e produziu o perfil YAML? *Se não → volte à F1.*
2. O humano aprovou explicitamente, e a aprovação está registrada com hash? *Se não → você não tem autorização.*
3. O que você vai construir tem o mesmo hash do que foi mostrado a ele? *Se divergiu → pare e mostre de novo.*
4. Existe git no diretório de destino? *Se não → inicialize antes.*

**Nenhum `mkdir` acontece antes desses quatro itens.**

---

## 4. As quatro camadas (o modelo)

| Camada | Papel | Quem escreve | Mutabilidade |
|---|---|---|---|
| **Fontes brutas** | A verdade de origem: transcrições, PDFs, documentos | O humano deposita | **Imutável** — protegida por git hook |
| **Wiki** | O conhecimento curado e interligado | O agente de IA | Reescrita livremente |
| **Schema** | As regras de operação (`AGENTS.md` + `types.yaml`) | Humano e agente, em conjunto | Coevolução |
| **Diário** (`07-Diario/`) | O registro do trabalho: o que foi feito, o que foi decidido, **o que ficou pendente** e as páginas tocadas | Humano e agente | Append durante o dia |

**As quatro são núcleo.** Nenhuma é derivada da entrevista. O diário entra em todo vault, inclusive
no mínimo: a entrevista descobre **o que precisa estar nele** e **com que ritmo**, nunca se ele existe.

**Regra de ouro:** quando a fonte e a wiki divergem, **atualize a wiki** e registre a divergência.
A fonte é intocável. Não a "corrija" — ela é o que foi dito, não o que deveria ter sido dito.

---

## 5. Quando algo der errado

| Situação | O que fazer |
|---|---|
| O humano não respondeu o suficiente | Entregue o **vault mínimo** (3 pastas). Não invente o resto. |
| Você não sabe um dado | **Pergunte.** Nunca preencha por plausibilidade — é o modo de falha nº 2 deste kit. |
| A entrevista foi abandonada | Estado `SUSPENSO`, validade 7 dias. Na retomada, devolva um resumo de 3 linhas antes de continuar. |
| O hook bloqueou uma operação legítima | Use a porta de saída auditada. **Nunca** `--no-verify` sem registro. |
| O `vault-doctor` reprovou | Corrija e rode de novo. Vault que não passa no doctor não é entregue. |

---

## 6. Documentação completa

- **Metodologia e modelo conceitual** → [`docs/pt-BR/01-metodologia.md`](docs/pt-BR/01-metodologia.md)
- **Arquitetura de pastas** → [`docs/pt-BR/02-arquitetura.md`](docs/pt-BR/02-arquitetura.md)
- **Operações canônicas** (ingest, query, lint, save…) → [`docs/pt-BR/03-operacoes.md`](docs/pt-BR/03-operacoes.md)
- **Convenções** (nomes, datas, links, tags, log) → [`docs/pt-BR/04-convencoes.md`](docs/pt-BR/04-convencoes.md)
- **Stack e plugins** → [`docs/pt-BR/05-stack-e-plugins.md`](docs/pt-BR/05-stack-e-plugins.md)
- **Processo de setup** → [`docs/pt-BR/06-processo-de-setup.md`](docs/pt-BR/06-processo-de-setup.md)
- **Vetos e gates** → [`docs/pt-BR/07-vetos-e-gates.md`](docs/pt-BR/07-vetos-e-gates.md)
- **Armadilhas conhecidas** → [`docs/pt-BR/08-armadilhas.md`](docs/pt-BR/08-armadilhas.md)

**Skills** disponíveis em [`skills/`](skills/) · **Templates** em [`templates/`](templates/) ·
**Configuração do Obsidian** em [`obsidian/`](obsidian/) · **Scripts** em [`scripts/`](scripts/)

---

## 7. O teste final

Antes de dizer que terminou, aplique o **teste do agente cego**:

> Um segundo agente, sem nenhum histórico desta conversa, lendo apenas o `AGENTS.md`
> que você gerou dentro do vault, consegue executar uma operação canônica **sem fazer perguntas**?

Se a resposta é não, o vault não está pronto — por mais bonito que esteja.
