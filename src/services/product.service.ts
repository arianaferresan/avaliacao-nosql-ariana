import mongoose, { FilterQuery } from 'mongoose';
import { Product } from '../models/product.model';
import { Category } from '../models/category.model';
import { HttpError } from '../utils/http-error';
import { buildProductFilter as makeFilter } from '../utils/query-builders';
import { parsePagination } from '../utils/pagination';

const fields = ['nome', 'descricao', 'preco', 'estoque', 'ativo', 'categoriaId', 'tags'] as const;
function select(data: Record<string, unknown>) {
  return Object.fromEntries(fields.filter((key) => data[key] !== undefined).map((key) => [key, data[key]]));
}
function validId(id: unknown): id is string { return typeof id === 'string' && mongoose.isObjectIdOrHexString(id); }

export async function createProduct(data: Record<string, unknown>) {
  if (!data.nome || data.preco === undefined || data.estoque === undefined || !validId(data.categoriaId)) throw new HttpError(400, 'nome, preco, estoque e categoriaId válido são obrigatórios.');
  if (!(await Category.exists({ _id: data.categoriaId, ativa: true }))) throw new HttpError(400, 'Categoria inexistente ou inativa.');
  return Product.create(select(data));
}
export async function getProductById(id: string) {
  if (!validId(id)) throw new HttpError(400, 'ID de produto inválido.');
  const item = await Product.findById(id).populate('categoriaId', 'nome ativa');
  if (!item) throw new HttpError(404, 'Produto não encontrado.');
  return item;
}

export function buildProductFilter(query: Record<string, unknown>): FilterQuery<unknown> {
  try { return makeFilter(query); } catch (error) { throw new HttpError(400, (error as Error).message); }
}

export async function updateProduct(id: string, data: Record<string, unknown>) {
  if (!validId(id)) throw new HttpError(400, 'ID de produto inválido.');
  if (data.categoriaId !== undefined) {
    if (!validId(data.categoriaId) || !(await Category.exists({ _id: data.categoriaId, ativa: true }))) throw new HttpError(400, 'Categoria inexistente, inativa ou inválida.');
  }
  const update: Record<string, unknown> = {};
  const set = select(data);
  delete set.estoque;
  if (Object.keys(set).length) update.$set = set;
  if (data.estoqueDelta !== undefined) {
    const delta = Number(data.estoqueDelta);
    if (!Number.isInteger(delta)) throw new HttpError(400, 'estoqueDelta deve ser inteiro.');
    const current = await Product.findById(id).select('estoque');
    if (!current) throw new HttpError(404, 'Produto não encontrado.');
    if (current.estoque + delta < 0) throw new HttpError(400, 'A alteração deixaria o estoque negativo.');
    update.$inc = { estoque: delta };
  }
  if (!Object.keys(update).length) throw new HttpError(400, 'Nenhum campo permitido foi informado.');
  const item = await Product.findByIdAndUpdate(id, update, { new: true, runValidators: true });
  if (!item) throw new HttpError(404, 'Produto não encontrado.');
  return item;
}
export async function deleteProduct(id: string) {
  if (!validId(id)) throw new HttpError(400, 'ID de produto inválido.');
  const item = await Product.findByIdAndUpdate(id, { $set: { ativo: false } }, { new: true, runValidators: true });
  if (!item) throw new HttpError(404, 'Produto não encontrado.');
  return item;
}

export async function listProducts(query: Record<string, unknown>) {
  let pagination;
  try { pagination = parsePagination(query.page as string | undefined, query.limit as string | undefined); } catch (error) { throw new HttpError(400, (error as Error).message); }
  const filter = buildProductFilter(query);
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: 1, _id: 1 }).skip(pagination.skip).limit(pagination.limit).populate('categoriaId', 'nome'),
    Product.countDocuments(filter),
  ]);
  return { items, page: pagination.page, limit: pagination.limit, total, totalPages: Math.ceil(total / pagination.limit) };
}

export async function stockByCategory() {
  return Product.aggregate([
    { $match: { ativo: true } },
    { $group: { _id: '$categoriaId', quantidadeProdutos: { $sum: 1 }, estoqueTotal: { $sum: '$estoque' }, valorEmEstoque: { $sum: { $multiply: ['$preco', '$estoque'] } } } },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'categoria' } },
    { $unwind: '$categoria' },
    { $project: { _id: 0, categoriaId: '$_id', categoria: '$categoria.nome', quantidadeProdutos: 1, estoqueTotal: 1, valorEmEstoque: { $round: ['$valorEmEstoque', 2] } } },
    { $sort: { valorEmEstoque: -1, categoria: 1 } },
  ]);
}
