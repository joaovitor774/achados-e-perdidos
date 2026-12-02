/*
 * ==================================================================
 * ESPECIFICAÇÃO OPENAPI  (apps/api/src/documentacao/openapi.ts)
 * ==================================================================
 *
 * O QUE É OPENAPI?
 *   Um formato padrão, usado no mundo todo, para DESCREVER uma API:
 *   quais endereços existem, o que cada um recebe e o que devolve.
 *
 * PARA QUE SERVE AQUI?
 *   O Scalar lê este objeto e desenha uma página de documentação
 *   interativa, onde dá para ler e TESTAR cada rota pelo navegador.
 *
 *   Veja o resultado em:  http://localhost:3333/api/docs
 *   Veja o objeto "cru":  http://localhost:3333/api/openapi.json
 *
 * COMO ESTÁ ORGANIZADO:
 *   1. Funções de apoio (para não repetir o mesmo formato várias vezes).
 *   2. Exemplos reaproveitados (um item guardado, um devolvido...).
 *   3. "paths": cada endereço da API e o que cada método faz.
 *   4. "components.schemas": os formatos de dados (espelham packages/tipos).
 *
 * ⚠️ Este arquivo NÃO controla a API, só a DESCREVE.
 *    Se criar uma rota nova em index.ts, documente aqui também.
 */
// ------------------------------------------------------------------
// 1. FUNÇÕES DE APOIO
// Cada uma monta um pedaço da especificação que se repete muito.
// ------------------------------------------------------------------

// O "{id}" que aparece nos endereços, como em /itens/{id}.
// "in: path" = o valor vem dentro do endereço (e não no corpo).
const PARAMETRO_ID = {
  name: "id",
  in: "path",
  required: true,
  description: "Número que identifica o registro",
  schema: { type: "integer", example: 1 },
};

// Resposta de ERRO no formato padrão da API: { "erro": "mensagem" }.
// O "$ref" aponta para o formato "Erro" definido lá embaixo, em components.
function respostaDeErro(descricao: string, exemplo: string) {
  return {
    description: descricao,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/Erro" },
        example: { erro: exemplo },
      },
    },
  };
}

// Resposta que devolve UM registro (ex.: um item). "exemplo" é opcional.
// O "...(exemplo ? {...} : {})" só acrescenta o campo example se houver exemplo.
function respostaUm(descricao: string, esquema: string, exemplo?: object) {
  return {
    description: descricao,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/" + esquema },
        ...(exemplo ? { example: exemplo } : {}),
      },
    },
  };
}

// Resposta que devolve uma LISTA de registros (ex.: todos os locais).
function respostaLista(descricao: string, esquema: string, exemplo?: object[]) {
  return {
    description: descricao,
    content: {
      "application/json": {
        schema: { type: "array", items: { $ref: "#/components/schemas/" + esquema } },
        ...(exemplo ? { example: exemplo } : {}),
      },
    },
  };
}

// O CORPO do pedido (o JSON que o site envia no POST, PUT e PATCH).
function corpoDoPedido(esquema: string, exemplo: object) {
  return {
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/" + esquema },
        example: exemplo,
      },
    },
  };
}

// ------------------------------------------------------------------
// 2. EXEMPLOS reaproveitados em várias rotas
// Aparecem prontos na página do Scalar, para quem for testar.
// ------------------------------------------------------------------

const EXEMPLO_LOCAL = { id: 1, nome: "Biblioteca" };

const EXEMPLO_ITEM_GUARDADO = {
  id: 7,
  descricao: "Guarda-chuva vermelho",
  categoria_id: 6,
  categoria_nome: "Roupas e acessórios",
  local_id: 1,
  local_nome: "Biblioteca",
  data_encontrado: "2026-11-25",
  data_devolucao: null,
  recebido_por: null,
  situacao: "guardado",
};

// O mesmo item depois da devolução. O "..." copia todos os campos do
// item guardado, e as linhas de baixo trocam só o que mudou.
const EXEMPLO_ITEM_DEVOLVIDO = {
  ...EXEMPLO_ITEM_GUARDADO,
  data_devolucao: "2026-11-26",
  recebido_por: "Ana Clara",
  situacao: "devolvido",
};

