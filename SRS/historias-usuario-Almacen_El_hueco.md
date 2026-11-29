# Historias de Usuario — Sistema de Gestión de Compras, Inventario y Ventas (Almacén El Hueco (Medellín))

> **Versión 2.0 — 2026-11-21.** Reemplaza la v1.0 (archivada en `v1.0/`). Cubre el total del proyecto: todas las historias de la matriz Excel (`Matriz Historias de Usuario/Matriz Historias de Usuario proyecto May0 22.xlsx`), depuradas y redactadas con criterios Given-When-Then, más las historias inferidas de la ficha del proyecto para los procesos que la matriz no cubría. Cada historia referencia los requerimientos funcionales (`RF-`) de `SRS-Almacen_El_hueco-v2.0.md` y la spec de GitHub spec-kit (`specs/NNN-modulo/spec.md`) donde se implementa.

## Resumen

**107 historias** (96 de la matriz Excel, 11 inferidas de la ficha) · **244 puntos** de estimación relativa · **12 módulos** (una spec por módulo).

| # | Épica / módulo | Spec | HU | Alta | Media | Baja | Puntos |
|---|---|---|---|---|---|---|---|
| 1 | Roles y permisos | `001-roles-permisos` | HU-01 – HU-11 (11) | 4 | 6 | 1 | 22 |
| 2 | Gestión de usuarios | `002-gestion-usuarios` | HU-12 – HU-21 (10) | 3 | 5 | 2 | 18 |
| 3 | Gestión de acceso | `003-gestion-acceso` | HU-22 – HU-26 (5) | 5 | 0 | 0 | 11 |
| 4 | Categorías de productos | `004-categorias` | HU-27 – HU-33 (7) | 3 | 4 | 0 | 13 |
| 5 | Productos y existencias | `005-productos` | HU-34 – HU-44 (11) | 7 | 2 | 2 | 30 |
| 6 | Proveedores | `006-proveedores` | HU-45 – HU-51 (7) | 2 | 4 | 1 | 13 |
| 7 | Compras | `007-compras` | HU-52 – HU-59 (8) | 4 | 3 | 1 | 18 |
| 8 | Clientes | `008-clientes` | HU-60 – HU-66 (7) | 3 | 3 | 1 | 13 |
| 9 | Pedidos | `009-pedidos` | HU-67 – HU-79 (13) | 7 | 5 | 1 | 36 |
| 10 | Créditos y abonos | `010-creditos-abonos` | HU-80 – HU-94 (15) | 4 | 11 | 0 | 32 |
| 11 | Ventas | `011-ventas` | HU-95 – HU-103 (9) | 5 | 3 | 1 | 22 |
| 12 | Desempeño organizacional | `012-desempeno` | HU-104 – HU-107 (4) | 0 | 4 | 0 | 16 |

## Convenciones

- **HU-NN**: identificador estable de la historia en la v2.0. La columna *Excel* indica el código original de la matriz (`HU_xx`, `HU-UM-001`, etc.) y cuántos criterios (CA) traía; *Inferida* significa que la historia no estaba en la matriz y se dedujo de la ficha del proyecto.
- **Origen**: *Matriz Excel* (redactada de nuevo a partir de sus criterios), *Excel + completada* (se agregaron criterios o caminos de error que faltaban) o *Inferida* (nueva).
- **Prioridad** Alta / Media / Baja = P1 / P2 / P3 en las specs. **Estimación** en puntos de historia (Fibonacci 1-2-3-5-8), relativa dentro del proyecto.
- **Criterios de aceptación** en formato Dado / cuando / entonces; cada criterio es una prueba. Toda historia incluye al menos un camino de error.
- **API** y **Interfaz** son la ruta REST y la pantalla sugeridas para implementar la historia (insumo para `/speckit.plan`); el contrato definitivo lo fija el plan de cada spec.

### Definición de Terminado (común a todas las historias)

- Los escenarios de aceptación de la HU pasan como pruebas (colección Postman/Newman o pruebas automatizadas de API) y en la pantalla correspondiente.
- El endpoint valida la entrada en el servidor y responde con el sobre JSON `{ ok, data, meta, error }` y el código HTTP correcto (200/201/204/400/401/403/404/409/422).
- La pantalla valida en línea, muestra mensajes de error junto al campo, funciona de 360 a 1920 px y es operable con teclado.
- Las reglas de negocio (RN) asociadas se aplican en la capa de servicios del backend, no solo en el frontend.
- El commit/PR referencia la HU y los FR/RF que implementa (p. ej. `feat(roles): crear rol [HU-01][RF-ROL-01]`).
- Ningún secreto queda en el repositorio; los datos personales se tratan según Ley 1581 de 2012.

## Épica 1: Roles y permisos

> Proceso: Configuración · Spec: `specs/001-roles-permisos/spec.md` · SRS §4.1 · Actores: Administrador

Administra los roles y sus permisos para controlar el acceso a los procesos del aplicativo, con historial de cambios.

### HU-01 — Crear un rol

**Como** Administrador  
**quiero** crear un rol con nombre, descripción y permisos asociados  
**para** dar acceso a los usuarios a los módulos de la aplicación

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_08 (3 CA) | RF-ROL-01, RF-ROL-02 |

**Criterios de aceptación**

1. **Dado** que ingreso nombre «Bodeguero», descripción y al menos un permiso, **cuando** confirmo «¿Desea guardar el nuevo rol?», **entonces** el sistema crea el rol activo y muestra «Rol creado correctamente».
2. **Dado** un nombre de rol existente, **cuando** guardo, **entonces** el sistema responde «Ya existe un rol con ese nombre» (409).
3. **Dado** un campo obligatorio vacío, **cuando** guardo, **entonces** el sistema lo señala (422).

- **Datos:** nombre_rol (3–40, único); descripcion (5–150); permisos (≥1)
- **Interfaz:** Configuración › Roles › Nuevo rol
- **API:** `POST /api/v1/roles`

### HU-02 — Editar un rol

**Como** Administrador  
**quiero** modificar el nombre y la descripción de un rol  
**para** ajustar el acceso a los procesos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_09 (4 CA) | RF-ROL-03, RF-ROL-04, RF-ROL-05 |

**Criterios de aceptación**

1. **Dado** un rol sin usuarios, **cuando** cambio su nombre y descripción y confirmo, **entonces** se guarda, se registra en el historial y veo «Se ha editado el rol correctamente».
2. **Dado** un rol con usuarios asociados, **cuando** intento cambiar su nombre, **entonces** el sistema solo permite editar la descripción y lo explica.
3. **Dado** un usuario que no es Administrador, **cuando** intenta editar, **entonces** el sistema responde «Acceso denegado» (403).

- **Interfaz:** Configuración › Roles › Editar
- **API:** `PUT /api/v1/roles/:id`

### HU-03 — Listar roles

**Como** Administrador  
**quiero** ver los roles registrados  
**para** conocer los roles del sistema

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_06 (3 CA) | RF-ROL-06 |

**Criterios de aceptación**

1. **Dado** roles, **cuando** abro Roles, **entonces** veo nombre, descripción y estado, paginados de 10 en 10.
2. **Dado** que no hay roles, **cuando** abro la lista, **entonces** veo «No hay roles aún».

- **Interfaz:** Configuración › Roles (listado)
- **API:** `GET /api/v1/roles?page&limit`

### HU-04 — Buscar un rol

**Como** Administrador  
**quiero** buscar roles por nombre o palabras clave  
**para** encontrarlos rápido

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_07 (3 CA) | RF-ROL-07 |

**Criterios de aceptación**

1. **Dado** el buscador, **cuando** escribo «vend», **entonces** veo una lista ordenada y paginada de los roles coincidentes, o «No se encontraron resultados».

- **Interfaz:** Configuración › Roles (buscador)
- **API:** `GET /api/v1/roles?q`

### HU-05 — Ver el detalle de un rol

**Como** Administrador  
**quiero** ver la información de un rol  
**para** consultar sus datos específicos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_11 (3 CA) | RF-ROL-08 |

**Criterios de aceptación**

1. **Dado** un rol, **cuando** hago clic en su nombre o en «Ver detalle», **entonces** veo nombre, descripción, estado, fecha de creación, fecha de última modificación, usuario que lo creó y sus permisos.
2. **Dado** un usuario no autorizado, **cuando** intenta ver el detalle, **entonces** veo «Acceso denegado».

- **Interfaz:** Configuración › Roles › Detalle
- **API:** `GET /api/v1/roles/:id`

### HU-06 — Cambiar el estado de un rol

**Como** Administrador  
**quiero** activar o inactivar un rol  
**para** modificarlo cuando sea necesario

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_12 (3 CA) | RF-ROL-09, RF-ROL-10 |

**Criterios de aceptación**

1. **Dado** un rol activo sin usuarios activos, **cuando** lo inactivo y confirmo, **entonces** su etiqueta cambia a Inactivo (gris) y no se ofrece al crear usuarios.
2. **Dado** un usuario sin permisos, **cuando** intenta cambiar el estado, **entonces** veo «Acceso denegado».

- **Interfaz:** Configuración › Roles (interruptor)
- **API:** `PATCH /api/v1/roles/:id/estado`

### HU-07 — Eliminar un rol

**Como** Administrador  
**quiero** eliminar un rol que no se usa  
**para** evitar permisos innecesarios

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_10 (3 CA) | RF-ROL-11 |

**Criterios de aceptación**

1. **Dado** un rol sin usuarios, **cuando** lo elimino y confirmo, **entonces** se elimina y veo «Se ha eliminado correctamente el rol».
2. **Dado** un rol con usuarios asociados, **cuando** intento eliminarlo, **entonces** el sistema lo impide e informa la causa (409).

- **Interfaz:** Configuración › Roles (acción Eliminar)
- **API:** `DELETE /api/v1/roles/:id`

### HU-08 — Asociar permisos a un rol

**Como** Administrador  
**quiero** ver los permisos disponibles y asignar uno o varios a un rol  
**para** gestionar los accesos de los usuarios

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_02 (3 CA) | RF-ROL-12, RF-ROL-13 |

**Criterios de aceptación**

1. **Dado** un rol, **cuando** abro Permisos, **entonces** veo los permisos disponibles y selecciono uno o varios para asociarlos.
2. **Dado** la asociación guardada, **cuando** reviso el rol, **entonces** sus usuarios tienen los nuevos accesos.
3. **Dado** un permiso nuevo con un nombre con caracteres especiales (p. ej. «ver ventas!»), **cuando** lo creo, **entonces** el sistema lo rechaza (solo letras, números, _ y -).

- **Interfaz:** Configuración › Roles › Permisos
- **API:** `GET /api/v1/permisos`; `POST /api/v1/roles/:id/permisos`

### HU-09 — Listar los permisos de un rol

**Como** Administrador  
**quiero** ver los permisos de un rol con su descripción y estado  
**para** ajustarlos según las políticas de seguridad

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_01 (4 CA) | RF-ROL-14, RF-ROL-15 |

**Criterios de aceptación**

1. **Dado** un rol, **cuando** abro sus permisos, **entonces** veo nombre, descripción y estado de cada uno, paginados si son más de 10.
2. **Dado** un cambio de permisos, **cuando** ocurre, **entonces** la lista se actualiza sin recargar y el cambio queda en el historial.

- **Interfaz:** Configuración › Roles › Permisos
- **API:** `GET /api/v1/roles/:id/permisos`

### HU-10 — Buscar los permisos de un rol

**Como** Administrador  
**quiero** buscar permisos asociados a un rol por id o nombre  
**para** verificar qué accesos tiene

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 1 pts | Matriz Excel | HU_05 (3 CA) | RF-ROL-16 |

**Criterios de aceptación**

1. **Dado** los permisos de un rol, **cuando** busco «ventas», **entonces** veo los coincidentes o «No se encontraron resultados».

- **Interfaz:** Configuración › Roles › Permisos (buscador)
- **API:** `GET /api/v1/roles/:id/permisos?q`

### HU-11 — Remover un permiso de un rol

**Como** Administrador  
**quiero** retirar un permiso asociado a un rol  
**para** restringir el acceso a funciones del sistema

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_03 (3 CA) | RF-ROL-17 |

**Criterios de aceptación**

1. **Dado** un permiso seleccionado, **cuando** lo retiro y confirmo, **entonces** se desasocia y la lista se actualiza sin recargar.
2. **Dado** que es el último permiso del rol, **cuando** intento retirarlo, **entonces** el sistema lo impide.

- **Interfaz:** Configuración › Roles › Permisos (Retirar)
- **API:** `DELETE /api/v1/roles/:id/permisos/:idPermiso`

## Épica 2: Gestión de usuarios

> Proceso: Usuarios · Spec: `specs/002-gestion-usuarios/spec.md` · SRS §4.2 · Actores: Administrador, Vendedor

Administra las cuentas de la dueña, los vendedores y los clientes registrados, y permite a cada usuario mantener sus datos personales.

### HU-12 — Crear usuarios

**Como** Administrador  
**quiero** crear usuarios con nombre, apellido, documento, correo, rol y contraseña  
**para** otorgarles acceso

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_17 (3 CA) | RF-USR-01, RF-USR-02 |

**Criterios de aceptación**

