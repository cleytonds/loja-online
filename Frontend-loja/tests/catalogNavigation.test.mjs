import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const catalog = await readFile(new URL('../src/pages/produtos.jsx', import.meta.url), 'utf8');
const detail = await readFile(new URL('../src/pages/ProdutoDetalhe.jsx', import.meta.url), 'utf8');

test('catálogo mantém busca, categoria e paginação na URL do HashRouter', () => {
  assert.match(catalog, /useSearchParams/);
  assert.match(catalog, /searchParams\.get\('categoria'\) \|\| 'Todas'/);
  assert.match(catalog, /searchParams\.get\('busca'\) \|\| ''/);
  assert.match(catalog, /next\.delete\('pagina'\)/);
  assert.match(catalog, /setSearchParams\(next, \{ replace: true \}\)/);
});

test('voltar pelo histórico restaura a posição vinculada ao catálogo', () => {
  assert.match(catalog, /dlmodas:catalog-scroll:\$\{location\.key\}/);
  assert.match(catalog, /window\.scrollTo\(\{ top: Number\(saved\), left: 0 \}\)/);
  assert.match(catalog, /state: \{ fromCatalog: true \}/);
  assert.doesNotMatch(detail, /Voltar aos produtos/);
  assert.doesNotMatch(detail, /produto-voltar/);
});
