import { inTransaction, pool } from '../../config/db.js';
import * as repo from './compras.repository.js';
import * as productsRepo from '../productos/productos.repository.js';
import { badRequest, conflict, notFound } from '../../utils/errors.js';
import { money, positiveInteger, requireFields, validDate } from '../../utils/validation.js';
import { calculateAverageCost, calculatePrice } from '../../utils/product-pricing.js';

const methods = ['efectivo', 'transferencia', 'credito_proveedor'];

async function priceParams(db) {
  const [rows] = await db.execute(
    "SELECT clave, valor FROM parametros WHERE clave IN ('margen_mayorista', 'margen_detal')"
  );
  const params = Object.fromEntries(rows.map((row) => [row.clave, Number(row.valor)]));
  if (params.margen_mayorista === undefined || params.margen_detal === undefined) {
    throw new Error('Faltan los parámetros de margen en la tabla parametros');
  }
  if (params.margen_mayorista < 0 || params.margen_detal < 0) {
    throw new Error('Los márgenes configurados no pueden ser negativos');
  }
  return {
    mayorista: params.margen_mayorista,
    detal: params.margen_detal
  };
}

function normalizeLines(body) {
  if (!Array.isArray(body.productos) || body.productos.length === 0) {
    throw badRequest('La compra debe contener al menos un producto');
  }
  const combined = new Map();
  for (const product of body.productos) {
    const id = positiveInteger(product.id_producto, 'id_producto');
    const cantidad = positiveInteger(product.cantidad, 'cantidad');
    const costo = money(product.costo_unitario, 'costo_unitario', { allowZero: false });
    const previous = combined.get(id);
    if (previous) {
      previous.costo_total += costo * cantidad;
      previous.cantidad += cantidad;
    } else {
      combined.set(id, { id_producto: id, cantidad, costo_total: costo * cantidad });
    }
  }
  return [...combined.values()].sort((a, b) => a.id_producto - b.id_producto).map((line) => {
    const costoUnitario = Number((line.costo_total / line.cantidad).toFixed(2));
    return {
      id_producto: line.id_producto,
      cantidad: line.cantidad,
      costo_unitario: costoUnitario,
      subtotal: Number(line.costo_total.toFixed(2))
    };
  });
}

export async function list(params) {
  return repo.list(params);
}

export async function detail(id) {
  const purchase = await repo.findById(id);
  if (!purchase) throw notFound('Compra no encontrada');
  return { ...purchase, productos: await repo.lines(id) };
}

export async function create(body, userId) {
  requireFields(body, ['id_proveedor', 'metodo_pago', 'fecha_compra', 'productos']);
  const idProveedor = positiveInteger(body.id_proveedor, 'id_proveedor');
  if (!methods.includes(body.metodo_pago)) throw badRequest('El método de pago no es válido');
  validDate(body.fecha_compra, 'fecha_compra');
  const lines = normalizeLines(body);
  const total = Number(lines.reduce((sum, line) => sum + line.subtotal, 0).toFixed(2));
  if (total <= 0) throw badRequest('El total de la compra debe ser mayor que cero');

  const id = await inTransaction(async (connection) => {
    const provider = await repo.activeProvider(idProveedor, connection, true);
    if (!provider || provider.estado !== 'activo') throw badRequest('El proveedor debe existir y estar activo');

    const code = await repo.nextCode(connection);
    const purchaseId = await repo.createHeader({
      codigo: code,
      id_proveedor: idProveedor,
      metodo_pago: body.metodo_pago,
      fecha_compra: body.fecha_compra,
      total,
      userId
    }, connection);
    const margins = await priceParams(connection);
    for (const line of lines) {
      const product = await repo.lockProduct(line.id_producto, connection);
      if (!product) throw badRequest(`El producto ${line.id_producto} no existe`);
      const stock = Number(product.stock) + line.cantidad;
      const oldStock = Number(product.stock);
      const oldCost = Number(product.costo_promedio);
      const cost = calculateAverageCost(oldStock, oldCost, line.cantidad, line.costo_unitario);
      const wholesale = calculatePrice(cost, margins.mayorista);
      const retail = calculatePrice(cost, margins.detal);
      if (cost !== oldCost || wholesale !== Number(product.precio_mayorista) || retail !== Number(product.precio_detal)) {
        await productsRepo.addPriceHistory(line.id_producto, product, userId, connection);
      }
      await repo.addLine(purchaseId, line, connection);
      await repo.changeStockAndCost(
        line.id_producto,
        stock,
        cost,
        wholesale,
        retail,
        connection
      );
      await productsRepo.addMovement(
        line.id_producto, 'compra', line.cantidad, stock, `COMP-${purchaseId}`, userId,
        'Entrada por compra', connection
      );
    }
    return purchaseId;
  });
  return detail(id);
}

