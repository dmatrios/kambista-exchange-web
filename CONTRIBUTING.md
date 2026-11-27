# Contribuir

Usa pnpm y reutiliza los componentes de `app/components`. Los estilos de una pantalla o interacción pertenecen a su componente. Los colores y las reglas base se definen en `main.css`.

Las páginas conectan la interfaz con `useApi`. Los handlers de `server/api` se encargan de hablar con Nest y de enviar la cookie de sesión. El resultado confirmado siempre viene de la API.

Cuando cambies un formulario comprueba sus etiquetas, errores, foco y uso en móvil. Si cambias un flujo, ajusta la prueba de Playwright correspondiente. Los comandos de lint, tipos, pruebas y build están en el README.
