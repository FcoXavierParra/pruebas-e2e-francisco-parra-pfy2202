import { http, HttpResponse } from "msw";
import { servidor } from "../setup";
import { pedirJSON, ErrorApi } from "../../api/cliente";

// Casos que la cobertura de S6 dejó sin ejecutar (cliente.js:63, respuestas con un código distinto de 404 y 5xx)
describe("errores que no son 404 ni 5xx", () => {
  it("un 400 del servidor se clasifica como 'desconocido' y usa el mensaje que trae el backend", async () => {
    servidor.use(
      http.get("/api/destinos", () => HttpResponse.json({ mensaje: "Parámetro de fecha inválido" }, { status: 400 }))
    );

    const error = await pedirJSON("/api/destinos").catch((e) => e);
    expect(error).toBeInstanceOf(ErrorApi);
    expect(error.tipo).toBe("desconocido");
    expect(error.message).toBe("Parámetro de fecha inválido");
  });

  it("un 400 sin cuerpo JSON usa un mensaje genérico", async () => {
    servidor.use(http.get("/api/destinos", () => new HttpResponse("texto plano", { status: 400 })));

    const error = await pedirJSON("/api/destinos").catch((e) => e);
    expect(error.tipo).toBe("desconocido");
    expect(error.message).toBe("La solicitud no pudo completarse.");
  });
});
