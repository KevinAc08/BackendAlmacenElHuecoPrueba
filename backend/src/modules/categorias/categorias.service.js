import { inTransaction, pool } from '../../config/db.js';
import * as repo from './categorias.repository.js';
import { badRequest, conflict, notFound } from '../../utils/errors.js';
import { requireFields } from '../../utils/validation.js';

function validateName(value) {
  const nombre = String(value || '').trim();
  if (nombre.length < 2 || nombre.length > 60) throw badRequest('El nombre debe tener entre 2 y 60 caracteres');
  return nombre;
}

async function validateParent(parentId, selfId = null, db) {
  if (parentId === null || parentId === undefined || parentId === '') return null;
  const id = Number(parentId);
  if (!Number.isInteger(id) || id < 1 || id === Number(selfId)) throw badRequest('La categoría padre no es válida');
  const parent = await repo.findById(id, db, true);
  if (!parent || parent.estado !== 'activa') throw badRequest('La categoría padre debe existir y estar activa');
  let current = parent;
  while (current?.id_categoria_padre) {
    if (Number(current.id_categoria_padre) === Number(selfId)) throw conflict('La jerarquía produciría un ciclo');
    current = await repo.findById(current.id_categoria_padre, db, true);
  }
  return id;
}

export async function list(params) {
  return repo.list(params);
}

export async function detail(id) {
  const category = await repo.findById(id);
  if (!category) throw notFound('Categoría no encontrada');
  const [products] = await pool.execute(
    `SELECT id_producto, codigo, nombre, talla, color, estado
     FROM productos WHERE id_categoria = ? ORDER BY nombre`,
    [id]
  );
  return { ...category, productos: products };
}

export async function create(body) {
  requireFields(body, ['nombre']);
  const nombre = validateName(body.nombre);
  const descripcion = body.descripcion == null ? null : String(body.descripcion).trim();
  if (descripcion?.length > 200) throw badRequest('La descripción no puede superar 200 caracteres');
  const id = await inTransaction(async (connection) => {
    const id_categoria_padre = await validateParent(body.id_categoria_padre, null, connection);
    if (await repo.findByName(nombre, connection)) throw conflict('Ya existe una categoría con ese nombre');
    return repo.create({ nombre, descripcion, id_categoria_padre }, connection);
  });
  return repo.findById(id);
}

export async function patchDescription(id, body, userId) {
  requireFields(body, []);
  const descripcion = body.descripcion == null ? null : String(body.descripcion).trim();
  if (descripcion?.length > 200) throw badRequest('La descripción no puede superar 200 caracteres');
  await inTransaction(async (connection) => {
    const current = await repo.findById(id, connection, true);
    if (!current) throw notFound('Categoría no encontrada');
    await repo.addHistory(id, current, userId, connection);
    await repo.updateDescription(id, descripcion, connection);
  });
  return repo.findById(id);
}

export async function update(id, body, userId) {
  requireFields(body, ['nombre']);
  const nombre = validateName(body.nombre);
  const descripcion = body.descripcion == null ? null : String(body.descripcion).trim();
  if (descripcion?.length > 200) throw badRequest('La descripción no puede superar 200 caracteres');
  await inTransaction(async (connection) => {
    const current = await repo.findById(id, connection, true);
    if (!current) throw notFound('Categoría no encontrada');
    const id_categoria_padre = await validateParent(body.id_categoria_padre, id, connection);
    const duplicate = await repo.findByName(nombre, connection);
    if (duplicate && Number(duplicate.id_categoria) !== Number(id)) throw conflict('Ya existe una categoría con ese nombre');
    await repo.addHistory(id, current, userId, connection);
    await repo.update(id, { nombre, descripcion, id_categoria_padre }, connection);
  });
  return repo.findById(id);
}

export async function restore(id, historyId, userId) {
  await inTransaction(async (connection) => {
    const current = await repo.findById(id, connection, true);
    if (!current) throw notFound('Categoría no encontrada');
    const version = await repo.findHistory(id, historyId, connection);
    if (!version) throw notFound('Versión histórica no encontrada');
    const duplicate = await repo.findByName(version.nombre_anterior, connection);
    if (duplicate && Number(duplicate.id_categoria) !== Number(id)) throw conflict('Otra categoría ya usa ese nombre');
    const parentId = await validateParent(version.id_categoria_padre_anterior, id, connection);
    await repo.addHistory(id, current, userId, connection);
    await repo.update(id, {
      nombre: version.nombre_anterior,
      descripcion: version.descripcion_anterior,
      id_categoria_padre: parentId
    }, connection);
  });
  return repo.findById(id);
}

export async function setState(id, estado) {
  if (!['activa', 'inactiva'].includes(estado)) throw badRequest('El estado debe ser activa o inactiva');
  await inTransaction(async (connection) => {
    if (!await repo.findById(id, connection, true)) throw notFound('Categoría no encontrada');
    await repo.setState(id, estado, connection);
  });
  return repo.findById(id);
}

export async function remove(id, userId) {
  await inTransaction(async (connection) => {
    const category = await repo.findById(id, connection, true);
    if (!category) throw notFound('Categoría no encontrada');
    if (await repo.hasDependents(id, connection)) {
      throw conflict('No se puede eliminar una categoría con productos o subcategorías');
    }
    await repo.auditDeletion(category, userId, connection);
    await repo.remove(id, connection);
  });
}

export async function history(id) {
  if (!await repo.findById(id)) throw notFound('Categoría no encontrada');
  return repo.history(id);
}
