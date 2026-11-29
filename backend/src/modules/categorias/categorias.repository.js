import { pool } from '../../config/db.js';

export async function findById(id, db = pool, lock = false) {
  const [rows] = await db.execute(
    `SELECT * FROM categorias WHERE id_categoria = ? ${lock ? 'FOR UPDATE' : ''}`,
    [id]
  );
  return rows[0] || null;
}

export async function findByName(nombre, db = pool) {
  const [rows] = await db.execute('SELECT id_categoria FROM categorias WHERE nombre = ?', [nombre]);
  return rows[0] || null;
}

export async function list({ offset, limit, estado, q }, db = pool) {
  const filters = [];
  const values = [];
  if (estado) { filters.push('c.estado = ?'); values.push(estado); }
  if (q) {
    filters.push('(CAST(c.id_categoria AS CHAR) = ? OR LOWER(c.nombre) LIKE LOWER(?) OR LOWER(COALESCE(c.descripcion, \'\')) LIKE LOWER(?))');
    values.push(q, `%${q}%`, `%${q}%`);
  }
  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const [rows] = await db.execute(
    `SELECT c.*, p.nombre AS categoria_padre,
       (SELECT COUNT(*) FROM productos pr WHERE pr.id_categoria = c.id_categoria) AS total_productos
     FROM categorias c LEFT JOIN categorias p ON p.id_categoria = c.id_categoria_padre
     ${where} ORDER BY c.nombre ASC LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );
  const [count] = await db.execute(`SELECT COUNT(*) AS total FROM categorias c ${where}`, values);
  return { rows, total: count[0].total };
}

export async function create(data, db = pool) {
  const [result] = await db.execute(
    'INSERT INTO categorias (nombre, descripcion, id_categoria_padre) VALUES (?, ?, ?)',
    [data.nombre, data.descripcion || null, data.id_categoria_padre || null]
  );
  return result.insertId;
}

export async function update(id, data, db = pool) {
  await db.execute(
    'UPDATE categorias SET nombre = ?, descripcion = ?, id_categoria_padre = ? WHERE id_categoria = ?',
    [data.nombre, data.descripcion || null, data.id_categoria_padre || null, id]
  );
}

export async function updateDescription(id, descripcion, db = pool) {
  await db.execute('UPDATE categorias SET descripcion = ? WHERE id_categoria = ?', [descripcion || null, id]);
}

export async function setState(id, estado, db = pool) {
  await db.execute('UPDATE categorias SET estado = ? WHERE id_categoria = ?', [estado, id]);
}

export async function remove(id, db = pool) {
  await db.execute('DELETE FROM categorias WHERE id_categoria = ?', [id]);
}

export async function auditDeletion(category, userId, db) {
  await db.execute(
    'INSERT INTO eliminaciones_categorias (id_categoria, nombre, id_usuario) VALUES (?, ?, ?)',
    [category.id_categoria, category.nombre, userId]
  );
}

export async function hasDependents(id, db = pool) {
  const [rows] = await db.execute(
    `SELECT
      (SELECT COUNT(*) FROM productos WHERE id_categoria = ?) AS products,
      (SELECT COUNT(*) FROM categorias WHERE id_categoria_padre = ?) AS children`,
    [id, id]
  );
  return Number(rows[0].products) > 0 || Number(rows[0].children) > 0;
}

export async function addHistory(id, old, userId, db = pool) {
  await db.execute(
    `INSERT INTO historial_categorias
      (id_categoria, nombre_anterior, descripcion_anterior, id_categoria_padre_anterior, id_usuario)
     VALUES (?, ?, ?, ?, ?)`,
    [id, old.nombre, old.descripcion, old.id_categoria_padre, userId]
  );
}

export async function history(id, db = pool) {
  const [rows] = await db.execute(
    'SELECT * FROM historial_categorias WHERE id_categoria = ? ORDER BY fecha DESC, id_historial DESC',
    [id]
  );
  return rows;
}

export async function findHistory(id, historyId, db = pool) {
  const [rows] = await db.execute(
    'SELECT * FROM historial_categorias WHERE id_categoria = ? AND id_historial = ?',
    [id, historyId]
  );
  return rows[0] || null;
}
