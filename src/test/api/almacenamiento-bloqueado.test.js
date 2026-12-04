// Caso de arranque: el navegador ya bloquea localStorage cuando se carga la caché (cache.js:27).
// Se fuerza el bloqueo ANTES de importar el módulo, porque la comprobación se hace al cargarlo.
describe("caché con localStorage bloqueado desde el arranque", () => {
  it("almacenamientoDisponible() es false y la caché sigue funcionando en memoria", async () => {
    const bloqueo = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError: el almacenamiento está deshabilitado");
    });
    try {
      let modulo;
      jest.isolateModules(() => {
        modulo = require("../../api/cache");
      });

      expect(modulo.almacenamientoDisponible()).toBe(false);

      const datos = [{ id: "cusco" }];
      const pedir = jest.fn().mockResolvedValue(datos);
      await modulo.consultar("destinos", pedir);
      expect(modulo.leerCache("destinos").datos).toBe(datos);
    } finally {
      bloqueo.mockRestore();
    }
  });
});
