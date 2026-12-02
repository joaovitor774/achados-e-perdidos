/*
 * ==================================================================
 * ROTAS DE ITENS  ->  /api/itens   (apps/api/src/rotas/itens.ts)
 * ==================================================================
 *
 * É o arquivo PRINCIPAL do trabalho: cuida dos objetos encontrados.
 *
 *   GET    /api/itens                    → listar()             lista, com busca e filtro
 *   GET    /api/itens/:id                → buscar()             busca um
 *   POST   /api/itens                    → criar()              cadastra (sempre guardado)
 *   PUT    /api/itens/:id                → atualizar()          edita os dados
 *   PATCH  /api/itens/:id/devolucao      → registrarDevolucao() registra a devolução
 *   DELETE /api/itens/:id                → excluir()            exclui
 *
 * ONDE ESTÁ CADA REGRA DO ENUNCIADO:
 *   - "Busque pela descrição"           → listar(), parâmetro ?busca=
 *   - "Filtre por situação"             → listar(), parâmetro ?situacao=
 *   - "Um item começa como guardado"    → criar() não grava devolução
 *   - "Ação para registrar a devolução" → registrarDevolucao()
 *   - "Devolução >= data do achado"     → regras/itens.ts (+ CHECK no banco)
 *   - "Situação = devolvido se há data" → regras/itens.ts, calcularSituacao()
 *
 * As regras ficam em regras/itens.ts. Este arquivo só recebe o pedido,
 * chama as regras, conversa com o banco e monta a resposta.
 */
import type { BunRequest } from "bun";
import type { Item, NovaDevolucao, NovoItem } from "@achados/tipos";
import { banco } from "../banco/conexao";
import { erro, verificarObrigatorios } from "./ajudantes";
import { calcularSituacao, validarDatas, validarDevolucao } from "../regras/itens";

// Campos que o pedido precisa trazer para cadastrar ou editar um item.
const CAMPOS_OBRIGATORIOS = ["descricao", "categoria_id", "local_id", "data_encontrado"];

// ------------------------------------------------------------------
// SELECT BASE usado em quase todas as funções.
//
// O JOIN "junta" linhas de tabelas diferentes:
//   - para cada item, pega a categoria cujo id = itens.categoria_id
//   - e o local cujo id = itens.local_id
// Assim a resposta traz "Biblioteca" (local_nome) e não só o número 1.
//
// "itens.*" = todas as colunas do item.
// "categorias.nome AS categoria_nome" = renomeia a coluna no resultado,
// porque as duas tabelas têm uma coluna "nome" e elas se confundiriam.
// ------------------------------------------------------------------
const SELECT_ITENS = `
  SELECT itens.*, categorias.nome AS categoria_nome, locais.nome AS local_nome
  FROM itens
  JOIN categorias ON categorias.id = itens.categoria_id
  JOIN locais ON locais.id = itens.local_id
`;

// Formato de uma linha que volta do SELECT acima:
// tudo de Item + os dois nomes que vieram do JOIN.
type LinhaDoBanco = Item & { categoria_nome: string; local_nome: string };

// ------------------------------------------------------------------
// Acrescenta a SITUAÇÃO calculada a um item vindo do banco.
//
// "{ ...item, situacao: ... }" copia todos os campos do item ("...",
// chamado spread) e acrescenta o campo situacao.
// ------------------------------------------------------------------
function comSituacao(item: LinhaDoBanco) {
  return { ...item, situacao: calcularSituacao(item.data_devolucao) };
}

// Busca um item pelo id, já com os nomes da categoria e do local.
// Devolve null se não existir.
function buscarPorId(id: string | number) {
  return banco.query(`${SELECT_ITENS} WHERE itens.id = ?`).get(id) as LinhaDoBanco | null;
}

// ------------------------------------------------------------------
// Validações usadas ao CRIAR e ao EDITAR um item.
// Devolve a mensagem de erro, ou null se estiver tudo certo.
//
// Conferimos a categoria e o local AQUI, antes de gravar, para responder
// com uma mensagem clara. (A chave estrangeira do banco também barraria,
// mas com uma mensagem mais genérica.)
// ------------------------------------------------------------------
function validarDadosDoItem(dados: NovoItem): string | null {
  // 1. Todos os campos obrigatórios vieram?
  const problema = verificarObrigatorios(dados, CAMPOS_OBRIGATORIOS);
  if (problema) {
    return problema;
  }

  // 2. A categoria escolhida existe?
  const categoria = banco.query("SELECT id FROM categorias WHERE id = ?").get(dados.categoria_id);
  if (!categoria) {
    return "A categoria informada não existe.";
  }

  // 3. O local escolhido existe?
  const local = banco.query("SELECT id FROM locais WHERE id = ?").get(dados.local_id);
  if (!local) {
    return "O local informado não existe.";
  }

  return null;
}

