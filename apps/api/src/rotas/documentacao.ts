/*
 * ==================================================================
 * ROTAS DA DOCUMENTAÇÃO (Scalar)  (apps/api/src/rotas/documentacao.ts)
 * ==================================================================
 *
 *   GET /api/openapi.json  → a descrição da API no formato OpenAPI (JSON)
 *   GET /api/docs          → a página de documentação interativa (Scalar)
 *
 * COMO FUNCIONA:
 *   1. A página /api/docs é um HTML gerado pelo pacote do Scalar.
 *   2. Ao abrir no navegador, esse HTML baixa a interface do Scalar pela
 *      internet (de um CDN) e lê o /api/openapi.json.
 *   3. Com essas informações, o Scalar desenha a documentação, onde dá
 *      para ver e TESTAR cada rota.
 *
 * A descrição das rotas em si fica em documentacao/openapi.ts.
 * (Mesmo esquema usado no projeto de referência do professor.)
 */
import { renderApiReference } from "@scalar/client-side-rendering";
import { especificacao } from "../documentacao/openapi";

// GET /api/openapi.json → devolve o objeto de openapi.ts como JSON.
export function openapi() {
  return Response.json(especificacao);
}

// GET /api/docs → devolve a página HTML do Scalar.
export function paginaDocumentacao() {
  // renderApiReference monta o HTML completo da página, como texto.
  const html = renderApiReference({
    pageTitle: "API · Achados e Perdidos",
    config: {
      // De onde o Scalar lê a descrição da API. O endereço é relativo a
      // /api/docs, então também funciona em um subcaminho (ex.: /achados/api/docs).
      url: "openapi.json",
    },
  });

  // Desta vez a resposta é uma PÁGINA (HTML), e não JSON.
  // O cabeçalho Content-Type avisa isso ao navegador.
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
