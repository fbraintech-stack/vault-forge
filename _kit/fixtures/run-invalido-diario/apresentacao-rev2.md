# Proposta do seu vault — revisão 2

Fechei a leitura. Antes de criar qualquer coisa, olha o que eu entendi e o que eu proponho — se estiver errado agora, é barato consertar.

## O que eu entendi de você

- Você trabalha como consultor PJ, 1 dia por semana, para o Grupo Aurora.
- O que chega até você toda semana: call semanal gravada com a Marina, mais documentos e planilhas no Drive.
- A pergunta que o vault precisa responder: "O que a gente combinou sobre isso?".
- Seu ritmo: segunda-feira o dia todo, com call de status pela manhã.

*(Se algum desses quatro estiver errado, me corrige agora — eles são a base de todo o resto.)*

## Como a gente vai saber que deu certo

- Em 14 dias após a montagem da estrutura: abrir o vault na segunda de manhã e ver, numa tela, o que ficou em aberto da semana anterior — em menos de 1 minuto até a lista.
- Em 14 dias após a montagem da estrutura: perguntar ao vault quem cuida do quê em cada uma das três empresas e receber resposta com link — em resposta correta na primeira tentativa.

*(É isso que eu vou usar pra dizer se o vault está funcionando ou se a gente precisa mexer.)*

## A estrutura que eu proponho

```
00-Sistema/                    a base do sistema
  Templates/
01-Empresas/                   "Instituto Aurora, Aurora Centro Integrado e Aurora…"
02-Pessoas/                    "Marina, que é a head, o Bruno…"
03-Operacoes/                  "automação interna"
  Processos/
  Gargalos/
  Automacoes/
04-Marketing-e-Lancamentos/    "os lançamentos de produto digital"
  Produtos/
  Lancamentos/
  Funis/
05-Conhecimento/               "eu preciso reler coisa de IA e…"
06-Fontes-Raw/                 a pasta do original, que ninguém edita
  Transcricoes/
  Docs-Cliente/
  Diversos/
07-Diario/                     vem junto com cadencia.gatilho
  Resumos/
10-Contrato-e-Metas/           "mais 5% do que faturar dos produtos…"
11-Inbox-Demandas/             "A Marina manda demanda que é praticamente…"
12-Reunioes/                   "Eu preparo pauta antes e depois preciso…"
```

## Por que cada peça está aí

| Peça | Está aí porque você disse |
|---|---|
| 01-Empresas/ | "Instituto Aurora, Aurora Centro Integrado e Aurora Livre são as empresas" |
| 02-Pessoas/ | "Marina, que é a head, o Bruno e a Clara" |
| 03-Operacoes/ | "automação interna" |
| 03-Operacoes/Processos/ | "mapeamento de processo" |
| 03-Operacoes/Gargalos/ | "aponto onde trava" |
| 03-Operacoes/Automacoes/ | "construo as automações" |
| 04-Marketing-e-Lancamentos/ | "os lançamentos de produto digital" |
| 04-Marketing-e-Lancamentos/Produtos/ | "a definição do produto" |
| 04-Marketing-e-Lancamentos/Lancamentos/ | "o plano do lançamento" |
| 04-Marketing-e-Lancamentos/Funis/ | "o desenho do funil" |
| 05-Conhecimento/ | "eu preciso reler coisa de IA e automação que eu estudei" |
| 06-Fontes-Raw/Transcricoes/ | "call gravada com a Marina" |
| 06-Fontes-Raw/Docs-Cliente/ | "ela manda documento e planilha no Drive" |
| 06-Fontes-Raw/Diversos/ | "de vez em quando um artigo que eu mesmo garimpo" |
| 10-Contrato-e-Metas/ | "mais 5% do que faturar dos produtos digitais que eu ajudar a montar" |
| 11-Inbox-Demandas/ | "A Marina manda demanda que é praticamente ordem" |
| 12-Reunioes/ | "Eu preparo pauta antes e depois preciso do que ficou decidido" |
| recurso do Obsidian "obsidian-git" | "quero sim que fique num repositório com histórico" |
| o ritmo (quando eu volto a falar com você) | "Meu dia de trabalho pra eles é segunda, o dia todo" |
| salvar cada versão com histórico | "quero sim que fique num repositório com histórico" |

*(Se você discordar de algum vínculo aí de cima, me fala — é mais fácil corrigir a ligação do que descobrir depois que a pasta não servia.)*

### O que vem junto

Você não pediu estas peças diretamente — elas nascem de outra que você pediu:

