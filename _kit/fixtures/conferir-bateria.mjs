#!/usr/bin/env node
/**
 * conferir-bateria.mjs — roda as 10 fixtures e confere cada uma contra o seu esperado.json
 *
 * Nao basta "o validador rodou": tem que ter rodado e dado o que devia. Este script compara,
 * campo a campo: exit code, veredito, resumo, os 25 status por check e todos os derivados.
 *
 * Uso:
 *   node _kit/fixtures/conferir-bateria.mjs            # todas
 *   node _kit/fixtures/conferir-bateria.mjs run-valido-v3 run-invalido-hash
 *
 * Exit codes:
 *   0 = todas conferem
 *   1 = pelo menos uma divergiu (o detalhe sai na saida)
 *   2 = erro de uso, fixture ou esperado.json ausente
 */

import fs from 'node:fs';
import path from 'node:path';
import cp from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.join(AQUI, '..', 'bin', 'validate-perfil.mjs');

const TODAS = [
  'run-valido-v3',
  'run-invalido-cobertura',
  'run-invalido-citacao',
  'run-invalido-hash',
  'run-invalido-densidade',
  'run-invalido-diario',
  'run-invalido-plugins',
  'run-invalido-porsessao',
  'run-invalido-sensivel',
  'run-invalido-origem',
];

const alvos = process.argv.slice(2).length ? process.argv.slice(2) : TODAS;
let divergentes = 0;

console.log('');
console.log('  Bateria de fixtures — Memex Vault Kit');
console.log('  Cada linha: exit code real, veredito, avisos, bloqueios, e a conferencia contra o esperado.json');
console.log('');

for (const nome of alvos) {
  const dir = path.join(AQUI, nome);
  const pEsperado = path.join(dir, 'esperado.json');
  if (!fs.existsSync(dir)) { console.error(`  ERRO: fixture ausente: ${nome}`); process.exit(2); }
  if (!fs.existsSync(pEsperado)) { console.error(`  ERRO: ${nome} sem esperado.json`); process.exit(2); }

  let saida; let exit = 0;
  try {
    saida = cp.execSync(`node "${BIN}" --run "${dir}" --json`, { encoding: 'utf8', maxBuffer: 1e8 });
  } catch (e) { saida = e.stdout; exit = e.status; }

  const real = JSON.parse(saida);
  const esp = JSON.parse(fs.readFileSync(pEsperado, 'utf8'));
  const divs = [];
  const cmp = (obtido, esperado, rotulo) => {
    if (String(obtido) !== String(esperado)) divs.push(`${rotulo}: real=${obtido} esperado=${esperado}`);
  };

  cmp(exit, esp.exit_code, 'exit_code');
  cmp(real.veredito, esp.veredito, 'veredito');
  cmp(real.modo_resultante, esp.modo_resultante, 'modo_resultante');
  cmp(real.resumo.bloqueios, esp.resumo.bloqueios, 'resumo.bloqueios');
  cmp(real.resumo.avisos, esp.resumo.avisos, 'resumo.avisos');
  cmp(real.resultados.length, esp.resumo.total, 'total de checks');
  for (const k of Object.keys(esp.derivados)) cmp(real.derivados[k], esp.derivados[k], `derivados.${k}`);
  for (const [id, st] of Object.entries(esp.status_por_check)) {
    const r = real.resultados.find((x) => x.id === id);
    cmp(r && r.status, st, `status ${id}`);
  }

  const bloqueios = real.resultados.filter((x) => x.status === 'bloqueia').map((x) => x.id);
  const avisos = real.resultados.filter((x) => x.status === 'aviso').map((x) => x.id);
  if (esp.check_alvo && bloqueios.join(',') !== esp.check_alvo) {
    divs.push(`check-alvo: bloqueios reais=[${bloqueios}] alvo=${esp.check_alvo}`);
  }
  if (bloqueios.length > 1) divs.push(`MAIS DE UM BLOQUEIO — a fixture deixou de ser diagnostica`);

  const veredicto = divs.length === 0 ? 'CONFERE' : `${divs.length} DIVERGENCIA(S)`;
  console.log(`  ${nome.padEnd(24)} exit=${exit}  ${real.veredito.padEnd(23)} avisos=[${avisos.join(',') || '-'}]`.padEnd(96) + `bloqueios=[${bloqueios.join(',') || '-'}]  ${veredicto}`);
  divs.forEach((d) => console.log(`      ${d}`));
  if (divs.length) divergentes++;
}

console.log('');
console.log(`  ${alvos.length - divergentes}/${alvos.length} fixtures conferem com o seu esperado.json`);
console.log('');
process.exit(divergentes ? 1 : 0);
