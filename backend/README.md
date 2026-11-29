# Backend — Productos, compras e indicadores

API REST en JavaScript (ES Modules), Node.js 20, Express y MySQL 8. Implementa las 42 operaciones asignadas en las specs `004`, `005`, `006`, `007` y `012`.

## Requisitos y ejecución

1. Instala Node.js 20 o superior y MySQL 8.
2. Desde esta carpeta ejecuta `database/schema.sql` y, si quieres datos de demostración, `database/seed.sql` en MySQL.
3. Copia `.env.example` a `.env` y configura la base de datos, el secreto JWT y el origen CORS.
4. En PowerShell ejecuta:

   ```powershell
   npm install
   npm run dev
   ```

El servidor escucha por defecto en `http://localhost:3000`; `GET /health` sirve para comprobar que inició. No se incluyen credenciales ni usuarios de prueba.

## Autenticación

Salvo `GET /api/v1/catalogo`, las rutas requieren `Authorization: Bearer <JWT>`. El token debe estar firmado con `JWT_SECRET` y contener `id_usuario` (o `id`), el rol (`role` o `rol`) y, para usuarios que no sean Administrador, los permisos (`permissions` o `permisos`). Los indicadores se restringen al rol Administrador. El inicio de sesión y la emisión/revocación de JWT pertenecen al módulo de acceso, fuera de este alcance.

El sobre JSON es `{ "ok": true, "data": ..., "meta": ..., "error": null }`; los errores incluyen `code`, `message` y `details`. Los listados aceptan `page` (1 por defecto) y `limit` (10 por defecto, máximo 100).

Permisos esperados en los claims JWT:

- Categorías: `categorias_crear`, `categorias_ver`, `categorias_editar`, `categorias_estado`, `categorias_eliminar`.
- Productos: `productos_crear`, `productos_ver`, `productos_editar`, `productos_estado`, `productos_eliminar`, `productos_ajustar`, `productos_imagenes`, `productos_ver_costos`.
- Proveedores: `proveedores_crear`, `proveedores_ver`, `proveedores_editar`, `proveedores_estado`, `proveedores_eliminar`.
- Compras: `compras_crear`, `compras_ver`, `compras_anular`.

## Rutas implementadas

### Categorías — 10

| Método | Ruta |
|---|---|
| POST | `/api/v1/categorias` |
| GET | `/api/v1/categorias` |
| GET | `/api/v1/categorias/buscar?q=...` |
| GET | `/api/v1/categorias/:id` |
| PATCH | `/api/v1/categorias/:id` |
| PUT | `/api/v1/categorias/:id` |
| GET | `/api/v1/categorias/:id/historial` |
| POST | `/api/v1/categorias/:id/historial/:historyId/restauracion` |
| DELETE | `/api/v1/categorias/:id` |
| PATCH | `/api/v1/categorias/:id/estado` |

### Productos y existencias — 14

| Método | Ruta |
|---|---|
| POST | `/api/v1/productos` |
| POST | `/api/v1/productos/:id/imagenes` |
| PUT | `/api/v1/productos/:id` |
| PATCH | `/api/v1/productos/:id/estado` |
| GET | `/api/v1/productos/sin-ventas?meses=6` |
| GET | `/api/v1/productos` |
| GET | `/api/v1/productos/buscar?q=...` |
| GET | `/api/v1/productos/:id` |
| GET | `/api/v1/productos/:id/comportamiento?desde=YYYY-MM-DD&hasta=YYYY-MM-DD` |
| DELETE | `/api/v1/productos/:id` |
| GET | `/api/v1/productos/existencias-bajas` |
| POST | `/api/v1/productos/:id/ajustes` |
| GET | `/api/v1/productos/:id/movimientos` |
| GET | `/api/v1/catalogo?categoria=&talla=&color=&q=` |

### Proveedores — 7

| Método | Ruta |
|---|---|
| POST | `/api/v1/proveedores` |
| GET | `/api/v1/proveedores` |
| GET | `/api/v1/proveedores/buscar?q=...` |
| GET | `/api/v1/proveedores/:id` |
| PUT | `/api/v1/proveedores/:id` |
| PATCH | `/api/v1/proveedores/:id/estado` |
| DELETE | `/api/v1/proveedores/:id` |

### Compras — 7

| Método | Ruta |
|---|---|
| POST | `/api/v1/compras` |
| GET | `/api/v1/compras` |
| GET | `/api/v1/compras/buscar?q=...` |
| GET | `/api/v1/compras/:id` |
| PATCH | `/api/v1/compras/:id/anulacion` |
| GET | `/api/v1/compras/:id/pdf` |
| GET | `/api/v1/reportes/compras?mes=YYYY-MM&formato=pdf` |

### Desempeño — 4

| Método | Ruta |
|---|---|
| GET | `/api/v1/indicadores/ventas-comparativo?periodos=2026-10,2026-11&vendedor=` |
| GET | `/api/v1/indicadores/pareto-productos?desde=&hasta=&vendedor=&formato=pdf` |
| GET | `/api/v1/indicadores/ventas-categoria?desde=&hasta=` |
| GET | `/api/v1/indicadores/compras-ganancias?mes=YYYY-MM` |

Las rutas `/buscar` separan el caso de uso de búsqueda del listado para que la entrega tenga las 42 operaciones solicitadas; los listados también admiten `q`.

## Ejemplos de cuerpo

```json
POST /api/v1/categorias
{ "nombre": "Jeans", "descripcion": "Pantalones", "id_categoria_padre": 1 }
```

```json
POST /api/v1/productos
{
  "codigo": "JSD-2045-30-AZ",
  "nombre": "Jean slim dama",
  "id_categoria": 1,
  "talla": "30",
  "color": "azul",
  "costo": 40000,
  "stock": 12,
  "stock_minimo": 5
}
```

```json
POST /api/v1/compras
{
  "id_proveedor": 1,
  "metodo_pago": "transferencia",
  "fecha_compra": "2026-11-29",
  "productos": [
    { "id_producto": 1, "cantidad": 4, "costo_unitario": 40000 }
  ]
}
```

Los archivos de producto se envían como `multipart/form-data` en el campo `imagen`; se admiten JPG, PNG y WEBP de hasta 2 MB, máximo cinco imágenes por producto. El endpoint de creación de proveedor exige `acepta_tratamiento_datos: true`.

## Integración pendiente con los demás compañeros

- La base `schema.sql` contiene tablas de estos módulos y una tabla mínima de lectura `ventas`/`venta_detalles` para los indicadores. Al integrar el módulo de ventas, unifica esos esquemas en lugar de ejecutar dos definiciones incompatibles.
- Los indicadores excluyen ventas anuladas y las compras/ganancias excluyen compras anuladas. La rotación utiliza el promedio de existencias registrado en movimientos del periodo; si no existen movimientos, usa la existencia actual como referencia.
- Configura las cuentas y tokens usando el módulo de acceso; no hay bypass de autenticación ni secretos por defecto.

## Pruebas

```powershell
npm test
```

Las pruebas unitarias cubren cálculo de precios, costos promedio, validación de paginación y estructura PDF. Para probar endpoints con MySQL se debe cargar el esquema, configurar `.env` y usar un JWT emitido por el módulo de acceso.
