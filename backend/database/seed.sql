USE almacen_el_hueco;

INSERT IGNORE INTO categorias (id_categoria, nombre, descripcion, id_categoria_padre, estado) VALUES
  (1, 'Dama', 'Ropa femenina', NULL, 'activa'),
  (2, 'Jeans', 'Jeans para dama', 1, 'activa'),
  (3, 'Hombre', 'Ropa masculina', NULL, 'activa'),
  (4, 'Camisas', 'Camisas para hombre', 3, 'activa'),
  (5, 'Accesorios', 'Accesorios de moda', NULL, 'activa');

INSERT IGNORE INTO proveedores
  (id_proveedor, nit, razon_social, regimen, ciudad, ubicacion, direccion,
   nombre_contacto, apellido_contacto, tipo_documento_contacto, documento_contacto,
   correo, telefono, categoria_productos, acepta_tratamiento_datos, estado)
VALUES
  (1, '900000001-1', 'Textiles Andinos Demo', 'responsable_iva', 'Medellin', 'El Hueco', 'Calle 1 # 1-01',
   'Ana', 'Demo', 'CC', '100000001', 'proveedor1@example.invalid', '3000000001', 'Jeans', TRUE, 'activo'),
  (2, '900000002-2', 'Confecciones Centro Demo', 'no_responsable_iva', 'Medellin', 'El Hueco', 'Calle 2 # 2-02',
   'Luis', 'Demo', 'CC', '100000002', 'proveedor2@example.invalid', '3000000002', 'Camisas', TRUE, 'activo'),
  (3, '900000003-3', 'Moda Urbana Demo', 'responsable_iva', 'Itagui', 'Centro', 'Carrera 3 # 3-03',
   'Marta', 'Demo', 'CE', '200000003', 'proveedor3@example.invalid', '3000000003', 'Jeans', TRUE, 'activo'),
  (4, '900000004-4', 'Distribuciones Norte Demo', 'no_responsable_iva', 'Medellin', 'El Hueco', 'Calle 4 # 4-04',
   'Carlos', 'Demo', 'CC', '100000004', 'proveedor4@example.invalid', '3000000004', 'Accesorios', TRUE, 'activo'),
  (5, '900000005-5', 'Ropa Mayorista Demo', 'responsable_iva', 'Bello', 'Centro', 'Carrera 5 # 5-05',
   'Sara', 'Demo', 'CC', '100000005', 'proveedor5@example.invalid', '3000000005', 'Camisas', TRUE, 'activo');

INSERT IGNORE INTO productos
  (id_producto, codigo, referencia, nombre, descripcion, id_categoria, talla, color,
   costo_promedio, precio_mayorista, precio_detal, stock, stock_reservado, stock_minimo, estado)
VALUES
  (1, 'JSD-2045-30-AZ', 'JSD-2045', 'Jean slim dama', 'Jean azul clasico', 2, '30', 'Azul',
   40000, 48000, 50000, 9, 0, 5, 'activo'),
  (2, 'CAM-1001-M-BL', 'CAM-1001', 'Camisa formal hombre', 'Camisa blanca manga larga', 4, 'M', 'Blanco',
   30000, 36000, 37500, 7, 0, 5, 'activo'),
  (3, 'JSD-2100-32-NG', 'JSD-2100', 'Jean recto dama', 'Jean negro tiro alto', 2, '32', 'Negro',
   42000, 50400, 52500, 4, 0, 5, 'activo'),
  (4, 'CAM-1020-L-AZ', 'CAM-1020', 'Camisa casual hombre', 'Camisa azul de algodon', 4, 'L', 'Azul',
   28000, 33600, 35000, 11, 0, 5, 'activo'),
  (5, 'ACC-0005-U-DO', 'ACC-0005', 'Cinturon clasico', 'Cinturon sintetico', 5, 'U', 'Cafe',
   12000, 14400, 15000, 3, 0, 3, 'activo');

INSERT IGNORE INTO compras
  (id_compra, codigo, id_proveedor, metodo_pago, fecha_compra, total, estado, id_usuario)