1. **Dado** todos los campos válidos, **cuando** guardo, **entonces** veo «Usuario creado correctamente».
2. **Dado** un correo inválido o ya registrado o un campo vacío, **cuando** guardo, **entonces** veo «No se ha podido crear el usuario» con el detalle del campo (409/422).

- **Datos:** nombre y apellido (2–50); tipo_documento; documento (5–15, único); correo (válido, único); id_rol; contraseña (≥8, mayúscula, minúscula y signo de puntuación)
- **Interfaz:** Configuración › Usuarios › Nuevo usuario
- **API:** `POST /api/v1/usuarios`

### HU-13 — Listar usuarios

**Como** Administrador  
**quiero** ver todos los usuarios con sus datos básicos  
**para** administrarlos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_15 (3 CA) | RF-USR-03 |

**Criterios de aceptación**

1. **Dado** usuarios, **cuando** abro Usuarios, **entonces** veo nombre, correo, rol y estado, paginados si superan 10, con filtros por rol y estado.
2. **Dado** que no hay usuarios, **cuando** abro la lista, **entonces** veo «No hay usuarios aún».

- **Interfaz:** Configuración › Usuarios (listado)
- **API:** `GET /api/v1/usuarios?page&limit&rol&estado`

### HU-14 — Buscar usuarios

**Como** Administrador  
**quiero** buscar usuarios por documento, nombre o palabras clave  
**para** garantizar la calidad de sus datos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_16 (3 CA) | RF-USR-04 |

**Criterios de aceptación**

1. **Dado** el buscador, **cuando** escribo «MARÍA» o «maría», **entonces** veo los mismos resultados; si no hay, veo «No se encontraron resultados».

- **Interfaz:** Configuración › Usuarios (buscador)
- **API:** `GET /api/v1/usuarios?q`

### HU-15 — Ver el detalle de un usuario

**Como** Administrador  
**quiero** ver los datos de un usuario  
**para** revisar su información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_19 (1 CA) | RF-USR-05 |

**Criterios de aceptación**

1. **Dado** un usuario, **cuando** abro su detalle, **entonces** veo nombre, apellido, tipo y número de documento, ubicación, correo, celular, dirección, rol y estado, con la contraseña oculta.

- **Interfaz:** Configuración › Usuarios › Detalle
- **API:** `GET /api/v1/usuarios/:id`

### HU-16 — Editar un usuario

**Como** Administrador  
**quiero** editar cualquier dato de un usuario  
**para** actualizar su información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_18 (3 CA) | RF-USR-06 |

**Criterios de aceptación**

1. **Dado** un usuario, **cuando** cambio su teléfono y rol y guardo, **entonces** veo «Usuario modificado correctamente».
2. **Dado** un campo obligatorio vacío, **cuando** guardo, **entonces** veo «No se ha podido modificar el usuario» con el detalle (422).

- **Interfaz:** Configuración › Usuarios › Editar
- **API:** `PUT /api/v1/usuarios/:id`

### HU-17 — Cambiar el estado de un usuario

**Como** Administrador  
**quiero** activar o inactivar un usuario  
**para** garantizar la seguridad del sistema

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_21 (3 CA) | RF-USR-07 |

**Criterios de aceptación**

1. **Dado** un usuario, **cuando** cambio su estado y confirmo, **entonces** veo «Estado del usuario actualizado correctamente».
2. **Dado** un Vendedor, **cuando** intenta cambiar estados, **entonces** el sistema responde 403.

- **Interfaz:** Configuración › Usuarios (Cambiar estado)
- **API:** `PATCH /api/v1/usuarios/:id/estado`

### HU-18 — Eliminar un usuario

**Como** Administrador  
**quiero** eliminar un usuario sin dependencias  
**para** gestionar el acceso al aplicativo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 2 pts | Matriz Excel | HU_20 (3 CA) | RF-USR-08, RF-USR-09 |

**Criterios de aceptación**

1. **Dado** un usuario sin ventas, pedidos ni compras registrados, **cuando** confirmo «¿Está seguro de eliminar este usuario?», **entonces** se elimina y veo el mensaje de éxito.
2. **Dado** un usuario con dependencias o el único Administrador, **cuando** intento eliminarlo, **entonces** el sistema lo impide (409).

- **Interfaz:** Configuración › Usuarios (Eliminar)
- **API:** `DELETE /api/v1/usuarios/:id`

### HU-19 — Ver mi información

**Como** Vendedor  
**quiero** ver el detalle completo de mi información  
**para** mantener mis datos actualizados

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_14 (3 CA) | RF-USR-10 |

**Criterios de aceptación**

1. **Dado** que inicié sesión, **cuando** abro Mi perfil, **entonces** veo nombre, apellido, tipo y número de documento, ubicación, correo, celular, dirección y rol, ordenados y legibles, con la contraseña enmascarada.

- **Interfaz:** Mi perfil
- **API:** `GET /api/v1/usuarios/me`

### HU-20 — Editar mi información

**Como** Vendedor  
**quiero** editar mis datos personales  
**para** que sean válidos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_13 (3 CA) | RF-USR-11 |

**Criterios de aceptación**

1. **Dado** Mi perfil, **cuando** cambio nombre, apellido, correo, celular, dirección o contraseña y guardo, **entonces** veo «El usuario ha sido modificado correctamente».
2. **Dado** que intento cambiar tipo de documento, documento, ubicación o rol, **cuando** guardo, **entonces** el sistema no lo permite.

- **Interfaz:** Mi perfil › Editar
- **API:** `PUT /api/v1/usuarios/me`

### HU-21 — Generar el reporte de usuarios

**Como** Administrador  
**quiero** generar un reporte de usuarios por rol y estado  
**para** revisar las cuentas

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 2 pts | Inferida (ficha §Alcance — generación de reportes de los usuarios) | Inferida de la ficha del proyecto | RF-USR-12 |

**Criterios de aceptación**

1. **Dado** usuarios, **cuando** genero el reporte por rol y estado, **entonces** descargo un PDF o Excel con la lista y los totales.

- **Interfaz:** Configuración › Usuarios › Reporte
- **API:** `GET /api/v1/reportes/usuarios?rol&estado&formato`

## Épica 3: Gestión de acceso

> Proceso: Usuarios · Spec: `specs/003-gestion-acceso/spec.md` · SRS §4.3 · Actores: Administrador, Vendedor, Cliente

Controla el ingreso al sistema, el registro de clientes y la recuperación de contraseña.

### HU-22 — Iniciar sesión

**Como** Usuario registrado  
**quiero** ingresar con mi usuario (correo) y contraseña  
**para** usar el sistema

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_22 (3 CA) | RF-ACC-01, RF-ACC-02 |

**Criterios de aceptación**

1. **Dado** credenciales correctas de un usuario activo, **cuando** ingreso, **entonces** veo «Sesión iniciada» y entro al inicio de mi rol.
2. **Dado** credenciales incorrectas, **cuando** ingreso, **entonces** veo «El usuario o la contraseña son incorrectos» (401).
3. **Dado** campos vacíos, **cuando** intento ingresar, **entonces** el sistema lo indica sin enviar la petición.

- **Interfaz:** Inicio de sesión
- **API:** `POST /api/v1/auth/login`

### HU-23 — Cerrar sesión

**Como** Usuario autenticado  
**quiero** cerrar mi sesión  
**para** evitar que otros usen mi cuenta

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 1 pts | Matriz Excel | HU_23 (3 CA) | RF-ACC-03 |

**Criterios de aceptación**

1. **Dado** una sesión activa, **cuando** confirmo cerrar sesión, **entonces** el token se invalida en el servidor y veo «Se ha cerrado la sesión correctamente».

- **Interfaz:** Menú de usuario › Cerrar sesión
- **API:** `POST /api/v1/auth/logout`

### HU-24 — Recuperar la contraseña

**Como** Usuario registrado  
**quiero** solicitar el restablecimiento con mi correo  
**para** recuperarla en caso de olvido

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_24 (3 CA) | RF-ACC-04 |

**Criterios de aceptación**

1. **Dado** un correo válido, **cuando** envío el formulario, **entonces** veo «Se ha enviado el procedimiento para restablecer la contraseña» (si el correo existe, recibe un enlace de 30 minutos).
2. **Dado** un correo con formato inválido, **cuando** envío, **entonces** el sistema lo señala.

- **Interfaz:** Recuperar contraseña
- **API:** `POST /api/v1/auth/recuperar`

### HU-25 — Restablecer la contraseña

**Como** Usuario registrado  
**quiero** definir una nueva contraseña  
**para** ingresar nuevamente

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_25 (3 CA) | RF-ACC-05 |

**Criterios de aceptación**

1. **Dado** un enlace vigente, **cuando** ingreso contraseña y confirmación iguales con al menos 8 caracteres, una mayúscula, una minúscula y un signo de puntuación, **entonces** veo «Se ha restablecido correctamente la contraseña».
2. **Dado** que no cumple la política o no coincide, **cuando** guardo, **entonces** veo «No se ha podido restablecer la contraseña» con el motivo.

- **Interfaz:** Restablecer contraseña
- **API:** `POST /api/v1/auth/restablecer`

### HU-26 — Registrarme como cliente

**Como** Visitante  
**quiero** crear mi cuenta de cliente  
**para** hacer pedidos y consultar mis créditos y abonos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Inferida (ficha §Alcance — gestión de acceso: registrarse) | Inferida de la ficha del proyecto | RF-ACC-06, RF-ACC-07 |

**Criterios de aceptación**

1. **Dado** nombre, apellido, documento o NIT, correo, celular, dirección, ciudad, contraseña válida y la autorización de datos, **cuando** me registro, **entonces** se crea mi usuario Cliente y mi ficha de cliente al detal, pendiente de clasificación como mayorista por la bodega.
2. **Dado** un documento o correo ya registrado, **cuando** me registro, **entonces** el sistema responde 409.

- **Interfaz:** Registro de cliente
- **API:** `POST /api/v1/auth/registro`

## Épica 4: Categorías de productos

> Proceso: Compras · Spec: `specs/004-categorias/spec.md` · SRS §4.4 · Actores: Administrador

Organiza el catálogo en categorías jerárquicas (p. ej. Dama › Jeans) para facilitar la búsqueda y el control de existencias.

### HU-27 — Agregar una categoría

**Como** Administrador  
**quiero** crear una categoría con nombre, descripción y categoría padre opcional  
**para** organizar mejor los productos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Excel + completada (jerarquía de la ficha) | HU_28 (3 CA) | RF-CAT-01, RF-CAT-02 |

**Criterios de aceptación**

1. **Dado** el nombre «Jeans», una descripción y la categoría padre «Dama», **cuando** guardo, **entonces** aparece en la lista sin recargar.
2. **Dado** un nombre vacío o ya registrado, **cuando** guardo, **entonces** el sistema muestra el mensaje correspondiente (422/409).

- **Datos:** nombre (2–60, único); descripcion (≤200); id_categoria_padre (opcional, activa, sin ciclos)
- **Interfaz:** Categorías › Nueva categoría
- **API:** `POST /api/v1/categorias`

### HU-28 — Listar categorías

**Como** Administrador  
**quiero** ver las categorías ordenadas alfabéticamente  
**para** gestionarlas fácilmente

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_26 (3 CA) | RF-CAT-03 |

**Criterios de aceptación**

1. **Dado** categorías, **cuando** abro Categorías, **entonces** veo una tabla paginada ordenada alfabéticamente con nombre, categoría padre, número de productos y estado.
2. **Dado** una categoría, **cuando** la selecciono, **entonces** veo su descripción y sus productos asociados.

- **Interfaz:** Categorías (listado)
- **API:** `GET /api/v1/categorias?page&limit&estado`

### HU-29 — Buscar categorías

**Como** Administrador  
**quiero** buscar categorías por id, nombre o palabra clave  
**para** encontrarlas rápidamente

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_27 (3 CA) | RF-CAT-04 |

**Criterios de aceptación**

1. **Dado** el buscador, **cuando** escribo parte del nombre, **entonces** solo se muestran las categorías coincidentes.

- **Interfaz:** Categorías (buscador)
- **API:** `GET /api/v1/categorias?q`

### HU-30 — Ver el detalle de una categoría

**Como** Administrador  
**quiero** ver la información completa de una categoría  
**para** conocerla en detalle

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_29 (3 CA) | RF-CAT-05 |

**Criterios de aceptación**

1. **Dado** una categoría, **cuando** abro su detalle, **entonces** veo sus datos, fechas de creación y última modificación y puedo editar la descripción allí mismo.

- **Interfaz:** Categorías › Detalle
- **API:** `GET /api/v1/categorias/:id`; `PATCH /api/v1/categorias/:id`

### HU-31 — Editar una categoría

**Como** Administrador  
**quiero** modificar el nombre y la descripción de una categoría y poder restaurar una versión anterior  
**para** corregir información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Matriz Excel | HU_30 (3 CA) | RF-CAT-06, RF-CAT-07 |

**Criterios de aceptación**

1. **Dado** una categoría, **cuando** cambio su nombre y guardo, **entonces** se actualiza y la versión anterior queda en el historial.
2. **Dado** el historial, **cuando** restauro una versión anterior, **entonces** la categoría recupera esos datos y la restauración también queda registrada.

- **Interfaz:** Categorías › Editar; Categorías › Historial
- **API:** `PUT /api/v1/categorias/:id`; `GET /api/v1/categorias/:id/historial`; `POST /api/v1/categorias/:id/historial/:idHistorial/restauracion`

