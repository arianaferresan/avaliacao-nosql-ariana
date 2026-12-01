# Template reduzido — Avaliação prática MongoDB DSM

API de catálogo desenvolvida em Node.js, TypeScript, Express, Mongoose e MongoDB, organizada em MVC.

## Executar localmente
Requer Node.js 20+ e MongoDB local ou MongoDB Atlas. Na raiz do projeto:

```powershell
npm install
npm run seed
npm run dev
```

Antes de executar, copie `.env.example` para `.env` e configure `MONGODB_URI`. Teste `GET http://localhost:3100/api/health`. A porta 3100 foi escolhida porque a 3000 já estava em uso nesta máquina. O seed apaga somente as coleções do banco configurado, portanto deve ser usado exclusivamente em banco de teste. Não versione credenciais.

## Entrega
- Coleção Postman: `postman/Avaliacao-MongoDB.postman_collection.json`.
- Evidências reproduzíveis: `docs/EVIDENCIAS.md`.
- Evidências visuais: `docs/evidencias/`.
- Resultados completos dos testes: `docs/resultados-testes.json`.
- Código em TypeScript organizado em models, services, controllers e routes.

## Requisitos implementados
1. Modelo Product com validações, normalização e índice composto.
2. Criação e consulta por ID com validação de categoria.
3. Filtros permitidos: igualdade, comparação, intervalo, regex escapada, operadores lógicos e `$exists`.
4. Atualização com `$set`/`$inc` e desativação lógica.
5. Paginação com `page`/`limit` máximo 50 e ordenação estável.
6. Aggregation de estoque e valor por categoria.

Consulte `docs/` para modelagem, endpoints, evidências e roteiro de segurança/backup. Nunca versione o arquivo .env nem use o seed em banco com dados reais.
