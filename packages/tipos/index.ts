/*
 * ==================================================================
 * TIPOS COMPARTILHADOS  (packages/tipos/index.ts)
 * ==================================================================
 *
 * O QUE É ESTE ARQUIVO?
 *   Aqui descrevemos o "formato" de cada informação do sistema:
 *   quais campos um Local, uma Categoria e um Item têm, e de que tipo
 *   cada campo é (número, texto, nulo...).
 *
 * O QUE É UM "type" EM TYPESCRIPT?
 *   Pense num formulário em branco. Ele não guarda dados; só diz quais
 *   campos existem. Se o código tentar usar um campo que não existe
 *   (ex.: item.cor), o TypeScript avisa o erro ANTES de rodar o programa.
 *   Os types somem quando o código roda: servem só para checar o código.
 *
 * POR QUE FICA NUM PACOTE SEPARADO (packages/tipos)?
 *   Porque a API (apps/api) e o site (apps/web) usam os MESMOS formatos.
 *   Se mudarmos um campo aqui, os dois lados enxergam a mudança juntos.
 *   Essa é uma das vantagens de um "monorepo" (vários apps num repositório).
 *
 * COMO OUTROS ARQUIVOS USAM?
 *   import type { Item } from "@achados/tipos";
 *   O nome "@achados/tipos" vem do package.json desta pasta.
 */

// ------------------------------------------------------------------
// LOCAL: onde o objeto foi encontrado (Biblioteca, Bloco A...)
// Espelha a tabela "locais" do banco (veja banco/criar-tabelas.ts).
// ------------------------------------------------------------------
export type Local = {
  id: number; // número gerado pelo banco para identificar o local
  nome: string; // nome do local, ex.: "Biblioteca"
};

// Formato dos dados que o site ENVIA para cadastrar ou editar um local.
// Omit<Local, "id"> = "o tipo Local, MENOS o campo id".
// O id não vai no pedido porque quem cria o id é o banco.
export type NovoLocal = Omit<Local, "id">;

// ------------------------------------------------------------------
// CATEGORIA: o tipo do objeto (Eletrônicos, Documentos...)
// Espelha a tabela "categorias" do banco.
// ------------------------------------------------------------------
export type Categoria = {
  id: number;
  nome: string; // ex.: "Eletrônicos"
};

// Dados enviados para cadastrar ou editar uma categoria (sem o id).
export type NovaCategoria = Omit<Categoria, "id">;

// ------------------------------------------------------------------
// ITEM: o objeto encontrado no campus
// ------------------------------------------------------------------

// A situação só pode ser um destes dois textos, e nenhum outro.
// Isso se chama "union type": o "|" significa "ou".
// ⚠️ A situação NÃO é uma coluna do banco: a API calcula a partir da
// data de devolução (veja regras/itens.ts).
export type Situacao = "guardado" | "devolvido";

// O item exatamente como está guardado na tabela "itens".
export type Item = {
  id: number;
  descricao: string; // ex.: "Guarda-chuva preto"
  categoria_id: number; // aponta para categorias.id (chave estrangeira)
  local_id: number; // aponta para locais.id (chave estrangeira)
  data_encontrado: string; // data no formato "AAAA-MM-DD"
  data_devolucao: string | null; // null = ainda não foi devolvido
  recebido_por: string | null; // nome de quem retirou (preenchido junto com a devolução)
};

// O item como a API DEVOLVE para o site.
// O "&" junta dois tipos: tudo de Item + estes campos a mais.
//   - categoria_nome e local_nome vêm de um JOIN com as outras tabelas,
//     para o site mostrar "Biblioteca" em vez de só o número 1.
//   - situacao é calculada pela API.
export type ItemDetalhado = Item & {
  categoria_nome: string;
  local_nome: string;
  situacao: Situacao;
};

// Dados enviados para CADASTRAR ou EDITAR um item.
// Tiramos o id (o banco cria) e também os campos da devolução,
// porque todo item nasce guardado. A devolução tem uma rota própria.
export type NovoItem = Omit<Item, "id" | "data_devolucao" | "recebido_por">;

// Dados enviados para REGISTRAR A DEVOLUÇÃO de um item
// (rota PATCH /api/itens/:id/devolucao).
export type NovaDevolucao = {
  data_devolucao: string; // "AAAA-MM-DD"
  recebido_por: string; // nome de quem retirou o objeto
};
