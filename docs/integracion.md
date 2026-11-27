# Integración con la API

La aplicación usa el backend Kambista en `${NUXT_BACKEND_API_BASE}` (por defecto `http://localhost:3001/v1`). El cliente del navegador solo consume rutas same-origin `/api/*`; los handlers del servidor Nuxt hacen las solicitudes a NestJS.

## Rutas de sesión

| Ruta web | Método | Backend | Uso |
| --- | --- | --- | --- |
| `/api/auth/register` | `POST` | `/auth/register` | Crear cuenta |
| `/api/auth/login` | `POST` | `/auth/login` | Validar credenciales y fijar cookie `HttpOnly` |
| `/api/auth/session` | `GET` | `/auth/session` | Recuperar el rol de la sesión |
| `/api/auth/refresh` | `POST` | `/auth/refresh` | Rotar tokens y renovar cookies |
| `/api/auth/logout` | `POST` | `/auth/logout` | Revocar la sesión y borrar sus cookies |

Al recargar, Nuxt comprueba la sesión con la API y recupera el rol. El buscador de personas aparece solo para administradores y envía el ID de la cuenta seleccionada. Toda petición de negocio se reenvía con el Bearer token y la API valida firma, expiración y rol.

## Rutas de negocio

| Ruta web | Método | Backend |
| --- | --- | --- |
| `/api/exchange-rates/latest` | `GET` | `/exchange-rates/latest` |
| `/api/transactions` | `POST` | `/transactions` |
| `/api/transactions/history` | `GET` | `/transactions/history` |
| `/api/transactions/:id` | `GET` | `/transactions/:id` |

El acceso y la renovación se guardan en `kambista_access` y `kambista_refresh`, ambas HttpOnly, SameSite=Lax y Secure en producción. Los tokens no se devuelven al JavaScript del navegador. Si falta el acceso o la API responde `401`, Nuxt intenta renovar y, cuando corresponde, repite la petición una sola vez. Un fallo de red conserva las cookies para permitir reintentar; una renovación rechazada con `401` las elimina. Durante SSR, Pinia propaga las cabeceras Set-Cookie a la respuesta del navegador.

El logout revoca la sesión en Nest y borra ambas cookies. La sesión tiene una duración absoluta de 7 días por defecto y el JWT de acceso dura 15 minutos. `NUXT_SESSION_MAX_AGE_SECONDS` debe coincidir con `JWT_ACCESS_TTL_SECONDS` de la API. La cookie de renovación vence en la fecha indicada por el backend.

## Estimación y confirmación

El frontend calcula una estimación con `Decimal.js`, la tasa actual y las mismas fórmulas USD → PEN (`monto × venta`) y PEN → USD (`monto ÷ compra`). El servidor vuelve a calcular con su tasa vigente al confirmar y su respuesta es el resultado definitivo que se muestra al usuario.

## Historial

La vista consulta automáticamente los últimos 30 días. El botón Buscar aplica el rango elegido. Limpiar filtros restaura ese rango, quita la persona seleccionada y vuelve a consultar. El calendario permite elegir directamente el mes y escribir el año antes de seleccionar un día. Solo se listan conversiones confirmadas. Un fallo de consulta muestra un error y permite volver a buscar con los mismos filtros.

Los filtros envían `startDate`, `endDate` y, opcionalmente, `userId`. Se interpretan como fechas calendario de Lima e incluyen ambos extremos. Se añaden `page` y `limit=20`; la respuesta contiene `items`, `total`, `page`, `limit` y `pages`. Los controles Anterior y Siguiente conservan los filtros de la última búsqueda. Buscar o Limpiar filtros vuelve a la primera página. El backend aplica la autorización por rol y usuario.

Cada resultado enlaza al detalle de la operación. La pantalla pide el registro por ID y muestra la compra, venta, fuente y fecha que se guardaron al confirmar. El backend comprueba los permisos aunque se escriba la URL directamente.

## Actividad administrativa

La pestaña Actividad reúne las últimas 50 operaciones de todas las cuentas. Cada fila muestra a la persona, los importes y la hora de Lima. El buscador limita los resultados a la cuenta seleccionada.

El navegador abre EventSource en `/api/admin/transactions/events`. Nuxt reenvía el flujo SSE desde Nest con el JWT de la cookie, conservando el token en el servidor. Un evento de operación vuelve a consultar la lista. La vista muestra En vivo mientras la conexión está activa y Reconectando cuando se interrumpe. Si varias operaciones llegan durante una consulta se agrupa la actualización pendiente.

Al salir de la pantalla se cierra el canal. Al reconectar se vuelve a consultar la actividad para recuperar operaciones ocurridas durante la interrupción. La API aplica los permisos de administrador tanto al buscador como a la lista y al canal.
