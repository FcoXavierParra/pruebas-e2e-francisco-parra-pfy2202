# Hallazgos de las pruebas

| # | Hallazgo | Estado | Prueba que lo cubre |
|---|---|---|---|
| H1 | En la ficha, un solo "Reintentar" no recuperaba vuelos ni hoteles | Corregido | `src/test/integracion/recuperacion.test.jsx` |
| H2 | Texto incompleto cuando no hay destinos y no hay filtro | Corregido | `src/test/integracion/recuperacion.test.jsx` |

## H1 · Un solo "Reintentar" no recuperaba vuelos ni hoteles

**Pasos para reproducir (escenario "Error del servidor", ficha de Cusco):**
1. La ficha muestra la alerta "El servidor no está disponible" con "Reintentar". Es el error de la ficha (REST).
2. Cambiar el escenario a "Normal" y pulsar "Reintentar".
3. La ficha carga, pero aparece un **segundo** aviso de error para vuelos y hoteles, con su propio "Reintentar".

**Causa:** la ficha y la consulta GraphQL de vuelos y hoteles se piden por separado. El botón de la ficha solo volvía a pedir la ficha REST, y el error de vuelos y hoteles no se mostraba hasta que la ficha cargaba. Para el visitante, la recuperación requería dos clics.

**Diagnóstico corregido:** una primera versión de este hallazgo decía que el segundo "Reintentar" no reenviaba la consulta GraphQL. Esa conclusión era incorrecta: al pulsar el segundo botón, la consulta sí se envía y responde 200.

**Corrección:** en [src/pages/Destino.jsx](../src/pages/Destino.jsx), los dos botones "Reintentar" de la ficha llaman a `reintentarTodo`, que vuelve a pedir la ficha y también los vuelos y hoteles.

## H2 · Texto incompleto cuando no hay destinos y no hay filtro

**Dónde:** [src/pages/Inicio.jsx](../src/pages/Inicio.jsx).

**Resultado anterior:** si la lista de destinos llegaba vacía y el filtro estaba en "Todos los países", el mensaje mostraba "No hay destinos en .".

**Corrección:** sin filtro, el mensaje es "No hay destinos disponibles." y no muestra el botón "Ver todos los destinos", que no tiene sentido sin filtro activo. Con filtro, el mensaje nombra el país y el botón se mantiene.
