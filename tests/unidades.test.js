import { describe, test, expect } from 'vitest';
import { aCentavos, aImporte, descontar } from '../src/dinero.js';
import { exigir, esPrecioValido, esCantidadValida, esDescuentoValido, esTextoNoVacio } from '../src/validaciones.js';
import { ErrorCarrito, mostrar } from '../src/errores.js';
import * as api from '../src/index.js';

describe('dinero.js · aritmética en centavos', () => {
  test('CP-37 · descontar nunca devuelve negativos aunque el porcentaje supere 100 (defensa en profundidad)', () => {
    expect(descontar(1000, 150)).toBe(0);
  });

  test('CP-38 · aCentavos/aImporte convierten sin error de coma flotante', () => {
    expect(aCentavos(19.99)).toBe(1999);
    expect(aCentavos(0.07)).toBe(7);
    expect(aImporte(6046)).toBe(60.46);
    expect(descontar(9999, 33.33)).toBe(6666);
  });
});

describe('validaciones.js · predicados y exigir()', () => {
  test.each([
    [esPrecioValido, [0, 25.5], [-0.01, '1', NaN, Infinity]],
    [esCantidadValida, [1, 100], [0, -1, 1.5, '2', Infinity]],
    [esDescuentoValido, [0, 50, 100], [-0.01, 100.01, '5', NaN]],
    [esTextoNoVacio, ['P1', ' a '], ['', '   ', 1, null]],
  ])('CP-39 · %o acepta válidos y rechaza inválidos', (predicado, validos, invalidos) => {
    validos.forEach((v) => expect(predicado(v)).toBe(true));
    invalidos.forEach((v) => expect(predicado(v)).toBe(false));
  });

  test('CP-40 · exigir devuelve el valor válido y lanza ErrorCarrito con mensaje claro si no', () => {
    expect(exigir('precio', 10)).toBe(10);
    expect(() => exigir('id', '')).toThrow(new ErrorCarrito('ID_INVALIDO', 'id', 'El id debe ser un texto no vacío (recibido: "")'));
    expect(mostrar('x')).toBe('"x"');
    expect(mostrar(undefined)).toBe('undefined');
  });

  test('CP-41 · el punto de entrada src/index.js expone la API pública', () => {
    expect(Object.keys(api).sort()).toEqual(['Carrito', 'ErrorCarrito']);
  });
});
