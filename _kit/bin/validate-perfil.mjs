#!/usr/bin/env node
/**
 * validate-perfil.mjs — validador da F1 do Memex Vault Kit
 *
 * Implementa os 25 checks C-P01..C-P25 do protocolo de entrevista adaptativa v3.1
 * (_pesquisa/06-entrevista-adaptativa-v2.md, secoes 4.6, 4.7, 4.8, 5.x, 6.x e 7.3).
 *
 * Node >= 18. ESM puro. Zero dependencias externas. Sem rede.
 *
 * Uso:
 *   node _kit/bin/validate-perfil.mjs --run _kit/runs/<run_id> [--json] [--strict] [--check=C-P09] [--write]
 *
 * Exit codes:
 *   0 = nenhum BLOQUEIO
 *   1 = pelo menos um BLOQUEIO
 *   2 = erro de uso, diretorio/arquivo ausente ou falha de execucao
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const EXECUTOR_VERSION = '3.1.0';

/* ------------------------------------------------------------------ *
 * 1. Parser de YAML (subset documentado)
 * ------------------------------------------------------------------ *
 * Subset aceito:
 *   - mapas em bloco  (chave: valor)
 *   - sequencias em bloco ("- item"), inclusive na mesma indentacao da chave
 *   - colecoes em fluxo: [a, b] e {a: b, c: [d]}
 *   - escalares: string (com ou sem aspas), inteiro, decimal, booleano, null/~
 *   - comentarios com "#" fora de aspas
 *   - "---" de abertura de documento
 * NAO aceito (erro explicito, nunca silencioso):
 *   - escalares de bloco "|" e ">"
 *   - ancoras/aliases (& e *), tags (!!), multiplos documentos
 * ------------------------------------------------------------------ */

class YamlError extends Error {
  constructor(message, line) {
    super(line ? `${message} (linha ${line})` : message);
    this.line = line;
  }
}

function stripComment(raw) {
  let out = '';
  let quote = null;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      out += ch;
      if (ch === '\\' && quote === '"') {
        if (i + 1 < raw.length) { out += raw[i + 1]; i++; }
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; out += ch; continue; }
    if (ch === '#' && (i === 0 || /\s/.test(raw[i - 1]))) break;
    out += ch;
  }
  return out;
}

function unquote(s) {
  const q = s[0];
  const body = s.slice(1, -1);
  if (q === "'") return body.replace(/''/g, "'");
  return body
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

function parsePlainScalar(s) {
  const t = s.trim();
  if (t === '') return null;
  if (t === '~' || /^null$/i.test(t)) return null;
  if (/^true$/i.test(t)) return true;
  if (/^false$/i.test(t)) return false;
  if (/^-?\d+$/.test(t)) return Number.parseInt(t, 10);
  if (/^-?\d*\.\d+$/.test(t)) return Number.parseFloat(t);
  return t;
}

function parseFlow(src, lineNo) {
  let i = 0;
  const ws = () => { while (i < src.length && /\s/.test(src[i])) i++; };

  function readQuoted() {
    const q = src[i];
    let j = i + 1;
    while (j < src.length) {
      if (src[j] === '\\' && q === '"') { j += 2; continue; }
      if (src[j] === q) break;
      j++;
    }
    if (j >= src.length) throw new YamlError('aspas nao fechadas em colecao de fluxo', lineNo);
    const out = unquote(src.slice(i, j + 1));
    i = j + 1;
    return out;
  }

  function readKey() {
    ws();
    if (src[i] === '"' || src[i] === "'") return readQuoted();
    const start = i;
    while (i < src.length && src[i] !== ':') i++;
    return src.slice(start, i).trim();
  }

  function value() {
    ws();
    if (src[i] === '[') {
      i++; const arr = []; ws();
      if (src[i] === ']') { i++; return arr; }
      for (;;) {
        arr.push(value()); ws();
        if (src[i] === ',') { i++; continue; }
        if (src[i] === ']') { i++; break; }
        throw new YamlError('lista de fluxo malformada', lineNo);
      }
      return arr;
    }
    if (src[i] === '{') {
      i++; const obj = {}; ws();
      if (src[i] === '}') { i++; return obj; }
      for (;;) {
        const k = readKey(); ws();
        if (src[i] !== ':') throw new YamlError('mapa de fluxo sem ":" apos a chave', lineNo);
        i++;
        obj[k] = value(); ws();
        if (src[i] === ',') { i++; continue; }
        if (src[i] === '}') { i++; break; }
        throw new YamlError('mapa de fluxo malformado', lineNo);
      }
      return obj;
    }
    if (src[i] === '"' || src[i] === "'") return readQuoted();
    const start = i;
    while (i < src.length && !',]}'.includes(src[i])) i++;
    return parsePlainScalar(src.slice(start, i));
  }

  const v = value();
  ws();
  if (i < src.length) throw new YamlError('sobra de conteudo apos colecao de fluxo', lineNo);
  return v;
}

function parseScalar(raw, lineNo) {
  const s = raw.trim();
  if (s.startsWith('|') || s.startsWith('>')) {
    throw new YamlError('escalar de bloco ("|" ou ">") nao e aceito pelo subset de YAML do kit; reescreva em uma linha, entre aspas', lineNo);
  }
  if (s.startsWith('&') || s.startsWith('*') || s.startsWith('!!')) {
    throw new YamlError('ancora, alias ou tag YAML nao sao aceitos pelo subset do kit', lineNo);
  }
  if (s[0] === '[' || s[0] === '{') return parseFlow(s, lineNo);
  if ((s[0] === '"' && s.endsWith('"') && s.length > 1) || (s[0] === "'" && s.endsWith("'") && s.length > 1)) {
    return unquote(s);
  }
  return parsePlainScalar(s);
}

function splitKey(content, lineNo) {
  let quote = null;
  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    if (quote) {
      if (ch === '\\' && quote === '"') { i++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '[' || ch === '{') return null; // comeca colecao de fluxo: nao e "chave:"
    if (ch === ':' && (i + 1 === content.length || /\s/.test(content[i + 1]))) {
      let key = content.slice(0, i).trim();
      if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) key = unquote(key);
      return { key, rest: content.slice(i + 1).trim(), lineNo };
    }
  }
  return null;
}

export function parseYaml(text) {
  const lines = [];
  text.split(/\r?\n/).forEach((raw, idx) => {
    const noComment = stripComment(raw);
    if (noComment.trim() === '') return;
    if (noComment.trim() === '---') return;
    if (noComment.trim() === '...') return;
    lines.push({ indent: noComment.match(/^ */)[0].length, content: noComment.trim(), lineNo: idx + 1 });
  });
  if (lines.length === 0) return null;

  let pos = 0;

  function parseNode(indent) {
    const line = lines[pos];
    if (line.content.startsWith('- ') || line.content === '-') return parseSeq(indent);
    return parseMap(indent);
  }

  function parseMap(indent) {
    const obj = {};
    while (pos < lines.length && lines[pos].indent === indent) {
      const line = lines[pos];
      if (line.content.startsWith('- ')) break;
      const kv = splitKey(line.content, line.lineNo);
      if (!kv) throw new YamlError(`linha nao reconhecida como "chave: valor": ${line.content}`, line.lineNo);
      pos++;
      if (kv.rest === '') {
        const next = lines[pos];
        if (next && (next.indent > indent || (next.indent === indent && next.content.startsWith('- ')))) {
          obj[kv.key] = parseNode(next.indent);
        } else {
          obj[kv.key] = null;
        }
      } else {
        obj[kv.key] = parseScalar(kv.rest, line.lineNo);
      }
    }
    return obj;
  }

  function parseSeq(indent) {
    const arr = [];
    while (pos < lines.length && lines[pos].indent === indent && (lines[pos].content.startsWith('- ') || lines[pos].content === '-')) {
      const line = lines[pos];
      const rest = line.content === '-' ? '' : line.content.slice(2).trim();
      pos++;
      if (rest === '') {
        const next = lines[pos];
        if (next && next.indent > indent) arr.push(parseNode(next.indent));
        else arr.push(null);
        continue;
      }
      const kv = splitKey(rest, line.lineNo);
      if (kv) {
        // item de sequencia que abre um mapa na mesma linha
        const virtualIndent = indent + 2;
        const injected = { indent: virtualIndent, content: rest, lineNo: line.lineNo };
        lines.splice(pos, 0, injected);
        arr.push(parseMap(virtualIndent));
        continue;
      }
      arr.push(parseScalar(rest, line.lineNo));
    }
    return arr;
  }

  const root = parseNode(lines[0].indent);
  if (pos < lines.length) {
    throw new YamlError(`indentacao inconsistente a partir de: ${lines[pos].content}`, lines[pos].lineNo);
  }
  return root;
}

/* ------------------------------------------------------------------ *
 * 2. Tabelas do protocolo
 * ------------------------------------------------------------------ */

const TETOS = {
  // minimo_ramo alinhado a tabela da v3.1 (secao 3.0): A caiu de 4 para 3 e E de 3 para 2,
  // porque a antiga A4 foi absorvida pela P2 e a A5 foi eliminada.
  A: { alvo: 8, teto: 12, plugins: 8, minimo_ramo: 3 },
  B: { alvo: 7, teto: 10, plugins: 7, minimo_ramo: 3 },
  C: { alvo: 6, teto: 8, plugins: 6, minimo_ramo: 3 },
  D: { alvo: 6, teto: 8, plugins: 6, minimo_ramo: 3 },
  E: { alvo: 4, teto: 5, plugins: 4, minimo_ramo: 2 },
  F: { alvo: 6, teto: 8, plugins: 6, minimo_ramo: 3, por_cliente: true },
  G: { alvo: 6, teto: 8, plugins: 5, minimo_ramo: 2 },
  H: { alvo: 6, teto: 7, plugins: 5, minimo_ramo: 3 },
  I: { alvo: 5, teto: 6, plugins: 4, minimo_ramo: 3 },
};

const CAMADA_0 = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'];
// v2.1 numerava a Camada 0 como P0.1..P0.7. Sao as mesmas 7 perguntas (M-5), so mudou o rotulo:
// aceitar os dois evita reprovar cobertura por causa de nomenclatura.
const CAMADA_0_ALIAS = {P1: 'P0.1', P2: 'P0.2', P3: 'P0.3', P4: 'P0.4', P5: 'P0.5', P6: 'P0.6', P7: 'P0.7'};

const ZONAS = ['schema', 'imutavel', 'wiki', 'inbox', 'diario'];

const PLUGINS_CATALOGO = {
  'templater-obsidian': { gatilho: '>= 2 tipos', chaves: ['folder_templates'] },
  bases: { gatilho: '>= 3 tipos com frontmatter', chaves: ['paineis'] },
  dataview: { gatilho: '>= 3 tipos com frontmatter', chaves: ['paineis'] },
  calendar: { gatilho: '07-Diario/ ativo', chaves: ['pasta_diario', 'formato_data'] },
  'obsidian-git': { gatilho: 'P0.7 quer git', chaves: ['auto_commit_min', 'push_automatico', 'mensagem_padrao'] },
  quickadd: { gatilho: '>= 3 tipos de alta frequencia', chaves: ['atalhos'] },
  'obsidian-kanban': { gatilho: 'C2 com >= 3 etapas ou A2 com triagem', chaves: ['board_path', 'colunas'] },
  'obsidian-tasks-plugin': { gatilho: 'stack padrao (ESSENCIAL desde 2026-07-26)', chaves: ['global_filter'] },
  'obsidian-excalidraw-plugin': { gatilho: 'stack padrao (ESSENCIAL desde 2026-07-26)', chaves: ['pasta'] },
  'spaced-repetition': { gatilho: 'I3 = revisa', chaves: ['decks'] },
};

