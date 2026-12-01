import { describe, expect, it } from 'vitest';
import { parsePagination } from '../src/utils/pagination';
import { buildProductFilter } from '../src/utils/query-builders';

describe('paginação segura', () => {
  it('aplica padrões e calcula skip', () => expect(parsePagination('3', '10')).toEqual({ page: 3, limit: 10, skip: 20 }));
  it('recusa limit acima de 50', () => expect(() => parsePagination('1', '51')).toThrow());
});

describe('filtros permitidos', () => {
  it('monta igualdade, intervalo, comparação, regex e exists em $and', () => {
    const filter = buildProductFilter({ ativo: 'true', precoMin: '10', precoMax: '100', estoqueMax: '5', termo: 'SSD.*', somenteComDescricao: 'true' });
    expect(filter).toHaveProperty('$and');
    const nome = (filter.$and as Array<{ nome?: RegExp }>).find((item) => item.nome)?.nome;
    expect(nome?.source).toBe('SSD\\.\\*');
  });
  it('usa $or somente quando solicitado', () => expect(buildProductFilter({ ativo: 'true', termo: 'mouse', modo: 'ou' })).toHaveProperty('$or'));
  it('recusa intervalo invertido', () => expect(() => buildProductFilter({ precoMin: '100', precoMax: '10' })).toThrow());
});