### HU-32 — Eliminar una categoría

**Como** Administrador  
**quiero** eliminar una categoría sin uso  
**para** mantener organizada la información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_31 (3 CA) | RF-CAT-08 |

**Criterios de aceptación**

1. **Dado** una categoría sin productos ni subcategorías, **cuando** la elimino y confirmo, **entonces** se elimina.
2. **Dado** una categoría con productos asociados, **cuando** intento eliminarla, **entonces** el sistema muestra la advertencia y no lo permite (409).

- **Interfaz:** Categorías (Eliminar)
- **API:** `DELETE /api/v1/categorias/:id`

### HU-33 — Cambiar el estado de una categoría

**Como** Administrador  
**quiero** activar o inactivar una categoría  
**para** evitar que se asocien productos a categorías no disponibles

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_32 (3 CA) | RF-CAT-09 |

**Criterios de aceptación**

1. **Dado** una categoría activa, **cuando** la inactivo con el selector, **entonces** veo «El estado de la categoría se actualizó correctamente» y ya no se ofrece al crear productos.

- **Interfaz:** Categorías (selector de estado)
- **API:** `PATCH /api/v1/categorias/:id/estado`

## Épica 5: Productos y existencias

> Proceso: Compras · Spec: `specs/005-productos/spec.md` · SRS §4.5 · Actores: Administrador, Vendedor, Cliente

Gestiona los productos con sus características, precios y existencias hasta su descontinuación, controla el stock mínimo y publica el catálogo para los clientes. Las historias de Administrador y Vendedor sobre la misma acción se unifican; los permisos marcan las diferencias.

### HU-34 — Crear un producto

**Como** Administrador o Vendedor  
**quiero** registrar un producto con código, nombre, descripción, categoría, talla, color, costo, existencia inicial, estado e imágenes  
**para** ofrecer nuevos artículos a los clientes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Matriz Excel (HU_33 administrador y HU_40 vendedor) | HU_33 (3 CA), HU_40 (3 CA) | RF-PRD-01, RF-PRD-02, RF-PRD-03, RF-PRD-04 |

**Criterios de aceptación**

1. **Dado** el código JSD-2045-30-AZ, nombre «Jean slim dama», categoría Dama › Jeans, talla 30, color azul, costo $ 40.000 y existencia 12, **cuando** guardo, **entonces** el sistema crea el producto activo con precio mayorista $ 48.000 y detal $ 50.000 y muestra «Producto creado exitosamente».
2. **Dado** un código ya registrado, **cuando** guardo, **entonces** el sistema lo rechaza (409).
3. **Dado** campos obligatorios vacíos, una categoría inactiva o un costo negativo, **cuando** guardo, **entonces** el sistema los señala (422).
4. **Dado** que soy Vendedor sin permiso de imágenes, **cuando** intento subir fotos, **entonces** la opción no está disponible (las imágenes las sube el Administrador).

- **Datos:** codigo (≤20, único); nombre (3–100); descripcion (≤300); id_categoria (activa); talla (≤10); color (≤30); costo (≥ 0); stock inicial (≥ 0, entero); stock_minimo (≥ 0); estado; imágenes (≤5, ≤2 MB)
- **Interfaz:** Productos › Nuevo producto
- **API:** `POST /api/v1/productos`; `POST /api/v1/productos/:id/imagenes`

### HU-35 — Editar un producto

**Como** Administrador o Vendedor  
**quiero** editar la información de un producto  
**para** mantener el catálogo actualizado

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel (HU_34 y HU_41) | HU_34 (3 CA), HU_41 (3 CA) | RF-PRD-05, RF-PRD-06, RF-PRD-07 |

**Criterios de aceptación**

1. **Dado** un producto seleccionado, **cuando** abro Editar, **entonces** veo sus datos actuales (nombre, descripción, categoría, costo, precios, stock y estado).
2. **Dado** cambios válidos, **cuando** confirmo «¿Realmente deseas editar la información del producto?», **entonces** se guardan y veo el mensaje de éxito; el cambio de precio queda en el historial.
3. **Dado** que intento cambiar la existencia desde Editar, **cuando** guardo, **entonces** el sistema lo impide y me remite a Ajustar existencias.

- **Interfaz:** Productos › Editar
- **API:** `PUT /api/v1/productos/:id`

### HU-36 — Cambiar el estado de un producto

**Como** Administrador o Vendedor  
**quiero** activar o inactivar un producto  
**para** controlar su ciclo de vida

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (HU_35 y HU_42) | HU_35 (3 CA), HU_42 (3 CA) | RF-PRD-08, RF-PRD-09, RF-PRD-10 |

**Criterios de aceptación**

1. **Dado** un producto descontinuado por el proveedor o sin ventas en 6 meses, **cuando** lo inactivo con el motivo y confirmo, **entonces** deja de verse en el catálogo y de venderse, y veo el mensaje de éxito.
2. **Dado** un producto con unidades separadas en pedidos pendientes, **cuando** intento inactivarlo, **entonces** el sistema lo advierte y pide confirmación.

- **Interfaz:** Productos (acción Cambiar estado)
- **API:** `PATCH /api/v1/productos/:id/estado`; `GET /api/v1/productos/sin-ventas?meses=6`

### HU-37 — Listar productos

**Como** Administrador o Vendedor  
**quiero** ver la lista de productos con filtros  
**para** gestionar su información básica

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (HU_36 y HU_43) | HU_36 (3 CA), HU_43 (3 CA) | RF-PRD-11, RF-PRD-12 |

**Criterios de aceptación**

1. **Dado** productos, **cuando** abro Productos, **entonces** veo código, nombre, categoría, talla, color, precio detal, existencia disponible y estado, paginados de 10 en 10.
2. **Dado** la lista, **cuando** filtro por categoría y estado, **entonces** se ajusta; si soy Vendedor sin permiso de costos, no veo el costo.

- **Interfaz:** Productos (listado)
- **API:** `GET /api/v1/productos?page&limit&categoria&estado`

### HU-38 — Buscar productos

**Como** Administrador o Vendedor  
**quiero** buscar productos por código, nombre o palabras clave  
**para** encontrarlos rápidamente

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (HU_37 y HU_44) | HU_37 (3 CA), HU_44 (3 CA) | RF-PRD-13 |

**Criterios de aceptación**

1. **Dado** el buscador, **cuando** escribo «jean» o «JEAN», **entonces** veo solo los productos coincidentes en nombre, código o descripción, paginados si superan 10.

- **Interfaz:** Productos (buscador)
- **API:** `GET /api/v1/productos?q`

### HU-39 — Ver el detalle de un producto

**Como** Administrador o Vendedor  
**quiero** ver toda la información de un producto en un modal  
**para** revisarla antes de venderlo o editarlo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Excel + completada (la matriz lo limitaba al Administrador; el Vendedor lo ve sin costos) | HU_38 (3 CA) | RF-PRD-14 |

**Criterios de aceptación**

1. **Dado** la lista, **cuando** pulso Ver detalle, **entonces** se abre un modal con id, código, nombre, descripción, categoría, talla, color, precios, estado, existencia, unidades separadas e imágenes.
2. **Dado** que soy Vendedor sin permiso de costos, **cuando** abro el detalle, **entonces** no veo costo ni margen.

- **Interfaz:** Productos › Detalle (modal)
- **API:** `GET /api/v1/productos/:id`

### HU-40 — Analizar el comportamiento de un producto

**Como** Vendedor  
**quiero** ver para un rango de fechas las ventas, las variaciones de inventario y los cambios de estado de un producto  
**para** definir estrategias de venta

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 3 pts | Matriz Excel | HU_45 (3 CA) | RF-PRD-15 |

**Criterios de aceptación**

1. **Dado** un producto y un rango de fechas, **cuando** abro su comportamiento, **entonces** veo unidades vendidas por semana, movimientos de inventario paginados y cambios de estado.

- **Interfaz:** Productos › Detalle › Comportamiento
- **API:** `GET /api/v1/productos/:id/comportamiento?desde&hasta`

### HU-41 — Eliminar un producto

**Como** Administrador o Vendedor  
**quiero** eliminar un producto sin transacciones  
**para** mantener depurado el catálogo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 2 pts | Matriz Excel (HU_39 y HU_46) | HU_39 (3 CA), HU_46 (3 CA) | RF-PRD-16, RF-PRD-17 |

**Criterios de aceptación**

1. **Dado** un producto sin compras, pedidos ni ventas, **cuando** confirmo «¿Está seguro de que desea eliminar este producto?», **entonces** se elimina y queda registrado quién y cuándo lo eliminó.
2. **Dado** un producto con transacciones, **cuando** intento eliminarlo, **entonces** el sistema lo impide y sugiere inactivarlo (409).

- **Interfaz:** Productos (Eliminar)
- **API:** `DELETE /api/v1/productos/:id`

### HU-42 — Recibir alertas de existencias bajas

**Como** Administrador  
**quiero** ver los productos cuya existencia está por debajo del mínimo  
**para** saber qué comprar sin revisar la bodega a mano

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Inferida (ficha — la dueña revisa manualmente los productos con pocas cantidades antes de comprar) | Inferida de la ficha del proyecto | RF-PRD-18, RF-PRD-19 |

**Criterios de aceptación**

1. **Dado** productos con existencia disponible menor o igual a su mínimo, **cuando** abro Existencias bajas, **entonces** los veo con existencia, mínimo, último proveedor y última fecha de compra.
2. **Dado** la lista, **cuando** pulso «Crear compra», **entonces** se abre una compra con esos productos precargados.
3. **Dado** que un producto baja del mínimo por una venta, **cuando** se registra, **entonces** aparece en la alerta del tablero.

- **Interfaz:** Productos › Existencias bajas; Inicio (alerta)
- **API:** `GET /api/v1/productos/existencias-bajas`

### HU-43 — Ajustar existencias por inventario físico

**Como** Administrador  
**quiero** registrar ajustes de existencias con motivo  
**para** corregir diferencias entre el sistema y la bodega

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Inferida (ficha — control de existencias) | Inferida de la ficha del proyecto | RF-PRD-20, RF-PRD-21, RF-PRD-22 |

**Criterios de aceptación**

1. **Dado** un producto con existencia 12 en el sistema y 10 en el conteo, **cuando** registro el ajuste a 10 con el motivo «Conteo físico», **entonces** la existencia queda en 10 y se registra un movimiento de ajuste de −2.
2. **Dado** un ajuste que dejaría la existencia por debajo de las unidades separadas, **cuando** lo registro, **entonces** el sistema lo impide (409).
3. **Dado** un producto, **cuando** abro su kardex, **entonces** veo todos sus movimientos con fecha, tipo, cantidad, documento y usuario.

- **Interfaz:** Productos › Ajustar existencias; Productos › Kardex
- **API:** `POST /api/v1/productos/:id/ajustes`; `GET /api/v1/productos/:id/movimientos`

### HU-44 — Consultar el catálogo

**Como** Cliente o Visitante  
**quiero** ver el catálogo de productos disponibles con fotos, tallas, colores y precio  
**para** elegir lo que voy a pedir sin esperar el catálogo por WhatsApp

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Inferida (ficha — catálogo enviado por difusión de WhatsApp; HU_35 menciona la tienda en línea) | Inferida de la ficha del proyecto | RF-PRD-23, RF-PRD-24 |

**Criterios de aceptación**

1. **Dado** productos activos con existencia, **cuando** abro el catálogo, **entonces** los veo por categoría con foto, nombre, tallas y colores disponibles y el precio según mi tipo de cliente (detal para visitantes).
2. **Dado** un producto sin existencia disponible, **cuando** aparece, **entonces** se muestra «Agotado».
3. **Dado** el catálogo, **cuando** filtro por categoría, talla o color, **entonces** se ajusta.

- **Interfaz:** Catálogo (público y portal del cliente)
- **API:** `GET /api/v1/catalogo?categoria&talla&color&q`

## Épica 6: Proveedores

> Proceso: Compras · Spec: `specs/006-proveedores/spec.md` · SRS §4.6 · Actores: Administrador, Vendedor

Organiza la información de los proveedores de ropa (empresa, régimen, contacto) para gestionar las compras.

### HU-45 — Crear un proveedor

**Como** Administrador  
**quiero** registrar un proveedor con NIT, razón social, ciudad, contacto y datos de comunicación  
**para** gestionar sus productos y compras

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_49 (3 CA) | RF-PRO-01 |

**Criterios de aceptación**

1. **Dado** todos los campos obligatorios válidos, **cuando** guardo, **entonces** veo «Se ha agregado correctamente el proveedor».
2. **Dado** un NIT o documento de contacto ya registrado o un correo inválido, **cuando** guardo, **entonces** veo «No se ha podido agregar el proveedor» con el detalle.

- **Interfaz:** Proveedores › Nuevo proveedor
- **API:** `POST /api/v1/proveedores`

### HU-46 — Listar proveedores

**Como** Administrador o Vendedor  
**quiero** ver los proveedores activos  
**para** tomar decisiones de aprovisionamiento

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (HU_47 y HU_54) | HU_47 (3 CA), HU_54 (3 CA) | RF-PRO-02 |

**Criterios de aceptación**

