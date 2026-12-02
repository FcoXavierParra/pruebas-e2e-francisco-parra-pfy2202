/* eslint-disable no-undef */
// E2E 4: el servidor falla, la interfaz avisa al visitante y, cuando vuelve a responder, se recupera con "Reintentar".

describe("Recuperación ante un error del servidor", () => {
  it("muestra el aviso de error y carga los destinos tras reintentar", () => {
    cy.visitarConEscenario("/", "error500");

    cy.get("[role='alert']").should("contain", "El servidor no está disponible");
    cy.screenshot("04a-error-servidor");

    // El visitante restablece el servidor desde el panel de pruebas y vuelve a intentarlo
    cy.elegirEscenario("normal");
    cy.contains("button", "Reintentar").click();

    cy.contains("h3", "Cusco").should("be.visible");
    cy.get("[role='alert']").should("not.exist");
    cy.screenshot("04b-recuperado-tras-reintentar");
  });
});
