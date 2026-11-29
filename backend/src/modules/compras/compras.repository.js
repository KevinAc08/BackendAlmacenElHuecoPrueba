import { pool } from '../../config/db.js';

export async function activeProvider(id, db = pool, lock = false) {
  const [rows] = await db.execute(
    `SELECT id_proveedor, estado FROM proveedores WHERE id_proveedor = ? ${lock ? 'FOR UPDATE' : ''}`,
    [id]
  );
  return rows[0] || null;
}

export async function findById(id, db = pool, lock = false) {
  const [rows] = await db.execute(
    `SELECT c.*, p.nit, p.razon_social, p.correo AS proveedor_correo
     FROM compras c JOIN proveedores p ON p.id_proveedor = c.id_proveedor
     WHERE c.id_compra = ? ${lock ? 'FOR UPDATE' : ''}`,
    [id]
  );
  return rows[0] || null;
}

export async function lines(id, db = pool) {
  const [rows] = await db.execute(
    `SELECT cd.*, p.codigo, p.nombre AS producto
     FROM compra_detalles cd JOIN productos p ON p.id_producto = cd.id_producto
     WHERE cd.id_compra = ? ORDER BY cd.id_detalle`,
    [id]
  );
  return rows;
}

export async function list({ offset, limit, estado, q, proveedor, desde, hasta }, db = pool) {
  const filters = [];
  const values = [];
  if (estado) { filters.push('c.estado = ?'); values.push(estado); }
  if (proveedor) { filters.push('c.id_proveedor = ?'); values.push(proveedor); }
  if (desde) { filters.push('c.fecha_compra >= ?'); values.push(desde); }
  if (hasta) { filters.push('c.fecha_compra <= ?'); values.push(hasta); }
  if (q) {
    filters.push('(LOWER(c.codigo) LIKE LOWER(?) OR LOWER(p.razon_social) LIKE LOWER(?) OR CAST(c.total AS CHAR) LIKE ? OR CAST(c.fecha_compra AS CHAR) LIKE ?)');
    values.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const [rows] = await db.execute(
    `SELECT c.id_compra, c.codigo, c.fecha_compra, c.total, c.estado, p.razon_social AS proveedor
     FROM compras c JOIN proveedores p ON p.id_proveedor = c.id_proveedor
     ${where} ORDER BY c.fecha_compra DESC, c.id_compra DESC LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );
  const [count] = await db.execute(
    `SELECT COUNT(*) AS total FROM compras c JOIN proveedores p ON p.id_proveedor = c.id_proveedor ${where}`,
    values
  );
  return { rows, total: count[0].total };
}

export async function createHeader(data, db) {
  const [result] = await db.execute(
    `INSERT INTO compras (codigo, id_proveedor, metodo_pago, fecha_compra, total, id_usuario)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [data.codigo, data.id_proveedor, data.metodo_pago, data.fecha_compra, data.total, data.userId]
  );
  return result.insertId;
}

export async function nextCode(db) {
  const [rows] = await db.execute(
    'SELECT ultimo_numero FROM secuencias_documento WHERE tipo = ? FOR UPDATE',
    ['COMP']
  );
  if (!rows[0]) throw new Error('No existe la secuencia COMP en secuencias_documento');
  const next = Number(rows[0].ultimo_numero) + 1;
  await db.execute('UPDATE secuencias_documento SET ultimo_numero = ? WHERE tipo = ?', [next, 'COMP']);
  return `COMP-${String(next).padStart(8, '0')}`;
}

export async function addLine(purchaseId, line, db) {
  await db.execute(
    `INSERT INTO compra_detalles (id_compra, id_producto, cantidad, costo_unitario, subtotal)
     VALUES (?, ?, ?, ?, ?)`,
    [purchaseId, line.id_producto, line.cantidad, line.costo_unitario, line.subtotal]
  );
}

export async function lockProduct(id, db) {
  const [rows] = await db.execute('SELECT * FROM productos WHERE id_producto = ? FOR UPDATE', [id]);
  return rows[0] || null;
}

export async function changeStockAndCost(id, stock, cost, wholesale, retail, db) {
  await db.execute(
    `UPDATE productos SET stock = ?, costo_promedio = ?, precio_mayorista = ?, precio_detal = ?
     WHERE id_producto = ?`,
    [stock, cost, wholesale, retail, id]
  );
}

export async function setPurchaseState(id, state, reason, userId, db) {
  await db.execute(
    `UPDATE compras SET estado = ?, motivo_anulacion = ?, anulada_por = ?,
      fecha_anulacion = IF(? = 'anulada', CURRENT_TIMESTAMP, NULL) WHERE id_compra = ?`,
    [state, reason, state === 'anulada' ? userId : null, state, id]
  );
}

export async function monthlyReport({ desde, hasta }, db = pool) {
  const [rows] = await db.execute(
    `SELECT c.codigo, c.fecha_compra, c.total, c.estado, p.razon_social AS proveedor
     FROM compras c JOIN proveedores p ON p.id_proveedor = c.id_proveedor
     WHERE c.fecha_compra BETWEEN ? AND ? ORDER BY c.fecha_compra, c.id_compra`,
    [desde, hasta]
  );
  return rows;
}
