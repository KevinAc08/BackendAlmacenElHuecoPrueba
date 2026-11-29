import { Router } from 'express';
import * as controller from './categorias.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/async-handler.js';

const router = Router();
const secured = (permission, handler) => [authenticate, authorize(permission), asyncHandler(handler)];

router.post('/', ...secured('categorias_crear', controller.create));
router.get('/', ...secured('categorias_ver', controller.list));
router.get('/buscar', ...secured('categorias_ver', controller.list));
router.get('/:id/historial', ...secured('categorias_ver', controller.history));
router.post('/:id/historial/:historyId/restauracion', ...secured('categorias_editar', controller.restore));
router.get('/:id', ...secured('categorias_ver', controller.detail));
router.patch('/:id', ...secured('categorias_editar', controller.patch));
router.put('/:id', ...secured('categorias_editar', controller.update));
router.patch('/:id/estado', ...secured('categorias_estado', controller.setState));
router.delete('/:id', ...secured('categorias_eliminar', controller.remove));

export default router;
