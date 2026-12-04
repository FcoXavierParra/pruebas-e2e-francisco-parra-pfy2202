# Hallazgos de las pruebas

## H1 · "Reintentar" en la ficha no recupera vuelos ni hoteles

**Estado:** abierto. No corregido. Prueba omitida en la suite hasta resolverlo.

**Pasos para reproducir (jsdom, Jest + MSW):**
1. Escenario "Error del servidor" (`error500`) y abrir `/destinos/cusco`.
2. La ficha muestra la alerta "El servidor no está disponible" con el botón "Reintentar".
3. Cambiar el escenario a "Normal" y pulsar "Reintentar".

**Resultado observado:** se repite la petición REST de la ficha (`GET /api/destinos/cusco`, 200), pero no se envía ninguna consulta GraphQL (`POST /graphql`). Vuelos y hoteles no aparecen y la alerta sigue visible.

**Causa probable:** en [src/pages/Destino.jsx](../src/pages/Destino.jsx), el botón de la alerta de GraphQL llama a `refetch()` de `useQuery`. La petición GraphQL no se reenvía tras el error. No está confirmado; falta revisar el comportamiento de `refetch` tras un error en Apollo Client 4.

**Alcance:** solo afecta a la consulta GraphQL de vuelos y hoteles. El reintento del listado de destinos (REST) funciona y está cubierto en E2E-4.

**Siguiente paso:** decidir si se corrige la aplicación. Si se corrige, se agrega la prueba de Jest que hoy está omitida y, si aplica, una E2E.

## H2 · Texto incompleto cuando no hay destinos y no hay filtro

**Estado:** abierto. No corregido. La prueba de lista vacía no fija este texto.

**Dónde:** [src/pages/Inicio.jsx](../src/pages/Inicio.jsx), mensaje `No hay destinos en {pais}.`

**Resultado observado:** si la lista de destinos llega vacía y el filtro de país está en "Todos los países", el mensaje queda como "No hay destinos en .". Solo ocurre si el backend responde una lista vacía, porque con datos el filtro solo ofrece países existentes.

**Siguiente paso:** mostrar un texto distinto cuando `pais` está vacío, por ejemplo "No hay destinos disponibles.", y agregar la prueba con ese texto exacto.
