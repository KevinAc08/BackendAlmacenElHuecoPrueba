import { pool } from '../../config/db.js';

export async function salesBetween(desde, hasta, vendedor) {
  const params = [desde, hasta];
  const sellerFilter = vendedor ? ' AND id_vendedor = ?' : '';
  if (vendedor) params.push(vendedor);
  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS cantidad_ventas, COALESCE(SUM(total), 0) AS total_ventas
     FROM ventas WHERE estado = 'confirmada' AND fecha >= ? AND fecha < ?${sellerFilter}`,
    params
  );
  const [weekly] = await pool.execute(
    `SELECT DATE_FORMAT(fecha, '%x-%v') AS semana, COUNT(*) AS cantidad_ventas,
      COALESCE(SUM(total), 0) AS total_ventas
     FROM ventas WHERE estado = 'confirmada' AND fecha >= ? AND fecha < ?${sellerFilter}
     GROUP BY DATE_FORMAT(fecha, '%x-%v') ORDER BY semana`,
    params
  );
  return { ...rows[0], detalle_semanal: weekly };
}

export async function productSales(desde, hasta, vendedor) {
  const params = [desde, hasta];
  const sellerFilter = vendedor ? ' AND v.id_vendedor = ?' : '';
  if (vendedor) params.push(vendedor);
  const [rows] = await pool.execute(
    `SELECT p.id_producto, p.codigo, p.nombre, c.nombre AS categoria,
      SUM(vd.cantidad) AS unidades_vendidas, SUM(vd.subtotal) AS valor_vendido,
      AVG(mi.stock_resultante) AS existencia_promedio_movimientos,
      MAX(p.stock - p.stock_reservado) AS existencia_actual
     FROM venta_detalles vd
     JOIN ventas v ON v.id_venta = vd.id_venta
     JOIN productos p ON p.id_producto = vd.id_producto
     JOIN categorias c ON c.id_categoria = p.id_categoria
     LEFT JOIN (
       SELECT id_producto, AVG(stock_resultante) AS stock_resultante
       FROM movimientos_inventario WHERE fecha >= ? AND fecha < ? GROUP BY id_producto
     ) mi ON mi.id_producto = p.id_producto
     WHERE v.estado = 'confirmada' AND v.fecha >= ? AND v.fecha < ?${sellerFilter}
     GROUP BY p.id_producto, p.codigo, p.nombre, c.nombre, mi.stock_resultante
     ORDER BY unidades_vendidas DESC, valor_vendido DESC`,
    [desde, hasta, ...params]
  );
  return rows;
}

export async function categorySales(desde, hasta) {
  const [rows] = await pool.execute(
    `SELECT c.id_categoria, c.nombre AS categoria,     COALESCE(SUM(CASE WHEN v.id_venta IS NOT NULL THEN vd.cantidad ELSE 0 END), 0) AS unidades_vendidas,
    COALESCE(SUM(CASE WHEN v.id_venta IS NOT NULL THEN vd.subtotal ELSE 0 END), 0) AS valor_vendido
     FROM categorias c
     LEFT JOIN productos p ON p.id_categoria = c.id_categoria
     LEFT JOIN venta_detalles vd ON vd.id_producto = p.id_producto
     LEFT JOIN ventas v ON v.id_venta = vd.id_venta AND v.estado = 'confirmada'
       AND v.fecha >= ? AND v.fecha < ?
     GROUP BY c.id_categoria, c.nombre
     ORDER BY valor_vendido DESC, c.nombre`,
    [desde, hasta]
  );
  return rows;
}

export async function monthSummary(monthStart, nextMonth, prevStart) {
  const [purchases] = await pool.execute(
    `SELECT COALESCE(SUM(total), 0) AS total_compras
     FROM compras WHERE estado = 'registrada' AND fecha_compra >= ? AND fecha_compra < ?`,
    [monthStart, nextMonth]
  );
  const [profits] = await pool.execute(
    `SELECT DATE_FORMAT(v.fecha, '%Y-%m') AS mes,
      COALESCE(SUM(vd.subtotal - (vd.costo_unitario * vd.cantidad)), 0) AS ganancia_bruta
     FROM ventas v JOIN venta_detalles vd ON vd.id_venta = v.id_venta
     WHERE v.estado = 'confirmada' AND v.fecha >= ? AND v.fecha < ?
     GROUP BY DATE_FORMAT(v.fecha, '%Y-%m')`,
    [prevStart, nextMonth]
  );
  const [stock] = await pool.execute(
    `SELECT c.id_categoria, c.nombre AS categoria,
      COALESCE(SUM(p.stock - p.stock_reservado), 0) AS unidades_en_existencia
     FROM categorias c LEFT JOIN productos p ON p.id_categoria = c.id_categoria AND p.estado = 'activo'
     GROUP BY c.id_categoria, c.nombre
     ORDER BY unidades_en_existencia DESC, c.nombre`
  );
  return { compras: purchases[0], ganancias: profits, existencias_por_categoria: stock };
}
