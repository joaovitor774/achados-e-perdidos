# 🍳 apps/api: o servidor

Recebe os pedidos do site, grava ou busca no banco e devolve a resposta em **JSON**.
Feita com **Bun** (`Bun.serve` e `bun:sqlite`) e **SQLite**, sem framework, igual ao
projeto de referência.

```
api/
├── src/
│   ├── index.ts      ← liga o servidor e lista as rotas
│   ├── banco/        ← conexão, tabelas e dados de exemplo
│   ├── rotas/        ← o que cada endereço faz
│   ├── regras/       ← regras de negócio (situação e datas)
│   └── documentacao/ ← descrição OpenAPI para o Scalar
├── achados.sqlite    ← o banco (criado sozinho; não vai para o Git)
├── package.json
└── tsconfig.json
```

Comandos (rode da **raiz** do projeto): `bun run dev`, `bun run banco:popular`, `bun run test`.
