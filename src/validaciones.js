import { ErrorCarrito, mostrar } from './errores.js';

/**
 * Reglas de validación del dominio (RF-01, RF-03, RF-05).
 * Cada regla es un predicado puro; `exigir` las convierte en errores claros.
 */
export const esTextoNoVacio = (valor) => typeof valor === 'string' && valor.trim() !== '';
// Number.isFinite no aplica coerción ('10' → false), por eso no hace falta typeof (mutante M2 equivalente).
export const esPrecioValido = (precio) => Number.isFinite(precio) && precio >= 0;
export const esCantidadValida = (cantidad) => Number.isInteger(cantidad) && cantidad > 0;
export const esDescuentoValido = (porcentaje) =>
  typeof porcentaje === 'number' && porcentaje >= 0 && porcentaje <= 100;

const REGLAS = {
  id: { valida: esTextoNoVacio, codigo: 'ID_INVALIDO', esperado: 'El id debe ser un texto no vacío' },
  nombre: { valida: esTextoNoVacio, codigo: 'NOMBRE_INVALIDO', esperado: 'El nombre debe ser un texto no vacío' },
  precio: { valida: esPrecioValido, codigo: 'PRECIO_INVALIDO', esperado: 'El precio debe ser un número finito mayor o igual a 0' },
  cantidad: { valida: esCantidadValida, codigo: 'CANTIDAD_INVALIDA', esperado: 'La cantidad debe ser un entero mayor que 0' },
  descuento: { valida: esDescuentoValido, codigo: 'DESCUENTO_INVALIDO', esperado: 'El descuento debe ser un número entre 0 y 100' },
};

/** Lanza ErrorCarrito si `valor` no cumple la regla del `campo`. */
export function exigir(campo, valor) {
  const regla = REGLAS[campo];
  if (!regla.valida(valor)) {
    throw new ErrorCarrito(regla.codigo, campo, `${regla.esperado} (recibido: ${mostrar(valor)})`);
  }
  return valor;
}