| Peça | Vem junto com |
|---|---|
| 07-Diario/ | cadencia.gatilho |
| 07-Diario/Resumos/ | o resumo periódico |
| tipo de página "empresa" | a pasta 01-Empresas/ |
| tipo de página "pessoa" | a pasta 02-Pessoas/ |
| tipo de página "processo" | a pasta 03-Operacoes/Processos/ |
| tipo de página "gargalo" | a pasta 03-Operacoes/Gargalos/ |
| tipo de página "automacao" | a pasta 03-Operacoes/Automacoes/ |
| tipo de página "produto" | a pasta 04-Marketing-e-Lancamentos/Produtos/ |
| tipo de página "lancamento" | a pasta 04-Marketing-e-Lancamentos/Lancamentos/ |
| tipo de página "funil" | a pasta 04-Marketing-e-Lancamentos/Funis/ |
| tipo de página "conceito" | a pasta 05-Conhecimento/ |
| tipo de página "resumo-semana" | o resumo periódico |
| tipo de página "meta" | a pasta 10-Contrato-e-Metas/ |
| tipo de página "demanda" | a pasta 11-Inbox-Demandas/ |
| tipo de página "reuniao" | a pasta 12-Reunioes/ |
| recurso do Obsidian "templater-obsidian" | os tipos de página |
| recurso do Obsidian "bases" | os tipos de página |
| recurso do Obsidian "calendar" | a pasta 07-Diario/ |
| comando *new | os tipos de página |
| comando capture_passiva | tipos[daily].secoes_do_corpo |
| comando *salva | o comando capture_passiva |
| comando *processa-inbox | o comando capture_passiva |
| comando *triar | a pasta 11-Inbox-Demandas/ |
| comando *resumo-semana | o resumo periódico |

### A base do sistema

Entra sempre, em qualquer vault, porque é o que faz o resto funcionar: 00-Sistema/, 00-Sistema/Templates/, 06-Fontes-Raw/, tipo de página "fonte", tipo de página "daily", comando *ingest, comando *query, comando *lint.

## O que vai ser automático

- *ingest: eu leio o arquivo, confirmo com você o que entendi, registro a fonte, atualizo as páginas afetadas, atualizo o índice e anoto no histórico.
- *query: eu abro o índice, leio as páginas relevantes, respondo dizendo de onde tirei, guardo a resposta se ela for valiosa e anoto no histórico.
- *lint: eu procuro contradições, procuro páginas soltas, confiro a fichinha do topo das notas, procuro informação velha e anoto o que achei no histórico.
- *new: eu confiro o tipo da página, aplico o modelo pronto e atualizo o índice.
- capture_passiva: eu percebo a decisão no meio da conversa, criar daily se ausente e anoto na caixa de entrada do dia.
- *salva: eu descubro que tipo de coisa é, escolho a pasta certa, criar daily se ausente, aplico o modelo pronto, atualizo o índice, anoto no histórico e te confirmo em uma frase.
- *processa-inbox: eu leio a caixa de entrada do dia, classifico item por item, te mostro o plano antes de executar, executo, marco como processado e anoto no histórico.
- *triar: eu classifico o peso do pedido, decido aceitar, negociar, rejeitar ou enfileirar, registro a decisão e anoto no histórico.
- *resumo-semana: eu leio o histórico da semana, monto o resumo e guardo na pasta de resumos.

## O que eu deixei DE FORA de propósito

- plugin quickadd — teto de 4 recursos para quem está começando no Obsidian.
- plugin kanban — você pediu pra tirar: 'tira o kanban, não vou usar board'.
- pasta Ideias/ — você levantou e depois disse que nunca fez isso — fica pronto pra ligar quando virar rotina.
- 08-Canvas/ — você não mencionou desenhar mapa ou diagrama.
- 09-Panoramas/ — melhor criar depois que houver massa de páginas para os painéis mostrarem algo.
- 03-Operacoes/Fluxos/, /Integracoes/, /Agentes-IA/ — você citou processo, gargalo e automação; essas três não apareceram.
- 06-Fontes-Raw/Artigos/ — artigo aparece de vez em quando; vai para Diversos até virar rotina.

*(Se quiser, eu incluo — mas eu recomendo começar sem. Pasta vazia dá a sensação de estar atrasado, e é o que mais faz vault ser abandonado.)*

## O que ficou pra decidir depois

- Confirmar se o resumo semanal deve rodar domingo à noite ou segunda de manhã antes da call — fica com Alex, até 2026-08-09.

**Números:** 11 pastas de primeiro nível (22 no total, contando as subpastas), 15 tipos de página, 4 recursos do Obsidian. Dá pra criar em 1 minuto.

*Uma observação: são 11 pastas no primeiro nível e eu costumo recomendar até 8. Não é erro, mas se quiser eu corto as menos usadas.*

**Você aprova assim, quer ajustar alguma coisa, ou quer que eu enxugue mais?**
