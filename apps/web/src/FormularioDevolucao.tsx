/*
 * FORMULÁRIO DE DEVOLUÇÃO  (apps/web/src/FormularioDevolucao.tsx)
 * É a "ação para registrar a devolução" pedida no enunciado.
 *
 * A REGRA "a devolução precisa ser igual ou posterior ao achado" é conferida
 * pela API (apps/api/src/regras/itens.ts). Se a data for anterior, a API
 * responde com erro e este formulário mostra a mensagem.
 */
import { useState } from "react";
import type { ItemDetalhado } from "@achados/tipos";
import { registrarDevolucao } from "./api";
import { formatarData, hoje } from "./datas";
import { Campo, Painel, estiloCampo } from "./Painel";

type Props = {
  item: ItemDetalhado;
  aoFechar: () => void;
  aoSalvar: (mensagem: string) => void;
};

export function FormularioDevolucao({ item, aoFechar, aoSalvar }: Props) {
  const [dataDevolucao, setDataDevolucao] = useState(hoje());
  const [recebidoPor, setRecebidoPor] = useState("");
  const [erro, setErro] = useState("");

  async function salvar() {
    try {
      await registrarDevolucao(item.id, { data_devolucao: dataDevolucao, recebido_por: recebidoPor });
      aoSalvar(`Devolução de "${item.descricao}" registrada em ${formatarData(dataDevolucao)}.`);
    } catch (problema) {
      // Ex.: "A data de devolução não pode ser anterior à data em que o item foi encontrado."
      setErro((problema as Error).message);
    }
  }

  return (
    <Painel
      titulo="Registrar devolução"
      subtitulo="Informe quando e para quem o objeto foi entregue."
      textoBotao="Confirmar devolução"
      erro={erro}
      aoEnviar={salvar}
      aoFechar={aoFechar}
    >
      {/* Resumo do item escolhido */}
      <div className="flex flex-col gap-1 rounded-2xl border border-borda bg-cartao-escuro p-4">
        <span className="text-[11px] font-semibold text-texto-fraco">Objeto selecionado</span>
        <p className="font-titulo font-semibold">{item.descricao}</p>
        <p className="flex gap-4 text-xs text-texto-fraco">
          <span>
            <span className="icone !text-[15px]">location_on</span> {item.local_nome}
          </span>
          <span className="font-mono">
            <span className="icone !text-[15px]">calendar_today</span> Encontrado em {formatarData(item.data_encontrado)}
          </span>
        </p>
      </div>

      <Campo rotulo="Data de devolução">
        <input
          type="date"
          className={estiloCampo + " font-mono"}
          value={dataDevolucao}
          onChange={(evento) => setDataDevolucao(evento.target.value)}
        />
        <span className="text-xs text-texto-fraco">Deve ser igual ou posterior à data em que o item foi encontrado.</span>
      </Campo>

      <Campo rotulo="Recebido por">
        <input
          className={estiloCampo}
          placeholder="Nome de quem retirou o objeto"
          value={recebidoPor}
          onChange={(evento) => setRecebidoPor(evento.target.value)}
        />
      </Campo>
    </Painel>
  );
}
