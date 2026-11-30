import { describe, test, expect, beforeEach } from 'vitest';
import { Carrito } from '../src/carrito.js';
import { ErrorCarrito } from '../src/errores.js';

/**
 * Verifica que `fn` lance un ErrorCarrito con el código esperado.
 * Introducido en el ciclo 5: en los ciclos 3 y 4 las aserciones con regex
 * (/descuento/i, /cantidad/i) pasaron en RED por un motivo equivocado
 * ("aplicarDescuento is not a function" contiene "descuento").
 */
function esperarError(fn, codigo) {
  let error;
  try {
    fn();
  } catch (e) {
    error = e;
  }
  expect(error, `se esperaba ErrorCarrito ${codigo}`).toBeInstanceOf(ErrorCarrito);
  expect(error.codigo).toBe(codigo);
  return error;
}

const teclado = { id: 'P1', nombre: 'Teclado', precio: 25.5, cantidad: 2 };
const mouse = { id: 'P2', nombre: 'Mouse', precio: 10, cantidad: 1 };

let carrito;
beforeEach(() => {
  carrito = new Carrito();
});

describe('RF-01 · Agregar productos', () => {
  test('CP-01 · agrega un producto con id, nombre, precio y cantidad', () => {
    carrito.agregarProducto(teclado);
    expect(carrito.obtenerItems()).toEqual([teclado]);
  });

  test('CP-02 · mantiene varios productos en orden de inserción', () => {
    carrito.agregarProducto(teclado);
    carrito.agregarProducto(mouse);
    expect(carrito.obtenerItems().map((i) => i.id)).toEqual(['P1', 'P2']);
  });

  test('CP-03 · agregar el mismo id acumula la cantidad en una sola línea', () => {
    carrito.agregarProducto(teclado);
    carrito.agregarProducto({ ...teclado, cantidad: 3 });
    expect(carrito.obtenerItems()).toEqual([{ ...teclado, cantidad: 5 }]);
  });

  test('CP-04 · acepta la cantidad mínima 1 (borde)', () => {
    carrito.agregarProducto({ ...teclado, cantidad: 1 });
    expect(carrito.obtenerItems()[0].cantidad).toBe(1);
  });

  test('CP-05 · acepta precio 0 (borde: producto promocional)', () => {
    carrito.agregarProducto({ ...teclado, precio: 0 });
    expect(carrito.obtenerItems()[0].precio).toBe(0);
  });

  test.each([
    ['CP-06', 0],
    ['CP-07', -1],
    ['CP-08', 1.5],
  ])('%s · rechaza cantidad no positiva o no entera (%s)', (_id, cantidad) => {
    esperarError(() => carrito.agregarProducto({ ...teclado, cantidad }), 'CANTIDAD_INVALIDA');
  });

  test('CP-09 · obtenerItems devuelve una copia: modificarla no altera el carrito', () => {
    carrito.agregarProducto(teclado);
    const items = carrito.obtenerItems();
    items[0].cantidad = 99;
    items.push(mouse);
    expect(carrito.obtenerItems()).toEqual([teclado]);
  });
});

describe('RF-02 · Subtotal y total', () => {
  test('CP-10 · subtotal = Σ precio × cantidad (2 × 25.5 + 1 × 10 = 61)', () => {
    carrito.agregarProducto(teclado);
    carrito.agregarProducto(mouse);
    expect(carrito.subtotal()).toBe(61);
  });

  test('CP-11 · carrito vacío: subtotal 0 y total 0 (borde)', () => {
    expect(carrito.subtotal()).toBe(0);
    expect(carrito.total()).toBe(0);
  });

  test('CP-12 · 3 × 0.1 = 0.3 exacto, sin error de coma flotante (borde)', () => {
    carrito.agregarProducto({ id: 'C', nombre: 'Caramelo', precio: 0.1, cantidad: 3 });
    expect(carrito.subtotal()).toBe(0.3);
  });

  test('CP-13 · 3 × 19.99 + 7 × 0.07 = 60.46 (acumulación de decimales)', () => {
    carrito.agregarProducto({ id: 'L', nombre: 'Libro', precio: 19.99, cantidad: 3 });
    carrito.agregarProducto({ id: 'S', nombre: 'Sticker', precio: 0.07, cantidad: 7 });
    expect(carrito.subtotal()).toBe(60.46);
  });

  test('CP-14 · sin descuento, total = subtotal', () => {
    carrito.agregarProducto(teclado);
    carrito.agregarProducto(mouse);
    expect(carrito.total()).toBe(carrito.subtotal());
  });
});

