import test from 'node:test';
import assert from 'node:assert/strict';

process.env.DB_HOST = '127.0.0.1';
process.env.DB_NAME = 'test';
process.env.DB_USER = 'test';
process.env.JWT_SECRET = 'test-secret';

const { rangeForPeriod } = await import('../src/modules/indicadores/indicadores.service.js');

test('periodos de indicadores traducen mes, trimestre, año y semana ISO a rangos exclusivos', () => {
  assert.deepEqual(rangeForPeriod('2026-11'), { desde: '2026-11-01', hasta: '2026-12-01' });
  assert.deepEqual(rangeForPeriod('2026-Q4'), { desde: '2026-10-01', hasta: '2027-01-01' });
  assert.deepEqual(rangeForPeriod('2026'), { desde: '2026-01-01', hasta: '2027-01-01' });
  assert.deepEqual(rangeForPeriod('2026-W48'), { desde: '2026-11-23', hasta: '2026-11-30' });
});

test('formato de periodo incorrecto es rechazado', () => {
  assert.throws(() => rangeForPeriod('2026-13'), /inválido/);
});
