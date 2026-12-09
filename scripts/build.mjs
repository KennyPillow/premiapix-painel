// Roda no GitHub Actions: puxa o gasto da Meta das duas contas, junta com a Play55 (cifrada)
// e grava site/dados.enc.json cifrado com a senha do painel.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { cifrar, decifrar } from './cripto.mjs';

const SENHA = process.env.PAINEL_SENHA;
const TOKEN = (process.env.META_TOKEN || '').trim().replace(/^['"]|['"]$/g, '');
const VERSAO = process.env.GRAPH_VERSION || 'v23.0';
if (!SENHA) { console.error('Falta o secret PAINEL_SENHA.'); process.exit(1); }

const CONTAS = [
  { id: '1901877694310152', nome: 'Tom' },
  { id: '2352617975507523', nome: 'PremiaPix' },
];

async function insights(conta) {
  const linhas = [];
  let url = `https://graph.facebook.com/${VERSAO}/act_${conta.id}/insights?` + new URLSearchParams({
    level: 'campaign', date_preset: 'this_month', time_increment: '1', limit: '500',
    fields: 'campaign_id,campaign_name,spend,actions,action_values',
  });
  for (let i = 0; url && i < 20; i++) {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}` } });
    const j = await r.json();
    if (j.error) throw new Error(`Meta (${conta.nome}): ${j.error.message}`);
    for (const x of j.data || []) {
      const gasto = Number(x.spend) || 0;
      if (gasto <= 0) continue;
      const acao = (lista) => Number((lista || []).find((a) => a.action_type === 'offsite_conversion.fb_pixel_purchase')?.value) || 0;
      linhas.push({ conta: conta.nome, data: x.date_start, campanha_id: String(x.campaign_id), campanha: x.campaign_name, gasto, compras_pixel: acao(x.actions), valor_pixel: acao(x.action_values) });
    }
    url = j.paging?.next || null;
  }
  return linhas;
}

let meta = [];
const avisos = [];
if (!TOKEN) avisos.push('Token da Meta não cadastrado (secret META_TOKEN): gasto não atualizado.');
else {
  for (const c of CONTAS) {
    try { meta = meta.concat(await insights(c)); }
    catch (e) { avisos.push(e.message); console.error(e.message); }
  }
}

let play55 = { dia: [], utm: [], atualizado_em: null };
const arq = new URL('../data/play55.enc.json', import.meta.url);
if (existsSync(arq)) play55 = await decifrar(JSON.parse(readFileSync(arq, 'utf8')), SENHA);

const pacote = { gerado_em: new Date().toISOString(), avisos, meta, play55 };
writeFileSync(new URL('../site/dados.enc.json', import.meta.url), JSON.stringify(await cifrar(pacote, SENHA)));
console.log(`OK: ${meta.length} linhas da Meta, ${play55.dia.length} dias da Play55, avisos: ${avisos.length}`);
if (TOKEN && avisos.length === CONTAS.length) console.error('::warning::Meta não respondeu; página publicada com aviso.');