const MOTIVO_CLASSE = ['pedido_sem_rotina', 'confianca_baixa', 'fora_do_teto', 'contradicao_repetida', 'nao_citado', 'removido_a_pedido'];
const CONTEUDO_ORIGEM = ['citacao', 'fonte_raw', 'vazio'];
const CLASSIFICACOES_OK = ['aprovado', 'aprovado_com_ajuste', 'aprovado_por_omissao'];
const CLASSIFICACOES = [...CLASSIFICACOES_OK, 'recusado', 'abandonado'];

const GATILHO_T1 = ['reuniao gravada', 'reunião gravada', 'call gravada', 'gravada', 'transcricao', 'transcrição', 'audio', 'áudio'];
const GATILHO_T2 = ['reuniao recorrente', 'reunião recorrente', 'call de status', 'call semanal', 'reuniao toda', 'reunião toda', 'call toda'];
const GATILHO_T3 = ['sigilo', 'confidencial', 'nao pode vazar', 'não pode vazar', 'lgpd', 'paciente', 'prontuario', 'prontuário', 'dado sensivel', 'dado sensível', 'processo judicial', 'dado identificavel', 'dado identificável'];

const CAMPOS_OBRIGATORIOS_ENTREVISTA = [
  'ambiente.vault_path',
  'ambiente.destino_estado',
  'ambiente.confirmado_pelo_humano',
  'dono.nivel_tecnico',
  'arquetipo.primario',
  'trindade.fonte.confianca',
  'trindade.decisao.confianca',
  'trindade.cadencia.confianca',
  'entidades',
  'funcoes',
  'diario.ritmo',
  'criterio_de_sucesso',
  'sensibilidade.dado_sensivel',
  'lastro',
];

/* ------------------------------------------------------------------ *
 * 3. Utilitarios
 * ------------------------------------------------------------------ */

const get = (obj, dotted) => dotted.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
const arr = (v) => (Array.isArray(v) ? v : []);
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const semPrefixo = (h) => String(h == null ? '' : h).replace(/^sha256:/, '').trim().toLowerCase();

