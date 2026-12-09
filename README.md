# Painel PremiaPix — gasto Meta × vendas Play55

Página: https://kennypillow.github.io/premiapix-painel/ (pede senha).

Atualização manual (D-1 ou o dia), feita pelo Claude quando pedido:
1. Gasto da Meta das contas PremiaPix e PremiaPix | Tom → `dados-locais/meta.tsv`.
2. Vendas e UTMs do painel de parceiro da Play55 → `dados-locais/play55_dia.json` e `play55_utm.json`.
3. Disparos (link próprio, `pdv_code=d9782o`) → `dados-locais/disparos.json`, total por período; `gasto: null` enquanto o custo não for informado.
4. `node scripts/dados.mjs` cifra tudo em `site/dados.enc.json` (AES-GCM, chave derivada da senha); commit e push publicam no Pages.

`dados-locais/` e `.senha.txt` ficam só na máquina. Os dias vão acumulando e a página deixa escolher um dia ou o acumulado.
