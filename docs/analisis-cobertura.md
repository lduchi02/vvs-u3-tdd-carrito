# Fase C · Análisis de cobertura y de ramas sin verificar

## 1. Cobertura inicial (tras los 5 ciclos TDD, antes de ampliar casos negativos)

Comando: `npm run coverage` (Vitest 5 + `@vitest/coverage-v8`). Evidencia: `evidencias/cobertura-inicial.txt`.

| Métrica | Resultado |
|---|---|
| Sentencias | 100 % (53/53) |
| Ramas | 100 % (22/22) |
| Funciones | 100 % (20/20) |
| Líneas | 100 % (46/46) |

Que el TDD estricto produzca 100 % de entrada es esperable: ninguna línea se escribió sin una prueba que la exigiera (Beck, 2003). **Pero el informe de ramas de v8 no mostraba ninguna rama "roja" que analizar, lo que en sí mismo es un hallazgo**: v8 cuenta como rama cada `if`, `?:` y bloque, pero **no cada condición atómica** dentro de una expresión `a && b && c`. Por ejemplo, en

```js
export const esPrecioValido = (precio) => typeof precio === 'number' && Number.isFinite(precio) && precio >= 0;
```

basta una prueba con precio negativo y otra válida para que la línea y la "rama" figuren cubiertas, aunque nunca se haya evaluado el caso `typeof precio !== 'number'` ni `Number.isFinite(precio) === false`.

## 2. Ramas/condiciones no verificadas: análisis con mutantes

Para hacer visibles esas condiciones se aplicó un análisis de mutación manual reproducible (`npm run mutantes`, `scripts/mutantes.js`): se introduce un defecto pequeño, se ejecuta la suite y se observa si alguna prueba lo detecta. Evidencia: `evidencias/mutantes-inicial.txt`.

| Mutante | Cambio | Resultado | Diagnóstico | Caso que falta |
|---|---|---|---|---|
| M1 | quitar `Number.isFinite(precio)` | **Sobrevive** | `NaN` e `Infinity` como precio no se prueban | CP-29 (`NaN`, `Infinity`) |
| M2 | quitar `typeof precio === 'number'` | **Sobrevive** | precio texto (`'10'`) no se prueba | CP-29 (`'10'`) |
| M3 | quitar `typeof porcentaje === 'number'` | **Sobrevive** | con el mutante `'10'` se aceptaría y `100 - '10'` = 90 funcionaría "por casualidad" (coerción de JS) | CP-31 (`'10'`, `NaN`) |
| M4 | `<= 100` → `< 100` | Muerto | CP-17 (borde 100 %) lo detecta | — |
| M5 | `typeof valor === 'string'` → `valor != null` | **Sobrevive** | id/nombre no textuales (`123`) no se prueban; con el mutante lanzarían un `TypeError` genérico en vez de `ID_INVALIDO` | CP-32b, CP-33b (id/nombre numéricos) |
| M6 | `Number.isInteger` → `typeof number` | Muerto | CP-08 y CP-26 (1.5 / 2.5) lo detectan | — |
| M7 | quitar la comparación de precio en conflicto | Muerto | CP-34 lo detecta | — |
| M8 | quitar `Math.max(0, …)` en `descontar` | **Sobrevive** | **mutante equivalente desde la API pública**: `aplicarDescuento` nunca deja pasar > 100 %, así que el `Math.max` es defensa en profundidad no alcanzable vía `Carrito` | prueba unitaria directa de `dinero.descontar` (CP-37) |

Puntuación de mutación inicial: **3/8 (38 %) con 100 % de cobertura de líneas y ramas.**

## 3. Decisión y casos negativos añadidos

Se priorizaron los supervivientes por riesgo (datos que llegan de formularios o JSON como texto: M2, M3, M5 > valores no finitos: M1 > defensa interna: M8) y se añadieron:

| ID | Caso | Mata a |
|---|---|---|
| CP-29 | precio `'10'`, `NaN`, `Infinity`, `-Infinity`, `null` → `PRECIO_INVALIDO` | M1, M2 |
| CP-31 | descuento `'10'`, `NaN`, `Infinity`, `undefined` → `DESCUENTO_INVALIDO` | M3 |
| CP-32b / CP-33b | id `123` / nombre `null` → `ID_INVALIDO` / `NOMBRE_INVALIDO` | M5 |
| CP-37 | `descontar(1000, 150)` → 0 (unidad de `dinero.js`) | M8 |
| CP-38..CP-41 | pruebas unitarias de `dinero.js` y `validaciones.js` (cantidades `'2'`, `null`, `Infinity`; mensajes de `exigir`) | refuerzo |

Resultado final esperado y verificado en `evidencias/cobertura-final.txt` y `evidencias/mutantes-final.txt`.

## 4. Resultado tras ampliar los casos negativos

Evidencias: `evidencias/cobertura-final.txt`, `evidencias/mutantes-final.txt`.

- Cobertura v8: sigue en **100 %** en las cuatro métricas (no podía subir: ya estaba al máximo). La mejora no se ve en la cobertura sino en la **puntuación de mutación: de 3/8 (38 %) a 7/8 (88 %)**.
- **M2 sigue vivo y es un mutante equivalente**: `Number.isFinite` no aplica coerción (`Number.isFinite('10') === false`), por lo que `typeof precio === 'number'` es redundante. Ninguna prueba puede matarlo porque el comportamiento observable es idéntico.
- Decisión: en lugar de escribir una prueba imposible, se **refactoriza `esPrecioValido`** eliminando la condición redundante (todas las pruebas en verde antes y después; `evidencias/refactor-fase-c.txt`). El mutante M2 se sustituye por uno no equivalente (`precio >= 0` → `precio > 0`), que CP-05 mata.

## 5. Refactor con todo en verde y estado final

Refactor (`evidencias/refactor-fase-c.txt`): `esPrecioValido` sin la condición redundante y `#subtotalCentavos` reescrito con `reduce` sobre un auxiliar `#lineas()` reutilizado por `obtenerItems()`. 61/61 pruebas en verde antes y después.

| Métrica final | Valor |
|---|---|
| Pruebas | 61 (2 archivos) |
| Sentencias / Ramas / Funciones / Líneas | 100 % / 100 % / 100 % / 100 % |
| Mutantes muertos | 8/8 (100 %) — `evidencias/mutantes-final.txt` |

## 6. Limitaciones que persisten

- La cobertura v8 no mide cobertura de condiciones/MC-DC; el análisis de mutantes es manual (8 mutantes elegidos por el autor), no exhaustivo como el de una herramienta tipo Stryker.
- Las pruebas son unitarias sobre un módulo en memoria: no cubren persistencia, concurrencia ni integración con una interfaz o API.
- El 100 % es una consecuencia del TDD, no un objetivo: se fijará un umbral en CI para evitar regresiones, no para perseguir el número.
