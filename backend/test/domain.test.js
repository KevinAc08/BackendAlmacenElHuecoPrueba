import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAverageCost, calculatePrice } from '../src/utils/product-pricing.js';
import { createPdf } from '../src/utils/pdf.js';
import { pagination } from '../src/utils/response.js';
import { money, validDate } from '../src/utils/validation.js';

test('precios mayorista y detal siguen márgenes y redondeo a la centena', () => {
  assert.equal(calculatePrice(40000, 20), 48000);
  assert.equal(calculatePrice(40000, 25), 50000);
  assert.equal(calculatePrice(40100, 20), 48100);
});

test('costo promedio pondera el stock y el costo previo', () => {
  assert.equal(calculateAverageCost(10, 40000, 5, 50000), 43333.33);
  assert.equal(calculateAverageCost(0, 0, 5, 12345), 12345);
});

test('validación monetaria conserva dos decimales como máximo', () => {
  assert.equal(money('1250.50', 'costo'), 1250.5);
  assert.throws(() => money('12.345', 'costo'), /dos decimales/);
  assert.throws(() => money('0', 'costo', { allowZero: false }), /válido/);
});

test('paginación aplica límites del API', () => {
  assert.deepEqual(pagination({}), { page: 1, limit: 10, offset: 0 });
  assert.deepEqual(pagination({ page: '3', limit: '25' }), { page: 3, limit: 25, offset: 50 });
  assert.equal(pagination({ page: '0' }), null);
  assert.equal(pagination({ limit: '101' }), null);
});

test('fechas rechazan días inexistentes y fechas futuras cuando se prohíben', () => {
  assert.throws(() => validDate('2026-02-30', 'fecha', true), /YYYY-MM-DD/);
  assert.throws(() => validDate('2999-01-01', 'fecha'), /futura/);
  assert.doesNotThrow(() => validDate('2026-11-29', 'fecha', true));
});

test('el generador PDF produce una estructura multipágina válida', () => {
  const pdf = createPdf('Reporte', Array.from({ length: 60 }, (_, index) => `Linea ${index + 1}`));
  const text = pdf.toString('binary');
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.match(text, /\/Count 2/);
  assert.match(text, /\/BaseFont \/Helvetica/);
  assert.match(text, /startxref\n\d+\n%%EOF$/);
});
