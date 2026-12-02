# API do Achados e Perdidos

Endereço base: `http://localhost:3333/api`. Todas as respostas são em JSON.
Quando algo dá errado, a API responde `{ "erro": "mensagem" }` com status 400 (pedido
inválido) ou 404 (não encontrado).

Com a API ligada, a mesma documentação fica interativa (dá para testar cada rota) em
http://localhost:3333/api/docs.

## Status

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/status` | Confere se a API e o banco estão funcionando |
| GET | `/docs` | Documentação interativa (Scalar) |
| GET | `/openapi.json` | Descrição da API no formato OpenAPI |

Resposta de `GET /api/status`:

```json
{ "mensagem": "API de Achados e Perdidos funcionando!", "tabelas": ["categorias", "itens", "locais"] }
```

## Locais

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/locais` | Lista os locais em ordem alfabética |
| GET | `/locais/:id` | Busca um local |
| POST | `/locais` | Cadastra um local |
| PUT | `/locais/:id` | Renomeia um local |
| DELETE | `/locais/:id` | Exclui um local (só se não tiver itens) |

### Cadastrar um local

`POST /api/locais`

```json
{ "nome": "Auditório" }
```

Resposta `201`:

```json
{ "id": 7, "nome": "Auditório" }
```

Erros:

| Status | Quando | Resposta |
| --- | --- | --- |
| 400 | Nome vazio | `{ "erro": "O campo \"nome\" é obrigatório." }` |
| 400 | Nome repetido | `{ "erro": "Já existe um local com esse nome." }` |

### Excluir um local

`DELETE /api/locais/7` → `200` com `{ "mensagem": "Local excluído." }`

| Status | Quando | Resposta |
| --- | --- | --- |
| 400 | O local tem itens | `{ "erro": "Não é possível excluir: existem 2 item(ns) encontrados neste local." }` |
| 404 | Id não existe | `{ "erro": "Local não encontrado." }` |

## Categorias

Funciona igual aos locais.

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/categorias` | Lista as categorias em ordem alfabética (para o select do formulário) |
| GET | `/categorias/:id` | Busca uma categoria |
| POST | `/categorias` | Cadastra uma categoria |
| PUT | `/categorias/:id` | Renomeia uma categoria |
| DELETE | `/categorias/:id` | Exclui uma categoria (só se não tiver itens) |

### Cadastrar uma categoria

`POST /api/categorias`

```json
{ "nome": "Óculos" }
```

Resposta `201`:

```json
{ "id": 7, "nome": "Óculos" }
```

Erros:

| Status | Quando | Resposta |
| --- | --- | --- |
| 400 | Nome vazio | `{ "erro": "O campo \"nome\" é obrigatório." }` |
| 400 | Nome repetido | `{ "erro": "Já existe uma categoria com esse nome." }` |
| 400 | Excluir categoria com itens | `{ "erro": "Não é possível excluir: existem 2 item(ns) nesta categoria." }` |
| 404 | Id não existe | `{ "erro": "Categoria não encontrada." }` |

## Itens
| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/itens` | Lista os itens, do achado mais recente para o mais antigo |
| GET | `/itens?busca=chuva` | Itens cuja descrição contém o texto |
| GET | `/itens?situacao=guardado` | Só os guardados (ou `devolvido`) |
| GET | `/itens/:id` | Busca um item |
| POST | `/itens` | Cadastra um item (sempre começa **guardado**) |
| PUT | `/itens/:id` | Edita descrição, categoria, local e data do achado |
| PATCH | `/itens/:id/devolucao` | Registra a devolução |
| DELETE | `/itens/:id` | Exclui um item |

Os filtros podem ser usados juntos: `/itens?busca=chuva&situacao=guardado`.

Cada item volta com os nomes da categoria e do local e a situação calculada:

```json
{
  "id": 7,
  "descricao": "Guarda-chuva vermelho",
  "categoria_id": 6,
  "categoria_nome": "Roupas e acessórios",
  "local_id": 1,
  "local_nome": "Biblioteca",
  "data_encontrado": "2026-11-25",
  "data_devolucao": null,
  "recebido_por": null,
  "situacao": "guardado"
}
```

### Cadastrar um item

`POST /api/itens`

```json
{
  "descricao": "Guarda-chuva vermelho",
  "categoria_id": 6,
  "local_id": 1,
  "data_encontrado": "2026-11-25"
}
```

O `categoria_id` e o `local_id` precisam existir (veja `GET /api/categorias` e `GET /api/locais`).

Resposta `201`: o item criado, já com `"situacao": "guardado"` (igual ao exemplo acima).

Erros:

| Status | Quando | Resposta |
| --- | --- | --- |
| 400 | Falta um campo | `{ "erro": "O campo \"descricao\" é obrigatório." }` |
| 400 | Categoria não existe | `{ "erro": "A categoria informada não existe." }` |
| 400 | Local não existe | `{ "erro": "O local informado não existe." }` |
| 400 | Data inválida | `{ "erro": "A data em que o item foi encontrado é inválida. Use o formato AAAA-MM-DD." }` |

### Buscar e filtrar

`GET /api/itens?busca=chuva&situacao=guardado` → `200` com a lista de itens.
Se nada for encontrado, a resposta é uma lista vazia: `[]`.

| Status | Quando | Resposta |
| --- | --- | --- |
| 400 | Situação diferente de guardado/devolvido | `{ "erro": "Situação inválida. Use \"guardado\" ou \"devolvido\"." }` |

### Registrar a devolução

`PATCH /api/itens/7/devolucao`

```json
{ "data_devolucao": "2026-11-26", "recebido_por": "Ana Clara" }
```

Resposta `200`:

```json
{
  "id": 7,
  "descricao": "Guarda-chuva vermelho",
  "categoria_id": 6,
  "categoria_nome": "Roupas e acessórios",
  "local_id": 1,
  "local_nome": "Biblioteca",
  "data_encontrado": "2026-11-25",
  "data_devolucao": "2026-11-26",
  "recebido_por": "Ana Clara",
  "situacao": "devolvido"
}
```

Erros:

| Status | Quando | Resposta |
| --- | --- | --- |
| 400 | Data anterior ao achado | `{ "erro": "A data de devolução não pode ser anterior à data em que o item foi encontrado." }` |
| 400 | Falta quem recebeu | `{ "erro": "Informe o nome de quem recebeu o objeto." }` |
| 400 | Falta a data | `{ "erro": "Informe a data de devolução." }` |
| 400 | Já devolvido | `{ "erro": "Este item já foi devolvido." }` |
| 404 | Id não existe | `{ "erro": "Item não encontrado." }` |

### Editar e excluir

- `PUT /api/itens/7` recebe o mesmo corpo do cadastro e devolve o item atualizado.
  Se o item já foi devolvido, a nova data do achado não pode ficar depois da devolução (erro 400).
- `DELETE /api/itens/7` → `200` com `{ "mensagem": "Item excluído." }`, ou `404` se o id não existir.

## O teste do enunciado

1. `POST /api/itens` com um guarda-chuva na Biblioteca.
2. `GET /api/itens?busca=chuva` encontra o item.
3. `PATCH /api/itens/:id/devolucao` com data **anterior** ao achado: a API responde com erro.
4. `PATCH /api/itens/:id/devolucao` com data válida: o item passa a **devolvido**.
