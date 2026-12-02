/*
 * ==================================================================
 * POPULAR O BANCO COM DADOS DE EXEMPLO  (apps/api/src/banco/popular.ts)
 * ==================================================================
 *
 * Como rodar (da raiz do projeto):   bun run banco:popular
 *
 * O QUE FAZ:
 *   1. APAGA as tabelas (e tudo o que estava nelas).
 *   2. Cria as tabelas de novo, vazias.
 *   3. Cadastra locais, categorias e itens de exemplo.
 *
 * Serve para o sistema não começar vazio e para a apresentação ter dados.
 * Em inglês esse tipo de script se chama "seed" (semente).
 *
 * ⚠️ NÃO rode isto no meio da apresentação: apaga tudo o que foi cadastrado.
 *    Para mostrar que os dados continuam após reiniciar, basta parar e ligar
 *    a API de novo (bun run dev).
 */
import { banco } from "./conexao";
import { criarTabelas } from "./criar-tabelas";

// ------------------------------------------------------------------
// 1 e 2. Apagar e recriar as tabelas
// ------------------------------------------------------------------
console.log("🧹 Apagando e recriando as tabelas...");

// DROP TABLE apaga a tabela inteira (estrutura + dados).
// Usamos DROP (e não só DELETE) para a estrutura ficar sempre igual à de
// criar-tabelas.ts, mesmo depois de adicionarmos uma coluna nova.
//
// A ORDEM importa: "itens" depende de "locais" e "categorias" (chaves
// estrangeiras), então ela precisa ser apagada PRIMEIRO.
banco.run("DROP TABLE IF EXISTS itens");
banco.run("DROP TABLE IF EXISTS locais");
banco.run("DROP TABLE IF EXISTS categorias");
criarTabelas(banco);

// ------------------------------------------------------------------
// 3a. Locais
// ------------------------------------------------------------------
console.log("📍 Cadastrando locais...");
const locais = ["Biblioteca", "Bloco A", "Bloco B", "Cantina", "Laboratório de Informática", "Quadra"];

for (const nome of locais) {
  // O "?" é um ESPAÇO RESERVADO: o valor de verdade vai no .run(...).
  // Nunca montamos o SQL juntando textos ("... VALUES ('" + nome + "')"),
  // porque isso abre brecha para SQL Injection (alguém digitar SQL no
  // formulário). Com "?", o banco trata o valor sempre como dado.
  banco.query("INSERT INTO locais (nome) VALUES (?)").run(nome);
}

// ------------------------------------------------------------------
// 3b. Categorias
// ------------------------------------------------------------------
console.log("🏷️ Cadastrando categorias...");
// Em ordem alfabética, então os ids ficam: Chaves = 1, ..., Roupas e acessórios = 6.
const categorias = ["Chaves", "Documentos", "Eletrônicos", "Material escolar", "Outros", "Roupas e acessórios"];

for (const nome of categorias) {
  banco.query("INSERT INTO categorias (nome) VALUES (?)").run(nome);
}

// ------------------------------------------------------------------
// Funções de apoio: descobrir o id a partir do nome
// ------------------------------------------------------------------
// Assim os itens abaixo podem ser escritos com nomes ("Biblioteca") em vez
// de números (1), o que é mais fácil de ler e não depende da ordem dos ids.
// O ".get()" devolve UMA linha; o "as { id: number }" avisa ao TypeScript
// o formato dessa linha.
function idDoLocal(nome: string) {
  const local = banco.query("SELECT id FROM locais WHERE nome = ?").get(nome) as { id: number };
  return local.id;
}

function idDaCategoria(nome: string) {
  const categoria = banco.query("SELECT id FROM categorias WHERE nome = ?").get(nome) as { id: number };
  return categoria.id;
}

// ------------------------------------------------------------------
// 3c. Itens
// ------------------------------------------------------------------
console.log("🎒 Cadastrando itens...");

// Cada linha é um item, na ordem:
// [descrição, categoria, local, data encontrado, data devolução, recebido por]
//
// - Itens GUARDADOS têm data de devolução e recebido_por = null.
// - Itens DEVOLVIDOS têm os dois preenchidos (o banco exige isso).
// - O guarda-chuva na Biblioteca é o do teste do enunciado.
const itens: [string, string, string, string, string | null, string | null][] = [
  ["Guarda-chuva preto com cabo de madeira", "Roupas e acessórios", "Biblioteca", "2026-11-03", null, null],
  ["Carregador de celular USB-C", "Eletrônicos", "Laboratório de Informática", "2026-11-05", "2026-11-06", "Mariana Lopes"],
  ["Carteira marrom com documentos", "Documentos", "Cantina", "2026-11-10", null, null],
  ["Chaveiro com 3 chaves", "Chaves", "Bloco A", "2026-11-12", "2026-11-12", "Pedro Henrique Silva"],
  ["Caderno de Cálculo I", "Material escolar", "Bloco B", "2026-11-18", null, null],
  ["Garrafa térmica azul", "Outros", "Quadra", "2026-11-20", null, null],
];

// "for (const [a, b, c] of lista)" = "desestruturação": separa cada linha
// da lista em variáveis com nome, em vez de usar item[0], item[1]...
for (const [descricao, categoria, local, encontrado, devolucao, recebidoPor] of itens) {
  banco
    .query(
      "INSERT INTO itens (descricao, categoria_id, local_id, data_encontrado, data_devolucao, recebido_por) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(descricao, idDaCategoria(categoria), idDoLocal(local), encontrado, devolucao, recebidoPor);
}

console.log(`✅ Pronto! ${locais.length} locais, ${categorias.length} categorias e ${itens.length} itens cadastrados.`);
