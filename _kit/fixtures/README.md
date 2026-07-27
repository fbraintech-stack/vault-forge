# `_kit/fixtures/` — casos de teste do `validate-perfil.mjs`

Dez runs completos, no schema **v3.1**, usados como bateria de regressão do validador.

> **Caso fictício.** Todos os dados são inventados (dono "Alex", cliente "Grupo Aurora",
> pessoas "Marina", "Bruno", "Clara", produto "Órbita", caminho `C:/Users/alex/vaults/grupo-aurora`).
> **Nenhum dado identificável de cliente real** aparece aqui. A estrutura é a do exemplo
> canônico do protocolo; só os nomes próprios foram trocados.

| Fixture | Exit | Check que falha | O que quebra na vida real | Mutação sobre a positiva |
|---|---|---|---|---|
| `run-valido-v3/` | **0** | — (2 avisos intencionais: C-P02 e C-P21) | — | — é a positiva |
| `run-invalido-cobertura/` | 1 | **C-P19** | A entrevista não acabou e ninguém percebe: o check roda primeiro e governa todos os outros | Linha `A3` (n=12) removida da transcrição → 2 perguntas de ramo contra o mínimo 3 do arquétipo A. **Nenhum componente citava n=12** |
| `run-invalido-sensivel/` | 1 | **C-P07** | **Dano irreversível:** dado identificável vai para nuvem ou repositório indevido | `sensibilidade.dado_sensivel: false → true`, com `sync_nuvem_permitido` ainda `true` (VETO-16) |
| `run-invalido-origem/` | 1 | **C-P17** | O vault nasce corrompido: página semeada com conteúdo saído da memória do modelo | `seed.paginas[reuniao].conteudo_origem: vazio → modelo` (VETO-7) |
| `run-invalido-citacao/` | 1 | **C-P09** | Componente sem lastro na fala da pessoa — vault de outra pessoa | `pastas[01-Empresas/].origem.citacao` trocada por texto que não é substring de nenhuma `resposta_literal` |
| `run-invalido-hash/` | 1 | **C-P10** | Constrói-se o que não foi aprovado | `historico[2].objeto_aprovado.sha256` corrompido para o sentinela `0000…0001`. Contrato intacto |
| `run-invalido-densidade/` | 1 | **C-P20** | Vault majoritariamente inferido com aparência de personalizado | Os 13 tipos `derivado` reclassificados como `default` → densidade 0,32 com `modo: completo` |
| `run-invalido-diario/` | 1 | **C-P08** | O diário vira opcional e o vault perde a única camada que responde "o que falta fazer?" | `pastas[07-Diario/].origem` vira `derivado` |
| `run-invalido-plugins/` | 1 | **C-P06** | Iniciante recebe 6 plugins e abandona | `quickadd` e `obsidian-kanban` acrescentados (5º e 6º) com `origem` e `config` **válidas**, e removidos de `excluidos[]` |
| `run-invalido-porsessao/` | 1 | **C-P25** | `por_sessao` vira rótulo e o Obsidian gera ~30 notas vazias por mês | `plugins[calendar].config.auto_create` de `false` para `true`, com `diario.ritmo: por_sessao` intacto |

**Cada fixture falha por UM motivo.** Fixture que falha por dois não diagnostica nada — é o
critério que governa toda mutação daqui, e o `conferir-bateria.mjs` acusa quando alguma passa a
falhar por dois.

## ⚠️ O que esta bateria NÃO cobre

Dez fixtures verdes provam que os checks **não quebram quando tudo está certo**. Só as nove
negativas provam que algum check **funciona**. A diferença importa: um check implementado como
`return ok()` passaria na bateria inteira sem levantar suspeita — por isso esta lista existe, e
por isso ela precisa encolher.

| Situação | Checks | Quantos |
|---|---|---|
| **Têm fixture que os faz BLOQUEAR** | C-P06, C-P07, C-P08, C-P09, C-P10, C-P17, C-P19, C-P20, C-P25 | **9 de 25** |
| Exercitados só na direção **aviso** (nunca bloqueando) | C-P02, C-P21 | 2 |
| **Só aparecem como `ok`** — ninguém provou que eles reprovam | C-P01, C-P03, C-P04, C-P05, C-P11, C-P12, C-P13, C-P14, C-P15, C-P16, C-P18, C-P22, C-P23, C-P24 | **14** |

