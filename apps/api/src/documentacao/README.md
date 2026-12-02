# 📖 documentacao

- `openapi.ts`: a descrição da API no formato **OpenAPI** (rotas, corpos, respostas e exemplos).

A rota `rotas/documentacao.ts` entrega esse objeto em `/api/openapi.json` e a página do
**Scalar** em `/api/docs`, onde dá para ler e testar cada rota pelo navegador.
A página baixa a interface do Scalar pela internet, então precisa de conexão.

⚠️ Este arquivo só **descreve** a API. Rota nova em `index.ts` precisa ser documentada aqui também.
