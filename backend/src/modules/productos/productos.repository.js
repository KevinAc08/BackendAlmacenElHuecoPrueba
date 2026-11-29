import { pool } from '../../config/db.js';

export async function findById(id, db = pool, lock = false) {
  const [rows] = await db.execute(
    `SELECT p.*, c.nombre AS categoria
     FROM productos p JOIN categorias c ON c.id_categoria = p.id_categoria
     WHERE p.id_producto = ? ${lock ? 'FOR UPDATE' : ''}`,
    [id]
  );
  return rows[0] || null;
}

export async function list({ offset, limit, categoria, estado, q, sinVentasMeses }, db = pool) {
  const filters = [];
  const values = [];
  if (categoria) { filters.push('p.id_categoria = ?'); values.push(categoria); }
  if (estado) { filters.push('p.estado = ?'); values.push(estado); }
  if (q) {
    filters.push('(CAST(p.id_producto AS CHAR) = ? OR LOWER(p.codigo) LIKE LOWER(?) OR LOWER(p.nombre) LIKE LOWER(?) OR LOWER(COALESCE(p.descripcion, \'\')) LIKE LOWER(?))');
    values.push(q, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (sinVentasMeses) {
    filters.push(`NOT EXISTS (
      SELECT 1 FROM venta_detalles vd JOIN ventas v ON v.id_venta = vd.id_venta
      WHERE vd.id_producto = p.id_producto AND v.estado = 'confirmada'
        AND v.fecha >= DATE_SUB(CURDATE(), INTERVAL ? MONTH)
    )`);
    values.push(sinVentasMeses);
  }
  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const [rows] = await db.execute(
    `SELECT p.*, c.nombre AS categoria, (p.stock - p.stock_reservado) AS existencia_disponible
     FROM productos p JOIN categorias c ON c.id_categoria = p.id_categoria
     ${where} ORDER BY p.nombre ASC LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );
  const [count] = await db.execute(`SELECT COUNT(*) AS total FROM productos p ${where}`, values);
  return { rows, total: count[0].total };
}

export async function images(id, db = pool) {
  const [rows] = await db.execute('SELECT * FROM imagenes_producto WHERE id_producto = ? ORDER BY orden, id_imagen', [id]);
  return rows;
}

export async function create(data, db = pool) {
  const [result] = await db.execute(
    `INSERT INTO productos
     (codigo, referencia, nombre, descripcion, id_categoria, talla, color, costo_promedio,
      precio_mayorista, precio_detal, stock, stock_reservado, stock_minimo, estado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'activo')`,
    [data.codigo, data.referencia, data.nombre, data.descripcion, data.id_categoria, data.talla,
      data.color, data.costo, data.precio_mayorista, data.precio_detal, data.stock, data.stock_minimo]
  );
  return result.insertId;
}

export async function update(id, data, db = pool) {
  await db.execute(
    `UPDATE productos SET referencia = ?, nombre = ?, descripcion = ?, id_categoria = ?,
      talla = ?, color = ?, costo_promedio = ?, precio_mayorista = ?, precio_detal = ?, stock_minimo = ?
     WHERE id_producto = ?`,
    [data.referencia, data.nombre, data.descripcion, data.id_categoria, data.talla, data.color,
      data.costo, data.precio_mayorista, data.precio_detal, data.stock_minimo, id]
  );
}

export async function addPriceHistory(id, product, userId, db = pool) {
  await db.execute(
    `INSERT INTO historial_productos
     (id_producto, costo_anterior, precio_mayorista_anterior, precio_detal_anterior, id_usuario)
     VALUES (?, ?, ?, ?, ?)`,
    [id, product.costo_promedio, product.precio_mayorista, product.precio_detal, userId]
  );
}

export async function setState(id, product, state, reason, userId, db = pool) {
  await db.execute('UPDATE productos SET estado = ?, motivo_inactivacion = ? WHERE id_producto = ?', [state, reason, id]);
  await db.execute(
    `INSERT INTO historial_estado_productos
     (id_producto, estado_anterior, estado_nuevo, motivo, id_usuario) VALUES (?, ?, ?, ?, ?)`,
    [id, product.estado, state, reason, userId]
  );
}

export async function addImage(id, url, order, db = pool) {
  const [result] = await db.execute(
    'INSERT INTO imagenes_producto (id_producto, url, orden) VALUES (?, ?, ?)',
    [id, url, order]
  );
  return result.insertId;
}

export async function imageCount(id, db = pool) {
  const [rows] = await db.execute('SELECT COUNT(*) AS total FROM imagenes_producto WHERE id_producto = ?', [id]);
  return Number(rows[0].total);
}

export async function addMovement(id, type, quantity, stock, reference, userId, observation, db = pool) {
  await db.execute(
    `INSERT INTO movimientos_inventario
     (id_producto, tipo, cantidad, stock_resultante, referencia_documento, id_usuario, observacion)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, type, quantity, stock, reference, userId, observation]
  );
}

export async function updateStock(id, stock, db = pool) {
  await db.execute('UPDATE productos SET stock = ? WHERE id_producto = ?', [stock, id]);
}

export async function lowStock({ offset, limit }, db = pool) {
  const [rows] = await db.execute(
    `SELECT p.id_producto, p.codigo, p.nombre, p.stock - p.stock_reservado AS existencia_disponible,
      p.stock_minimo, c.nombre AS categoria,
      (SELECT pr.razon_social FROM compra_detalles cd JOIN compras co ON co.id_compra = cd.id_compra
        JOIN proveedores pr ON pr.id_proveedor = co.id_proveedor
        WHERE cd.id_producto = p.id_producto AND co.estado = 'registrada'
        ORDER BY co.fecha_compra DESC LIMIT 1) AS ultimo_proveedor,
      (SELECT co.fecha_compra FROM compra_detalles cd JOIN compras co ON co.id_compra = cd.id_compra
        WHERE cd.id_producto = p.id_producto AND co.estado = 'registrada'
        ORDER BY co.fecha_compra DESC LIMIT 1) AS ultima_fecha_compra
     FROM productos p JOIN categorias c ON c.id_categoria = p.id_categoria
     WHERE p.estado = 'activo' AND p.stock - p.stock_reservado <= p.stock_minimo
     ORDER BY (p.stock - p.stock_reservado) ASC, p.nombre LIMIT ? OFFSET ?`,
    [limit, offset]
  );
  const [count] = await db.execute(
    `SELECT COUNT(*) AS total FROM productos WHERE estado = 'activo' AND stock - stock_reservado <= stock_minimo`
  );
  return { rows, total: count[0].total };
}

export async function movements(id, { offset, limit, desde, hasta }, db = pool) {
  const filters = ['id_producto = ?'];
  const values = [id];
  if (desde) { filters.push('fecha >= ?'); values.push(`${desde} 00:00:00`); }
  if (hasta) { filters.push('fecha <= ?'); values.push(`${hasta} 23:59:59`); }
  const where = filters.join(' AND ');
  const [rows] = await db.execute(
    `SELECT * FROM movimientos_inventario WHERE ${where} ORDER BY fecha DESC LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );
  const [count] = await db.execute(`SELECT COUNT(*) AS total FROM movimientos_inventario WHERE ${where}`, values);
  return { rows, total: count[0].total };
}

export async function behavior(id, { desde, hasta, offset, limit }, db = pool) {
  const [sales] = await db.execute(
    `SELECT DATE_FORMAT(v.fecha, '%x-%v') AS semana, SUM(vd.cantidad) AS unidades_vendidas
     FROM venta_detalles vd JOIN ventas v ON v.id_venta = vd.id_venta
     WHERE vd.id_producto = ? AND v.estado = 'confirmada' AND DATE(v.fecha) BETWEEN ? AND ?
     GROUP BY DATE_FORMAT(v.fecha, '%x-%v') ORDER BY semana`,
    [id, desde, hasta]
  );
  const [movementRows] = await db.execute(
    `SELECT * FROM movimientos_inventario WHERE id_producto = ? AND DATE(fecha) BETWEEN ? AND ?
     ORDER BY fecha DESC LIMIT ? OFFSET ?`,
    [id, desde, hasta, limit, offset]
  );
  const [stateRows] = await db.execute(
    `SELECT * FROM historial_estado_productos WHERE id_producto = ? AND DATE(fecha) BETWEEN ? AND ?
     ORDER BY fecha DESC`,
    [id, desde, hasta]
  );
  const [count] = await db.execute(
    `SELECT COUNT(*) AS total FROM movimientos_inventario
     WHERE id_producto = ? AND DATE(fecha) BETWEEN ? AND ?`,
    [id, desde, hasta]
  );
  return { ventas_semanales: sales, movimientos: movementRows, historial_estado: stateRows, total_movimientos: count[0].total };
}

export async function catalog({ offset, limit, categoria, talla, color, q, tipoCliente }, db = pool) {
  const filters = ["p.estado = 'activo'"];
  const values = [];
  if (categoria) { filters.push('p.id_categoria = ?'); values.push(categoria); }
  if (talla) { filters.push('p.talla = ?'); values.push(talla); }
  if (color) { filters.push('p.color = ?'); values.push(color); }
  if (q) {
    filters.push('(LOWER(p.nombre) LIKE LOWER(?) OR LOWER(p.codigo) LIKE LOWER(?) OR LOWER(COALESCE(p.descripcion, \'\')) LIKE LOWER(?))');
    values.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  const where = filters.join(' AND ');
  const price = tipoCliente === 'mayorista' ? 'p.precio_mayorista' : 'p.precio_detal';
  const [rows] = await db.execute(
    `SELECT p.id_producto, p.codigo, p.nombre, p.descripcion, p.talla, p.color,
      ${price} AS precio, (p.stock - p.stock_reservado) AS existencia_disponible,
      CASE WHEN p.stock - p.stock_reservado <= 0 THEN 'Agotado' ELSE 'Disponible' END AS disponibilidad,
      c.nombre AS categoria,
      (SELECT i.url FROM imagenes_producto i WHERE i.id_producto = p.id_producto ORDER BY i.orden LIMIT 1) AS imagen
     FROM productos p JOIN categorias c ON c.id_categoria = p.id_categoria
     WHERE ${where} ORDER BY p.nombre LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );
  const [count] = await db.execute(`SELECT COUNT(*) AS total FROM productos p WHERE ${where}`, values);
  return { rows, total: count[0].total };
}

export async function hasTransactions(id, db = pool) {
  const [rows] = await db.execute(
    `SELECT
      (SELECT COUNT(*) FROM compra_detalles WHERE id_producto = ?) +
      (SELECT COUNT(*) FROM venta_detalles WHERE id_producto = ?) AS total`,
    [id, id]
  );
  let total = Number(rows[0].total);
  const [tables] = await db.execute(
    `SELECT COUNT(*) AS total FROM information_schema.tables
     WHERE table_schema = DATABASE() AND table_name = 'pedido_detalles'`
  );
  if (Number(tables[0].total) > 0) {
    const [orders] = await db.execute('SELECT COUNT(*) AS total FROM pedido_detalles WHERE id_producto = ?', [id]);
    total += Number(orders[0].total);
  }
  return total > 0;
}

export async function remove(id, db = pool) {
  await db.execute('DELETE FROM productos WHERE id_producto = ?', [id]);
}

export async function auditDeletion(product, userId, db = pool) {
  await db.execute(
    'INSERT INTO eliminaciones_productos (id_producto, codigo, nombre, id_usuario) VALUES (?, ?, ?, ?)',
    [product.id_producto, product.codigo, product.nombre, userId]
  );
}
