#!/usr/bin/env node
/**
 * render-apresentacao.mjs — render da apresentacao da F2 do Memex Vault Kit
 *
 * Gera `apresentacao-rev<N>.md`: o texto EXATO que sera exibido ao humano no gate de
 * aprovacao (§10.2 do PROTOCOL). O documento e uma PROJECAO do 02-contrato.yaml em
 * linguagem humana — nunca escrito a mao, nunca reescrito depois de apresentado.
 *
 * O render e DETERMINISTICO: mesmo contrato + mesmo testemunho + mesma revisao =>
 * o mesmo byte de saida. E isso que faz o duplo hash (§10.6) significar alguma coisa:
 * sha256(render(contrato)) == apresentacao.sha256 registrada na aprovacao.
 * Por isso aqui NAO existe timestamp, ordenacao instavel nem aleatoriedade.
 *
 * Le tambem o 01-entrevista.yaml (testemunho) — o bloco "O que eu entendi de voce" e o
 * criterio de sucesso vivem la — e confere `gerado_de_sha256` contra o testemunho no
 * disco. Testemunho mudado depois da derivacao = contrato em drift = exit 1.
 *
 * Node >= 18. ESM puro. Zero dependencias externas. Sem rede.
 * O parser de YAML e o mesmo do validador (importado de ./validate-perfil.mjs).
 *
 * Uso:
 *   node _kit/bin/render-apresentacao.mjs --run _kit/runs/<run_id> [--rev N] [--stdout] [--hash-only]
 *
 * Exit codes:
 *   0 = apresentacao gerada
 *   1 = contrato (ou testemunho) invalido/incompleto — nao da para renderizar
 *   2 = erro de uso, diretorio/arquivo ausente ou falha de execucao
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

import { parseYaml } from './validate-perfil.mjs';

export const RENDERER_VERSION = '2.0.0';

/* ------------------------------------------------------------------ *
 * 1. Tabelas do protocolo
 * ------------------------------------------------------------------ */

// §6.6 — alvo de pastas de 1o nivel por arquetipo. Usado so para o aviso do C-P02.
const ALVO_ARQUETIPO = { A: 8, B: 7, C: 6, D: 6, E: 4, F: 6, G: 6, H: 6, I: 5 };

// §11.3 — vocabulario: o que trocar com iniciantes.
const TERMOS = {
  plugin: { iniciante: 'recurso do Obsidian', avancado: 'plugin' },
  plugins: { iniciante: 'recursos do Obsidian', avancado: 'plugins' },
  tipo: { iniciante: 'tipo de página', avancado: 'tipo' },
  tipos: { iniciante: 'tipos de página', avancado: 'tipos' },
  operacao: { iniciante: 'comando', avancado: 'operação' },
  hash: { iniciante: 'impressão digital do arquivo', avancado: 'sha256' },
};

// §11.3 — substituicoes de jargao dentro de texto livre, so para `iniciante`.
// Troca substantivo por substantivo; nunca reescreve a frase da pessoa.
const JARGAO = [
  [/\bo scaffold\b/gi, 'a montagem da estrutura'],
  [/\bscaffold\b/gi, 'montagem da estrutura'],
  [/\bfrontmatter\b/gi, 'fichinha do topo da nota'],
  [/\btaxonomia\b/gi, 'os tipos de coisa que você guarda'],
  [/\bwikilinks?\b/gi, 'link entre notas'],
  [/\bbacklinks?\b/gi, 'quem aponta pra cá'],
  [/\bgrafo\b/gi, 'mapa de conexões'],
  [/\bchecksum\b/gi, 'impressão digital do arquivo'],
  [/(^|[^*\w])\blint\b/gi, '$1revisão de saúde do vault'],
  [/(^|[^*\w])\bplugins\b/gi, '$1recursos do Obsidian'],
  [/(^|[^*\w])\bplugin\b/gi, '$1recurso do Obsidian'],
];

// §7.2 — o que cada zona significa, em uma frase de 4 a 8 palavras.
const GLOSSARIO_ZONA = {
  schema: 'as regras e os modelos de nota',
  imutavel: 'a pasta do original, que ninguém edita',
  wiki: 'páginas que eu mantenho pra você',
  inbox: 'o que chega e precisa ser triado',
  diario: 'o seu dia a dia',
};

