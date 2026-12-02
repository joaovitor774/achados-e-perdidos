/*
 * PAINEL LATERAL  (apps/web/src/Painel.tsx)
 * A "gaveta" que abre do lado direito com um formulário dentro.
 * Usada por FormularioItem e FormularioDevolucao.
 *
 * Usa a tag <dialog> do próprio HTML: showModal() abre o painel
 * com o fundo escurecido, e a tecla Esc fecha sozinha.
 */
import { useEffect, useRef, type FormEvent, type ReactNode } from "react";

type Props = {
  titulo: string;
  subtitulo: string;
  textoBotao: string; // texto do botão de confirmar
  erro: string; // mensagem de erro vinda da API ("" = sem erro)
  aoEnviar: () => void;
  aoFechar: () => void;
  children: ReactNode; // os campos do formulário
};

export function Painel({ titulo, subtitulo, textoBotao, erro, aoEnviar, aoFechar, children }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);

  // Abre o painel assim que ele aparece na tela.
  useEffect(() => {
    dialogo.current?.showModal();
  }, []);

  function enviar(evento: FormEvent) {
    evento.preventDefault(); // impede o navegador de recarregar a página
    aoEnviar();
  }

  return (
    <dialog
      ref={dialogo}
      onClose={aoFechar}
      className="m-0 ml-auto h-full max-h-none w-full max-w-md overflow-hidden rounded-l-3xl border-l border-borda bg-cartao p-0 text-texto"
    >
      <form onSubmit={enviar} className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-borda bg-cartao-escuro px-6 py-4">
          <div>
            <h2 className="font-titulo text-xl font-semibold">{titulo}</h2>
            <p className="text-xs text-texto-fraco">{subtitulo}</p>
          </div>
          <button type="button" onClick={aoFechar} aria-label="Fechar" className="rounded-lg border border-borda p-1 text-texto-fraco hover:bg-cartao-escuro">
            <span className="icone">close</span>
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
          {children}

          {erro && (
            <p role="alert" className="flex items-start gap-2 rounded-xl border border-erro bg-erro-fundo px-4 py-3 text-sm text-erro">
              <span className="icone">error</span>
              {erro}
            </p>
          )}
        </div>

        <footer className="flex justify-end gap-2 border-t border-borda bg-cartao-escuro px-6 py-4">
          <button type="button" onClick={aoFechar} className="rounded-xl border border-borda bg-cartao px-4 py-2 text-sm font-medium hover:bg-cartao-escuro">
            Cancelar
          </button>
          <button type="submit" className="rounded-xl bg-primaria px-4 py-2 text-sm font-medium text-white hover:bg-primaria-hover">
            {textoBotao}
          </button>
        </footer>
      </form>
    </dialog>
  );
}

// Classes dos campos (input e select), para não repetir em todo formulário.
export const estiloCampo =
  "w-full rounded-xl border border-borda bg-cartao px-4 py-2 text-sm focus:border-primaria focus:ring-1 focus:ring-primaria focus:outline-none";

// Um rótulo com o campo embaixo: <Campo rotulo="Descrição"><input .../></Campo>
export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium">{rotulo}</span>
      {children}
    </label>
  );
}
