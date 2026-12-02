# 🖥️ apps/web: o site

Feito com **React + Vite + Tailwind**. O visual segue o design feito no Google Stitch.
O site conversa com a API em `/api` (o Vite repassa para `http://localhost:3333`).

```
web/
├── index.html               ← página base (fontes e ícones)
├── vite.config.ts           ← porta 5173 e o "proxy" para a API
└── src/
    ├── main.tsx             ← liga o React
    ├── index.css            ← Tailwind + cores e fontes do design
    ├── api.ts               ← ÚNICO arquivo que chama a API (fetch)
    ├── datas.ts             ← hoje() e formatarData()
    ├── App.tsx              ← a tela: resumo, busca, filtro e tabela
    ├── FormularioItem.tsx   ← painel de cadastrar / editar item
    └── FormularioDevolucao.tsx ← painel de registrar devolução
```

Onde está cada pedido do enunciado:

| Pedido | Onde |
| --- | --- |
| Cadastrar e editar itens | `FormularioItem.tsx` → `salvarItem()` em `api.ts` |
| Buscar pela descrição | `App.tsx`, função `filtrarItens()` |
| Filtrar por situação | `App.tsx`, função `filtrarItens()` + botões de filtro |
| Ação de registrar devolução | `FormularioDevolucao.tsx` → `registrarDevolucao()` em `api.ts` |
| Devolução ≥ data do achado | regra na API (`apps/api/src/regras/itens.ts`); o site mostra a mensagem de erro |

Rodar (da raiz): `bun run dev` liga a API e o site juntos. Abra http://localhost:5173.
