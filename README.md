# 🔎 Achados e Perdidos

Trabalho da **N2 de Programação Web**, Grupo 07.

## 👥 Integrantes

- Arthur Vinicius Pereira Leite
- Carlos Eduardo Correia de Freitas
- Cauan Furtado Silva
- Guilherme Henrique Xisto da Silva
- João Vitor Davy Campos Arruda
- Lael Cândido Batista Veiga
- Victor Hugo Brilhante Bezerra dos Santos

A recepção precisa organizar os objetos encontrados no campus. A aplicação registra
**onde** cada objeto foi encontrado e permite acompanhar se ele ainda está **guardado**
ou se já foi **devolvido**.

A estrutura segue o projeto de referência do professor (`academico/` do repositório
[liluyoud/pweb](https://github.com/liluyoud/pweb)).

## 📁 Estrutura

```
achados-e-perdidos/
├── apps/
│   ├── api/          ← servidor (Bun + SQLite)
│   └── web/          ← site (React + Vite + Tailwind)
├── packages/
│   └── tipos/        ← formatos de Local, Categoria e Item, usados pela API e pelo site
├── docs/             ← documentação do banco e da API
└── package.json      ← scripts da raiz
```

Cada pasta tem o seu próprio `README.md`.

## ▶️ Como rodar

Precisa do [Bun](https://bun.sh) instalado.

```bash
bun install            # instala as dependências
bun run banco:popular  # cria o banco com dados de exemplo
bun run dev            # liga a API (porta 3333) e o site (porta 5173) juntos
bun run test           # roda os testes das regras
```

Depois de ligar:

| O quê | Endereço |
| --- | --- |
| **O site** | http://localhost:5173 |
| Conferir se está funcionando | http://localhost:3333/api/status |
| Documentação interativa (Scalar) | http://localhost:3333/api/docs |

> ⚠️ `bun run banco:popular` **apaga tudo** e recoloca os exemplos. Para manter os dados
> cadastrados, basta parar e ligar a API de novo com `bun run dev`.

## 📚 Documentação

- [docs/api.md](docs/api.md): rotas da API, com exemplos de requisição e resposta.
- [docs/banco-de-dados.md](docs/banco-de-dados.md): tabelas, relacionamento e restrições.

## 📋 O enunciado

- **Dados.** Cada local tem nome, como Biblioteca ou Bloco A. Cada item guarda descrição,
  categoria, local, data em que foi encontrado e uma data de devolução opcional.
- **Tela.** Cadastre e edite itens, busque pela descrição e filtre por situação, guardado
  ou devolvido. Ofereça uma ação para registrar a devolução.
- **Regra.** Um item começa como guardado. A data de devolução precisa ser igual ou
  posterior à data em que ele foi encontrado. A situação é devolvido quando há uma data
  de devolução válida.
- **Teste.** Cadastre um guarda-chuva encontrado na Biblioteca. Busque por parte da
  descrição, tente registrar uma devolução anterior à data do achado e depois registre
  uma data válida.
