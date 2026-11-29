CREATE DATABASE IF NOT EXISTS almacen_el_hueco
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE almacen_el_hueco;

CREATE TABLE IF NOT EXISTS categorias (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL UNIQUE,
  descripcion VARCHAR(200) NULL,
  id_categoria_padre INT NULL,
  estado ENUM('activa', 'inactiva') NOT NULL DEFAULT 'activa',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_categoria_padre FOREIGN KEY (id_categoria_padre)
    REFERENCES categorias(id_categoria) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS historial_categorias (
  id_historial INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria INT NOT NULL,
  nombre_anterior VARCHAR(60) NOT NULL,
  descripcion_anterior VARCHAR(200) NULL,
  id_categoria_padre_anterior INT NULL,
  id_usuario INT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_historial_categoria FOREIGN KEY (id_categoria)
    REFERENCES categorias(id_categoria) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS eliminaciones_categorias (
  id_eliminacion INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria INT NOT NULL,
  nombre VARCHAR(60) NOT NULL,
  id_usuario INT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS proveedores (
  id_proveedor INT AUTO_INCREMENT PRIMARY KEY,
  nit VARCHAR(15) NOT NULL UNIQUE,
  razon_social VARCHAR(100) NOT NULL,
  regimen ENUM('responsable_iva', 'no_responsable_iva') NOT NULL,
  ciudad VARCHAR(60) NULL,
  ubicacion VARCHAR(100) NULL,
  direccion VARCHAR(120) NULL,
  nombre_contacto VARCHAR(50) NULL,
  apellido_contacto VARCHAR(50) NULL,
  tipo_documento_contacto ENUM('CC', 'CE') NULL,
  documento_contacto VARCHAR(15) NULL UNIQUE,
  correo VARCHAR(100) NULL,
  telefono VARCHAR(10) NULL,
  categoria_productos VARCHAR(60) NULL,
  acepta_tratamiento_datos BOOLEAN NOT NULL DEFAULT FALSE,
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS eliminaciones_proveedores (
  id_eliminacion INT AUTO_INCREMENT PRIMARY KEY,
  id_proveedor INT NOT NULL,
  nit VARCHAR(15) NOT NULL,
  razon_social VARCHAR(100) NOT NULL,
  id_usuario INT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS productos (
  id_producto INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(20) NOT NULL UNIQUE,
  referencia VARCHAR(40) NULL,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(300) NULL,
  id_categoria INT NOT NULL,
  talla VARCHAR(10) NULL,
  color VARCHAR(30) NULL,
  costo_promedio DECIMAL(12,2) NOT NULL DEFAULT 0,
  precio_mayorista DECIMAL(12,2) NOT NULL DEFAULT 0,
  precio_detal DECIMAL(12,2) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  stock_reservado INT NOT NULL DEFAULT 0,
  stock_minimo INT NOT NULL DEFAULT 5,
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  motivo_inactivacion VARCHAR(150) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_producto_categoria FOREIGN KEY (id_categoria)
    REFERENCES categorias(id_categoria) ON DELETE RESTRICT,
  CONSTRAINT chk_producto_stock CHECK (stock >= 0 AND stock_reservado >= 0 AND stock_minimo >= 0)
);

CREATE TABLE IF NOT EXISTS imagenes_producto (
  id_imagen INT AUTO_INCREMENT PRIMARY KEY,
  id_producto INT NOT NULL,
  url VARCHAR(255) NOT NULL,
  orden TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_imagen_producto FOREIGN KEY (id_producto)
    REFERENCES productos(id_producto) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS historial_productos (
  id_historial INT AUTO_INCREMENT PRIMARY KEY,
  id_producto INT NOT NULL,
  costo_anterior DECIMAL(12,2) NOT NULL,
  precio_mayorista_anterior DECIMAL(12,2) NOT NULL,
  precio_detal_anterior DECIMAL(12,2) NOT NULL,
  id_usuario INT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_historial_producto FOREIGN KEY (id_producto)
    REFERENCES productos(id_producto) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS historial_estado_productos (
  id_historial INT AUTO_INCREMENT PRIMARY KEY,
  id_producto INT NOT NULL,
  estado_anterior ENUM('activo', 'inactivo') NOT NULL,
  estado_nuevo ENUM('activo', 'inactivo') NOT NULL,
  motivo VARCHAR(150) NULL,
  id_usuario INT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_historial_estado_producto FOREIGN KEY (id_producto)
    REFERENCES productos(id_producto) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS eliminaciones_productos (
  id_eliminacion INT AUTO_INCREMENT PRIMARY KEY,
  id_producto INT NOT NULL,
  codigo VARCHAR(20) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  id_usuario INT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS movimientos_inventario (
  id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
  id_producto INT NOT NULL,
  tipo ENUM('compra', 'venta', 'separacion', 'liberacion', 'anulacion', 'ajuste') NOT NULL,
  cantidad INT NOT NULL,
  stock_resultante INT NOT NULL,
  referencia_documento VARCHAR(30) NULL,
  id_usuario INT NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  observacion VARCHAR(200) NULL,
  CONSTRAINT fk_movimiento_producto FOREIGN KEY (id_producto)
    REFERENCES productos(id_producto) ON DELETE CASCADE,
  INDEX idx_movimiento_producto_fecha (id_producto, fecha)
);

CREATE TABLE IF NOT EXISTS parametros (
  clave VARCHAR(40) PRIMARY KEY,
  valor DECIMAL(5,2) NOT NULL
);

INSERT IGNORE INTO parametros (clave, valor) VALUES
  ('margen_mayorista', 20.00), ('margen_detal', 25.00), ('iva', 0.00);

CREATE TABLE IF NOT EXISTS secuencias_documento (
  tipo VARCHAR(10) PRIMARY KEY,
  ultimo_numero BIGINT UNSIGNED NOT NULL DEFAULT 0
);
INSERT IGNORE INTO secuencias_documento (tipo, ultimo_numero) VALUES ('COMP', 0);

CREATE TABLE IF NOT EXISTS compras (
  id_compra INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(20) NOT NULL UNIQUE,
  id_proveedor INT NOT NULL,
  metodo_pago ENUM('efectivo', 'transferencia', 'credito_proveedor') NOT NULL,
  fecha_compra DATE NOT NULL,
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total DECIMAL(14,2) NOT NULL,
  estado ENUM('registrada', 'anulada') NOT NULL DEFAULT 'registrada',
  motivo_anulacion VARCHAR(200) NULL,
  anulada_por INT NULL,
  fecha_anulacion DATETIME NULL,
  id_usuario INT NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_compra_proveedor FOREIGN KEY (id_proveedor)
    REFERENCES proveedores(id_proveedor) ON DELETE RESTRICT,
  INDEX idx_compra_fecha (fecha_compra),
  INDEX idx_compra_estado (estado)
);

CREATE TABLE IF NOT EXISTS compra_detalles (
  id_detalle INT AUTO_INCREMENT PRIMARY KEY,
  id_compra INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad INT NOT NULL,
  costo_unitario DECIMAL(12,2) NOT NULL,
  subtotal DECIMAL(14,2) NOT NULL,
  CONSTRAINT fk_detalle_compra FOREIGN KEY (id_compra)
    REFERENCES compras(id_compra) ON DELETE CASCADE,
  CONSTRAINT fk_detalle_producto FOREIGN KEY (id_producto)
    REFERENCES productos(id_producto) ON DELETE RESTRICT,
  UNIQUE KEY uq_compra_producto (id_compra, id_producto)
);

-- These two tables are the minimum sales read model consumed by the indicators.
-- The sales module can own/extend them when its implementation is integrated.
CREATE TABLE IF NOT EXISTS ventas (
  id_venta INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(20) NOT NULL UNIQUE,
  id_vendedor INT NOT NULL,
  fecha DATETIME NOT NULL,
  total DECIMAL(14,2) NOT NULL,
  estado ENUM('en_proceso', 'confirmada', 'anulada') NOT NULL,
  INDEX idx_venta_fecha_estado (fecha, estado),
  INDEX idx_venta_vendedor_fecha (id_vendedor, fecha)
);

CREATE TABLE IF NOT EXISTS venta_detalles (
  id_detalle INT AUTO_INCREMENT PRIMARY KEY,
  id_venta INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(12,2) NOT NULL,
  costo_unitario DECIMAL(12,2) NOT NULL DEFAULT 0,
  subtotal DECIMAL(14,2) NOT NULL,
  CONSTRAINT fk_venta_detalle_venta FOREIGN KEY (id_venta)
    REFERENCES ventas(id_venta) ON DELETE CASCADE,
  CONSTRAINT fk_venta_detalle_producto FOREIGN KEY (id_producto)
    REFERENCES productos(id_producto) ON DELETE RESTRICT
);
