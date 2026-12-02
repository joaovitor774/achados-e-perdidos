/*
 * ==================================================================
 * ROTAS DE LOCAIS  ->  /api/locais   (apps/api/src/rotas/locais.ts)
 * ==================================================================
 *
 * CRUD de locais (onde os objetos são encontrados):
 *
 *   GET    /api/locais       → listar()      lista todos
 *   GET    /api/locais/:id   → buscar()      busca um
 *   POST   /api/locais       → criar()       cadastra
 *   PUT    /api/locais/:id   → atualizar()   renomeia
 *   DELETE /api/locais/:id   → excluir()     exclui (se não tiver itens)
 *
 * PADRÃO DE TODAS AS FUNÇÕES DE ROTA:
 *   1. Recebem o pedido (req), que traz o endereço, o :id e o corpo (JSON).
 *   2. Validam o que chegou.
 *   3. Conversam com o banco.
 *   4. Devolvem uma resposta (Response) em JSON.
 *
 * Este arquivo é o mais simples. Leia ele antes de categorias.ts e itens.ts.
 */
import type { BunRequest } from "bun";
import type { NovoLocal } from "@achados/tipos";
import { banco } from "../banco/conexao";
import { erro, verificarObrigatorios } from "./ajudantes";

// Campos que o pedido PRECISA trazer para cadastrar ou editar um local.
const CAMPOS_OBRIGATORIOS = ["nome"];

// ------------------------------------------------------------------
// GET /api/locais
// Lista todos os locais em ordem alfabética.
// ------------------------------------------------------------------
export function listar() {
  // .query(SQL) prepara o comando; .all() executa e devolve TODAS as linhas.
  const locais = banco.query("SELECT * FROM locais ORDER BY nome").all();
  return Response.json(locais); // status 200 (sucesso) é o padrão
}

// ------------------------------------------------------------------
// GET /api/locais/:id
// Busca um local pelo id. Ex.: /api/locais/1
//
// BunRequest<"/api/locais/:id"> avisa ao TypeScript que existe um
// req.params.id (o número que veio no endereço).
// ------------------------------------------------------------------
export function buscar(req: BunRequest<"/api/locais/:id">) {
  // .get() devolve UMA linha, ou null se não achar nada.
  // O "?" é trocado pelo valor de req.params.id (sem risco de SQL Injection).
  const local = banco.query("SELECT * FROM locais WHERE id = ?").get(req.params.id);

  if (!local) {
    return erro("Local não encontrado.", 404);
  }
  return Response.json(local);
}

// ------------------------------------------------------------------
// POST /api/locais
// Corpo do pedido: { "nome": "Biblioteca" }
//
// "async" + "await": ler o corpo do pedido demora um pouco (os dados
// chegam pela rede), então a função espera (await) req.json() terminar.
// ------------------------------------------------------------------
export async function criar(req: BunRequest) {
  // Lê o JSON enviado pelo site e diz ao TypeScript o formato esperado.
  const dados = (await req.json()) as NovoLocal;

  // 1. Validação: o nome veio preenchido?
  const problema = verificarObrigatorios(dados, CAMPOS_OBRIGATORIOS);
  if (problema) {
    return erro(problema);
  }

  // 2. Grava no banco. O .trim() tira espaços sobrando nas pontas.
  //    Se o nome já existir, o UNIQUE do banco recusa e o "error" do
  //    index.ts responde "Já existe um local com esse nome."
  const resultado = banco.query("INSERT INTO locais (nome) VALUES (?)").run(dados.nome.trim());

  // 3. Busca o registro recém-criado para devolver ao site (já com o id).
  //    resultado.lastInsertRowid = o id que o banco acabou de gerar.
  const localCriado = banco.query("SELECT * FROM locais WHERE id = ?").get(resultado.lastInsertRowid);

  // Status 201 = "criado com sucesso".
  return Response.json(localCriado, { status: 201 });
}

// ------------------------------------------------------------------
// PUT /api/locais/:id
// Corpo do pedido: { "nome": "Bloco A" }
// ------------------------------------------------------------------
export async function atualizar(req: BunRequest<"/api/locais/:id">) {
  const dados = (await req.json()) as NovoLocal;

  const problema = verificarObrigatorios(dados, CAMPOS_OBRIGATORIOS);
  if (problema) {
    return erro(problema);
  }

  const resultado = banco.query("UPDATE locais SET nome = ? WHERE id = ?").run(dados.nome.trim(), req.params.id);

  // resultado.changes = quantas linhas foram alteradas.
  // Se for 0, é porque não existe local com esse id.
  if (resultado.changes === 0) {
    return erro("Local não encontrado.", 404);
  }

  const localAtualizado = banco.query("SELECT * FROM locais WHERE id = ?").get(req.params.id);
  return Response.json(localAtualizado);
}

// ------------------------------------------------------------------
// DELETE /api/locais/:id
// ------------------------------------------------------------------
export function excluir(req: BunRequest<"/api/locais/:id">) {
  // Um local que tem itens não pode ser excluído: os itens ficariam
  // apontando para um local que não existe mais.
  // A chave estrangeira do banco já impediria isso, mas conferimos antes
  // para dar uma mensagem mais clara, dizendo QUANTOS itens existem.
  //
  // COUNT(*) conta as linhas; "AS quantidade" dá um nome para o resultado.
  const { quantidade } = banco
    .query("SELECT COUNT(*) AS quantidade FROM itens WHERE local_id = ?")
    .get(req.params.id) as { quantidade: number };

  if (quantidade > 0) {
    return erro(`Não é possível excluir: existem ${quantidade} item(ns) encontrados neste local.`);
  }

  const resultado = banco.query("DELETE FROM locais WHERE id = ?").run(req.params.id);

  if (resultado.changes === 0) {
    return erro("Local não encontrado.", 404);
  }
  return Response.json({ mensagem: "Local excluído." });
}