1. **Dado** proveedores, **cuando** abro Proveedores, **entonces** veo NIT, razón social, correo, teléfono, ciudad, régimen y estado de los activos, paginados.
2. **Dado** que no hay proveedores, **cuando** abro la lista, **entonces** veo «No hay proveedores aún»; el Administrador puede incluir inactivos con un filtro.

- **Interfaz:** Proveedores (listado)
- **API:** `GET /api/v1/proveedores?page&limit&estado`

### HU-47 — Buscar proveedores

**Como** Administrador o Vendedor  
**quiero** buscar proveedores por NIT, razón social, teléfono, ubicación o correo  
**para** hacerles seguimiento

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel (HU_48 y HU_55) | HU_48 (3 CA), HU_55 (3 CA) | RF-PRO-03 |

**Criterios de aceptación**

1. **Dado** el buscador, **cuando** escribo parte de la razón social en minúsculas, **entonces** veo los coincidentes en menos de 3 segundos, o «No se encontraron resultados».

- **Interfaz:** Proveedores (buscador)
- **API:** `GET /api/v1/proveedores?q`

### HU-48 — Ver el detalle de un proveedor

**Como** Administrador o Vendedor  
**quiero** ver toda la información de un proveedor  
**para** asegurarme de que sea precisa

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel (HU_52 y HU_56) | HU_52 (1 CA), HU_56 (1 CA) | RF-PRO-04 |

**Criterios de aceptación**

1. **Dado** un proveedor, **cuando** abro su detalle, **entonces** veo NIT, razón social, contacto con documento, ubicación, dirección, correo, teléfono, estado y sus últimas compras.

- **Interfaz:** Proveedores › Detalle
- **API:** `GET /api/v1/proveedores/:id`

### HU-49 — Modificar un proveedor

**Como** Administrador  
**quiero** actualizar los datos de un proveedor  
**para** mantener su información correcta

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_50 (3 CA) | RF-PRO-05 |

**Criterios de aceptación**

1. **Dado** un proveedor activo, **cuando** cambio su teléfono y guardo, **entonces** veo «Se ha modificado correctamente el proveedor».
2. **Dado** un proveedor con compras, **cuando** intento cambiar su NIT o razón social, **entonces** el sistema lo impide.
3. **Dado** un proveedor inactivo, **cuando** intento modificarlo, **entonces** el sistema lo impide.

- **Interfaz:** Proveedores › Editar
- **API:** `PUT /api/v1/proveedores/:id`

### HU-50 — Cambiar el estado de un proveedor

**Como** Administrador  
**quiero** activar o inactivar un proveedor  
**para** gestionar su disponibilidad

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_53 (2 CA) | RF-PRO-06 |

**Criterios de aceptación**

1. **Dado** un proveedor activo, **cuando** lo inactivo y confirmo, **entonces** deja de ofrecerse en las compras nuevas.

- **Interfaz:** Proveedores (Cambiar estado)
- **API:** `PATCH /api/v1/proveedores/:id/estado`

### HU-51 — Eliminar un proveedor

**Como** Administrador  
**quiero** eliminar un proveedor sin compras  
**para** mantener solo los proveedores reales

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 2 pts | Matriz Excel | HU_51 (2 CA) | RF-PRO-07 |

**Criterios de aceptación**

1. **Dado** un proveedor sin compras, **cuando** lo elimino y confirmo, **entonces** veo «Se ha eliminado correctamente el proveedor».
2. **Dado** un proveedor con compras, **cuando** intento eliminarlo, **entonces** el sistema lo impide (409).

- **Interfaz:** Proveedores (Eliminar)
- **API:** `DELETE /api/v1/proveedores/:id`

## Épica 7: Compras

> Proceso: Compras · Spec: `specs/007-compras/spec.md` · SRS §4.7 · Actores: Administrador, Vendedor

Registra las compras a proveedores con sus productos, cantidades y costos, actualiza existencias y costo promedio, y permite consultar, anular y documentar en PDF cada compra.

### HU-52 — Crear una compra

**Como** Administrador  
**quiero** registrar una compra con proveedor, método de pago, fecha y productos  
**para** adquirir los productos que necesita el negocio

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Matriz Excel | HU_60 (3 CA) | RF-COM-01, RF-COM-02 |

**Criterios de aceptación**

1. **Dado** el proveedor (lista buscable), método de pago, fecha de compra no futura y al menos un producto con cantidad y costo, **cuando** confirmo, **entonces** el sistema registra la compra con código consecutivo, suma las existencias, recalcula el costo promedio y precios y muestra «Se ha registrado correctamente la compra».
2. **Dado** un total de 0, una fecha futura o sin productos, **cuando** confirmo, **entonces** veo «No se ha podido registrar la compra» con el motivo (422).
3. **Dado** un proveedor inactivo, **cuando** lo busco, **entonces** no aparece en la lista.

- **Datos:** id_proveedor (activo); metodo_pago; fecha_compra (≤ hoy); productos (≥1): cantidad (entero > 0), costo_unitario (> 0)
- **Interfaz:** Compras › Nueva compra
- **API:** `POST /api/v1/compras`

### HU-53 — Gestionar los productos de la compra

**Como** Administrador  
**quiero** agregar productos a la compra, ajustar sus unidades y quitarlos antes de guardar  
**para** relacionar correctamente los productos comprados

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel (HU_61 agregar y HU_59 eliminar productos de la compra) | HU_61 (2 CA), HU_59 (2 CA) | RF-COM-03, RF-COM-04 |

**Criterios de aceptación**

1. **Dado** la compra en edición, **cuando** agrego un producto, **entonces** aparece en la tabla con nombre, costo, cantidad y acciones, y el total se recalcula.
2. **Dado** un producto en la tabla, **cuando** aumento o disminuyo unidades o lo quito (con confirmación), **entonces** el total se actualiza.
3. **Dado** que agrego un producto ya incluido, **cuando** lo selecciono, **entonces** se suman las cantidades en la misma línea.
4. **Dado** una compra ya registrada, **cuando** intento quitarle productos, **entonces** el sistema lo impide (se anula la compra completa).

- **Interfaz:** Compras › Nueva compra (tabla de productos)
- **API:** `(parte de POST /api/v1/compras)`

### HU-54 — Listar compras

**Como** Administrador o Vendedor  
**quiero** ver las compras realizadas  
**para** gestionar el inventario

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (HU_57 y HU_65) | HU_57 (3 CA), HU_65 (3 CA) | RF-COM-05 |

**Criterios de aceptación**

1. **Dado** compras, **cuando** abro Compras, **entonces** veo código, fecha, proveedor, total y estado con etiqueta de color, en orden descendente, paginados, con textos largos truncados.
2. **Dado** que no hay compras, **cuando** abro la lista, **entonces** veo «No hay compras aún».

- **Interfaz:** Compras (listado)
- **API:** `GET /api/v1/compras?page&limit&estado`

### HU-55 — Buscar compras

**Como** Administrador o Vendedor  
**quiero** buscar compras por código, fecha, proveedor o total  
**para** hacer seguimiento a las adquisiciones

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel (HU_58 y HU_66) | HU_58 (3 CA), HU_66 (3 CA) | RF-COM-06 |

**Criterios de aceptación**

1. **Dado** el buscador, **cuando** busco por proveedor y fecha, **entonces** veo los coincidentes en menos de 3 segundos o «No se encontraron resultados».

- **Interfaz:** Compras (buscador)
- **API:** `GET /api/v1/compras?q&proveedor&desde&hasta`

### HU-56 — Ver el detalle de una compra

**Como** Administrador o Vendedor  
**quiero** ver toda la información de una compra  
**para** revisarla

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel (HU_62 y HU_67) | HU_62 (1 CA), HU_67 (1 CA) | RF-COM-07 |

**Criterios de aceptación**

1. **Dado** una compra, **cuando** abro su detalle, **entonces** veo código, proveedor, método de pago, fecha de registro, fecha de compra, productos (nombre, costo, cantidad, subtotal), total y estado.

- **Interfaz:** Compras › Detalle
- **API:** `GET /api/v1/compras/:id`

### HU-57 — Anular una compra

**Como** Administrador  
**quiero** anular una compra registrada incorrectamente  
**para** corregir el inventario

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_63 (3 CA) | RF-COM-08, RF-COM-09 |

**Criterios de aceptación**

1. **Dado** una compra registrada, **cuando** la busco, la selecciono y confirmo la anulación con motivo, **entonces** su estado pasa a anulada, las existencias se descuentan y veo «Se ha anulado correctamente la compra».
2. **Dado** que las unidades de la compra ya se vendieron y la existencia quedaría negativa, **cuando** intento anularla, **entonces** el sistema lo impide indicando los productos afectados (409).

- **Interfaz:** Compras › Detalle (Anular)
- **API:** `PATCH /api/v1/compras/:id/anulacion`

### HU-58 — Generar el PDF de una compra

**Como** Administrador  
**quiero** generar el PDF de una compra  
**para** tener su trazabilidad

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_64 (1 CA) | RF-COM-10 |

**Criterios de aceptación**

1. **Dado** una compra, **cuando** genero el PDF, **entonces** obtengo en menos de 5 segundos un documento con número, fecha, proveedor y productos comprados.

- **Interfaz:** Compras › Detalle (PDF)
- **API:** `GET /api/v1/compras/:id/pdf`

### HU-59 — Generar el PDF de compras de un periodo

**Como** Vendedor  
**quiero** generar un PDF con las compras de un mes  
**para** tener un registro formal de las adquisiciones

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 2 pts | Matriz Excel | HU_68 (1 CA) | RF-COM-11 |

**Criterios de aceptación**

1. **Dado** un mes, **cuando** genero el reporte, **entonces** descargo un PDF con las compras del periodo y su total en menos de 5 segundos.

- **Interfaz:** Compras › Reporte del mes
- **API:** `GET /api/v1/reportes/compras?mes&formato=pdf`

## Épica 8: Clientes

> Proceso: Ventas · Spec: `specs/008-clientes/spec.md` · SRS §4.8 · Actores: Administrador, Vendedor

Gestiona la información de los clientes, su tipo (mayorista o detal), su ciudad (para envíos) y el vendedor asignado.

### HU-60 — Agregar un cliente

**Como** Administrador o Vendedor  
**quiero** registrar un cliente con su tipo, NIT o documento, contacto y ubicación  
**para** gestionarlo en el sistema

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Excel + completada (se agrega el tipo de cliente y el vendedor asignado) | HU_70 (3 CA) | RF-CLI-01, RF-CLI-02 |

**Criterios de aceptación**

1. **Dado** tipo mayorista, NIT, razón social, nombre de contacto, apellido, documento, correo, teléfono, dirección, ciudad y la autorización de datos, **cuando** guardo, **entonces** veo el mensaje de registro exitoso.
2. **Dado** un NIT o razón social ya registrados, **cuando** guardo, **entonces** el sistema responde 409.
3. **Dado** un cliente al detal sin NIT, **cuando** guardo con documento personal, **entonces** se registra (NIT y razón social son obligatorios solo para mayoristas que sean empresa).

- **Datos:** tipo_cliente; nit (≤15, único) y razon_social (≤100, única) si es empresa; nombre_contacto y apellido (2–50); tipo y numero_documento (único); correo (válido); telefono (10 dígitos); direccion (≤120); ciudad (≤60); id_vendedor_asignado (opcional)
- **Interfaz:** Clientes › Nuevo cliente
- **API:** `POST /api/v1/clientes`

### HU-61 — Listar clientes

**Como** Administrador o Vendedor  
**quiero** ver los clientes registrados  
**para** consultar su información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (fila HU_72 «listar») | HU_72 (6 CA) | RF-CLI-03 |

**Criterios de aceptación**

1. **Dado** clientes, **cuando** abro Clientes, **entonces** veo razón social o nombre, contacto, documento, correo, teléfono, ciudad, tipo y estado, paginados si superan 10.
2. **Dado** un error al cargar, **cuando** abro la lista, **entonces** veo «No se han podido cargar los clientes. Intente nuevamente».

- **Interfaz:** Clientes (listado)
- **API:** `GET /api/v1/clientes?page&limit&tipo&estado`

### HU-62 — Buscar clientes

**Como** Administrador o Vendedor  
**quiero** buscar clientes por nombre o documento  
**para** encontrar rápidamente uno específico

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 1 pts | Matriz Excel | HU_69 (3 CA) | RF-CLI-04 |

**Criterios de aceptación**

1. **Dado** el buscador, **cuando** escribo, **entonces** los resultados se filtran en tiempo real; si no hay coincidencias, veo un mensaje.

- **Interfaz:** Clientes (buscador)
- **API:** `GET /api/v1/clientes?q`

### HU-63 — Ver el detalle de un cliente

**Como** Administrador o Vendedor  
**quiero** ver toda la información de un cliente  
**para** gestionarlo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_71 (3 CA) | RF-CLI-05 |

**Criterios de aceptación**

1. **Dado** la lista, **cuando** pulso Ver detalle, **entonces** veo todos sus datos, su crédito (si tiene) y sus últimos pedidos.
2. **Dado** un error al cargar, **cuando** abro el detalle, **entonces** veo «No se pudo cargar la información del cliente. Por favor intente de nuevo».

- **Interfaz:** Clientes › Detalle
- **API:** `GET /api/v1/clientes/:id`

