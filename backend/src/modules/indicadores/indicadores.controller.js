import * as service from './indicadores.service.js';
import { badRequest } from '../../utils/errors.js';
import { createPdf, sendPdf } from '../../utils/pdf.js';
import { success } from '../../utils/response.js';

export async function salesComparative(req, res) {
  return success(res, await service.salesComparative(req.query.periodos, req.query.vendedor));
}
export async function pareto(req, res) {
  if (req.query.formato && !['pdf', 'json'].includes(req.query.formato)) {
    throw badRequest('formato debe ser json o pdf');
  }
  const data = await service.paretoProducts({
    desde: req.query.desde,
    hasta: req.query.hasta,
    vendedor: req.query.vendedor
  });
  if (req.query.formato === 'pdf') {
    const lines = [
      `Periodo: ${data.desde} a ${data.hasta}`,
      `Vendedor: ${data.vendedor || 'Todos'}`,
      '',
      'Producto | Unidades | Venta | Rotacion | Pareto acumulado',
      ...data.productos.map((item) =>
        `${item.codigo} ${item.nombre} | ${item.unidades_vendidas} | ${item.valor_vendido} | ${item.rotacion ?? 'N/A'} | ${item.porcentaje_acumulado}%`
      )
    ];
    return sendPdf(res, 'pareto-productos.pdf', createPdf('Pareto de productos', lines));
  }
  return success(res, data);
}
export async function categorySales(req, res) {
  if (req.query.formato && !['pdf', 'json'].includes(req.query.formato)) {
    throw badRequest('formato debe ser json o pdf');
  }
  const data = await service.categorySales({ desde: req.query.desde, hasta: req.query.hasta });
  if (req.query.formato === 'pdf') {
    const lines = [
      `Periodo: ${req.query.desde} a ${req.query.hasta}`,
      '',
      'Categoria | Unidades vendidas | Valor vendido',
      ...data.map((row) => `${row.categoria} | ${row.unidades_vendidas} | ${row.valor_vendido}`)
    ];
    return sendPdf(res, 'ventas-por-categoria.pdf', createPdf('Ventas por categoria', lines));
  }
  return success(res, data);
}
export async function purchasesAndProfit(req, res) {
  return success(res, await service.purchasesAndProfit(req.query.mes));
}
