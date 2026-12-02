/* eslint-disable no-undef */
// E2E 3: el visitante oculta vuelos y hoteles agotados con el filtro "Solo opciones disponibles".

describe("Filtro de opciones disponibles en un destino", () => {
  beforeEach(() => {
    cy.visitarConEscenario("/destinos/cusco", "normal");
  });

  it("al marcar 'Solo opciones disponibles' desaparecen las opciones agotadas", () => {
    cy.contains("Cóndor Sur").should("be.visible");
    cy.contains("Casa Andina Boutique").should("be.visible");

    cy.contains("label", "Solo opciones disponibles").find("input").check();

    cy.contains("Cóndor Sur").should("not.exist");
    cy.contains("Casa Andina Boutique").should("not.exist");
    cy.contains("Aerolínea Andina").should("be.visible");
    cy.contains("Hotel Plaza Imperial").should("be.visible");
    cy.screenshot("03-solo-opciones-disponibles");
  });
});