const EXEMPLO_NOVO_ITEM = {
  descricao: "Guarda-chuva vermelho",
  categoria_id: 6,
  local_id: 1,
  data_encontrado: "2026-11-25",
};

const ITEM_NAO_ENCONTRADO = respostaDeErro("Item não encontrado", "Item não encontrado.");
const LOCAL_NAO_ENCONTRADO = respostaDeErro("Local não encontrado", "Local não encontrado.");
const CATEGORIA_NAO_ENCONTRADA = respostaDeErro("Categoria não encontrada", "Categoria não encontrada.");

// ------------------------------------------------------------------
// A ESPECIFICAÇÃO (o objeto que o Scalar lê)
// ------------------------------------------------------------------

export const especificacao = {
  openapi: "3.1.0",
  info: {
    title: "API do Achados e Perdidos",
    version: "1.0.0",
    description:
      "API da N2 de Programação Web (Grupo 07). Registra os objetos encontrados no campus, " +
      "onde foram encontrados e se ainda estão guardados ou já foram devolvidos.\n\n" +
      "Todo erro volta no formato `{ \"erro\": \"mensagem\" }`, com status 400 (pedido inválido) " +
      "ou 404 (não encontrado).",
  },
  // Relativo, para funcionar em qualquer endereço onde a API estiver.
  servers: [{ url: "/api" }],
  tags: [
    { name: "Locais", description: "Onde os objetos podem ser encontrados" },
    { name: "Categorias", description: "Tipos de objeto (Eletrônicos, Documentos...)" },
    { name: "Itens", description: "Os objetos encontrados" },
    { name: "Sistema", description: "Verificação da API" },
  ],

  // ----------------------------------------------------------------
  // 3. PATHS: cada endereço da API (relativo a /api) e seus métodos.
  //    Em cada método: tags (grupo na página), summary (título),
  //    requestBody (o que enviar) e responses (o que volta, por status).
  // ----------------------------------------------------------------
  paths: {
    "/status": {
      get: {
        tags: ["Sistema"],
        summary: "Conferir se a API está funcionando",
        responses: {
          200: {
            description: "API no ar",
            content: {
              "application/json": {
                example: { mensagem: "API de Achados e Perdidos funcionando!", tabelas: ["categorias", "itens", "locais"] },
              },
            },
          },
        },
      },
    },

    // ---------------------------- LOCAIS ----------------------------
    "/locais": {
      get: {
        tags: ["Locais"],
        summary: "Listar locais",
        description: "Em ordem alfabética.",
        responses: {
          200: respostaLista("Lista de locais", "Local", [EXEMPLO_LOCAL, { id: 2, nome: "Bloco A" }]),
        },
      },
      post: {
        tags: ["Locais"],
        summary: "Cadastrar local",
        requestBody: corpoDoPedido("NovoLocal", { nome: "Auditório" }),
        responses: {
          201: respostaUm("Local criado", "Local", { id: 7, nome: "Auditório" }),
          400: respostaDeErro("Nome vazio ou repetido", "Já existe um local com esse nome."),
        },
      },
    },
    "/locais/{id}": {
      parameters: [PARAMETRO_ID],
      get: {
        tags: ["Locais"],
        summary: "Buscar um local",
        responses: { 200: respostaUm("O local", "Local", EXEMPLO_LOCAL), 404: LOCAL_NAO_ENCONTRADO },
      },
      put: {
        tags: ["Locais"],
        summary: "Renomear local",
        requestBody: corpoDoPedido("NovoLocal", { nome: "Biblioteca Central" }),
        responses: {
          200: respostaUm("Local atualizado", "Local", { id: 1, nome: "Biblioteca Central" }),
          400: respostaDeErro("Nome vazio ou repetido", 'O campo "nome" é obrigatório.'),
          404: LOCAL_NAO_ENCONTRADO,
        },
      },
      delete: {
        tags: ["Locais"],
        summary: "Excluir local",
        description: "Só é possível excluir um local que não tem itens.",
        responses: {
          200: { description: "Local excluído", content: { "application/json": { example: { mensagem: "Local excluído." } } } },
          400: respostaDeErro("O local ainda tem itens", "Não é possível excluir: existem 2 item(ns) encontrados neste local."),
          404: LOCAL_NAO_ENCONTRADO,
        },
      },
    },

    // -------------------------- CATEGORIAS --------------------------
    "/categorias": {
      get: {
        tags: ["Categorias"],
        summary: "Listar categorias",
        description: "Em ordem alfabética. Use para montar o select do formulário de itens.",
        responses: {
          200: respostaLista("Lista de categorias", "Categoria", [
            { id: 1, nome: "Chaves" },
            { id: 2, nome: "Documentos" },
          ]),
        },
      },
      post: {
        tags: ["Categorias"],
        summary: "Cadastrar categoria",
        requestBody: corpoDoPedido("NovaCategoria", { nome: "Óculos" }),
        responses: {
          201: respostaUm("Categoria criada", "Categoria", { id: 7, nome: "Óculos" }),
          400: respostaDeErro("Nome vazio ou repetido", "Já existe uma categoria com esse nome."),
        },
      },
    },
    "/categorias/{id}": {
      parameters: [PARAMETRO_ID],
      get: {
        tags: ["Categorias"],
        summary: "Buscar uma categoria",
        responses: {
          200: respostaUm("A categoria", "Categoria", { id: 3, nome: "Eletrônicos" }),
          404: CATEGORIA_NAO_ENCONTRADA,
        },
      },
      put: {
        tags: ["Categorias"],
        summary: "Renomear categoria",
        requestBody: corpoDoPedido("NovaCategoria", { nome: "Eletrônicos e acessórios" }),
        responses: {
          200: respostaUm("Categoria atualizada", "Categoria", { id: 3, nome: "Eletrônicos e acessórios" }),
          400: respostaDeErro("Nome vazio ou repetido", 'O campo "nome" é obrigatório.'),
          404: CATEGORIA_NAO_ENCONTRADA,
        },
      },
      delete: {
        tags: ["Categorias"],
        summary: "Excluir categoria",
        description: "Só é possível excluir uma categoria que não tem itens.",
        responses: {
          200: {
            description: "Categoria excluída",
            content: { "application/json": { example: { mensagem: "Categoria excluída." } } },
          },
          400: respostaDeErro("A categoria ainda tem itens", "Não é possível excluir: existem 2 item(ns) nesta categoria."),
          404: CATEGORIA_NAO_ENCONTRADA,
        },
      },
    },

    // ---------------------------- ITENS -----------------------------
    "/itens": {
      get: {
        tags: ["Itens"],
        summary: "Listar itens (com busca e filtro)",
        description: "Do achado mais recente para o mais antigo. Os dois filtros podem ser usados juntos.",
        parameters: [
          {
            name: "busca",
            in: "query",
            required: false,
            description: "Parte da descrição",
            schema: { type: "string", example: "chuva" },
          },
          {
            name: "situacao",
            in: "query",
            required: false,
            description: "Filtrar pela situação",
            schema: { type: "string", enum: ["guardado", "devolvido"] },
          },
        ],
        responses: {
          200: respostaLista("Lista de itens (vazia se nada for encontrado)", "Item", [EXEMPLO_ITEM_GUARDADO]),
          400: respostaDeErro("Situação inválida", 'Situação inválida. Use "guardado" ou "devolvido".'),
        },
      },
      post: {
        tags: ["Itens"],
        summary: "Cadastrar item",
        description: "Todo item começa **guardado**: a devolução é registrada depois, pela rota própria.",
        requestBody: corpoDoPedido("NovoItem", EXEMPLO_NOVO_ITEM),
        responses: {
          201: respostaUm("Item criado", "Item", EXEMPLO_ITEM_GUARDADO),
          400: respostaDeErro("Dados inválidos", "O local informado não existe."),
        },
      },
    },
    "/itens/{id}": {
      parameters: [PARAMETRO_ID],
      get: {
        tags: ["Itens"],
        summary: "Buscar um item",
        responses: { 200: respostaUm("O item", "Item", EXEMPLO_ITEM_GUARDADO), 404: ITEM_NAO_ENCONTRADO },
      },
      put: {
        tags: ["Itens"],
        summary: "Editar item",
        description:
          "Edita descrição, categoria, local e data do achado. Se o item já foi devolvido, " +
          "a data do achado não pode ficar depois da devolução.",
        requestBody: corpoDoPedido("NovoItem", EXEMPLO_NOVO_ITEM),
        responses: {
          200: respostaUm("Item atualizado", "Item", EXEMPLO_ITEM_GUARDADO),
          400: respostaDeErro(
            "Dados inválidos",
            "A data de devolução não pode ser anterior à data em que o item foi encontrado."
          ),
          404: ITEM_NAO_ENCONTRADO,
        },
      },
      delete: {
        tags: ["Itens"],
        summary: "Excluir item",
        responses: {
          200: { description: "Item excluído", content: { "application/json": { example: { mensagem: "Item excluído." } } } },
          404: ITEM_NAO_ENCONTRADO,
        },
      },
    },
    "/itens/{id}/devolucao": {
      parameters: [PARAMETRO_ID],
      patch: {
        tags: ["Itens"],
        summary: "Registrar devolução",
        description:
          "Informa a data de devolução e o nome de quem recebeu. A data precisa ser igual ou " +
          "posterior à data do achado. Depois disso o item passa a **devolvido**.",
        requestBody: corpoDoPedido("NovaDevolucao", { data_devolucao: "2026-11-26", recebido_por: "Ana Clara" }),
        responses: {
          200: respostaUm("Devolução registrada", "Item", EXEMPLO_ITEM_DEVOLVIDO),
          400: respostaDeErro(
            "Data anterior ao achado, nome vazio ou item já devolvido",
            "A data de devolução não pode ser anterior à data em que o item foi encontrado."
          ),
          404: ITEM_NAO_ENCONTRADO,
        },
      },
    },
  },

  // ----------------------------------------------------------------
  // 4. FORMATOS DE DADOS (schemas)
  //    Espelham os types de packages/tipos/index.ts.
  //    "required" lista os campos obrigatórios.
  //    type: ["string", "null"] = pode ser texto ou nulo.
  // ----------------------------------------------------------------
  components: {
    schemas: {
      Erro: {
        type: "object",
        properties: { erro: { type: "string" } },
        required: ["erro"],
      },
      Local: {
        type: "object",
        properties: { id: { type: "integer" }, nome: { type: "string" } },
        required: ["id", "nome"],
      },
      NovoLocal: {
        type: "object",
        properties: { nome: { type: "string", example: "Biblioteca" } },
        required: ["nome"],
      },
      Categoria: {
        type: "object",
        properties: { id: { type: "integer" }, nome: { type: "string" } },
        required: ["id", "nome"],
      },
      NovaCategoria: {
        type: "object",
        properties: { nome: { type: "string", example: "Eletrônicos" } },
        required: ["nome"],
      },
      Item: {
        type: "object",
        properties: {
          id: { type: "integer" },
          descricao: { type: "string" },
          categoria_id: { type: "integer" },
          categoria_nome: { type: "string" },
          local_id: { type: "integer" },
          local_nome: { type: "string" },
          data_encontrado: { type: "string", format: "date" },
          data_devolucao: { type: ["string", "null"], format: "date" },
          recebido_por: { type: ["string", "null"] },
          situacao: { type: "string", enum: ["guardado", "devolvido"], description: "Calculada pela data de devolução" },
        },
      },
      NovoItem: {
        type: "object",
        properties: {
          descricao: { type: "string" },
          categoria_id: { type: "integer" },
          local_id: { type: "integer" },
          data_encontrado: { type: "string", format: "date", description: "AAAA-MM-DD" },
        },
        required: ["descricao", "categoria_id", "local_id", "data_encontrado"],
      },
      NovaDevolucao: {
        type: "object",
        properties: {
          data_devolucao: { type: "string", format: "date", description: "AAAA-MM-DD" },
          recebido_por: { type: "string", description: "Nome de quem retirou o objeto" },
        },
        required: ["data_devolucao", "recebido_por"],
      },
    },
  },
};
