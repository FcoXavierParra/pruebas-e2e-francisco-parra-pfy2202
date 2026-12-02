/* eslint-disable no-undef */
// E2E 2: el visitante elige un destino y ve su ficha con vuelos y hoteles (REST + GraphQL).

describe("Ficha de destino con vuelos y hoteles", () => {
  beforeEach(() => {
    cy.visitarConEscenario("/", "normal");
  });

  it("abre Cusco desde el listado y muestra vuelos y hoteles", () => {
    cy.contains("h3", "Cusco").click();

    cy.location("pathname").should("eq", "/destinos/cusco");
    cy.contains("h2", "Cusco").should("be.visible");

    cy.get("section[aria-labelledby='titulo-vuelos']").within(() => {
      cy.contains("Aerolínea Andina").should("be.visible");
    });
    cy.get("section[aria-labelledby='titulo-hoteles']").within(() => {
      cy.contains("Hotel Plaza Imperial").should("be.visible");
    });
    cy.screenshot("02-ficha-cusco-vuelos-hoteles");
  });
});