### HU-64 — Editar un cliente

**Como** Administrador o Vendedor  
**quiero** actualizar los datos de un cliente  
**para** tenerlos completos y al día

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel (fila HU_72 «editar») | HU_72 (6 CA) | RF-CLI-06 |

**Criterios de aceptación**

1. **Dado** un cliente, **cuando** edito su teléfono y guardo, **entonces** veo «Datos del cliente actualizados correctamente»; si falla, veo el mensaje de error.

- **Interfaz:** Clientes › Editar
- **API:** `PUT /api/v1/clientes/:id`

### HU-65 — Eliminar un cliente

**Como** Administrador  
**quiero** eliminar un cliente sin pedidos  
**para** mantener organizada la base de datos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 2 pts | Matriz Excel | HU_73 (3 CA) | RF-CLI-07 |

**Criterios de aceptación**

1. **Dado** un cliente sin pedidos, **cuando** lo elimino y confirmo, **entonces** se elimina y se notifica el resultado.
2. **Dado** un cliente con pedidos, **cuando** intento eliminarlo, **entonces** el sistema lo impide (409).

- **Interfaz:** Clientes (Eliminar)
- **API:** `DELETE /api/v1/clientes/:id`

### HU-66 — Cambiar el estado de un cliente

**Como** Administrador  
**quiero** activar o desactivar un cliente  
**para** controlar sus operaciones

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_74 (3 CA) | RF-CLI-08 |

**Criterios de aceptación**

1. **Dado** un cliente activo, **cuando** lo desactivo con el interruptor, **entonces** no puede hacer pedidos ni compras nuevas.
2. **Dado** un cliente con pedidos pendientes, **cuando** intento desactivarlo, **entonces** veo una advertencia y debo confirmar.

- **Interfaz:** Clientes (interruptor de estado)
- **API:** `PATCH /api/v1/clientes/:id/estado`

## Épica 9: Pedidos

> Proceso: Ventas · Spec: `specs/009-pedidos/spec.md` · SRS §4.9 · Actores: Administrador, Vendedor, Cliente

Gestiona los pedidos de los clientes (tomados por la bodega o hechos por el cliente): separación de productos por 24 horas, confirmación, preparación, pago o cargo al crédito, entrega o envío por transportadora, anulación e informes.

### HU-67 — Crear un pedido (bodega)

**Como** Administrador o Vendedor  
**quiero** registrar el pedido de un cliente con método de pago y productos  
**para** tener la información de los pedidos de mis clientes

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Matriz Excel (HU_97 y HU_120) | HU_97, HU_120 | RF-PED-01, RF-PED-02, RF-PED-03 |

**Criterios de aceptación**

1. **Dado** un cliente activo (lista desplegable) y al menos un producto con cantidad disponible, **cuando** registro el pedido, **entonces** se crea en estado pendiente con fecha del servidor, precios según el tipo de cliente, los productos quedan separados y veo «Se ha registrado correctamente el pedido».
2. **Dado** un total de 0 o sin productos, **cuando** registro, **entonces** veo «No se ha podido registrar el pedido» con el motivo.
3. **Dado** un cliente con crédito vigente y método de pago crédito, **cuando** registro, **entonces** el sistema verifica que el total no supere el cupo disponible (409 si lo supera).

- **Datos:** id_cliente (activo); metodo_pago (efectivo | transferencia | crédito); productos (≥1): cantidad (entero > 0, ≤ disponible)
- **Interfaz:** Pedidos › Nuevo pedido
- **API:** `POST /api/v1/pedidos`

### HU-68 — Hacer un pedido como cliente

**Como** Cliente  
**quiero** crear un pedido desde el catálogo  
**para** satisfacer mi demanda sin depender del chat

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Matriz Excel | HU_111 | RF-PED-04, RF-PED-05 |

**Criterios de aceptación**

1. **Dado** que inicié sesión, **cuando** agrego productos al pedido y elijo el método de pago, **entonces** el cliente se autocompleta con mi usuario (no editable) y el pedido se crea pendiente con los productos separados.
2. **Dado** una cantidad mayor a la disponible, **cuando** confirmo, **entonces** el sistema me indica las unidades disponibles.
3. **Dado** el pedido creado, **cuando** la bodega lo confirma, **entonces** recibo un correo con el total y el plazo de 24 horas para pagar.

- **Interfaz:** Portal del cliente › Catálogo › Mi pedido
- **API:** `POST /api/v1/clientes/me/pedidos`

### HU-69 — Agregar productos al pedido

**Como** Administrador, Vendedor o Cliente  
**quiero** buscar y agregar productos a un pedido  
**para** incluir lo que el cliente necesita

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel (HU_100, HU_110 y HU_124) | HU_100, HU_110, HU_124 | RF-PED-06, RF-PED-07 |

**Criterios de aceptación**

1. **Dado** un pedido pendiente, **cuando** busco un producto en el desplegable y lo agrego con cantidad 3, **entonces** aparece en el pedido y el total se recalcula.
2. **Dado** un producto ya incluido, **cuando** lo agrego de nuevo, **entonces** se actualiza su cantidad en lugar de duplicarlo.
3. **Dado** una cantidad de 0 o un pedido anulado o entregado, **cuando** intento agregar, **entonces** el sistema lo impide.

- **Interfaz:** Pedidos › Detalle (Agregar producto)
- **API:** `POST /api/v1/pedidos/:id/productos`

### HU-70 — Quitar un producto del pedido

**Como** Cliente, Vendedor o Administrador  
**quiero** quitar un producto de un pedido  
**para** que solo incluya lo que realmente se necesita

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_114 | RF-PED-08, RF-PED-09 |

**Criterios de aceptación**

1. **Dado** un pedido pendiente o en preparación, **cuando** quito un producto y confirmo, **entonces** se libera su stock separado y se recalcula el total.
2. **Dado** un pedido confirmado con pago, entregado o enviado, **cuando** intento quitar un producto, **entonces** el sistema lo impide explicando la razón.

- **Interfaz:** Pedidos › Detalle (Quitar producto)
- **API:** `DELETE /api/v1/pedidos/:id/productos/:idProducto`

### HU-71 — Cambiar el estado del pedido

**Como** Administrador o Vendedor  
**quiero** llevar el pedido por sus estados (confirmado, preparando, entregado, enviado)  
**para** hacer seguimiento a cada pedido en su ciclo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Excel + completada (HU_101 y HU_123 tienen título de eliminar producto pero sus criterios son de cambio de estado) | HU_101, HU_123 | RF-PED-10, RF-PED-11, RF-PED-12, RF-PED-13 |

**Criterios de aceptación**

1. **Dado** un pedido pendiente, **cuando** lo confirmo, **entonces** el sistema registra la fecha de confirmación y el vencimiento de pago a 24 horas (si no es a crédito) y lo notifica al cliente.
2. **Dado** un pedido confirmado, **cuando** lo paso a preparando y luego a entregado, **entonces** veo el mensaje de confirmación de cada cambio; al entregarse, las unidades separadas se descuentan del stock.
3. **Dado** un pedido con saldo pendiente sin crédito, **cuando** intento marcarlo entregado o enviado, **entonces** el sistema lo impide hasta que esté pagado.
4. **Dado** un pedido que requiere envío, **cuando** lo marco enviado con transportadora y número de guía, **entonces** el cliente recibe la guía por correo.

- **Interfaz:** Pedidos › Detalle (selector de estado)
- **API:** `PATCH /api/v1/pedidos/:id/estado`

### HU-72 — Listar pedidos

**Como** Administrador, Vendedor o Cliente  
**quiero** ver los pedidos con su estado  
**para** revisarlos y gestionarlos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (HU_95, HU_121 y la fila HU_109 «listar» del cliente) | HU_95 (3 CA), HU_121, HU_109 (6 CA) | RF-PED-14, RF-PED-15 |

**Criterios de aceptación**

1. **Dado** pedidos, **cuando** abro Pedidos, **entonces** veo número, cliente, fecha, tipo de pago, total, saldo, estado y vencimiento de pago, en orden descendente, paginados, con textos largos truncados.
2. **Dado** que soy Cliente, **cuando** abro Mis pedidos, **entonces** solo veo los míos.
3. **Dado** que no hay pedidos, **cuando** abro la lista, **entonces** veo «No hay pedidos aún».

- **Interfaz:** Pedidos (listado); Portal del cliente › Mis pedidos
- **API:** `GET /api/v1/pedidos?page&limit&estado`; `GET /api/v1/clientes/me/pedidos`

### HU-73 — Buscar pedidos

**Como** Administrador, Vendedor o Cliente  
**quiero** buscar pedidos por código, fecha, cliente o total  
**para** revisar su información

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel (HU_96, HU_122 y la fila HU_109 «buscar» del cliente) | HU_96 (1 CA), HU_122, HU_109 (6 CA) | RF-PED-16 |

**Criterios de aceptación**

1. **Dado** el buscador, **cuando** busco por código o fecha sin importar mayúsculas, **entonces** veo los coincidentes o «No se encontraron resultados».

- **Interfaz:** Pedidos (buscador)
- **API:** `GET /api/v1/pedidos?q&desde&hasta&cliente`

### HU-74 — Ver el detalle de un pedido

**Como** Administrador, Vendedor o Cliente  
**quiero** ver la información completa de un pedido  
**para** hacer seguimiento a su estado

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel (HU_99, HU_112 y HU_125) | HU_99, HU_112, HU_125 | RF-PED-17 |

**Criterios de aceptación**

1. **Dado** un pedido, **cuando** abro su detalle, **entonces** veo cliente, método de pago, fechas de registro, confirmación y vencimiento, productos (nombre, precio, cantidad, subtotal), total, abonos, saldo, estado y datos de envío.

- **Interfaz:** Pedidos › Detalle
- **API:** `GET /api/v1/pedidos/:id`

### HU-75 — Anular un pedido

**Como** Administrador o Vendedor  
**quiero** anular un pedido incorrecto  
**para** corregir información errónea y liberar la mercancía

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel (HU_98; HU_127 tiene el título «anular un pedido» del vendedor, aunque sus criterios copian los de listar abonos) | HU_98, HU_127 | RF-PED-18, RF-PED-19 |

**Criterios de aceptación**

1. **Dado** un pedido no entregado, **cuando** lo anulo con motivo y confirmo, **entonces** su estado pasa a anulado, el stock separado vuelve a la existencia disponible y veo «Se ha anulado correctamente el pedido».
2. **Dado** un pedido con abonos, **cuando** lo anulo, **entonces** los abonos quedan como saldo a favor del cliente o pendientes de devolución.
3. **Dado** un pedido entregado o enviado, **cuando** intento anularlo, **entonces** el sistema lo impide.

- **Interfaz:** Pedidos › Detalle (Anular)
- **API:** `PATCH /api/v1/pedidos/:id/anulacion`

### HU-76 — Generar el PDF de un pedido

**Como** Administrador, Vendedor o Cliente  
**quiero** generar el PDF de un pedido  
**para** tener un archivo con su información completa

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel (HU_102, HU_113 y HU_126) | HU_102, HU_113, HU_126 | RF-PED-20 |

**Criterios de aceptación**

1. **Dado** un pedido, **cuando** genero el PDF, **entonces** obtengo en menos de 5 segundos un documento de máximo 10 MB con encabezado de la bodega, cliente, productos, total, abonos y saldo.

- **Interfaz:** Pedidos › Detalle (PDF)
- **API:** `GET /api/v1/pedidos/:id/pdf`

### HU-77 — Anular automáticamente los pedidos no pagados en 24 horas

**Como** Administrador  
**quiero** que el sistema anule los pedidos confirmados sin pago a las 24 horas  
**para** que los productos vuelvan al stock sin control manual

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Inferida (ficha — si el cliente no paga en 24 horas los productos vuelven al stock y se cancela el pedido; plan separe de 24 horas) | Inferida de la ficha del proyecto | RF-PED-21, RF-PED-22, RF-PED-23 |

**Criterios de aceptación**

1. **Dado** un pedido confirmado el lunes a las 10:00 sin crédito y con saldo, **cuando** son las 10:00 del martes, **entonces** el proceso lo anula con motivo «Vencido sin pago», devuelve el stock y notifica al cliente.
2. **Dado** un pedido pagado no recogido, **cuando** pasan 24 horas, **entonces** no se anula y queda en bodega.
3. **Dado** un pedido a crédito, **cuando** pasan 24 horas, **entonces** no se anula.
4. **Dado** pedidos por vencer en 2 horas, **cuando** abro el tablero, **entonces** aparecen en la alerta.

- **Interfaz:** Inicio (alerta de pedidos por vencer)
- **API:** `(tarea programada cada 5 minutos)`; `GET /api/v1/pedidos/por-vencer?horas=2`

### HU-78 — Registrar el envío por transportadora

**Como** Vendedor  
**quiero** registrar el envío de los pedidos de clientes fuera de Medellín  
**para** que el cliente reciba su mercancía y pueda rastrearla

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Inferida (ficha — si el cliente mayorista no es de Medellín se envía por transportadora luego del pago) | Inferida de la ficha del proyecto | RF-PED-24 |

**Criterios de aceptación**

