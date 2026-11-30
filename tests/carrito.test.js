import { describe, test, expect, beforeEach } from 'vitest';
import { Carrito } from '../src/carrito.js';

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
    expect(() => carrito.agregarProducto({ ...teclado, cantidad })).toThrow(/cantidad/i);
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
    expect(() => carrito.aplicarDescuento(porcentaje)).toThrow(/descuento/i);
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
    expect(() => carrito.actualizarCantidad('NOPE', 2)).toThrow(/no encontrado/i);
  });

  test.each([0, -3, 2.5])('CP-26 · actualizar a cantidad inválida (%s) se rechaza y no cambia nada', (cantidad) => {
    expect(() => carrito.actualizarCantidad('P1', cantidad)).toThrow(/cantidad/i);
    expect(carrito.obtenerItems()[0].cantidad).toBe(2);
  });

  test('CP-27 · eliminar un id inexistente lanza "no encontrado"', () => {
    expect(() => carrito.eliminarProducto('NOPE')).toThrow(/no encontrado/i);
    expect(carrito.obtenerItems()).toHaveLength(2);
  });
});