VALUES
  (1, 'COMP-00000001', 1, 'transferencia', '2026-07-12', 400000, 'registrada', 1),
  (2, 'COMP-00000002', 2, 'efectivo', '2026-08-15', 240000, 'registrada', 1),
  (3, 'COMP-00000003', 3, 'transferencia', '2026-09-10', 210000, 'registrada', 1),
  (4, 'COMP-00000004', 4, 'credito_proveedor', '2026-10-18', 336000, 'registrada', 1),
  (5, 'COMP-00000005', 5, 'efectivo', '2026-11-20', 48000, 'registrada', 1);

INSERT IGNORE INTO compra_detalles
  (id_detalle, id_compra, id_producto, cantidad, costo_unitario, subtotal)
VALUES
  (1, 1, 1, 10, 40000, 400000),
  (2, 2, 2, 8, 30000, 240000),
  (3, 3, 3, 5, 42000, 210000),
  (4, 4, 4, 12, 28000, 336000),
  (5, 5, 5, 4, 12000, 48000);

INSERT IGNORE INTO ventas (id_venta, codigo, id_vendedor, fecha, total, estado) VALUES
  (1, 'VEN-DEMO-0001', 1, '2026-07-20 12:00:00', 50000, 'confirmada'),
  (2, 'VEN-DEMO-0002', 1, '2026-08-21 12:00:00', 37500, 'confirmada'),
  (3, 'VEN-DEMO-0003', 1, '2026-09-18 12:00:00', 52500, 'confirmada'),
  (4, 'VEN-DEMO-0004', 1, '2026-10-22 12:00:00', 35000, 'confirmada'),
  (5, 'VEN-DEMO-0005', 1, '2026-11-25 12:00:00', 15000, 'confirmada');

INSERT IGNORE INTO venta_detalles
  (id_detalle, id_venta, id_producto, cantidad, precio_unitario, costo_unitario, subtotal)
VALUES
  (1, 1, 1, 1, 50000, 40000, 50000),
  (2, 2, 2, 1, 37500, 30000, 37500),
  (3, 3, 3, 1, 52500, 42000, 52500),
  (4, 4, 4, 1, 35000, 28000, 35000),
  (5, 5, 5, 1, 15000, 12000, 15000);

INSERT IGNORE INTO movimientos_inventario
  (id_movimiento, id_producto, tipo, cantidad, stock_resultante, referencia_documento, id_usuario, fecha, observacion)
VALUES
  (1, 1, 'compra', 10, 10, 'COMP-1', 1, '2026-07-12 10:00:00', 'Compra demo'),
  (2, 2, 'compra', 8, 8, 'COMP-2', 1, '2026-08-15 10:00:00', 'Compra demo'),
  (3, 3, 'compra', 5, 5, 'COMP-3', 1, '2026-09-10 10:00:00', 'Compra demo'),
  (4, 4, 'compra', 12, 12, 'COMP-4', 1, '2026-10-18 10:00:00', 'Compra demo'),
  (5, 5, 'compra', 4, 4, 'COMP-5', 1, '2026-11-20 10:00:00', 'Compra demo'),
  (6, 1, 'venta', -1, 9, 'VEN-DEMO-0001', 1, '2026-07-20 12:00:00', 'Venta demo'),
  (7, 2, 'venta', -1, 7, 'VEN-DEMO-0002', 1, '2026-08-21 12:00:00', 'Venta demo'),
  (8, 3, 'venta', -1, 4, 'VEN-DEMO-0003', 1, '2026-09-18 12:00:00', 'Venta demo'),
  (9, 4, 'venta', -1, 11, 'VEN-DEMO-0004', 1, '2026-10-22 12:00:00', 'Venta demo'),
  (10, 5, 'venta', -1, 3, 'VEN-DEMO-0005', 1, '2026-11-25 12:00:00', 'Venta demo');

UPDATE secuencias_documento SET ultimo_numero = GREATEST(ultimo_numero, 5) WHERE tipo = 'COMP';
