import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { mkdir } from 'node:fs/promises';
import { config } from './config/env.js';
import { uploadDirectory } from './config/paths.js';
import categoriasRoutes from './modules/categorias/categorias.routes.js';
import productosRoutes from './modules/productos/productos.routes.js';
import proveedoresRoutes from './modules/proveedores/proveedores.routes.js';
import comprasRoutes from './modules/compras/compras.routes.js';
import indicadoresRoutes from './modules/indicadores/indicadores.routes.js';
import * as productsController from './modules/productos/productos.controller.js';
import { authenticate, authorize, publicOrAuthenticated } from './middleware/auth.js';
import { asyncHandler } from './utils/async-handler.js';
import { notFoundHandler, errorHandler } from './middleware/errors.js';
import { monthlyPdf } from './modules/compras/compras.controller.js';

export async function createApp() {
  const app = express();
  await mkdir(uploadDirectory, { recursive: true });
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({
    origin: config.corsOrigin.split(',').map((origin) => origin.trim()),
    credentials: true
  }));
  app.use(express.json({ limit: '2mb' }));
  app.use('/uploads', express.static(uploadDirectory, { dotfiles: 'deny' }));
  app.get('/health', (_req, res) => res.json({ ok: true, service: 'backend-almacen-el-hueco' }));

  const api = '/api/v1';
  app.use(`${api}/categorias`, categoriasRoutes);
  app.use(`${api}/productos`, productosRoutes);
  app.get(`${api}/catalogo`, publicOrAuthenticated, asyncHandler(productsController.catalog));
  app.use(`${api}/proveedores`, proveedoresRoutes);
  app.use(`${api}/compras`, comprasRoutes);
  app.get(`${api}/reportes/compras`, authenticate, authorize('compras_ver'), asyncHandler(monthlyPdf));
  app.use(`${api}/indicadores`, indicadoresRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
