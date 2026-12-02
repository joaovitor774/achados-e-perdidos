/*
 * ==================================================================
 * PONTO DE ENTRADA DA API  (apps/api/src/index.ts)
 * ==================================================================
 *
 * É o PRIMEIRO arquivo executado quando rodamos "bun run dev".
 * Ele liga um servidor web e diz qual função responde a cada endereço.
 *
 * Pense neste arquivo como o CARDÁPIO da API: ele lista tudo o que a API
 * sabe fazer. A RECEITA de cada item do cardápio fica na pasta rotas/.
 *
 * O CAMINHO DE UM PEDIDO (exemplo: o site cadastra um item):
 *
 *   site (React)  ──POST /api/itens + JSON──▶  index.ts (acha a rota)
 *        ▲                                           │
 *        │                                           ▼
 *        └────── resposta em JSON ◀──── rotas/itens.ts → criar()
 *                                             │  valida (regras/itens.ts)
 *                                             ▼
 *                                        banco SQLite (grava)
 *
 * MÉTODOS HTTP usados (o "verbo" do pedido):
 *   GET    → buscar/listar          POST   → criar
 *   PUT    → editar tudo            PATCH  → mudar uma parte (a devolução)
 *   DELETE → excluir
 */
import { banco } from "./banco/conexao";
import { erro, traduzirErroDoBanco } from "./rotas/ajudantes";

// "import * as locais" junta todas as funções exportadas de rotas/locais.ts
// num objeto chamado "locais". Depois usamos locais.listar, locais.criar...
import * as locais from "./rotas/locais";
import * as categorias from "./rotas/categorias";
import * as itens from "./rotas/itens";
import * as documentacao from "./rotas/documentacao";

// Porta onde a API fica "escutando": http://localhost:3333
const PORTA = 3333;

// Bun.serve liga o servidor web (é do próprio Bun, sem framework).
Bun.serve({
  port: PORTA,

  // ----------------------------------------------------------------
  // MAPA DE ROTAS
  //   "endereço": { MÉTODO: função que responde }
  //
  // O ":id" é uma parte VARIÁVEL do endereço. Em /api/itens/7, o id é "7",
  // e a função lê esse valor em req.params.id.
  // ----------------------------------------------------------------
  routes: {
    // Rota simples para conferir se a API e o banco estão funcionando.
    // Lista as tabelas que existem no arquivo do SQLite.
    "/api/status": {
      GET: () => {
        // sqlite_master é uma tabela interna do SQLite que descreve o banco.
        // Ignoramos as tabelas internas (que começam com "sqlite_").
        const tabelas = banco
          .query("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
          .all() as { name: string }[];

        // Response.json(...) transforma o objeto em JSON e monta a resposta.
        return Response.json({
          mensagem: "API de Achados e Perdidos funcionando!",
          tabelas: tabelas.map((t) => t.name), // só os nomes: ["categorias", "itens", "locais"]
        });
      },
    },

    // LOCAIS (CRUD = Create, Read, Update, Delete)
    "/api/locais": { GET: locais.listar, POST: locais.criar },
    "/api/locais/:id": { GET: locais.buscar, PUT: locais.atualizar, DELETE: locais.excluir },

    // CATEGORIAS (mesmo formato dos locais)
    "/api/categorias": { GET: categorias.listar, POST: categorias.criar },
    "/api/categorias/:id": {
      GET: categorias.buscar,
      PUT: categorias.atualizar,
      DELETE: categorias.excluir,
    },

    // ITENS
    // A listagem aceita filtros no endereço: ?busca=texto e ?situacao=guardado|devolvido
    "/api/itens": { GET: itens.listar, POST: itens.criar },
    "/api/itens/:id": { GET: itens.buscar, PUT: itens.atualizar, DELETE: itens.excluir },
    // Ação de registrar a devolução (data + quem recebeu).
    // É PATCH porque muda só uma parte do item.
    "/api/itens/:id/devolucao": { PATCH: itens.registrarDevolucao },

    // DOCUMENTAÇÃO interativa (Scalar). Abra /api/docs no navegador.
    "/api/openapi.json": { GET: documentacao.openapi },
    "/api/docs": { GET: documentacao.paginaDocumentacao },
  },

  // ----------------------------------------------------------------
  // Chamado quando o endereço pedido NÃO está no mapa acima.
  // Status 404 = "não encontrado".
  // ----------------------------------------------------------------
  fetch() {
    return erro("Rota não encontrada.", 404);
  },

  // ----------------------------------------------------------------
  // Chamado quando alguma rota "quebra" (lança um erro), por exemplo
  // quando o banco recusa um nome repetido (UNIQUE).
  // Em vez de a API cair, respondemos com uma mensagem amigável.
  // O console.error mostra o erro completo no terminal, para quem programa.
  // ----------------------------------------------------------------
  error(problema) {
    console.error(problema);
    return erro(traduzirErroDoBanco(problema.message));
  },
});

console.log(`✅ API rodando em http://localhost:${PORTA}/api`);
console.log(`📖 Documentação em http://localhost:${PORTA}/api/docs`);
