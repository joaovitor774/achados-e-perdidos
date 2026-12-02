# 📦 packages/tipos

Os **formatos** (`type`) de `Local`, `Categoria` e `Item`.

A API e o site importam daqui com `import type { Item } from "@achados/tipos"`.
Assim os dois lados sempre concordam sobre quais campos existem.

Repare que `situacao` aparece só em `ItemDetalhado`: ela não é uma coluna do banco,
é calculada pela API a partir da `data_devolucao`.
