import { Router } from 'express';
import * as controller from './proveedores.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/async-handler.js';

const router = Router();
const secured = (permission, handler) => [authenticate, authorize(permission), asyncHandler(handler)];

router.post('/', ...secured('proveedores_crear', controller.create));
router.get('/', ...secured('proveedores_ver', controller.list));
router.get('/buscar', ...secured('proveedores_ver', controller.search));
router.get('/:id', ...secured('proveedores_ver', controller.detail));
router.put('/:id', ...secured('proveedores_editar', controller.update));
router.patch('/:id/estado', ...secured('proveedores_estado', controller.setState));
router.delete('/:id', ...secured('proveedores_eliminar', controller.remove));

export default router;
