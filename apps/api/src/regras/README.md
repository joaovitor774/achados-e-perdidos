# 📏 regras

- `itens.ts`: situação calculada (guardado/devolvido) e validação das datas.
- `itens.test.ts`: testes dessas regras (`bun run test`).

A regra da data também existe no banco (um `CHECK` na tabela `itens`), então
nenhum dado errado entra, nem por engano.
