import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

process.env.DB_HOST = '127.0.0.1';
process.env.DB_NAME = 'test';
process.env.DB_USER = 'test';
process.env.JWT_SECRET = 'api-smoke-secret';

const [{ createApp }, { config }] = await Promise.all([
  import('../src/app.js'),
  import('../src/config/env.js')
]);

test('rutas API arrancan, protegen el acceso y validan solicitudes sin consultar MySQL', async (t) => {
  const app = await createApp();
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const base = `http://127.0.0.1:${server.address().port}`;
  const adminToken = jwt.sign({
    id_usuario: 1,
    role: 'Administrador',
    permissions: ['categorias_crear', 'productos_crear', 'productos_imagenes',
      'proveedores_crear', 'compras_crear']
  }, config.jwtSecret, { expiresIn: '8h' });
  const headers = { authorization: `Bearer ${adminToken}`, 'content-type': 'application/json' };

  const health = await fetch(`${base}/health`);
  assert.equal(health.status, 200);

  const unauthorized = await fetch(`${base}/api/v1/categorias`);
  assert.equal(unauthorized.status, 401);
  assert.equal((await unauthorized.json()).error.code, 'UNAUTHORIZED');

  const invalidRequests = [
    ['/api/v1/categorias', 'POST', {}],
    ['/api/v1/productos', 'POST', {}],
    ['/api/v1/proveedores', 'POST', {}],
    ['/api/v1/compras', 'POST', {}],
    ['/api/v1/productos/1/imagenes', 'POST', {}]
  ];
  for (const [url, method, body] of invalidRequests) {
    const response = await fetch(`${base}${url}`, { method, headers, body: JSON.stringify(body) });
    assert.equal(response.status, 422, `${method} ${url}`);
    assert.equal((await response.json()).ok, false);
  }

  const invalidCatalogPage = await fetch(`${base}/api/v1/catalogo?page=0`);
  assert.equal(invalidCatalogPage.status, 422);

  const invalidPeriods = await fetch(`${base}/api/v1/indicadores/ventas-comparativo?periodos=2026-11`, {
    headers: { authorization: `Bearer ${adminToken}` }
  });
  assert.equal(invalidPeriods.status, 422);

  const sellerToken = jwt.sign({ id_usuario: 2, role: 'Vendedor', permissions: ['indicadores_ver'] },
    config.jwtSecret, { expiresIn: '8h' });
  const forbiddenIndicator = await fetch(`${base}/api/v1/indicadores/ventas-comparativo?periodos=2026-11`, {
    headers: { authorization: `Bearer ${sellerToken}` }
  });
  assert.equal(forbiddenIndicator.status, 403);
});
