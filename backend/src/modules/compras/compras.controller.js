import * as service from './compras.service.js';
import { badRequest } from '../../utils/errors.js';
import { createPdf, sendPdf } from '../../utils/pdf.js';
import { paginated, pagination, success } from '../../utils/response.js';
import { permissionNames, roleName } from '../../middleware/auth.js';
import { validDate } from '../../utils/validation.js';

const userId = (req) => Number(req.user.id_usuario || req.user.id);
const canViewProductCosts = (req) => {
  const role = roleName(req.user);
  const permissions = permissionNames(req.user);
  return ['admin', 'administrador'].includes(role)
    || permissions.includes('*')
    || permissions.includes('productos_ver_costos');
};

function page(req) {
  const parsed = pagination(req.query);
  if (!parsed) throw badRequest('page debe ser >= 1 y limit debe estar entre 1 y 100');
  return parsed;
}

export async function list(req, res) {
  const paging = page(req);
  if (req.query.estado && !['registrada', 'anulada'].includes(req.query.estado)) {
    throw badRequest('El estado de compra no es válido');
  }
  if (req.query.desde) validDate(req.query.desde, 'desde', true);
  if (req.query.hasta) validDate(req.query.hasta, 'hasta', true);
  if (req.query.desde && req.query.hasta && req.query.desde > req.query.hasta) {
    throw badRequest('desde no puede ser posterior a hasta');
  }
  const result = await service.list({
    ...paging,
    estado: req.query.estado,
    q: String(req.query.q || '').trim() || undefined,
    proveedor: req.query.proveedor || undefined,
    desde: req.query.desde || undefined,
    hasta: req.query.hasta || undefined
  });
  return paginated(res, result.rows, paging.page, paging.limit, result.total);
}
export async function search(req, res) { return list(req, res); }
export async function detail(req, res) {
  const purchase = await service.detail(req.params.id);
  if (!canViewProductCosts(req)) {
    purchase.productos = purchase.productos.map(({ costo_unitario, subtotal, ...line }) => line);
  }
  return success(res, purchase);
}
export async function create(req, res) {
  const purchase = await service.create(req.body, userId(req));
  if (!canViewProductCosts(req)) {
    purchase.productos = purchase.productos.map(({ costo_unitario, subtotal, ...line }) => line);
  }
  return success(res, purchase, 201);
}
export async function annul(req, res) {
  return success(res, await service.annul(req.params.id, req.body, userId(req)));
}
export async function pdf(req, res) {
  const { purchase, lines } = await service.document(req.params.id);
  const rows = [
    `Codigo: ${purchase.codigo}`,
    `Fecha de compra: ${purchase.fecha_compra}`,
    `Proveedor: ${purchase.razon_social} (${purchase.nit})`,
    `Metodo de pago: ${purchase.metodo_pago}`,
    `Estado: ${purchase.estado}`,
    '',
    canViewProductCosts(req) ? 'Producto | Cantidad | Costo unitario | Subtotal' : 'Producto | Cantidad',
    ...lines.map((line) => canViewProductCosts(req)
      ? `${line.codigo} ${line.producto} | ${line.cantidad} | ${line.costo_unitario} | ${line.subtotal}`
      : `${line.codigo} ${line.producto} | ${line.cantidad}`),
    '',
    `Total: ${purchase.total}`
  ];
  return sendPdf(res, `${purchase.codigo}.pdf`, createPdf(`Compra ${purchase.codigo}`, rows));
}
export async function monthlyPdf(req, res) {
  if (req.query.formato && req.query.formato !== 'pdf') {
    throw badRequest('formato debe ser pdf');
  }
  const report = await service.monthlyReport(req.query.mes);
  const rows = [
    `Periodo: ${report.desde} a ${report.hasta}`,
    '',
    'Codigo | Fecha | Proveedor | Total | Estado',
    ...report.rows.map((row) => `${row.codigo} | ${row.fecha_compra} | ${row.proveedor} | ${row.total} | ${row.estado}`),
    '',
    `Total compras: ${report.total}`
  ];
  return sendPdf(res, `compras-${req.query.mes}.pdf`, createPdf('Reporte mensual de compras', rows));
}
