/*
 * ==================================================================
 * REGRAS DOS ITENS  (apps/api/src/regras/itens.ts)
 * ==================================================================
 *
 * O QUE É UMA "REGRA DE NEGÓCIO"?
 *   É uma regra que vem do mundo real (da recepção do campus), e não da
 *   programação. Ex.: "não dá para devolver um objeto antes de ele ser achado".
 *
 * POR QUE FICAM ISOLADAS NESTE ARQUIVO?
 *   - Fica fácil de ACHAR: todas as regras estão num lugar só.
 *   - Fica fácil de TESTAR: são funções puras (recebem valores e devolvem
 *     um resultado, sem mexer no banco). Veja itens.test.ts.
 *   - Se a regra mudar, mexemos só aqui.
 *
 * AS REGRAS:
 *   1. Um item começa como GUARDADO (nasce sem data de devolução).
 *   2. A data de devolução precisa ser IGUAL OU POSTERIOR à data do achado.
 *   3. A situação é DEVOLVIDO quando há uma data de devolução válida.
 *   4. (Extra do grupo) Na devolução, informamos o nome de quem recebeu.
 *      Data de devolução e recebido_por andam sempre juntos.
 *
 * PADRÃO DAS VALIDAÇÕES:
 *   As funções "validar..." devolvem a MENSAGEM DE ERRO (texto) quando
 *   algo está errado, ou null quando está tudo certo. A rota só precisa
 *   fazer:  if (problema) return erro(problema);
 */
import type { Situacao } from "@achados/tipos";

// ------------------------------------------------------------------
// Confere se o texto é uma data REAL no formato "AAAA-MM-DD".
//
//   dataValida("2026-11-03") → true
//   dataValida("03/11/2026") → false (formato errado)
//   dataValida("2026-02-31") → false (31 de fevereiro não existe)
// ------------------------------------------------------------------
export function dataValida(data: string): boolean {
  // 1. Confere o FORMATO com uma expressão regular (regex):
  //    ^      = começo do texto
  //    \d{4}  = 4 dígitos (o ano)
  //    -      = o tracinho
  //    \d{2}  = 2 dígitos (mês, depois dia)
  //    $      = fim do texto
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false;
  }

  // 2. Confere se a data EXISTE no calendário.
  //    O JavaScript "conserta" datas impossíveis sem avisar:
  //    new Date("2026-02-31") vira 3 de março. Então convertemos e
  //    vemos se a data continua a mesma. Se mudou, ela não existia.
  //    ("T00:00:00Z" fixa meia-noite no fuso UTC, para o fuso do computador
  //    não mudar o dia.)
  const convertida = new Date(data + "T00:00:00Z");
  return !isNaN(convertida.getTime()) && convertida.toISOString().startsWith(data);
}

// ------------------------------------------------------------------
// REGRAS 1 e 3: calcula a situação a partir da data de devolução.
//
//   calcularSituacao(null)          → "guardado"
//   calcularSituacao("2026-11-10")  → "devolvido"
//
// Como todo item é criado SEM data de devolução, ele já nasce "guardado".
// ------------------------------------------------------------------
export function calcularSituacao(dataDevolucao: string | null | undefined): Situacao {
  // Um texto preenchido conta como "verdadeiro" no if; null/undefined/"" contam como "falso".
  if (dataDevolucao) {
    return "devolvido";
  }
  return "guardado";
}

// ------------------------------------------------------------------
// REGRA 2: valida as datas de um item.
//
//   validarDatas("2026-11-03", null)          → null (ok, item guardado)
//   validarDatas("2026-11-03", "2026-11-03")  → null (ok, mesmo dia pode)
//   validarDatas("2026-11-03", "2026-11-02")  → "A data de devolução não pode ser anterior..."
//
// Usada ao cadastrar e ao editar um item, e dentro de validarDevolucao.
// ------------------------------------------------------------------
export function validarDatas(dataEncontrado: string, dataDevolucao: string | null | undefined): string | null {
  // A data do achado é sempre obrigatória e precisa ser válida.
  if (!dataValida(dataEncontrado)) {
    return "A data em que o item foi encontrado é inválida. Use o formato AAAA-MM-DD.";
  }

  // Sem devolução: item guardado, nada mais a conferir.
  if (!dataDevolucao) {
    return null;
  }

  if (!dataValida(dataDevolucao)) {
    return "A data de devolução é inválida. Use o formato AAAA-MM-DD.";
  }

  // No formato AAAA-MM-DD, comparar como TEXTO dá o mesmo resultado que
  // comparar como data, porque o ano vem primeiro, depois o mês, depois o dia.
  // Usamos "<" (e não "<="): devolver no mesmo dia do achado é permitido.
  if (dataDevolucao < dataEncontrado) {
    return "A data de devolução não pode ser anterior à data em que o item foi encontrado.";
  }

  return null;
}

// ------------------------------------------------------------------
// REGRAS 2 e 4: valida o REGISTRO DE UMA DEVOLUÇÃO.
// Usada pela rota PATCH /api/itens/:id/devolucao.
//
// Exige: data preenchida + nome de quem recebeu + data >= data do achado.
// ------------------------------------------------------------------
export function validarDevolucao(
  dataEncontrado: string,
  dataDevolucao: string | null | undefined,
  recebidoPor: string | null | undefined
): string | null {
  if (!dataDevolucao) {
    return "Informe a data de devolução.";
  }

  // Nome vazio ou só com espaços não vale.
  if (!recebidoPor || recebidoPor.trim() === "") {
    return "Informe o nome de quem recebeu o objeto.";
  }

  // Reaproveita a regra das datas em vez de repetir o código.
  return validarDatas(dataEncontrado, dataDevolucao);
}
