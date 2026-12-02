/*
 * SERVIÇO DA API  (apps/web/src/api.ts)
 * Este é o ÚNICO arquivo do site que conversa com a API.
 * As telas nunca chamam "fetch" direto: chamam as funções daqui.
 */
import type { Categoria, ItemDetalhado, Local, NovaDevolucao, NovoItem } from "@achados/tipos";

// Função base: faz o pedido e devolve a resposta já convertida de JSON.
// Se a API responder com erro ({ "erro": "mensagem" }), lança um Error com
// essa mensagem. Quem chamou pega com try/catch e mostra na tela.
async function requisicao(caminho: string, metodo: string = "GET", dados?: object) {
  const resposta = await fetch("/api" + caminho, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: dados ? JSON.stringify(dados) : undefined,
  });

  const corpo = await resposta.json();

  // resposta.ok é falso quando o status é de erro (400, 404...).
  if (!resposta.ok) {
    throw new Error(corpo.erro ?? "Não foi possível falar com a API.");
  }
  return corpo;
}

// ------------------------------------------------------------------
// Locais e categorias (para os "select" do formulário)
// ------------------------------------------------------------------
export function listarLocais(): Promise<Local[]> {
  return requisicao("/locais");
}

export function listarCategorias(): Promise<Categoria[]> {
  return requisicao("/categorias");
}

// ------------------------------------------------------------------
// Itens
// ------------------------------------------------------------------
export function listarItens(): Promise<ItemDetalhado[]> {
  return requisicao("/itens");
}

// Se recebe um id, EDITA (PUT). Se não recebe, CADASTRA (POST).
export function salvarItem(dados: NovoItem, id?: number): Promise<ItemDetalhado> {
  if (id) {
    return requisicao("/itens/" + id, "PUT", dados);
  }
  return requisicao("/itens", "POST", dados);
}

// Registra a devolução (data + quem recebeu). A API confere a regra das datas.
export function registrarDevolucao(id: number, dados: NovaDevolucao): Promise<ItemDetalhado> {
  return requisicao("/itens/" + id + "/devolucao", "PATCH", dados);
}