Os 9 cobertos foram escolhidos pelo critério **"o que acontece quando este check falha em
silêncio"**, não por ordem numérica: C-P19 governa todos os outros; C-P07 é o único cujo dano é
irreversível; C-P17 corrompe o vault no nascimento; C-P08, C-P10 e C-P25 defendem invariantes que
o kit inteiro assume verdadeiras.

Conferir esta lista a qualquer momento, direto dos `esperado.json` (não da prosa acima):

```bash
node -e '
const fs=require("node:fs");
const dirs=fs.readdirSync("_kit/fixtures").filter(d=>d.startsWith("run-"));
const bloq=new Set(), avis=new Set(), todos=new Set();
for(const d of dirs){ const e=JSON.parse(fs.readFileSync("_kit/fixtures/"+d+"/esperado.json","utf8"));
  Object.keys(e.status_por_check).forEach(k=>todos.add(k));
  if(e.check_alvo) bloq.add(e.check_alvo); (e.avisos_esperados||[]).forEach(a=>avis.add(a)); }
const ord=s=>[...s].sort((a,b)=>Number(a.slice(3))-Number(b.slice(3)));
console.log("bloqueiam:",ord(bloq).join(", "));
console.log("so aviso:",ord(avis).join(", "));
console.log("so ok:",ord([...todos].filter(c=>!bloq.has(c)&&!avis.has(c))).join(", "));'
```

> **As apresentações são GERADAS, nunca editadas à mão.** `apresentacao-rev2.md` de cada run é
> saída de `node _kit/bin/render-apresentacao.mjs --run <fixture> --rev 2`. Uma fixture com
> apresentação autoral passaria no `C-P10` (que compara o arquivo com o `sha256` selado) e ainda
> assim reprovaria na comparação nº 2 da §10.6 — `sha256(render(contrato)) == apresentacao.sha256`
> —, ou seja: um exemplo verde que não significa nada, dentro do repositório que existe para
> denunciar isso.

## Os dois avisos intencionais da `run-valido-v3`

| Aviso | O que diz | Por que fica |
|---|---|---|
| `C-P02` | 11 pastas de 1º nível: dentro do teto (12), acima do alvo (8) | **O teto bloqueia, o alvo aconselha.** Gabarito perfeito em todos os eixos ensinaria que estrutura cheia é o normal — o que o kit combate |
| `C-P21` | 12/12 perguntas de descoberta: no teto, acima do alvo (9) | A mesma lição sobre o orçamento de perguntas |

Os dois também dão ao agente a munição para oferecer a terceira via na confirmação
("quer que eu enxugue mais?"). Um `esperado.json` com `avisos: 0` seria pior.

## `esperado.json` — o que separa "rodou" de "rodou e deu o que devia"

**Todas as dez** trazem um `esperado.json` com `check_alvo`, `mutacao`, exit code, veredito,
resumo, os 25 status por check e os 15 `derivados`. Antes, só a positiva tinha: o que fixava qual
check devia falhar em cada negativa era **prosa neste README** — e prosa não é executável.

Rodar a bateria inteira e conferir tudo, campo a campo:

```bash
node _kit/fixtures/conferir-bateria.mjs
```

```powershell
node _kit\fixtures\conferir-bateria.mjs
```

Ele compara exit code, veredito, `modo_resultante`, resumo, os 25 status e todos os `derivados`;
acusa quando os bloqueios reais divergem do `check_alvo`; e falha explicitamente se alguma fixture
passar a bloquear por **mais de um** check. Exit `0` = todas conferem, `1` = alguma divergiu,
`2` = fixture ou `esperado.json` ausente. Aceita nomes soltos: `node _kit/fixtures/conferir-bateria.mjs run-invalido-hash`.

**Política de atualização.** Alterar um `esperado.json` exige, na mesma mudança: (1) o ID do check
cujo comportamento mudou; (2) a seção do protocolo que autorizou; (3) se é correção de bug do
binário ou mudança de regra. Sem os três, a alteração é **rejeitada** — senão o `esperado.json`
vira o mesmo problema um nível acima: um verde que se ajusta ao que saiu.

