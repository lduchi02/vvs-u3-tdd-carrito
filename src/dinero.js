/**
 * Aritmética monetaria en centavos enteros.
 * Evita errores de coma flotante IEEE-754 (0.1 * 3 = 0.30000000000000004):
 * los importes se convierten a centavos (enteros exactos), se opera y se
 * vuelve a dólares solo al presentar el resultado.
 */
export const aCentavos = (importe) => Math.round(importe * 100);

export const aImporte = (centavos) => centavos / 100;

/** Aplica un descuento porcentual a un importe en centavos; nunca devuelve negativos. */
export const descontar = (centavos, porcentaje) =>
  Math.max(0, Math.round((centavos * (100 - porcentaje)) / 100));
