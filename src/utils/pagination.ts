/** Implementa page/limit, mínimo 1, máximo 50, ordenação estável,
 * skip e metadados. Documentar quando paginação por cursor é preferível.
 */
export function parsePagination(pageValue?: string, limitValue?: string) {
  const page = pageValue === undefined ? 1 : Number(pageValue);
  const limit = limitValue === undefined ? 10 : Number(limitValue);
  if (!Number.isInteger(page) || page < 1) throw new Error('page deve ser um inteiro maior ou igual a 1.');
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new Error('limit deve ser um inteiro entre 1 e 50.');
  return { page, limit, skip: (page - 1) * limit };
}
