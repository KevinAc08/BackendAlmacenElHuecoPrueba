import * as service from './categorias.service.js';
import { paginated, pagination, success } from '../../utils/response.js';
import { badRequest } from '../../utils/errors.js';

const userId = (req) => Number(req.user.id_usuario || req.user.id);

export async function list(req, res) {
  const page = pagination(req.query);
  if (!page) throw badRequest('page debe ser >= 1 y limit debe estar entre 1 y 100');
  if (req.query.estado && !['activa', 'inactiva'].includes(req.query.estado)) {
    throw badRequest('El estado de categoría no es válido');
  }
  const result = await service.list({ ...page, estado: req.query.estado, q: req.query.q });
  return paginated(res, result.rows, page.page, page.limit, result.total);
}
export async function detail(req, res) { return success(res, await service.detail(req.params.id)); }
export async function create(req, res) { return success(res, await service.create(req.body), 201); }
export async function patch(req, res) {
  return success(res, await service.patchDescription(req.params.id, req.body, userId(req)));
}
export async function update(req, res) { return success(res, await service.update(req.params.id, req.body, userId(req))); }
export async function restore(req, res) {
  return success(res, await service.restore(req.params.id, req.params.historyId, userId(req)));
}
export async function setState(req, res) { return success(res, await service.setState(req.params.id, req.body.estado)); }
export async function remove(req, res) {
  await service.remove(req.params.id, userId(req));
  return res.status(204).end();
}
export async function history(req, res) { return success(res, await service.history(req.params.id)); }
