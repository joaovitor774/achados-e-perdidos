/*
 * FUNÇÕES DE DATA  (apps/web/src/datas.ts)
 * A API trabalha com datas no formato "AAAA-MM-DD" (ex.: "2026-11-03").
 */

// Data de hoje no formato "AAAA-MM-DD" (usada para preencher os formulários).
export function hoje(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0"); // getMonth() começa em 0
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// "2026-11-03" → "03/11/2026". Sem data → "—".
export function formatarData(data: string | null): string {
  if (!data) return "—";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}
