import { pool } from '../../config/db.js';

export async function findById(id, db = pool, lock = false) {
  const [rows] = await db.execute(
    `SELECT * FROM proveedores WHERE id_proveedor = ? ${lock ? 'FOR UPDATE' : ''}`,
    [id]
  );
  return rows[0] || null;
}

export async function list({ offset, limit, estado, q }, db = pool) {
  const filters = [];
  const values = [];
  if (estado) { filters.push('p.estado = ?'); values.push(estado); }
  if (q) {
    filters.push(`(LOWER(p.nit) LIKE LOWER(?) OR LOWER(p.razon_social) LIKE LOWER(?)
      OR LOWER(COALESCE(p.telefono, '')) LIKE LOWER(?) OR LOWER(COALESCE(p.ubicacion, '')) LIKE LOWER(?)
      OR LOWER(COALESCE(p.correo, '')) LIKE LOWER(?))`);
    values.push(...Array(5).fill(`%${q}%`));
  }
  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const [rows] = await db.execute(
    `SELECT p.* FROM proveedores p ${where}
     ORDER BY p.razon_social ASC LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );
  const [count] = await db.execute(`SELECT COUNT(*) AS total FROM proveedores p ${where}`, values);
  return { rows, total: count[0].total };
}

export async function detail(id, db = pool) {
  const provider = await findById(id, db);
  if (!provider) return null;
  const [compras] = await db.execute(
    `SELECT id_compra, codigo, fecha_compra, total, estado FROM compras
     WHERE id_proveedor = ? ORDER BY fecha_compra DESC, id_compra DESC LIMIT 10`,
    [id]
  );
  return { ...provider, ultimas_compras: compras };
}

export async function create(data, db = pool) {
  const [result] = await db.execute(
    `INSERT INTO proveedores
     (nit, razon_social, regimen, ciudad, ubicacion, direccion, nombre_contacto, apellido_contacto,
      tipo_documento_contacto, documento_contacto, correo, telefono, categoria_productos, acepta_tratamiento_datos)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [data.nit, data.razon_social, data.regimen, data.ciudad, data.ubicacion, data.direccion,
      data.nombre_contacto, data.apellido_contacto, data.tipo_documento_contacto,
      data.documento_contacto, data.correo, data.telefono, data.categoria_productos, data.acepta_tratamiento_datos]
  );
  return result.insertId;
}

export async function update(id, data, db = pool) {
  await db.execute(
    `UPDATE proveedores SET nit = ?, razon_social = ?, regimen = ?, ciudad = ?, ubicacion = ?,
      direccion = ?, nombre_contacto = ?, apellido_contacto = ?, tipo_documento_contacto = ?,
      documento_contacto = ?, correo = ?, telefono = ?, categoria_productos = ?, acepta_tratamiento_datos = ?
     WHERE id_proveedor = ?`,
    [data.nit, data.razon_social, data.regimen, data.ciudad, data.ubicacion, data.direccion,
      data.nombre_contacto, data.apellido_contacto, data.tipo_documento_contacto,
      data.documento_contacto, data.correo, data.telefono, data.categoria_productos, data.acepta_tratamiento_datos, id]
  );
}

export async function setState(id, estado, db = pool) {
  await db.execute('UPDATE proveedores SET estado = ? WHERE id_proveedor = ?', [estado, id]);
}

export async function hasPurchases(id, db = pool) {
  const [rows] = await db.execute('SELECT COUNT(*) AS total FROM compras WHERE id_proveedor = ?', [id]);
  return Number(rows[0].total) > 0;
}

export async function remove(id, db = pool) {
  await db.execute('DELETE FROM proveedores WHERE id_proveedor = ?', [id]);
}

export async function auditDeletion(provider, userId, db) {
  await db.execute(
    'INSERT INTO eliminaciones_proveedores (id_proveedor, nit, razon_social, id_usuario) VALUES (?, ?, ?, ?)',
    [provider.id_proveedor, provider.nit, provider.razon_social, userId]
  );
}