describe('RF-03 · Descuento de 0 a 100 % sin totales negativos', () => {
  beforeEach(() => {
    carrito.agregarProducto(teclado); // 51
    carrito.agregarProducto(mouse); // 10 → subtotal 61
  });

  test('CP-15 · descuento 10 % sobre 61 → total 54.9', () => {
    carrito.aplicarDescuento(10);
    expect(carrito.total()).toBe(54.9);
    expect(carrito.subtotal()).toBe(61); // el subtotal no cambia
  });

  test('CP-16 · descuento 0 % (borde inferior) → total = subtotal', () => {
    carrito.aplicarDescuento(0);
    expect(carrito.total()).toBe(61);
  });

  test('CP-17 · descuento 100 % (borde superior) → total 0, nunca negativo', () => {
    carrito.aplicarDescuento(100);
    expect(carrito.total()).toBe(0);
    expect(Object.is(carrito.total(), -0)).toBe(false);
  });

  test('CP-18 · 99.99 con 33.33 % → 66.66 (redondeo a centavos)', () => {
    const otro = new Carrito();
    otro.agregarProducto({ id: 'X', nombre: 'Monitor', precio: 99.99, cantidad: 1 });
    otro.aplicarDescuento(33.33);
    expect(otro.total()).toBe(66.66);
  });

  test.each([
    ['CP-19', -1],
    ['CP-20', 100.01],
  ])('%s · rechaza descuento fuera de [0, 100] (%s)', (_id, porcentaje) => {
    esperarError(() => carrito.aplicarDescuento(porcentaje), 'DESCUENTO_INVALIDO');
    expect(carrito.total()).toBe(61);
  });
});

describe('RF-04 · Actualizar cantidades y eliminar productos', () => {
  beforeEach(() => {
    carrito.agregarProducto(teclado); // 2 × 25.5
    carrito.agregarProducto(mouse); // 1 × 10
  });

  test('CP-21 · actualizar la cantidad reemplaza el valor y recalcula el subtotal', () => {
    carrito.actualizarCantidad('P1', 5);
    expect(carrito.obtenerItems()[0].cantidad).toBe(5);
    expect(carrito.subtotal()).toBe(137.5);
  });

  test('CP-22 · actualizar a la cantidad mínima 1 (borde)', () => {
    carrito.actualizarCantidad('P1', 1);
    expect(carrito.subtotal()).toBe(35.5);
  });

  test('CP-23 · eliminar un producto lo quita y recalcula el subtotal', () => {
    carrito.eliminarProducto('P1');
    expect(carrito.obtenerItems().map((i) => i.id)).toEqual(['P2']);
    expect(carrito.subtotal()).toBe(10);
  });

  test('CP-24 · eliminar el único producto deja el carrito vacío (borde)', () => {
    carrito.eliminarProducto('P1');
    carrito.eliminarProducto('P2');
    expect(carrito.obtenerItems()).toEqual([]);
    expect(carrito.total()).toBe(0);
  });

  test('CP-25 · actualizar un id inexistente lanza "no encontrado"', () => {
    esperarError(() => carrito.actualizarCantidad('NOPE', 2), 'PRODUCTO_NO_ENCONTRADO');
  });

  test.each([0, -3, 2.5])('CP-26 · actualizar a cantidad inválida (%s) se rechaza y no cambia nada', (cantidad) => {
    esperarError(() => carrito.actualizarCantidad('P1', cantidad), 'CANTIDAD_INVALIDA');
    expect(carrito.obtenerItems()[0].cantidad).toBe(2);
  });

  test('CP-27 · eliminar un id inexistente lanza "no encontrado"', () => {
    esperarError(() => carrito.eliminarProducto('NOPE'), 'PRODUCTO_NO_ENCONTRADO');
    expect(carrito.obtenerItems()).toHaveLength(2);
  });
});

