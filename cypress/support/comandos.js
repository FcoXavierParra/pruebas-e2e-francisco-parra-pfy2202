// Comandos propios del proyecto.

// Abre la aplicación con un escenario del servidor simulado ("normal", "error500", etc.).
// El escenario se guarda en sessionStorage y la app lo lee al cargar, así que se fija antes de que arranque.
Cypress.Commands.add("visitarConEscenario", (ruta = "/", escenario = "normal") => {
  cy.visit(ruta, {
    onBeforeLoad(ventana) {
      ventana.sessionStorage.setItem("viajes-escenario", escenario);
    },
  });
});

// Abre el panel de pruebas de la API y elige cómo responde el servidor simulado.
Cypress.Commands.add("elegirEscenario", (valor) => {
  cy.contains("button", "Panel de pruebas de la API").then(($boton) => {
    if ($boton.attr("aria-expanded") !== "true") cy.wrap($boton).click();
  });
  cy.get(`input[name="escenario"][value="${valor}"]`).check();
});
