# Fase B · Registro de los 5 ciclos RED → GREEN → REFACTOR

Cada fase de cada ciclo tiene **su propio commit** y **la salida real de su ejecución** en `evidencias/` (cabecera con fecha, commit base, archivos modificados, versión de Node/Vitest y código de salida). Así cualquier paso puede reproducirse con `git checkout <hash> && npm ci && npm test`.

| Ciclo | Req. | Fase | Commit | Resultado de `npm test` | Evidencia |
|---|---|---|---|---|---|
| 1 | RF-01 | RED | `b8ad4f0` | 9 fallan / 9 (antes: módulo inexistente) | `ciclo-1-red-a-sin-modulo.txt`, `ciclo-1-red.txt` |
| 1 | RF-01 | GREEN | `9baae08` | 9/9 pasan | `ciclo-1-green.txt` |
| 1 | RF-01 | REFACTOR | `9ada569` | 9/9 pasan | `ciclo-1-refactor.txt` |
| 2 | RF-02 | RED | `b6442eb` | 5 fallan / 14 | `ciclo-2-red.txt` |
| 2 | RF-02 | GREEN | `680241b` | intento 1: **1 falla** (CP-12: `0.30000000000000004`); final 14/14 | `ciclo-2-green-intento-1.txt`, `ciclo-2-green.txt` |
| 2 | RF-02 | REFACTOR | `0d41a75` | 14/14 pasan | `ciclo-2-refactor.txt` |
| 3 | RF-03 | RED | `e3e18b2` | 4 fallan / 20 — **CP-19/CP-20 pasan por un motivo equivocado** | `ciclo-3-red.txt` |
| 3 | RF-03 | GREEN | `348f291` | 20/20 pasan | `ciclo-3-green.txt` |
| 3 | RF-03 | REFACTOR | `4f40af1` | 20/20 pasan | `ciclo-3-refactor.txt` |
| 4 | RF-04 | RED | `17c2dff` | 6 fallan / 29 — **CP-26 (×3) pasa por el mismo motivo equivocado** | `ciclo-4-red.txt` |
| 4 | RF-04 | GREEN | `f8a8c00` | 29/29 pasan | `ciclo-4-green.txt` |
| 4 | RF-04 | REFACTOR | `9c445e6` | 29/29 pasan | `ciclo-4-refactor.txt` |
| 5 | RF-05 | RED | `b48dc3a` | 19 fallan / 38 (incluye aserciones endurecidas) | `ciclo-5-red-a-sin-modulo.txt`, `ciclo-5-red.txt` |
| 5 | RF-05 | GREEN | `4de6ea9` | 38/38 pasan | `ciclo-5-green.txt` |
| 5 | RF-05 | REFACTOR | `6a83dd4` | 38/38 pasan | `ciclo-5-refactor.txt` |

## Qué se hizo en cada ciclo

1. **RF-01 Agregar.** RED contra un esqueleto `class Carrito {}` (primero falló por módulo inexistente; se creó el esqueleto para que las pruebas fallaran *por aserción*, no por importación). GREEN: arreglo + `find`. REFACTOR: `Map` privado (`#items`, orden de inserción y búsqueda O(1)) y regla de cantidad extraída a `validaciones.js`.
2. **RF-02 Subtotal/total.** GREEN en dos intentos: la suma ingenua en coma flotante **falló** CP-12 (`0.30000000000000004`); se redondeó a 2 decimales. REFACTOR: en vez de "redondear al final", aritmética en **centavos enteros** (`dinero.js`), que elimina la causa y no solo el síntoma.
3. **RF-03 Descuento.** En RED, CP-19/CP-20 (`toThrow(/descuento/i)`) **pasaron sin que existiera `aplicarDescuento`**: el `TypeError` "carrito.aplicarDescuento is not a function" contiene la palabra "descuento". GREEN: descuento acotado y `total ≥ 0`. REFACTOR: `esDescuentoValido` y `dinero.descontar()`.
4. **RF-04 Actualizar/eliminar.** El mismo falso positivo reapareció: "actualizarCantidad is not a function" casa con `/cantidad/i`. GREEN directo. REFACTOR: auxiliares privados `#buscar()` y `#exigirCantidad()` que eliminan la duplicación.
5. **RF-05 Errores claros.** Tras observar dos veces el falso positivo se **cambió la decisión de diseño**: en lugar de mensajes comparados con regex, un `ErrorCarrito` con `codigo` estable, `campo` y mensaje que muestra el valor recibido; el helper de prueba `esperarError()` comprueba tipo y código, y se endurecieron las aserciones de los ciclos 1, 3 y 4 (por eso fallan 19 en este RED). REFACTOR: validación declarativa (`exigir(campo, valor)` + tabla `REGLAS`) y `src/index.js`.
