/*
 * ==================================================================
 * CRIAÇÃO DAS TABELAS  (apps/api/src/banco/criar-tabelas.ts)
 * ==================================================================
 *
 * Aqui fica o SQL que monta a ESTRUTURA do banco: quais tabelas existem,
 * quais colunas cada uma tem e quais REGRAS (restrições) o banco garante.
 *
 * "CREATE TABLE IF NOT EXISTS" = "crie a tabela, A MENOS QUE ela já exista".
 * Por isso podemos chamar esta função toda vez que a API liga, sem apagar
 * nada do que já foi cadastrado.
 *
 * DESENHO DO BANCO:
 *
 *     locais (1) ───< (N) itens (N) >─── (1) categorias
 *
 *   - Um local tem vários itens; cada item foi achado em UM local.
 *   - Uma categoria tem vários itens; cada item tem UMA categoria.
 *
 * Glossário rápido:
 *   PRIMARY KEY    → a coluna que identifica cada linha (o "RG" do registro).
 *   AUTOINCREMENT  → o banco gera o número sozinho: 1, 2, 3...
 *   NOT NULL       → o campo é obrigatório (não pode ficar vazio).
 *   UNIQUE         → não pode haver dois registros com o mesmo valor.
 *   REFERENCES     → chave estrangeira: o valor precisa existir na outra tabela.
 *   CHECK (...)    → uma condição que TODA linha precisa cumprir.
 */
import type { Database } from "bun:sqlite";

export function criarTabelas(banco: Database) {
  // ----------------------------------------------------------------
  // LOCAIS: onde os objetos são encontrados
  // ----------------------------------------------------------------
  // O UNIQUE no nome impede cadastrar "Biblioteca" duas vezes.
  banco.run(`
    CREATE TABLE IF NOT EXISTS locais (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE
    )
  `);

  // ----------------------------------------------------------------
  // CATEGORIAS: o tipo de cada objeto
  // ----------------------------------------------------------------
  // Mesma ideia dos locais. Ser uma tabela (e não um texto solto no item)
  // faz o PRÓPRIO BANCO recusar uma categoria que não existe.
  banco.run(`
    CREATE TABLE IF NOT EXISTS categorias (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE
    )
  `);

  // ----------------------------------------------------------------
  // ITENS: os objetos encontrados
  // ----------------------------------------------------------------
  // Pontos importantes:
  //
  // 1. categoria_id e local_id usam REFERENCES (chaves estrangeiras).
  //    O banco não deixa gravar um id que não existe na outra tabela,
  //    nem apagar um local/categoria que ainda tem itens ligados.
  //
  // 2. NÃO existe coluna "situacao". Ela é calculada pela data_devolucao:
  //      data_devolucao vazia (NULL)  → guardado
  //      data_devolucao preenchida    → devolvido
  //    Se guardássemos as duas coisas, o banco poderia ficar contraditório
  //    (um item "devolvido" sem data, por exemplo). Veja regras/itens.ts.
  //
  // 3. As datas são TEXT no formato "AAAA-MM-DD" (o SQLite não tem um tipo
  //    só para datas). Nesse formato, comparar como texto dá o mesmo
  //    resultado que comparar datas: "2026-11-02" < "2026-11-10".
  //
  // 4. Primeiro CHECK: a devolução não pode ser ANTES do achado.
  //    Mesmo que alguém esqueça de validar na API, o banco recusa.
  //
  // 5. Segundo CHECK: data_devolucao e recebido_por andam juntos.
  //    "(data_devolucao IS NULL) = (recebido_por IS NULL)" quer dizer:
  //    os dois são nulos (guardado) OU os dois estão preenchidos (devolvido).
  banco.run(`
    CREATE TABLE IF NOT EXISTS itens (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      descricao       TEXT NOT NULL,
      categoria_id    INTEGER NOT NULL REFERENCES categorias(id),
      local_id        INTEGER NOT NULL REFERENCES locais(id),
      data_encontrado TEXT NOT NULL,
      data_devolucao  TEXT,
      recebido_por    TEXT,
      CHECK (data_devolucao IS NULL OR data_devolucao >= data_encontrado),
      CHECK ((data_devolucao IS NULL) = (recebido_por IS NULL))
    )
  `);
}
