import { Router } from 'express';
import * as controller from './compras.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/async-handler.js';

const router = Router();
const secured = (permission, handler) => [authenticate, authorize(permission), asyncHandler(handler)];

router.post('/', ...secured('compras_crear', controller.create));
router.get('/', ...secured('compras_ver', controller.list));
router.get('/buscar', ...secured('compras_ver', controller.search));
router.get('/:id/pdf', ...secured('compras_ver', controller.pdf));
router.get('/:id', ...secured('compras_ver', controller.detail));
router.patch('/:id/anulacion', ...secured('compras_anular', controller.annul));
export default router;
