import * as service from './proveedores.service.js';
import { AppError, badRequest } from '../../utils/errors.js';
import { paginated, pagination, success } from '../../utils/response.js';
import { roleName } from '../../middleware/auth.js';
import { requireFields } from '../../utils/validation.js';

const userId = (req) => Number(req.user.id_usuario || req.user.id);

export async function list(req, res) {
  const page = pagination(req.query);
  if (!page) throw badRequest('page debe ser >= 1 y limit debe estar entre 1 y 100');
  const estado = req.query.estado || 'activo';
  if (!['activo', 'inactivo'].includes(estado)) throw badRequest('El estado no es válido');
  if (estado === 'inactivo' && !['admin', 'administrador'].includes(roleName(req.user))) {
    throw new AppError(403, 'FORBIDDEN', 'Acceso denegado');
  }
  const result = await service.list({ ...page, estado, q: String(req.query.q || '').trim() || undefined });
  return paginated(res, result.rows, page.page, page.limit, result.total);
}
export async function search(req, res) { return list(req, res); }
export async function detail(req, res) { return success(res, await service.detail(req.params.id)); }
export async function create(req, res) { return success(res, await service.create(req.body), 201); }
export async function update(req, res) { return success(res, await service.update(req.params.id, req.body)); }
export async function setState(req, res) {
  requireFields(req.body, ['estado']);
  return success(res, await service.setState(req.params.id, req.body.estado));
}
export async function remove(req, res) {
  await service.remove(req.params.id, userId(req));
  return res.status(204).end();
}
