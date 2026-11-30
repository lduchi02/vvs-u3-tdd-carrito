/** Reglas de validación reutilizables del carrito. */
export function esCantidadValida(cantidad) {
  return Number.isInteger(cantidad) && cantidad > 0;
}
