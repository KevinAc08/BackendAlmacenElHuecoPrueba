import * as repo from './proveedores.repository.js';
import { inTransaction } from '../../config/db.js';
import { badRequest, conflict, notFound } from '../../utils/errors.js';
import { requireFields } from '../../utils/validation.js';

const regimes = ['responsable_iva', 'no_responsable_iva'];
const documentTypes = ['CC', 'CE'];

function validate(body) {
  requireFields(body, ['nit', 'razon_social', 'regimen']);
  const data = Object.fromEntries([
    'nit', 'razon_social', 'ciudad', 'ubicacion', 'direccion', 'nombre_contacto',
    'apellido_contacto', 'tipo_documento_contacto', 'documento_contacto', 'correo',
    'telefono', 'categoria_productos'
  ].map((key) => [key, body[key] == null || String(body[key]).trim() === '' ? null : String(body[key]).trim()]));
  data.regimen = body.regimen;
  data.acepta_tratamiento_datos = body.acepta_tratamiento_datos === true || body.acepta_tratamiento_datos === 1;
  if (!data.acepta_tratamiento_datos) throw badRequest('Se requiere autorización para el tratamiento de datos personales');
  if (!data.nit || data.nit.length > 15) throw badRequest('El NIT debe tener entre 1 y 15 caracteres');
  if (!data.razon_social || data.razon_social.length > 100) throw badRequest('La razón social es obligatoria y admite máximo 100 caracteres');
  if (!regimes.includes(data.regimen)) throw badRequest('El régimen tributario no es válido');
  if (data.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.correo)) throw badRequest('El correo no tiene un formato válido');
  if (data.telefono && data.telefono.length > 10) throw badRequest('El teléfono admite máximo 10 caracteres');
  if (data.tipo_documento_contacto && !documentTypes.includes(data.tipo_documento_contacto)) {
    throw badRequest('El tipo de documento del contacto debe ser CC o CE');
  }
  if (Boolean(data.tipo_documento_contacto) !== Boolean(data.documento_contacto)) {
    throw badRequest('El tipo y número de documento del contacto deben enviarse juntos');
  }
  return data;
}

export async function list(params) {
  return repo.list(params);
}

export async function detail(id) {
  const provider = await repo.detail(id);
  if (!provider) throw notFound('Proveedor no encontrado');
  return provider;
}

export async function create(body) {
  const data = validate(body);
  const id = await repo.create(data);
  return detail(id);
}

export async function update(id, body) {
  await inTransaction(async (connection) => {
    const current = await repo.findById(id, connection, true);
    if (!current) throw notFound('Proveedor no encontrado');
    if (current.estado !== 'activo') throw conflict('No se puede modificar un proveedor inactivo');
    const data = validate({ ...current, ...body });
    if (await repo.hasPurchases(id, connection)
        && (data.nit !== current.nit || data.razon_social !== current.razon_social)) {
      throw conflict('No se puede cambiar NIT o razón social de un proveedor con compras');
    }
    await repo.update(id, data, connection);
  });
  return detail(id);
}

export async function setState(id, estado) {
  if (!['activo', 'inactivo'].includes(estado)) throw badRequest('El estado debe ser activo o inactivo');
  await inTransaction(async (connection) => {
    if (!await repo.findById(id, connection, true)) throw notFound('Proveedor no encontrado');
    await repo.setState(id, estado, connection);
  });
  return detail(id);
}

export async function remove(id, userId) {
  await inTransaction(async (connection) => {
    const provider = await repo.findById(id, connection, true);
    if (!provider) throw notFound('Proveedor no encontrado');
    if (await repo.hasPurchases(id, connection)) {
      throw conflict('No se puede eliminar un proveedor con compras asociadas');
    }
    await repo.auditDeletion(provider, userId, connection);
    await repo.remove(id, connection);
  });
}
