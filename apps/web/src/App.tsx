/*
 * A TELA PRINCIPAL  (apps/web/src/App.tsx)
 * Mostra o resumo, a busca, o filtro por situação e a tabela de itens.
 * Os formulários (painéis laterais) ficam em FormularioItem e FormularioDevolucao.
 *
 * Conceitos de React usados aqui:
 *   useState  → guarda uma informação; quando ela muda, a tela é redesenhada
 *   useEffect → roda algo quando a tela aparece (aqui: buscar os dados na API)
 */
import { useEffect, useState } from "react";
import type { Categoria, ItemDetalhado, Local } from "@achados/tipos";
import { listarCategorias, listarItens, listarLocais } from "./api";
import { formatarData } from "./datas";
import { FormularioItem } from "./FormularioItem";
import { FormularioDevolucao } from "./FormularioDevolucao";

// Os 3 botões de filtro. "todos" mostra tudo.
type Filtro = "todos" | "guardado" | "devolvido";

// Qual painel está aberto:
//   null                         → nenhum
//   { tipo: "item", item: null } → cadastrar
//   { tipo: "item", item }       → editar
//   { tipo: "devolucao", item }  → registrar devolução
type PainelAberto =
  | { tipo: "item"; item: ItemDetalhado | null }
  | { tipo: "devolucao"; item: ItemDetalhado }
  | null;

// ------------------------------------------------------------------
// BUSCA + FILTRO: devolve só os itens que aparecem na tabela.
//   - busca: a descrição CONTÉM o texto digitado (sem ligar para maiúsculas)
//   - filtro: a situação é a escolhida (ou "todos")
// ------------------------------------------------------------------
function filtrarItens(itens: ItemDetalhado[], busca: string, filtro: Filtro) {
  const texto = busca.trim().toLowerCase();
  return itens.filter((item) => {
    const passaNaBusca = item.descricao.toLowerCase().includes(texto);
    const passaNoFiltro = filtro === "todos" || item.situacao === filtro;
    return passaNaBusca && passaNoFiltro;
  });
}

// Quantos itens têm a situação pedida.
function contar(itens: ItemDetalhado[], situacao: Filtro) {
  if (situacao === "todos") return itens.length;
  return itens.filter((item) => item.situacao === situacao).length;
}

