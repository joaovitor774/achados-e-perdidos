/*
 * ==================================================================
 * ROTAS DE CATEGORIAS  ->  /api/categorias
 * (apps/api/src/rotas/categorias.ts)
 * ==================================================================
 *
 * CRUD de categorias (o tipo de cada objeto: Eletrônicos, Documentos...):
 *
 *   GET    /api/categorias       → listar()      lista todas
 *   GET    /api/categorias/:id   → buscar()      busca uma
 *   POST   /api/categorias       → criar()       cadastra
 *   PUT    /api/categorias/:id   → atualizar()   renomeia
 *   DELETE /api/categorias/:id   → excluir()     exclui (se não tiver itens)
 *
 * É o MESMO padrão de locais.ts (leia aquele primeiro, ele tem mais
 * explicações). A diferença é só a tabela e as mensagens.
 *
 * O site usa GET /api/categorias para montar o "select" do formulário
 * de itens, e envia o id escolhido no campo categoria_id.
 */
import type { BunRequest } from "bun";
import type { NovaCategoria } from "@achados/tipos";
import { banco } from "../banco/conexao";
import { erro, verificarObrigatorios } from "./ajudantes";

const CAMPOS_OBRIGATORIOS = ["nome"];

// ------------------------------------------------------------------
// GET /api/categorias  →  lista em ordem alfabética
// ------------------------------------------------------------------
export function listar() {
  const categorias = banco.query("SELECT * FROM categorias ORDER BY nome").all();
  return Response.json(categorias);
}

// ------------------------------------------------------------------
// GET /api/categorias/:id  →  busca uma categoria
// ------------------------------------------------------------------
export function buscar(req: BunRequest<"/api/categorias/:id">) {
  const categoria = banco.query("SELECT * FROM categorias WHERE id = ?").get(req.params.id);

  if (!categoria) {
    return erro("Categoria não encontrada.", 404);
  }
  return Response.json(categoria);
}

// ------------------------------------------------------------------
// POST /api/categorias
// Corpo do pedido: { "nome": "Eletrônicos" }
// ------------------------------------------------------------------
export async function criar(req: BunRequest) {
  const dados = (await req.json()) as NovaCategoria;

  const problema = verificarObrigatorios(dados, CAMPOS_OBRIGATORIOS);
  if (problema) {
    return erro(problema);
  }

  // Nome repetido é barrado pelo UNIQUE do banco.
  // A mensagem é traduzida em ajudantes.ts ("Já existe uma categoria com esse nome.").
  const resultado = banco.query("INSERT INTO categorias (nome) VALUES (?)").run(dados.nome.trim());

  // Devolve a categoria criada, já com o id gerado pelo banco.
  const categoriaCriada = banco.query("SELECT * FROM categorias WHERE id = ?").get(resultado.lastInsertRowid);
  return Response.json(categoriaCriada, { status: 201 });
}

// ------------------------------------------------------------------
// PUT /api/categorias/:id
// Corpo do pedido: { "nome": "Celulares" }
// ------------------------------------------------------------------
export async function atualizar(req: BunRequest<"/api/categorias/:id">) {
  const dados = (await req.json()) as NovaCategoria;

  const problema = verificarObrigatorios(dados, CAMPOS_OBRIGATORIOS);
  if (problema) {
    return erro(problema);
  }

  const resultado = banco.query("UPDATE categorias SET nome = ? WHERE id = ?").run(dados.nome.trim(), req.params.id);

  // Nenhuma linha alterada = não existe categoria com esse id.
  if (resultado.changes === 0) {
    return erro("Categoria não encontrada.", 404);
  }

  const categoriaAtualizada = banco.query("SELECT * FROM categorias WHERE id = ?").get(req.params.id);
  return Response.json(categoriaAtualizada);
}

// ------------------------------------------------------------------
// DELETE /api/categorias/:id
// ------------------------------------------------------------------
export function excluir(req: BunRequest<"/api/categorias/:id">) {
  // Uma categoria com itens não pode sumir: os itens ficariam sem categoria.
  // Contamos os itens antes para dar uma mensagem clara.
  const { quantidade } = banco
    .query("SELECT COUNT(*) AS quantidade FROM itens WHERE categoria_id = ?")
    .get(req.params.id) as { quantidade: number };

  if (quantidade > 0) {
    return erro(`Não é possível excluir: existem ${quantidade} item(ns) nesta categoria.`);
  }

  const resultado = banco.query("DELETE FROM categorias WHERE id = ?").run(req.params.id);

  if (resultado.changes === 0) {
    return erro("Categoria não encontrada.", 404);
  }
  return Response.json({ mensagem: "Categoria excluída." });
}