// §7.1 — camada obrigatoria: o rotulo de cada regra R-OBR-*.
const ROTULO_OBRIGATORIO = {
  'R-OBR-01': 'a base do sistema',
  'R-OBR-02': 'os modelos de nota',
  'R-OBR-03': 'o manifesto dos tipos',
  'R-OBR-04': 'a pasta do original, que ninguém edita',
  'R-OBR-05': 'o manual do assistente',
  'R-OBR-06': 'o catálogo de tudo',
  'R-OBR-07': 'o histórico do vault',
  'R-OBR-08': 'o que você fez e o que ficou pendente',
};

// §7.6 — os passos de `fluxo[]` em portugues de gente.
const GLOSSARIO_FLUXO = {
  ler_fonte: 'leio o arquivo',
  conversar: 'confirmo com você o que entendi',
  registrar_fonte: 'registro a fonte',
  tocar_paginas_wiki: 'atualizo as páginas afetadas',
  atualizar_index: 'atualizo o índice',
  apender_log: 'anoto no histórico',
  ler_index: 'abro o índice',
  ler_paginas: 'leio as páginas relevantes',
  sintetizar_com_citacoes: 'respondo dizendo de onde tirei',
  arquivar_se_valioso: 'guardo a resposta se ela for valiosa',
  varrer_contradicoes: 'procuro contradições',
  varrer_orfas: 'procuro páginas soltas',
  varrer_frontmatter: 'confiro a fichinha do topo das notas',
  varrer_stale: 'procuro informação velha',
  emitir_issue_no_log: 'anoto o que achei no histórico',
  validar_tipo_em_types: 'confiro o tipo da página',
  aplicar_template: 'aplico o modelo pronto',
  detectar_fato: 'percebo a decisão no meio da conversa',
  apender_inbox_rapido_do_daily: 'anoto na caixa de entrada do dia',
  classificar_tipo: 'descubro que tipo de coisa é',
  identificar_alvo: 'escolho a pasta certa',
  confirmar_em_uma_frase: 'te confirmo em uma frase',
  ler_inbox_do_daily: 'leio a caixa de entrada do dia',
  classificar_item_a_item: 'classifico item por item',
  apresentar_plano: 'te mostro o plano antes de executar',
  executar: 'executo',
  marcar_processado: 'marco como processado',
  classificar_peso: 'classifico o peso do pedido',
  decidir_aceitar_negociar_rejeitar_enfileirar: 'decido aceitar, negociar, rejeitar ou enfileirar',
  registrar_decisao: 'registro a decisão',
  ler_log_da_semana: 'leio o histórico da semana',
  gerar_resumo: 'monto o resumo',
  gravar_em_resumos: 'guardo na pasta de resumos',
};

/* ------------------------------------------------------------------ *
 * 2. Utilitarios (mesma convencao do validate-perfil.mjs)
 * ------------------------------------------------------------------ */

class UsageError extends Error {}
class ContratoError extends Error {}

const get = (obj, dotted) => dotted.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
const arr = (v) => (Array.isArray(v) ? v : []);
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const semPrefixo = (h) => String(h == null ? '' : h).replace(/^sha256:/, '').trim().toLowerCase();
const vazio = (v) => v == null || String(v).trim() === '';

function minuscula1(s) {
  const t = String(s);
  if (/^[A-ZÀ-ÝÁÉÍÓÚÂÊÔÃÕÇ][a-zà-ÿ]/.test(t)) return t[0].toLocaleLowerCase('pt-BR') + t.slice(1);
  return t;
}

