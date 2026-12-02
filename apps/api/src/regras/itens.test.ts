/*
 * ==================================================================
 * TESTES DAS REGRAS  (apps/api/src/regras/itens.test.ts)
 * ==================================================================
 *
 * Como rodar (da raiz do projeto):   bun run test
 *
 * O QUE É UM TESTE AUTOMATIZADO?
 *   É um código que USA outro código e confere se o resultado é o esperado.
 *   Em vez de testar na mão toda vez (abrir o Postman, mandar o pedido,
 *   olhar a resposta), rodamos um comando e o Bun confere tudo sozinho.
 *
 * COMO LER:
 *   describe("grupo", () => { ... })   → agrupa testes do mesmo assunto
 *   test("o que deve acontecer", ...)  → um teste
 *   expect(valor).toBe(esperado)       → "espero que valor seja igual a esperado"
 *   expect(valor).toBeNull()           → "espero que seja null" (ou seja, sem erro)
 *   expect(texto).toContain("parte")   → "espero que o texto contenha esta parte"
 *
 * O Bun acha este arquivo sozinho porque o nome termina em ".test.ts".
 */
import { describe, expect, test } from "bun:test";
import { calcularSituacao, validarDatas, validarDevolucao } from "./itens";

// ------------------------------------------------------------------
// Regras 1 e 3: a situação vem da data de devolução
// ------------------------------------------------------------------
describe("situação do item", () => {
  test("começa como guardado (sem data de devolução)", () => {
    expect(calcularSituacao(null)).toBe("guardado");
  });

  test("é devolvido quando há data de devolução", () => {
    expect(calcularSituacao("2026-11-10")).toBe("devolvido");
  });
});

// ------------------------------------------------------------------
// Regra 2: a devolução não pode ser antes do achado
// ------------------------------------------------------------------
describe("datas do item", () => {
  test("aceita item sem data de devolução", () => {
    expect(validarDatas("2026-11-03", null)).toBeNull();
  });

  // Este é o caso do teste do enunciado: "tente registrar uma devolução
  // anterior à data do achado".
  test("recusa devolução anterior ao achado", () => {
    expect(validarDatas("2026-11-03", "2026-11-02")).toContain("não pode ser anterior");
  });

  // Caso de limite: o enunciado diz "igual ou posterior", então o mesmo dia vale.
  test("aceita devolução no mesmo dia do achado", () => {
    expect(validarDatas("2026-11-03", "2026-11-03")).toBeNull();
  });

  test("recusa data que não existe", () => {
    expect(validarDatas("2026-02-31", null)).toContain("inválida");
  });
});

// ------------------------------------------------------------------
// Regra 4 (extra do grupo): quem recebeu é obrigatório na devolução
// ------------------------------------------------------------------
describe("registro de devolução", () => {
  test("exige o nome de quem recebeu", () => {
    // Só espaços não conta como nome.
    expect(validarDevolucao("2026-11-03", "2026-11-05", "  ")).toContain("quem recebeu");
  });

  test("aceita data válida com o nome de quem recebeu", () => {
    expect(validarDevolucao("2026-11-03", "2026-11-05", "Maria Souza")).toBeNull();
  });

  test("continua recusando devolução anterior ao achado", () => {
    expect(validarDevolucao("2026-11-03", "2026-11-01", "Maria Souza")).toContain("não pode ser anterior");
  });
});
