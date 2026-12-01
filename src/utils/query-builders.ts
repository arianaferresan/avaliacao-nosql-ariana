/** Constrói filtros explicitamente a partir de query strings permitidas.
 * Demonstrar igualdade, comparação, intervalo, regex escapada, $and/$or e $exists.
 * NUNCA use Model.find(req.query) ou Model.find(req.body), nem aceite operadores arbitrários.
 */
import { FilterQuery } from 'mongoose';

function one(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}
function number(value: unknown, name: string): number | undefined {
  const raw = one(value);
  if (raw === undefined) return undefined;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) throw new Error(`${name} deve ser um número não negativo.`);
  return parsed;
}
function escapedRegex(text: string): RegExp {
  return new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

export function buildProductFilter(query: Record<string, unknown>): FilterQuery<unknown> {
  const conditions: FilterQuery<unknown>[] = [];
  const ativo = one(query.ativo);
  if (ativo !== undefined) {
    if (!['true', 'false'].includes(ativo)) throw new Error('ativo deve ser true ou false.');
    conditions.push({ ativo: ativo === 'true' });
  }
  const precoMin = number(query.precoMin, 'precoMin');
  const precoMax = number(query.precoMax, 'precoMax');
  if (precoMin !== undefined && precoMax !== undefined && precoMin > precoMax) throw new Error('precoMin não pode ser maior que precoMax.');
  if (precoMin !== undefined || precoMax !== undefined) conditions.push({ preco: { ...(precoMin !== undefined && { $gte: precoMin }), ...(precoMax !== undefined && { $lte: precoMax }) } });
  const estoqueMax = number(query.estoqueMax, 'estoqueMax');
  if (estoqueMax !== undefined) conditions.push({ estoque: { $lte: estoqueMax } });
  const termo = one(query.termo)?.trim();
  if (termo) conditions.push({ nome: escapedRegex(termo) });
  if (one(query.somenteComDescricao) === 'true') conditions.push({ descricao: { $exists: true, $nin: ['', null] } });
  if (!conditions.length) return {};
  return one(query.modo) === 'ou' ? { $or: conditions } : { $and: conditions };
}
