# Ritmo

Para el trabajo formativo de esta semana, cree una aplicación de seguimiento de entrenamientos. Ésta permite explorar un catálogo por categoría, consultar ejercicios, crear un plan personal y registrar las rutinas completadas.

## Ejecutar localmente

Requiere Node.js 22 (22.23.1 recomendado) y npm.

```sh
npm ci
npm run dev
```

Ahora abre http://127.0.0.1:5173. El navegador guarda el plan y su progreso por origen mediante `localStorage`. Los datos del catálogo son ficticios obviamente.

## APIs simuladas

| Interfaz | Solicitud | Datos |
| --- | --- | --- |
| REST | `GET /api/entrenamientos` | Identificador, título, duración, categoría y descripción |
| GraphQL | `POST /graphql`, consulta `DetalleEntrenamiento` con variable `id` | Ejercicios, repeticiones y calorías estimadas |

MSW intercepta las solicitudes HTTP. El navegador usa el service worker de `public/`. Jest usa los mismos handlers por medio del interceptor de Node, y Cypress prueba el navegador con el service worker activo. Para servir la compilación, usa la raíz de un origen local o HTTPS.

## Verificar calidad

| Comando | Verificación |
| --- | --- |
| `npm run lint` | Reglas de ESLint y de hooks de React |
| `npm test` | Jest, React Testing Library y cobertura del código en `src/` |
| `npm run e2e` | Cuatro flujos completos en Cypress. Levanta Vite y lo detiene al terminar |
| `npm run build` | Compilación para producción en `dist/` |

Jest exige un mínimo de 90 % global en sentencias, ramas, funciones y líneas. El informe HTML se genera en `coverage/lcov-report/index.html`.

Las pruebas cubren el catálogo, los filtros, el detalle GraphQL, la recuperación ante errores de las APIs, y el ciclo del plan desde agregar una rutina hasta completarla o quitarla. Cypress verifica esos flujos principales con interacciones de navegador, incluida la persistencia tras recargar.

## Evidencias de pruebas

### Jest y cobertura

![Resultados de las pruebas con Jest y métricas de cobertura](docs/evidencias/jest-cobertura.png)

### Cypress E2E

![Resultados de las pruebas de extremo a extremo con Cypress](docs/evidencias/cypress-e2e.png)