1. **Dado** un pedido pagado de un cliente de Pereira, **cuando** registro la transportadora «Servientrega», el número de guía y el valor del flete, **entonces** el pedido pasa a enviado y el cliente recibe la guía por correo.
2. **Dado** un pedido con saldo pendiente sin crédito, **cuando** intento registrar el envío, **entonces** el sistema lo impide.

- **Interfaz:** Pedidos › Detalle (Registrar envío)
- **API:** `PATCH /api/v1/pedidos/:id/envio`

### HU-79 — Generar el informe de pedidos

**Como** Administrador  
**quiero** generar un informe de pedidos por periodo y estado  
**para** medir los tiempos de entrega y los pedidos anulados

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 2 pts | Inferida (ficha §Alcance — generar informes de los pedidos) | Inferida de la ficha del proyecto | RF-PED-25 |

**Criterios de aceptación**

1. **Dado** un periodo, **cuando** genero el informe, **entonces** veo pedidos por estado, total vendido, anulados por vencimiento y tiempo promedio entre confirmación y entrega, exportable a PDF y Excel.

- **Interfaz:** Pedidos › Informe
- **API:** `GET /api/v1/reportes/pedidos?desde&hasta&formato`

## Épica 10: Créditos y abonos

> Proceso: Ventas · Spec: `specs/010-creditos-abonos/spec.md` · SRS §4.10 · Actores: Administrador, Vendedor, Cliente

Gestiona la cartera de los mayoristas con crédito (cupo, día de pago acordado, saldo) y los abonos de los clientes a sus pedidos, que reducen el saldo del pedido y, si es a crédito, el del crédito.

### HU-80 — Crear un crédito

**Como** Administrador  
**quiero** otorgar un crédito a un cliente mayorista con cupo, día de pago y condiciones  
**para** que cada crédito esté registrado y cumpla las políticas comerciales

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Excel + completada (la matriz decía «empresa acreedora/deudora»; el acreedor es siempre la bodega) | HU_85 | RF-CRE-01, RF-CRE-02 |

**Criterios de aceptación**

1. **Dado** un cliente mayorista activo sin crédito habilitado, **cuando** registro cupo $ 5.000.000, día de pago 30, fecha de inicio, plazo y condiciones, **entonces** el crédito queda habilitado y veo «Se ha registrado correctamente el crédito».
2. **Dado** un cliente al detal o un cupo mayor al límite de la política, **cuando** guardo, **entonces** el sistema lo rechaza con el motivo (409/422).
3. **Dado** un Vendedor, **cuando** intenta otorgar un crédito, **entonces** el sistema responde 403.

- **Datos:** id_cliente (mayorista activo); cupo_aprobado (> 0, ≤ cupo máximo de la política); dia_pago (1–28); fecha_inicio; plazo_meses (1–24); condiciones (≤500); tasa_interes_mora (opcional)
- **Interfaz:** Créditos › Nuevo crédito
- **API:** `POST /api/v1/creditos`

### HU-81 — Listar los créditos

**Como** Administrador o Vendedor  
**quiero** ver los créditos con cupo, saldo, fecha de pago y estado  
**para** mantener actualizado el estado de cuenta de cada cliente

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (HU_83 y HU_89) | HU_83 (3 CA), HU_89 | RF-CRE-03, RF-CRE-04 |

**Criterios de aceptación**

1. **Dado** créditos, **cuando** abro Créditos, **entonces** veo cliente, cupo, fecha de otorgamiento, saldo, próxima fecha de pago y estado, ordenables por fecha, valor, estado o cliente.
2. **Dado** que soy Vendedor, **cuando** abro la lista, **entonces** solo veo los créditos de mis clientes asignados.

- **Interfaz:** Créditos (listado)
- **API:** `GET /api/v1/creditos?page&limit&estado&sort`

### HU-82 — Buscar créditos

**Como** Administrador o Vendedor  
**quiero** buscar créditos por cliente, código, fecha, estado o cupo  
**para** hacer seguimiento a la cartera

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel (HU_84 y HU_90) | HU_84, HU_90 | RF-CRE-05 |

**Criterios de aceptación**

1. **Dado** el selector de criterio, **cuando** elijo «Cliente» y escribo su nombre en minúsculas, **entonces** veo sus créditos.

- **Interfaz:** Créditos (buscador)
- **API:** `GET /api/v1/creditos?criterio&q`

### HU-83 — Ver el detalle de un crédito

**Como** Administrador o Vendedor  
**quiero** ver la información completa de un crédito  
**para** conocer el estado de la cuenta del cliente

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel (HU_86 y HU_91) | HU_86, HU_91 | RF-CRE-06 |

**Criterios de aceptación**

1. **Dado** un crédito, **cuando** abro su detalle, **entonces** veo cliente, cupo, cupo disponible, fecha de emisión, plazo, día de pago, intereses (si aplica), estado, condiciones, pedidos a crédito con su saldo y abonos.

- **Interfaz:** Créditos › Detalle (estado de cuenta)
- **API:** `GET /api/v1/creditos/:id`

### HU-84 — Cambiar el estado de un crédito

**Como** Administrador  
**quiero** cambiar el estado de un crédito  
**para** informar al cliente y gestionar su cartera

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_87 | RF-CRE-07 |

**Criterios de aceptación**

1. **Dado** un crédito habilitado con saldo en cero, **cuando** lo finalizo, **entonces** queda finalizado y no admite pedidos nuevos a crédito.
2. **Dado** un Vendedor, **cuando** intenta finalizar o cerrar un crédito, **entonces** el sistema responde 403.

- **Interfaz:** Créditos › Detalle (Cambiar estado)
- **API:** `PATCH /api/v1/creditos/:id/estado`

### HU-85 — Anular un crédito

**Como** Administrador  
**quiero** anular un crédito  
**para** impedir nuevos pedidos a crédito a quien no cumple las condiciones

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Excel + completada | HU_88 | RF-CRE-08 |

**Criterios de aceptación**

1. **Dado** un crédito, **cuando** lo anulo con motivo y confirmo, **entonces** queda anulado, el cliente no puede hacer pedidos a crédito y su saldo pendiente sigue cobrable.
2. **Dado** un Vendedor, **cuando** intenta anular, **entonces** el sistema responde 403.

- **Interfaz:** Créditos › Detalle (Anular)
- **API:** `PATCH /api/v1/creditos/:id/anulacion`

### HU-86 — Consultar mis créditos

**Como** Cliente  
**quiero** ver y buscar mis créditos activos y pasados  
**para** controlar mis cuentas por pagar

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel (HU_92 y HU_93) | HU_92, HU_93 | RF-CRE-09 |

**Criterios de aceptación**

1. **Dado** que inicié sesión, **cuando** abro Mis créditos, **entonces** veo monto, saldo, fecha de inicio, próxima fecha de pago y estado, del más reciente al más antiguo, y puedo descargar la lista en PDF o Excel.
2. **Dado** el buscador, **cuando** busco por código o fecha, **entonces** veo mis créditos coincidentes, sin opción de modificarlos.

- **Interfaz:** Portal del cliente › Mis créditos
- **API:** `GET /api/v1/clientes/me/creditos?q&formato`

### HU-87 — Registrar un abono (bodega)

**Como** Administrador o Vendedor  
**quiero** registrar el pago parcial de un cliente a uno de sus pedidos  
**para** llevar al día los saldos del pedido y del crédito

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel (HU_105 y HU_130) | HU_105, HU_130 | RF-CRE-10, RF-CRE-11, RF-CRE-12 |

**Criterios de aceptación**

1. **Dado** un pedido con saldo $ 900.000, **cuando** registro un abono por transferencia de $ 300.000 con su soporte, **entonces** se crea el abono pagado, el saldo del pedido baja a $ 600.000 (y el del crédito si es a crédito) y veo «Se ha realizado correctamente el abono».
2. **Dado** un valor de 0 o mayor que el saldo, **cuando** lo registro, **entonces** veo «No se ha podido realizar el abono» con el motivo.
3. **Dado** que el abono paga el total, **cuando** se registra, **entonces** el pedido queda pagado y se genera el comprobante en PDF.

- **Datos:** id_pedido (con saldo); metodo_pago (efectivo | transferencia); valor (> 0, ≤ saldo); soporte (imagen o PDF ≤ 2 MB, obligatorio si es transferencia); nota_credito (opcional)
- **Interfaz:** Pedidos › Detalle (Registrar abono); Créditos › Detalle (Registrar abono)
- **API:** `POST /api/v1/pedidos/:id/abonos`

### HU-88 — Registrar un abono como cliente

**Como** Cliente  
**quiero** reportar un pago parcial de mi pedido con el soporte de la transferencia  
**para** que la bodega lo aplique sin que yo tenga que ir

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Matriz Excel | HU_117 | RF-CRE-13, RF-CRE-14 |

**Criterios de aceptación**

1. **Dado** uno de mis pedidos con saldo, **cuando** reporto un abono por transferencia con el soporte, **entonces** queda pendiente y la bodega recibe la alerta para verificarlo.
2. **Dado** un abono pendiente, **cuando** la bodega lo verifica, **entonces** pasa a pagado y se aplica al saldo; si lo rechaza, recibo el motivo.

- **Interfaz:** Portal del cliente › Mis pedidos › Reportar abono; Créditos › Abonos por verificar
- **API:** `POST /api/v1/clientes/me/pedidos/:id/abonos`; `PATCH /api/v1/abonos/:id/verificacion`

### HU-89 — Listar abonos

**Como** Administrador, Vendedor o Cliente  
**quiero** ver los abonos realizados  
**para** tener un resumen claro de los pagos de cada cliente

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel (HU_103, HU_115 y HU_128) | HU_103, HU_115, HU_128 | RF-CRE-15 |

**Criterios de aceptación**

1. **Dado** abonos, **cuando** abro la lista, **entonces** veo código, cliente, pedido, valor abonado, fecha, saldo restante y estado, paginados.
2. **Dado** que soy Cliente o Vendedor, **cuando** abro la lista, **entonces** solo veo los abonos que me corresponden.
3. **Dado** que no hay abonos, **cuando** abro la lista, **entonces** veo «No hay abonos aún».

- **Interfaz:** Créditos › Abonos; Portal del cliente › Mis abonos
- **API:** `GET /api/v1/abonos?page&limit&cliente&estado`; `GET /api/v1/clientes/me/abonos`

### HU-90 — Buscar abonos

**Como** Administrador, Vendedor o Cliente  
**quiero** buscar abonos por código, cliente, valor, fecha o saldo  
**para** localizarlos rápidamente

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel (HU_104, HU_116 y HU_129) | HU_104, HU_116, HU_129 | RF-CRE-16 |

**Criterios de aceptación**

1. **Dado** el buscador, **cuando** busco por fecha y cliente, **entonces** veo los coincidentes en menos de 3 segundos o «No se encontraron resultados».

- **Interfaz:** Créditos › Abonos (buscador)
- **API:** `GET /api/v1/abonos?q`

### HU-91 — Ver el detalle de un abono

**Como** Administrador, Vendedor o Cliente  
**quiero** ver la información de un abono  
**para** asegurarme de que esté bien registrado

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel (HU_106, HU_118 y HU_131) | HU_106, HU_118, HU_131 | RF-CRE-17 |

**Criterios de aceptación**

1. **Dado** un abono, **cuando** abro su detalle, **entonces** veo pedido, cliente, método de pago, valor, fecha, soporte, saldo restante del pedido y estado.

- **Interfaz:** Créditos › Abonos › Detalle
- **API:** `GET /api/v1/abonos/:id`

### HU-92 — Anular un abono

**Como** Administrador  
**quiero** anular un abono mal registrado  
**para** corregir los pagos

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_107 | RF-CRE-18 |

**Criterios de aceptación**

1. **Dado** un abono pagado, **cuando** lo anulo con motivo y confirmo, **entonces** pasa a anulado, el saldo del pedido (y del crédito) aumenta en su valor y veo «Se ha anulado correctamente el abono».
2. **Dado** un abono ya anulado, **cuando** intento anularlo, **entonces** el sistema lo impide.

- **Interfaz:** Créditos › Abonos › Detalle (Anular)
- **API:** `PATCH /api/v1/abonos/:id/anulacion`

### HU-93 — Generar el PDF de un abono

**Como** Administrador, Vendedor o Cliente  
**quiero** generar el comprobante de un abono en PDF  
**para** tener un registro detallado de cada pago parcial

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel (HU_108, HU_119 y HU_132) | HU_108, HU_119, HU_132 | RF-CRE-19 |

**Criterios de aceptación**

1. **Dado** un abono, **cuando** genero su PDF, **entonces** obtengo en menos de 5 segundos un comprobante de máximo 10 MB con código, cliente, pedido, valor, fecha y saldo restante.

- **Interfaz:** Créditos › Abonos › Detalle (PDF)
- **API:** `GET /api/v1/abonos/:id/pdf`

### HU-94 — Controlar los vencimientos de cartera

**Como** Administrador o Vendedor  
**quiero** ver los créditos cuyo día de pago se acerca o ya pasó con saldo  
**para** cobrar a tiempo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Inferida (ficha — el mayorista debe tener cancelada la deuda en la fecha acordada) | Inferida de la ficha del proyecto | RF-CRE-20, RF-CRE-21 |

**Criterios de aceptación**