function normalizar(s) {
  return String(s == null ? '' : s)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function nivelPrimeiro(p) {
  const limpo = String(p).replace(/^\.?\//, '').replace(/\/+$/, '');
  return limpo.split('/')[0];
}

function ehPrimeiroNivel(p) {
  const limpo = String(p).replace(/^\.?\//, '').replace(/\/+$/, '');
  return limpo !== '' && !limpo.includes('/');
}

function temMacro(valor) {
  if (typeof valor === 'string') return /\{\{.*?\}\}|<%.*?%>/.test(valor);
  if (Array.isArray(valor)) return valor.some(temMacro);
  if (valor && typeof valor === 'object') return Object.values(valor).some(temMacro);
  return false;
}

/* ------------------------------------------------------------------ *
 * 4. Carga do run
 * ------------------------------------------------------------------ */

class UsageError extends Error {}

function carregarRun(runDir) {
  if (!fs.existsSync(runDir) || !fs.statSync(runDir).isDirectory()) {
    throw new UsageError(`Diretorio do run nao encontrado: ${runDir}\nCorrija: passe --run com o caminho de um diretorio _kit/runs/<run_id>/ existente.`);
  }

  const obrigatorios = ['00-run.yaml', '01-entrevista.yaml', '02-contrato.yaml', '03-aprovacao.yaml', 'transcricao.jsonl'];
  const faltando = obrigatorios.filter((f) => !fs.existsSync(path.join(runDir, f)));
  if (faltando.length) {
    throw new UsageError(
      `Arquivo(s) obrigatorio(s) ausente(s) em ${runDir}: ${faltando.join(', ')}\n` +
      'Corrija: a F1 so pode ser validada com o run completo. Gere os artefatos que faltam antes de rodar o validador.'
    );
  }

  const bruto = {};
  const parsed = {};
  const errosParse = [];
  // atestacao (§9.2): um registro por arquivo LIDO, na ordem de leitura.
  const lidos = [];
  const registrarLeitura = (nome, buf) => lidos.push({ path: nome, sha256: sha256(buf), bytes: buf.length });

  for (const nome of ['00-run.yaml', '01-entrevista.yaml', '02-contrato.yaml', '03-aprovacao.yaml']) {
    const p = path.join(runDir, nome);
    bruto[nome] = fs.readFileSync(p);
    registrarLeitura(nome, bruto[nome]);
    try {
      parsed[nome] = parseYaml(bruto[nome].toString('utf8'));
    } catch (e) {
      parsed[nome] = null;
      errosParse.push(`${nome}: ${e.message}`);
    }
  }

  const transcricao = [];
  const errosJsonl = [];
  const bufTranscricao = fs.readFileSync(path.join(runDir, 'transcricao.jsonl'));
  registrarLeitura('transcricao.jsonl', bufTranscricao);
  const txtTranscricao = bufTranscricao.toString('utf8');
  txtTranscricao.split(/\r?\n/).forEach((linha, idx) => {
    if (linha.trim() === '') return;
    try {
      transcricao.push(JSON.parse(linha));
    } catch (e) {
      errosJsonl.push(`transcricao.jsonl linha ${idx + 1}: ${e.message}`);
    }
  });

  const ajustes = [];
  const ajustesPath = path.join(runDir, 'ajustes.jsonl');
  if (fs.existsSync(ajustesPath)) {
    const bufAjustes = fs.readFileSync(ajustesPath);
    registrarLeitura('ajustes.jsonl', bufAjustes);
    bufAjustes.toString('utf8').split(/\r?\n/).forEach((linha, idx) => {
      if (linha.trim() === '') return;
      try {
        ajustes.push(JSON.parse(linha));
      } catch (e) {
        errosJsonl.push(`ajustes.jsonl linha ${idx + 1}: ${e.message}`);
      }
    });
  }

  return {
    runDir,
    bruto,
    run: parsed['00-run.yaml'],
    entrevista: parsed['01-entrevista.yaml'],
    contrato: parsed['02-contrato.yaml'],
    aprovacao: parsed['03-aprovacao.yaml'],
    transcricao,
    ajustes,
    errosParse,
    errosJsonl,
    lidos,
  };
}

/* ------------------------------------------------------------------ *
 * 4.1 Atestacao (§9.2) — o relatorio nao pode ser forjavel por transcricao
 * ------------------------------------------------------------------ *
 * assinatura = sha256( JSON.stringify({arquivos_validados, resultados, executor_sha256}) )
 * com `resultados` reduzido a {id, status, detalhe}, na ordem de ORDEM_SAIDA.
 * Receita publicada de proposito: a F3 recalcula e compara (PASSO 0 do gate).
 * ------------------------------------------------------------------ */

function caminhoDesteExecutor() {
  return path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
}

function hashDoExecutor() {
  try {
    return sha256(fs.readFileSync(caminhoDesteExecutor()));
  } catch {
    return null;
  }
}

export function calcularAssinatura(arquivosValidados, resultados, executorSha256) {
  const material = JSON.stringify({
    arquivos_validados: arquivosValidados,
    resultados: resultados.map(({ id, status, detalhe }) => ({ id, status, detalhe })),
    executor_sha256: executorSha256,
  });
  return sha256(Buffer.from(material, 'utf8'));
}

/* ------------------------------------------------------------------ *
 * 5. Derivados
 * ------------------------------------------------------------------ */

function componentes(ctx) {
  const c = ctx.contrato || {};
  const lista = [];
  arr(c.pastas).forEach((p) => lista.push({ grupo: 'pastas', kind: 'pasta', label: p && p.path, node: p, origem: p && p.origem }));
  arr(c.tipos).forEach((t) => lista.push({ grupo: 'tipos', kind: 'tipo', label: t && t.id, node: t, origem: t && t.origem }));
  arr(c.plugins).forEach((p) => lista.push({ grupo: 'plugins', kind: 'plugin', label: p && p.id, node: p, origem: p && p.origem }));
  arr(c.operacoes).forEach((o) => lista.push({ grupo: 'operacoes', kind: 'operacao', label: o && o.comando, node: o, origem: o && o.origem }));
  if (c.cadencia && c.cadencia.origem) lista.push({ grupo: 'cadencia', kind: 'cadencia', label: 'cadencia', node: c.cadencia, origem: c.cadencia.origem });
  if (c.git && c.git.origem) lista.push({ grupo: 'git', kind: 'git', label: 'git', node: c.git, origem: c.git.origem });
  return lista;
}

function derivar(ctx) {
  const c = ctx.contrato || {};
  const e = ctx.entrevista || {};
  const t = ctx.transcricao;

  const descoberta = t.filter((l) => l.fase === 'descoberta');
  const ajuste = t.filter((l) => l.fase === 'ajuste');
  const arquetipo = get(e, 'arquetipo.primario');
  const tetos = TETOS[arquetipo] || null;

  const pastas = arr(c.pastas);
  const primeiroNivel = new Set(pastas.map((p) => p && p.path).filter(Boolean).map(nivelPrimeiro));
  const clientes = pastas.filter((p) => p && /^Clientes\/[^/]+\/?$/.test(String(p.path))).length;

  const comps = componentes(ctx);
  const avaliaveis = comps.filter((x) => ['pastas', 'tipos', 'plugins', 'operacoes'].includes(x.grupo) && get(x, 'origem.tipo') !== 'obrigatorio');
  const defaults = avaliaveis.filter((x) => get(x, 'origem.tipo') === 'default');
  const densidade = avaliaveis.length === 0 ? 0 : defaults.length / avaliaveis.length;

  let duracao = null;
  const primeiros = t.map((l) => l.ts_pergunta).filter(Boolean).sort();
  const ultimos = t.map((l) => l.ts_resposta).filter(Boolean).sort();
  if (primeiros.length && ultimos.length) {
    const ms = new Date(ultimos[ultimos.length - 1]) - new Date(primeiros[0]);
    if (!Number.isNaN(ms)) duracao = Math.round(ms / 60000);
  }

  let alvo = tetos ? tetos.alvo : null;
  let teto = tetos ? tetos.teto : null;
  if (tetos && tetos.por_cliente) { alvo += clientes; teto += clientes; }

  return {
    perguntas_descoberta: descoberta.length,
    perguntas_ajuste: ajuste.length,
    duracao_min: duracao,
    pastas_primeiro_nivel: primeiroNivel.size,
    alvo_arquetipo: alvo,
    teto_arquetipo: teto,
    teto_plugins_arquetipo: tetos ? tetos.plugins : null,
    tipos: arr(c.tipos).length,
    plugins: arr(c.plugins).length,
    componentes_avaliaveis: avaliaveis.length,
    componentes_default: defaults.length,
    densidade_default: Number(densidade.toFixed(4)),
    trindade_completa: trindadeCompleta(ctx).completa,
    // v3.1: os tres numeros do eixo novo — funcao primaria, ritmo do diario e quantas secoes
    // o daily tem. Conferiveis a mao contra o testemunho, que e para o que os derivados servem.
    funcao_primaria: (arr(get(e, 'funcoes')).find((f) => f && Number(f.rank) === 1) || {}).id || null,
    diario_ritmo: get(e, 'diario.ritmo') || null,
    diario_secoes: arr(get(e, 'diario.secoes')).length,
    cobertura: null, // preenchido pelo C-P19
  };
}

function origemDoCampoTrindade(ctx, campo) {
  const e = ctx.entrevista || {};
  const direto = get(e, `trindade.${campo}.origem.tipo`);
  if (direto) return direto;
  const item = arr(e.lastro).find((l) => l && String(l.campo) === `trindade.${campo}`);
  if (item) return item.tipo || 'default';
  return 'ausente';
}

function trindadeCompleta(ctx) {
  const e = ctx.entrevista || {};
  const detalhes = [];
  let completa = true;
  for (const campo of ['fonte', 'decisao', 'cadencia']) {
    const conf = get(e, `trindade.${campo}.confianca`);
    const orig = origemDoCampoTrindade(ctx, campo);
    const okConf = ['alta', 'media'].includes(String(conf));
    const okOrig = orig !== 'default' && orig !== 'ausente';
    if (!okConf || !okOrig) {
      completa = false;
      detalhes.push(`${campo}: confianca=${conf == null ? 'ausente' : conf}${okOrig ? '' : `, lastro=${orig}`}`);
    }
  }
  return { completa, detalhes };
}

/* ------------------------------------------------------------------ *
 * 6. Verificacao de citacao contra a transcricao
 * ------------------------------------------------------------------ */

function verificarCitacao(ctx, citacao, transcricaoN, ondeLabel) {
  if (citacao == null || String(citacao).trim() === '') {
    return { ok: false, msg: `${ondeLabel}: origem "humano" sem "citacao". Corrija: cole em origem.citacao o trecho literal da fala da pessoa (copiado de transcricao.jsonl) ou mude origem.tipo para "default".` };
  }
  if (transcricaoN == null) {
    return { ok: false, msg: `${ondeLabel}: origem "humano" sem "transcricao_n". Corrija: aponte o numero da linha de transcricao.jsonl de onde a citacao saiu.` };
  }
  const linha = ctx.transcricao.find((l) => Number(l.n) === Number(transcricaoN));
  if (!linha) {
    return { ok: false, msg: `${ondeLabel}: transcricao_n=${transcricaoN} nao existe em transcricao.jsonl. Corrija: use o "n" real da linha que contem a resposta citada.` };
  }
  // Regra de comprimento minimo (anti-trivialidade, secao 7.3): citacao: "e" passaria em
  // qualquer resposta e daria lastro humano a qualquer componente.
  const norm = normalizar(citacao);
  if (norm.length < 12 || norm.split(' ').filter(Boolean).length < 2) {
    return { ok: false, msg: `${ondeLabel}: a citacao "${citacao}" e curta demais para servir de lastro (minimo: 12 caracteres e 2 palavras depois de normalizar). Corrija: cite um trecho que identifique a fala, ou reclassifique o componente como origem.tipo: default.` };
  }

  const resposta = String(linha.resposta_literal == null ? '' : linha.resposta_literal);
  // Comparacao normalizada nos DOIS lados (secao 7.3): NFC -> minusculas -> sem diacriticos ->
  // espacos colapsados. Transcricao real sai sem acento e com espaco irregular; exigir byte a byte
  // reprovaria o testemunho por causa da digitacao, nao do conteudo.
  if (normalizar(resposta).includes(norm)) return { ok: true, linha };

  const outra = ctx.transcricao.find((l) => normalizar(l.resposta_literal).includes(norm));
  if (outra) {
    return { ok: false, msg: `${ondeLabel}: a citacao "${citacao}" NAO esta na resposta n=${transcricaoN} (id ${linha.id}), mas esta na linha n=${outra.n} (id ${outra.id}). Corrija: troque transcricao_n para ${outra.n}.` };
  }
  return { ok: false, msg: `${ondeLabel}: a citacao "${citacao}" nao e substring de nenhuma resposta_literal da transcricao (verificado contra n=${transcricaoN}, id ${linha.id}). Corrija: use as palavras exatas da pessoa, ou reclassifique o componente como origem.tipo: default (lembrando que default conta para a densidade do C-P20).` };
}

function resolverDerivaDe(ctx, alvo) {
  const c = ctx.contrato || {};
  const s = String(alvo == null ? '' : alvo).trim();
  if (s === '') return false;
  // aceita tanto `grupo[chave]` quanto o caminho aninhado `grupo[chave].campo[valor]`
  // (ex.: tipos[daily].secoes_do_corpo[## Inbox rapido]) — resolve o componente base e,
  // quando ha campo, confere que o campo existe nele.
  const m = s.match(/^([a-z_]+)\[([^\]]+)\](.*)$/i);
  if (m) {
    const grupo = m[1];
    const chave = m[2];
    const resto = m[3];
    const lista = arr(c[grupo]);
    const base = lista.find((x) => x && (String(x.path) === chave || String(x.id) === chave || String(x.comando) === chave || String(x.comando) === `*${chave}`));
    if (!base) return false;
    if (resto === '') return true;
    const campo = resto.replace(/^\./, '').split('[')[0];
    if (campo === '') return true;
    const v = base[campo];
    return v !== undefined && v !== null;
  }
  const v = get(c, s);
  if (Array.isArray(v)) return v.length > 0;
  return v !== undefined && v !== null && v !== false;
}

/* ------------------------------------------------------------------ *
 * 7. Os 24 checks
 * ------------------------------------------------------------------ */

const ok = (detalhe) => ({ status: 'ok', detalhe });
const aviso = (detalhe) => ({ status: 'aviso', detalhe });
const bloqueia = (detalhe) => ({ status: 'bloqueia', detalhe });
const forcaMinimo = (detalhe) => ({ status: 'forca_minimo', detalhe });

const CHECKS = [
  /* ---------------- C-P19 — cobertura (VETO-1), avaliado PRIMEIRO -------- */
  {
    id: 'C-P19',
    titulo: 'Cobertura de perguntas (VETO-1)',
    severidade: 'BLOQUEIO',
    fn(ctx, d) {
      const e = ctx.entrevista || {};
      const t = ctx.transcricao;
      const ids = new Set(t.map((l) => String(l.id)));
      const falhas = [];

      const c0Faltando = CAMADA_0.filter((q) => !ids.has(q) && !ids.has(CAMADA_0_ALIAS[q]));
      if (c0Faltando.length) {
        falhas.push(`faltam perguntas da Camada 0: ${c0Faltando.join(', ')}. Corrija: retome a entrevista e faca essas perguntas com o texto literal da secao 2.`);
      }

      const textoTudo = t.map((l) => normalizar(l.resposta_literal)).join(' | ');
      // v3.1: as fontes sao descritas na P2 e o ritmo na P5. v2.1: P0.3 e P0.5.
      const respostaDe = (...idsQ) => normalizar((t.find((l) => idsQ.includes(String(l.id))) || {}).resposta_literal);
      const respP03 = respostaDe('P2', 'P0.3');
      const respP05 = respostaDe('P5', 'P0.5');
      const gatilhadas = [];
      if (GATILHO_T1.some((g) => respP03.includes(normalizar(g)))) gatilhadas.push('T1');
      if (GATILHO_T2.some((g) => respP05.includes(normalizar(g)))) gatilhadas.push('T2');
      if (GATILHO_T3.some((g) => textoTudo.includes(normalizar(g))) || get(e, 'arquetipo.primario') === 'H') gatilhadas.push('T3');

      const naoFeitas = gatilhadas.filter((g) => !ids.has(g));
      const cobertaPorRegistro = naoFeitas.filter((g) => g === 'T3' && get(e, 'sensibilidade.perguntado_em'));
      const realmenteFaltando = naoFeitas.filter((g) => !cobertaPorRegistro.includes(g));
      if (realmenteFaltando.length) {
        falhas.push(`transversais gatilhadas e nao feitas: ${realmenteFaltando.join(', ')}. Corrija: faca essas perguntas (secao 3.0) e grave a linha em transcricao.jsonl.`);
      }

      const arqu = get(e, 'arquetipo.primario');
      const tetos = TETOS[arqu];
      if (!tetos) {
        falhas.push(`arquetipo.primario ausente ou invalido ("${arqu}"). Corrija: classifique o arquetipo (A..I) a partir da P0.1; se ficou indefinido, use E com modo minimo.`);
      } else {
        const ramo = t.filter((l) => Number(l.camada) === 1).length;
        if (ramo < tetos.minimo_ramo) {
          falhas.push(`perguntas de ramo insuficientes: ${ramo} de ${tetos.minimo_ramo} exigidas para o arquetipo ${arqu}. Corrija: faca as perguntas obrigatorias do ramo (secao 3.0).`);
        }
      }

      const campoVazio = CAMPOS_OBRIGATORIOS_ENTREVISTA.filter((campo) => {
        const v = get(e, campo);
        if (v === undefined || v === null) return true;
        if (Array.isArray(v) && v.length === 0) return true;
        return false;
      });
      if (campoVazio.length) {
        falhas.push(`campos obrigatorios de 01-entrevista.yaml vazios: ${campoVazio.join(', ')}. Corrija: preencha com o que a pessoa disse (nunca com inferencia).`);
      }

      if (falhas.length) {
        d.cobertura = false;
        return bloqueia(`VETO-1 — a entrevista nao acabou. ${falhas.join(' | ')}`);
      }
      d.cobertura = true;
      const ramo = t.filter((l) => Number(l.camada) === 1).length;
      return ok(`7/7 camada 0; ${gatilhadas.length}/${gatilhadas.length} transversais gatilhadas (${gatilhadas.join(', ') || 'nenhuma'}); ${ramo} de ramo (minimo ${arqu} = ${tetos ? tetos.minimo_ramo : '?'}); campos obrigatorios completos`);
    },
  },

  /* ---------------- C-P01 — Trindade -------------------------------- */
  {
    id: 'C-P01',
    titulo: 'Trindade completa (fonte, decisao, cadencia)',
    severidade: 'FORCA_MINIMO',
    fn(ctx) {
      const r = trindadeCompleta(ctx);
      if (r.completa) return ok('fonte/decisao/cadencia com confianca alta ou media e nenhuma de origem default');
      return forcaMinimo(`Trindade incompleta (${r.detalhes.join('; ')}). Isso NAO bloqueia por si so, mas obriga modo: minimo (regra M1). Corrija: coloque modo: minimo no 00-run.yaml e no 02-contrato.yaml, ou volte a entrevista para fechar o elemento aberto.`);
    },
  },

  /* ---------------- C-P02 — tetos de estrutura ---------------------- */
  {
    id: 'C-P02',
    titulo: 'Teto e alvo de pastas de 1o nivel',
    severidade: 'BLOQUEIO / AVISO',
    fn(ctx, d) {
      const arqu = get(ctx.entrevista, 'arquetipo.primario');
      if (!TETOS[arqu]) return bloqueia(`arquetipo "${arqu}" desconhecido: nao ha teto aplicavel. Corrija: use um arquetipo de A a I em 01-entrevista.yaml.`);
      const n = d.pastas_primeiro_nivel;
      const modo = get(ctx.contrato, 'modo') || get(ctx.run, 'modo');

      if (modo === 'minimo') {
        const wikiNaoObrig = arr(ctx.contrato.pastas).filter((p) => p && p.zona === 'wiki' && get(p, 'origem.tipo') !== 'obrigatorio');
        if (wikiNaoObrig.length > 3) {
          return bloqueia(`modo minimo permite no maximo 3 pastas de wiki alem da camada obrigatoria; ha ${wikiNaoObrig.length} (${wikiNaoObrig.map((p) => p.path).join(', ')}). Corrija: mova as excedentes para excluidos[] com motivo_classe: fora_do_teto.`);
        }
        const nTipos = arr(ctx.contrato.tipos).length;
        if (nTipos < 1 || nTipos > 4) {
          return bloqueia(`modo minimo permite de 1 a 4 tipos; ha ${nTipos}. Corrija: reduza tipos[] ao que tem citacao propria.`);
        }
      }

      if (n > d.teto_arquetipo) {
        return bloqueia(`${n} pastas de 1o nivel contra o teto ${d.teto_arquetipo} do arquetipo ${arqu}. Corrija: corte ${n - d.teto_arquetipo} pasta(s) de 1o nivel e registre cada corte em excluidos[] com motivo_classe: fora_do_teto.`);
      }
      if (n > d.alvo_arquetipo) {
        return aviso(`${n} pastas de 1o nivel: dentro do teto (${d.teto_arquetipo}), acima do alvo (${d.alvo_arquetipo}). Sugerir corte na confirmacao`);
      }
      return ok(`${n} pastas de 1o nivel: dentro do alvo (${d.alvo_arquetipo}) e do teto (${d.teto_arquetipo})`);
    },
  },

  /* ---------------- C-P03 — tipo -> pasta --------------------------- */
  {
    id: 'C-P03',
    titulo: 'Todo tipo tem pasta declarada e existente',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const pastas = new Set(arr(ctx.contrato.pastas).map((p) => p && String(p.path)));
      const falhas = [];
      for (const t of arr(ctx.contrato.tipos)) {
        if (!t || !t.pasta) {
          falhas.push(`tipo "${t && t.id}" sem campo "pasta"`);
          continue;
        }
        const base = String(t.pasta).replace(/\*\*$/, '').replace(/\/+$/, '/');
        const existe = pastas.has(String(t.pasta)) || [...pastas].some((p) => p && String(p).startsWith(base));
        if (!existe) falhas.push(`tipo "${t.id}" aponta para a pasta "${t.pasta}", que nao existe em pastas[]`);
      }
      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: crie a pasta em pastas[] (com zona e origem) ou remova o tipo — todo tipo tem exatamente uma pasta (invariante da secao 5.4).`);
      }
      return ok(`${arr(ctx.contrato.tipos).length} tipos, ${arr(ctx.contrato.tipos).length} pastas correspondentes`);
    },
  },

  /* ---------------- C-P04 — pasta -> tipo ou seed ------------------- */
  {
    id: 'C-P04',
    titulo: 'Toda pasta de wiki/inbox/diario nao-container tem tipo ou seed',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const tipos = arr(ctx.contrato.tipos);
      const seeds = arr(get(ctx.contrato, 'seed.paginas'));
      const alvo = arr(ctx.contrato.pastas).filter((p) => p && ['wiki', 'inbox', 'diario'].includes(p.zona) && p.container !== true);
      const containers = arr(ctx.contrato.pastas).filter((p) => p && ['wiki', 'inbox', 'diario'].includes(p.zona) && p.container === true);
      const orfas = [];
      for (const p of alvo) {
        const temTipo = tipos.some((t) => t && String(t.pasta) === String(p.path));
        const temSeed = seeds.some((s) => s && String(s.path).startsWith(String(p.path)));
        if (!temTipo && !temSeed) orfas.push(p.path);
      }
      if (orfas.length) {
        return bloqueia(`pasta(s) sem tipo e sem seed: ${orfas.join(', ')}. Corrija: de um tipo a cada pasta (tabela da secao 5.4), crie uma pagina seed nela, marque container: true se ela so agrupa subpastas, ou remova a pasta (pasta vazia e divida cognitiva).`);
      }
      return ok(`${alvo.length} pastas nao-container em wiki/inbox/diario, todas com tipo; ${containers.length} containers isentos (${containers.map((p) => p.path).join(', ') || 'nenhum'})`);
    },
  },

  /* ---------------- C-P05 — plugin tem gatilho ---------------------- */
  {
    id: 'C-P05',
    titulo: 'Todo plugin tem gatilho na tabela 5.5',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const falhas = [];
      for (const p of arr(ctx.contrato.plugins)) {
        if (!p || !p.id) { falhas.push('plugin sem id'); continue; }
        if (!PLUGINS_CATALOGO[p.id]) {
          falhas.push(`plugin "${p.id}" nao esta na tabela de gatilhos da secao 5.5`);
          continue;
        }
        if (!p.origem || !get(p, 'origem.tipo')) {
          falhas.push(`plugin "${p.id}" sem origem.tipo (gatilho nao registrado)`);
        }
      }
      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: use somente plugins da tabela 5.5 e grave origem com o gatilho (regra R-PLUG-*, mais citacao se o pedido foi humano). Plugin sem gatilho e enfeite.`);
      }
      return ok(`${arr(ctx.contrato.plugins).length} plugins, ${arr(ctx.contrato.plugins).length} gatilhos`);
    },
  },

  /* ---------------- C-P06 — teto de plugins ------------------------- */
  {
    id: 'C-P06',
    titulo: 'Teto de plugins (iniciante = 4)',
    severidade: 'BLOQUEIO',
    fn(ctx, d) {
      const nivel = get(ctx.entrevista, 'dono.nivel_tecnico');
      const n = arr(ctx.contrato.plugins).length;
      const limiteArq = d.teto_plugins_arquetipo;
      const limite = nivel === 'iniciante' ? Math.min(4, limiteArq == null ? 4 : limiteArq) : (limiteArq == null ? n : limiteArq);
      if (n > limite) {
        return bloqueia(`${n} plugins com limite ${limite} (nivel_tecnico=${nivel}). Corrija: corte ${n - limite} plugin(s) pela ordem inversa da secao 5.5 (spaced-repetition -> kanban -> calendar -> quickadd -> excalidraw -> tasks -> git -> bases -> templater) e registre cada corte em excluidos[] com motivo_classe: fora_do_teto.`);
      }
      return ok(`nivel_tecnico=${nivel}, ${n} plugins (limite ${limite})`);
    },
  },

  /* ---------------- C-P07 — dado sensivel (VETO-16) ----------------- */
  {
    id: 'C-P07',
    titulo: 'Dado sensivel em destino indevido (VETO-16)',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const sensivel = get(ctx.entrevista, 'sensibilidade.dado_sensivel') === true;
      const repo = get(ctx.contrato, 'git.repositorio');
      const sync = get(ctx.entrevista, 'sensibilidade.sync_nuvem_permitido');
      if (!sensivel) return ok(`dado_sensivel=false; repositorio=${repo}; VETO-16 nao aplicavel`);
      const falhas = [];
      if (!['privado', 'nenhum'].includes(String(repo))) falhas.push(`git.repositorio="${repo}" (so "privado" ou "nenhum" sao aceitos)`);
      if (sync !== false) falhas.push(`sensibilidade.sync_nuvem_permitido=${sync} (tem que ser false)`);
      if (falhas.length) {
        return bloqueia(`VETO-16 — ${falhas.join(' e ')}. Corrija: material com dado identificavel nunca vai para repositorio publico nem para sync em nuvem. Ajuste git.repositorio e sync_nuvem_permitido antes de qualquer scaffold.`);
      }
      return ok('dado_sensivel=true com repositorio privado/nenhum e sync desligado');
    },
  },

  /* -------- C-P08 — camada de diario e nucleo obrigatorio (R-OBR-08) -------- */
  {
    id: 'C-P08',
    titulo: 'Camada de diario e nucleo irredutivel',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const tipo = get(ctx.entrevista, 'trindade.cadencia.tipo');
      const falhas = [];

      // M-2 (v3.0): `cadencia.daily_notes` NAO existe mais. O diario nao e opcao de cadencia —
      // o ritmo de ESCRITA vive em `diario.ritmo`, e a pasta existe sempre.
      if (get(ctx.contrato, 'cadencia.daily_notes') !== undefined) {
        falhas.push('o contrato ainda tem "cadencia.daily_notes". Corrija: apague o campo — ele foi removido na v3.0. O diario nao e opcao de cadencia; o ritmo de escrita vive em diario.ritmo no testemunho');
      }

      const ritmo = get(ctx.entrevista, 'diario.ritmo');
      if (!['diario', 'por_sessao'].includes(String(ritmo))) {
        falhas.push(`diario.ritmo="${ritmo}" em 01-entrevista.yaml. Corrija: use "diario" (nota todo dia util) ou "por_sessao" (nota sob demanda, so nos dias com trabalho) — a P6 e a P5 dao a resposta`);
      }

      const pastaDiario = arr(ctx.contrato.pastas).find((p) => p && p.zona === 'diario');
      if (!pastaDiario) falhas.push('nenhuma pasta com zona: diario em pastas[]');

      // R-OBR-08: o diario e nucleo, entao a origem dele e "obrigatorio" — igual a
      // 06-Fontes-Raw/ e 00-Sistema/. Derivar da entrevista e o erro que este check pega.
      if (pastaDiario) {
        const origemDiario = String(get(pastaDiario, 'origem.tipo'));
        if (origemDiario !== 'obrigatorio') {
          falhas.push(
            `a pasta de diario "${pastaDiario.path}" tem origem.tipo="${origemDiario}". ` +
            'Corrija: troque o bloco inteiro por origem: {tipo: obrigatorio, regra: "R-OBR-08"} e apague a citacao, o pergunta_id, o transcricao_n e o confianca — nada disso se aplica a componente que nao foi escolhido'
          );
        }
      }

      const tipoDaily = arr(ctx.contrato.tipos).find((t) => t && String(t.id) === 'daily');
      if (!tipoDaily) {
        falhas.push('o tipo "daily" nao existe em tipos[]');
      } else {
        const origemDaily = String(get(tipoDaily, 'origem.tipo'));
        if (origemDaily !== 'obrigatorio') {
          falhas.push(
            `o tipo "daily" tem origem.tipo="${origemDaily}". ` +
            'Corrija: troque por origem: {tipo: obrigatorio, regra: "R-OBR-08"} — a §7.1 lista "07-Diario/ + tipo daily + template Daily" como um componente obrigatorio so'
          );
        }
      }

      // v3.1: as secoes do corpo do daily saem da P6 — de 1 a 5, nunca vazio nem inchado.
      if (tipoDaily) {
        const secoes = arr(get(tipoDaily, 'secoes_do_corpo'));
        if (secoes.length < 1 || secoes.length > 5) {
          falhas.push(`tipos[daily].secoes_do_corpo tem ${secoes.length} entrada(s). Corrija: de 1 a 5 secoes, tiradas da resposta da P6 ("o que precisa estar no registro do dia") — sem secao o daily e uma folha em branco; com mais de 5 vira formulario`);
        }
      }

      // resumo periodico exige ritmo de calendario declarado na Trindade
      const resumo = get(ctx.contrato, 'cadencia.resumo_periodico');
      if (resumo != null && String(resumo) !== 'nenhum' && !['diaria', 'semanal', 'mensal'].includes(String(tipo))) {
        falhas.push(`cadencia.resumo_periodico="${resumo}" com trindade.cadencia.tipo="${tipo}". Corrija: resumo periodico exige ritmo de calendario (diaria, semanal ou mensal); sem isso, desligue o resumo`);
      }

      const excluido = arr(ctx.contrato.excluidos).find((e) => e && /07-Diario|diario|daily/i.test(String(e.item || e.id || '')));
      if (excluido) {
        falhas.push(`a camada de diario aparece em excluidos[] ("${excluido.item || excluido.id}")`);
      }

      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: a camada de diario e nucleo irredutivel (R-OBR-08), como 06-Fontes-Raw/, index.md e log.md. Ela entra em TODO vault, inclusive no minimo, e nao e derivada da entrevista — a cadencia define o RITMO do registro (por dia de calendario x por sessao de trabalho), nunca a existencia do diario. Um vault nao serve so para nao perder dado: serve para saber o que falta fazer, e o diario e a unica camada que responde isso.`);
      }
      return ok(`camada de diario presente com origem obrigatoria (R-OBR-08), na pasta e no tipo; ritmo=${ritmo}; ${arr(get(tipoDaily, 'secoes_do_corpo')).length} secoes do corpo`);
    },
  },

  /* ---------------- C-P09 — lastro das origens ---------------------- */
  {
    id: 'C-P09',
    titulo: 'Citacao substring exata e deriva_de resolvido',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const falhas = [];
      let humano = 0; let derivado = 0; let obrigatorio = 0; let padrao = 0;

      for (const comp of componentes(ctx)) {
        const label = `${comp.grupo}[${comp.label}]`;
        const o = comp.origem;
        if (!o || !o.tipo) {
          falhas.push(`${label}: sem origem.tipo. Corrija: declare origem.tipo (humano | derivado | obrigatorio | default).`);
          continue;
        }
        if (o.tipo === 'humano') {
          humano++;
          const r = verificarCitacao(ctx, o.citacao, o.transcricao_n, label);
          if (!r.ok) falhas.push(r.msg);
        } else if (o.tipo === 'derivado') {
          derivado++;
          if (!resolverDerivaDe(ctx, o.deriva_de)) {
            falhas.push(`${label}: deriva_de="${o.deriva_de}" nao resolve para nenhum componente do contrato. Corrija: aponte para um caminho existente, por exemplo pastas[07-Diario/], tipos, operacoes[capture_passiva] ou cadencia.resumo_periodico.`);
          }
        } else if (o.tipo === 'obrigatorio') {
          obrigatorio++;
          if (!o.regra) falhas.push(`${label}: origem obrigatorio sem "regra". Corrija: cite a regra R-OBR-* da secao 5.1.`);
        } else if (o.tipo === 'default') {
          padrao++;
        } else {
          falhas.push(`${label}: origem.tipo "${o.tipo}" invalido. Corrija: use humano, derivado, obrigatorio ou default.`);
        }
      }

      // lastro do testemunho (regra de integridade da secao 6.2)
      let lastroOk = 0;
      arr(get(ctx.entrevista, 'lastro')).forEach((l, i) => {
        if (!l) return;
        if (String(l.tipo) !== 'humano') return;
        const r = verificarCitacao(ctx, l.citacao, l.transcricao_n, `01-entrevista.yaml lastro[${i}] (${l.campo})`);
        if (r.ok) lastroOk++; else falhas.push(r.msg);
      });

      if (falhas.length) return bloqueia(falhas.join(' | '));
      return ok(`${humano} origens humano com citacao substring verificada; ${derivado} derivado com deriva_de resolvido; ${obrigatorio} obrigatorio; ${padrao} default; ${lastroOk} itens de lastro verificados`);
    },
  },

  /* ---------------- C-P10 — duplo hash da aprovacao ----------------- */
  {
    id: 'C-P10',
    titulo: 'Duplo hash: o que foi mostrado x o que sera construido',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const ap = ctx.aprovacao || {};

      // §10.6 — `aprovado_pelo_humano` foi REMOVIDO do kit (nao rebaixado, nao renomeado).
      // Um booleano rotulado "flag de conveniencia" e uma arma carregada em cima da mesa:
      // o proximo consumidor le a flag em vez do hash e reintroduz o defeito da v1.0.
      if (Object.prototype.hasOwnProperty.call(ap, 'aprovado_pelo_humano')) {
        return bloqueia('03-aprovacao.yaml contem "aprovado_pelo_humano". Corrija: apague a chave. Ela foi REMOVIDA do kit na v2.1 — o controle e o hash. Quem quer saber se foi aprovado le historico[aprovacao_vigente].resposta_humana.classificacao e confere os dois sha256.');
      }

      const vigente = ap.aprovacao_vigente;
      if (vigente == null) {
        return bloqueia('03-aprovacao.yaml sem "aprovacao_vigente". Corrija: aponte a rodada valida (numero) que contem o consentimento em vigor.');
      }
      const entrada = arr(ap.historico).find((h) => h && Number(h.rodada) === Number(vigente));
      if (!entrada) {
        return bloqueia(`aprovacao_vigente=${vigente} nao existe em historico[]. Corrija: registre a rodada ${vigente} com apresentacao, objeto_aprovado e resposta_humana.`);
      }

      const falhas = [];

      // 1. hash do contrato
      const shaContrato = sha256(ctx.bruto['02-contrato.yaml']);
      const declarado = semPrefixo(get(entrada, 'objeto_aprovado.sha256'));
      if (!declarado) {
        falhas.push('rodada vigente sem objeto_aprovado.sha256. Corrija: grave o sha256 do 02-contrato.yaml exatamente como ele estava quando o humano aprovou.');
      } else if (declarado !== shaContrato) {
        falhas.push(`VETO-13 — o que vou construir NAO e o que foi aprovado. sha256(02-contrato.yaml)=${shaContrato}, aprovado=${declarado}. Corrija: o contrato mudou depois da aprovacao; reapresente (nova revisao/rodada) e colha nova aprovacao.`);
      }

      // 2. hash da apresentacao
      const arquivoApres = get(entrada, 'apresentacao.arquivo');
      const shaApresDecl = semPrefixo(get(entrada, 'apresentacao.sha256'));
      if (!arquivoApres || !shaApresDecl) {
        falhas.push('rodada vigente sem apresentacao.arquivo ou apresentacao.sha256. Corrija: gere apresentacao-rev<N>.md por render(contrato) e registre nome + sha256.');
      } else {
        const p = path.join(ctx.runDir, arquivoApres);
        if (!fs.existsSync(p)) {
          falhas.push(`apresentacao "${arquivoApres}" declarada mas ausente no run. Corrija: mantenha no run o texto EXATO exibido ao humano.`);
        } else {
          const shaApres = sha256(fs.readFileSync(p));
          if (shaApres !== shaApresDecl) {
            falhas.push(`VETO-13 — o que foi mostrado nao e o que esta registrado. sha256(${arquivoApres})=${shaApres}, registrado=${shaApresDecl}. Corrija: nao edite a apresentacao depois de apresentada; gere uma nova revisao.`);
          }
        }
      }

      if (get(entrada, 'vinculo.render_confere') === false) {
        falhas.push('vinculo.render_confere=false: o render do contrato nao bate com a apresentacao. Corrija: regenere apresentacao-rev<N>.md a partir do contrato vigente.');
      }

      // 3. classificacao
      const cls = get(entrada, 'resposta_humana.classificacao');
      if (!CLASSIFICACOES.includes(String(cls))) {
        falhas.push(`classificacao "${cls}" invalida. Corrija: use aprovado, aprovado_com_ajuste, aprovado_por_omissao, recusado ou abandonado.`);
      } else if (!CLASSIFICACOES_OK.includes(String(cls))) {
        falhas.push(`classificacao "${cls}" nao autoriza construir. Corrija: sem aprovacao explicita o vault nao nasce (secao 8.6).`);
      }
      if (!get(entrada, 'resposta_humana.literal')) {
        falhas.push('resposta_humana.literal ausente. Corrija: grave a fala exata do humano — o gate e a prova do consentimento, nao a intencao do agente.');
      }

      // 4. aprovado_por_omissao exige modo minimo
      const modo = get(ctx.contrato, 'modo') || get(ctx.run, 'modo');
      if (String(cls) === 'aprovado_por_omissao' && modo !== 'minimo') {
        falhas.push(`classificacao=aprovado_por_omissao com modo="${modo}". Corrija: consentimento por omissao so constroi o minimo (regra M6). Coloque modo: minimo e reduza o escopo.`);
      }

      if (falhas.length) return bloqueia(falhas.join(' | '));
      return ok(`hash do contrato e da apresentacao conferem na rodada ${vigente}`);
    },
  },

  /* ---------------- C-P11 — parse e schema -------------------------- */
  {
    id: 'C-P11',
    titulo: 'YAML/JSONL fazem parse e batem com schema_versao',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const falhas = [...ctx.errosParse, ...ctx.errosJsonl];
      const esperado = {
        '00-run.yaml': 'memex-kit/run',
        '01-entrevista.yaml': 'memex-kit/entrevista',
        '02-contrato.yaml': 'memex-kit/contrato',
        '03-aprovacao.yaml': 'memex-kit/aprovacao',
      };
      const docs = {
        '00-run.yaml': ctx.run,
        '01-entrevista.yaml': ctx.entrevista,
        '02-contrato.yaml': ctx.contrato,
        '03-aprovacao.yaml': ctx.aprovacao,
      };
      for (const [nome, schema] of Object.entries(esperado)) {
        const doc = docs[nome];
        if (!doc) continue;
        if (String(doc.schema) !== schema) falhas.push(`${nome}: schema="${doc.schema}", esperado "${schema}"`);
        const v = doc.schema_versao;
        if (!(String(v) === '3.0' || Number(v) === 3)) {
          const dica = (String(v) === '2.0' || Number(v) === 2)
            ? ' (artefato da v2.1: migre para o schema v3.1 — funcoes[] no lugar de dores[], bloco diario{}, cadencia.daily_notes removido)'
            : '';
          falhas.push(`${nome}: schema_versao="${v}", esperado "3.0"${dica}`);
        }
        if (doc.run_id && ctx.run && ctx.run.run_id && String(doc.run_id) !== String(ctx.run.run_id)) {
          falhas.push(`${nome}: run_id="${doc.run_id}" diverge de 00-run.yaml ("${ctx.run.run_id}")`);
        }
      }
      const semCampo = ctx.transcricao.filter((l) => l.n == null || !l.fase || !l.id || l.texto_enviado == null || l.resposta_literal == null);
      if (semCampo.length) falhas.push(`${semCampo.length} linha(s) de transcricao.jsonl sem n/fase/id/texto_enviado/resposta_literal`);

      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: os artefatos do run precisam fazer parse e declarar schema/schema_versao 3.0 — sem isso nenhuma fase seguinte consegue ler o run.`);
      }
      return ok('4 YAML fazem parse; schema_versao 3.0');
    },
  },

  /* ---------------- C-P12 — destino fisico -------------------------- */
  {
    id: 'C-P12',
    titulo: 'Destino do vault confirmado e valido',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const falhas = [];
      const p = get(ctx.contrato, 'vault.path');
      const so = String(get(ctx.entrevista, 'ambiente.so') || '');
      const destino = get(ctx.contrato, 'vault.destino_estado');
      const confirmado = get(ctx.entrevista, 'ambiente.confirmado_pelo_humano');
      const pathEntrevista = get(ctx.entrevista, 'ambiente.vault_path');

      if (!p) falhas.push('vault.path ausente no contrato');
      else {
        const windows = /windows/i.test(so);
        const absWin = /^[A-Za-z]:[\\/]/.test(p) || /^\\\\/.test(p);
        const absUnix = /^\//.test(p);
        if (windows && !absWin) falhas.push(`vault.path="${p}" nao e absoluto para Windows (esperado algo como C:/Users/.../vault)`);
        if (!windows && so && !absUnix) falhas.push(`vault.path="${p}" nao e absoluto para "${so}"`);
        if (!windows && !so && !absUnix && !absWin) falhas.push(`vault.path="${p}" nao parece absoluto`);
      }
      if (pathEntrevista && p && String(pathEntrevista) !== String(p)) {
        falhas.push(`vault.path do contrato ("${p}") diverge do ambiente.vault_path confirmado ("${pathEntrevista}")`);
      }
      if (!['vazio', 'brownfield', 'inexistente'].includes(String(destino))) {
        falhas.push(`vault.destino_estado="${destino}" invalido (use vazio, brownfield ou inexistente)`);
      }
      if (confirmado !== true) {
        falhas.push('ambiente.confirmado_pelo_humano != true');
      }
      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: confirme o destino com a pessoa ainda na P0.7 e grave ambiente.vault_path + confirmado_pelo_humano: true. Perguntar onde criar depois de ja ter criado e retrocesso (VETO-8).`);
      }
      return ok(`path absoluto ${/windows/i.test(so) ? 'Windows' : 'POSIX'}, destino ${destino}, confirmado na P0.7`);
    },
  },

  /* ---------------- C-P13 — zonas ----------------------------------- */
  {
    id: 'C-P13',
    titulo: 'Toda pasta declara zona; zona imutavel canonica',
    severidade: 'BLOQUEIO / AVISO',
    fn(ctx) {
      const falhas = [];
      const pastas = arr(ctx.contrato.pastas);
      for (const p of pastas) {
        if (!p || !p.path) { falhas.push('ha item em pastas[] sem "path"'); continue; }
        if (!p.zona) falhas.push(`pasta "${p.path}" sem "zona"`);
        else if (!ZONAS.includes(String(p.zona))) falhas.push(`pasta "${p.path}" com zona "${p.zona}" invalida (use ${ZONAS.join(', ')})`);
      }
      const imutavel = get(ctx.contrato, 'zonas.imutavel.path');
      if (!imutavel) falhas.push('zonas.imutavel.path ausente');
      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: zona por pasta e o que gera as regras do AGENTS.md e o alcance dos hooks (VETO-3). Declare zona em toda pasta e o path da zona imutavel.`);
      }
      const canonico = get(ctx.contrato, 'zonas.imutavel.path_canonico');
      if (canonico === false) {
        return aviso(`${pastas.length} pastas com zona; zona imutavel="${imutavel}" com path_canonico: false (caso brownfield). O hook sera gerado a partir do campo, nao do path canonico 06-Fontes-Raw/.`);
      }
      if (String(imutavel) !== '06-Fontes-Raw/') {
        return bloqueia(`zonas.imutavel.path="${imutavel}" com path_canonico != false. Corrija: o path canonico e FIXO em "06-Fontes-Raw/" (secao 5.0). So o brownfield pode divergir, e nesse caso path_canonico tem que ser false.`);
      }
      return ok(`${pastas.length} pastas com zona; imutavel=06-Fontes-Raw/ canonico`);
    },
  },

  /* ---------------- C-P14 — manifesto de tipos ---------------------- */
  {
    id: 'C-P14',
    titulo: 'Tipos com template, status_valores e frontmatter_obrigatorio',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const falhas = [];
      for (const t of arr(ctx.contrato.tipos)) {
        const id = t && t.id;
        if (!t || !id) { falhas.push('ha tipo sem "id"'); continue; }
        if (!t.template) falhas.push(`tipo "${id}" sem "template"`);
        if (!Array.isArray(t.status_valores) || t.status_valores.length === 0) falhas.push(`tipo "${id}" sem "status_valores"`);
        if (!Array.isArray(t.frontmatter_obrigatorio) || t.frontmatter_obrigatorio.length === 0) {
          falhas.push(`tipo "${id}" sem "frontmatter_obrigatorio"`);
        } else {
          t.frontmatter_obrigatorio.forEach((f, i) => {
            if (!f || !f.campo || !f.tipo) falhas.push(`tipo "${id}" frontmatter_obrigatorio[${i}] sem campo/tipo`);
          });
        }
        if (temMacro(t)) falhas.push(`tipo "${id}" contem macro de template ({{...}} ou <%...%>) no manifesto (VETO-4)`);
      }
      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: template nao e nome, e contrato de campos (secao 5.4). Macro pertence ao arquivo de template, nunca ao types.yaml.`);
      }
      const n = arr(ctx.contrato.tipos).length;
      return ok(`${n} tipos com template, status_valores e frontmatter_obrigatorio; nenhuma macro no manifesto`);
    },
  },

  /* ---------------- C-P15 — config tipada --------------------------- */
  {
    id: 'C-P15',
    titulo: 'plugins[].config e objeto tipado, nunca prosa',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const falhas = [];
      for (const p of arr(ctx.contrato.plugins)) {
        if (!p || !p.id) continue;
        const cfg = p.config;
        if (cfg == null || typeof cfg !== 'object' || Array.isArray(cfg)) {
          falhas.push(`plugin "${p.id}": config e "${typeof cfg === 'string' ? cfg : typeof cfg}" em vez de objeto`);
          continue;
        }
        const esperado = PLUGINS_CATALOGO[p.id];
        if (esperado) {
          const faltando = esperado.chaves.filter((k) => !(k in cfg));
          if (faltando.length) falhas.push(`plugin "${p.id}": config sem a(s) chave(s) ${faltando.join(', ')}`);
        }
        if (p.id === 'quickadd' && Array.isArray(cfg.atalhos) && cfg.atalhos.length > 5) {
          falhas.push('plugin "quickadd": maximo 5 atalhos');
        }
      }
      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: config em prosa ("4 atalhos") nao vira data.json em fase nenhuma. Use a forma tipada da tabela 5.5.`);
      }
      return ok(`${arr(ctx.contrato.plugins).length} configs tipadas`);
    },
  },

  /* ---------------- C-P16 — operacoes ------------------------------- */
  {
    id: 'C-P16',
    titulo: 'Operacoes com fluxo, zonas e vetos; nenhuma escreve em imutavel',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const falhas = [];
      for (const o of arr(ctx.contrato.operacoes)) {
        const nome = o && o.comando;
        if (!o || !nome) { falhas.push('ha operacao sem "comando"'); continue; }
        for (const campo of ['fluxo', 'escreve_em', 'proibido_em', 'vetos']) {
          if (!Array.isArray(o[campo])) falhas.push(`operacao "${nome}" sem "${campo}[]"`);
        }
        if (Array.isArray(o.fluxo) && o.fluxo.length === 0) falhas.push(`operacao "${nome}" com fluxo[] vazio`);
        if (Array.isArray(o.escreve_em) && o.escreve_em.map(String).includes('imutavel')) {
          falhas.push(`operacao "${nome}" escreve na zona imutavel (VETO-3)`);
        }
        if (Array.isArray(o.escreve_em)) {
          const invalidas = o.escreve_em.map(String).filter((z) => !ZONAS.includes(z) && !['index', 'log'].includes(z));
          if (invalidas.length) falhas.push(`operacao "${nome}" escreve em zona desconhecida: ${invalidas.join(', ')}`);
        }
      }
      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: sem fluxo declarado a F4 escreveria o AGENTS.md de memoria (VETO-7); e nenhuma operacao pode escrever na zona imutavel (VETO-3).`);
      }
      const n = arr(ctx.contrato.operacoes).length;
      return ok(`${n} operacoes com fluxo/zonas/vetos; nenhuma escreve em imutavel`);
    },
  },

  /* ---------------- C-P17 — seeds ----------------------------------- */
  {
    id: 'C-P17',
    titulo: 'seed.paginas com conteudo_origem valido e citacao verificavel',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const falhas = [];
      const seeds = arr(get(ctx.contrato, 'seed.paginas'));
      const tipos = new Set(arr(ctx.contrato.tipos).map((t) => t && String(t.id)));
      let comCitacao = 0; let vazios = 0; let raw = 0;
      seeds.forEach((s, i) => {
        const label = `seed.paginas[${i}] (${s && s.path})`;
        if (!s || !s.path) { falhas.push(`seed.paginas[${i}] sem "path"`); return; }
        if (s.tipo && !tipos.has(String(s.tipo))) falhas.push(`${label}: tipo "${s.tipo}" nao existe em tipos[]`);
        const co = String(s.conteudo_origem);
        if (!CONTEUDO_ORIGEM.includes(co)) {
          falhas.push(`${label}: conteudo_origem="${s.conteudo_origem}" invalido. Corrija: use citacao, fonte_raw ou vazio — "modelo" e PROIBIDO (VETO-7), conteudo de memoria do modelo nunca entra no vault.`);
          return;
        }
        if (co === 'citacao') {
          comCitacao++;
          const r = verificarCitacao(ctx, s.citacao, s.transcricao_n, label);
          if (!r.ok) falhas.push(r.msg);
        } else if (co === 'vazio') {
          vazios++;
          if (s.citacao != null) falhas.push(`${label}: conteudo_origem=vazio mas ha citacao. Corrija: deixe citacao: null.`);
        } else {
          raw++;
        }
      });
      if (falhas.length) return bloqueia(falhas.join(' | '));
      return ok(`${seeds.length} seeds: ${comCitacao} citacao verificadas, ${raw} fonte_raw, ${vazios} vazio`);
    },
  },

  /* ---------------- C-P18 — criterio de sucesso --------------------- */
  {
    id: 'C-P18',
    titulo: 'Criterio de sucesso ligado a uma funcao do vault',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const cs = arr(get(ctx.entrevista, 'criterio_de_sucesso'));
      // M-3 (v3.0): o eixo virou de DOR para FUNCAO. dores[] nao existe mais.
      const funcoes = arr(get(ctx.entrevista, 'funcoes'));
      const idsFuncao = new Set(funcoes.map((f) => f && String(f.id)));
      const primaria = funcoes.find((f) => f && Number(f.rank) === 1);
      if (cs.length === 0) {
        return bloqueia('nenhum criterio_de_sucesso em 01-entrevista.yaml. Corrija: cada funcao que o vault precisa cumprir vira uma frase verificavel de sucesso, comecando pela de rank 1 — e o que a F8 vai medir.');
      }
      const falhas = [];
      let validos = 0;
      cs.forEach((c, i) => {
        const faltando = ['enunciado', 'medida', 'alvo', 'horizonte'].filter((k) => !c || !c[k]);
        if (faltando.length) falhas.push(`criterio_de_sucesso[${i}] (${c && c.id}) sem ${faltando.join(', ')}`);
        if (!c || !c.deriva_de || !idsFuncao.has(String(c.deriva_de))) {
          falhas.push(`criterio_de_sucesso[${i}] (${c && c.id}) com deriva_de="${c && c.deriva_de}", que nao e id de nenhuma entrada de funcoes[]. Corrija: aponte para uma das funcoes declaradas na P3 (ex.: F-FAZER, F-ORG, F-PESQ, F-CONT)`);
        }
        if (faltando.length === 0 && c && idsFuncao.has(String(c.deriva_de))) validos++;
      });

      // v3.1: a funcao de rank 1 e a que define onde a estrutura ganha profundidade —
      // ficar sem criterio para ela e nao ter como medir o que o vault existe para fazer.
      if (!primaria) {
        falhas.push('funcoes[] nao tem nenhuma entrada com rank: 1. Corrija: a P3 ordena as funcoes; a primeira e obrigatoria');
      } else if (!cs.some((c) => c && String(c.deriva_de) === String(primaria.id) && ['enunciado', 'medida', 'alvo', 'horizonte'].every((k) => c[k]))) {
        return bloqueia(`nenhum criterio_de_sucesso completo aponta para a funcao de rank 1 ("${primaria.id}" — ${primaria.label || 'sem label'}). Corrija: o criterio da funcao primaria e OBRIGATORIO (C-P18, v3.1); sem ele nao ha como medir o que o vault existe para fazer.`);
      }
      if (validos === 0) {
        return bloqueia(`${falhas.join('; ')}. Corrija: e preciso pelo menos 1 criterio completo (enunciado, medida, alvo, horizonte) ligado a um id de funcoes[].`);
      }
      if (falhas.length) {
        return aviso(`${validos} criterio(s) completo(s), mas: ${falhas.join('; ')}`);
      }
      return ok(`${cs.length} criterio(s), todos ligados a funcoes[]; a funcao de rank 1 (${primaria.id}) tem o seu`);
    },
  },

  /* ---------------- C-P20 — densidade de default -------------------- */
  {
    id: 'C-P20',
    titulo: 'Densidade de origem default <= 0,30',
    severidade: 'FORCA_MINIMO',
    fn(ctx, d) {
      const dens = d.densidade_default;
      if (dens <= 0.30) return ok(`densidade_default ${dens.toFixed(2)} (limite 0.30)`);
      return forcaMinimo(`densidade_default ${dens.toFixed(2)} acima do limite 0.30 (${d.componentes_default} de ${d.componentes_avaliaveis} componentes vieram de default). Isso obriga modo: minimo (regra M4). Corrija: ou volte a entrevista para dar lastro humano a esses componentes, ou corte-os para excluidos[] — vault majoritariamente inferido e vault generico com aparencia de personalizado.`);
    },
  },

  /* ---------------- C-P21 — orcamentos ------------------------------ */
  {
    id: 'C-P21',
    titulo: 'Orcamentos de descoberta e de ajuste',
    severidade: 'AVISO / BLOQUEIO na 2a ocorrencia',
    fn(ctx, d) {
      const violacoes = [];
      // M-4 (v3.1): teto 12, alvo 9. O teto BLOQUEIA sozinho; o alvo so aconselha.
      if (d.perguntas_descoberta > 12) {
        return bloqueia(`${d.perguntas_descoberta} perguntas de descoberta, acima do teto de 12. Corrija: a entrevista tinha que ter parado no teto — as 7 da Camada 0 mais no maximo 5 de ramo/aprofundamento. Teto estourado com Trindade aberta forca modo minimo (M3); se este e um run da v2.1 (teto 18), ele precisa ser reemitido no formato v3.1, nao revalidado.`);
      }
      if (d.perguntas_ajuste > 6) {
        violacoes.push(`${d.perguntas_ajuste} perguntas de ajuste (teto 6 no total). Corrija: encerre a rodada e reapresente em vez de continuar perguntando.`);
      }
      const porRodada = {};
      for (const a of ctx.ajustes) {
        const r = a && a.rodada;
        if (r == null) continue;
        porRodada[r] = (porRodada[r] || 0) + (Number(a.perguntas_de_ajuste_usadas) || 0);
      }
      const estouradas = Object.entries(porRodada).filter(([, n]) => n > 2);
      if (estouradas.length) {
        violacoes.push(`rodada(s) com mais de 2 perguntas de ajuste: ${estouradas.map(([r, n]) => `rodada ${r} = ${n}`).join(', ')}. Corrija: 2 por rodada e o teto; encerre a rodada ao estourar.`);
      }
      const maxRodada = Object.values(porRodada).reduce((a, b) => Math.max(a, b), 0);
      if (violacoes.length === 0) {
        if (d.perguntas_descoberta > 9) {
          return aviso(`${d.perguntas_descoberta}/12 perguntas de descoberta: dentro do teto (12), acima do alvo (9). O teto bloqueia, o alvo aconselha — vale mencionar na confirmacao`);
        }
        return ok(`${d.perguntas_descoberta}/12 descoberta (alvo 9); ${d.perguntas_ajuste}/6 ajuste; max ${maxRodada} por rodada`);
      }
      if (violacoes.length === 1) return aviso(violacoes[0]);
      return bloqueia(`2 ou mais estouros de orcamento: ${violacoes.join(' | ')}`);
    },
  },

  /* ---------------- C-P22 — pendencias ------------------------------ */
  {
    id: 'C-P22',
    titulo: 'Pendencias com bloqueante, dono e resolver_ate',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const pends = arr(get(ctx.contrato, 'pendencias'));
      const falhas = [];
      const bloqueantes = [];
      pends.forEach((p, i) => {
        const label = `pendencias[${i}] (${p && p.id})`;
        if (!p) { falhas.push(`${label}: item vazio`); return; }
        if (typeof p.bloqueante !== 'boolean') falhas.push(`${label}: "bloqueante" ausente ou nao booleano`);
        if (!p.dono) falhas.push(`${label}: sem "dono"`);
        if (!p.resolver_ate) falhas.push(`${label}: sem "resolver_ate"`);
        if (p.bloqueante === true) bloqueantes.push(p.id || `#${i}`);
      });
      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: pendencia sem dono e sem prazo nao e pendencia, e esquecimento agendado (P-10).`);
      }
      if (bloqueantes.length) {
        return bloqueia(`pendencia(s) bloqueante(s) em aberto: ${bloqueantes.join(', ')}. Corrija: resolva com a pessoa antes de apresentar/construir, ou rebaixe para bloqueante: false se realmente nao impede.`);
      }
      return ok(pends.length ? `${pends.map((p) => p.id).join(', ')} com bloqueante=false, dono e resolver_ate` : 'nenhuma pendencia registrada');
    },
  },

  /* ---------------- C-P23 — excluidos ------------------------------- */
  {
    id: 'C-P23',
    titulo: 'Excluidos com motivo e apresentacao obrigatoria',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const exc = arr(get(ctx.contrato, 'excluidos'));
      const falhas = [];
      let resolvidos = 0;
      exc.forEach((x, i) => {
        const label = `excluidos[${i}] (${x && x.item})`;
        if (!x || !x.item) { falhas.push(`excluidos[${i}]: sem "item"`); return; }
        if (!MOTIVO_CLASSE.includes(String(x.motivo_classe))) {
          falhas.push(`${label}: motivo_classe="${x.motivo_classe}" invalido (use ${MOTIVO_CLASSE.join(', ')})`);
        }
        if (!x.motivo_humano) falhas.push(`${label}: sem "motivo_humano" (a frase que a pessoa vai ler)`);
        if (x.apresentar_na_confirmacao !== true) falhas.push(`${label}: apresentar_na_confirmacao != true`);

        // §6.6 — o motivo especifico prevalece sobre o generico: item que o humano PEDIU para
        // tirar e `removido_a_pedido` + `ajuste_n`, nunca `fora_do_teto`.
        if (String(x.motivo_classe) === 'removido_a_pedido' && x.ajuste_n == null) {
          falhas.push(`${label}: motivo_classe=removido_a_pedido sem "ajuste_n". Corrija: aponte o "n" da linha de ajustes.jsonl em que a pessoa pediu para tirar — o que ela le na confirmacao e a fala dela, nao uma regra do kit`);
        }
        if (x.ajuste_n != null) {
          const linha = ctx.ajustes.find((a) => Number(a.n) === Number(x.ajuste_n));
          if (!linha) falhas.push(`${label}: ajuste_n=${x.ajuste_n} nao existe em ajustes.jsonl. Corrija: use o "n" real da linha do loop de confirmacao que originou o corte`);
          else resolvidos++;
        }
      });
      if (falhas.length) {
        return bloqueia(`${falhas.join('; ')}. Corrija: TODOS os excluidos sao apresentados na confirmacao (P-06). Item que a pessoa pediu e sumiu sem aviso e quebra de confianca na primeira semana.`);
      }
      return ok(`${exc.length} excluidos, todos com motivo_classe, motivo_humano e apresentar_na_confirmacao=true; ${resolvidos} com ajuste_n resolvido`);
    },
  },

  /* ---------------- C-P24 — imutabilidade sem executor -------------- */
  {
    id: 'C-P24',
    titulo: 'Sem git, imutabilidade e convencao (nunca "veto")',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const ativo = get(ctx.contrato, 'git.ativo');
      const enf = get(ctx.contrato, 'zonas.imutavel.enforcement');
      if (!['hook_git', 'convencao'].includes(String(enf))) {
        return bloqueia(`zonas.imutavel.enforcement="${enf}" invalido. Corrija: use "hook_git" (git ativo com pre-commit) ou "convencao" (sem executor).`);
      }
      if (ativo === false && enf !== 'convencao') {
        return bloqueia(`git.ativo=false com enforcement="${enf}". Corrija: sem git nao existe hook; enforcement tem que ser "convencao" e o AGENTS.md tem que dizer, com essas palavras, que a imutabilidade e convencao e nao e verificada por ninguem (P-05). Anunciar camada imutavel sem executor e VETO-10.`);
      }
      if (ativo === true && enf === 'convencao') {
        return aviso('git.ativo=true mas enforcement=convencao: o hook pre-commit nao sera instalado. Confirme se e intencional.');
      }
      if (enf === 'convencao') {
        const rotulo = String(get(ctx.contrato, 'zonas.imutavel.rotulo') || '');
        if (/veto/i.test(rotulo)) {
          return bloqueia(`enforcement=convencao mas o rotulo da zona imutavel fala em "veto" ("${rotulo}"). Corrija: nao chame de veto o que ninguem verifica (VETO-10).`);
        }
      }
      const hookAlvo = get(ctx.contrato, 'git.hook_alvo');
      const imutavelPath = get(ctx.contrato, 'zonas.imutavel.path');
      if (enf === 'hook_git' && hookAlvo && imutavelPath && String(hookAlvo) !== String(imutavelPath)) {
        return bloqueia(`git.hook_alvo="${hookAlvo}" diverge de zonas.imutavel.path="${imutavelPath}". Corrija: o hook precisa apontar exatamente para a zona imutavel, senao a protecao falha em silencio.`);
      }
      return ok(`git.ativo=${ativo}; enforcement=${enf}`);
    },
  },
  /* -------- C-P25 — `por_sessao` como mecanismo, nao como rotulo (M-6) ------ */
  {
    id: 'C-P25',
    titulo: 'Mecanismo do ritmo por_sessao',
    severidade: 'BLOQUEIO',
    fn(ctx) {
      const ritmo = String(get(ctx.entrevista, 'diario.ritmo'));
      if (ritmo !== 'por_sessao') {
        return ok(`diario.ritmo=${ritmo}: a regra de coerencia do por_sessao nao se aplica`);
      }

      const falhas = [];

      // 1. o nucleo Daily Notes nao pode pre-criar nota nenhuma
      const calendar = arr(ctx.contrato.plugins).find((p) => p && String(p.id) === 'calendar');
      if (calendar) {
        const autoCreate = get(calendar, 'config.auto_create');
        if (autoCreate !== false) {
          falhas.push(`plugins[calendar].config.auto_create=${autoCreate === undefined ? 'ausente' : autoCreate}. Corrija: com ritmo por_sessao ele tem que ser false — ligado, o Obsidian cria a nota ao abrir o app e produz exatamente os arquivos vazios que o por_sessao existe para evitar`);
        }
      }

      // 2. quem escreve no diario tem que criar a nota antes de apender
      for (const comando of ['capture_passiva', '*salva']) {
        const op = arr(ctx.contrato.operacoes).find((o) => o && String(o.comando) === comando);
        if (!op) {
          falhas.push(`a operacao "${comando}" nao existe em operacoes[]. Corrija: com ritmo por_sessao, ela e uma das duas que escrevem na zona diario e precisa existir`);
          continue;
        }
        if (!arr(op.fluxo).map(String).includes('criar_daily_se_ausente')) {
          falhas.push(`operacoes[${comando}].fluxo nao comeca por "criar_daily_se_ausente". Corrija: sem esse passo a captura apende num arquivo que pode nao existir — o ritmo por_sessao nao pre-cria nada`);
        }
      }

      if (falhas.length) {
        return bloqueia(`${falhas.join(' | ')}. Regra de coerencia da secao 5.7.1: enum que nao muda saida nenhuma e rotulo, nao configuracao. "por_sessao" so significa alguma coisa se o auto-create estiver desligado E as duas operacoes de escrita criarem a nota quando ela faltar.`);
      }
      return ok('ritmo por_sessao com mecanismo completo: calendar.auto_create=false e criar_daily_se_ausente em capture_passiva e *salva');
    },
  },
];

const ORDEM_SAIDA = ['C-P19', 'C-P01', 'C-P02', 'C-P03', 'C-P04', 'C-P05', 'C-P06', 'C-P07', 'C-P08', 'C-P09', 'C-P10', 'C-P11', 'C-P12', 'C-P13', 'C-P14', 'C-P15', 'C-P16', 'C-P17', 'C-P18', 'C-P20', 'C-P21', 'C-P22', 'C-P23', 'C-P24', 'C-P25'];

/* ------------------------------------------------------------------ *
 * 8. Execucao
 * ------------------------------------------------------------------ */

export function validar(runDir, opcoes = {}) {
  const ctx = carregarRun(runDir);
  const derivados = derivar(ctx);
  const resultados = [];
  const porId = Object.fromEntries(CHECKS.map((c) => [c.id, c]));

  const soUm = opcoes.check ? String(opcoes.check).toUpperCase() : null;
  if (soUm && !porId[soUm]) {
    throw new UsageError(`Check desconhecido: ${soUm}\nCorrija: use um id de C-P01 a C-P25.`);
  }

  const executar = (check) => {
    let r;
    try {
      r = check.fn(ctx, derivados);
    } catch (e) {
      r = bloqueia(`erro interno ao executar o check: ${e && e.message}`);
    }
    let status = r.status;
    if (status === 'forca_minimo') {
      const modo = get(ctx.contrato, 'modo') || get(ctx.run, 'modo');
      if (modo === 'minimo') {
        status = 'aviso';
        r = { status, detalhe: `${r.detalhe} (modo minimo ja aplicado no run)` };
      } else {
        status = 'bloqueia';
        r = { status, detalhe: `${r.detalhe} [o contrato esta em modo "${modo}": enquanto nao for minimo, isto bloqueia]` };
      }
    }
    if (opcoes.strict && status === 'aviso') {
      status = 'bloqueia';
      r = { status, detalhe: `${r.detalhe} [--strict: aviso tratado como bloqueio]` };
    }
    resultados.push({ id: check.id, titulo: check.titulo, severidade: check.severidade, status, detalhe: r.detalhe });
    return status;
  };

  if (soUm) {
    executar(porId[soUm]);
  } else {
    // C-P19 primeiro: sem cobertura, nao existe contrato para validar.
    const statusCobertura = executar(porId['C-P19']);
    if (statusCobertura === 'bloqueia') {
      for (const id of ORDEM_SAIDA.slice(1)) {
        resultados.push({
          id,
          titulo: porId[id].titulo,
          severidade: porId[id].severidade,
          status: 'nao_executado',
          detalhe: 'nao executado: C-P19 (VETO-1) falhou e sem cobertura nao existe contrato para validar',
        });
      }
    } else {
      for (const id of ORDEM_SAIDA.slice(1)) executar(porId[id]);
    }
  }

  const resumo = {
    bloqueios: resultados.filter((r) => r.status === 'bloqueia').length,
    forca_minimo: resultados.filter((r) => r.status === 'forca_minimo').length,
    avisos: resultados.filter((r) => r.status === 'aviso').length,
    ok: resultados.filter((r) => r.status === 'ok').length,
    nao_executados: resultados.filter((r) => r.status === 'nao_executado').length,
  };

  const modoContrato = get(ctx.contrato, 'modo') || get(ctx.run, 'modo') || 'completo';

  // A apresentacao da rodada vigente tambem e LIDA (pelo C-P10): entra na atestacao.
  const arquivosValidados = [...ctx.lidos];
  const vigente = get(ctx.aprovacao, 'aprovacao_vigente');
  const entradaVigente = arr(get(ctx.aprovacao, 'historico')).find((h) => h && Number(h.rodada) === Number(vigente));
  const nomeApres = entradaVigente && get(entradaVigente, 'apresentacao.arquivo');
  if (nomeApres) {
    const pApres = path.join(ctx.runDir, String(nomeApres));
    if (fs.existsSync(pApres)) {
      const buf = fs.readFileSync(pApres);
      arquivosValidados.push({ path: String(nomeApres), sha256: sha256(buf), bytes: buf.length });
    }
  }

  const executorSha = hashDoExecutor();
  const saida = {
    schema: 'memex-kit/validacao',
    run_id: (ctx.run && ctx.run.run_id) || path.basename(runDir),
    revisao: (ctx.contrato && ctx.contrato.revisao) || null,
    executado_em: new Date().toISOString(),
    executor: `_kit/bin/validate-perfil.mjs@${EXECUTOR_VERSION}`,
    executor_sha256: executorSha,
    arquivos_validados: arquivosValidados,
    assinatura: calcularAssinatura(arquivosValidados, resultados, executorSha),
    derivados,
    resultados: resultados.map(({ id, status, detalhe }) => ({ id, status, detalhe })),
    resumo,
    veredito: resumo.bloqueios === 0 ? 'APTO_PARA_APRESENTACAO' : 'BLOQUEADO',
    modo_resultante: modoContrato,
  };

  return { ctx, saida, resultados, resumo };
}

/* ------------------------------------------------------------------ *
 * 9. CLI
 * ------------------------------------------------------------------ */

const ICONE = { ok: 'OK     ', aviso: 'AVISO  ', bloqueia: 'BLOQUEIO', forca_minimo: 'MINIMO ', nao_executado: '-      ' };

function imprimirTexto(runDir, saida, resultados, resumo) {
  const l = [];
  l.push('');
  l.push('  Validador de perfil — Memex Vault Kit (F1)');
  l.push(`  Run: ${saida.run_id}   revisao: ${saida.revisao == null ? '-' : saida.revisao}   modo: ${saida.modo_resultante}`);
  l.push(`  Diretorio: ${runDir}`);
  l.push('');
  const d = saida.derivados;
  l.push(`  Derivados: ${d.perguntas_descoberta} perguntas de descoberta · ${d.perguntas_ajuste} de ajuste · ${d.pastas_primeiro_nivel} pastas de 1o nivel (alvo ${d.alvo_arquetipo}, teto ${d.teto_arquetipo}) · ${d.tipos} tipos · ${d.plugins} plugins · densidade default ${d.densidade_default.toFixed(2)} · trindade ${d.trindade_completa ? 'completa' : 'incompleta'}`);
  l.push('');
  for (const r of resultados) {
    l.push(`  [${ICONE[r.status] || r.status}] ${r.id}  ${r.titulo}`);
    l.push(`            ${r.detalhe}`);
  }
  l.push('');
  l.push(`  Atestacao: ${saida.arquivos_validados.length} arquivos lidos e hasheados · executor ${String(saida.executor_sha256).slice(0, 12)}… · assinatura ${String(saida.assinatura).slice(0, 12)}…`);
  l.push('             (a F3 recalcula os dois no PASSO 0 do gate; divergencia BLOQUEIA — use --json para o relatorio completo)');
  l.push('');
  l.push(`  Resumo: ${resumo.ok} OK · ${resumo.avisos} AVISO · ${resumo.bloqueios} BLOQUEIO${resumo.nao_executados ? ` · ${resumo.nao_executados} nao executados` : ''}`);
  l.push(`  Veredito: ${saida.veredito}`);
  l.push('');
  return l.join('\n');
}

function main(argv) {
  const args = argv.slice(2);
  const opcoes = { json: false, strict: false, check: null, write: false };
  let runDir = null;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--json') opcoes.json = true;
    else if (a === '--strict') opcoes.strict = true;
    else if (a === '--write') opcoes.write = true;
    else if (a === '--help' || a === '-h') {
      process.stdout.write(
        '\nUso: node _kit/bin/validate-perfil.mjs --run <dir do run> [--json] [--strict] [--check=C-P09] [--write]\n\n' +
        '  --run <dir>     diretorio _kit/runs/<run_id>/ a validar (tambem aceito como argumento posicional)\n' +
        '  --json          saida estruturada (schema memex-kit/validacao)\n' +
        '  --strict        avisos passam a contar como bloqueios\n' +
        '  --check=<id>    roda somente um check (C-P01 .. C-P25)\n' +
        '  --write         grava validacao-rev<N>.json dentro do run\n\n' +
        '  Exit codes: 0 = sem bloqueio · 1 = ha bloqueio · 2 = erro de uso/arquivo ausente\n\n'
      );
      return 0;
    } else if (a === '--run') { runDir = args[++i]; }
    else if (a.startsWith('--run=')) runDir = a.slice(6);
    else if (a.startsWith('--check=')) opcoes.check = a.slice(8);
    else if (a.startsWith('--')) {
      process.stderr.write(`\nERRO DE USO: opcao desconhecida "${a}".\nCorrija: rode com --help para ver as opcoes validas.\n\n`);
      return 2;
    } else if (!runDir) runDir = a;
  }

  if (!runDir) {
    process.stderr.write('\nERRO DE USO: falta o diretorio do run.\nCorrija: node _kit/bin/validate-perfil.mjs --run _kit/runs/<run_id>\n\n');
    return 2;
  }

  let resultado;
  try {
    resultado = validar(path.resolve(runDir), opcoes);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`\nERRO DE USO: ${e.message}\n\n`);
      return 2;
    }
    process.stderr.write(`\nERRO DE EXECUCAO: ${e && e.stack ? e.stack : e}\n\n`);
    return 2;
  }

  const { saida, resultados, resumo, ctx } = resultado;

  if (opcoes.write) {
    const nome = `validacao-rev${saida.revisao == null ? 0 : saida.revisao}.json`;
    fs.writeFileSync(path.join(ctx.runDir, nome), `${JSON.stringify(saida, null, 2)}\n`, 'utf8');
  }

  if (opcoes.json) process.stdout.write(`${JSON.stringify(saida, null, 2)}\n`);
  else process.stdout.write(`${imprimirTexto(ctx.runDir, saida, resultados, resumo)}\n`);

  return resumo.bloqueios === 0 ? 0 : 1;
}

const executadoDiretamente = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (executadoDiretamente) {
  process.exit(main(process.argv));
}
