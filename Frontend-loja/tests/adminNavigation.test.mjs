import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const navigation = await readFile(
  new URL('../src/components/admin/AdminNavigation.jsx', import.meta.url),
  'utf8',
);
const styles = await readFile(new URL('../src/pages/Admin.css', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');

test('navegação administrativa contém todas as opções e estado acessível', () => {
  for (const label of [
    'Produtos',
    'Adicionar Produto',
    'Vendas',
    'Estoque',
    'Pedidos',
    'Histórico de pedidos',
    'Reconciliações',
    'Ver minha loja',
    'Sair',
  ]) {
    assert.match(navigation, new RegExp(label));
  }
  assert.match(navigation, /aria-expanded=\{open\}/);
  assert.match(navigation, /aria-current=\{active === id \? 'page'/);
  assert.match(navigation, /setOpen\(false\)/);
});

test('layout separa navegação mobile e desktop sem usar o cabeçalho público no admin', () => {
  assert.match(styles, /\.admin-mobile-header/);
  assert.match(styles, /@media \(min-width: 901px\)/);
  assert.match(styles, /grid-template-columns: 265px minmax\(0, 1fr\)/);
  assert.match(styles, /overflow-x: clip/);
  assert.match(app, /!isAdmin && <Header \/>/);
  assert.match(app, /!isAdmin && <MiniCarrinho \/>/);
  assert.match(app, /!isAdmin && <Footer \/>/);
});