1. **Dado** créditos con día de pago en los próximos 5 días y saldo, **cuando** abro Cartera por vencer, **entonces** los veo con cliente, saldo y fecha, y puedo enviar un recordatorio por correo.
2. **Dado** un crédito con saldo al pasar su día de pago, **cuando** corre el proceso diario, **entonces** pasa a vencido y el cliente no puede hacer pedidos a crédito hasta pagar.

- **Interfaz:** Créditos › Cartera por vencer
- **API:** `GET /api/v1/creditos/por-vencer?dias=5`; `POST /api/v1/creditos/:id/recordatorio`

## Épica 11: Ventas

> Proceso: Ventas · Spec: `specs/011-ventas/spec.md` · SRS §4.11 · Actores: Administrador, Vendedor

Registra las ventas (venta directa en bodega con pago inmediato o facturación de pedidos pagados), con precios por margen, IVA configurable y comprobante en PDF; permite consultar, anular y exportar las ventas.

### HU-95 — Crear una venta

**Como** Administrador o Vendedor  
**quiero** registrar una venta con cliente y productos y emitir el comprobante  
**para** respaldar formalmente la transacción

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 5 pts | Matriz Excel | HU_81 (3 CA) | RF-VEN-01, RF-VEN-02, RF-VEN-03 |

**Criterios de aceptación**

1. **Dado** el cliente al detal «Cliente mostrador» y dos productos disponibles, **cuando** finalizo la venta con pago en efectivo, **entonces** el sistema la confirma con código consecutivo, precio detal (margen 25 %), descuenta existencias y genera el comprobante PDF (máximo 10 MB).
2. **Dado** un cliente mayorista, **cuando** registro su venta, **entonces** se aplica el precio mayorista (margen 20 %).
3. **Dado** que falta el cliente o no hay productos, **cuando** intento finalizar, **entonces** el sistema no lo permite.

- **Datos:** id_cliente (activo o cliente mostrador); productos (≥1): cantidad (> 0, ≤ disponible); metodo_pago (efectivo | transferencia)
- **Interfaz:** Ventas › Nueva venta
- **API:** `POST /api/v1/ventas`; `PATCH /api/v1/ventas/:id/confirmacion`; `GET /api/v1/ventas/:id/comprobante.pdf`

### HU-96 — Agregar productos a una venta

**Como** Administrador o Vendedor  
**quiero** agregar productos a la venta antes de finalizarla  
**para** actualizarla

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_79 (3 CA) | RF-VEN-04 |

**Criterios de aceptación**

1. **Dado** una venta en proceso, **cuando** agrego un producto disponible, **entonces** el subtotal, el IVA y el total se recalculan automáticamente.
2. **Dado** un producto sin existencia disponible, **cuando** intento agregarlo, **entonces** el sistema lo impide.

- **Interfaz:** Ventas › Nueva venta (Agregar producto)
- **API:** `POST /api/v1/ventas/:id/productos`

### HU-97 — Quitar productos de una venta

**Como** Administrador o Vendedor  
**quiero** quitar productos de una venta no confirmada  
**para** reflejar información confiable

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 1 pts | Matriz Excel | HU_80 (3 CA) | RF-VEN-05 |

**Criterios de aceptación**

1. **Dado** una venta en proceso, **cuando** pulso el ícono de quitar de un producto, **entonces** se retira y se recalculan subtotal, IVA y total.
2. **Dado** una venta confirmada, **cuando** intento quitar un producto, **entonces** el sistema lo impide.

- **Interfaz:** Ventas › Nueva venta (Quitar producto)
- **API:** `DELETE /api/v1/ventas/:id/productos/:idProducto`

### HU-98 — Listar ventas

**Como** Administrador o Vendedor  
**quiero** ver el historial de ventas  
**para** tenerlas organizadas

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 2 pts | Matriz Excel | HU_75 (3 CA) | RF-VEN-06 |

**Criterios de aceptación**

1. **Dado** ventas, **cuando** abro Ventas, **entonces** veo código, fecha, cliente, total, método de pago y estado, con filtros por fecha, cliente o estado.

- **Interfaz:** Ventas (listado)
- **API:** `GET /api/v1/ventas?page&limit&desde&hasta&cliente&estado`

### HU-99 — Buscar ventas

**Como** Administrador o Vendedor  
**quiero** buscar ventas por id, cliente o fecha con filtros combinados  
**para** encontrar rápidamente una venta

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_76 (3 CA) | RF-VEN-07 |

**Criterios de aceptación**

1. **Dado** el buscador, **cuando** escribo parte del cliente y elijo una fecha, **entonces** los resultados se filtran en tiempo real combinando ambos criterios.

- **Interfaz:** Ventas (buscador)
- **API:** `GET /api/v1/ventas?q&cliente&fecha`

### HU-100 — Generar el PDF de las ventas

**Como** Administrador  
**quiero** generar un PDF con las ventas filtradas  
**para** obtener un reporte detallado

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 2 pts | Matriz Excel | HU_77 (3 CA) | RF-VEN-08 |

**Criterios de aceptación**

1. **Dado** ventas filtradas, **cuando** genero el PDF, **entonces** descargo un archivo de máximo 10 MB con el encabezado de la empresa y su logo, el detalle de las ventas y los totales.

- **Interfaz:** Ventas (Exportar PDF)
- **API:** `GET /api/v1/reportes/ventas?desde&hasta&cliente&formato=pdf`

### HU-101 — Anular una venta

**Como** Administrador  
**quiero** anular una venta con error  
**para** corregir errores o cancelaciones

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Matriz Excel | HU_78 (3 CA) | RF-VEN-09 |

**Criterios de aceptación**

1. **Dado** una venta confirmada, **cuando** la anulo con motivo y confirmo, **entonces** queda anulada con trazabilidad (usuario, fecha, motivo) y las existencias se devuelven.
2. **Dado** un usuario sin el permiso «ventas_anular», **cuando** intenta anular, **entonces** el sistema responde 403.

- **Interfaz:** Ventas › Detalle (Anular)
- **API:** `PATCH /api/v1/ventas/:id/anulacion`

### HU-102 — Ver el detalle y exportar ventas a Excel

**Como** Administrador  
**quiero** ver el detalle de las ventas y exportarlas a Excel con los campos que elija  
**para** analizarlas en hojas de cálculo

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Baja | 2 pts | Matriz Excel | HU_82 (3 CA) | RF-VEN-10, RF-VEN-11 |

**Criterios de aceptación**

1. **Dado** una venta, **cuando** abro su detalle, **entonces** veo cliente, vendedor, productos, precios, IVA, total, método de pago y estado.
2. **Dado** ventas filtradas, **cuando** elijo los campos y exporto, **entonces** descargo un .xlsx de máximo 10 MB solo con esos campos, sin depender de complementos externos.

- **Interfaz:** Ventas › Detalle; Ventas (Exportar Excel)
- **API:** `GET /api/v1/ventas/:id`; `GET /api/v1/reportes/ventas?formato=xlsx&campos`

### HU-103 — Facturar un pedido

**Como** Administrador o Vendedor  
**quiero** convertir un pedido pagado o a crédito en venta con su comprobante  
**para** que el pedido quede registrado como venta y se descuente el inventario

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Alta | 3 pts | Inferida (ficha — «cuando la venta es realizada se le generará un comprobante de pago»; abonos apuntan al subproceso crear venta) | Inferida de la ficha del proyecto | RF-VEN-12, RF-VEN-13 |

**Criterios de aceptación**

1. **Dado** un pedido pagado en su totalidad o a crédito, **cuando** lo facturo, **entonces** se crea la venta confirmada con sus productos y precios, se emite el comprobante y el pedido queda listo para entregar o enviar.
2. **Dado** un pedido con saldo sin crédito, **cuando** intento facturarlo, **entonces** el sistema lo impide.

- **Interfaz:** Pedidos › Detalle (Facturar)
- **API:** `POST /api/v1/pedidos/:id/venta`

## Épica 12: Desempeño organizacional

> Proceso: Desempeño organizacional · Spec: `specs/012-desempeno/spec.md` · SRS §4.12 · Actores: Administrador

Centraliza y muestra los indicadores clave del negocio: ventas comparativas por periodo y vendedor, productos destacados, ventas por categoría, compras, ganancias frente a otros meses y categorías con más existencias.

### HU-104 — Consultar el reporte comparativo de ventas

**Como** Administrador  
**quiero** comparar las ventas de dos o más periodos y por vendedor  
**para** evaluar el desempeño comercial

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 5 pts | Matriz Excel (fila HU_133 «reporte comparativo») | HU_133 | RF-DES-01 |

**Criterios de aceptación**

1. **Dado** que selecciono noviembre y octubre de 2026 y un vendedor, **cuando** genero el reporte, **entonces** veo las ventas de cada periodo, la variación porcentual destacada en un gráfico y el detalle por semana.
2. **Dado** periodos de semanas, meses, trimestres o años, **cuando** los selecciono, **entonces** el reporte se recalcula.

- **Interfaz:** Inicio › Tablero (Ventas comparativas)
- **API:** `GET /api/v1/indicadores/ventas-comparativo?periodos&vendedor`

### HU-105 — Consultar los productos destacados

**Como** Administrador  
**quiero** ver el pareto de los productos más vendidos y su rotación  
**para** identificar los de mayor rotación

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 5 pts | Matriz Excel | HU_134 | RF-DES-02, RF-DES-03 |

**Criterios de aceptación**

1. **Dado** un periodo, **cuando** abro Productos destacados, **entonces** veo el pareto (productos que suman el 80 % de las ventas) y la rotación de cada uno en gráfico de columnas, líneas o dispersión.
2. **Dado** el pareto, **cuando** lo exporto, **entonces** descargo un PDF discriminado por periodo y vendedor.

- **Interfaz:** Inicio › Tablero (Productos destacados)
- **API:** `GET /api/v1/indicadores/pareto-productos?desde&hasta&vendedor&formato`

### HU-106 — Consultar las ventas por categoría

**Como** Administrador  
**quiero** ver las ventas agrupadas por categoría  
**para** identificar cuáles tienen mayor demanda

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Matriz Excel (fila HU_133 «ventas por categoría»; el código está duplicado en la matriz) | HU_133 | RF-DES-04 |

**Criterios de aceptación**

1. **Dado** un rango de fechas, **cuando** abro Ventas por categoría, **entonces** veo un gráfico con cada categoría, las unidades vendidas y el valor, y puedo exportarlo.

- **Interfaz:** Inicio › Tablero (Ventas por categoría)
- **API:** `GET /api/v1/indicadores/ventas-categoria?desde&hasta`

### HU-107 — Consultar compras, ganancias y existencias

**Como** Administrador  
**quiero** ver las compras del periodo, la ganancia frente a meses anteriores y las categorías con más existencias  
**para** decidir qué comprar y cómo va la rentabilidad

| Prioridad | Estimación | Origen | Excel | Requerimientos |
|---|---|---|---|---|
| Media | 3 pts | Inferida (ficha §Alcance — reportes de compras, de ganancia en comparación con otros meses y categoría con más stock) | Inferida de la ficha del proyecto | RF-DES-05 |

**Criterios de aceptación**

1. **Dado** el mes actual, **cuando** abro el tablero, **entonces** veo compras del mes, ganancia bruta (ventas − costo de lo vendido) comparada con los 3 meses anteriores y las categorías ordenadas por unidades en existencia.
2. **Dado** un mes sin datos, **cuando** lo consulto, **entonces** los indicadores muestran 0.

- **Interfaz:** Inicio › Tablero (Compras y ganancias)
- **API:** `GET /api/v1/indicadores/compras-ganancias?mes`

## Anexo A. Cobertura RF → HU

