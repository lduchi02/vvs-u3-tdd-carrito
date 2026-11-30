import { esCantidadValida } from './validaciones.js';
import { aCentavos, aImporte } from './dinero.js';

export class Carrito {
  // Campo privado: el estado solo cambia a través de la API pública (encapsulación).
  // Map conserva el orden de inserción y da búsqueda O(1) por id.
  #items = new Map();
  #descuento = 0;

  agregarProducto(producto) {
    if (!esCantidadValida(producto.cantidad)) {
      throw new Error('La cantidad debe ser un entero mayor que 0');
    }
    const existente = this.#items.get(producto.id);
    const cantidad = (existente?.cantidad ?? 0) + producto.cantidad;
    this.#items.set(producto.id, { ...producto, cantidad });
  }

  subtotal() {
    return aImporte(this.#subtotalCentavos());
  }

  #subtotalCentavos() {
    let centavos = 0;
    for (const { precio, cantidad } of this.#items.values()) {
      centavos += aCentavos(precio) * cantidad;
    }
    return centavos;
  }

  aplicarDescuento(porcentaje) {
    if (typeof porcentaje !== 'number' || porcentaje < 0 || porcentaje > 100) {
      throw new Error('El descuento debe estar entre 0 y 100');
    }
    this.#descuento = porcentaje;
  }

  total() {
    const centavos = Math.round((this.#subtotalCentavos() * (100 - this.#descuento)) / 100);
    return aImporte(Math.max(0, centavos));
  }

  obtenerItems() {
    return [...this.#items.values()].map((item) => ({ ...item }));
  }
}
