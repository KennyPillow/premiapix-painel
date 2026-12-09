// Uso local (Claude): node scripts/play55.mjs
// Lê dados-locais/play55_dia.json e dados-locais/play55_utm.json (não vão pro git),
// cifra com a senha de .senha.txt e grava data/play55.enc.json (esse sim vai pro git).
import { readFileSync, writeFileSync } from 'node:fs';
import { cifrar } from './cripto.mjs';
const senha = readFileSync(new URL('../.senha.txt', import.meta.url), 'utf8').trim();
const dia = JSON.parse(readFileSync(new URL('../dados-locais/play55_dia.json', import.meta.url), 'utf8'));
const utm = JSON.parse(readFileSync(new URL('../dados-locais/play55_utm.json', import.meta.url), 'utf8'));
const env = await cifrar({ atualizado_em: new Date().toISOString(), dia, utm }, senha);
writeFileSync(new URL('../data/play55.enc.json', import.meta.url), JSON.stringify(env));
console.log('play55.enc.json gravado:', dia.length, 'dias,', utm.length, 'linhas de UTM');
