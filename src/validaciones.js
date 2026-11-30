/** Reglas de validación reutilizables del carrito. */
export function esCantidadValida(cantidad) {
  return Number.isInteger(cantidad) && cantidad > 0;
}

export function esDescuentoValido(porcentaje) {
  return typeof porcentaje === 'number' && porcentaje >= 0 && porcentaje <= 100;
}
