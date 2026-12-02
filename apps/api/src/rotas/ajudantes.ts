/*
 * ==================================================================
 * AJUDANTES  (apps/api/src/rotas/ajudantes.ts)
 * ==================================================================
 *
 * Pequenas funções usadas por TODAS as rotas.
 * Ficam aqui para não repetirmos o mesmo código em vários arquivos.
 */

// ------------------------------------------------------------------
// Monta uma resposta de ERRO no formato padrão da API:
//     { "erro": "mensagem" }
//
// Assim o site sempre sabe onde ler a mensagem para mostrar ao usuário.
//
// Status HTTP (o "código" da resposta):
//   400 = o pedido veio com problema (dado inválido). É o padrão aqui.
//   404 = o registro pedido não existe.
//
// "status: number = 400" é um PARÂMETRO PADRÃO: se quem chamar não
// informar o status, ele vale 400.
// ------------------------------------------------------------------
export function erro(mensagem: string, status: number = 400) {
  return Response.json({ erro: mensagem }, { status: status });
}

// ------------------------------------------------------------------
// Confere se os campos obrigatórios vieram preenchidos.
//
// Exemplo:
//   verificarObrigatorios({ nome: "" }, ["nome"])
//   → 'O campo "nome" é obrigatório.'
//
// Devolve a MENSAGEM DE ERRO, ou null se estiver tudo certo.
// (Esse padrão "mensagem ou null" se repete em várias validações do projeto.)
//
// "dados: any" = aceita um objeto de qualquer formato, porque cada rota
// manda um formato diferente (local, categoria, item...).
// ------------------------------------------------------------------
export function verificarObrigatorios(dados: any, campos: string[]) {
  for (const campo of campos) {
    const valor = dados[campo]; // dados["nome"] é o mesmo que dados.nome

    // Consideramos vazio: campo que não veio (undefined), null,
    // ou texto só com espaços (o .trim() tira os espaços das pontas).
    if (valor === undefined || valor === null || String(valor).trim() === "") {
      return `O campo "${campo}" é obrigatório.`;
    }
  }
  return null; // todos os campos estão preenchidos
}

// ------------------------------------------------------------------
// Traduz os erros do SQLite para mensagens que o usuário entende.
//
// O banco devolve mensagens em inglês e técnicas, como:
//   "UNIQUE constraint failed: locais.nome"
// Aqui procuramos um pedaço conhecido da mensagem (.includes) e devolvemos
// um texto em português.
//
// Esta função é chamada pelo "error" do index.ts, quando o banco recusa
// uma operação. Ela é a ÚLTIMA barreira: na maioria dos casos as rotas já
// validam antes, mas se algo escapar, o usuário ainda recebe uma boa mensagem.
//
// ⚠️ A ordem dos "if" importa: os mais específicos vêm primeiro.
// ------------------------------------------------------------------
export function traduzirErroDoBanco(mensagemOriginal: string) {
  // UNIQUE: tentou cadastrar um nome que já existe.
  if (mensagemOriginal.includes("UNIQUE constraint failed: locais.nome")) {
    return "Já existe um local com esse nome.";
  }
  if (mensagemOriginal.includes("UNIQUE constraint failed: categorias.nome")) {
    return "Já existe uma categoria com esse nome.";
  }

  // FOREIGN KEY: apontou para um id que não existe, ou tentou apagar
  // um registro que ainda tem itens ligados a ele.
  if (mensagemOriginal.includes("FOREIGN KEY constraint failed")) {
    return "Não é possível concluir: o local ou a categoria não existe, ou ainda tem itens ligados a ele.";
  }

  // CHECK: alguma das regras da tabela itens foi quebrada.
  // Primeiro a regra "data de devolução e recebido_por andam juntos"...
  if (mensagemOriginal.includes("CHECK constraint failed: (data_devolucao IS NULL) = (recebido_por IS NULL)")) {
    return "A data de devolução e o nome de quem recebeu devem ser informados juntos.";
  }
  // ...depois a regra das datas (o único outro CHECK que existe).
  if (mensagemOriginal.includes("CHECK constraint failed")) {
    return "A data de devolução não pode ser anterior à data em que o item foi encontrado.";
  }

  // Qualquer outro erro: mostramos a mensagem original para ajudar a investigar.
  return "Erro inesperado: " + mensagemOriginal;
}
