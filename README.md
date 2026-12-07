# Viajes Rumbo Sur · Pruebas E2E con Cypress

| | |
|---|---|
| **Alumno** | Francisco Parra |
| **Asignatura** | Desarrollo Frontend II (PFY2202) |
| **Actividad** | Semana 7: "Garantizando la calidad en componentes frontend" |
| **Aplicación probada** | Agencia de viajes de la Sumativa 2 (S5): destinos por REST, vuelos y hoteles por GraphQL, ambos simulados con MSW |
| **Pruebas unitarias y de integración** | Jest 30, React Testing Library 16, user-event 14, MSW 2 (`msw/node`) |
| **Pruebas E2E** | Cypress 16 |

## Resultados

### Jest y React Testing Library (`npm test`)

113 pruebas en 19 archivos, todas aprobadas. Cobertura medida sobre todo el código de la aplicación:

| Métrica | Exigido (S7) | Obtenido |
|---|---|---|
| Sentencias (Stmts) | ≥ 60 % | **99,38 %** (324 / 326) |
| Funciones (Funcs) | ≥ 60 % | **98,33 %** (118 / 120) |
| Líneas (Lines) | ≥ 60 % | **99,27 %** (275 / 277) |

El umbral de 60 % es obligatorio en [jest.config.cjs](jest.config.cjs): si una métrica baja, `npm test` falla.

### Cypress (`npm run e2e`)

4 pruebas E2E, todas aprobadas. Cada una simula acciones de un visitante en la aplicación real:

| # | Archivo | Flujo | Evidencia |
|---|---|---|---|
| E2E-1 | [01-listado-y-filtro-pais.cy.js](cypress/e2e/01-listado-y-filtro-pais.cy.js) | Explorar destinos y filtrar por Chile | [captura](docs/evidencias/e2e/01-listado-filtrado-chile.png) |
| E2E-2 | [02-ficha-destino-vuelos-hoteles.cy.js](cypress/e2e/02-ficha-destino-vuelos-hoteles.cy.js) | Abrir Cusco y ver vuelos y hoteles | [captura](docs/evidencias/e2e/02-ficha-cusco-vuelos-hoteles.png) |
| E2E-3 | [03-solo-opciones-disponibles.cy.js](cypress/e2e/03-solo-opciones-disponibles.cy.js) | Ocultar vuelos y hoteles agotados | [captura](docs/evidencias/e2e/03-solo-opciones-disponibles.png) |
| E2E-4 | [04-error-servidor-y-reintento.cy.js](cypress/e2e/04-error-servidor-y-reintento.cy.js) | Ver el aviso de error del servidor y recuperarse con "Reintentar" | [antes](docs/evidencias/e2e/04a-error-servidor.png) · [después](docs/evidencias/e2e/04b-recuperado-tras-reintentar.png) |

E2E-4 usa el panel de pruebas de la API de la propia aplicación para cambiar el escenario del servidor simulado (de "Error del servidor" a "Normal"). No se modifica código para simular la falla.

## Cómo ejecutarlo

Requiere Node.js 24.

```bash
npm install
npm test          # Jest con cobertura (tabla en consola + informe en coverage/index.html)
npm run e2e       # levanta Vite en http://localhost:5173 y ejecuta las 4 pruebas E2E
npm run e2e:open  # interfaz de Cypress para ver cada prueba paso a paso
npm run lint      # ESLint sobre todo el proyecto (configuración en eslint.config.js)
```

## Estructura de pruebas

```
src/test/            pruebas Jest + RTL + MSW (113 pruebas)
  api/               REST, GraphQL, caché, errores
  componentes/       tarjetas, mensajes de error, estados de carga, panel de pruebas
  hooks/             useConsulta
  integracion/       navegación completa de la aplicación
  mocks/, utils/     simulador y formato
cypress/
  e2e/               4 pruebas E2E
  support/           comandos propios (visitarConEscenario, elegirEscenario)
cypress.config.js    URL base y configuración de Cypress
docs/evidencias/e2e/ capturas de cada flujo E2E
```

## Mantenimiento de las pruebas

Las pruebas E2E dependen de textos y etiquetas de la interfaz. Cuando se cambie la aplicación, revisar:

| Si cambia... | Actualizar |
|---|---|
| Nombres de destinos, vuelos u hoteles de [datos.js](src/mocks/datos.js) | Textos esperados en `cypress/e2e/` |
| Textos de error o botones (`Reintentar`, `El servidor no está disponible`) | `04-error-servidor-y-reintento.cy.js` y `src/test/` |
| Etiquetas de los filtros ("Filtrar por país", "Solo opciones disponibles") | `01` y `03` |
| Un escenario del simulador (`ESCENARIOS` en [simulacion.js](src/mocks/simulacion.js)) | `elegirEscenario` en `cypress/support/comandos.js` |

Después de cualquier cambio, ejecutar `npm test` y `npm run e2e`. Si una prueba falla por un texto que cambió, actualizar el texto; si falla por un comportamiento, revisar la aplicación.

## Hallazgos

Durante las pruebas se encontraron dos hallazgos, ambos corregidos y cubiertos por pruebas. Están documentados en [docs/hallazgos.md](docs/hallazgos.md): el reintento de la ficha de un destino ahora recupera también vuelos y hoteles con un solo clic, y el mensaje de lista vacía sin filtro ya es completo.

## Decisiones técnicas

- **MSW en Jest:** las pruebas usan los mismos `handlers` que el sitio, ejecutados en Node con `msw/node`.
- **MSW en Cypress:** la aplicación se sirve con su Service Worker real (`public/mockServiceWorker.js`), así que las E2E recorren el mismo backend simulado que el sitio publicado.
- **Escenarios en E2E:** cada prueba fija el escenario al cargar la página (`sessionStorage`), por lo que el orden de ejecución no afecta el resultado.
- **Jest no ejecuta las E2E:** `testMatch` solo incluye `src/test/`, así que `cypress/` queda fuera de `npm test`.
- **CI:** el workflow de GitHub Actions de S6 se conserva; las E2E no se agregaron a CI en esta entrega.

## Origen

Base de código copiada de [pruebas-unitarias-francisco-parra-pfy2202](https://github.com/FcoXavierParra/pruebas-unitarias-francisco-parra-pfy2202) (S6), sin historial de commits.