> **Como estes arquivos foram gerados.** O contrato de cada fixture — `check_alvo`, exit code e
> avisos esperados — foi **escrito à mão**; o gerador só gravou o arquivo depois de a saída real
> bater com esse contrato. O resto dos campos (derivados, status dos outros 24 checks) foi
> registrado da execução. Gerar tudo a partir do que saiu teria produzido um espelho, não um teste.

## O que a v3.1 mudou nas fixtures

| Antes (v2.1) | Agora (v3.1) |
|---|---|
| `dores[]` com `D1` | **`funcoes[]`** com `F-FAZER` (rank 1), `F-ORG`, `F-PESQ`, `F-CONT` |
| `cadencia.daily_notes: true` | campo **removido**; bloco **`diario{}`** no testemunho, com `ritmo: por_sessao` e 4 seções |
| 16 perguntas de descoberta | **12** (a P2 densa absorveu a antiga A4; a A5 foi eliminada) |
| IDs `P0.1…P0.7` | **`P1…P7`** |
| 1 critério de sucesso, ligado a uma dor | **2**, ligados a `funcoes[].id` — o da função `rank: 1` é obrigatório |
| `schema_versao: "2.0"` | **`"3.0"`** |
| 43 componentes avaliáveis | **41** — `07-Diario/` e o tipo `daily` viraram núcleo e saíram do denominador |

### O diário é núcleo, não escolha (`R-OBR-08`)

Em todos os contratos, `07-Diario/` e o tipo `daily` têm `origem: {tipo: obrigatorio}` — sem
`citacao`, sem `pergunta_id`, sem `confianca`. Perguntar ao humano se ele quer diário é a mesma
coisa que perguntar se ele quer `06-Fontes-Raw/`. A entrevista descobre **o que precisa estar** no
diário (as seções, pela P6) e **com que ritmo** (`diario.ritmo`), nunca se ele existe.

### `por_sessao` é mecanismo, não rótulo

`ritmo: por_sessao` só significa alguma coisa porque três coisas mudam de verdade:
`calendar.auto_create: false` e o passo `criar_daily_se_ausente` no `fluxo[]` de `capture_passiva`
**e** de `*salva`. É o que cumpre a promessa de não gerar ~30 notas vazias num mês sem trabalho —
e é o que a `run-invalido-porsessao/` testa, mudando **só o booleano**.

### Os dois `excluidos[]` com `ajuste_n`

`plugin kanban` é **`removido_a_pedido`** com `ajuste_n: 1` — o humano pediu para tirar. Ele cairia
pelo teto de 4 plugins de qualquer forma, mas o **motivo específico prevalece sobre o genérico**:
o que a pessoa lê na confirmação é a fala dela, não uma regra de teto que ela não invocou.
`pasta Ideias/` é `pedido_sem_rotina` com `ajuste_n: 2`. O `C-P23` exige que os dois resolvam para
linhas reais do `ajustes.jsonl`.

### Sem `aprovado_pelo_humano`

Nenhum `03-aprovacao.yaml` tem a chave. Ela foi **removida** do kit — não rebaixada a "flag de
conveniência", não renomeada. O controle é o hash: quem quer saber se foi aprovado lê
`historico[aprovacao_vigente].resposta_humana.classificacao` e confere os dois `sha256`. O `C-P10`
**bloqueia** se ela reaparecer.

---

## Rodar a bateria

O jeito certo é o `conferir-bateria.mjs`, que roda as dez **e** confere cada uma contra o seu
`esperado.json` (Windows e Unix, mesmo comando):

```bash
node _kit/fixtures/conferir-bateria.mjs
```

Só os exit codes, sem a conferência:

```bash
for f in run-valido-v3 run-invalido-cobertura run-invalido-citacao run-invalido-hash \
         run-invalido-densidade run-invalido-diario run-invalido-plugins \
         run-invalido-porsessao run-invalido-sensivel run-invalido-origem; do
  node _kit/bin/validate-perfil.mjs --run "_kit/fixtures/$f" > /dev/null 2>&1
  echo "$f -> exit $?"
done
```

