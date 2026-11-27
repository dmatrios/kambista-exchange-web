# Diseño de interfaz

## Criterio visual

La pantalla de cambio concentra la atención en el monto, la tasa y el resultado.

La interfaz usa superficies blancas y grises frías, azul profundo para la acción principal y verde esmeralda para estados positivos. La prioridad visual es ayudar a entender el monto, la cotización y el resultado antes de confirmar.

## Colores

| Uso | Token | Valor |
| --- | --- | --- |
| Acción principal | `brand-950` | `#102B46` |
| Acción secundaria | `brand-700` | `#245F90` |
| Éxito | `positive-700` | `#087A58` |
| Superficie de página | `canvas` | `#F4F7FA` |
| Borde | `line` | `#E1E8EF` |
| Texto principal | `ink` | `#172B3C` |
| Texto secundario | `muted-text` | `#5C6F82` |

La tipografía usa primero la fuente del sistema para evitar una solicitud externa de fuente. Los colores compartidos viven en `app/assets/css/main.css`. Los estilos de composición permanecen en cada componente.

## Composición y contenido

- La conversión es la acción principal tras iniciar sesión.
- El estado de cotización muestra origen, hora de actualización y vigencia.
- La estimación se distingue del resultado definitivo devuelto por el backend.
- El historial presenta fecha, par de monedas, montos y tasa aplicada; los filtros deben ser utilizables en móvil.
- El comprobante presenta los datos guardados por la API, con fecha y hora de Lima.

## Accesibilidad y adaptación

El calendario y el modal usan los componentes de Reka UI para manejar el teclado y el foco. Los campos asocian sus errores mediante aria-describedby. Los botones tienen hover y foco visible, y la hoja base respeta prefers-reduced-motion.

Playwright comprueba el login en 320 y 1440 px y el recorrido de conversión, comprobante, calendario e historial en 390 px. También comprueba que la página no desborde horizontalmente.

Las pruebas ejecutan axe con reglas WCAG 2 A/AA y WCAG 2.1 AA sobre login, conversión, comprobante, historial, calendario, paginación y administración. Se corrigieron el idioma del documento (`es-PE`) y el contraste del texto secundario sobre el fondo de página. El teclado se comprueba al cerrar y reabrir el calendario con Escape y Enter, y al recuperar el foco en Confirmar cambio después de cerrar el comprobante.

Las capturas de login y comprobante móvil se revisan junto con estas comprobaciones. La automatización cubre esos estados concretos; no equivale a una certificación WCAG ni incluye una evaluación con lectores de pantalla.