// ------------------------------------------------------------------
// GET /api/itens
//
// Exemplos de uso:
//   /api/itens                            → todos
//   /api/itens?busca=chuva                → descrição contém "chuva"
//   /api/itens?situacao=guardado          → só os guardados
//   /api/itens?busca=chuva&situacao=guardado → os dois filtros juntos
//
// Tudo depois do "?" no endereço são os "query params" (parâmetros de busca).
// ------------------------------------------------------------------
export function listar(req: BunRequest) {
  // Lê os parâmetros do endereço. .get() devolve null se o parâmetro não veio.
  const parametros = new URL(req.url).searchParams;
  const busca = parametros.get("busca");
  const situacao = parametros.get("situacao");

  // Montamos o WHERE aos poucos, só com os filtros que vieram.
  // "condicoes" guarda os pedaços do SQL; "valores" guarda o que vai nos "?".
  const condicoes: string[] = [];
  const valores: string[] = [];

  // FILTRO 1: busca pela descrição.
  // LIKE compara textos com "coringas": o % significa "qualquer coisa".
  // "%chuva%" acha "Guarda-chuva preto", "chuva", "Capa de chuva"...
  if (busca && busca.trim() !== "") {
    condicoes.push("itens.descricao LIKE ?");
    valores.push(`%${busca.trim()}%`);
  }

  // FILTRO 2: situação.
  // Como a situação não é uma coluna, filtramos pela data de devolução:
  //   guardado  → data_devolucao IS NULL (vazia)
  //   devolvido → data_devolucao IS NOT NULL (preenchida)
  if (situacao) {
    if (situacao === "guardado") {
      condicoes.push("itens.data_devolucao IS NULL");
    } else if (situacao === "devolvido") {
      condicoes.push("itens.data_devolucao IS NOT NULL");
    } else {
      return erro('Situação inválida. Use "guardado" ou "devolvido".');
    }
  }

  // Junta as condições com AND. Se não tiver nenhuma, não usa WHERE.
  // Ex.: "WHERE itens.descricao LIKE ? AND itens.data_devolucao IS NULL"
  const where = condicoes.length > 0 ? "WHERE " + condicoes.join(" AND ") : "";

  // Ordena do achado mais recente para o mais antigo (DESC = decrescente).
  // "...valores" espalha a lista: .all("%chuva%") em vez de .all(["%chuva%"]).
  const itens = banco
    .query(`${SELECT_ITENS} ${where} ORDER BY itens.data_encontrado DESC, itens.id DESC`)
    .all(...valores) as LinhaDoBanco[];

  // .map() aplica comSituacao em cada item da lista.
  // Se nada for encontrado, a resposta é uma lista vazia: []
  return Response.json(itens.map(comSituacao));
}

// ------------------------------------------------------------------
// GET /api/itens/:id
// ------------------------------------------------------------------
export function buscar(req: BunRequest<"/api/itens/:id">) {
  const item = buscarPorId(req.params.id);

  if (!item) {
    return erro("Item não encontrado.", 404);
  }
  return Response.json(comSituacao(item));
}

