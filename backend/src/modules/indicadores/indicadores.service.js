import * as repo from './indicadores.repository.js';
import { badRequest } from '../../utils/errors.js';
import { validDate } from '../../utils/validation.js';

function monthRange(month) {
  const [year, part] = month.split('-').map(Number);
  if (part < 1 || part > 12) throw badRequest(`Periodo mensual inválido: ${month}`);
  return {
    desde: `${month}-01`,
    hasta: `${new Date(Date.UTC(year, part, 1)).toISOString().slice(0, 10)}`
  };
}

function exclusiveEnd(date) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

function periodRange(period) {
  const value = String(period).trim();
  if (/^\d{4}-\d{2}$/.test(value)) return monthRange(value);
  if (/^\d{4}$/.test(value)) {
    const year = Number(value);
    return { desde: `${value}-01-01`, hasta: `${year + 1}-01-01` };
  }
  const quarter = /^(\d{4})-Q([1-4])$/i.exec(value);
  if (quarter) {
    const startMonth = (Number(quarter[2]) - 1) * 3 + 1;
    const desde = `${quarter[1]}-${String(startMonth).padStart(2, '0')}-01`;
    const end = new Date(Date.UTC(Number(quarter[1]), startMonth + 2, 1));
    return { desde, hasta: end.toISOString().slice(0, 10) };
  }
  const week = /^(\d{4})-W(\d{2})$/i.exec(value);
  if (week) {
    const year = Number(week[1]);
    const weekNumber = Number(week[2]);
    if (weekNumber < 1 || weekNumber > 53) throw badRequest(`Periodo semanal inválido: ${value}`);
    const jan4 = new Date(Date.UTC(year, 0, 4));
    const monday = new Date(jan4);
    monday.setUTCDate(jan4.getUTCDate() - ((jan4.getUTCDay() + 6) % 7) + ((weekNumber - 1) * 7));
    const sunday = new Date(monday);
    sunday.setUTCDate(monday.getUTCDate() + 7);
    return { desde: monday.toISOString().slice(0, 10), hasta: sunday.toISOString().slice(0, 10) };
  }
  throw badRequest(`Periodo inválido: ${value}. Use YYYY-Www, YYYY-MM, YYYY-Qn o YYYY`);
}

function nextMonth(month, offset) {
  const [year, number] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, number - 1 + offset, 1));
  return date.toISOString().slice(0, 7);
}

export async function salesComparative(periods, seller) {
  const parsed = String(periods || '').split(',').map((item) => item.trim()).filter(Boolean);
  if (parsed.length < 2 || parsed.length > 12) {
    throw badRequest('periodos debe contener entre 2 y 12 periodos separados por coma');
  }
  if (seller !== undefined && (!/^\d+$/.test(String(seller)) || Number(seller) < 1)) {
    throw badRequest('vendedor debe ser un identificador entero positivo');
  }
  const results = [];
  for (const period of parsed) {
    const range = periodRange(period);
    const summary = await repo.salesBetween(range.desde, range.hasta, seller ? Number(seller) : null);
    results.push({ periodo: period, ...range, ...summary });
  }
  const compared = results.map((item, index) => {
    if (index === 0) return { ...item, variacion_porcentual: null };
    const previous = Number(results[index - 1].total_ventas);
    const current = Number(item.total_ventas);
    return {
      ...item,
      variacion_porcentual: previous === 0 ? 'N/A' : Number((((current - previous) / previous) * 100).toFixed(2))
    };
  });
  return compared;
}

export async function paretoProducts({ desde, hasta, vendedor }) {
  validDate(desde, 'desde', true);
  validDate(hasta, 'hasta', true);
  if (desde > hasta) throw badRequest('desde no puede ser posterior a hasta');
  if (vendedor !== undefined && (!/^\d+$/.test(String(vendedor)) || Number(vendedor) < 1)) {
    throw badRequest('vendedor debe ser un identificador entero positivo');
  }
  const rows = await repo.productSales(desde, exclusiveEnd(hasta), vendedor ? Number(vendedor) : null);
  const totalUnits = rows.reduce((sum, row) => sum + Number(row.unidades_vendidas), 0);
  let accumulated = 0;
  const pareto = [];
  for (const row of rows) {
    const units = Number(row.unidades_vendidas);
    const average = Number(row.existencia_promedio_movimientos || row.existencia_actual || 0);
    accumulated += units;
    pareto.push({
      ...row,
      unidades_vendidas: units,
      valor_vendido: Number(row.valor_vendido),
      existencia_promedio: Number(average.toFixed(2)),
      rotacion: average === 0 ? null : Number((units / average).toFixed(2)),
      porcentaje_acumulado: totalUnits === 0 ? 0 : Number(((accumulated / totalUnits) * 100).toFixed(2))
    });
    if (totalUnits > 0 && accumulated / totalUnits >= 0.8) break;
  }
  return { desde, hasta, vendedor: vendedor ? Number(vendedor) : null, total_unidades: totalUnits, productos: pareto };
}

export async function categorySales({ desde, hasta }) {
  validDate(desde, 'desde', true);
  validDate(hasta, 'hasta', true);
  if (desde > hasta) throw badRequest('desde no puede ser posterior a hasta');
  const rows = await repo.categorySales(desde, exclusiveEnd(hasta));
  return rows.map((row) => ({
    ...row,
    unidades_vendidas: Number(row.unidades_vendidas),
    valor_vendido: Number(row.valor_vendido)
  }));
}

export async function purchasesAndProfit(month) {
  const selected = month || new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Bogota' }).slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(String(selected))) throw badRequest('mes debe tener formato YYYY-MM');
  const selectedRange = monthRange(selected);
  const prevStart = `${nextMonth(selected, -3)}-01`;
  const summary = await repo.monthSummary(selectedRange.desde, selectedRange.hasta, prevStart);
  const profitByMonth = new Map(summary.ganancias.map((item) => [item.mes, Number(item.ganancia_bruta)]));
  const months = [3, 2, 1, 0].map((offset) => {
    const monthKey = nextMonth(selected, -offset);
    return { mes: monthKey, ganancia_bruta: profitByMonth.get(monthKey) || 0 };
  });
  return {
    mes: selected,
    compras: Number(summary.compras.total_compras),
    ganancias: months,
    existencias_por_categoria: summary.existencias_por_categoria.map((item) => ({
      ...item,
      unidades_en_existencia: Number(item.unidades_en_existencia)
    }))
  };
}

export function rangeForPeriod(period) {
  return periodRange(period);
}