| RF | Historia | Prioridad |
|---|---|---|
| RF-ROL-01 | HU-01 | Alta |
| RF-ROL-02 | HU-01 | Alta |
| RF-ROL-03 | HU-02 | Alta |
| RF-ROL-04 | HU-02 | Alta |
| RF-ROL-05 | HU-02 | Alta |
| RF-ROL-06 | HU-03 | Media |
| RF-ROL-07 | HU-04 | Media |
| RF-ROL-08 | HU-05 | Media |
| RF-ROL-09 | HU-06 | Alta |
| RF-ROL-10 | HU-06 | Alta |
| RF-ROL-11 | HU-07 | Media |
| RF-ROL-12 | HU-08 | Alta |
| RF-ROL-13 | HU-08 | Alta |
| RF-ROL-14 | HU-09 | Media |
| RF-ROL-15 | HU-09 | Media |
| RF-ROL-16 | HU-10 | Baja |
| RF-ROL-17 | HU-11 | Media |
| RF-USR-01 | HU-12 | Alta |
| RF-USR-02 | HU-12 | Alta |
| RF-USR-03 | HU-13 | Alta |
| RF-USR-04 | HU-14 | Media |
| RF-USR-05 | HU-15 | Media |
| RF-USR-06 | HU-16 | Media |
| RF-USR-07 | HU-17 | Alta |
| RF-USR-08 | HU-18 | Baja |
| RF-USR-09 | HU-18 | Baja |
| RF-USR-10 | HU-19 | Media |
| RF-USR-11 | HU-20 | Media |
| RF-USR-12 | HU-21 | Baja |
| RF-ACC-01 | HU-22 | Alta |
| RF-ACC-02 | HU-22 | Alta |
| RF-ACC-03 | HU-23 | Alta |
| RF-ACC-04 | HU-24 | Alta |
| RF-ACC-05 | HU-25 | Alta |
| RF-ACC-06 | HU-26 | Alta |
| RF-ACC-07 | HU-26 | Alta |
| RF-CAT-01 | HU-27 | Alta |
| RF-CAT-02 | HU-27 | Alta |
| RF-CAT-03 | HU-28 | Alta |
| RF-CAT-04 | HU-29 | Media |
| RF-CAT-05 | HU-30 | Media |
| RF-CAT-06 | HU-31 | Media |
| RF-CAT-07 | HU-31 | Media |
| RF-CAT-08 | HU-32 | Media |
| RF-CAT-09 | HU-33 | Alta |
| RF-PRD-01 | HU-34 | Alta |
| RF-PRD-02 | HU-34 | Alta |
| RF-PRD-03 | HU-34 | Alta |
| RF-PRD-04 | HU-34 | Alta |
| RF-PRD-05 | HU-35 | Alta |
| RF-PRD-06 | HU-35 | Alta |
| RF-PRD-07 | HU-35 | Alta |
| RF-PRD-08 | HU-36 | Alta |
| RF-PRD-09 | HU-36 | Alta |
| RF-PRD-10 | HU-36 | Alta |
| RF-PRD-11 | HU-37 | Alta |
| RF-PRD-12 | HU-37 | Alta |
| RF-PRD-13 | HU-38 | Alta |
| RF-PRD-14 | HU-39 | Media |
| RF-PRD-15 | HU-40 | Baja |
| RF-PRD-16 | HU-41 | Baja |
| RF-PRD-17 | HU-41 | Baja |
| RF-PRD-18 | HU-42 | Alta |
| RF-PRD-19 | HU-42 | Alta |
| RF-PRD-20 | HU-43 | Media |
| RF-PRD-21 | HU-43 | Media |
| RF-PRD-22 | HU-43 | Media |
| RF-PRD-23 | HU-44 | Alta |
| RF-PRD-24 | HU-44 | Alta |
| RF-PRO-01 | HU-45 | Alta |
| RF-PRO-02 | HU-46 | Alta |
| RF-PRO-03 | HU-47 | Media |
| RF-PRO-04 | HU-48 | Media |
| RF-PRO-05 | HU-49 | Media |
| RF-PRO-06 | HU-50 | Media |
| RF-PRO-07 | HU-51 | Baja |
| RF-COM-01 | HU-52 | Alta |
| RF-COM-02 | HU-52 | Alta |
| RF-COM-03 | HU-53 | Alta |
| RF-COM-04 | HU-53 | Alta |
| RF-COM-05 | HU-54 | Alta |
| RF-COM-06 | HU-55 | Media |
| RF-COM-07 | HU-56 | Media |
| RF-COM-08 | HU-57 | Alta |
| RF-COM-09 | HU-57 | Alta |
| RF-COM-10 | HU-58 | Media |
| RF-COM-11 | HU-59 | Baja |
| RF-CLI-01 | HU-60 | Alta |
| RF-CLI-02 | HU-60 | Alta |
| RF-CLI-03 | HU-61 | Alta |
| RF-CLI-04 | HU-62 | Alta |
| RF-CLI-05 | HU-63 | Media |
| RF-CLI-06 | HU-64 | Media |
| RF-CLI-07 | HU-65 | Baja |
| RF-CLI-08 | HU-66 | Media |
| RF-PED-01 | HU-67 | Alta |
| RF-PED-02 | HU-67 | Alta |
| RF-PED-03 | HU-67 | Alta |
| RF-PED-04 | HU-68 | Alta |
| RF-PED-05 | HU-68 | Alta |
| RF-PED-06 | HU-69 | Alta |
| RF-PED-07 | HU-69 | Alta |
| RF-PED-08 | HU-70 | Media |
| RF-PED-09 | HU-70 | Media |
| RF-PED-10 | HU-71 | Alta |
| RF-PED-11 | HU-71 | Alta |
| RF-PED-12 | HU-71 | Alta |
| RF-PED-13 | HU-71 | Alta |
| RF-PED-14 | HU-72 | Alta |
| RF-PED-15 | HU-72 | Alta |
| RF-PED-16 | HU-73 | Media |
| RF-PED-17 | HU-74 | Media |
| RF-PED-18 | HU-75 | Alta |
| RF-PED-19 | HU-75 | Alta |
| RF-PED-20 | HU-76 | Media |
| RF-PED-21 | HU-77 | Alta |
| RF-PED-22 | HU-77 | Alta |
| RF-PED-23 | HU-77 | Alta |
| RF-PED-24 | HU-78 | Media |
| RF-PED-25 | HU-79 | Baja |
| RF-CRE-01 | HU-80 | Alta |
| RF-CRE-02 | HU-80 | Alta |
| RF-CRE-03 | HU-81 | Alta |
| RF-CRE-04 | HU-81 | Alta |
| RF-CRE-05 | HU-82 | Media |
| RF-CRE-06 | HU-83 | Media |
| RF-CRE-07 | HU-84 | Media |
| RF-CRE-08 | HU-85 | Media |
| RF-CRE-09 | HU-86 | Media |
| RF-CRE-10 | HU-87 | Alta |
| RF-CRE-11 | HU-87 | Alta |
| RF-CRE-12 | HU-87 | Alta |
| RF-CRE-13 | HU-88 | Media |
| RF-CRE-14 | HU-88 | Media |
| RF-CRE-15 | HU-89 | Alta |
| RF-CRE-16 | HU-90 | Media |
| RF-CRE-17 | HU-91 | Media |
| RF-CRE-18 | HU-92 | Media |
| RF-CRE-19 | HU-93 | Media |
| RF-CRE-20 | HU-94 | Media |
| RF-CRE-21 | HU-94 | Media |
| RF-VEN-01 | HU-95 | Alta |
| RF-VEN-02 | HU-95 | Alta |
| RF-VEN-03 | HU-95 | Alta |
| RF-VEN-04 | HU-96 | Alta |
| RF-VEN-05 | HU-97 | Media |
| RF-VEN-06 | HU-98 | Alta |
| RF-VEN-07 | HU-99 | Media |
| RF-VEN-08 | HU-100 | Media |
| RF-VEN-09 | HU-101 | Alta |
| RF-VEN-10 | HU-102 | Baja |
| RF-VEN-11 | HU-102 | Baja |
| RF-VEN-12 | HU-103 | Alta |
| RF-VEN-13 | HU-103 | Alta |
| RF-DES-01 | HU-104 | Media |
| RF-DES-02 | HU-105 | Media |
| RF-DES-03 | HU-105 | Media |
| RF-DES-04 | HU-106 | Media |
| RF-DES-05 | HU-107 | Media |

## Anexo B. Trazabilidad con la matriz Excel

| Código en la matriz Excel | Historia v2.0 |
|---|---|
| HU_01 | HU-09 |
| HU_02 | HU-08 |
| HU_03 | HU-11 |
| HU_05 | HU-10 |
| HU_06 | HU-03 |
| HU_07 | HU-04 |
| HU_08 | HU-01 |
| HU_09 | HU-02 |
| HU_10 | HU-07 |
| HU_11 | HU-05 |
| HU_12 | HU-06 |
| HU_13 | HU-20 |
| HU_14 | HU-19 |
| HU_15 | HU-13 |
| HU_16 | HU-14 |
| HU_17 | HU-12 |
| HU_18 | HU-16 |
| HU_19 | HU-15 |
| HU_20 | HU-18 |
| HU_21 | HU-17 |
| HU_22 | HU-22 |
| HU_23 | HU-23 |
| HU_24 | HU-24 |
| HU_25 | HU-25 |
| HU_26 | HU-28 |
| HU_27 | HU-29 |
| HU_28 | HU-27 |
| HU_29 | HU-30 |
| HU_30 | HU-31 |
| HU_31 | HU-32 |
| HU_32 | HU-33 |
| HU_33 | HU-34 |
| HU_34 | HU-35 |
| HU_35 | HU-36 |
| HU_36 | HU-37 |
| HU_37 | HU-38 |
| HU_38 | HU-39 |
| HU_39 | HU-41 |
| HU_40 | HU-34 |
| HU_41 | HU-35 |
| HU_42 | HU-36 |
| HU_43 | HU-37 |
| HU_44 | HU-38 |
| HU_45 | HU-40 |
| HU_46 | HU-41 |
| HU_47 | HU-46 |
| HU_48 | HU-47 |
| HU_49 | HU-45 |
| HU_50 | HU-49 |
| HU_51 | HU-51 |
| HU_52 | HU-48 |
| HU_53 | HU-50 |
| HU_54 | HU-46 |
| HU_55 | HU-47 |
| HU_56 | HU-48 |
| HU_57 | HU-54 |
| HU_58 | HU-55 |
| HU_59 | HU-53 |
| HU_60 | HU-52 |
| HU_61 | HU-53 |
| HU_62 | HU-56 |
| HU_63 | HU-57 |
| HU_64 | HU-58 |
| HU_65 | HU-54 |
| HU_66 | HU-55 |
| HU_67 | HU-56 |
| HU_68 | HU-59 |
| HU_69 | HU-62 |
| HU_70 | HU-60 |
| HU_71 | HU-63 |
| HU_72 | HU-61, HU-64 |
| HU_73 | HU-65 |
| HU_74 | HU-66 |
| HU_75 | HU-98 |
| HU_76 | HU-99 |
| HU_77 | HU-100 |
| HU_78 | HU-101 |
| HU_79 | HU-96 |
| HU_80 | HU-97 |
| HU_81 | HU-95 |
| HU_82 | HU-102 |
| HU_83 | HU-81 |
| HU_84 | HU-82 |
| HU_85 | HU-80 |
| HU_86 | HU-83 |
| HU_87 | HU-84 |
| HU_88 | HU-85 |
| HU_89 | HU-81 |
| HU_90 | HU-82 |
| HU_91 | HU-83 |
| HU_92 | HU-86 |
| HU_93 | HU-86 |
| HU_95 | HU-72 |
| HU_96 | HU-73 |
| HU_97 | HU-67 |
| HU_98 | HU-75 |
| HU_99 | HU-74 |
| HU_100 | HU-69 |
| HU_101 | HU-71 |
| HU_102 | HU-76 |
| HU_103 | HU-89 |
| HU_104 | HU-90 |
| HU_105 | HU-87 |
| HU_106 | HU-91 |
| HU_107 | HU-92 |
| HU_108 | HU-93 |
| HU_109 | HU-72, HU-73 |
| HU_110 | HU-69 |
| HU_111 | HU-68 |
| HU_112 | HU-74 |
| HU_113 | HU-76 |
| HU_114 | HU-70 |
| HU_115 | HU-89 |
| HU_116 | HU-90 |
| HU_117 | HU-88 |
| HU_118 | HU-91 |
| HU_119 | HU-93 |
| HU_120 | HU-67 |
| HU_121 | HU-72 |
| HU_122 | HU-73 |
| HU_123 | HU-71 |
| HU_124 | HU-69 |
| HU_125 | HU-74 |
| HU_126 | HU-76 |
| HU_127 | HU-75 |
| HU_128 | HU-89 |
| HU_129 | HU-90 |
| HU_130 | HU-87 |
| HU_131 | HU-91 |
| HU_132 | HU-93 |
| HU_133 | HU-104, HU-106 |
| HU_134 | HU-105 |

**Historias inferidas de la ficha (no estaban en la matriz):** HU-21 Generar el reporte de usuarios, HU-26 Registrarme como cliente, HU-42 Recibir alertas de existencias bajas, HU-43 Ajustar existencias por inventario físico, HU-44 Consultar el catálogo, HU-77 Anular automáticamente los pedidos no pagados en 24 horas, HU-78 Registrar el envío por transportadora, HU-79 Generar el informe de pedidos, HU-94 Controlar los vencimientos de cartera, HU-103 Facturar un pedido, HU-107 Consultar compras, ganancias y existencias.

## Anexo C. Equivalencias v1.0 → v2.0

Las rúbricas de las evidencias 2 y 3 citan los IDs de la v1.0; esta tabla los ubica en la v2.0.

| HU v1.0 | Título v1.0 | HU v2.0 |
|---|---|---|
| HU-01 | Controlar el acceso por rol y permiso | HU-01, HU-08 |
| HU-02 | Dar de alta al equipo de ventas | HU-12 |
| HU-03 | Acceder de forma segura al sistema | HU-22, HU-24, HU-25 |
| HU-04 | Organizar el catálogo por categorías | HU-27, HU-28 |
| HU-05 | Mantener el inventario de productos actualizado | HU-34, HU-35, HU-42 |
| HU-06 | Registrar proveedores de confianza | HU-45 |
| HU-07 | Reponer inventario mediante una compra | HU-52, HU-53 |
| HU-08 | Diferenciar clientes mayoristas y al detal | HU-60 |
| HU-09 | Cerrar una venta con el margen correcto | HU-95, HU-96 |
| HU-10 | Corregir una venta con error | HU-101 |
| HU-11 | Ofrecer crédito a clientes mayoristas frecuentes | HU-80 |
| HU-12 | Registrar abonos a un crédito | HU-87 |
| HU-13 | Consultar mi propio crédito | HU-86 |
| HU-14 | Reservar un pedido por 24 horas | HU-67, HU-77 |

