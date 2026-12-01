# Evidências da avaliação prática

Nome: Ariana Ferreira dos Santos  
Instituição: Fatec Jacareí  
Curso: Desenvolvimento de Software Multiplataforma - 3º semestre  
Disciplina: Banco de Dados Não Relacional  
Data: 30/11/2026

## 1. Ambiente validado

- Node.js: v24.19.0.
- npm: 11.17.0.
- MongoDB: 8.0.38, conectado a uma base isolada de validação.
- `npm run build`: aprovado, sem erros TypeScript.
- `npm test`: 3 arquivos e 7 testes aprovados.
- Testes HTTP funcionais: 26 executados, 26 aprovados, 0 reprovados.

## 2. API e CRUD

- `GET /api/health`: HTTP 200, `{ "status": "ok", "database": true }`.
- `POST /api/products`: HTTP 201; produto criado com preço 150 e estoque 10.
- `GET /api/products`: HTTP 200, listagem paginada.
- `GET /api/products/:id`: HTTP 200, produto e categoria consultados.
- `PATCH /api/products/:id`: HTTP 200; preço alterado para 175,50 com `$set` e estoque de 10 para 15 com `$inc` e `estoqueDelta: 5`.
- `DELETE /api/products/:id`: HTTP 200; desativação lógica confirmada com `ativo: false`.

## 3. Filtros e operadores

- Igualdade: `ativo=true`, HTTP 200.
- Comparação: `estoqueMax=10`, operador `$lte`, HTTP 200.
- Intervalo: `precoMin=100&precoMax=500`, operadores `$gte` e `$lte`, HTTP 200.
- Regex: `termo=usb`, regex case-insensitive e escapada, HTTP 200.
- AND: `ativo=true&precoMin=100`, HTTP 200.
- OR: `ativo=true&precoMin=100&modo=ou`, HTTP 200.
- Existência: `somenteComDescricao=true`, `$exists` com exclusão de valores vazios, HTTP 200.

## 4. Paginação e aggregation

- `page=1&limit=5`: HTTP 200, 5 itens e metadados de página.
- `page=1&limit=100`: HTTP 400, comprovando limite máximo de 50.
- Relatório por categoria: HTTP 200 com quantidade de produtos ativos, estoque total e valor em estoque.
- Pipeline: `$match`, `$group`, `$lookup`, `$unwind`, `$project` e `$sort`.

## 5. Validações e segurança

- Preço negativo: HTTP 400.
- Estoque negativo: HTTP 400.
- Estoque decimal: HTTP 400.
- Campos obrigatórios ausentes: HTTP 400.
- ObjectId inválido: HTTP 400.
- Categoria inexistente: HTTP 400.
- Produto inexistente: HTTP 404.
- Atualização que deixaria estoque negativo: HTTP 400.
- Tentativa `preco[$gt]=0`: o parâmetro não permitido foi ignorado; a aplicação nunca encaminha `req.query` diretamente ao MongoDB.
- `.env` está ignorado pelo Git e não há credenciais reais versionadas.

## 6. Explain

```javascript
db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } })
  .explain("executionStats")
```

Resultado real: `executionTimeMillis: 1`, `totalDocsExamined: 17`, `totalKeysExamined: 0`, `nReturned: 6` e plano `COLLSCAN`. O índice composto existente é `{ categoriaId: 1, ativo: 1 }`; ele atende consultas por categoria e situação, mas não cobre o intervalo de preço desta consulta específica.

## 7. Backup e restauração

```powershell
mongodump --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_ariana_validacao" --out=".\backup"
mongorestore --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_ariana_restore" ".\backup\avaliacao_nosql_ariana_validacao"
```

Foram exportados e restaurados 17 produtos e 4 categorias. Resultado: 21 documentos restaurados e 0 falhas. Os arquivos `.bson` e `.metadata.json` foram gerados na pasta `backup`, que permanece ignorada pelo Git.

## 8. Arquivos de evidência

- Resultados completos: `docs/resultados-testes.json`.
- Registros visuais: `docs/evidencias/01-health-check.png` até `docs/evidencias/21-testes-automatizados.png`.
- Coleção: `postman/Avaliacao-MongoDB.postman_collection.json`.
