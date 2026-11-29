import { inTransaction, pool } from '../../config/db.js';
import { readFile, unlink } from 'node:fs/promises';
import * as repo from './productos.repository.js';
import { badRequest, conflict, notFound } from '../../utils/errors.js';
import { money, requireFields, validDate } from '../../utils/validation.js';
import { calculatePrice } from '../../utils/product-pricing.js';

function optionalText(value) {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text || null;
}

async function activeCategory(id, db = pool, lock = false) {
  const [rows] = await db.execute(
    `SELECT estado FROM categorias WHERE id_categoria = ? ${lock ? 'FOR UPDATE' : ''}`,
    [id]
  );
  if (!rows[0] || rows[0].estado !== 'activa') throw badRequest('La categoría debe existir y estar activa');
}

async function margins(db = pool) {
  const [rows] = await db.execute(
    "SELECT clave, valor FROM parametros WHERE clave IN ('margen_mayorista', 'margen_detal')"
  );
  const values = Object.fromEntries(rows.map(({ clave, valor }) => [clave, Number(valor)]));
  if (values.margen_mayorista === undefined || values.margen_detal === undefined) {
    throw new Error('Faltan los parámetros de margen en la tabla parametros');
  }
  if (values.margen_mayorista < 0 || values.margen_detal < 0) {
    throw new Error('Los márgenes configurados no pueden ser negativos');
  }
  return values;
}

export async function list(params) {
  return repo.list(params);
}

export async function detail(id) {
  const product = await repo.findById(id);
  if (!product) throw notFound('Producto no encontrado');
  return { ...product, imagenes: await repo.images(id), existencia_disponible: product.stock - product.stock_reservado };
}

export async function create(body, userId) {
  requireFields(body, ['codigo', 'nombre', 'id_categoria', 'costo', 'stock']);
  const codigo = String(body.codigo).trim();
  const nombre = String(body.nombre).trim();
  if (!codigo || codigo.length > 20) throw badRequest('El código debe tener entre 1 y 20 caracteres');
  if (nombre.length < 3 || nombre.length > 100) throw badRequest('El nombre debe tener entre 3 y 100 caracteres');
  const costo = money(body.costo, 'costo');
  const stock = Number(body.stock);
  if (!Number.isSafeInteger(stock) || stock < 0 || stock > 2147483647) {
    throw badRequest('stock debe ser un entero entre cero y 2147483647');
  }
  const stock_minimo = body.stock_minimo === undefined ? 5 : Number(body.stock_minimo);
  if (!Number.isSafeInteger(stock_minimo) || stock_minimo < 0 || stock_minimo > 2147483647) {
    throw badRequest('stock_minimo debe ser un entero entre cero y 2147483647');
  }
  if (String(body.descripcion || '').length > 300 || String(body.talla || '').length > 10 || String(body.color || '').length > 30) {
    throw badRequest('Uno o más campos superan su longitud máxima');
  }
  const markup = await margins();
  const data = {
    codigo, referencia: optionalText(body.referencia), nombre, descripcion: optionalText(body.descripcion),
    id_categoria: Number(body.id_categoria), talla: optionalText(body.talla), color: optionalText(body.color),
    costo, stock, stock_minimo,
    precio_mayorista: calculatePrice(costo, markup.margen_mayorista),
    precio_detal: calculatePrice(costo, markup.margen_detal)
  };
  const id = await inTransaction(async (connection) => {
    await activeCategory(body.id_categoria, connection, true);
    const productId = await repo.create(data, connection);
    if (stock > 0) {
      await repo.addMovement(productId, 'ajuste', stock, stock, null, userId, 'Existencia inicial', connection);
    }
    return productId;
  });
  return detail(id);
}

export async function update(id, body, userId) {
  requireFields(body, []);
  if (Object.prototype.hasOwnProperty.call(body, 'stock') || Object.prototype.hasOwnProperty.call(body, 'stock_reservado')) {
    throw badRequest('La existencia solo se modifica mediante compras o ajustes de inventario');
  }
  const markup = await margins();
  await inTransaction(async (connection) => {
    const locked = await repo.findById(id, connection, true);
    if (!locked) throw notFound('Producto no encontrado');
    const data = {
      referencia: body.referencia === undefined ? locked.referencia : optionalText(body.referencia),
      nombre: body.nombre === undefined ? locked.nombre : String(body.nombre || '').trim(),
      descripcion: body.descripcion === undefined ? locked.descripcion : optionalText(body.descripcion),
      id_categoria: body.id_categoria === undefined ? Number(locked.id_categoria) : Number(body.id_categoria),
      talla: body.talla === undefined ? locked.talla : optionalText(body.talla),
      color: body.color === undefined ? locked.color : optionalText(body.color),
      costo: body.costo === undefined ? Number(locked.costo_promedio) : money(body.costo, 'costo'),
      stock_minimo: body.stock_minimo === undefined ? Number(locked.stock_minimo) : Number(body.stock_minimo)
    };
    if (data.nombre.length < 3 || data.nombre.length > 100) throw badRequest('El nombre debe tener entre 3 y 100 caracteres');
    if (String(data.descripcion || '').length > 300 || String(data.referencia || '').length > 40
        || String(data.talla || '').length > 10 || String(data.color || '').length > 30) {
      throw badRequest('Uno o más campos superan su longitud máxima');
    }
    if (!Number.isSafeInteger(data.stock_minimo) || data.stock_minimo < 0 || data.stock_minimo > 2147483647) {
      throw badRequest('stock_minimo debe ser un entero entre cero y 2147483647');
    }
    await activeCategory(data.id_categoria, connection, true);
    const updateData = {
      ...data,
      precio_mayorista: calculatePrice(data.costo, markup.margen_mayorista),
      precio_detal: calculatePrice(data.costo, markup.margen_detal)
    };
    if (Number(locked.costo_promedio) !== data.costo
        || Number(locked.precio_mayorista) !== updateData.precio_mayorista
        || Number(locked.precio_detal) !== updateData.precio_detal) {
      await repo.addPriceHistory(id, locked, userId, connection);
    }
    await repo.update(id, updateData, connection);
  });
  return detail(id);
}

