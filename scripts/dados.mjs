// Uso local (Claude): node scripts/dados.mjs
// Junta dados-locais/meta.tsv (gasto Meta por campanha/dia, puxado pelo Claude)
// e dados-locais/play55_dia.json + play55_utm.json (copiados do painel Play55),
// cifra com a senha de .senha.txt e grava site/dados.enc.json (vai pro git; sem a senha não diz nada).
import { readFileSync, writeFileSync } from 'node:fs';
import { cifrar } from './cripto.mjs';
const arq = (p) => new URL('../' + p, import.meta.url);
const senha = readFileSync(arq('.senha.txt'), 'utf8').trim();
const meta = readFileSync(arq('dados-locais/meta.tsv'), 'utf8').split(/\r?\n/).filter(Boolean).map((l) => {
  const [conta, campanha_id, campanha, data, gasto, compras, valor] = l.split('\t');
  return { conta, campanha_id, campanha, data, gasto: Number(gasto), compras_pixel: Number(compras), valor_pixel: Number(valor) };
});
const dia = JSON.parse(readFileSync(arq('dados-locais/play55_dia.json'), 'utf8'));
const utm = JSON.parse(readFileSync(arq('dados-locais/play55_utm.json'), 'utf8'));
// disparos: link de afiliado próprio, total por período (sem quebra por dia). gasto = disparos × custo_por_disparo (null se faltar um dos dois).
const disparos = JSON.parse(readFileSync(arq('dados-locais/disparos.json'), 'utf8'))
  .map((d) => ({ ...d, gasto: d.disparos && d.custo_por_disparo ? d.disparos * d.custo_por_disparo : null }));
const agora = new Date().toISOString();
const pacote = { gerado_em: agora, meta_em: process.env.META_EM || agora, avisos: [], meta, play55: { atualizado_em: process.env.PLAY55_EM || agora, dia, utm }, disparos };
writeFileSync(arq('site/dados.enc.json'), JSON.stringify(await cifrar(pacote, senha)));
console.log(`OK: ${meta.length} linhas Meta (${new Set(meta.map((m) => m.data)).size} dias), ${dia.length} dias Play55, ${utm.length} linhas UTM, ${disparos.length} período(s) de disparo`);
