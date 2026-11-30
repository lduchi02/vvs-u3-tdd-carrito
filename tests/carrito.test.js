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
