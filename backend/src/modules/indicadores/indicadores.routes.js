import { Router } from 'express';
import * as controller from './indicadores.controller.js';
import { authenticate, roleName } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { AppError } from '../../utils/errors.js';

const router = Router();
function administratorOnly(req, _res, next) {
  if (['admin', 'administrador'].includes(roleName(req.user))) return next();
  return next(new AppError(403, 'FORBIDDEN', 'Acceso denegado'));
}
const admin = (handler) => [authenticate, administratorOnly, asyncHandler(handler)];

router.get('/ventas-comparativo', ...admin(controller.salesComparative));
router.get('/pareto-productos', ...admin(controller.pareto));
router.get('/ventas-categoria', ...admin(controller.categorySales));
router.get('/compras-ganancias', ...admin(controller.purchasesAndProfit));
export default router;