export async function annul(id, body, userId) {
  requireFields(body, ['motivo']);
  const motivo = String(body.motivo || '').trim();
  if (!motivo || motivo.length > 200) throw badRequest('El motivo de anulación es obligatorio y no puede superar 200 caracteres');
  return inTransaction(async (connection) => {
    const purchase = await repo.findById(id, connection, true);
    if (!purchase) throw notFound('Compra no encontrada');
    if (purchase.estado !== 'registrada') throw conflict('La compra ya está anulada');
    const lines = await repo.lines(id, connection);
    const margins = await priceParams(connection);
    const lockedProducts = [];
    for (const line of lines) {
      const product = await repo.lockProduct(line.id_producto, connection);
      if (!product) throw conflict(`No existe el producto ${line.id_producto}`);
      const nextStock = Number(product.stock) - Number(line.cantidad);
      if (nextStock < Number(product.stock_reservado) || nextStock < 0) {
        throw conflict('No se puede anular la compra porque algunas unidades ya se vendieron o reservaron', {
          producto: product.nombre,
          cantidad_compra: line.cantidad,
          existencia: product.stock,
          unidades_reservadas: product.stock_reservado
        });
      }
      lockedProducts.push({ line, product, nextStock });
    }
    for (const { line, product, nextStock } of lockedProducts) {
      const cost = Number(product.costo_promedio);
      const wholesale = calculatePrice(cost, margins.mayorista);
      const retail = calculatePrice(cost, margins.detal);
      if (wholesale !== Number(product.precio_mayorista) || retail !== Number(product.precio_detal)) {
        await productsRepo.addPriceHistory(product.id_producto, product, userId, connection);
      }
      await repo.changeStockAndCost(
        product.id_producto,
        nextStock,
        cost,
        wholesale,
        retail,
        connection
      );
      await productsRepo.addMovement(
        product.id_producto, 'anulacion', -Number(line.cantidad), nextStock,
        `COMP-${id}`, userId, `Anulación de compra: ${motivo}`, connection
      );
    }
    await repo.setPurchaseState(id, 'anulada', motivo, userId, connection);
    return repo.findById(id, connection);
  });
}

export async function monthlyReport(month) {
  if (!/^\d{4}-\d{2}$/.test(String(month))) throw badRequest('mes debe tener formato YYYY-MM');
  const [year, monthNumber] = month.split('-').map(Number);
  if (monthNumber < 1 || monthNumber > 12) throw badRequest('mes no es válido');
  const desde = `${month}-01`;
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const hasta = `${month}-${String(lastDay).padStart(2, '0')}`;
  const rows = await repo.monthlyReport({ desde, hasta });
  return {
    rows,
    total: Number(rows
      .filter((row) => row.estado === 'registrada')
      .reduce((sum, row) => sum + Number(row.total), 0)
      .toFixed(2)),
    desde,
    hasta
  };
}

export async function document(id) {
  const purchase = await detail(id);
  return { purchase, lines: purchase.productos };
}