```powershell
'run-valido-v3','run-invalido-cobertura','run-invalido-citacao','run-invalido-hash',
'run-invalido-densidade','run-invalido-diario','run-invalido-plugins',
'run-invalido-porsessao','run-invalido-sensivel','run-invalido-origem' | ForEach-Object {
  node _kit\bin\validate-perfil.mjs --run "_kit\fixtures\$_" | Out-Null
  "$_ -> exit $LASTEXITCODE"
}
```

---

## Regenerar a apresentação quando o contrato mudar

`apresentacao-rev<N>.md` é uma **projeção** do `02-contrato.yaml`. Mexeu no contrato, a
apresentação está velha — e o duplo hash existe justamente para não deixar isso passar.
Nunca edite o `.md`: regenere.

```bash
node _kit/bin/render-apresentacao.mjs --run _kit/fixtures/run-valido-v3 --rev 2
node _kit/fixtures/selar-hashes.cjs   _kit/fixtures/run-valido-v3
```

```powershell
node _kit\bin\render-apresentacao.mjs --run _kit\fixtures\run-valido-v3 --rev 2
node _kit\fixtures\selar-hashes.cjs   _kit\fixtures\run-valido-v3
```

**A ordem importa: render primeiro, reselo depois.** O `selar-hashes.cjs` grava o hash do
`apresentacao-rev2.md` que estiver no disco — reselar antes de regenerar sela o texto velho e o
`C-P10` passa a mentir. O `--rev 2` é explícito de propósito: sem ele, o render se recusa a
sobrescrever uma apresentação já existente com conteúdo diferente (§10.6 manda gerar revisão nova,
não editar a que o humano já viu) e pula para `rev3`.

### ⚠️ Exceção: `run-invalido-hash/`

Nesta fixture o `selar-hashes.cjs` **não pode ser usado**: ele conserta os três hashes, inclusive
o `objeto_aprovado.sha256` corrompido — que é o defeito que a fixture existe para testar. Regenere
a apresentação e resele **só** o hash dela, deixando o `sha256` do contrato aprovado no sentinela
`0000…0001`.

### Três armadilhas de mutação

1. **Plugins sem `config` tipada** disparam o `C-P15` junto com o `C-P06`, e a fixture deixa de ser
   diagnóstica. Config válida é obrigatória.
2. **`deriva_de` que não resolve** dispara o `C-P09` junto. Na `run-invalido-diario/`, o
   `deriva_de: "cadencia.gatilho"` resolve — de propósito.
3. **Toda edição exige reselo**, senão o `C-P10` dispara e mascara o check-alvo. Exceção: nunca
   rodar o selador em `run-invalido-hash/`.

---

## `_aposentadas-v2.1/` — as quatro fixtures antigas

`run-valido/`, `run-invalido-citacao/`, `run-invalido-hash/` e `run-invalido-densidade/` na forma
v2.1 foram **aposentadas, não apagadas**. Estão preservadas em `_aposentadas-v2.1/` para leitura.

**Por quê.** Elas eram a bateria de regressão da **v2.1**. Com o `validate-perfil.mjs` sincronizado
com a v3.1, elas param todas no `C-P19` (`campos obrigatorios de 01-entrevista.yaml vazios:
funcoes, diario.ritmo`) e os outros 24 checks saem como `nao_executado` — não porque o binário
regrediu, mas porque o artefato é de outra versão do protocolo. Bateria que só sabe falhar não
testa nada e ensina a ignorar vermelho.

**Não eram migráveis campo a campo**, e é por isso que a substituição foi por fixture nova: a v3.1
tem 12 perguntas contra 16, e duas delas — **P3** (as quatro funções) e **P6** (as seções do
diário) — não existem na transcrição v2.1. `funcoes[]` e `diario.secoes[]` entrariam **sem lastro
na transcrição**, que é exatamente o defeito que o `C-P09` existe para pegar.

**Quando apagar de vez:** quando o suporte a `P0.1…P0.7` sair do `validate-perfil.mjs` (ver a
dívida registrada no [`../bin/README.md`](../bin/README.md)). Até lá elas são a única referência de
como era um run v2.1.
