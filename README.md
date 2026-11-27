# Kambista Exchange Web

Interfaz para cambiar dólares y soles, consultar operaciones y seguir la actividad de usuarios desde una cuenta administradora. Está construida con Nuxt, Vue y TypeScript.

Para usarla necesitas el backend del repositorio [kambista-exchange-api](https://github.com/dmatrios/kambista-exchange-api). El orden de arranque es **MongoDB → API → web**.

## Qué necesitas

- Node.js 24 y pnpm 11.5.1.
- La API configurada y respondiendo en `http://localhost:3001`.
- Docker Desktop abierto para mantener MongoDB activo.

Si es la primera vez que ejecutas el proyecto, prepara primero el backend siguiendo su README.

Los dos repositorios pueden estar dentro de una misma carpeta.

```text
Kambista/
├── kambista-exchange-api/
└── kambista-exchange-web/
```

## Descargar el código

```powershell
git clone https://github.com/dmatrios/kambista-exchange-web.git
cd kambista-exchange-web
```

Si ya tienes el repositorio descargado, abre una terminal en su carpeta. Los comandos de instalación y configuración que siguen se ejecutan **dentro de `kambista-exchange-web`**. Los ejemplos usan PowerShell.

## Primera instalación

### 1. Crea el archivo de configuración

Si ya tienes un `.env` configurado, continúa en el paso 2. Para crearlo por primera vez ejecuta lo siguiente.

```powershell
cp .env.example .env
```

El archivo debe contener estos valores para la ejecución local.

```dotenv
NUXT_BACKEND_API_BASE=http://localhost:3001/v1
NUXT_SESSION_MAX_AGE_SECONDS=900
```

La primera variable indica dónde está la API. La segunda define la duración de la cookie y debe coincidir con `JWT_ACCESS_TTL_SECONDS` del backend.

### 2. Instala las dependencias

```powershell
pnpm install --frozen-lockfile
```

### 3. Comprueba el backend

Abre [http://localhost:3001/v1/health](http://localhost:3001/v1/health). Si recibes `{"status":"ok"}`, puedes iniciar la web.

Si la API todavía está apagada, abre **otra terminal dentro de `kambista-exchange-api`** y ejecuta lo siguiente, con su `.env` y sus dependencias ya preparados.

```powershell
docker compose up -d --wait mongodb
pnpm start:dev
```

Deja esa terminal abierta.

### 4. Inicia la web

Vuelve a la terminal de `kambista-exchange-web` y ejecuta lo siguiente.

```powershell
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000). Si Nuxt indica otro puerto en la terminal, abre esa dirección. **Deja la terminal de Nuxt abierta** mientras uses la aplicación.

Nuxt puede preguntar si deseas participar en su telemetría. La elección es opcional y puedes seleccionar No para continuar.

## Las siguientes veces

Con la instalación hecha, necesitas Docker Desktop abierto y dos terminales.

**Terminal 1, dentro de `kambista-exchange-api`**

```powershell
docker compose up -d --wait mongodb
pnpm start:dev
```

**Terminal 2, dentro de `kambista-exchange-web`**

```powershell
pnpm dev
```

Cuando ambos procesos terminen de iniciar, abre [http://localhost:3000](http://localhost:3000).

| Servicio | Dirección local |
| --- | --- |
| Aplicación web | `http://localhost:3000` |
| Salud de la API | `http://localhost:3001/v1/health` |
| Documentación de la API | `http://localhost:3001/docs` |
| MongoDB | `127.0.0.1:27017` |

## Probar la aplicación

### Cuenta de usuario

1. Pulsa Crea una cuenta y registra tus datos.
2. Inicia sesión con el correo y la contraseña que acabas de usar.
3. En Cambiar, introduce un monto. Puedes invertir la dirección entre USD y PEN.
4. Revisa la estimación y pulsa Confirmar cambio.
5. El comprobante mostrará el resultado guardado, la tasa y la fecha y hora de Lima.
6. Abre Operaciones y luego Ver detalle para recuperar el registro.

Operaciones consulta los últimos 30 días al entrar. Puedes elegir mes y año en los calendarios y pulsar Buscar. Limpiar filtros restaura el rango inicial.

### Cuenta administradora

El administrador se crea desde el backend.

1. Completa `LOCAL_ADMIN_EMAIL` y `LOCAL_ADMIN_PASSWORD` en el `.env` de `kambista-exchange-api`.
2. Con MongoDB activo, ejecuta `pnpm admin:local` desde una terminal dentro del backend.
3. Inicia sesión en la web con esos valores.

El correo de ejemplo es `admin@kambista.local`. La contraseña corresponde al valor de `LOCAL_ADMIN_PASSWORD` del archivo `.env` del backend. El comando conserva la contraseña original si la cuenta ya existe.

Con esta cuenta puedes buscar personas por nombre o correo en Operaciones y abrir la pestaña Actividad. Esa vista muestra las últimas 50 operaciones de todas las cuentas.

Para probar la actualización en vivo, deja Actividad abierta. En una ventana de incógnito inicia sesión con un usuario normal y confirma un cambio. La nueva operación aparecerá en la vista del administrador. El indicador muestra En vivo mientras el canal está conectado y Reconectando si se interrumpe.

## Detener la aplicación

1. Pulsa **Ctrl+C** en la terminal de Nuxt.
2. Pulsa **Ctrl+C** en la terminal de Nest.
3. Desde la carpeta del backend ejecuta lo siguiente.

```powershell
docker compose stop mongodb
```

MongoDB conserva las cuentas y operaciones para el siguiente arranque.

## Si algo falla

| Lo que ves | Qué revisar |
| --- | --- |
| No abre la web | Comprueba que `pnpm dev` siga activo y usa la dirección que imprimió Nuxt |
| La web dice que la API no está disponible | Abre la ruta de salud de la API y revisa `NUXT_BACKEND_API_BASE` en el `.env` de la web |
| El login vuelve a aparecer después de un tiempo | El acceso se renueva automáticamente durante una sesión de hasta 7 días. Al vencer o revocarse la sesión, vuelve a iniciar sesión |
| Nuxt usa un puerto distinto de 3000 | Otro proceso está ocupando ese puerto. Usa la dirección nueva o detén el proceso anterior |
| El administrador ve sus propias operaciones | En Operaciones elige una persona en el buscador. Para la actividad general abre Actividad |
| No aparece Actividad | Comprueba que la cuenta tenga rol `admin`. Si cambiaste el rol, cierra sesión y vuelve a entrar |
| Actividad muestra Reconectando | Revisa la conexión con la API. La lista se vuelve a consultar cuando se recupera el canal |

## Pruebas y compilación

```powershell
pnpm run lint
pnpm run typecheck
pnpm run format:check
pnpm audit
pnpm test
pnpm exec playwright install chromium
pnpm run test:e2e
pnpm run build
```

La instalación de Chromium se hace una vez por equipo, o cuando cambia la versión de Playwright. Las pruebas de interfaz inician su propio Nuxt en el puerto 3190 y usan `.nuxt-e2e` para no interferir con el servidor de desarrollo.

Vitest comprueba las estimaciones. Playwright prueba los formularios, el historial, el comprobante, el calendario y la administración con respuestas controladas. También ejecuta comprobaciones de accesibilidad con axe sobre las pantallas y componentes del recorrido. GitHub Actions ejecuta las comprobaciones al subir cambios.

### Recorrido completo con la API y MongoDB

Descarga ambos repositorios en la misma carpeta, uno al lado del otro. Instala sus dependencias y prepara el `.env` de la API siguiendo su README. Inicia solamente MongoDB desde la carpeta de la API:

```powershell
docker compose up -d --wait mongodb
```

Desde la carpeta de la web, ejecuta:

```powershell
pnpm run test:integration
```

La prueba inicia Nest en el puerto 3188 y Nuxt en el 3189. Registra una cuenta desde la interfaz, inicia sesión, confirma un cambio, abre su historial y detalle, renueva las cookies durante una recarga y cierra sesión. No simula las rutas de la aplicación: usa las dos aplicaciones y MongoDB reales. Solo el proveedor externo SUNAT se sustituye por una cotización fija en el servidor de pruebas.

El servidor usa una base temporal `kambista_test_browser_<id>` y la elimina al cerrarse normalmente. Si se interrumpe por la fuerza, esa base puede permanecer y se puede borrar posteriormente; las bases de desarrollo no se eliminan. El servidor de pruebas nunca forma parte del arranque ni de la imagen de producción.

Si los repositorios están en otras carpetas, configura `KAMBISTA_API_DIR` con la ruta del backend. En CI, `MONGODB_TEST_URI` indica la instancia de pruebas; en local se usa la conexión del `.env` de la API. El job `integration` de GitHub Actions descarga ambos repositorios y ejecuta el mismo recorrido.

## Imagen de producción

Para construir la imagen de la web ejecuta lo siguiente desde este repositorio.

```powershell
docker build -t kambista-exchange-web .
```

En Docker Desktop puedes iniciarla con la dirección del backend accesible desde el contenedor.

```powershell
docker run --rm -p 3000:3000 -e NUXT_BACKEND_API_BASE=http://host.docker.internal:3001/v1 kambista-exchange-web
```

Este modo usa cookies Secure y necesita HTTPS para iniciar sesión desde el navegador. Configura HTTPS en el proxy del despliegue. Para probar la aplicación localmente por HTTP, sigue el arranque con `pnpm dev` descrito arriba.

## Organización y documentación

Las páginas conectan los formularios con los flujos de la aplicación. Los componentes contienen el calendario, los campos, el comprobante y la presentación de actividad. Cada componente mantiene sus estilos y `main.css` contiene los colores y reglas base.

Las llamadas de negocio viven en `app/composables`. Las rutas de `server/api` se comunican con Nest y guardan los tokens de acceso y renovación en cookies HttpOnly. La API valida los permisos y calcula el importe definitivo de cada operación.

Los formularios usan Zod 4 y la interfaz pública `TypedSchema` de VeeValidate 4 mediante `app/utils/form-schema.ts`. El adaptador mantiene los mensajes por campo y las transformaciones al enviar, sin depender del paquete `@vee-validate/zod`, que requiere Zod 3. Las pruebas cubren ambas responsabilidades y los errores entre campos.

`pnpm-workspace.yaml` fija versiones corregidas de dependencias transitivas mientras sus paquetes padres actualizan los rangos. Los componentes UI están en el repositorio; ejecutar la aplicación no requiere la CLI de shadcn-vue. Las pruebas unitarias usan el entorno Node y las pruebas visuales usan Chromium, sin depender de un DOM simulado.

- [Diseño y componentes](docs/diseno.md)
- [Integración con la API](docs/integracion.md)
- [Contribuir](CONTRIBUTING.md)
