/*
 * ==================================================================
 * CONEXÃO COM O BANCO DE DADOS  (apps/api/src/banco/conexao.ts)
 * ==================================================================
 *
 *
 * POR QUE OS DADOS CONTINUAM DEPOIS DE REINICIAR A API?
 *   Porque ficam gravados no arquivo .sqlite, e não na memória do programa.
 *   Quando a API liga de novo, ela abre o mesmo arquivo e encontra tudo lá.
 *   (Isso é cobrado na apresentação: "recuperar os dados após reiniciar".)
 *
 * QUEM USA ESTE ARQUIVO?
 *   Todas as rotas fazem:  import { banco } from "../banco/conexao";
 *   Assim existe UMA conexão só, compartilhada pela API inteira.
 */
import { Database } from "bun:sqlite";
import { criarTabelas } from "./criar-tabelas";

// Caminho do arquivo do banco.
//   - Bun.env.ACHADOS_BANCO: se essa variável de ambiente existir, usamos o
//     caminho dela (útil num servidor). O "||" quer dizer "se não tiver, use...".
//   - import.meta.dir: a pasta onde ESTE arquivo está (src/banco).
//     Subimos duas pastas ("/../../") para salvar na raiz da API (apps/api).
const caminhoDoArquivo = Bun.env.ACHADOS_BANCO || import.meta.dir + "/../../achados.sqlite";

// Abre o arquivo do banco. { create: true } = cria o arquivo se ainda não existir.
// "export" deixa outros arquivos importarem esta variável.
export const banco = new Database(caminhoDoArquivo, { create: true });

// Liga a checagem de CHAVES ESTRANGEIRAS (os REFERENCES das tabelas).
// É ela que impede, por exemplo, gravar um item com local_id = 99
// se não existir local com id 99.
// ⚠️ No SQLite essa checagem vem DESLIGADA por padrão. Sem esta linha,
// os REFERENCES de criar-tabelas.ts seriam ignorados.
banco.run("PRAGMA foreign_keys = ON");

// Garante que as tabelas existem antes de qualquer rota usar o banco.
criarTabelas(banco);
