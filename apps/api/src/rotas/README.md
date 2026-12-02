# 🛣️ rotas

Cada arquivo cuida de um recurso da API.

- `ajudantes.ts`: funções usadas por todas as rotas (erro, campos obrigatórios, erros do SQLite).
- `locais.ts`: CRUD de locais (`/api/locais`).
- `categorias.ts`: CRUD de categorias (`/api/categorias`), no mesmo formato de `locais.ts`.
- `documentacao.ts`: entrega `/api/openapi.json` e a página do Scalar em `/api/docs`.
- `itens.ts`: CRUD de itens, busca por descrição, filtro por situação e registro de devolução (`/api/itens`).

A lista completa, com exemplos, está em [docs/api.md](../../../../docs/api.md).
