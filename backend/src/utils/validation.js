import { badRequest } from './errors.js';

export function requireFields(body, fields) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw badRequest('El cuerpo debe ser un objeto JSON');
  }
  const missing = fields.filter((field) => body[field] === undefined || body[field] === null || body[field] === '');
  if (missing.length) throw badRequest('Faltan campos obligatorios', { campos: missing });
}

export function positiveInteger(value, name) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw badRequest(`${name} debe ser un entero mayor que cero`);
  }
  return number;
}

export function nonNegativeNumber(value, name) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw badRequest(`${name} debe ser un número mayor o igual a cero`);
  }
  return number;
}

export function money(value, name, { allowZero = true } = {}) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || (!allowZero && number === 0)) {
    throw badRequest(`${name} debe ser un valor monetario válido`);
  }
  if (Math.abs(number * 100 - Math.round(number * 100)) > 1e-7) {
    throw badRequest(`${name} admite máximo dos decimales`);
  }
  return Number(number.toFixed(2));
}

export function validDate(value, name, allowFuture = false) {
  const input = String(value);
  const parsed = new Date(`${input}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input)
      || Number.isNaN(parsed.getTime())
      || parsed.toISOString().slice(0, 10) !== input) {
    throw badRequest(`${name} debe tener formato YYYY-MM-DD`);
  }
  const todayBogota = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bogota' }).format(new Date());
  if (!allowFuture && input > todayBogota) {
    throw badRequest(`${name} no puede ser una fecha futura`);
  }
}

export function cleanSearch(value) {
  return String(value || '').trim().slice(0, 100);
}
