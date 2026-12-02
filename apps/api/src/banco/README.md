# 🗄️ banco

- `conexao.ts`: abre o arquivo `achados.sqlite` e liga as chaves estrangeiras.
- `criar-tabelas.ts`: o SQL das tabelas `locais`, `categorias` e `itens`.
- `popular.ts`: apaga tudo e coloca dados de exemplo (`bun run banco:popular`).

A descrição completa das tabelas está em [docs/banco-de-dados.md](../../../../docs/banco-de-dados.md).