export function App() {
  const [itens, setItens] = useState<ItemDetalhado[]>([]);
  const [locais, setLocais] = useState<Local[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [painel, setPainel] = useState<PainelAberto>(null);
  const [aviso, setAviso] = useState(""); // mensagem verde de sucesso

  // Busca os itens na API e coloca na tela.
  async function carregarItens() {
    setItens(await listarItens());
  }

  // [] no final = "rode só uma vez, quando a página abrir".
  useEffect(() => {
    carregarItens();
    listarLocais().then(setLocais);
    listarCategorias().then(setCategorias);
  }, []);

  // Chamado pelos formulários depois de salvar com sucesso.
  function depoisDeSalvar(mensagem: string) {
    setPainel(null);
    setAviso(mensagem);
    carregarItens();
  }

  const itensVisiveis = filtrarItens(itens, busca, filtro);

  return (
    <div className="min-h-screen">
      {/* ---------------- CABEÇALHO ---------------- */}
      <header className="border-b border-borda bg-cartao">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <div className="flex items-start gap-4">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primaria text-white">
              <span className="icone !text-[22px]">inventory_2</span>
            </div>
            <div>
              <h1 className="font-titulo text-2xl font-semibold">Achados e perdidos</h1>
              <p className="text-sm text-texto-fraco">Recepção do campus · Controle de objetos encontrados e devoluções</p>
            </div>
          </div>
          <button
            onClick={() => setPainel({ tipo: "item", item: null })}
            className="inline-flex items-center gap-2 self-start rounded-xl bg-primaria px-4 py-2 text-sm font-medium text-white hover:bg-primaria-hover sm:self-auto"
          >
            <span className="icone">add</span> Cadastrar item
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-6">
        {/* ---------------- RESUMO ---------------- */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <CartaoResumo titulo="Total registrado" valor={contar(itens, "todos")} icone="list_alt" cor="text-texto" />
          <CartaoResumo titulo="Guardados na recepção" valor={contar(itens, "guardado")} icone="archive" cor="text-guardado" />
          <CartaoResumo titulo="Devolvidos" valor={contar(itens, "devolvido")} icone="task_alt" cor="text-devolvido" />
        </section>

        {/* ---------------- AVISO DE SUCESSO ---------------- */}
        {aviso && (
          <div role="status" className="flex items-center justify-between rounded-2xl border border-borda bg-devolvido-fundo px-4 py-2 text-sm text-devolvido">
            <span>
              <span className="icone">check_circle</span> {aviso}
            </span>
            <button onClick={() => setAviso("")} aria-label="Fechar aviso">
              <span className="icone">close</span>
            </button>
          </div>
        )}

        {/* ---------------- BUSCA E FILTRO ---------------- */}
        <section className="flex flex-col gap-4 rounded-2xl border border-borda bg-cartao p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative max-w-md flex-1">
            <span className="icone pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-icone">search</span>
            <input
              type="search"
              placeholder="Buscar pela descrição do objeto..."
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
              className="w-full rounded-xl border border-borda py-2 pr-4 pl-9 text-sm focus:border-primaria focus:ring-1 focus:ring-primaria focus:outline-none"
            />
          </div>

          <div className="inline-flex gap-1 self-start rounded-xl border border-borda bg-cartao-escuro p-1">
            <BotaoFiltro nome="Todos" valor="todos" filtro={filtro} quantidade={contar(itens, "todos")} aoClicar={setFiltro} />
            <BotaoFiltro nome="Guardado" valor="guardado" filtro={filtro} quantidade={contar(itens, "guardado")} aoClicar={setFiltro} />
            <BotaoFiltro nome="Devolvido" valor="devolvido" filtro={filtro} quantidade={contar(itens, "devolvido")} aoClicar={setFiltro} />
          </div>
        </section>

        {/* ---------------- TABELA ---------------- */}
        <section className="overflow-x-auto rounded-2xl border border-borda bg-cartao">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-borda bg-cartao-escuro text-xs font-medium text-texto-fraco">
              <tr>
                <th className="px-4 py-2">Descrição</th>
                <th className="px-2 py-2">Categoria</th>
                <th className="px-2 py-2">Local</th>
                <th className="px-2 py-2">Encontrado em</th>
                <th className="px-2 py-2">Situação</th>
                <th className="px-2 py-2">Devolvido em</th>
                <th className="px-4 py-2 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borda">
              {itensVisiveis.map((item) => (
                <tr key={item.id} className="hover:bg-cartao-escuro">
                  <td className="px-4 py-4">{item.descricao}</td>
                  <td className="px-2 py-4 text-texto-fraco">{item.categoria_nome}</td>
                  <td className="px-2 py-4">
                    <span className="icone !text-[16px] text-icone">location_on</span> {item.local_nome}
                  </td>
                  <td className="px-2 py-4 font-mono text-[13px]">{formatarData(item.data_encontrado)}</td>
                  <td className="px-2 py-4">
                    <SeloSituacao item={item} />
                  </td>
                  <td className="px-2 py-4 font-mono text-[13px] text-texto-fraco">
                    {formatarData(item.data_devolucao)}
                    {item.recebido_por && <div className="font-texto text-xs">por {item.recebido_por}</div>}
                  </td>
                  <td className="px-4 py-4 text-right whitespace-nowrap">
                    {/* Só itens guardados podem ser devolvidos */}
                    {item.situacao === "guardado" && (
                      <button
                        onClick={() => setPainel({ tipo: "devolucao", item: item })}
                        className="mr-1 inline-flex items-center gap-1 rounded-lg bg-primaria px-2 py-1 text-xs font-medium text-white hover:bg-primaria-hover"
                      >
                        <span className="icone !text-[15px]">assignment_return</span> Registrar devolução
                      </button>
                    )}
                    <button
                      onClick={() => setPainel({ tipo: "item", item: item })}
                      className="inline-flex items-center gap-1 rounded-lg border border-borda px-2 py-1 text-xs font-medium hover:bg-cartao-escuro"
                    >
                      <span className="icone !text-[15px]">edit</span> Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {itensVisiveis.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <span className="icone !text-[32px] text-icone">search_off</span>
              <p className="font-titulo font-semibold">Nenhum objeto encontrado</p>
              <p className="text-sm text-texto-fraco">Não há itens que correspondam à busca ou ao filtro selecionado.</p>
              <button
                onClick={() => {
                  setBusca("");
                  setFiltro("todos");
                }}
                className="rounded-xl border border-borda px-4 py-1 text-xs font-medium hover:bg-cartao-escuro"
              >
                Limpar filtros
              </button>
            </div>
          )}
        </section>
      </main>

      {/* ---------------- PAINÉIS (só existem enquanto abertos) ---------------- */}
      {painel?.tipo === "item" && (
        <FormularioItem
          item={painel.item}
          locais={locais}
          categorias={categorias}
          aoFechar={() => setPainel(null)}
          aoSalvar={depoisDeSalvar}
        />
      )}
      {painel?.tipo === "devolucao" && (
        <FormularioDevolucao item={painel.item} aoFechar={() => setPainel(null)} aoSalvar={depoisDeSalvar} />
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// Pequenos pedaços da tela (componentes)
// ------------------------------------------------------------------

// Um dos 3 cartões do resumo.
function CartaoResumo(props: { titulo: string; valor: number; icone: string; cor: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-borda bg-cartao px-6 py-4">
      <div>
        <p className="text-xs font-medium text-texto-fraco">{props.titulo}</p>
        <p className={"font-titulo text-2xl font-semibold " + props.cor}>{props.valor}</p>
      </div>
      <span className={"icone !text-[24px] " + props.cor}>{props.icone}</span>
    </div>
  );
}

// Um botão do filtro por situação. Fica vinho quando está selecionado.
function BotaoFiltro(props: { nome: string; valor: Filtro; filtro: Filtro; quantidade: number; aoClicar: (valor: Filtro) => void }) {
  const selecionado = props.valor === props.filtro;
  return (
    <button
      onClick={() => props.aoClicar(props.valor)}
      aria-pressed={selecionado}
      className={
        "inline-flex items-center gap-1 rounded-lg px-4 py-1 text-xs font-medium " +
        (selecionado ? "bg-primaria text-white" : "text-texto-fraco hover:bg-borda/40")
      }
    >
      {props.nome} <span className="font-mono text-[11px]">{props.quantidade}</span>
    </button>
  );
}

// O selo amarelo (guardado) ou verde (devolvido).
function SeloSituacao({ item }: { item: ItemDetalhado }) {
  if (item.situacao === "devolvido") {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg border border-borda bg-devolvido-fundo px-2 py-1 text-xs font-medium text-devolvido">
        <span className="icone !text-[14px]">check_circle</span> Devolvido
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border border-borda bg-guardado-fundo px-2 py-1 text-xs font-medium text-guardado">
      <span className="icone !text-[14px]">inventory_2</span> Guardado
    </span>
  );
}