function nivelPrimeiro(p) {
  return String(p).replace(/^\.?\//, '').replace(/\/+$/, '').split('/')[0];
}

function profundidade(p) {
  const limpo = String(p).replace(/^\.?\//, '').replace(/\/+$/, '');
  return limpo === '' ? 0 : limpo.split('/').length - 1;
}

function ultimoSegmento(p) {
  const limpo = String(p).replace(/^\.?\//, '').replace(/\/+$/, '');
  const partes = limpo.split('/');
  return `${partes[partes.length - 1]}/`;
}

/* ------------------------------------------------------------------ *
 * 3. Carga do run
 * ------------------------------------------------------------------ */

function carregarRun(runDir) {
  if (!fs.existsSync(runDir) || !fs.statSync(runDir).isDirectory()) {
    throw new UsageError(`Diretorio do run nao encontrado: ${runDir}\nCorrija: passe --run com o caminho de um diretorio _kit/runs/<run_id>/ existente.`);
  }

  const obrigatorios = ['02-contrato.yaml', '01-entrevista.yaml'];
  const faltando = obrigatorios.filter((f) => !fs.existsSync(path.join(runDir, f)));
  if (faltando.length) {
    throw new UsageError(
      `Arquivo(s) obrigatorio(s) ausente(s) em ${runDir}: ${faltando.join(', ')}\n` +
      'Corrija: a apresentacao e uma projecao do contrato sobre o testemunho. Sem os dois, nao ha o que renderizar.'
    );
  }

  const bruto = {};
  const doc = {};
  for (const nome of obrigatorios) {
    bruto[nome] = fs.readFileSync(path.join(runDir, nome));
    try {
      doc[nome] = parseYaml(bruto[nome].toString('utf8'));
    } catch (e) {
      throw new ContratoError(`${nome} nao faz parse: ${e.message}\nCorrija: o subset de YAML do kit nao aceita escalar de bloco ("|", ">"), ancora, alias nem tag.`);
    }
  }

  return {
    runDir,
    bruto,
    contrato: doc['02-contrato.yaml'],
    entrevista: doc['01-entrevista.yaml'],
  };
}

function conferirContrato(ctx) {
  const c = ctx.contrato || {};
  const e = ctx.entrevista || {};
  const falhas = [];

  if (String(c.schema) !== 'memex-kit/contrato') falhas.push(`02-contrato.yaml: schema="${c.schema}", esperado "memex-kit/contrato"`);
  if (!(String(c.schema_versao) === '3.0' || Number(c.schema_versao) === 3)) falhas.push(`02-contrato.yaml: schema_versao="${c.schema_versao}", esperado "3.0" (artefato v2.1? migre para o schema v3.1 antes de apresentar)`);
  if (vazio(c.run_id)) falhas.push('02-contrato.yaml: run_id ausente');
  if (c.revisao == null || Number.isNaN(Number(c.revisao))) falhas.push('02-contrato.yaml: revisao ausente ou nao numerica');
  if (!['completo', 'minimo'].includes(String(c.modo))) falhas.push(`02-contrato.yaml: modo="${c.modo}" (use completo ou minimo)`);
  if (vazio(get(c, 'vault.path'))) falhas.push('02-contrato.yaml: vault.path ausente');
  if (vazio(get(c, 'zonas.imutavel.path'))) falhas.push('02-contrato.yaml: zonas.imutavel.path ausente');
  if (arr(c.pastas).length === 0) falhas.push('02-contrato.yaml: pastas[] vazio — nao existe estrutura para apresentar');

  arr(c.pastas).forEach((p, i) => {
    if (!p || vazio(p.path)) falhas.push(`02-contrato.yaml: pastas[${i}] sem path`);
    else if (vazio(p.zona)) falhas.push(`02-contrato.yaml: pastas[${p.path}] sem zona`);
    if (p && (!p.origem || vazio(get(p, 'origem.tipo')))) falhas.push(`02-contrato.yaml: pastas[${p && p.path}] sem origem.tipo`);
  });
  arr(c.excluidos).forEach((x, i) => {
    if (!x || vazio(x.item)) falhas.push(`02-contrato.yaml: excluidos[${i}] sem item`);
    else if (vazio(x.motivo_humano)) falhas.push(`02-contrato.yaml: excluidos[${x.item}] sem motivo_humano — e a frase que sera LIDA para a pessoa`);
  });

  if (vazio(get(e, 'dono.contexto_uma_frase'))) falhas.push('01-entrevista.yaml: dono.contexto_uma_frase ausente (bloco "O que eu entendi de voce")');
  if (vazio(get(e, 'dono.nivel_tecnico'))) falhas.push('01-entrevista.yaml: dono.nivel_tecnico ausente (define o vocabulario da apresentacao)');
  if (vazio(get(e, 'trindade.fonte.descricao'))) falhas.push('01-entrevista.yaml: trindade.fonte.descricao ausente');
  if (vazio(get(e, 'trindade.decisao.perguntas_recorrentes.0'))) falhas.push('01-entrevista.yaml: trindade.decisao.perguntas_recorrentes[0] ausente');
  if (vazio(get(e, 'trindade.cadencia.descricao'))) falhas.push('01-entrevista.yaml: trindade.cadencia.descricao ausente');

  const cs = arr(e.criterio_de_sucesso);
  if (cs.length === 0) falhas.push('01-entrevista.yaml: criterio_de_sucesso[] vazio — a apresentacao tem que ler em voz alta como se mede o sucesso (C-P18)');
  cs.forEach((x, i) => {
    ['enunciado', 'alvo', 'horizonte'].forEach((campo) => {
      if (!x || vazio(x[campo])) falhas.push(`01-entrevista.yaml: criterio_de_sucesso[${i}].${campo} ausente`);
    });
  });

  // drift: o contrato declara de qual testemunho ele nasceu.
  const declarado = semPrefixo(c.gerado_de_sha256);
  const real = sha256(ctx.bruto['01-entrevista.yaml']);
  if (declarado && declarado !== real) {
    falhas.push(
      `02-contrato.yaml: gerado_de_sha256=${declarado} nao bate com sha256(01-entrevista.yaml)=${real}. ` +
      'Corrija: o testemunho mudou depois da derivacao. Re-derive o contrato antes de apresentar — apresentar em drift e mostrar uma coisa e construir outra.'
    );
  }

  if (falhas.length) {
    throw new ContratoError(`contrato incompleto ou invalido:\n  - ${falhas.join('\n  - ')}`);
  }
}

/* ------------------------------------------------------------------ *
 * 4. Componentes e rotulos
 * ------------------------------------------------------------------ */

function componentes(contrato, nivel) {
  const lista = [];
  const termo = (k) => TERMOS[k][nivel === 'iniciante' ? 'iniciante' : 'avancado'];

  arr(contrato.pastas).forEach((p) => lista.push({ grupo: 'pastas', rotulo: `${p.path}`, node: p, origem: p.origem }));
  arr(contrato.tipos).forEach((t) => lista.push({ grupo: 'tipos', rotulo: `${termo('tipo')} "${t && t.id}"`, node: t, origem: t && t.origem }));
  arr(contrato.plugins).forEach((p) => lista.push({ grupo: 'plugins', rotulo: `${termo('plugin')} "${p && p.id}"`, node: p, origem: p && p.origem }));
  arr(contrato.operacoes).forEach((o) => lista.push({ grupo: 'operacoes', rotulo: `comando ${o && o.comando}`, node: o, origem: o && o.origem }));
  if (contrato.cadencia && contrato.cadencia.origem) {
    lista.push({ grupo: 'cadencia', rotulo: 'o ritmo (quando eu volto a falar com você)', node: contrato.cadencia, origem: contrato.cadencia.origem });
  }
  if (contrato.git && contrato.git.origem) {
    lista.push({ grupo: 'git', rotulo: nivel === 'iniciante' ? 'salvar cada versão com histórico' : 'camada git', node: contrato.git, origem: contrato.git.origem });
  }
  return lista;
}

function humanizarDerivaDe(deriva, nivel) {
  const s = String(deriva == null ? '' : deriva).trim();
  const termo = (k) => TERMOS[k][nivel === 'iniciante' ? 'iniciante' : 'avancado'];
  const m = s.match(/^([a-z_]+)\[(.+)\]$/i);
  if (m) {
    const mapa = {
      pastas: (x) => `a pasta ${x}`,
      tipos: (x) => `o ${termo('tipo')} "${x}"`,
      plugins: (x) => `o ${termo('plugin')} "${x}"`,
      operacoes: (x) => `o comando ${x}`,
    };
    const f = mapa[m[1]];
    return f ? f(m[2]) : s;
  }
  const diretos = {
    tipos: `os ${termo('tipos')}`,
    pastas: 'a estrutura de pastas',
    'cadencia.resumo_periodico': 'o resumo periódico',
    'cadencia.daily_notes': 'a nota do dia',
    'git.ativo': 'a camada de histórico',
  };
  return diretos[s] || s;
}

/* ------------------------------------------------------------------ *
 * 5. Render
 * ------------------------------------------------------------------ */

function renderizar(ctx, revisao) {
  const c = ctx.contrato;
  const e = ctx.entrevista;
  const nivel = String(get(e, 'dono.nivel_tecnico'));
  const iniciante = nivel === 'iniciante';
  const termo = (k) => TERMOS[k][iniciante ? 'iniciante' : 'avancado'];
  const texto = (s) => {
    let t = String(s == null ? '' : s);
    if (iniciante) for (const [re, sub] of JARGAO) t = t.replace(re, sub);
    return t;
  };

  const L = [];
  const push = (...linhas) => linhas.forEach((x) => L.push(x));

  /* ---- cabecalho ---- */
  push(`# Proposta do seu vault — revisão ${revisao}`, '');
  push('Fechei a leitura. Antes de criar qualquer coisa, olha o que eu entendi e o que eu proponho — se estiver errado agora, é barato consertar.', '');

  /* ---- o que eu entendi ---- */
  push('## O que eu entendi de você', '');
  push(`- Você trabalha como ${minuscula1(texto(get(e, 'dono.contexto_uma_frase')))}.`);
  push(`- O que chega até você toda semana: ${minuscula1(texto(get(e, 'trindade.fonte.descricao')))}.`);
  push(`- A pergunta que o vault precisa responder: "${texto(get(e, 'trindade.decisao.perguntas_recorrentes.0'))}".`);
  push(`- Seu ritmo: ${minuscula1(texto(get(e, 'trindade.cadencia.descricao')))}.`);
  push('', '*(Se algum desses quatro estiver errado, me corrige agora — eles são a base de todo o resto.)*', '');

  /* ---- criterio de sucesso ---- */
  push('## Como a gente vai saber que deu certo', '');
  arr(e.criterio_de_sucesso).forEach((cs) => {
    push(`- Em ${texto(cs.horizonte)}: ${minuscula1(texto(cs.enunciado))} — em ${texto(cs.alvo)}.`);
  });
  push('', '*(É isso que eu vou usar pra dizer se o vault está funcionando ou se a gente precisa mexer.)*', '');

  /* ---- a estrutura ---- */
  push('## A estrutura que eu proponho', '');
  push('```');
  const pastas = arr(c.pastas);
  const linhasArvore = pastas.map((p) => {
    const d = profundidade(p.path);
    const nome = `${'  '.repeat(d)}${d === 0 ? String(p.path) : ultimoSegmento(p.path)}`;
    const nomeCompleto = iniciante ? nome : `${nome} [${p.zona}]`;
    let comentario = '';
    if (d === 0) {
      const tipoOrigem = String(get(p, 'origem.tipo'));
      if (tipoOrigem === 'obrigatorio') comentario = ROTULO_OBRIGATORIO[String(get(p, 'origem.regra'))] || GLOSSARIO_ZONA[String(p.zona)] || '';
      else if (tipoOrigem === 'humano' && !vazio(get(p, 'origem.citacao'))) comentario = `"${resumirCitacao(get(p, 'origem.citacao'))}"`;
      else if (tipoOrigem === 'derivado') comentario = `vem junto com ${humanizarDerivaDe(get(p, 'origem.deriva_de'), nivel)}`;
      else if (tipoOrigem === 'default') comentario = 'sugestão minha, você não pediu';
      if (!comentario) comentario = GLOSSARIO_ZONA[String(p.zona)] || '';
    }
    return { nomeCompleto, comentario };
  });
  const largura = Math.max(...linhasArvore.filter((x) => x.comentario).map((x) => x.nomeCompleto.length), 0);
  linhasArvore.forEach((x) => {
    push(x.comentario ? `${x.nomeCompleto.padEnd(largura + 4)}${x.comentario}` : x.nomeCompleto);
  });
  push('```', '');

  /* ---- por que cada peca esta ai ---- */
  const comps = componentes(c, nivel);
  const humanos = comps.filter((x) => String(get(x, 'origem.tipo')) === 'humano');
  const derivados = comps.filter((x) => String(get(x, 'origem.tipo')) === 'derivado');
  const obrigatorios = comps.filter((x) => String(get(x, 'origem.tipo')) === 'obrigatorio');
  const padroes = comps.filter((x) => String(get(x, 'origem.tipo')) === 'default');

  push('## Por que cada peça está aí', '');
  if (humanos.length) {
    push('| Peça | Está aí porque você disse |', '|---|---|');
    humanos.forEach((x) => push(`| ${escaparCelula(x.rotulo)} | "${escaparCelula(get(x, 'origem.citacao'))}" |`));
    push('');
    push('*(Se você discordar de algum vínculo aí de cima, me fala — é mais fácil corrigir a ligação do que descobrir depois que a pasta não servia.)*', '');
  } else {
    push('Nenhuma peça desta proposta veio de uma frase sua. Isso é um sinal ruim: eu preferia ter menos coisa e mais lastro. Me corrige antes de eu criar qualquer pasta.', '');
  }

  if (derivados.length) {
    push('### O que vem junto', '');
    push('Você não pediu estas peças diretamente — elas nascem de outra que você pediu:', '');
    push('| Peça | Vem junto com |', '|---|---|');
    derivados.forEach((x) => push(`| ${escaparCelula(x.rotulo)} | ${escaparCelula(humanizarDerivaDe(get(x, 'origem.deriva_de'), nivel))} |`));
    push('');
  }

  if (padroes.length) {
    push('### O que fui EU que sugeri (você não pediu)', '');
    push('Isto aqui não saiu de nenhuma frase sua — é palpite meu. Se não fizer sentido, é só falar que eu tiro:', '');
    padroes.forEach((x) => push(`- ${x.rotulo}`));
    push('');
  }

  if (obrigatorios.length) {
    const nomes = obrigatorios.map((x) => x.rotulo);
    push('### A base do sistema', '');
    push(`Entra sempre, em qualquer vault, porque é o que faz o resto funcionar: ${nomes.join(', ')}.`, '');
  }

  /* ---- o que vai ser automatico ---- */
  const operacoes = arr(c.operacoes);
  if (operacoes.length) {
    push('## O que vai ser automático', '');
    operacoes.forEach((o) => push(`- ${o.comando}: ${fraseDoFluxo(o.fluxo)}.`));
    push('');
  }

  /* ---- o que ficou de fora ---- */
  push('## O que eu deixei DE FORA de propósito', '');
  const excluidos = arr(c.excluidos);
  if (excluidos.length) {
    // `item` e `motivo_humano` ja nascem no vocabulario do humano (02-contrato.schema.yaml):
    // traduzir jargao aqui seria reescrever o que o contrato promete jargao-free.
    excluidos.forEach((x) => push(`- ${x.item} — ${x.motivo_humano}.`));
    push('', '*(Se quiser, eu incluo — mas eu recomendo começar sem. Pasta vazia dá a sensação de estar atrasado, e é o que mais faz vault ser abandonado.)*', '');
  } else {
    push('Nada. Tudo que apareceu na conversa entrou na proposta — o que costuma significar que eu cortei de menos.', '');
  }

  /* ---- pendencias ---- */
  const pendencias = arr(c.pendencias);
  if (pendencias.length) {
    push('## O que ficou pra decidir depois', '');
    pendencias.forEach((p) => {
      const trava = p.bloqueante === true ? ' **(isto trava a criação até ser resolvido)**' : '';
      push(`- ${texto(p.descricao)} — fica com ${p.dono}, até ${p.resolver_ate}.${trava}`);
    });
    push('');
  }

  /* ---- numeros ---- */
  const primeiroNivel = new Set(pastas.map((p) => nivelPrimeiro(p.path)));
  const nPrimeiro = primeiroNivel.size;
  const totalPastas = pastas.length;
  const contagemPastas = totalPastas === nPrimeiro
    ? `${nPrimeiro} pastas`
    : `${nPrimeiro} pastas de primeiro nível (${totalPastas} no total, contando as subpastas)`;
  push(`**Números:** ${contagemPastas}, ${arr(c.tipos).length} ${termo('tipos')}, ${arr(c.plugins).length} ${termo('plugins')}. Dá pra criar em 1 minuto.`, '');

  const alvo = ALVO_ARQUETIPO[String(get(e, 'arquetipo.primario'))];
  if (alvo != null && nPrimeiro > alvo) {
    push(`*Uma observação: são ${nPrimeiro} pastas no primeiro nível e eu costumo recomendar até ${alvo}. Não é erro, mas se quiser eu corto as menos usadas.*`, '');
  }
  if (String(c.modo) === 'minimo') {
    push('*Estou propondo a versão mínima de propósito: só o que eu tenho certeza que você usa. Daqui a duas semanas eu te pergunto o que fez falta e a gente cresce a partir do que você sentiu, não do que eu supus.*', '');
  }

  /* ---- as tres saidas ---- */
  push('**Você aprova assim, quer ajustar alguma coisa, ou quer que eu enxugue mais?**');

  return `${L.join('\n')}\n`;
}

function resumirCitacao(citacao, maxPalavras = 7) {
  const palavras = String(citacao).trim().split(/\s+/);
  if (palavras.length <= maxPalavras) return palavras.join(' ');
  return `${palavras.slice(0, maxPalavras).join(' ')}…`;
}

function escaparCelula(s) {
  return String(s == null ? '' : s).replace(/\|/g, '\\|');
}

function fraseDoFluxo(fluxo) {
  const passos = arr(fluxo).map((p) => GLOSSARIO_FLUXO[String(p)] || String(p).replace(/_/g, ' '));
  if (passos.length === 0) return 'sem fluxo declarado';
  if (passos.length === 1) return `eu ${passos[0]}`;
  return `eu ${passos.slice(0, -1).join(', ')} e ${passos[passos.length - 1]}`;
}

/* ------------------------------------------------------------------ *
 * 6. Revisao e gravacao
 * ------------------------------------------------------------------ */

/**
 * Resolve a revisao. Sem --rev, comeca pela `revisao` do contrato (a apresentacao e a
 * projecao daquela revisao) e sobe ate achar um numero livre — livre = arquivo ausente
 * OU byte a byte igual ao que este render produz.
 * Apresentacao ja exibida NAO e sobrescrita com conteudo diferente: §10.6 manda gerar
 * revisao nova, nunca editar o que o humano ja viu.
 */
function resolverRevisao(ctx, revPedida) {
  if (revPedida != null) {
    const conteudo = renderizar(ctx, revPedida);
    return { revisao: revPedida, conteudo, colisao: null };
  }
  let rev = Number(ctx.contrato.revisao);
  for (let i = 0; i < 100; i++) {
    const conteudo = renderizar(ctx, rev);
    const alvo = path.join(ctx.runDir, `apresentacao-rev${rev}.md`);
    if (!fs.existsSync(alvo)) return { revisao: rev, conteudo, colisao: null };
    const atual = fs.readFileSync(alvo);
    if (atual.equals(Buffer.from(conteudo, 'utf8'))) return { revisao: rev, conteudo, colisao: 'identica' };
    rev += 1;
  }
  throw new ContratoError('nao foi possivel achar uma revisao livre em 100 tentativas. Corrija: limpe as apresentacoes antigas do run ou passe --rev explicitamente.');
}

/* ------------------------------------------------------------------ *
 * 7. CLI
 * ------------------------------------------------------------------ */

const AJUDA =
  '\nUso: node _kit/bin/render-apresentacao.mjs --run <dir do run> [--rev N] [--stdout] [--hash-only]\n\n' +
  '  --run <dir>     diretorio _kit/runs/<run_id>/ (tambem aceito como argumento posicional)\n' +
  '  --rev <N>       numero da revisao a renderizar (default: a proxima revisao livre,\n' +
  '                  a partir da `revisao` do 02-contrato.yaml)\n' +
  '  --stdout        imprime a apresentacao na saida padrao e NAO grava arquivo\n' +
  '  --hash-only     nao grava nem imprime a apresentacao; so os dois sha256\n' +
  '  --help          esta ajuda\n\n' +
  '  Exit codes: 0 = apresentacao gerada · 1 = contrato invalido/incompleto · 2 = erro de uso/arquivo ausente\n\n';

function blocoDeHashes(nomeArquivo, shaApresentacao, shaContrato) {
  return [
    '  Para colar em 03-aprovacao.yaml, na rodada que esta sendo apresentada:',
    '',
    '    apresentacao:',
    `      arquivo: "${nomeArquivo}"`,
    `      sha256: "sha256:${shaApresentacao}"`,
    '    objeto_aprovado:',
    '      arquivo: "02-contrato.yaml"',
    `      sha256: "sha256:${shaContrato}"`,
    '',
  ].join('\n');
}

function main(argv) {
  const args = argv.slice(2);
  const opcoes = { stdout: false, hashOnly: false, rev: null };
  let runDir = null;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--stdout') opcoes.stdout = true;
    else if (a === '--hash-only') opcoes.hashOnly = true;
    else if (a === '--help' || a === '-h') { process.stdout.write(AJUDA); return 0; }
    else if (a === '--run') { runDir = args[++i]; }
    else if (a.startsWith('--run=')) runDir = a.slice(6);
    else if (a === '--rev') { opcoes.rev = args[++i]; }
    else if (a.startsWith('--rev=')) opcoes.rev = a.slice(6);
    else if (a.startsWith('--')) {
      process.stderr.write(`\nERRO DE USO: opcao desconhecida "${a}".\nCorrija: rode com --help para ver as opcoes validas.\n\n`);
      return 2;
    } else if (!runDir) runDir = a;
  }

  if (!runDir) {
    process.stderr.write('\nERRO DE USO: falta o diretorio do run.\nCorrija: node _kit/bin/render-apresentacao.mjs --run _kit/runs/<run_id>\n\n');
    return 2;
  }
  if (opcoes.rev != null) {
    const n = Number(opcoes.rev);
    if (!Number.isInteger(n) || n < 1) {
      process.stderr.write(`\nERRO DE USO: --rev "${opcoes.rev}" nao e um inteiro >= 1.\nCorrija: use --rev 2, por exemplo.\n\n`);
      return 2;
    }
    opcoes.rev = n;
  }

  let ctx;
  try {
    ctx = carregarRun(path.resolve(runDir));
    conferirContrato(ctx);
  } catch (err) {
    if (err instanceof UsageError) { process.stderr.write(`\nERRO DE USO: ${err.message}\n\n`); return 2; }
    if (err instanceof ContratoError) {
      process.stderr.write(`\nCONTRATO INVALIDO: ${err.message}\n\nNao gerei apresentacao. Sem contrato integro nao existe o que mostrar ao humano.\n\n`);
      return 1;
    }
    process.stderr.write(`\nERRO DE EXECUCAO: ${err && err.stack ? err.stack : err}\n\n`);
    return 2;
  }

  let resolucao;
  try {
    resolucao = resolverRevisao(ctx, opcoes.rev);
  } catch (err) {
    if (err instanceof ContratoError) { process.stderr.write(`\nCONTRATO INVALIDO: ${err.message}\n\n`); return 1; }
    process.stderr.write(`\nERRO DE EXECUCAO: ${err && err.stack ? err.stack : err}\n\n`);
    return 2;
  }

  const { revisao, conteudo, colisao } = resolucao;
  const bytes = Buffer.from(conteudo, 'utf8');
  const nomeArquivo = `apresentacao-rev${revisao}.md`;
  const shaApresentacao = sha256(bytes);
  const shaContrato = sha256(ctx.bruto['02-contrato.yaml']);

  if (opcoes.hashOnly) {
    process.stdout.write(`${blocoDeHashes(nomeArquivo, shaApresentacao, shaContrato)}\n`);
    return 0;
  }

  const resumo = [
    '',
    '  Render da apresentação — Memex Vault Kit (F2)',
    `  Run: ${ctx.contrato.run_id}   revisão do contrato: ${ctx.contrato.revisao}   modo: ${ctx.contrato.modo}   nível: ${get(ctx.entrevista, 'dono.nivel_tecnico')}`,
    `  Renderizador: _kit/bin/render-apresentacao.mjs@${RENDERER_VERSION}`,
    opcoes.stdout
      ? `  Arquivo: ${nomeArquivo} (NAO gravado — --stdout)`
      : `  Arquivo: ${nomeArquivo} (${colisao === 'identica' ? 'ja existia, byte a byte igual' : 'gravado'})`,
    '',
    blocoDeHashes(nomeArquivo, shaApresentacao, shaContrato),
  ].join('\n');

  if (opcoes.stdout) {
    process.stdout.write(conteudo);
    process.stderr.write(`${resumo}\n`);
    return 0;
  }

  try {
    fs.writeFileSync(path.join(ctx.runDir, nomeArquivo), bytes);
  } catch (err) {
    process.stderr.write(`\nERRO DE EXECUCAO: nao consegui gravar ${nomeArquivo}: ${err && err.message}\n\n`);
    return 2;
  }
  process.stdout.write(`${resumo}\n`);
  return 0;
}

const executadoDiretamente = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (executadoDiretamente) {
  process.exit(main(process.argv));
}

export { renderizar, carregarRun, conferirContrato };
