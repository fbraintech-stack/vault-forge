#!/usr/bin/env node
/**
 * selar-hashes.cjs — regrava os hashes de uma fixture de run.
 *
 * Uso: node _kit/fixtures/selar-hashes.cjs <dir do run>
 *
 * Ordem (importa): sha256(01-entrevista.yaml) -> 02-contrato.gerado_de_sha256
 *                  sha256(02-contrato.yaml)   -> 03-aprovacao objeto_aprovado.sha256
 *                  sha256(apresentacao-rev2.md) -> 03-aprovacao apresentacao.sha256
 *
 * So use isto em FIXTURES. Num run real, o hash e gravado no momento da aprovacao:
 * reselar depois seria fabricar consentimento (VETO-13).
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const dir = process.argv[2];
if (!dir) {
  console.error('Uso: node selar-hashes.cjs <dir do run>');
  process.exit(2);
}

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const pE = path.join(dir, '01-entrevista.yaml');
const pC = path.join(dir, '02-contrato.yaml');
const pA = path.join(dir, '03-aprovacao.yaml');
const pP = path.join(dir, 'apresentacao-rev2.md');

let c = fs.readFileSync(pC, 'utf8');
c = c.replace(/(gerado_de_sha256: "sha256:)[^"]*(")/, `$1${sha(pE)}$2`);
fs.writeFileSync(pC, c, 'utf8');

let a = fs.readFileSync(pA, 'utf8');
a = a.replace(/(arquivo: "02-contrato\.yaml"\n      sha256: "sha256:)[^"]*(")/, `$1${sha(pC)}$2`);
a = a.replace(/(arquivo: "apresentacao-rev2\.md"\n      sha256: "sha256:)[^"]*(")/, `$1${sha(pP)}$2`);
fs.writeFileSync(pA, a, 'utf8');

console.log(`selado: ${dir}`);
console.log(`  01-entrevista.yaml     ${sha(pE)}`);
console.log(`  02-contrato.yaml       ${sha(pC)}`);
console.log(`  apresentacao-rev2.md   ${sha(pP)}`);
