import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router";
import { ApolloProvider } from "@apollo/client/react";
import AppRoutes from "../../routes/AppRoutes";
import { clienteGraphQL } from "../../api/graphql/apolloClient";
import { servidor } from "../setup";
import { cambiarEscenario } from "../../mocks/simulacion";

function renderizar(ruta) {
  return render(
    <ApolloProvider client={clienteGraphQL}>
      <MemoryRouter initialEntries={[ruta]}>
        <AppRoutes />
      </MemoryRouter>
    </ApolloProvider>
  );
}

describe("Recuperación de la interfaz ante fallas", () => {
  // H1 (docs/hallazgos.md): un solo "Reintentar" en la ficha debe recuperar también vuelos y hoteles
  it("Reintentar en la ficha recupera la ficha, los vuelos y los hoteles con un solo clic", async () => {
    cambiarEscenario("error500");
    renderizar("/destinos/cusco");

    expect(await screen.findByRole("alert")).toHaveTextContent("El servidor no está disponible");

    // El servidor vuelve a responder y el visitante reintenta una sola vez
    cambiarEscenario("normal");
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("Cóndor Sur")).toBeInTheDocument();
    expect(screen.getByText("Hotel Plaza Imperial")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  });

  // H2 (docs/hallazgos.md): sin destinos y sin filtro, el mensaje debe ser completo
  it("con una lista de destinos vacía y sin filtro, muestra 'No hay destinos disponibles' sin botón", async () => {
    servidor.use(http.get("/api/destinos", () => HttpResponse.json([])));
    renderizar("/");

    expect(await screen.findByText("No hay destinos disponibles.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ver todos los destinos" })).not.toBeInTheDocument();
  });

  it("con un filtro activo sin destinos, nombra el país y ofrece ver todos los destinos", async () => {
    servidor.use(http.get("/api/destinos", () => HttpResponse.json([])));
    renderizar("/?pais=Chile");

    expect(await screen.findByText("No hay destinos en Chile.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver todos los destinos" })).toBeInTheDocument();
  });
});
