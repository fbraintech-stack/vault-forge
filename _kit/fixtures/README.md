# `_kit/fixtures/` — casos de teste do `validate-perfil.mjs`

Quatro runs completos, usados como bateria de regressão do validador.

> **As apresentações destas fixtures são GERADAS, nunca editadas à mão.**
> `apresentacao-rev2.md` de cada run é saída de
> `node _kit/bin/render-apresentacao.mjs --run <fixture> --rev 2`. Uma fixture com
> apresentação autoral passaria no `C-P10` (que compara o arquivo com o `sha256` selado) e
> ainda assim **reprovaria na comparação nº 2 da §10.6** — `sha256(render(contrato)) ==
> apresentacao.sha256` —, ou seja: seria um exemplo verde que não significa nada, dentro do
> repositório que existe para denunciar exatamente isso. Ver
> [Regenerar a apresentação](#regenerar-a-apresentação-quando-o-contrato-mudar).

> **Caso fictício.** Todos os dados são inventados (dono "Alex", cliente "Grupo Aurora",
> pessoas "Marina", "Bruno", "Clara", produto "Órbita", caminho `C:/Users/alex/vaults/grupo-aurora`).
> **Nenhum dado identificável de cliente real** aparece aqui. A estrutura é a do exemplo
> canônico da §6.4/§7.4 do protocolo; só os nomes próprios foram trocados.

| Fixture | Exit | Check que falha | Como foi construída |
|---|---|---|---|
| `run-valido/` | 0 | — (1 aviso intencional em C-P02) | Exemplo canônico da §6.4, anonimizado. |
| `run-invalido-citacao/` | 1 | **C-P09** | Cópia da válida com `pastas[01-Empresas/].origem.citacao` trocada por um texto que **não** é substring de nenhuma `resposta_literal`. Hashes reselados para que só C-P09 falhe. |
| `run-invalido-hash/` | 1 | **C-P10** | Cópia da válida com `historico[2].objeto_aprovado.sha256` corrompido. O contrato está intacto: o que quebra é o vínculo aprovação↔contrato. |
| `run-invalido-densidade/` | 1 | **C-P20** | Cópia da válida com os 14 tipos `derivado` reclassificados como `default` → densidade 0,33 > 0,30 com contrato em `modo: completo`. Hashes reselados. |

## O aviso intencional da `run-valido`

`C-P02` reporta **11 pastas de 1º nível: dentro do teto (12), acima do alvo (8)**.
É pedagógico e está previsto na §7.4: **o teto bloqueia, o alvo aconselha**. Um gabarito
perfeito em todos os eixos ensinaria que estrutura cheia é o normal — que é justamente o
que o kit combate. O aviso também dá ao agente a munição para oferecer a terceira via na
confirmação ("quer que eu enxugue mais?").

## Conferência contra o `EXAMPLE.md` (protocolo v2.1)

A `run-valido/` é a versão anonimizada do exemplo canônico. Os `derivados` do relatório batem
com os do [`EXAMPLE.md`](../../interview/EXAMPLE.md) §6, item a item:

| Derivado | EXAMPLE.md | fixture |
|---|---|---|
| `perguntas_descoberta` / `perguntas_ajuste` | 16 / 1 | 16 / 1 |
| `pastas_primeiro_nivel` (alvo 8, teto 12) | 11 | 11 |
| `tipos` / `plugins` | 15 / 4 | 15 / 4 |
| `componentes_avaliaveis` | **43** | **43** — 19 pastas + 14 tipos + 4 plugins + 6 operações, com `origem.tipo != obrigatorio` |
| `componentes_default` / `densidade_default` | 0 / 0,0 | 0 / 0,0 |
| `excluidos[]` | **7** (contrato é a `revisao: 2`, posterior ao loop) | **7** |
| `duracao_min` | 39 | **38** — ver abaixo |

**A única divergência é `duracao_min`.** O documento publica `39`; a transcrição da fixture vai de
`14:01:10` a `14:38:40`, ou seja 37,5 min → **38**. O `EXAMPLE.md` **não publica timestamps**, então
o `39` não é conferível contra dado nenhum: é um número escrito à mão. **O errado é o documento** —
mexer na transcrição para o `39` fechar seria fabricar dado para caber em texto, exatamente o
inverso do que este kit defende. Correção pendente: `39` → `38` no `EXAMPLE.md` §6.

### Os dois `excluidos[]` com `ajuste_n`

`plugin kanban` é **`removido_a_pedido`** com `ajuste_n: 1` — Rafael pediu para tirar. Ele cairia
pelo teto de 4 plugins de qualquer forma, mas o **motivo específico prevalece sobre o genérico**:
o que a pessoa lê na confirmação é a fala dela, não uma regra de teto que ela não invocou.
`pasta Ideias/` é `pedido_sem_rotina` com `ajuste_n: 2`. O C-P23 exige que os dois `ajuste_n`
resolvam para linhas reais do `ajustes.jsonl`.

## Regenerar a apresentação quando o contrato mudar

`apresentacao-rev<N>.md` é uma **projeção** do `02-contrato.yaml`. Mexeu no contrato, a
apresentação está velha — e o duplo hash existe justamente para não deixar isso passar.
Nunca edite o `.md`: regenere.

```bash
node _kit/bin/render-apresentacao.mjs --run _kit/fixtures/run-valido --rev 2
node _kit/fixtures/selar-hashes.cjs   _kit/fixtures/run-valido
```

```powershell
node _kit\bin\render-apresentacao.mjs --run _kit\fixtures\run-valido --rev 2
node _kit\fixtures\selar-hashes.cjs   _kit\fixtures\run-valido
```

O `--rev 2` é explícito de propósito: sem ele, o render se recusa a sobrescrever uma
apresentação já existente com conteúdo diferente (§10.6 manda gerar revisão nova, não editar a
que o humano já viu) e pula para `rev3`. Nas fixtures, o que se quer é justamente regravar a
`rev2`, que é a `aprovacao_vigente`.

### ⚠️ Exceção: `run-invalido-hash/`

Nesta fixture o `selar-hashes.cjs` **não pode ser usado**: ele conserta os três hashes,
inclusive o `objeto_aprovado.sha256` corrompido — que é o defeito que a fixture existe para
testar. Regenere a apresentação e resele **só** o hash dela:

```bash
node _kit/bin/render-apresentacao.mjs --run _kit/fixtures/run-invalido-hash --rev 2
# depois, substituir APENAS o sha256 que segue `arquivo: "apresentacao-rev2.md"`
# em 03-aprovacao.yaml. O sha256 do 02-contrato.yaml continua sendo o sentinela
# 0000…0001, senão a fixture perde o propósito.
```

Depois de qualquer regeneração, confira que **cada fixture ainda falha por um motivo só**:

```bash
for f in run-valido run-invalido-citacao run-invalido-hash run-invalido-densidade; do
  node _kit/bin/validate-perfil.mjs --run "_kit/fixtures/$f" --json \
    | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{
        const v=JSON.parse(s);
        console.log(process.argv[1], '->', v.veredito,
          '| bloqueios:', v.resultados.filter(x=>x.status==='bloqueia').map(x=>x.id).join(',')||'nenhum');
      })" "$f"
done
```

Duas fixtures falhando pelo mesmo check, ou uma falhando por dois, significa que o reselo
vazou: conserte até isolar. Fixture que falha por dois motivos não diagnostica nada.

---

## Reselar hashes depois de editar uma fixture

Qualquer edição em `02-contrato.yaml` ou `apresentacao-rev2.md` invalida o duplo hash
(é exatamente o ponto do C-P10). Para regravar os hashes de uma fixture que deve passar:

```bash
node _kit/fixtures/selar-hashes.cjs _kit/fixtures/run-valido
```

```powershell
node _kit\fixtures\selar-hashes.cjs _kit\fixtures\run-valido
```

A ordem importa: o hash da entrevista entra no contrato **antes** de o hash do contrato
entrar na aprovação. O script já faz nessa ordem.

E a ordem completa é: **render primeiro, reselo depois**. O `selar-hashes.cjs` grava o hash do
`apresentacao-rev2.md` que estiver no disco — se você reselar antes de regenerar, sela o texto
velho e o `C-P10` passa a mentir.

⚠️ Não rode este script em `run-invalido-hash/` — veja a exceção acima.

## Observações

`apresentacao-rev1.md` é citada no histórico da rodada 1 mas não está no diretório: o
validador só confere a apresentação da `aprovacao_vigente` (rodada 2), que é a que autoriza
construir. Rodadas anteriores ficam no histórico como registro do loop.

**Nenhum `03-aprovacao.yaml` tem `aprovado_pelo_humano`.** O campo foi **removido** do kit na
v2.1 — não rebaixado a "flag de conveniência", não renomeado. O controle é o hash: quem quer
saber se foi aprovado lê `historico[aprovacao_vigente].resposta_humana.classificacao` e confere
os dois `sha256`. O `C-P10` **bloqueia** se a chave reaparecer em qualquer run.
