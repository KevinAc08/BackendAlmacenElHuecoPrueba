import { Router } from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { uploadDirectory } from '../../config/paths.js';
import * as controller from './productos.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/async-handler.js';
import { AppError } from '../../utils/errors.js';

const router = Router();
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (_req, file, callback) => {
      const extension = file.mimetype === 'image/jpeg' ? '.jpg' : file.mimetype === 'image/png' ? '.png' : '.webp';
      callback(null, `${randomUUID()}${extension}`);
    }
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return callback(new AppError(422, 'VALIDATION_ERROR', 'Solo se permiten imágenes JPG, PNG o WEBP'));
    }
    return callback(null, true);
  }
});
const secured = (permission, ...handlers) => [
  authenticate,
  authorize(permission),
  ...handlers.slice(0, -1),
  asyncHandler(handlers[handlers.length - 1])
];

router.post('/', ...secured('productos_crear', controller.create));
router.post('/:id/imagenes', ...secured('productos_imagenes', upload.single('imagen'), controller.addImage));
router.put('/:id', ...secured('productos_editar', controller.update));
router.patch('/:id/estado', ...secured('productos_estado', controller.setState));
router.get('/sin-ventas', ...secured('productos_ver', controller.noSales));
router.get('/', ...secured('productos_ver', controller.list));
router.get('/buscar', ...secured('productos_ver', controller.search));
router.get('/:id/comportamiento', ...secured('productos_ver', controller.behavior));
router.get('/:id/movimientos', ...secured('productos_ver', controller.movements));
router.post('/:id/ajustes', ...secured('productos_ajustar', controller.adjust));
router.get('/existencias-bajas', ...secured('productos_ver', controller.lowStock));
router.get('/:id', ...secured('productos_ver', controller.detail));
router.delete('/:id', ...secured('productos_eliminar', controller.remove));

export default router;