// ------------------------------------------------------------------
// POST /api/itens
// Corpo do pedido:
//   { "descricao": "Guarda-chuva", "categoria_id": 6,
//     "local_id": 1, "data_encontrado": "2026-11-25" }
// ------------------------------------------------------------------
export async function criar(req: BunRequest) {
  const dados = (await req.json()) as NovoItem;

  // Validação em duas etapas:
  //   1. dados do item (obrigatórios, categoria e local existem);
  //   2. data do achado é uma data válida (sem devolução, por isso null).
  // O "??" quer dizer: "se o da esquerda for null, use o da direita".
  // Então só roda a 2ª validação se a 1ª passou.
  const problema = validarDadosDoItem(dados) ?? validarDatas(dados.data_encontrado, null);
  if (problema) {
    return erro(problema);
  }

  // REGRA: todo item começa GUARDADO.
  // Por isso o INSERT não grava data_devolucao nem recebido_por: os dois
  // ficam NULL, mesmo que o site tente mandar esses campos.
  // Number(...) garante que os ids sejam gravados como número.
  const resultado = banco
    .query("INSERT INTO itens (descricao, categoria_id, local_id, data_encontrado) VALUES (?, ?, ?, ?)")
    .run(dados.descricao.trim(), Number(dados.categoria_id), Number(dados.local_id), dados.data_encontrado);

  // Busca o item criado (já com nomes e situação) para devolver ao site.
  // O "!" diz ao TypeScript: "confie, aqui não é null" (acabamos de criar).
  return Response.json(comSituacao(buscarPorId(Number(resultado.lastInsertRowid))!), { status: 201 });
}

// ------------------------------------------------------------------
// PUT /api/itens/:id
// Corpo do pedido: o mesmo do cadastro.
//
// Edita descrição, categoria, local e data do achado.
// A devolução NÃO é editada aqui: ela tem a rota própria (PATCH).
// ------------------------------------------------------------------
export async function atualizar(req: BunRequest<"/api/itens/:id">) {
  // Primeiro confirmamos que o item existe (e pegamos a devolução atual).
  const itemAtual = buscarPorId(req.params.id);
  if (!itemAtual) {
    return erro("Item não encontrado.", 404);
  }

  const dados = (await req.json()) as NovoItem;

  // Se o item JÁ FOI DEVOLVIDO, a nova data do achado não pode ficar
  // DEPOIS da devolução. Por isso validamos a nova data do achado junto
  // com a data de devolução que já está gravada.
  const problema = validarDadosDoItem(dados) ?? validarDatas(dados.data_encontrado, itemAtual.data_devolucao);
  if (problema) {
    return erro(problema);
  }

  banco
    .query("UPDATE itens SET descricao = ?, categoria_id = ?, local_id = ?, data_encontrado = ? WHERE id = ?")
    .run(
      dados.descricao.trim(),
      Number(dados.categoria_id),
      Number(dados.local_id),
      dados.data_encontrado,
      req.params.id
    );

  return Response.json(comSituacao(buscarPorId(req.params.id)!));
}

// ------------------------------------------------------------------
// PATCH /api/itens/:id/devolucao
// Corpo do pedido: { "data_devolucao": "2026-11-26", "recebido_por": "Maria Souza" }
//
// É a "ação para registrar a devolução" pedida no enunciado.
// Depois dela, o item passa a ser DEVOLVIDO (porque agora tem data).
// ------------------------------------------------------------------
export async function registrarDevolucao(req: BunRequest<"/api/itens/:id/devolucao">) {
  // 1. O item existe?
  const item = buscarPorId(req.params.id);
  if (!item) {
    return erro("Item não encontrado.", 404);
  }

  // 2. Ele já foi devolvido? Não dá para devolver duas vezes.
  if (item.data_devolucao) {
    return erro("Este item já foi devolvido.");
  }

  const dados = (await req.json()) as NovaDevolucao;

  // 3. A devolução é válida? (data preenchida e válida, nome de quem
  //    recebeu preenchido, e data >= data do achado)
  //    É AQUI que o teste do enunciado "devolução anterior ao achado" é recusado.
  const problema = validarDevolucao(item.data_encontrado, dados.data_devolucao, dados.recebido_por);
  if (problema) {
    return erro(problema);
  }

  // 4. Grava a data e o nome juntos (o CHECK do banco exige isso).
  banco
    .query("UPDATE itens SET data_devolucao = ?, recebido_por = ? WHERE id = ?")
    .run(dados.data_devolucao, dados.recebido_por.trim(), req.params.id);

  // Devolve o item atualizado, agora com situacao = "devolvido".
  return Response.json(comSituacao(buscarPorId(req.params.id)!));
}

// ------------------------------------------------------------------
// DELETE /api/itens/:id
// ------------------------------------------------------------------
export function excluir(req: BunRequest<"/api/itens/:id">) {
  const resultado = banco.query("DELETE FROM itens WHERE id = ?").run(req.params.id);

  // Nenhuma linha apagada = não existia item com esse id.
  if (resultado.changes === 0) {
    return erro("Item não encontrado.", 404);
  }
  return Response.json({ mensagem: "Item excluído." });
}
