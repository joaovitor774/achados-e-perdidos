# Banco de dados do Achados e Perdidos

Usamos o **SQLite**: o banco fica inteiro em um arquivo (`apps/api/achados.sqlite`),
criado sozinho quando a API liga.

## 1. As tabelas

### `locais`

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | INTEGER | Chave primária, criada automaticamente |
| `nome` | TEXT | Obrigatório, **único** (Biblioteca, Bloco A...) |

### `categorias`

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | INTEGER | Chave primária, criada automaticamente |
| `nome` | TEXT | Obrigatório, **único** (Eletrônicos, Documentos...) |

### `itens`

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | INTEGER | Chave primária |
| `descricao` | TEXT | Obrigatório |
| `categoria_id` | INTEGER | Obrigatório, chave estrangeira para `categorias.id` |
| `local_id` | INTEGER | Obrigatório, chave estrangeira para `locais.id` |
| `data_encontrado` | TEXT | Obrigatório, formato `AAAA-MM-DD` |
| `data_devolucao` | TEXT | Opcional. `NULL` enquanto o item está guardado |
| `recebido_por` | TEXT | Opcional. Nome de quem retirou o objeto |

**Restrições:**

- `CHECK (data_devolucao IS NULL OR data_devolucao >= data_encontrado)`: a devolução não pode ser antes do achado.
- `CHECK ((data_devolucao IS NULL) = (recebido_por IS NULL))`: a data de devolução e o nome de quem recebeu andam juntos.
  Ou os dois estão vazios (guardado), ou os dois estão preenchidos (devolvido).

O `recebido_por` é um **extra do grupo**: o enunciado não pede, mas ajuda a recepção a saber
para quem entregou cada objeto.

## 2. Relacionamento

```
locais     1 ──── N itens
categorias 1 ──── N itens
```

Um local pode ter vários itens, e cada item foi encontrado em um único local.
Do mesmo jeito, uma categoria pode ter vários itens, e cada item tem uma única categoria.
Não dá para excluir um local ou uma categoria que ainda tem itens (a chave estrangeira impede).

### Por que categoria é uma tabela, e não um texto?

Com a chave estrangeira, **o próprio banco** recusa um item com uma categoria que não existe.
Se fosse uma coluna de texto, o banco aceitaria qualquer valor ("Eletronicos" sem acento, por
exemplo) e só a API conferiria. Com a tabela, a recepção também pode cadastrar categorias
novas sem mexer no código, e o formulário monta o select com `GET /api/categorias`.

## 3. Por que não existe a coluna `situacao`?

O enunciado diz que *"a situação é devolvido quando há uma data de devolução válida"*.
Ou seja, a situação **depende** da data de devolução:

| `data_devolucao` | Situação |
| --- | --- |
| `NULL` | guardado |
| preenchida | devolvido |

Se guardássemos as duas coisas, o banco poderia ficar contraditório (um item
"devolvido" sem data, por exemplo). Por isso a API **calcula** a situação
(veja `apps/api/src/regras/itens.ts`). E como todo item nasce sem data de devolução,
ele já começa como guardado.

Para filtrar no SQL:

```sql
-- guardados
SELECT * FROM itens WHERE data_devolucao IS NULL;
-- devolvidos
SELECT * FROM itens WHERE data_devolucao IS NOT NULL;
```