export async function setState(id, body, userId) {
  requireFields(body, ['estado']);
  const estado = body.estado;
  if (!['activo', 'inactivo'].includes(estado)) throw badRequest('El estado debe ser activo o inactivo');
  if (estado === 'inactivo' && !String(body.motivo || '').trim()) throw badRequest('El motivo de inactivación es obligatorio');
  await inTransaction(async (connection) => {
    const locked = await repo.findById(id, connection, true);
    if (!locked) throw notFound('Producto no encontrado');
    if (estado === 'inactivo' && Number(locked.stock_reservado) > 0 && body.confirmar_reservados !== true) {
      throw conflict('El producto tiene unidades reservadas; confirme la inactivación', {
        unidades_reservadas: locked.stock_reservado,
        confirmar_reservados: true
      });
    }
    await repo.setState(id, locked, estado, estado === 'inactivo' ? String(body.motivo).trim() : null, userId, connection);
  });
  return detail(id);
}

export async function addImage(id, file, body) {
  if (!file) throw badRequest('Debe adjuntar una imagen JPG, PNG o WEBP de máximo 2 MB');
  try {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype) || file.size > 2 * 1024 * 1024) {
      throw badRequest('Formato o tamaño de imagen no permitido');
    }
    const contents = await readFile(file.path);
    const signatures = {
      'image/jpeg': contents[0] === 0xff && contents[1] === 0xd8 && contents[2] === 0xff,
      'image/png': contents.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
      'image/webp': contents.subarray(0, 4).toString() === 'RIFF' && contents.subarray(8, 12).toString() === 'WEBP'
    };
    if (!signatures[file.mimetype]) throw badRequest('El contenido de la imagen no coincide con su formato');
    return await inTransaction(async (connection) => {
      if (!await repo.findById(id, connection, true)) throw notFound('Producto no encontrado');
      const count = await repo.imageCount(id, connection);
      if (count >= 5) throw badRequest('Cada producto admite máximo 5 imágenes');
      const url = `/uploads/${encodeURIComponent(file.filename)}`;
      const order = body.orden === undefined ? count : Number(body.orden);
      if (!Number.isInteger(order) || order < 0 || order > 255) throw badRequest('orden debe ser un entero entre 0 y 255');
      const imageId = await repo.addImage(id, url, order, connection);
      return { id_imagen: imageId, id_producto: Number(id), url, orden: order };
    });
  } catch (error) {
    try {
      await unlink(file.path);
    } catch (cleanupError) {
      if (cleanupError.code !== 'ENOENT') {
        throw new AggregateError([error, cleanupError], 'Falló la operación de imagen y su limpieza temporal');
      }
    }
    throw error;
  }
}

export async function noSales(params) {
  return repo.list({ ...params, sinVentasMeses: params.meses });
}

export async function lowStock(params) {
  return repo.lowStock(params);
}

export async function adjust(id, body, userId) {
  requireFields(body, ['stock', 'motivo']);
  const stock = Number(body.stock);
  if (!Number.isSafeInteger(stock) || stock < 0 || stock > 2147483647) {
    throw badRequest('stock debe ser un entero entre cero y 2147483647');
  }
  const motivo = String(body.motivo).trim();
  if (!motivo || motivo.length > 200) throw badRequest('El motivo es obligatorio y no puede superar 200 caracteres');
  return inTransaction(async (connection) => {
    const product = await repo.findById(id, connection, true);
    if (!product) throw notFound('Producto no encontrado');
    if (stock < Number(product.stock_reservado)) {
      throw conflict('El ajuste no puede dejar la existencia por debajo de las unidades reservadas');
    }
    const quantity = stock - Number(product.stock);
    if (quantity === 0) throw badRequest('El ajuste no modifica la existencia');
    await repo.updateStock(id, stock, connection);
    await repo.addMovement(id, 'ajuste', quantity, stock, null, userId, motivo, connection);
    return repo.findById(id, connection);
  });
}

export async function movements(id, params) {
  if (!await repo.findById(id)) throw notFound('Producto no encontrado');
  return repo.movements(id, params);
}

export async function behavior(id, params) {
  if (!await repo.findById(id)) throw notFound('Producto no encontrado');
  validDate(params.desde, 'desde', true);
  validDate(params.hasta, 'hasta', true);
  if (params.desde > params.hasta) throw badRequest('desde no puede ser posterior a hasta');
  return repo.behavior(id, params);
}

export async function catalog(params) {
  return repo.catalog(params);
}

export async function remove(id, userId) {
  await inTransaction(async (connection) => {
    const product = await repo.findById(id, connection, true);
    if (!product) throw notFound('Producto no encontrado');
    if (Number(product.stock_reservado) > 0 || await repo.hasTransactions(id, connection)) {
      throw conflict('El producto tiene transacciones o unidades reservadas; debe inactivarlo');
    }
    await repo.auditDeletion(product, userId, connection);
    await repo.remove(id, connection);
  });
}