describe('RF-05 · Rechazo de datos inválidos con errores claros', () => {
  test('CP-28 · precio negativo (-0.01) → PRECIO_INVALIDO con mensaje que muestra el valor', () => {
    const error = esperarError(
      () => carrito.agregarProducto({ ...teclado, precio: -0.01 }),
      'PRECIO_INVALIDO',
    );
    expect(error.message).toContain('-0.01');
    expect(error.message).toMatch(/mayor o igual a 0/);
  });

  test('CP-30 · cantidad como texto ("2") → CANTIDAD_INVALIDA', () => {
    esperarError(() => carrito.agregarProducto({ ...teclado, cantidad: '2' }), 'CANTIDAD_INVALIDA');
  });

  test.each(['', '   '])('CP-32 · id vacío (%j) → ID_INVALIDO', (id) => {
    esperarError(() => carrito.agregarProducto({ ...teclado, id }), 'ID_INVALIDO');
  });

  test.each(['', '   '])('CP-33 · nombre vacío (%j) → NOMBRE_INVALIDO', (nombre) => {
    esperarError(() => carrito.agregarProducto({ ...teclado, nombre }), 'NOMBRE_INVALIDO');
  });

  test('CP-34 · mismo id con distinto precio → PRODUCTO_CONFLICTO', () => {
    carrito.agregarProducto(teclado);
    esperarError(() => carrito.agregarProducto({ ...teclado, precio: 30 }), 'PRODUCTO_CONFLICTO');
  });

  test('CP-35 · una operación rechazada no modifica el estado (atomicidad)', () => {
    carrito.agregarProducto(teclado);
    carrito.aplicarDescuento(10);
    const antes = { items: carrito.obtenerItems(), total: carrito.total() };
    esperarError(() => carrito.agregarProducto({ ...teclado, cantidad: -1 }), 'CANTIDAD_INVALIDA');
    esperarError(() => carrito.aplicarDescuento(150), 'DESCUENTO_INVALIDO');
    esperarError(() => carrito.actualizarCantidad('P1', 0), 'CANTIDAD_INVALIDA');
    expect({ items: carrito.obtenerItems(), total: carrito.total() }).toEqual(antes);
  });

  test('CP-36 · el error expone name, codigo, campo y un mensaje legible', () => {
    const error = esperarError(() => carrito.aplicarDescuento(120), 'DESCUENTO_INVALIDO');
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ErrorCarrito');
    expect(error.campo).toBe('descuento');
    expect(error.message).toBe('El descuento debe ser un número entre 0 y 100 (recibido: 120)');
  });
});

describe('Fase C · Casos negativos ampliados (derivados del análisis de mutantes)', () => {
  test.each(['10', NaN, Infinity, -Infinity, null])('CP-29 · precio no numérico o no finito (%s) → PRECIO_INVALIDO', (precio) => {
    esperarError(() => carrito.agregarProducto({ ...teclado, precio }), 'PRECIO_INVALIDO');
    expect(carrito.obtenerItems()).toEqual([]);
  });

  test.each(['10', NaN, Infinity, undefined])('CP-31 · descuento no numérico (%s) → DESCUENTO_INVALIDO', (porcentaje) => {
    carrito.agregarProducto(teclado);
    esperarError(() => carrito.aplicarDescuento(porcentaje), 'DESCUENTO_INVALIDO');
    expect(carrito.total()).toBe(51);
  });

  test('CP-32b · id numérico (123) → ID_INVALIDO, no un TypeError genérico', () => {
    esperarError(() => carrito.agregarProducto({ ...teclado, id: 123 }), 'ID_INVALIDO');
  });

  test('CP-33b · nombre null → NOMBRE_INVALIDO', () => {
    esperarError(() => carrito.agregarProducto({ ...teclado, nombre: null }), 'NOMBRE_INVALIDO');
  });

  test.each(['2', null, Infinity])('CP-30b · cantidad inválida (%s) también al actualizar → CANTIDAD_INVALIDA', (cantidad) => {
    carrito.agregarProducto(teclado);
    esperarError(() => carrito.actualizarCantidad('P1', cantidad), 'CANTIDAD_INVALIDA');
  });

  test('CP-27b · eliminar dos veces el mismo producto falla la segunda vez', () => {
    carrito.agregarProducto(teclado);
    carrito.eliminarProducto('P1');
    esperarError(() => carrito.eliminarProducto('P1'), 'PRODUCTO_NO_ENCONTRADO');
  });
});
