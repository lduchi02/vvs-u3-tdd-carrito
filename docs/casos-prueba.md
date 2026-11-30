# Fase A · Casos de prueba derivados de los requisitos

Cada requisito se convirtió, **antes de escribir código**, en casos **normales (N)**, **de borde (B)** e **inválidos (I)** con su resultado esperado. Estos casos son la lista de pruebas ("test list", Beck 2003) que guía los ciclos RED–GREEN–REFACTOR de la Fase B. El ID de cada caso aparece en el nombre de la prueba Vitest correspondiente para mantener la trazabilidad requisito → caso → prueba → commit.

## Requisitos

| ID | Requisito (enunciado) |
|---|---|
| RF-01 | Agregar productos con ID, nombre, precio y cantidad positiva. |
| RF-02 | Calcular subtotal y total. |
| RF-03 | Descuento válido de 0 a 100 % sin totales negativos. |
| RF-04 | Actualizar cantidades y eliminar productos. |
| RF-05 | Rechazar precios negativos, cantidades inválidas y descuentos fuera de rango con errores claros. |

## Aclaraciones surgidas al escribir las pruebas (supuestos documentados)

| # | Pregunta que obligó a responder la prueba | Decisión |
|---|---|---|
| A1 | ¿Qué pasa si se agrega dos veces el mismo ID? | Se **acumula la cantidad** en una sola línea (no se duplican líneas). |
| A2 | ¿Y si el mismo ID llega con otro precio? | Se rechaza con `PRODUCTO_CONFLICTO`: un ID identifica un único producto/precio. |
| A3 | "Cantidad positiva": ¿se aceptan decimales (1,5 unidades)? | No: la cantidad debe ser **entero ≥ 1** (unidades de producto). |
| A4 | ¿Precio 0 es válido? | Sí (producto promocional). RF-05 solo rechaza precios **negativos**. |
| A5 | ¿Con cuántos decimales se expresa el dinero? | 2 decimales; internamente se calcula en **centavos enteros** para evitar errores de coma flotante. |
| A6 | ¿Actualizar una cantidad a 0 elimina el producto? | No: 0 es cantidad inválida; para quitar se usa `eliminarProducto` (intención explícita). |
| A7 | ¿Qué es un "error claro"? | Un `ErrorCarrito` con `codigo` estable (p. ej. `PRECIO_INVALIDO`), `campo` y mensaje en español que indica el valor recibido y el esperado. |
| A8 | ¿Una operación rechazada puede dejar el carrito a medias? | No: las operaciones son **atómicas**; si se lanza un error el estado no cambia. |

## Interfaz pública acordada (diseño guiado por las pruebas)

```js
const carrito = new Carrito();
carrito.agregarProducto({ id: 'P1', nombre: 'Teclado', precio: 25.5, cantidad: 2 });
carrito.obtenerItems();          // copia inmutable de las líneas
carrito.subtotal();              // 51
carrito.aplicarDescuento(10);    // porcentaje 0..100
carrito.total();                 // 45.9
carrito.actualizarCantidad('P1', 3);
carrito.eliminarProducto('P1');
```

## Matriz de casos

| ID | Req. | Tipo | Datos / acción | Resultado esperado |
|---|---|---|---|---|
| CP-01 | RF-01 | N | agregar `{P1, Teclado, 25.5, 2}` | 1 línea con cantidad 2 |
| CP-02 | RF-01 | N | agregar P1 y P2 | 2 líneas en orden de inserción |
| CP-03 | RF-01 | N | agregar P1 (2) y otra vez P1 (3) | 1 línea con cantidad 5 (A1) |
| CP-04 | RF-01 | B | cantidad = 1 | aceptado |
| CP-05 | RF-01 | B | precio = 0 | aceptado (A4) |
| CP-06 | RF-01 | I | cantidad = 0 | error `CANTIDAD_INVALIDA` |
| CP-07 | RF-01 | I | cantidad = −1 | error `CANTIDAD_INVALIDA` |
| CP-08 | RF-01 | I | cantidad = 1.5 | error `CANTIDAD_INVALIDA` (A3) |
| CP-09 | RF-01 | I | `obtenerItems()` y modificar el resultado | el carrito no cambia (encapsulación) |
| CP-10 | RF-02 | N | 2 × 25.5 + 1 × 10 | subtotal 61 |
| CP-11 | RF-02 | B | carrito vacío | subtotal 0 y total 0 |
| CP-12 | RF-02 | B | 3 × 0.1 | subtotal 0.3 (no 0.30000000000000004) |
| CP-13 | RF-02 | B | 3 × 19.99 + 7 × 0.07 | subtotal 60.46 |
| CP-14 | RF-02 | N | sin descuento | total = subtotal |
| CP-15 | RF-03 | N | subtotal 61, descuento 10 % | total 54.9 |
| CP-16 | RF-03 | B | descuento 0 % | total = subtotal |
| CP-17 | RF-03 | B | descuento 100 % | total 0 (nunca negativo) |
| CP-18 | RF-03 | B | subtotal 99.99, descuento 33.33 % | total 66.66 |
| CP-19 | RF-03 | I | descuento −1 | error `DESCUENTO_INVALIDO` |
| CP-20 | RF-03 | I | descuento 100.01 | error `DESCUENTO_INVALIDO` |
| CP-21 | RF-04 | N | actualizar P1 de 2 a 5 | cantidad 5 y subtotal recalculado |
| CP-22 | RF-04 | B | actualizar a 1 | aceptado |
| CP-23 | RF-04 | N | eliminar P1 | P1 desaparece; subtotal recalculado |
| CP-24 | RF-04 | B | eliminar el único producto | carrito vacío, subtotal 0 |
| CP-25 | RF-04 | I | actualizar ID inexistente | error `PRODUCTO_NO_ENCONTRADO` |
| CP-26 | RF-04 | I | actualizar a 0 / −3 / 2.5 | error `CANTIDAD_INVALIDA` (A6) |
| CP-27 | RF-04 | I | eliminar ID inexistente | error `PRODUCTO_NO_ENCONTRADO` |
| CP-28 | RF-05 | I | precio −0.01 | `ErrorCarrito` `PRECIO_INVALIDO`, mensaje con el valor recibido |
| CP-29 | RF-05 | I | precio `'10'`, `NaN`, `Infinity` | `PRECIO_INVALIDO` |
| CP-30 | RF-05 | I | cantidad `'2'` | `CANTIDAD_INVALIDA` |
| CP-31 | RF-05 | I | descuento `NaN` / `'10'` | `DESCUENTO_INVALIDO` |
| CP-32 | RF-05 | I | ID vacío o no texto | `ID_INVALIDO` |
| CP-33 | RF-05 | I | nombre vacío o solo espacios | `NOMBRE_INVALIDO` |
| CP-34 | RF-05 | I | mismo ID con distinto precio | `PRODUCTO_CONFLICTO` (A2) |
| CP-35 | RF-05 | B | operación rechazada | el estado del carrito no cambia (A8) |
| CP-36 | RF-05 | N | error lanzado | `instanceof ErrorCarrito`, `codigo`, `campo` y `message` legibles |

## Trazabilidad requisito → casos

| Requisito | N | B | I | Total |
|---|---|---|---|---|
| RF-01 | 3 | 2 | 4 | 9 |
| RF-02 | 2 | 3 | 0 | 5 |
| RF-03 | 1 | 3 | 2 | 6 |
| RF-04 | 2 | 2 | 3 | 7 |
| RF-05 | 1 | 1 | 7 | 9 |
| **Total** | **9** | **11** | **16** | **36** |
