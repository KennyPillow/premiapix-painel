# Painel PremiaPix — gasto Meta × vendas Play55

Página: GitHub Pages deste repositório (pede senha).

- **Gasto da Meta** (contas PremiaPix e PremiaPix | Tom): a Action `Atualizar painel` puxa de hora em hora pela Graph API.
- **Vendas da Play55**: o painel de parceiro não tem API; o Claude copia D-1 (ou o dia) quando pedido e grava `data/play55.enc.json`.
- Todos os dados publicados são cifrados (AES-GCM, chave derivada da senha). Sem a senha o arquivo não diz nada.

Secrets do repositório: `PAINEL_SENHA` (senha do painel) e `META_TOKEN` (token com `ads_read` nas duas contas).
