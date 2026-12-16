import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import jwt from 'jsonwebtoken';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET ||= 'admin-products-test-secret';
process.env.DB_HOST ||= '127.0.0.1';
process.env.DB_PORT ||= '3306';
process.env.DB_USER ||= 'test';
process.env.DB_PASSWORD ||= 'test';
process.env.DB_NAME ||= 'test';

const { default: app } = await import('../src/server.js');
const { default: db } = await import('../src/config/database.js');

let server;
let baseUrl;
let originalQuery;
let capturedList;

before(async () => {
  originalQuery = db.query;
  db.query = async (sql, params = []) => {
    if (sql.includes('SELECT id, nome, email, tipo, ativo FROM usuarios')) {
      const id = Number(params[0]);
      return [[{ id, nome: 'Teste', email: 'teste@local.test', tipo: id === 1 ? 'admin' : 'cliente', ativo: 1 }]];
    }
    if (sql.includes('SELECT p.id, p.nome, p.preco_base')) {
      capturedList = { sql, params };
      return [[{
        id: 42,
        nome: 'Vestido Rosa',
        preco_base: 55,
        categoria_id: 7,
        categoria_nome: 'Vestidos',
        ativo: 1,
        imagem_principal: '/uploads/produtos/vestido.webp',
        preco: 55,
        estoque_total: 8,
        variacoes_total: 2,
      }]];
    }
    if (sql.includes('SELECT id, produto_id, tamanho')) {
      return [[
        { id: 1, produto_id: 42, tamanho: 'P', cor: 'Rosa', preco: 55, estoque: 3 },
        { id: 2, produto_id: 42, tamanho: 'M', cor: 'Rosa', preco: 55, estoque: 5 },
      ]];
    }
    if (sql.includes('SELECT COUNT(*) AS total') && sql.includes('FROM produtos p')) {
      return [[{ total: 1 }]];
    }
    throw new Error(`SQL não mapeado: ${sql}`);
  };

  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  db.query = originalQuery;
  server?.closeAllConnections?.();
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
});

function token(id, tipo) {
  return jwt.sign({ id, tipo }, process.env.JWT_SECRET, { expiresIn: '5m' });
}

test('listagem administrativa é protegida, paginada e aplica filtros seguros', async () => {
  const query = new URLSearchParams({
    page: '2',
    busca: '42',
    categoria: '7',
    estoque: 'com_estoque',
    ordenar: 'estoque',
    direcao: 'desc',
  });
  const response = await fetch(`${baseUrl}/produtos/admin?${query}`, {
    headers: { Authorization: `Bearer ${token(1, 'admin')}` },
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.data[0].estoque_total, 8);
  assert.equal(body.data[0].variacoes.length, 2);
  assert.deepEqual(body.pagination, { page: 2, limit: 20, total: 1, totalPages: 1 });
  assert.match(capturedList.sql, /p\.id = \? OR p\.nome LIKE \?/);
  assert.match(capturedList.sql, /COALESCE\(v\.estoque_total, 0\) > 0/);
  assert.match(capturedList.sql, /ORDER BY COALESCE\(v\.estoque_total, 0\) DESC/);
  assert.deepEqual(capturedList.params.slice(-2), [20, 20]);
});

test('cliente não acessa a listagem administrativa', async () => {
  const response = await fetch(`${baseUrl}/produtos/admin`, {
    headers: { Authorization: `Bearer ${token(2, 'cliente')}` },
  });
  assert.equal(response.status, 403);
});

test('listagem administrativa mostra todos por padrão e filtra status quando solicitado', async () => {
  capturedList = null;
  const all = await fetch(`${baseUrl}/produtos/admin`, {
    headers: { Authorization: `Bearer ${token(1, 'admin')}` },
  });
  assert.equal(all.status, 200);
  assert.doesNotMatch(capturedList.sql, /p\.ativo\s*=\s*[01]/);

  const inactive = await fetch(`${baseUrl}/produtos/admin?status=inativos`, {
    headers: { Authorization: `Bearer ${token(1, 'admin')}` },
  });
  assert.equal(inactive.status, 200);
  assert.match(capturedList.sql, /p\.ativo = 0/);

  const active = await fetch(`${baseUrl}/produtos/admin?status=ativos`, {
    headers: { Authorization: `Bearer ${token(1, 'admin')}` },
  });
  assert.equal(active.status, 200);
  assert.match(capturedList.sql, /p\.ativo = 1/);
});
