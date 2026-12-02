/* eslint-disable no-undef */
// E2E 1: el visitante explora destinos y filtra por país.

describe("Listado de destinos y filtro por país", () => {
  beforeEach(() => {
    cy.visitarConEscenario("/", "normal");
  });

  it("muestra los destinos y filtra por Chile desde el selector", () => {
    cy.contains("h2", "¿A dónde quieres viajar?").should("be.visible");
    cy.contains("h3", "Cusco").should("be.visible");
    cy.contains("h3", "Puerto Natales").should("be.visible");

    cy.get("#filtro-pais").select("Chile");

    cy.location("search").should("eq", "?pais=Chile");
    cy.contains("h3", "Puerto Natales").should("be.visible");
    cy.contains("h3", "Cusco").should("not.exist");
    cy.contains("Mostrando 1 de").should("be.visible");
    cy.screenshot("01-listado-filtrado-chile");
  });
});
