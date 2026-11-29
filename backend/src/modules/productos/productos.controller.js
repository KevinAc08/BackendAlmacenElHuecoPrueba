import * as service from './productos.service.js';
import { badRequest } from '../../utils/errors.js';
import { paginated, pagination, success } from '../../utils/response.js';
import { permissionNames, roleName } from '../../middleware/auth.js';
import { validDate } from '../../utils/validation.js';

const userId = (req) => Number(req.user.id_usuario || req.user.id);
const hasCostsPermission = (req) => {
  const permissions = permissionNames(req.user);
  const role = roleName(req.user);
  return ['admin', 'administrador'].includes(role) || permissions.includes('*') || permissions.includes('productos_ver_costos');
};

function stripCosts(product, canView) {
  if (!canView) {
    const { costo_promedio, ...publicProduct } = product;
    return publicProduct;
  }
  return product;
}

function parsePage(req) {
  const page = pagination(req.query);
  if (!page) throw badRequest('page debe ser >= 1 y limit debe estar entre 1 y 100');
  return page;
}

export async function list(req, res) {
  const page = parsePage(req);
  if (req.query.estado && !['activo', 'inactivo'].includes(req.query.estado)) {
    throw badRequest('El estado del producto no es válido');
  }
  if (req.query.categoria && !/^\d+$/.test(String(req.query.categoria))) {
    throw badRequest('categoria debe ser un identificador entero positivo');
  }
  const result = await service.list({
    ...page,
    categoria: req.query.categoria || undefined,
    estado: req.query.estado || undefined,
    q: String(req.query.q || '').trim() || undefined
  });
  return paginated(res, result.rows.map((row) => stripCosts(row, hasCostsPermission(req))), page.page, page.limit, result.total);
}
export async function search(req, res) { return list(req, res); }
export async function detail(req, res) {
  return success(res, stripCosts(await service.detail(req.params.id), hasCostsPermission(req)));
}
export async function create(req, res) {
  return success(res, stripCosts(await service.create(req.body, userId(req)), hasCostsPermission(req)), 201);
}
export async function update(req, res) {
  return success(res, stripCosts(await service.update(req.params.id, req.body, userId(req)), hasCostsPermission(req)));
}
export async function setState(req, res) {
  return success(res, stripCosts(await service.setState(req.params.id, req.body, userId(req)), hasCostsPermission(req)));
}
export async function addImage(req, res) {
  return success(res, await service.addImage(req.params.id, req.file, req.body), 201);
}
export async function noSales(req, res) {
  const page = parsePage(req);
  const months = Number(req.query.meses || 6);
  if (!Number.isInteger(months) || months < 1 || months > 60) throw badRequest('meses debe estar entre 1 y 60');
  const result = await service.noSales({ ...page, meses: months, estado: 'activo' });
  return paginated(res, result.rows.map((row) => stripCosts(row, hasCostsPermission(req))), page.page, page.limit, result.total);
}
export async function lowStock(req, res) {
  const page = parsePage(req);
  const result = await service.lowStock(page);
  return paginated(res, result.rows, page.page, page.limit, result.total);
}
export async function adjust(req, res) {
  return success(res, stripCosts(await service.adjust(req.params.id, req.body, userId(req)), hasCostsPermission(req)));
}
export async function movements(req, res) {
  const page = parsePage(req);
  if (req.query.desde) validDate(req.query.desde, 'desde', true);
  if (req.query.hasta) validDate(req.query.hasta, 'hasta', true);
  if (req.query.desde && req.query.hasta && req.query.desde > req.query.hasta) {
    throw badRequest('desde no puede ser posterior a hasta');
  }
  const result = await service.movements(req.params.id, {
    ...page,
    desde: req.query.desde || undefined,
    hasta: req.query.hasta || undefined
  });
  return paginated(res, result.rows, page.page, page.limit, result.total);
}
export async function behavior(req, res) {
  const page = parsePage(req);
  const data = await service.behavior(req.params.id, {
    ...page,
    desde: req.query.desde,
    hasta: req.query.hasta
  });
  return success(res, data, 200, { page: page.page, limit: page.limit, total: data.total_movimientos });
}
export async function remove(req, res) {
  await service.remove(req.params.id, userId(req));
  return res.status(204).end();
}
export async function catalog(req, res) {
  const page = parsePage(req);
  const tipoCliente = req.user?.tipo_cliente === 'mayorista' || req.user?.tipoCliente === 'mayorista'
    ? 'mayorista'
    : 'detal';
  const result = await service.catalog({
    ...page,
    categoria: req.query.categoria || undefined,
    talla: req.query.talla || undefined,
    color: req.query.color || undefined,
    q: String(req.query.q || '').trim() || undefined,
    tipoCliente
  });
  return paginated(res, result.rows, page.page, page.limit, result.total);
}
