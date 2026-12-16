import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const component = await readFile(
  new URL('../src/components/admin/AdminProductsList.jsx', import.meta.url),
  'utf8',
);
const admin = await readFile(new URL('../src/pages/Admin.jsx', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/pages/Admin.css', import.meta.url), 'utf8');

test('listagem administrativa oferece busca, filtros, ordenação e paginação', () => {
  assert.match(component, /placeholder="Nome ou ID"/);
  assert.match(component, /Com estoque/);
  assert.match(component, /Sem estoque/);
  assert.match(component, /value="todos">Todos/);
  assert.match(component, /value="ativos">Ativos/);
  assert.match(component, /value="inativos">Inativos/);
  assert.match(component, /admin-product-status/);
  assert.match(component, /value="preco"/);
  assert.match(component, /value="estoque"/);
  assert.match(component, /Página \{pagination\.page\} de \{pagination\.totalPages\}/);
  assert.match(admin, /api\.get\('\/produtos\/admin'/);
  assert.match(admin, /limit: 20/);
});

test('desktop usa tabela e mobile usa cards com ações e variações recolhidas', () => {
  assert.match(component, /<table className="admin-products-table">/);
  assert.match(component, /className="admin-product-card"/);
  assert.match(component, /<details className="admin-product-variations">/);
  assert.match(component, /window\.confirm/);
  assert.match(component, /Novo produto/);
  assert.match(styles, /\.admin-products-table-wrap \{\s*display: none/);
  assert.match(styles, /@media \(min-width: 700px\)/);
  assert.match(styles, /\.admin-products-cards \{\s*display: none/);
});
