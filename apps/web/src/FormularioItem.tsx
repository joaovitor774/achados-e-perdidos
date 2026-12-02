/*
 * FORMULÁRIO DE ITEM  (apps/web/src/FormularioItem.tsx)
 * Serve para CADASTRAR (item = null) e para EDITAR (item = o item escolhido).
 *
 * A devolução NÃO é editada aqui: ela tem o formulário próprio
 * (FormularioDevolucao.tsx), igual à API, que tem uma rota só para isso.
 */
import { useState } from "react";
import type { Categoria, ItemDetalhado, Local } from "@achados/tipos";
import { salvarItem } from "./api";
import { hoje } from "./datas";
import { Campo, Painel, estiloCampo } from "./Painel";

type Props = {
  item: ItemDetalhado | null; // null = cadastrar um item novo
  locais: Local[];
  categorias: Categoria[];
  aoFechar: () => void;
  aoSalvar: (mensagem: string) => void;
};

export function FormularioItem({ item, locais, categorias, aoFechar, aoSalvar }: Props) {
  // Cada campo do formulário tem um useState.
  // Ao editar, começa com o valor do item; ao cadastrar, com um valor padrão.
  const [descricao, setDescricao] = useState(item ? item.descricao : "");
  const [categoriaId, setCategoriaId] = useState(item ? item.categoria_id : categorias[0]?.id);
  const [localId, setLocalId] = useState(item ? item.local_id : locais[0]?.id);
  const [dataEncontrado, setDataEncontrado] = useState(item ? item.data_encontrado : hoje());
  const [erro, setErro] = useState("");

  async function salvar() {
    try {
      // item?.id: se estiver editando, manda o id (PUT); se não, undefined (POST).
      const salvo = await salvarItem(
        { descricao: descricao, categoria_id: categoriaId, local_id: localId, data_encontrado: dataEncontrado },
        item?.id
      );
      aoSalvar(item ? `Alterações em "${salvo.descricao}" salvas.` : `"${salvo.descricao}" cadastrado como guardado.`);
    } catch (problema) {
      // A mensagem vem da API (ex.: 'O campo "descricao" é obrigatório.')
      setErro((problema as Error).message);
    }
  }

  return (
    <Painel
      titulo={item ? "Editar item" : "Cadastrar item"}
      subtitulo={item ? "Atualize as informações do objeto." : "O item começa automaticamente como guardado."}
      textoBotao={item ? "Salvar alterações" : "Cadastrar item"}
      erro={erro}
      aoEnviar={salvar}
      aoFechar={aoFechar}
    >
      <Campo rotulo="Descrição">
        <input
          className={estiloCampo}
          placeholder="Ex.: Guarda-chuva preto dobrável"
          value={descricao}
          onChange={(evento) => setDescricao(evento.target.value)}
        />
      </Campo>

      <div className="grid grid-cols-2 gap-4">
        <Campo rotulo="Categoria">
          <select className={estiloCampo} value={categoriaId} onChange={(evento) => setCategoriaId(Number(evento.target.value))}>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nome}
              </option>
            ))}
          </select>
        </Campo>

        <Campo rotulo="Local">
          <select className={estiloCampo} value={localId} onChange={(evento) => setLocalId(Number(evento.target.value))}>
            {locais.map((local) => (
              <option key={local.id} value={local.id}>
                {local.nome}
              </option>
            ))}
          </select>
        </Campo>
      </div>

      <Campo rotulo="Data em que foi encontrado">
        <input
          type="date"
          className={estiloCampo + " font-mono"}
          value={dataEncontrado}
          onChange={(evento) => setDataEncontrado(evento.target.value)}
        />
      </Campo>
    </Painel>
  );
}
