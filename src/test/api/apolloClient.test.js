import { graphql, http, HttpResponse } from "msw";
import { servidor } from "../setup";
import { clienteGraphQL, esReintentable, fetchConTiempoMaximo } from "../../api/graphql/apolloClient";
import { DESTINO_OPCIONES } from "../../api/graphql/consultas";
import { cambiarEscenario } from "../../mocks/simulacion";
import { ServerError } from "@apollo/client/errors";

// Pruebas de las reglas del cliente GraphQL (src/api/graphql/apolloClient.js):
// qué fallas se reintentan y cómo se cancela una petición.
const consultarSinCache = (destinoId) =>
  clienteGraphQL.query({ query: DESTINO_OPCIONES, variables: { destinoId }, fetchPolicy: "no-cache" });

describe("esReintentable: qué fallas se vuelven a pedir", () => {
  it("un 500 del servidor sí se reintenta", () => {
    const error = new ServerError("servidor", { response: new Response(null, { status: 500 }), bodyText: "" });
    expect(esReintentable(error)).toBe(true);
  });

  it("un 503 del servidor sí se reintenta", () => {
    const error = new ServerError("no disponible", { response: new Response(null, { status: 503 }), bodyText: "" });
    expect(esReintentable(error)).toBe(true);
  });

  it("un 400 del servidor no se reintenta: repetir la misma petición daría el mismo error", () => {
    const error = new ServerError("mala petición", { response: new Response(null, { status: 400 }), bodyText: "" });
    expect(esReintentable(error)).toBe(false);
  });

  it("una falla de red (error genérico) sí se reintenta", () => {
    expect(esReintentable(new TypeError("Failed to fetch"))).toBe(true);
  });

  it("un error GraphQL (HTTP 200 con 'errors') no se reintenta", async () => {
    // Destino inexistente: el servidor responde errores GraphQL con código NOT_FOUND
    const error = await consultarSinCache("atlantida").catch((e) => e);
    expect(esReintentable(error)).toBe(false);
  });
});

describe("reintentos del cliente GraphQL", () => {
  it("un 400 del servidor se hace una sola vez, sin reintentos", async () => {
    let peticiones = 0;
    servidor.use(
      http.post("/graphql", () => {
        peticiones += 1;
        return new HttpResponse("petición inválida", { status: 400, headers: { "Content-Type": "text/plain" } });
      })
    );

    const error = await consultarSinCache("cusco").catch((e) => e);
    expect(ServerError.is(error)).toBe(true);
    expect(error.statusCode).toBe(400);
    expect(peticiones).toBe(1);
  });

  it("un 500 se reintenta hasta agotar los intentos", async () => {
    let peticiones = 0;
    servidor.use(
      graphql.query("DestinoOpciones", () => {
        peticiones += 1;
        return new HttpResponse(null, { status: 500 });
      })
    );

    await consultarSinCache("cusco").catch(() => {});
    expect(peticiones).toBe(3); // 1 intento + 2 reintentos (REINTENTOS)
  });
});

describe("fetchConTiempoMaximo: cancelación", () => {
  // setup.js quita la señal de fetch para las pruebas, así que aquí se usa un fetch simulado
  // que responde a la señal que recibe. Se restaura el original al final.
  const fetchOriginal = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = fetchOriginal;
  });

  it("sin señal de Apollo, la petición se hace igual y entrega la respuesta", async () => {
    const respuesta = new Response("ok", { status: 200 });
    globalThis.fetch = jest.fn(() => Promise.resolve(respuesta));

    const resultado = await fetchConTiempoMaximo("http://localhost/graphql");
    expect(resultado).toBe(respuesta);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "http://localhost/graphql",
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  it("si Apollo cancela la consulta, la petición real también se cancela", async () => {
    let senalRecibida;
    globalThis.fetch = jest.fn((url, opciones) => {
      senalRecibida = opciones.signal;
      return new Promise((_, rechazar) => {
        opciones.signal.addEventListener("abort", () => rechazar(new DOMException("cancelada", "AbortError")));
      });
    });

    const cancelacionApollo = new AbortController();
    const peticion = fetchConTiempoMaximo("http://localhost/graphql", { signal: cancelacionApollo.signal });
    expect(senalRecibida.aborted).toBe(false);

    cancelacionApollo.abort();

    await expect(peticion).rejects.toThrow("cancelada");
    expect(senalRecibida.aborted).toBe(true);
  });
});
