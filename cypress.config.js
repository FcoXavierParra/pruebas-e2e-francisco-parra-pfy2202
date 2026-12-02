import { defineConfig } from "cypress";

// Pruebas E2E: Cypress abre la aplicación (Vite en el puerto 5173) y recorre flujos de usuario.
// La app se sirve con el Service Worker de MSW, así que las respuestas del backend son las mismas del sitio.
export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: "cypress/support/e2e.js",
    // Espera de los comandos (cy.contains, should): da margen a la carga diferida y a los reintentos del cliente
    defaultCommandTimeout: 10000,
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
  },
});
